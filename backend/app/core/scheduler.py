import asyncio
from app.core.database import SessionLocal
from app.services.integrations.sync_engine import run_all_syncs

async def start_background_poller():
    while True:
        try:
            with SessionLocal() as db:
                print("Running Background Poller Sync Loop...")
                run_all_syncs(db)
        except Exception as e:
            print(f"Background poller error: {e}")
        
        # Sleep for 60 seconds (so it polls every minute for MVP)
        await asyncio.sleep(60)
