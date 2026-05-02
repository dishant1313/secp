# DevLens Demo Playbook 🚀

This playbook is designed to help you execute a flawless, impressive demonstration of the DevLens platform. It covers everything from setup to the exact click-by-click flow to present to your audience (professors, stakeholders, or clients).

## Phase 1: Environment Setup & Pre-flight Check

Before the audience arrives, ensure your environment is clean and ready.

1. **Launch the Application**: 
   - Double-click the `start_demo.bat` file located at `e:\CP\devlens\start_demo.bat`. 
   - This will automatically open two terminal windows (one for the FastAPI backend and one for the React frontend).
   - *Alternative (Docker)*: If you prefer Docker, run `docker-compose up -d` in the root directory.

2. **Verify Connectivity**:
   - Open your browser and navigate to **[http://localhost:5173](http://localhost:5173)** to ensure the React UI loads.
   - Navigate to **[http://localhost:8000/docs](http://localhost:8000/docs)** to ensure the Swagger API documentation is live.

3. **Prepare Demo Data**:
   - Ensure you have a sample software requirements document (e.g., a short PDF or text file) ready on your desktop to upload during the NLP analysis part of the demo.
   - (Optional) Have a test Jira or GitHub repository connected or ready to show.

---

## Phase 2: The Live Demonstration Flow

Follow this structured flow to tell a compelling story about how DevLens solves real-world Software Development Life Cycle (SDLC) challenges.

### Step 1: The Executive Dashboard (The "Wow" Factor)
**Action**: Start on the main Dashboard screen.
**Talking Points**:
- "Welcome to DevLens, our AI-driven Software Development Intelligence Platform."
- Highlight the high-level metrics: Sprint progress, active risks, and team velocity.
- Explain that DevLens acts as a "single pane of glass" unifying scattered tools like Jira, GitHub, and meeting notes.

### Step 2: AI-Powered Requirements Analysis (The Core Innovation)
**Action**: Navigate to the **Requirements** or **Documents** section.
**Talking Points**:
- "One of the biggest pain points in software engineering is turning vague client requirements into actionable engineering tasks. DevLens automates this."
- **Live Demo**: Upload your sample requirement document.
- Show how the AI (Gemini API) instantly parses the document and extracts:
  - Functional & Non-Functional Requirements.
  - Generates automatic UML/Sequence diagrams from the text.
- *Impact*: "What normally takes a Product Manager hours is done in seconds."

### Step 3: Automated SDLC & Sprint Generation
**Action**: Navigate to the **SDLC / Sprints** module.
**Talking Points**:
- Show how the extracted requirements seamlessly translate into Epics and User Stories.
- Demonstrate the **Automated Estimations**: Point out how the AI assigns story points based on complexity.
- Mention the VCS integration: "These stories can be synced directly to Jira, and code commits in GitHub are tracked against them."

### Step 4: Meeting Intelligence & Risk Detection
**Action**: Navigate to the **Meeting Intelligence** section.
**Talking Points**:
- "DevLens also listens to the team's heartbeat. By analyzing meeting transcripts (like Daily Standups), it detects blockers."
- Show an example where DevLens flagged a technical risk from a meeting transcript.
- Show how it proactively created a "Risk Mitigation Task."

### Step 5: Engineering Metrics & Technical Debt
**Action**: Navigate to the **Debt / Team Metrics** section.
**Talking Points**:
- Show the technical debt tracking. Explain how DevLens analyzes code commits and flags areas needing refactoring.
- Show the team performance charts (burn-down charts, velocity trends).

### Step 6: Conclusion & Q&A
**Action**: Return to the main Dashboard or the API Docs (`/docs`).
**Talking Points**:
- "DevLens brings intelligence to every phase of the SDLC—from initial requirements to code deployment."
- Briefly show the Swagger API (`/docs`) to highlight the robust, documented backend architecture.
- Open the floor for questions.

---

## Pro-Tips for a Perfect Demo 💡

- **Have a Backup Plan:** If the Gemini API rate limits or network fails, have screenshots of the AI generation steps ready.
- **Storytelling over Features:** Don't just click buttons and say "this does X". Frame it as a story: "Imagine I am a Product Manager who just got off a call with a client..."
- **Keep it Paced:** AI generation can take a few seconds. Use this processing time to explain the architecture (e.g., "Right now, our FastAPI backend is passing this text through our NLP pipeline..."). Do not sit in silence!
