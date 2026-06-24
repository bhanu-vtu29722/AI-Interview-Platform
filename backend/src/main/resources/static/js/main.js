// Core JS controller for AI Interview Platform

const API_BASE = "http://localhost:8080/api";

// JWT Authentication Helper Functions
function saveSession(authResponse) {
    localStorage.setItem("jwt_token", authResponse.token);
    localStorage.setItem("user_id", authResponse.userId);
    localStorage.setItem("user_name", authResponse.name);
    localStorage.setItem("user_email", authResponse.email);
    localStorage.setItem("user_role", authResponse.role);
}

function clearSession() {
    localStorage.clear();
}

function getToken() {
    return localStorage.getItem("jwt_token");
}

function getUserRole() {
    return localStorage.getItem("user_role");
}

function getUserName() {
    return localStorage.getItem("user_name");
}

function isAuthenticated() {
    return getToken() !== null;
}

function getAuthHeaders() {
    return {
        "Authorization": "Bearer " + getToken(),
        "Content-Type": "application/json"
    };
}

// Redirect if unauthenticated
function checkAuth() {
    if (!isAuthenticated()) {
        window.location.href = "login.html";
    }
}

// Redirect if not admin
function checkAdminAuth() {
    checkAuth();
    if (getUserRole() !== "ADMIN") {
        window.location.href = "dashboard.html";
    }
}

// Logout Action
function logout() {
    clearSession();
    window.location.href = "index.html";
}

// Theme Management (Dark / Light Mode Toggle)
function initTheme() {
    const currentTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', currentTheme);
    
    const toggleBtn = document.getElementById('theme-toggle');
    if (toggleBtn) {
        toggleBtn.innerHTML = currentTheme === 'dark' ? '☀️ Light' : '🌙 Dark';
        toggleBtn.addEventListener('click', () => {
            const newTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            toggleBtn.innerHTML = newTheme === 'dark' ? '☀️ Light' : '🌙 Dark';
        });
    }
}

// Format Date string helper
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString(undefined, options);
}

// Initialize dynamic UI navigation based on login status
function initNavigation() {
    const navAuthSection = document.getElementById("nav-auth-section");
    if (!navAuthSection) return;

    if (isAuthenticated()) {
        const role = getUserRole();
        const adminLink = role === "ADMIN" ? `<li class="nav-item"><a class="nav-link" href="admin.html">Admin Panel</a></li>` : '';
        navAuthSection.innerHTML = `
            <ul class="navbar-nav me-auto mb-2 mb-lg-0">
                <li class="nav-item"><a class="nav-link" href="dashboard.html">Dashboard</a></li>
                <li class="nav-item"><a class="nav-link" href="interview.html">Mock Interview</a></li>
                ${adminLink}
            </ul>
            <div class="d-flex align-items-center">
                <span class="text-secondary me-3">Welcome, <strong>${getUserName()}</strong></span>
                <button class="btn btn-secondary btn-sm me-2" id="theme-toggle"></button>
                <button class="btn btn-outline-danger btn-sm" onclick="logout()">Logout</button>
            </div>
        `;
    } else {
        navAuthSection.innerHTML = `
            <ul class="navbar-nav ms-auto mb-2 mb-lg-0">
                <li class="nav-item"><a class="nav-link" href="login.html">Login</a></li>
                <li class="nav-item"><a class="nav-link" href="register.html">Register</a></li>
            </ul>
            <div class="ms-3">
                <button class="btn btn-secondary btn-sm" id="theme-toggle"></button>
            </div>
        `;
    }
    initTheme();
}

// ==========================================
// LANDING PAGE CONTROLLER
// ==========================================
function initLandingPage() {
    initNavigation();
}

// ==========================================
// REGISTRATION CONTROLLER
// ==========================================
function initRegisterPage() {
    initTheme();
    const form = document.getElementById("register-form");
    if (!form) return;

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const name = document.getElementById("reg-name").value;
        const email = document.getElementById("reg-email").value;
        const password = document.getElementById("reg-password").value;
        const college = document.getElementById("reg-college").value;
        const department = document.getElementById("reg-department").value;
        const role = document.getElementById("reg-role").value;

        try {
            const res = await fetch(`${API_BASE}/auth/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, password, college, department, role })
            });

            if (res.ok) {
                alert("Registration successful! Please login.");
                window.location.href = "login.html";
            } else {
                const err = await res.text();
                alert("Error: " + err);
            }
        } catch (err) {
            alert("Connection error: " + err.message);
        }
    });
}

// ==========================================
// LOGIN CONTROLLER
// ==========================================
function initLoginPage() {
    initTheme();
    const form = document.getElementById("login-form");
    if (!form) return;

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const email = document.getElementById("login-email").value;
        const password = document.getElementById("login-password").value;

        try {
            const res = await fetch(`${API_BASE}/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password })
            });

            if (res.ok) {
                const data = await res.json();
                saveSession(data);
                window.location.href = "dashboard.html";
            } else {
                const err = await res.text();
                alert("Login failed: " + err);
            }
        } catch (err) {
            alert("Connection error: " + err.message);
        }
    });
}

