// WebRTC and Speech Recognition Utilities for AI Interview Platform

let mediaStream = null;
let mediaRecorder = null;
let recordedChunks = [];
let speechRecognition = null;
let finalTranscript = "";
let isRecording = false;
let simulationInterval = null;
window.isVirtualCameraActive = false;

// Initialize camera and microphone preview
async function startCamera(videoElement) {
    try {
        if (mediaStream) {
            stopCamera();
        }
        
        mediaStream = await navigator.mediaDevices.getUserMedia({
            video: {
                width: { ideal: 1280 },
                height: { ideal: 720 },
                facingMode: "user"
            },
            audio: true
        });
        
        if (videoElement) {
            videoElement.srcObject = mediaStream;
        }
        window.isVirtualCameraActive = false;
        return true;
    } catch (err) {
        console.warn("Physical camera/microphone access failed. Initializing virtual simulation fallback. Error:", err);
        return startVirtualCamera(videoElement);
    }
}

// Start virtual simulated camera stream (for headless browser tests / no-camera devices)
async function startVirtualCamera(videoElement) {
    try {
        console.log("Setting up virtual camera simulation...");
        const canvas = document.createElement("canvas");
        canvas.width = 640;
        canvas.height = 480;
        const ctx = canvas.getContext("2d");
        
        let angle = 0;
        simulationInterval = setInterval(() => {
            // Draw gradient background
            const grad = ctx.createLinearGradient(0, 0, 640, 480);
            grad.addColorStop(0, "#1e1b4b");
            grad.addColorStop(1, "#0f172a");
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, 640, 480);
            
            // Draw grid lines
            ctx.strokeStyle = "rgba(99, 102, 241, 0.05)";
            ctx.lineWidth = 1;
            for (let i = 0; i < 640; i += 40) {
                ctx.beginPath();
                ctx.moveTo(i, 0);
                ctx.lineTo(i, 480);
                ctx.stroke();
            }
            for (let j = 0; j < 480; j += 40) {
                ctx.beginPath();
                ctx.moveTo(0, j);
                ctx.lineTo(640, j);
                ctx.stroke();
            }
            
            // Draw shoulder silhouette
            ctx.fillStyle = "rgba(99, 102, 241, 0.3)";
            ctx.beginPath();
            ctx.ellipse(320, 410, 160, 90, 0, 0, Math.PI * 2);
            ctx.fill();
            
            // Draw head silhouette
            ctx.fillStyle = "rgba(99, 102, 241, 0.2)";
            ctx.beginPath();
            ctx.arc(320, 250, 110, 0, Math.PI * 2);
            ctx.fill();
            
            // Eyes
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(280, 230, 20, 0, Math.PI * 2);
            ctx.arc(360, 230, 20, 0, Math.PI * 2);
            ctx.fill();
            
            // Pupils looking back and forth (eye contact movement)
            ctx.fillStyle = "#4f46e5";
            const eyeOffset = Math.sin(angle) * 7;
            ctx.beginPath();
            ctx.arc(280 + eyeOffset, 230, 8, 0, Math.PI * 2);
            ctx.arc(360 + eyeOffset, 230, 8, 0, Math.PI * 2);
            ctx.fill();
            
            // Pupil reflections
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(282 + eyeOffset, 228, 3, 0, Math.PI * 2);
            ctx.arc(362 + eyeOffset, 228, 3, 0, Math.PI * 2);
            ctx.fill();
            
            // Mouth opening and closing to simulate speaking
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 4;
            ctx.beginPath();
            const speakHeight = 5 + Math.abs(Math.sin(angle * 3)) * 12;
            ctx.ellipse(320, 305, 22, speakHeight, 0, 0, Math.PI * 2);
            ctx.stroke();
            
            // Simulator labels
            ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
            ctx.font = "bold 14px monospace";
            ctx.textAlign = "center";
            ctx.fillText("[ VIRTUAL WEBCAM SIMULATOR ]", 320, 40);
            ctx.fillText("Eye Contact Track: ENGAGED", 320, 445);
            
            angle += 0.05;
        }, 33); // ~30 fps
        
        const canvasStream = canvas.captureStream(30);
        
        // Setup silent oscillator audio source
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        const audioCtxMock = new AudioContext();
        const mockDest = audioCtxMock.createMediaStreamDestination();
        const osc = audioCtxMock.createOscillator();
        const gainNode = audioCtxMock.createGain();
        gainNode.gain.value = 0.001; // silent beep
        osc.connect(gainNode);
        gainNode.connect(mockDest);
        osc.start();
        
        // Combine video and audio into simulated MediaStream
        mediaStream = new MediaStream([
            canvasStream.getVideoTracks()[0],
            mockDest.stream.getAudioTracks()[0]
        ]);
        
        if (videoElement) {
            videoElement.srcObject = mediaStream;
        }
        window.isVirtualCameraActive = true;
        return true;
    } catch (simErr) {
        console.error("Virtual webcam setup failed:", simErr);
        alert("Unable to access camera or microphone. Please check permissions.");
        window.isVirtualCameraActive = false;
        return false;
    }
}

