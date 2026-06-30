# ResuAI Optimizer - AI Resume & Cover Letter Analyzer

ResuAI Optimizer is a premium, high-fidelity full-stack web application designed to analyze and optimize your resume and cover letter suitability against target job descriptions. The application highlights key alignments, visualizes skill gaps, provides automated resume re-writes, critiques your cover letter, and generates tailored drafts for your job applications.

The application features a gorgeous dark-themed dashboard with glassmorphism visual aesthetics, smooth loading step sequences, and animations.

---

## 🏗️ Architecture Layout

The codebase is split into decoupled frontend and backend components for security, flexibility, and production-readiness:

```text
resume-analyzer/
├── README.md               # Main instructions
├── frontend/               # User Interface (HTML5/CSS3/ES6 Javascript)
│   ├── index.html          # Dashboard markup & configuration modal
│   ├── styles.css          # Dark-theme glassmorphism styling
│   └── app.js              # State manager & PDF extraction
└── backend/                # Server (Node.js & Express)
    ├── server.js           # API endpoints & Gemini integration
    ├── package.json        # Dependencies & running scripts
    ├── .env.example        # Environment variables template
    └── .gitignore          # Git exclusion files
```

- **Frontend**: Runs locally or via any web hosting. It extracts text from uploaded PDF files inside the browser client-side using `pdfjs-dist` (PDF.js) and manages user states.
- **Backend**: Runs as a secure API server, using the official `@google/generative-ai` SDK. It retrieves your Gemini API key securely from server-side environment variables, protecting it from being exposed to client browsers.

---

## 🚀 Getting Started

### 1. Set Up the Backend
1. Ensure you have [Node.js](https://nodejs.org/) installed.
2. Navigate to the `backend/` folder:
   ```bash
   cd backend
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Copy the `.env.example` file to create your own configuration:
   ```bash
   cp .env.example .env
   ```
5. Open the `.env` file and insert your **Gemini API Key**:
   - You can get a free API Key from [Google AI Studio](https://aistudio.google.com/).
   - Paste the key in the file:
     ```env
     GEMINI_API_KEY=AIzaSyYourGeminiKeyHere
     ```
6. Start the server:
   ```bash
   npm start
   ```
   The backend server will run at `http://localhost:5000`.

### 2. Set Up the Frontend
1. Open the [frontend/index.html](frontend/index.html) file directly in your favorite browser (by double-clicking the file or right-clicking and selecting *Open with*).
2. By default, the application is configured to connect to the **Local Node.js Backend** on port `5000`.
3. If your backend is running, you can immediately begin using the application! No browser key configurations are required.

---

## 🔒 Configuration Modes

The frontend settings modal (accessible via **API Configuration** in the top-right corner) supports two connection methods:

1. **Local Node.js Backend (Recommended)**:
   - Routes requests through the Express proxy server.
   - Prevents API Key exposure on client-side code.
   - Requires the backend server to be running.
2. **Direct Client-Side (Standalone Fallback)**:
   - Queries Google's Gemini API directly from the browser window.
   - Allows running the frontend entirely by itself without starting the backend.
   - Requires you to enter your Gemini API Key in the settings panel (saved securely in browser `localStorage`).

---

## 📦 Features Implemented

- **Local PDF Reader**: Parses resume PDFs using PDF.js without sending files to external file storage services.
- **Match Score Gauge**: Beautifully animated SVG dial representing job suitability.
- **Executive Pros & Cons**: Concise evaluation of alignments and gaps.
- **Interactive SWOT Matrix**: Evaluates your application's Strengths, Weaknesses, Opportunities, and Threats.
- **Skill Gap Mapping**: Compares required job keywords with your resume, showing matched and missing skills as tag groups.
- **Resume Re-write Engine**: Provides targeted before-and-after experience re-writes centered on metrics.
- **Cover Letter Draft Builder**: Critiques your existing cover letter and drafts a customized version tailored to the company's guidelines.