// ==========================================
// STUDENT DASHBOARD CONTROLLER
// ==========================================
async function initDashboardPage() {
    checkAuth();
    initNavigation();
    
    try {
        const res = await fetch(`${API_BASE}/dashboard/stats`, {
            headers: getAuthHeaders()
        });
        
        if (!res.ok) throw new Error("Failed to load dashboard metrics");
        const stats = await res.json();
        
        // Update values in UI
        document.getElementById("total-interviews").innerText = stats.totalInterviews;
        document.getElementById("avg-score").innerText = stats.averageScore.toFixed(0) + "%";
        document.getElementById("avg-tech").innerText = stats.averageTechnicalScore.toFixed(0) + "%";
        document.getElementById("avg-comm").innerText = stats.averageCommunicationScore.toFixed(0) + "%";
        
        // Populate category breakdowns
        const strongList = document.getElementById("strong-areas");
        const weakList = document.getElementById("weak-areas");
        
        if (stats.strongAreas && stats.strongAreas.length > 0) {
            strongList.innerHTML = stats.strongAreas.map(area => `<span class="badge bg-success m-1 font-monospace">${area}</span>`).join('');
        } else {
            strongList.innerHTML = `<span class="text-muted">Perform more interviews to identify strong areas.</span>`;
        }

        if (stats.weakAreas && stats.weakAreas.length > 0) {
            weakList.innerHTML = stats.weakAreas.map(area => `<span class="badge bg-danger m-1 font-monospace">${area}</span>`).join('');
        } else {
            weakList.innerHTML = `<span class="text-muted">Perform more interviews to identify weak areas.</span>`;
        }

        // Render Recent Attempts list
        const historyTableBody = document.getElementById("history-table-body");
        if (stats.recentResults && stats.recentResults.length > 0) {
            historyTableBody.innerHTML = stats.recentResults.map(r => `
                <tr>
                    <td>${formatDate(r.interview.interviewDate)}</td>
                    <td><span class="badge bg-secondary font-monospace">${r.interview.question.category}</span></td>
                    <td class="text-truncate" style="max-width: 250px;">${r.interview.question.questionText}</td>
                    <td>
                        <span class="badge ${r.overallScore >= 80 ? 'bg-success' : r.overallScore >= 70 ? 'bg-warning text-dark' : 'bg-danger'}">
                            ${r.overallScore}%
                        </span>
                    </td>
                    <td>
                        <a href="results.html?interviewId=${r.interview.interviewId}" class="btn btn-sm btn-primary">Details</a>
                    </td>
                </tr>
            `).join('');
        } else {
            historyTableBody.innerHTML = `<tr><td colspan="5" class="text-center text-muted py-4">No interviews taken yet. Click 'Mock Interview' to start!</td></tr>`;
        }

        // Load Scheduler list
        loadSchedules();

        // Bind Scheduler Form
        const scheduleForm = document.getElementById("schedule-form");
        if (scheduleForm) {
            scheduleForm.addEventListener("submit", async (e) => {
                e.preventDefault();
                const category = document.getElementById("schedule-category").value;
                const scheduledTime = document.getElementById("schedule-time").value;

                try {
                    const sRes = await fetch(`${API_BASE}/schedules`, {
                        method: "POST",
                        headers: getAuthHeaders(),
                        body: JSON.stringify({ category, scheduledTime })
                    });
                    if (sRes.ok) {
                        alert("Mock Interview scheduled successfully! Check logs for simulated email notification.");
                        scheduleForm.reset();
                        loadSchedules();
                    } else {
                        const errText = await sRes.text();
                        alert("Scheduling failed: " + errText);
                    }
                } catch (err) {
                    alert("Error booking slot: " + err.message);
                }
            });
        }

        // Render Leaderboard list
        loadLeaderboard();

        // Render Graphs
        renderCharts(stats);

        // Initialize advanced goals & resume analyzer
        initGoalsTracker(stats);
        initResumeAnalyzer();

    } catch (err) {
        console.error("Dashboard init error:", err);
    }
}

async function loadLeaderboard() {
    const leaderboardBody = document.getElementById("leaderboard-body");
    if (!leaderboardBody) return;
    
    try {
        const res = await fetch(`${API_BASE}/admin/reports`, { headers: getAuthHeaders() });
        if (!res.ok) return;
        const allResults = await res.json();
        
        // Group by user, compute average score
        const userAverages = {};
        allResults.forEach(r => {
            const uid = r.interview.user.userId;
            const uname = r.interview.user.name;
            const udept = r.interview.user.department;
            
            if (!userAverages[uid]) {
                userAverages[uid] = { name: uname, dept: udept, sum: 0, count: 0 };
            }
            userAverages[uid].sum += r.overallScore;
            userAverages[uid].count += 1;
        });

        const sortedUsers = Object.values(userAverages)
            .map(u => ({ name: u.name, dept: u.dept, avg: u.sum / u.count, count: u.count }))
            .sort((a, b) => b.avg - a.avg)
            .slice(0, 5); // top 5
            
        if (sortedUsers.length > 0) {
            leaderboardBody.innerHTML = sortedUsers.map((u, i) => {
                let rankClass = "plain";
                if (i === 0) rankClass = "gold";
                else if (i === 1) rankClass = "silver";
                else if (i === 2) rankClass = "bronze";
                
                return `
                    <div class="leaderboard-row">
                        <div class="rank-number ${rankClass}">${i + 1}</div>
                        <div class="flex-grow-1">
                            <h6 class="mb-0 text-white">${u.name}</h6>
                            <small class="text-muted">${u.dept || 'Engineering'}</small>
                        </div>
                        <div class="text-end">
                            <span class="text-success font-monospace fw-bold">${u.avg.toFixed(0)}%</span>
                            <div class="text-muted small">${u.count} exams</div>
                        </div>
                    </div>
                `;
            }).join('');
        } else {
            leaderboardBody.innerHTML = `<div class="text-center text-muted">No student rankings available.</div>`;
        }
    } catch (e) {
        console.error(e);
    }
}

function renderCharts(stats) {
    const radarCtx = document.getElementById("radarChart");
    if (radarCtx) {
        new Chart(radarCtx, {
            type: 'radar',
            data: {
                labels: ['Technical', 'Communication', 'Confidence', 'Eye Contact', 'Sentiment'],
                datasets: [{
                    label: 'Mock Score Attributes',
                    data: [
                        stats.averageTechnicalScore,
                        stats.averageCommunicationScore,
                        stats.averageConfidenceScore,
                        stats.averageEyeContactScore,
                        stats.averageSentimentScore
                    ],
                    backgroundColor: 'rgba(99, 102, 241, 0.2)',
                    borderColor: 'rgba(99, 102, 241, 0.8)',
                    pointBackgroundColor: '#6366F1',
                    borderWidth: 2
                }]
            },
            options: {
                scales: {
                    r: {
                        angleLines: { color: 'rgba(255, 255, 255, 0.1)' },
                        grid: { color: 'rgba(255, 255, 255, 0.1)' },
                        pointLabels: { color: '#9CA3AF' },
                        ticks: { display: false },
                        min: 0,
                        max: 100
                    }
                },
                plugins: {
                    legend: { labels: { color: '#F3F4F6' } }
                }
            }
        });
    }

    const progressCtx = document.getElementById("progressChart");
    if (progressCtx && stats.recentResults) {
        const sortedHistory = [...stats.recentResults].reverse();
        const labels = sortedHistory.map((_, index) => `Mock #${index + 1}`);
        const data = sortedHistory.map(r => r.overallScore);

        new Chart(progressCtx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Overall Grade',
                    data: data,
                    borderColor: '#10B981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    tension: 0.3,
                    fill: true,
                    borderWidth: 3
                }]
            },
            options: {
                scales: {
                    y: { 
                        grid: { color: 'rgba(255, 255, 255, 0.05)' },
                        ticks: { color: '#9CA3AF' },
                        min: 0,
                        max: 100
                    },
                    x: {
                        grid: { display: false },
                        ticks: { color: '#9CA3AF' }
                    }
                },
                plugins: {
                    legend: { labels: { color: '#F3F4F6' } }
                }
            }
        });
    }
}

// ==========================================
// MOCK INTERVIEW ROOM CONTROLLER
// ==========================================
let currentQuestionId = null;
let recordingTimer = null;
let timerSeconds = 0;
let browserTranscript = "";

