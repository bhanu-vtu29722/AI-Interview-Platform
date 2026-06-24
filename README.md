# AI-Powered Mock Interview & Placement Preparation Platform

An intelligent, multi-modal virtual interview prep platform designed to help students simulate technical and HR interviews. The platform analyzes verbal content using Natural Language Processing (NLP) and non-verbal behaviors (posture, eye contact) using Computer Vision.

---

## 🌟 Key Features

### 1. Multi-Modal Performance Analysis
* **Technical NLP Grading**: Compares user responses against ideal answers using Scikit-Learn TF-IDF cosine similarity vector models.
* **Fluency & Pace Tracking**: Identifies vocal filler words (e.g., *'um'*, *'uh'*, *'like'*, *'actually'*) and calculates speaking speed in Words Per Minute (WPM).
* **Computer Vision Tracking**: Utilizes OpenCV Haar Cascades to analyze face alignment, head stability, and eye contact parameters.
* **Virtual Mock Webcam Fallback**: Built-in fallback stream simulation (animating an interactive cartoon face and low-gain oscillator audio) allowing full platform evaluation on headless browsers or devices without webcam hardware.

### 2. Multi-Stage Placement Exams
* **Placement Test**: A structured exam consisting of 3 Technical questions and 1 HR question taken in consecutive order.
* **Proctoring Protection**: Tab locking rules detect window blur or visibility changes, auto-terminating tests upon proctoring violations.
* **Placement Readiness Index (PRI)**: Generates a certification card with a calculated readiness grade based on aggregate technical, communication, and eye-contact parameters.

### 3. Personal Dashboard & Goals
* **Performance Insights**: Focus graphs showing strength/weakness categories (Java, Python, SQL, DBMS, OS, Algorithms).
* **Weekly Prep Goals**: Track targets for completed mocks, target average scores, and milestone checklist items.
* **Resume Analyzer**: Auto-generates customized interview questions tailored to specific job roles (Frontend, Backend, DevOps, Data Science) based on uploaded resume/profile text.

### 4. Admin Management Panel
* **Question Pool**: CRUD controls to manage the interview question database.
* **Reports**: View and download full candidate feedback reports as formatted PDFs (generated using OpenPDF).
* **Platform Analytics**: Platform-wide metrics including total registered students, completion rates, and topic distributions.

---

## 🛠️ Technology Stack

* **Backend**: Java 21, Spring Boot 3.3.0, Spring Security (JWT-based token auth), Spring Data JPA, MySQL 8.0, OpenPDF.
* **AI Service**: Python 3.11, Flask, SpeechRecognition, TextBlob, Scikit-Learn, OpenCV, NLTK.
* **Frontend**: Responsive HTML5/CSS3 (Modern dark-themed glassmorphism UI), Javascript (ES6), WebRTC capture, Web Audio API, Chart.js.

---

## 🚀 Getting Started

### Option A: Run with Docker Compose (Recommended)
Make sure you have Docker installed and running. Run the following command in the project root:
```bash
docker-compose up --build
```
* **Frontend/Backend Server**: `http://localhost:8080`
* **Python AI Service**: `http://localhost:5000`

---

### Option B: Run Services Manually

#### 1. Setup MySQL Database
Ensure local MySQL is running on port `3306` with credentials matching:
* **Host**: `127.0.0.1:3306`
* **Database name**: `ai_interview` *(created automatically on start)*
* **Username**: `root`
* **Password**: `Bhanu@123` *(configurable in application.properties)*

#### 2. Start Python AI Service
1. Navigate to `ai-service`:
   ```bash
   cd ai-service
   ```
2. Activate the virtual environment:
   * **Windows**: `.\venv\Scripts\activate`
   * **macOS/Linux**: `source venv/bin/activate`
3. Start Flask app:
   ```bash
   python app.py
   ```

#### 3. Start Spring Boot Backend
1. Navigate to `backend`:
   ```bash
   cd backend
   ```
2. Start Spring Boot application:
   * **Windows**: `..\maven\apache-maven-3.9.6\bin\mvn.cmd spring-boot:run`
   * **macOS/Linux**: `../maven/apache-maven-3.9.6/bin/mvn spring-boot:run`

Once both services are running, open your browser and go to: **`http://localhost:8080`**.

---

## 📝 License
Distributed under the MIT License.