// Release media streams
function stopCamera() {
    if (simulationInterval) {
        clearInterval(simulationInterval);
        simulationInterval = null;
    }
    if (mediaStream) {
        mediaStream.getTracks().forEach(track => track.stop());
        mediaStream = null;
    }
    window.isVirtualCameraActive = false;
}

// Start recording audio and video
function startRecording(onTranscriptUpdate) {
    if (!mediaStream) {
        console.error("No active media stream to record.");
        return false;
    }

    recordedChunks = [];
    finalTranscript = "";
    
    // Choose appropriate mime type supported by browser
    let options = { mimeType: 'video/webm;codecs=vp9,opus' };
    if (!MediaRecorder.isTypeSupported(options.mimeType)) {
        options = { mimeType: 'video/webm;codecs=vp8,opus' };
        if (!MediaRecorder.isTypeSupported(options.mimeType)) {
            options = { mimeType: 'video/webm' };
            if (!MediaRecorder.isTypeSupported(options.mimeType)) {
                options = { mimeType: 'video/mp4' };
            }
        }
    }

    try {
        mediaRecorder = new MediaRecorder(mediaStream, options);
    } catch (e) {
        console.error("Exception while creating MediaRecorder:", e);
        mediaRecorder = new MediaRecorder(mediaStream);
    }

    mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
            recordedChunks.push(event.data);
        }
    };

    mediaRecorder.start(10); // Capture in chunks of 10ms
    isRecording = true;

    // Start Web Speech API Speech Recognition
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
        speechRecognition = new SpeechRecognition();
        speechRecognition.continuous = true;
        speechRecognition.interimResults = true;
        speechRecognition.lang = 'en-US';

        speechRecognition.onresult = (event) => {
            let interimTranscript = '';
            for (let i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) {
                    finalTranscript += event.results[i][0].transcript + " ";
                } else {
                    interimTranscript += event.results[i][0].transcript;
                }
            }
            if (onTranscriptUpdate) {
                onTranscriptUpdate(finalTranscript.trim() + " " + interimTranscript);
            }
        };

        speechRecognition.onerror = (event) => {
            console.error("Speech recognition error:", event.error);
        };

        speechRecognition.onend = () => {
            // Keep restarting recognition while recording is in progress
            if (isRecording) {
                try {
                    speechRecognition.start();
                } catch (err) {
                    // Ignore start errors
                }
            }
        };

        speechRecognition.start();
    } else {
        console.warn("Browser SpeechRecognition not supported. Falling back to backend transcription.");
    }

    return true;
}

// Stop recording
function stopRecording() {
    return new Promise((resolve) => {
        isRecording = false;

        // Stop Speech Recognition
        if (speechRecognition) {
            speechRecognition.stop();
            speechRecognition = null;
        }

        if (mediaRecorder && mediaRecorder.state !== "inactive") {
            mediaRecorder.onstop = () => {
                const videoBlob = new Blob(recordedChunks, { type: mediaRecorder.mimeType || 'video/webm' });
                resolve({
                    videoBlob: videoBlob,
                    transcription: finalTranscript.trim()
                });
            };
            mediaRecorder.stop();
        } else {
            resolve({
                videoBlob: null,
                transcription: finalTranscript.trim()
            });
        }
    });
}

// Audio Visualizer Variables
let audioCtx = null;
let analyserNode = null;
let sourceNode = null;
let animationFrameId = null;

function startAudioVisualizer(canvas) {
    if (!mediaStream || !canvas) return;
    
    if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
    }
    
    try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        audioCtx = new AudioContext();
        analyserNode = audioCtx.createAnalyser();
        analyserNode.fftSize = 64;
        
        sourceNode = audioCtx.createMediaStreamSource(mediaStream);
        sourceNode.connect(analyserNode);
        
        const bufferLength = analyserNode.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        
        const canvasCtx = canvas.getContext("2d");
        const width = canvas.width;
        const height = canvas.height;
        
        function draw() {
            animationFrameId = requestAnimationFrame(draw);
            analyserNode.getByteFrequencyData(dataArray);
            
            canvasCtx.fillStyle = "rgba(8, 12, 20, 0.4)";
            canvasCtx.fillRect(0, 0, width, height);
            
            const barWidth = (width / bufferLength) * 1.5;
            let barHeight;
            let x = 0;
            
            for (let i = 0; i < bufferLength; i++) {
                barHeight = (dataArray[i] / 255) * height * 0.9;
                
                // Color gradient transition
                const green = 180 + (barHeight * 3);
                canvasCtx.fillStyle = `rgb(99, 102, ${Math.min(255, green)})`;
                canvasCtx.fillRect(x, height - barHeight, barWidth - 1, barHeight);
                x += barWidth;
            }
        }
        draw();
    } catch (err) {
        console.error("Audio Visualizer Init Error:", err);
    }
}

function stopAudioVisualizer() {
    if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
    }
    if (sourceNode) {
        try { sourceNode.disconnect(); } catch (e) {}
        sourceNode = null;
    }
    if (analyserNode) {
        try { analyserNode.disconnect(); } catch (e) {}
        analyserNode = null;
    }
    if (audioCtx && audioCtx.state !== "closed") {
        try { audioCtx.close(); } catch (e) {}
        audioCtx = null;
    }
}

window.startAudioVisualizer = startAudioVisualizer;
window.stopAudioVisualizer = stopAudioVisualizer;