async function initInterviewPage() {
    checkAuth();
    initNavigation();
    
    let isInterviewActive = false;

    function triggerProctoringViolation() {
        if (isInterviewActive) {
            isInterviewActive = false;
            clearInterval(recordingTimer);
            stopRecording();
            stopCamera();
            alert("PROCTORING VIOLATION: You switched tabs or navigated away. The mock interview attempt has been terminated.");
            window.location.href = "dashboard.html";
        }
    }

    // Tab lock listeners
    document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "hidden") {
            triggerProctoringViolation();
        }
    });

    window.addEventListener("blur", () => {
        triggerProctoringViolation();
    });

    const questionSelect = document.getElementById("question-select");
    const videoStream = document.getElementById("webcam-stream");
    const startCamBtn = document.getElementById("start-cam-btn");
    const startRecBtn = document.getElementById("start-rec-btn");
    const stopRecBtn = document.getElementById("stop-rec-btn");
    const submitBtn = document.getElementById("submit-interview-btn");
    
    // Load Questions function so we can reuse it when refreshing
    async function loadQuestionsList(selectQuestionId = null) {
        try {
            const qRes = await fetch(`${API_BASE}/questions`, { headers: getAuthHeaders() });
            const questions = await qRes.json();
            
            const grouped = questions.reduce((acc, q) => {
                const cat = q.category || "General";
                if (!acc[cat]) acc[cat] = [];
                acc[cat].push(q);
                return acc;
            }, {});

            let selectHTML = `<option value="">-- Choose a Question --</option>`;
            const categories = Object.keys(grouped).sort((a, b) => {
                const aCustom = a.startsWith("Custom");
                const bCustom = b.startsWith("Custom");
                if (aCustom && !bCustom) return 1;
                if (!aCustom && bCustom) return -1;
                return a.localeCompare(b);
            });

            categories.forEach(cat => {
                selectHTML += `<optgroup label="${cat}">`;
                grouped[cat].forEach(q => {
                    selectHTML += `<option value="${q.questionId}">${q.questionText.substring(0, 75)}...</option>`;
                });
                selectHTML += `</optgroup>`;
            });

            questionSelect.innerHTML = selectHTML;

            const bindChangeListener = () => {
                window.speechSynthesis.cancel();
                if (speakBtn) {
                    speakBtn.innerHTML = "🔊 Listen to Coach";
                    speakBtn.classList.remove("btn-primary");
                    speakBtn.classList.add("btn-outline-primary");
                }
                
                const selectedId = questionSelect.value;
                if (selectedId) {
                    const q = questions.find(item => item.questionId == selectedId);
                    document.getElementById("current-question-text").innerText = q.questionText;
                    document.getElementById("question-display-panel").classList.remove("d-none");
                    currentQuestionId = q.questionId;
                    startCamBtn.removeAttribute("disabled");
                } else {
                    document.getElementById("question-display-panel").classList.add("d-none");
                    currentQuestionId = null;
                    startCamBtn.setAttribute("disabled", "true");
                }
            };

            questionSelect.onchange = bindChangeListener;

            if (selectQuestionId) {
                questionSelect.value = selectQuestionId;
                bindChangeListener();
            }
            
            return questions;
        } catch (err) {
            console.error(err);
            return [];
        }
    }

    const speakBtn = document.getElementById("speak-question-btn");
    if (speakBtn) {
        speakBtn.addEventListener("click", () => {
            const text = document.getElementById("current-question-text").innerText;
            if (text && text !== "Select a question to start.") {
                window.speechSynthesis.cancel();
                const utterance = new SpeechSynthesisUtterance(text);
                const voices = window.speechSynthesis.getVoices();
                const engVoice = voices.find(v => v.lang.includes("en-") && v.name.includes("Google")) || 
                                 voices.find(v => v.lang.includes("en-")) || 
                                 voices[0];
                if (engVoice) utterance.voice = engVoice;
                utterance.rate = 1.0;
                
                speakBtn.innerHTML = "🔊 Speaking...";
                speakBtn.classList.add("btn-primary");
                speakBtn.classList.remove("btn-outline-primary");
                
                utterance.onend = () => {
                    speakBtn.innerHTML = "🔊 Listen to Coach";
                    speakBtn.classList.remove("btn-primary");
                    speakBtn.classList.add("btn-outline-primary");
                };
                utterance.onerror = () => {
                    speakBtn.innerHTML = "🔊 Listen to Coach";
                    speakBtn.classList.remove("btn-primary");
                    speakBtn.classList.add("btn-outline-primary");
                };
                window.speechSynthesis.speak(utterance);
            }
        });
    }

    // Load initial list
    let questionsPoolList = [];
    loadQuestionsList().then(list => {
        questionsPoolList = list;
    });

    const generateRandomQBtn = document.getElementById("generate-random-q-btn");
    if (generateRandomQBtn) {
        generateRandomQBtn.addEventListener("click", async () => {
            let category = "Java";
            const selectedVal = questionSelect.value;
            if (selectedVal && questionsPoolList.length > 0) {
                const q = questionsPoolList.find(item => item.questionId == selectedVal);
                if (q) {
                    category = q.category.replace("Custom - ", "");
                }
            }

            generateRandomQBtn.innerHTML = "⚡ Loading...";
            generateRandomQBtn.setAttribute("disabled", "true");

            try {
                const res = await fetch(`${API_BASE}/questions/generate-random?category=${encodeURIComponent(category)}`, {
                    method: "POST",
                    headers: getAuthHeaders()
                });

                if (res.ok) {
                    const newQ = await res.json();
                    alert("A fresh technical question has been generated for category: " + category);
                    const updatedList = await loadQuestionsList(newQ.questionId);
                    questionsPoolList = updatedList;
                } else {
                    const err = await res.text();
                    alert("Failed to generate question: " + err);
                }
            } catch (err) {
                alert("Connection error: " + err.message);
            } finally {
                generateRandomQBtn.innerHTML = "⚡ Fresh AI Q";
                generateRandomQBtn.removeAttribute("disabled");
            }
        });
    }

    // Access Webcam Camera
    startCamBtn.addEventListener("click", async () => {
        startCamBtn.innerHTML = `<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Accessing...`;
        const success = await startCamera(videoStream);
        if (success) {
            startCamBtn.classList.add("d-none");
            startRecBtn.classList.remove("d-none");
            if (window.isVirtualCameraActive) {
                document.getElementById("camera-feedback").innerHTML = `<span class="text-warning font-monospace">⚠️ Virtual Mock Webcam active (Simulation Mode)</span>`;
            } else {
                document.getElementById("camera-feedback").innerText = "Webcam active.";
            }
        } else {
            startCamBtn.innerHTML = "Start Camera";
        }
    });

    // Start Recording
    startRecBtn.addEventListener("click", () => {
        browserTranscript = "";
        window.speechSynthesis.cancel(); // Stop TTS on record
        
        // Start WebRTC and browser-native SpeechRecognition
        const recordingStarted = startRecording((text) => {
            browserTranscript = text;
            document.getElementById("speech-transcript-box").innerText = browserTranscript;
        });

        if (recordingStarted) {
            isInterviewActive = true; // Proctoring active
            startRecBtn.classList.add("d-none");
            stopRecBtn.classList.remove("d-none");
            document.getElementById("rec-status-badge").classList.remove("d-none");
            
            // Start Visualizer
            const canvas = document.getElementById("audio-wave-canvas");
            if (canvas) {
                startAudioVisualizer(canvas);
            }

            // Start UI Timer
            timerSeconds = 0;
            document.getElementById("timer-badge").innerText = "00:00";
            document.getElementById("timer-badge").classList.remove("d-none");
            
            recordingTimer = setInterval(() => {
                timerSeconds++;
                const mins = String(Math.floor(timerSeconds / 60)).padStart(2, '0');
                const secs = String(timerSeconds % 60).padStart(2, '0');
                document.getElementById("timer-badge").innerText = `${mins}:${secs}`;
            }, 1000);
        }
    });

    // Stop Recording
    stopRecBtn.addEventListener("click", async () => {
        isInterviewActive = false; // Turn off proctoring
        // Stop timer
        clearInterval(recordingTimer);
        document.getElementById("rec-status-badge").classList.add("d-none");
        stopRecBtn.classList.add("d-none");
        
        // Stop Visualizer
        stopAudioVisualizer();

        // Stop capture
        document.getElementById("camera-feedback").innerText = "Processing audio track...";
        const data = await stopRecording();
        
        window.recordedVideoBlob = data.videoBlob;
        window.transcriptionText = data.transcription;
        
        document.getElementById("camera-feedback").innerText = "Recording ready. Click 'Submit' to run AI analysis.";
        submitBtn.classList.remove("d-none");
        
        // Preview recorded video locally
        stopCamera();
        videoStream.srcObject = null;
        videoStream.src = URL.createObjectURL(window.recordedVideoBlob);
        videoStream.controls = true;
        videoStream.play();
    });

    // Submit Response
    submitBtn.addEventListener("click", async () => {
        if (!window.recordedVideoBlob) return;
        
        // Show overlay spinner
        document.getElementById("analysis-spinner-overlay").classList.remove("d-none");
        submitBtn.setAttribute("disabled", "true");

        const formData = new FormData();
        formData.append("questionId", currentQuestionId);
        formData.append("video_file", window.recordedVideoBlob, "recording.webm");
        formData.append("transcribed_text", window.transcriptionText);

        try {
            const res = await fetch(`${API_BASE}/interviews/submit`, {
                method: "POST",
                headers: {
                    "Authorization": "Bearer " + getToken()
                },
                body: formData
            });

            if (res.ok) {
                const result = await res.json();
                window.location.href = `results.html?interviewId=${result.interview.interviewId}`;
            } else {
                alert("Upload failed. Please try again.");
                document.getElementById("analysis-spinner-overlay").classList.add("d-none");
                submitBtn.removeAttribute("disabled");
            }
        } catch (err) {
            alert("Error connecting to server: " + err.message);
            document.getElementById("analysis-spinner-overlay").classList.add("d-none");
            submitBtn.removeAttribute("disabled");
        }
    });
}

