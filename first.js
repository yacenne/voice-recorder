// Get all DOM elements
const startBtn = document.getElementById('start-btn');
const stopBtn = document.getElementById('stop-btn');
const statusText = document.getElementById('status-text');
const durationElement = document.getElementById('duration');
const recordingStatus = document.getElementById('recording-status');

// Variables for recording
let mediaRecorder;
let audioChunks = [];
let startTime;
let timerInterval;

// Event listeners
startBtn.addEventListener('click', startRecording);
stopBtn.addEventListener('click', stopRecording);

// Function to start recording
async function startRecording() {
    try {
        // Request microphone access
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        
        // Create media recorder
        mediaRecorder = new MediaRecorder(stream);
        
        // When data is available, store it
        mediaRecorder.ondataavailable = (event) => {
            audioChunks.push(event.data);
        };
        
        // When recording stops, process the audio
        mediaRecorder.onstop = handleStop;
        
        // Start recording
        mediaRecorder.start();
        
        // Update UI
        startBtn.disabled = true;
        stopBtn.disabled = false;
        statusText.textContent = '🔴 Recording...';
        recordingStatus.textContent = 'Recording';
        
        // Start timer
        startTime = Date.now();
        timerInterval = setInterval(updateTimer, 100);
        
    } catch (error) {
        console.error('Error accessing microphone:', error);
        alert('Could not access microphone. Please allow microphone access.');
    }
}

// Function to stop recording
function stopRecording() {
    mediaRecorder.stop();
    
    // Stop all audio tracks
    mediaRecorder.stream.getTracks().forEach(track => track.stop());
    
    // Clear timer
    clearInterval(timerInterval);
    
    // Update UI
    startBtn.disabled = false;
    stopBtn.disabled = true;
    statusText.textContent = 'Processing audio...';
    recordingStatus.textContent = 'Not Recording';
}

// Function to handle recording stop
function handleStop() {
    // Create blob from audio chunks
    const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
    
    // Show size
    const sizeMB = (audioBlob.size / 1024 / 1024).toFixed(2);
    statusText.textContent = `✅ Recording complete! Size: ${sizeMB} MB`;
    
    // Reset for next recording
    audioChunks = [];
    
    // For now, just log the blob (we'll send to backend later)
    console.log('Audio recorded:', audioBlob);
    
    // Optional: Create download link to test
    createDownloadLink(audioBlob);
}

// Function to update timer
function updateTimer() {
    const elapsed = Date.now() - startTime;
    const seconds = Math.floor(elapsed / 1000);
    const milliseconds = Math.floor((elapsed % 1000) / 100);
    
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    
    durationElement.textContent = 
        `${minutes}:${remainingSeconds.toString().padStart(2, '0')}.${milliseconds}`;
}

// Function to create download link (for testing)
function createDownloadLink(audioBlob) {
    const url = URL.createObjectURL(audioBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `recording-${Date.now()}.webm`;
    a.textContent = 'Download Recording';
    a.style.display = 'block';
    a.style.marginTop = '20px';
    a.style.textAlign = 'center';
    a.style.color = '#fbbf24';
    
    document.querySelector('.audio-info').appendChild(a);
}

// Log when page loads
console.log('Voice Recorder loaded successfully!');
