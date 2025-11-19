// Configuration
const MODES = {
    work: 25 * 60,
    short: 5 * 60,
    long: 15 * 60
};

// DOM Elements
const timeDisplay = document.getElementById('time-display');
const toggleBtn = document.getElementById('btn-toggle');
const resetBtn = document.getElementById('btn-reset');
const modeBtns = document.querySelectorAll('.mode-btn');
const progressCircle = document.querySelector('.progress-ring__circle');

// State
let timeLeft = MODES.work;
let currentMode = 'work';
let isRunning = false;
let timerId = null;

// Circle Progress Setup
const radius = progressCircle.r.baseVal.value;
const circumference = radius * 2 * Math.PI;

progressCircle.style.strokeDasharray = `${circumference} ${circumference}`;
progressCircle.style.strokeDashoffset = circumference;

function setProgress(percent) {
    const offset = circumference - (percent / 100) * circumference;
    progressCircle.style.strokeDashoffset = offset;
}

// Timer Logic
function formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

function updateDisplay() {
    timeDisplay.textContent = formatTime(timeLeft);
    document.title = `${formatTime(timeLeft)} - Focus Flow`;

    const totalTime = MODES[currentMode];
    const percent = ((totalTime - timeLeft) / totalTime) * 100;
    // Invert progress for countdown effect (full to empty)
    // Actually, let's do empty to full or full to empty?
    // Standard is full to empty.
    // If offset is circumference, it's empty. If 0, it's full.
    // We want it to start full (offset 0) and go to empty (offset circumference).

    const offset = (percent / 100) * circumference;
    // Wait, let's re-think.
    // At start: timeLeft = totalTime. percent = 0. offset = 0. Full circle?
    // strokeDashoffset = 0 means full.
    // strokeDashoffset = circumference means empty.

    // We want it to shrink.
    // So we need offset to go from 0 to circumference.
    progressCircle.style.strokeDashoffset = offset;
}

function startTimer() {
    if (isRunning) return;

    isRunning = true;
    toggleBtn.textContent = 'Pause';
    toggleBtn.classList.add('active'); // Optional styling

    timerId = setInterval(() => {
        timeLeft--;
        updateDisplay();

        if (timeLeft <= 0) {
            clearInterval(timerId);
            isRunning = false;
            toggleBtn.textContent = 'Start';
            // Optional: Play sound
            alert('Time is up!');
            resetTimer();
        }
    }, 1000);
}

function pauseTimer() {
    if (!isRunning) return;

    isRunning = false;
    clearInterval(timerId);
    toggleBtn.textContent = 'Start';
    toggleBtn.classList.remove('active');
}

function resetTimer() {
    pauseTimer();
    timeLeft = MODES[currentMode];
    updateDisplay();
}

function switchMode(mode) {
    currentMode = mode;
    timeLeft = MODES[mode];

    // Update UI
    modeBtns.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.mode === mode) {
            btn.classList.add('active');
        }
    });

    resetTimer();
}

// Event Listeners
toggleBtn.addEventListener('click', () => {
    if (isRunning) {
        pauseTimer();
    } else {
        startTimer();
    }
});

resetBtn.addEventListener('click', resetTimer);

modeBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        const mode = e.target.dataset.mode;
        switchMode(mode);
    });
});

// Initialize
updateDisplay();
// Set initial progress to full
progressCircle.style.strokeDashoffset = 0;