// ==========================================
// RESULTS PAGE CONTROLLER
// ==========================================
async function initResultsPage() {
    checkAuth();
    initNavigation();
    
    const urlParams = new URLSearchParams(window.location.search);
    const interviewId = urlParams.get("interviewId");
    
    if (!interviewId) {
        alert("Missing interview identifier.");
        window.location.href = "dashboard.html";
        return;
    }

    try {
        const res = await fetch(`${API_BASE}/interviews/results/${interviewId}`, {
            headers: getAuthHeaders()
        });

        if (!res.ok) throw new Error("Result details not found");
        const r = await res.json();

        // Populate header details
        document.getElementById("result-category").innerText = r.interview.question.category;
        document.getElementById("result-question").innerText = r.interview.question.questionText;
        document.getElementById("result-date").innerText = formatDate(r.interview.interviewDate);
        
        // Populate visual scores
        document.getElementById("tech-score-val").innerText = r.technicalScore;
        document.getElementById("comm-score-val").innerText = r.communicationScore;
        document.getElementById("conf-score-val").innerText = r.confidenceScore;
        document.getElementById("eye-score-val").innerText = r.eyeContactScore;
        document.getElementById("sent-score-val").innerText = r.sentimentScore;
        
        const overallBadge = document.getElementById("overall-score-badge");
        overallBadge.innerText = r.overallScore + "%";
        if (r.overallScore >= 80) overallBadge.className = "score-badge high";
        else if (r.overallScore >= 70) overallBadge.className = "score-badge med";
        else overallBadge.className = "score-badge low";

        // Populate transcription
        const transBox = document.getElementById("transcription-text");
        if (transBox) {
            transBox.innerText = r.transcription ? r.transcription : "(No voice transcription captured)";
        }

        // Populate keywords checklist
        const keywordsBox = document.getElementById("keywords-checklist-box");
        if (keywordsBox) {
            const expectedKeywordsStr = r.interview.question.expectedKeywords;
            const expectedKeywords = expectedKeywordsStr 
                ? expectedKeywordsStr.split(",").map(k => k.trim()) 
                : [];
            
            if (expectedKeywords.length === 0) {
                keywordsBox.innerHTML = `<span class="text-muted small">No expected keywords defined for this question.</span>`;
            } else {
                const cleanedTrans = (r.transcription || "").toLowerCase();
                keywordsBox.innerHTML = expectedKeywords.map(kw => {
                    const match = cleanedTrans.includes(kw.toLowerCase());
                    if (match) {
                        return `<span class="badge bg-success bg-opacity-25 text-success border border-success border-opacity-35 py-2 px-3 font-monospace">✓ ${kw}</span>`;
                    } else {
                        return `<span class="badge bg-danger bg-opacity-10 text-danger border border-danger border-opacity-25 py-2 px-3 font-monospace">✗ ${kw}</span>`;
                    }
                }).join('');
            }
        }

        // Display feedback text
        document.getElementById("feedback-text").innerText = r.feedback;

        // Configure Report PDF Download Button
        const downloadBtn = document.getElementById("download-pdf-btn");
        downloadBtn.addEventListener("click", async () => {
            downloadBtn.innerHTML = `<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Generating...`;
            downloadBtn.setAttribute("disabled", "true");

            try {
                const response = await fetch(`${API_BASE}/interviews/report/${interviewId}`, {
                    headers: { "Authorization": "Bearer " + getToken() }
                });
                
                if (response.ok) {
                    const blob = await response.blob();
                    const url = window.URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = `interview_report_${interviewId}.pdf`;
                    document.body.appendChild(a);
                    a.click();
                    a.remove();
                } else {
                    alert("PDF Generation failed.");
                }
            } catch (e) {
                alert("PDF generation failed: " + e.message);
            } finally {
                downloadBtn.innerHTML = "Download PDF Report";
                downloadBtn.removeAttribute("disabled");
            }
        });

    } catch (err) {
        console.error(err);
        alert(err.message);
    }
}

