# Smart City Traffic Management System 🚥

An AI-powered adaptive traffic control system that uses computer vision (YOLOv8) to optimize signal timings based on real-time vehicle density.

## 🚀 Key Features
- **AI-Driven Detection**: Real-time vehicle counting across multiple lanes using YOLOv8.
- **Adaptive Timing**: Dynamically adjusts green light duration to reduce congestion.
- **Emergency Override**: Detects and prioritizes emergency vehicles (Ambulances, Fire Trucks).
- **Web Dashboard**: Modern, real-time monitoring interface for traffic statistics and status.

## 📁 Project Structure
- `models/`: Stores the YOLOv8 AI model files (e.g., `yolov8n.pt`).
- `videos/`: Input traffic videos for processing.
- `dashboard/`: Frontend monitoring dashboard (HTML/CSS/JS).
- `main.py`: The backend engine handling AI detection, signal logic, and WebSockets.
- `requirements.txt`: List of necessary Python dependencies.

## 🛠️ Installation & Setup

### Prerequisites
- Python 3.8 or higher
- Git

### 1. Clone the Repository
```bash
git clone https://github.com/merajalamcs27/Meraj-Alam_CS-2341348_IILM-GN-Major-Project-Smart-Traffic-Management.git
cd "Smart Traffic Congestion control"
```

### 2. Set Up Virtual Environment (Recommended)
```bash
python -m venv venv
# On Windows:
.\venv\Scripts\activate
# On Mac/Linux:
source venv/bin/activate
```

### 3. Install Dependencies
```bash
pip install -r requirements.txt
```

### 4. Prepare Media & Models
- Ensure the `models/` directory has `yolov8n.pt`.
- Place your test traffic videos in the `videos/` folder.

## 🚦 How to Run

### 1. Start the AI Backend
Run the main script to start processing and launch the WebSocket server:
```bash
python main.py
```

### 2. Access the Dashboard
- Open `dashboard/index.html` in your web browser.
- The dashboard will automatically connect to the backend via WebSockets (default: `localhost:8000`).

## 📊 Roadmap
- [x] Phase 1: Object Detection & Tracking
- [x] Phase 2: Adaptive Signal Logic
- [x] Phase 3: Emergency Vehicle Priority
- [x] Phase 4: Web Dashboard Integration
- [ ] Phase 5: Multi-Intersection Coordination

---
*Created for the Major Project at IILM Greater Noida.*
