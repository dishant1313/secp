import React, { useState, useEffect, useRef } from 'react';
import { Network, Wand2, Loader2, Save } from 'lucide-react';

const jsonToMxGraphXml = (graphData) => {
  if (!graphData || !graphData.nodes) return '<mxGraphModel><root><mxCell id="0"/><mxCell id="1" parent="0"/></root></mxGraphModel>';
  
  let xml = `<mxGraphModel><root><mxCell id="0"/><mxCell id="1" parent="0"/>`;
  
  // Nodes
  graphData.nodes.forEach(node => {
    let style = "rounded=1;whiteSpace=wrap;html=1;fillColor=#1e293b;strokeColor=#6366f1;fontColor=#ffffff;shadow=1;";
    let x = node.position?.x || Math.floor(Math.random() * 500);
    let y = node.position?.y || Math.floor(Math.random() * 500);
    let label = node.data?.label || node.id;
    
    // Quick escape for XML strings
    label = label.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    
    xml += `<mxCell id="${node.id}" value="${label}" style="${style}" vertex="1" parent="1">
              <mxGeometry x="${x}" y="${y}" width="160" height="60" as="geometry"/>
            </mxCell>`;
  });
  
  // Edges
  if (graphData.edges) {
    graphData.edges.forEach(edge => {
      let edgeStyle = "edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#6366f1;strokeWidth=2;";
      xml += `<mxCell id="${edge.id}" style="${edgeStyle}" edge="1" parent="1" source="${edge.source}" target="${edge.target}">
                <mxGeometry relative="1" as="geometry"/>
              </mxCell>`;
    });
  }
  
  xml += `</root></mxGraphModel>`;
  return xml;
};

export default function UMLVisualizerView() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const iframeRef = useRef(null);
  
  const DRAWIO_URL = "https://embed.diagrams.net/?embed=1&ui=min&spin=1&proto=json&configure=1&noSaveBtn=0";
  const PROJECT_ID = 1;

  // Dummy requirements representing standard extracted NLP output
  const dummyRequirements = [
    { type: "Functional", description: "The system should allow a user to reset their password securely using tokens." },
    { type: "Functional", description: "User accounts exist inside Organizations and have Role Based Access Control." },
    { type: "Non-Functional", description: "The database must use PostgreSQL with horizontal scaling." },
    { type: "Constraint", description: "All external communications must go through the Notification Gateway." }
  ];

  useEffect(() => {
    // Handle messages coming from the Draw.io iframe
    const handleMessage = async (e) => {
      if (e.source !== iframeRef.current?.contentWindow) return;
      if (!e.data || typeof e.data !== 'string') return;
      
      try {
        const msg = JSON.parse(e.data);
        
        if (msg.event === 'configure') {
           // Configure draw.io to use dark mode and specific settings if needed
           iframeRef.current.contentWindow.postMessage(JSON.stringify({
               action: 'configure',
               config: { theme: 'dark' }
           }), '*');
        } else if (msg.event === 'init') {
          // Iframe is ready. Fetch the existing diagram from DB.
          loadExistingDiagram();
        } else if (msg.event === 'save') {
          // Draw.io sent us the saved XML
          saveDiagramToBackend(msg.xml);
        } else if (msg.event === 'exit') {
           // User clicked exit in draw.io, not strictly needed for this layout
        }
      } catch (err) {
        // Not a JSON message or parse error
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const loadExistingDiagram = async () => {
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/v1/projects/${PROJECT_ID}/uml`);
      if (res.ok) {
        const data = await res.json();
        if (data.xml_data) {
           sendToDrawIo('load', { xml: data.xml_data });
           return;
        }
      }
    } catch (e) {
      console.log("No existing diagram found or failed to fetch.");
    }
    // If no existing diagram, load an empty one
    sendToDrawIo('load', { xml: '<mxGraphModel><root><mxCell id="0"/><mxCell id="1" parent="0"/></root></mxGraphModel>' });
  };

  const sendToDrawIo = (action, payload = {}) => {
    if (iframeRef.current && iframeRef.current.contentWindow) {
      iframeRef.current.contentWindow.postMessage(
        JSON.stringify({ action, ...payload }),
        '*'
      );
    }
  };

  const saveDiagramToBackend = async (xmlString) => {
    setIsSaving(true);
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/v1/projects/${PROJECT_ID}/uml/save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ xml_data: xmlString })
      });
      if (res.ok) {
        // Tell draw.io to hide its spinner
        sendToDrawIo('status', { message: 'Saved to DevLens Database!', modified: false });
      } else {
        sendToDrawIo('status', { message: 'Error saving.', modified: true });
      }
    } catch (e) {
      console.error(e);
      sendToDrawIo('status', { message: 'Error saving.', modified: true });
    } finally {
      setIsSaving(false);
    }
  };

  const generateAIGraph = async () => {
    setIsGenerating(true);
    sendToDrawIo('status', { message: 'Gemini generating architecture...', modified: true });
    
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/v1/projects/${PROJECT_ID}/uml/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requirements: dummyRequirements })
      });
      
      if (!res.ok) throw new Error('API Error');
      
      const data = await res.json();
      if (data?.graph?.nodes) {
         // Convert simple JSON to complex Draw.io XML
         const xmlPayload = jsonToMxGraphXml(data.graph);
         // Load it into the editor
         sendToDrawIo('load', { xml: xmlPayload });
      }
    } catch (e) {
      console.error(e);
      sendToDrawIo('status', { message: 'Failed to generate AI Graph', modified: true });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-fade-in flex flex-col h-[calc(100vh-6rem)] p-2">
      <div className="flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <Network className="text-violet-400" /> Native Architecture Canvas (Draw.io)
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Industry-standard editing. Gemini AI automatically builds the foundational blocks using JSON-to-XML bridging.
          </p>
        </div>
        <div className="flex gap-3">
            <button
              onClick={generateAIGraph}
              disabled={isGenerating}
              className="bg-violet-600 hover:bg-violet-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors shadow-lg shadow-violet-500/20 flex items-center gap-2"
            >
              {isGenerating ? <Loader2 className="animate-spin w-4 h-4" /> : <Wand2 className="w-4 h-4" />}
              Generate via AI
            </button>
        </div>
      </div>

      <div className="glass-panel rounded-xl flex-1 border-slate-700 relative overflow-hidden bg-slate-900 shadow-xl shadow-black/20">
        <iframe 
            ref={iframeRef}
            src={DRAWIO_URL}
            className="w-full h-full border-0"
            title="Draw.io Editor"
        />
        
        {isGenerating && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-900/80 backdrop-blur-sm text-violet-400">
            <Loader2 className="w-12 h-12 animate-spin mb-4" />
            <p className="font-medium animate-pulse">Running Gemini ML Intelligence...</p>
            <p className="text-xs text-slate-400 mt-2">Translating JSON schema to mxGraphModel XML...</p>
          </div>
        )}
      </div>
    </div>
  );
}
