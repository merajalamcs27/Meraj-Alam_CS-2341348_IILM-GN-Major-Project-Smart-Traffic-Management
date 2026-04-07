import cv2
from ultralytics import YOLO
import os
import json
import asyncio
import threading
from fastapi import FastAPI, WebSocket
from fastapi.staticfiles import StaticFiles
import uvicorn

import time
from collections import deque

# --- BACKEND SERVER SETUP ---
app = FastAPI()
# --- GLOBAL STATE ---
app.mount("/dashboard", StaticFiles(directory="dashboard"), name="dashboard")

clients = [] 
emergency_active = False
emergency_timer = 0

# Buffering and Throttling State
vehicle_history = deque(maxlen=30) # Average over last 30 frames
last_state_update = 0 # Timestamp of last signal change
current_congestion = "LOW"
current_green_time = 15
frame_count = 0

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    global emergency_active, emergency_timer
    await websocket.accept()
    clients.append(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            if "emergency_trigger" in data:
                print("🚨 EMERGENCY SIGNAL RECEIVED! FORCING GREEN LIGHT.")
                emergency_active = True
                emergency_timer = 300 # Priority for 300 frames
    except:
        clients.remove(websocket)

def start_server():
    uvicorn.run(app, host="0.0.0.0", port=8000)

# Start server in a background thread
threading.Thread(target=start_server, daemon=True).start()


# --- AI DETECTION ENGINE ---
model_path = "models/yolov8n.pt"
if not os.path.exists(model_path):
    print("🤖 Downloading AI Brain (YOLOv8)... Please wait.")
    model = YOLO("yolov8n.pt") 
    if not os.path.exists("models"): os.makedirs("models")
    os.rename("yolov8n.pt", model_path)
else:
    model = YOLO(model_path)

video_path = "videos/traffic.mp4"
if not os.path.exists(video_path):
    print(f"❌ Error: Could not find '{video_path}'. Ensure traffic.mp4 is in /videos.")
    cap = None
else:
    cap = cv2.VideoCapture(video_path)

print("🚀 Smart Traffic AI LIVE. Access dashboard at: http://localhost:8000/dashboard/index.html")

while True: # Keep the AI running forever
    if cap is None or not cap.isOpened():
        # Re-open video if it closed or was never opened
        cap = cv2.VideoCapture(video_path)
        if not cap.isOpened():
            print("❌ No video found in /videos/traffic.mp4. Waiting...")
            import time; time.sleep(5)
            continue

    ret, frame = cap.read()
    if not ret:
        # End of video? Restart it!
        cap.set(cv2.CAP_PROP_POS_FRAMES, 0)
        continue

    # --- AI DETECTION ENGINE ---
    results = model(frame, classes=[2, 3, 5, 7], verbose=False)
    vehicle_count = len(results[0].boxes)
    vehicle_history.append(vehicle_count)
    
    # Calculate smoothed average
    avg_vehicles = sum(vehicle_history) / len(vehicle_history)
    
    # --- SMART SIGNAL LOGIC ---
    now = time.time()
    
    # Only allow state change every 3 seconds to prevent flickering
    if emergency_active:
        congestion_level, green_time = "EMERGENCY", 99
        emergency_timer -= 1
        if emergency_timer <= 0: emergency_active = False
        current_congestion, current_green_time = congestion_level, green_time
        last_state_update = now # Reset timer while emergency is active
    elif now - last_state_update > 3.0: # 3-second cooldown
        if avg_vehicles > 15:
            congestion_level, green_time = "HIGH", 60
        elif avg_vehicles > 5:
            congestion_level, green_time = "MEDIUM", 30
        else:
            congestion_level, green_time = "LOW", 15
            
        if congestion_level != current_congestion:
            current_congestion = congestion_level
            current_green_time = green_time
            last_state_update = now
            print(f"🚦 Signal State Changed: {current_congestion}")

    # --- PUSH TO DASHBOARD (Throttled to every 10 frames) ---
    frame_count += 1
    if frame_count % 10 == 0:
        data_packet = {
            "vehicle_count": int(avg_vehicles),
            "congestion": current_congestion,
            "green_time": current_green_time
        }
        
        # Safe broadcast
        try:
            loop = asyncio.get_event_loop()
        except:
            loop = asyncio.new_event_loop()
            asyncio.set_event_loop(loop)
            
        for client in clients:
            try:
                # We use create_task for non-blocking send if we were in an async loop,
                # but here we are in a sync loop. run_until_complete is okay for throttled updates.
                loop.run_until_complete(client.send_text(json.dumps(data_packet)))
            except:
                pass 

    # Visualization
    try:
        annotated_frame = results[0].plot()
        cv2.putText(annotated_frame, f"LIVE: {vehicle_count} vehicles", (50, 50), cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 255, 0), 2)
        cv2.imshow("Smart Traffic AI - FEED", annotated_frame)
    except Exception as e:
        print(f"⚠️ Window Error (Non-critical): {e}")
    
    # Press 'q' to quit the whole thing
    if cv2.waitKey(20) & 0xFF == ord('q'): # delay 20ms for smoother video
        break

if cap: cap.release()
cv2.destroyAllWindows()