// ==========================================
// ADMIN DASHBOARD CONTROLLER
// ==========================================
let editingQuestionId = null;

async function initAdminPage() {
    checkAdminAuth();
    initNavigation();

    // Setup tab buttons
    const tabQuestions = document.getElementById("tab-questions");
    const tabStudents = document.getElementById("tab-students");
    const tabAnalytics = document.getElementById("tab-analytics");
    
    const panelQuestions = document.getElementById("panel-questions");
    const panelStudents = document.getElementById("panel-students");
    const panelAnalytics = document.getElementById("panel-analytics");

    tabQuestions.addEventListener("click", () => {
        switchTab(tabQuestions, panelQuestions);
        loadAdminQuestions();
    });

    tabStudents.addEventListener("click", () => {
        switchTab(tabStudents, panelStudents);
        loadAdminStudents();
    });

    tabAnalytics.addEventListener("click", () => {
        switchTab(tabAnalytics, panelAnalytics);
        loadAdminAnalytics();
    });

    // Handle question modal submission
    const saveQBtn = document.getElementById("save-question-btn");
    saveQBtn.addEventListener("click", async () => {
        const category = document.getElementById("q-category").value;
        const difficulty = document.getElementById("q-difficulty").value;
        const questionText = document.getElementById("q-text").value;
        const expectedKeywords = document.getElementById("q-keywords").value;

        if (!category || !questionText) {
            alert("Category and Question text are required.");
            return;
        }

        const payload = { category, difficulty, questionText, expectedKeywords };
        const url = editingQuestionId 
            ? `${API_BASE}/admin/questions/${editingQuestionId}` 
            : `${API_BASE}/admin/questions`;
        const method = editingQuestionId ? "PUT" : "POST";

        try {
            const res = await fetch(url, {
                method: method,
                headers: getAuthHeaders(),
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                // Close modal
                const modalEl = document.getElementById("questionModal");
                const modal = bootstrap.Modal.getInstance(modalEl);
                modal.hide();
                loadAdminQuestions();
            } else {
                const err = await res.text();
                alert("Save failed: " + err);
            }
        } catch (e) {
            alert(e.message);
        }
    });

    // Reset editing question id when opening add modal
    document.getElementById("add-question-btn").addEventListener("click", () => {
        editingQuestionId = null;
        document.getElementById("questionModalLabel").innerText = "Add New Question";
        document.getElementById("q-category").value = "Java";
        document.getElementById("q-difficulty").value = "Easy";
        document.getElementById("q-text").value = "";
        document.getElementById("q-keywords").value = "";
    });

    // Initial load
    loadAdminQuestions();
}

function switchTab(activeTab, activePanel) {
    document.querySelectorAll(".admin-tab").forEach(t => t.classList.remove("active"));
    document.querySelectorAll(".admin-panel").forEach(p => p.classList.add("d-none"));
    
    activeTab.classList.add("active");
    activePanel.classList.remove("d-none");
}

async function loadAdminQuestions() {
    const listBody = document.getElementById("admin-questions-list");
    listBody.innerHTML = `<tr><td colspan="5" class="text-center"><span class="spinner-border spinner-border-sm" role="status"></span> Loading...</td></tr>`;

    try {
        const res = await fetch(`${API_BASE}/questions`, { headers: getAuthHeaders() });
        const questions = await res.json();

        listBody.innerHTML = questions.map(q => `
            <tr>
                <td><span class="badge bg-secondary font-monospace">${q.category}</span></td>
                <td><span class="badge ${q.difficulty === 'Easy' ? 'bg-success' : q.difficulty === 'Medium' ? 'bg-warning text-dark' : 'bg-danger'}">${q.difficulty}</span></td>
                <td class="text-truncate" style="max-width: 350px;">${q.questionText}</td>
                <td class="text-truncate" style="max-width: 200px;">${q.expectedKeywords || ''}</td>
                <td>
                    <button class="btn btn-sm btn-outline-light me-1" onclick="editQuestion(${q.questionId}, '${q.category}', '${q.difficulty}', \`${q.questionText.replace(/'/g, "\\'")}\`, '${q.expectedKeywords || ''}')">Edit</button>
                    <button class="btn btn-sm btn-outline-danger" onclick="deleteQuestion(${q.questionId})">Delete</button>
                </td>
            </tr>
        `).join('');
    } catch (e) {
        listBody.innerHTML = `<tr><td colspan="5" class="text-center text-danger">Failed to load questions.</td></tr>`;
    }
}

function editQuestion(id, category, difficulty, text, keywords) {
    editingQuestionId = id;
    document.getElementById("questionModalLabel").innerText = "Edit Question";
    document.getElementById("q-category").value = category;
    document.getElementById("q-difficulty").value = difficulty;
    document.getElementById("q-text").value = text;
    document.getElementById("q-keywords").value = keywords;

    const modalEl = document.getElementById("questionModal");
    const modal = new bootstrap.Modal(modalEl);
    modal.show();
}

async function deleteQuestion(id) {
    if (!confirm("Are you sure you want to delete this question?")) return;

    try {
        const res = await fetch(`${API_BASE}/admin/questions/${id}`, {
            method: "DELETE",
            headers: getAuthHeaders()
        });

        if (res.ok) {
            loadAdminQuestions();
        } else {
            alert("Delete failed.");
        }
    } catch (e) {
        alert(e.message);
    }
}

async function loadAdminStudents() {
    const listBody = document.getElementById("admin-students-list");
    listBody.innerHTML = `<tr><td colspan="6" class="text-center"><span class="spinner-border spinner-border-sm" role="status"></span> Loading...</td></tr>`;

    try {
        const res = await fetch(`${API_BASE}/admin/reports`, { headers: getAuthHeaders() });
        const reports = await res.json();

        listBody.innerHTML = reports.map(r => `
            <tr>
                <td>${r.interview.user.name}</td>
                <td>${r.interview.user.email}</td>
                <td><span class="badge bg-secondary font-monospace">${r.interview.question.category}</span></td>
                <td>${formatDate(r.interview.interviewDate)}</td>
                <td><strong>${r.overallScore}%</strong></td>
                <td>
                    <a href="results.html?interviewId=${r.interview.interviewId}" class="btn btn-sm btn-primary">View Feedbacks</a>
                </td>
            </tr>
        `).join('');
    } catch (e) {
        listBody.innerHTML = `<tr><td colspan="6" class="text-center text-danger">Failed to load student reports.</td></tr>`;
    }
}

async function loadAdminAnalytics() {
    try {
        const res = await fetch(`${API_BASE}/admin/analytics`, { headers: getAuthHeaders() });
        const analytics = await res.json();

        document.getElementById("analytics-total-students").innerText = analytics.totalStudents;
        document.getElementById("analytics-total-interviews").innerText = analytics.totalInterviews;
        document.getElementById("analytics-platform-avg").innerText = analytics.averagePlatformScore.toFixed(0) + "%";

        // Render category distribution graph
        renderAnalyticsChart(analytics.categoryDistribution);
    } catch (e) {
        console.error(e);
    }
}

let analyticsChartInstance = null;
function renderAnalyticsChart(dist) {
    const ctx = document.getElementById("analyticsChart");
    if (!ctx) return;

    if (analyticsChartInstance) {
        analyticsChartInstance.destroy();
    }

    const labels = Object.keys(dist);
    const data = Object.values(dist);

    analyticsChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Interviews Completed by Subject',
                data: data,
                backgroundColor: 'rgba(99, 102, 241, 0.6)',
                borderColor: '#6366F1',
                borderWidth: 2,
                borderRadius: 8
            }]
        },
        options: {
            scales: {
                y: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#9CA3AF' } },
                x: { grid: { display: false }, ticks: { color: '#9CA3AF' } }
            },
            plugins: {
                legend: { labels: { color: '#F3F4F6' } }
            }
        }
    });
}

