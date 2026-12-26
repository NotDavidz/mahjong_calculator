# AI Riichi Mahjong Score Calculator

![React Native](https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Expo](https://img.shields.io/badge/Expo-1B1F23?style=for-the-badge&logo=expo&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![ONNX](https://img.shields.io/badge/ONNX-005CED?style=for-the-badge&logo=onnx&logoColor=white)

A full-stack mobile application that uses a custom-trained YOLO object detection model to scan, identify, and calculate complex Japanese Riichi Mahjong hands via the device camera.

Web:
*[Web App](https://riichi-mahjong-calculator.web.app/)*

Android:
*[Download Via Expo](https://expo.dev/accounts/lambdev/projects/riichi-calculator/builds/949dac8d-ec75-4cf2-8504-9d67f266f2a6)*

iOS support is currently under development :)

Note: The Web App may perform worse than the downloaded app due to missing native camera settings

---

## 📸 Demo

*[Watch a demo here!](https://www.youtube.com/watch?v=XitCOXNJxyk)*

---

## Roboflow Model

In addition to the ONNX model in the repo, here is the training set and model available on Roboflow!

*[Pavos V1.4](https://universe.roboflow.com/david-zhang-4d1vs/riichi-mahjong-tile-recognizer-pavos)*

---

## ✨ Features
* **AI-Powered Vision:** Custom-trained YOLO model (exported to ONNX) capable of detecting 34 unique tile classes under varied glare and lighting conditions.
* **Complex Game Logic Engine:** Calculates complete Japanese Riichi Mahjong game states, including Han, Fu, valid Yaku, Dora/Ura-Dora, and edge-cases like Red 5s (Aka Dora) and Tenhou.
* **Native Device Integration:** Leverages Expo Camera and native Android FileSystem APIs to capture, compress, and stream high-quality multipart images to the backend.
* **Data Collection Pipeline:** Features an isolated, permissions-safe pipeline that automatically saves valid scans to the local device gallery to continuously build training datasets for model refinement.
* **Full Game Beta:** Tracks a whole game for four players, sanma (with kita) or three players with every tile. Handles riichi sticks, honba, dealer changes, draws, double ron and final placement, and scans the winner's hand to work out the point transfer. Dora indicators are set on the table and used for every win of the round. The seats on screen can be arranged to match the real table, including which side is empty with three players.
* **Share Links:** A finished or ongoing game fits in a link that shows every round. The game is stored in the link itself, so there is no account or database.
* **Yaku & Rules Reference:** Every yaku with its han and an example hand, a score table, fu counting and the rules, including three-player play.
* **Installable:** In Safari on an iPhone, Share, then Add to Home Screen, opens it full screen like an app. Chrome on Android offers Install App.
* **Bilingual UI:** Full localization support for English and Simplified Chinese (中文).

---

## 🧠 System Architecture

This project is decoupled into a React Native frontend and a FastAPI Python backend to handle heavy mathematical validation and ML inference.

1. **Capture & Pre-Processing (Frontend):** 
   * Captures image via `expo-camera`.
   * Standardizes orientation and compresses via `expo-image-manipulator`.
   * Securely streams to the backend using native `expo-file-system` multipart uploads (bypassing JS fetch limitations).
2. **Inference (Backend):**
   * Receives the byte stream in **FastAPI**.
   * Passes the image to the **YOLO ONNX** model for bounding box prediction.
   * Applies custom **Non-Maximum Suppression (NMS)** and Intersection-over-Union (IoU) thresholding to filter duplicate overlapping boxes on tightly packed tiles.
3. **Spatial Sorting & Math:**
   * Custom post-processing clusters bounding box coordinates (X/Y axis math) to visually separate the player's "Closed Hand" from "Open Melds."
   * If a tile in a meld is misread or missed, a fallback repairs that meld from the tile spacing, the rest of the hand and the model's second guesses, and marks it for the player to check.
   * Sequence validators parse the string payload (handling substitutions for Aka Dora `0` to `5` calculations) and return the game state payload.
4. **Dynamic UI Render:** 
   * Frontend receives JSON array, visualizes the tiles, and conditionally renders the "Score Tier" (e.g., Mangan, Haneman, Yakuman) dynamically.

---

## 🛠️ Model Training & Computer Vision

The AI model was built specifically to handle the difficult edge cases of top-down physical Mahjong tiles:
* **Rotation Invariance:** The dataset was trained with forced 90-degree rotational augmentations, allowing the model to accurately detect sideways "Open Melds" without spatial failure.
* **High-Frequency Class Confusion:** Specifically tuned to differentiate visually dense tiles (e.g., `7s` vs `9s`) and highly reflective plastic surfaces.
* **NMS Thresholding:** Bounding box IoU thresholds were meticulously tuned to ensure neighboring tiles (which touch with zero pixel gap) are not aggressively suppressed by the model.

---

## 🚀 Installation & Local Setup

### 1. Backend Setup (Python)
Navigate to the backend directory and install dependencies:
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

To run the tests:
```bash
pip install -r requirements-dev.txt
pytest
```

### 2. Frontend Setup (Expo)
```bash
cd frontend
npm install
EXPO_PUBLIC_API_URL=http://localhost:8000 npm run web
```
Leave out `EXPO_PUBLIC_API_URL` to use the hosted backend. See the [frontend README](frontend/README.md) for more.

### 3. Deployment
A push to `main` deploys the backend to Cloud Run and the web app to Firebase Hosting. See [docs/deployment.md](docs/deployment.md) for the one-time setup.
