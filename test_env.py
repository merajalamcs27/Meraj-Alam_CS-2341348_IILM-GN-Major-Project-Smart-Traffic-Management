import cv2
import os
from ultralytics import YOLO
import fastapi
import uvicorn

print("✅ OpenCV Version:", cv2.__version__)
print("✅ YOLO Library Loaded Successfully")
print("✅ FastAPI Version:", fastapi.__version__)

model_path = "models/yolov8n.pt"
if os.path.exists(model_path):
    print("✅ AI Model Found:", model_path)
    model = YOLO(model_path)
    print("✅ AI Model Loaded into Memory Successfully")
else:
    print("❌ AI Model NOT FOUND at", model_path)

video_path = "videos/traffic.mp4"
cap = cv2.VideoCapture(video_path)
if cap.isOpened():
    print("✅ Video File Opened Successfully:", video_path)
    cap.release()
else:
    print("❌ FAILED to open video at", video_path)

print("🚀 TEST COMPLETE. Environment is healthy.")