// ==========================================
// GOALS & TRACKER HELPERS
// ==========================================
function initGoalsTracker(stats) {
    const mocksInput = document.getElementById("goal-mocks-input");
    const scoreInput = document.getElementById("goal-score-input");
    const saveBtn = document.getElementById("save-goals-btn");

    if (!mocksInput || !scoreInput || !saveBtn) return;

    // Load saved goals from LocalStorage or default
    let targetMocks = parseInt(localStorage.getItem("target_goal_mocks")) || 5;
    let targetScore = parseInt(localStorage.getItem("target_goal_score")) || 80;

    mocksInput.value = targetMocks;
    scoreInput.value = targetScore;

    const updateUI = () => {
        // Mock count progress (from stats.totalInterviews)
        const completedMocks = stats.totalInterviews || 0;
        const mockPct = Math.min(100, Math.round((completedMocks / targetMocks) * 100));
        
        document.getElementById("goal-mocks-status").innerText = `${completedMocks} / ${targetMocks}`;
        const mocksBar = document.getElementById("goal-mocks-progress-bar");
        mocksBar.style.width = `${mockPct}%`;
        mocksBar.className = `progress-bar ${mockPct >= 100 ? 'bg-success' : 'bg-info'}`;

        // Score progress (from stats.averageScore)
        const currentAvgScore = Math.round(stats.averageScore || 0);
        const scorePct = Math.min(100, Math.round((currentAvgScore / targetScore) * 100));

        document.getElementById("goal-score-status").innerText = `${currentAvgScore}% / ${targetScore}%`;
        const scoreBar = document.getElementById("goal-score-progress-bar");
        scoreBar.style.width = `${scorePct}%`;
        scoreBar.className = `progress-bar ${currentAvgScore >= targetScore ? 'bg-success' : 'bg-primary'}`;

        // Milestones checklist check
        const milestoneFirst = document.getElementById("milestone-first-mock");
        const milestoneScore = document.getElementById("milestone-target-score");
        const milestonePlacement = document.getElementById("milestone-placement");

        if (milestoneFirst) {
            milestoneFirst.checked = (completedMocks >= 1);
        }
        if (milestoneScore) {
            milestoneScore.checked = (completedMocks >= 1 && currentAvgScore >= targetScore);
        }
        if (milestonePlacement) {
            // Check if there is any attempt with placementTestId
            const hasPlacementAttempt = stats.recentResults && stats.recentResults.some(r => r.interview.placementTestId !== null);
            milestonePlacement.checked = hasPlacementAttempt;
        }
    };

    updateUI();

    saveBtn.addEventListener("click", () => {
        targetMocks = parseInt(mocksInput.value) || 5;
        targetScore = parseInt(scoreInput.value) || 80;

        localStorage.setItem("target_goal_mocks", targetMocks);
        localStorage.setItem("target_goal_score", targetScore);

        alert("Weekly preparation goals updated successfully!");
        updateUI();
    });
}

// ==========================================
// RESUME ANALYZER HELPERS
// ==========================================
function initResumeAnalyzer() {
    const jobRoleInput = document.getElementById("custom-job-role");
    const resumeTextarea = document.getElementById("custom-resume-text");
    const generateBtn = document.getElementById("generate-custom-btn");
    const resultBox = document.getElementById("custom-questions-result-box");
    const questionsList = document.getElementById("custom-questions-list");

    if (!generateBtn || !resultBox || !questionsList) return;

    generateBtn.addEventListener("click", async () => {
        const jobRole = jobRoleInput.value.trim();
        const resumeText = resumeTextarea.value.trim();

        if (!jobRole) {
            alert("Please enter or select a target job role.");
            return;
        }
        if (!resumeText) {
            alert("Please paste your resume or profile text details.");
            return;
        }

        generateBtn.innerHTML = `<span class="spinner-border spinner-border-sm" role="status"></span> Analyzing & Generating...`;
        generateBtn.setAttribute("disabled", "true");
        resultBox.classList.add("d-none");

        try {
            const res = await fetch(`${API_BASE}/questions/custom-generate`, {
                method: "POST",
                headers: getAuthHeaders(),
                body: JSON.stringify({ jobRole, resumeText })
            });

            if (res.ok) {
                const list = await res.json();
                questionsList.innerHTML = list.map((q, idx) => `
                    <div class="p-2 rounded bg-black bg-opacity-30 border border-secondary border-opacity-10">
                        <div class="d-flex justify-content-between mb-1">
                            <span class="badge bg-secondary font-monospace">Question ${idx+1} (${q.difficulty})</span>
                            <span class="text-primary small font-monospace">Keywords: ${q.expectedKeywords}</span>
                        </div>
                        <p class="text-white mb-0 small">${q.questionText}</p>
                    </div>
                `).join('');
                
                resultBox.classList.remove("d-none");
                // Clear fields
                resumeTextarea.value = "";
                alert("AI successfully generated 3 customized mock questions tailored for: " + jobRole);
            } else {
                const text = await res.text();
                alert("Failed to generate questions: " + text);
            }
        } catch (err) {
            alert("Connection error: " + err.message);
        } finally {
            generateBtn.innerHTML = "Generate Tailored Questions";
            generateBtn.removeAttribute("disabled");
        }
    });
}

// ==========================================
// SCHEDULER HELPERS
// ==========================================
async function loadSchedules() {
    const listDiv = document.getElementById("schedules-list");
    if (!listDiv) return;

    try {
        const res = await fetch(`${API_BASE}/schedules`, { headers: getAuthHeaders() });
        if (!res.ok) throw new Error("Failed to load schedules");
        const schedules = await res.json();

        if (schedules.length === 0) {
            listDiv.innerHTML = `<span class="text-muted small">No upcoming slots scheduled. Book one above!</span>`;
            return;
        }

        listDiv.innerHTML = schedules.map(s => {
            const time = new Date(s.scheduledTime).toLocaleString();
            return `
                <div class="d-flex justify-content-between align-items-center bg-black bg-opacity-20 p-2 rounded border border-secondary border-opacity-10">
                    <div>
                        <span class="badge bg-secondary font-monospace me-2">${s.category}</span>
                        <small class="text-secondary">${time}</small>
                    </div>
                    <div>
                        <a href="interview.html" class="btn btn-sm btn-success me-1 py-1">Attend</a>
                        <button class="btn btn-sm btn-outline-danger py-1" onclick="deleteSchedule(${s.scheduleId})">Cancel</button>
                    </div>
                </div>
            `;
        }).join('');
    } catch (e) {
        listDiv.innerHTML = `<span class="text-danger small">Error loading schedules list.</span>`;
    }
}

async function deleteSchedule(id) {
    if (!confirm("Cancel this scheduled mock interview?")) return;
    try {
        const res = await fetch(`${API_BASE}/schedules/${id}`, {
            method: "DELETE",
            headers: getAuthHeaders()
        });
        if (res.ok) {
            loadSchedules();
        } else {
            alert("Failed to cancel schedule.");
        }
    } catch (e) {
        alert(e.message);
    }
}
window.deleteSchedule = deleteSchedule;

// ==========================================
// MOCK PLACEMENT TEST ROUTER
// ==========================================
async function initPlacementPage() {
    checkAuth();
    initNavigation();

    const webcam = document.getElementById("webcam-stream");
    const startCamBtn = document.getElementById("start-cam-btn");
    const startRecBtn = document.getElementById("start-rec-btn");
    const stopRecBtn = document.getElementById("stop-rec-btn");
    const submitBtn = document.getElementById("submit-interview-btn");

    let placementQuestions = [];
    let currentStep = 0;
    const placementTestId = crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2);
    let browserTranscript = "";
    let recordingTimer = null;
    let timerSeconds = 0;
    let isInterviewActive = false;

    // Proctoring tab lock implementation
    function triggerProctoringViolation() {
        if (isInterviewActive) {
            isInterviewActive = false;
            clearInterval(recordingTimer);
            stopRecording();
            stopCamera();
            alert("PROCTORING VIOLATION: You switched tabs or navigated away. The Mock Placement Test has been terminated.");
            window.location.href = "dashboard.html";
        }
    }

    document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "hidden") triggerProctoringViolation();
    });
    window.addEventListener("blur", () => {
        triggerProctoringViolation();
    });

    const speakBtn = document.getElementById("speak-question-btn");
    if (speakBtn) {
        speakBtn.addEventListener("click", () => {
            const text = document.getElementById("current-question-text").innerText;
            if (text && text !== "Generating questions..." && text !== "Select a question to start.") {
                window.speechSynthesis.cancel();
                const utterance = new SpeechSynthesisUtterance(text);
                const voices = window.speechSynthesis.getVoices();
                const engVoice = voices.find(v => v.lang.includes("en-") && v.name.includes("Google")) || 
                                 voices.find(v => v.lang.includes("en-")) || 
                                 voices[0];
                if (engVoice) utterance.voice = engVoice;
                utterance.rate = 1.0;
                
                speakBtn.innerHTML = "🔊 Speaking...";
                speakBtn.classList.add("btn-primary");
                speakBtn.classList.remove("btn-outline-primary");
                
                utterance.onend = () => {
                    speakBtn.innerHTML = "🔊 Listen to Coach";
                    speakBtn.classList.remove("btn-primary");
                    speakBtn.classList.add("btn-outline-primary");
                };
                utterance.onerror = () => {
                    speakBtn.innerHTML = "🔊 Listen to Coach";
                    speakBtn.classList.remove("btn-primary");
                    speakBtn.classList.add("btn-outline-primary");
                };
                window.speechSynthesis.speak(utterance);
            }
        });
    }

    // 1. Fetch questions and prepare test bundle (3 Random Technical + 1 HR)
    try {
        const res = await fetch(`${API_BASE}/questions`, { headers: getAuthHeaders() });
        const allQuestions = await res.json();

        const techQuestions = allQuestions.filter(q => q.category !== "HR");
        const hrQuestions = allQuestions.filter(q => q.category === "HR");

        // Shuffle helper
        const shuffle = (array) => array.sort(() => Math.random() - 0.5);

        const selectedTech = shuffle(techQuestions).slice(0, 3);
        const selectedHr = shuffle(hrQuestions).slice(0, 1);

        placementQuestions = [...selectedTech, ...selectedHr];

        if (placementQuestions.length < 4) {
            alert("Database lacks sufficient questions to start a Placement test.");
            window.location.href = "dashboard.html";
            return;
        }

        loadPlacementStep();
    } catch (e) {
        console.error(e);
        alert("Failed to load Placement Test: " + e.message);
    }

    function loadPlacementStep() {
        if (currentStep >= 4) {
            finishPlacementExam();
            return;
        }

        window.speechSynthesis.cancel();
        if (speakBtn) {
            speakBtn.innerHTML = "🔊 Listen to Coach";
            speakBtn.classList.remove("btn-primary");
            speakBtn.classList.add("btn-outline-primary");
        }

        // Highlight step dot
        document.querySelectorAll(".dot-step").forEach((dot, index) => {
            dot.className = "dot-step";
            if (index === currentStep) dot.classList.add("active");
            else if (index < currentStep) dot.classList.add("completed");
        });

        const activeQ = placementQuestions[currentStep];
        document.getElementById("q-step-indicator").innerText = `Question ${currentStep + 1} of 4:`;
        document.getElementById("current-question-text").innerText = activeQ.questionText;
        document.getElementById("current-q-category").innerText = activeQ.category + " (" + activeQ.difficulty + ")";
        document.getElementById("speech-transcript-box").innerText = "(Transcriptions render here as you speak)";
        
        // Reset operational buttons
        startCamBtn.classList.remove("d-none");
        startCamBtn.innerHTML = "Initialize Camera";
        startRecBtn.classList.add("d-none");
        stopRecBtn.classList.add("d-none");
        submitBtn.classList.add("d-none");
        document.getElementById("camera-feedback").innerText = "Initialize the webcam to begin.";
    }

    // Camera initializer
    startCamBtn.addEventListener("click", async () => {
        startCamBtn.innerHTML = `<span class="spinner-border spinner-border-sm" role="status"></span> Connecting...`;
        const success = await startCamera(webcam);
        if (success) {
            startCamBtn.classList.add("d-none");
            startRecBtn.classList.remove("d-none");
            if (window.isVirtualCameraActive) {
                document.getElementById("camera-feedback").innerHTML = `<span class="text-warning font-monospace">⚠️ Virtual Mock Webcam active (Simulation Mode)</span>`;
            } else {
                document.getElementById("camera-feedback").innerText = "Camera active. Ready to record.";
            }
        } else {
            startCamBtn.innerHTML = "Initialize Camera";
        }
    });

    // Start Recording
    startRecBtn.addEventListener("click", () => {
        browserTranscript = "";
        window.speechSynthesis.cancel(); // Stop TTS on record
        
        const started = startRecording((text) => {
            browserTranscript = text;
            document.getElementById("speech-transcript-box").innerText = browserTranscript;
        });

        if (started) {
            isInterviewActive = true; // Engage proctoring
            startRecBtn.classList.add("d-none");
            stopRecBtn.classList.remove("d-none");
            document.getElementById("rec-status-badge").classList.remove("d-none");

            // Start visualizer
            const canvas = document.getElementById("audio-wave-canvas");
            if (canvas) {
                startAudioVisualizer(canvas);
            }

            // Timer
            timerSeconds = 0;
            const timerBadge = document.getElementById("timer-badge");
            timerBadge.innerText = "00:00";
            timerBadge.classList.remove("d-none");

            recordingTimer = setInterval(() => {
                timerSeconds++;
                const mins = String(Math.floor(timerSeconds / 60)).padStart(2, '0');
                const secs = String(timerSeconds % 60).padStart(2, '0');
                timerBadge.innerText = `${mins}:${secs}`;
            }, 1000);
        }
    });

    // Stop Recording
    stopRecBtn.addEventListener("click", async () => {
        isInterviewActive = false; // Disengage proctoring
        clearInterval(recordingTimer);
        document.getElementById("rec-status-badge").classList.add("d-none");
        stopRecBtn.classList.add("d-none");

        // Stop Visualizer
        stopAudioVisualizer();

        document.getElementById("camera-feedback").innerText = "Analyzing recording streams...";
        const data = await stopRecording();

        window.recordedVideoBlob = data.videoBlob;
        window.transcriptionText = data.transcription;

        document.getElementById("camera-feedback").innerText = "Response recorded. Click 'Submit' to proceed.";
        submitBtn.classList.remove("d-none");

        // Local video preview
        stopCamera();
        webcam.srcObject = null;
        webcam.src = URL.createObjectURL(window.recordedVideoBlob);
        webcam.controls = true;
        webcam.play();
    });

    // Submit Response
    submitBtn.addEventListener("click", async () => {
        if (!window.recordedVideoBlob) return;

        // Show spinner overlay
        document.getElementById("spinner-title").innerText = `Analyzing Question ${currentStep + 1} Response...`;
        document.getElementById("analysis-spinner-overlay").classList.remove("d-none");
        submitBtn.setAttribute("disabled", "true");

        const formData = new FormData();
        formData.append("questionId", placementQuestions[currentStep].questionId);
        formData.append("video_file", window.recordedVideoBlob, "recording.webm");
        formData.append("transcribed_text", window.transcriptionText);
        formData.append("placementTestId", placementTestId);

        try {
            const res = await fetch(`${API_BASE}/interviews/submit`, {
                method: "POST",
                headers: { "Authorization": "Bearer " + getToken() },
                body: formData
            });

            if (res.ok) {
                currentStep++;
                document.getElementById("analysis-spinner-overlay").classList.add("d-none");
                submitBtn.removeAttribute("disabled");
                loadPlacementStep();
            } else {
                alert("Upload failed. Repeating question.");
                document.getElementById("analysis-spinner-overlay").classList.add("d-none");
                submitBtn.removeAttribute("disabled");
            }
        } catch (e) {
            alert("Connection error: " + e.message);
            document.getElementById("analysis-spinner-overlay").classList.add("d-none");
            submitBtn.removeAttribute("disabled");
        }
    });

    async function finishPlacementExam() {
        // Load placement report view
        document.getElementById("exam-taking-view").classList.add("d-none");
        document.getElementById("exam-results-view").classList.remove("d-none");
        
        document.getElementById("cert-user-name").innerText = getUserName();

        try {
            const res = await fetch(`${API_BASE}/interviews/placement/${placementTestId}`, {
                headers: getAuthHeaders()
            });
            if (!res.ok) throw new Error("Failed to load placement results");
            const resultsList = await res.json();

            let total = 0, tech = 0, comm = 0, conf = 0;
            resultsList.forEach(r => {
                total += r.overallScore;
                tech += r.technicalScore;
                comm += r.communicationScore;
                conf += r.confidenceScore;
            });

            const count = resultsList.length;
            const avgOverall = Math.round(total / count);
            const avgTech = Math.round(tech / count);
            const avgComm = Math.round(comm / count);
            const avgConf = Math.round(conf / count);

            // Populate scores
            document.getElementById("pri-index-val").innerText = avgOverall + "%";
            document.getElementById("pri-avg-tech").innerText = avgTech + "%";
            document.getElementById("pri-avg-comm").innerText = avgComm + "%";
            document.getElementById("pri-avg-conf").innerText = avgConf + "%";

            const statusBadge = document.getElementById("pri-status-badge");
            const certCard = document.getElementById("cert-card");

            if (avgOverall >= 75) {
                statusBadge.innerText = "PLACEMENT READY";
                statusBadge.className = "badge bg-success fs-6 py-2 px-3";
                certCard.classList.add("ready");
            } else {
                statusBadge.innerText = "NEEDS PRACTICE";
                statusBadge.className = "badge bg-warning text-dark fs-6 py-2 px-3";
                certCard.classList.remove("ready");
            }

            // Populate results list
            const resultsBox = document.getElementById("exam-questions-results");
            resultsBox.innerHTML = resultsList.map((r, i) => `
                <div class="list-group-item bg-transparent text-secondary border-secondary border-opacity-10 d-flex justify-content-between align-items-center">
                    <div>
                        <h6 class="text-white mb-1">#${i + 1} - [${r.interview.question.category}]</h6>
                        <small class="d-block text-truncate" style="max-width: 450px;">${r.interview.question.questionText}</small>
                    </div>
                    <div class="text-end">
                        <span class="badge ${r.overallScore >= 80 ? 'bg-success' : r.overallScore >= 70 ? 'bg-warning text-dark' : 'bg-danger'} py-2 px-3">${r.overallScore}%</span>
                        <a href="results.html?interviewId=${r.interview.interviewId}" class="d-block text-primary small mt-1 text-decoration-none">Details</a>
                    </div>
                </div>
            `).join('');

        } catch (e) {
            console.error(e);
            alert("Error rendering results card: " + e.message);
        }
    }
}
