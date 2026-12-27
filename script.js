// --- 1. COURSE DATA & CONTENT GENERATOR ---
const courseData = {
    day1: "ffff jjjj ffjj jjff fj fj jf jf f j f j ff jj",
    day2: "asdf jkl; asdf jkl; as df jk l; a s d f j k l ;",
    day3: "fg jh gh gf hj hg f g j h g h fgh jhg ghf",
    day4: "ded kik ed ik de ki e i d k e d i k",
    day5: "frf juj rf ju fr ju r u f j r u f j",
    day6: "ftf jyj tf yj ft yj t y f j t y f j",
    day7: "asdfg hjkl; qwert yuiop asdfg hjkl; qwert yuiop",
    day8: "aqa p;p qa p; aq p; q p a ; q p a ;",
    day9: "sws lol ws lo sw lo w o s l w o s l",
    day10: "qwertyuiop qwertyuiop qwert yuiop pioyutrewq",
    day11: "dcd mkm cd km dc mk c m d k c m d k",
    day12: "fvf njn vf nj fv jn v n f j v n f j",
    day13: "sxs k,k xs k, sx ,k x , s k x , s k",
    day14: "aza l.l za l. az .l z . a l z . a l",
    day15: "zxcvbnm,.",
    day16: "the quick brown fox jumps over the lazy dog",
    day17: "The Quick Brown Fox Jumps Over The Lazy Dog",
    day18: "Shift Left Shift Right Practice Makes Perfect",
    day19: "12345 67890 13579 24680 123 456 789 0",
    day20: "!@#$% ^&*() !@# $%^ &*() [] {} <> ?",
    day21: "hello world coding master typing faster better",
    day22: "rhythm accommodate embarrass fluorescent occurrence",
    day23: "How are you doing today? I am learning to type fast.",
    day24: "Programming is the art of telling another human what one wants the computer to do.",
    day25: "Touch typing is a style of typing. Although the phrase refers to typing without using the sense of sight to find the keys.",
    day26: "Focus on precision. Every single keystroke must be absolutely perfect without any mistakes.",
    day27: "speed speed speed fast fast fast quick quick quick hurry run sprint dash",
    day28: "turn on blind mode now and type this sentence entirely from your memory.",
    day29: "Mixed Test! 123 Days, 45 Apples, and 67% accuracy is not enough for the final (exam).",
    day30: "Final Examination: The ultimate test of your 30-day journey. Congratulations on making it this far!",
    sentences: "the quick brown fox jumps over the lazy dog. practice makes perfect. coding is fun."
};

// --- 2. KEYBOARD MAPPING ---
const keyboardLayout = [
    [
        { char: 'q', finger: 'left-pinky' }, { char: 'w', finger: 'left-ring' }, 
        { char: 'e', finger: 'left-middle' }, { char: 'r', finger: 'left-index' }, 
        { char: 't', finger: 'left-index' }, { char: 'y', finger: 'right-index' }, 
        { char: 'u', finger: 'right-index' }, { char: 'i', finger: 'right-middle' }, 
        { char: 'o', finger: 'right-ring' }, { char: 'p', finger: 'right-pinky' }
    ],
    [
        { char: 'a', finger: 'left-pinky' }, { char: 's', finger: 'left-ring' }, 
        { char: 'd', finger: 'left-middle' }, { char: 'f', finger: 'left-index' }, 
        { char: 'g', finger: 'left-index' }, { char: 'h', finger: 'right-index' }, 
        { char: 'j', finger: 'right-index' }, { char: 'k', finger: 'right-middle' }, 
        { char: 'l', finger: 'right-ring' }, { char: ';', finger: 'right-pinky' }
    ],
    [
        { char: 'z', finger: 'left-pinky' }, { char: 'x', finger: 'left-ring' }, 
        { char: 'c', finger: 'left-middle' }, { char: 'v', finger: 'left-index' }, 
        { char: 'b', finger: 'left-index' }, { char: 'n', finger: 'right-index' }, 
        { char: 'm', finger: 'right-index' }, { char: ',', finger: 'right-middle' }, 
        { char: '.', finger: 'right-ring' }
    ]
];

// --- 3. STATE MANAGEMENT ---
let state = {
    originalText: "",
    chars: [],       
    currentIndex: 0,
    startTime: null,
    errors: 0,
    totalTyped: 0,
    isFinished: false,
    timerInterval: null,
    weakKeys: JSON.parse(localStorage.getItem('proType_weakKeys')) || {},
    completedLessons: JSON.parse(localStorage.getItem('proType_completed')) || [], 
    dailySeconds: 0,
    dailyGoalSeconds: 15 * 60,
    settings: {
        sound: true,
        blindMode: false,
        theme: localStorage.getItem('proType_theme') || 'light'
    }
};

// --- AUDIO SYSTEM ---
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
const bufferSize = audioCtx.sampleRate * 0.1; 
const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
const output = noiseBuffer.getChannelData(0);
for (let i = 0; i < bufferSize; i++) {
    output[i] = Math.random() * 2 - 1; 
}

function playSound(type) {
    if (!state.settings.sound) return;
    
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }

    const now = audioCtx.currentTime;
    
    if (type === 'correct') {
        const noiseSource = audioCtx.createBufferSource();
        noiseSource.buffer = noiseBuffer;
        const noiseFilter = audioCtx.createBiquadFilter();
        noiseFilter.type = 'bandpass';
        noiseFilter.frequency.value = 800; 
        const noiseGain = audioCtx.createGain();
        noiseGain.gain.setValueAtTime(1.8, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.04);
        
        noiseSource.connect(noiseFilter);
        noiseFilter.connect(noiseGain);
        noiseGain.connect(audioCtx.destination);
        noiseSource.start(now);
        noiseSource.stop(now + 0.04);

        const clickOsc = audioCtx.createOscillator();
        clickOsc.type = 'square';
        clickOsc.frequency.setValueAtTime(2500, now); 
        clickOsc.frequency.exponentialRampToValueAtTime(100, now + 0.02);
        const clickGain = audioCtx.createGain();
        clickGain.gain.setValueAtTime(0.15, now);
        clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.02);
        
        clickOsc.connect(clickGain);
        clickGain.connect(audioCtx.destination);
        clickOsc.start(now);
        clickOsc.stop(now + 0.02);
    } else {
        const errOsc = audioCtx.createOscillator();
        const errGain = audioCtx.createGain();
        errOsc.type = 'triangle';
        errOsc.frequency.setValueAtTime(150, now);
        errOsc.frequency.exponentialRampToValueAtTime(40, now + 0.1);
        errGain.gain.setValueAtTime(0.5, now);
        errGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        
        errOsc.connect(errGain);
        errGain.connect(audioCtx.destination);
        errOsc.start(now);
        errOsc.stop(now + 0.15);
    }
}

// --- 4. INITIALIZATION & UI SETUP ---
document.addEventListener('DOMContentLoaded', () => {
    initKeyboard();
    applyKeyboardHeatmap(); 
    applyTheme(state.settings.theme);
    updateDashboardBestStats();
    checkDailyGoalReset(); 
    updateDailyGoalUI();
    updateCourseDropdownUI(); 
    loadLesson(document.getElementById('course-select').value);
    
    document.getElementById('course-select').addEventListener('change', (e) => loadLesson(e.target.value));
    document.getElementById('btn-restart').addEventListener('click', restartLesson);
    document.getElementById('btn-theme').addEventListener('click', toggleTheme);
    document.getElementById('btn-sound').addEventListener('click', toggleSound);
    document.getElementById('btn-blind').addEventListener('click', toggleBlindMode);
    document.getElementById('btn-next').addEventListener('click', nextLesson);
    
    const arena = document.getElementById('typing-arena');
    arena.addEventListener('keydown', handleTyping);
    
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.key === 'r') {
            e.preventDefault();
            restartLesson();
        }
    });

    arena.focus();
    arena.addEventListener('blur', () => { if(!state.isFinished) arena.focus(); });
});

function initKeyboard() {
    const kb = document.getElementById('virtual-keyboard');
    kb.innerHTML = '';
    
    keyboardLayout.forEach(row => {
        const rowDiv = document.createElement('div');
        rowDiv.className = 'row';
        row.forEach(keyData => {
            const keyEl = document.createElement('div');
            keyEl.className = `key finger-${keyData.finger}`;
            keyEl.id = `key-${keyData.char}`;
            keyEl.textContent = keyData.char.toUpperCase();
            rowDiv.appendChild(keyEl);
        });
        kb.appendChild(rowDiv);
    });

    const spaceRow = document.createElement('div');
    spaceRow.className = 'row';
    const spaceKey = document.createElement('div');
    spaceKey.className = 'key space finger-thumb';
    spaceKey.id = 'key-space';
    spaceKey.textContent = 'SPACE';
    spaceRow.appendChild(spaceKey);
    kb.appendChild(spaceRow);
}

// --- 9. KEYBOARD HEATMAP ANALYZER ---
function applyKeyboardHeatmap() {
    document.querySelectorAll('.key').forEach(k => {
        k.classList.remove('heatmap-low', 'heatmap-medium', 'heatmap-high');
    });

    const weakKeys = state.weakKeys;
    const keysArray = Object.keys(weakKeys);
    if (keysArray.length === 0) return;

    let maxErrors = 0;
    for (let k of keysArray) {
        if (weakKeys[k] > maxErrors) {
            maxErrors = weakKeys[k];
        }
    }

    for (let char in weakKeys) {
        const errorCount = weakKeys[char];
        const keyEl = document.getElementById(`key-${char}`);
        
        if (keyEl) {
            const severity = errorCount / maxErrors;
            if (severity > 0.66) {
                keyEl.classList.add('heatmap-high');   
            } else if (severity > 0.33) {
                keyEl.classList.add('heatmap-medium'); 
            } else {
                keyEl.classList.add('heatmap-low');    
            }
        }
    }
}

// --- COURSE PROGRESS & UNLOCK UI ---
function updateCourseDropdownUI() {
    const select = document.getElementById('course-select');
    let highestUnlockedDay = 1; 

    state.completedLessons.forEach(lesson => {
        if (lesson.startsWith('day')) {
            let dayNum = parseInt(lesson.replace('day', ''));
            if (dayNum >= highestUnlockedDay) {
                highestUnlockedDay = dayNum + 1; 
            }
        }
    });

    Array.from(select.options).forEach(option => {
        let baseText = option.text.replace('✅ ', '').replace('🔒 ', '');
        
        if (option.value.startsWith('day')) {
            let dayNum = parseInt(option.value.replace('day', ''));
            if (state.completedLessons.includes(option.value)) {
                option.text = '✅ ' + baseText;
                option.disabled = false;
            } else if (dayNum <= highestUnlockedDay) {
                option.text = baseText;
                option.disabled = false;
            } else {
                option.text = '🔒 ' + baseText;
                option.disabled = true;
            }
        } else {
            option.disabled = false;
        }
    });
}

// --- 5. CORE TYPING ENGINE ---
function loadLesson(lessonKey) {
    clearInterval(state.timerInterval);
    let text = courseData[lessonKey];
    
    if (lessonKey === 'custom') {
        let userText = prompt("Paste the text you want to practice:");
        if (userText && userText.trim().length > 0) {
            text = userText.trim();
        } else {
            alert("No text entered! Loading Day 1 instead.");
            document.getElementById('course-select').value = 'day1';
            text = courseData.day1;
        }
    } else if (lessonKey === 'weak') {
        text = generateWeakKeyText();
    }
    
    if (!text) text = courseData.day1;

    if (lessonKey === 'day28' && !state.settings.blindMode) {
        toggleBlindMode(true); 
    } else if (lessonKey !== 'day28' && state.settings.blindMode) {
        toggleBlindMode(false); 
    }
    
    state.originalText = text;
    state.currentIndex = 0;
    state.startTime = null;
    state.errors = 0;
    state.totalTyped = 0;
    state.isFinished = false;

    const display = document.getElementById('text-display');
    display.innerHTML = '';
    display.style.transform = 'translateY(0px)'; // Reset scroll position
    state.chars = [];

    text.split('').forEach((char, index) => {
        const span = document.createElement('span');
        span.textContent = char;
        span.className = 'char';
        if (index === 0) span.classList.add('active');
        display.appendChild(span);
        state.chars.push({ el: span, char: char });
    });

    document.getElementById('results-overlay').classList.remove('show');
    updateLiveStats();
    highlightVirtualKey();
}

// --- NEW: SMOOTH LINE SCROLLING FUNCTION ---
function updateScrollPosition() {
    const activeChar = document.querySelector('.char.active');
    if (!activeChar) return;
    
    const display = document.getElementById('text-display');
    const charTopOffset = activeChar.offsetTop;
    
    // Agar text doosri line ya usse neeche jata hai (approx > 50px offset)
    // Toh screen ko smoothly upar khiskao
    if (charTopOffset > 50) {
        display.style.transform = `translateY(-${charTopOffset - 50}px)`;
    } else {
        display.style.transform = `translateY(0px)`;
    }
}

function handleTyping(e) {
    if (e.ctrlKey || e.altKey || e.metaKey || e.key.length > 1 && e.key !== 'Backspace' && e.key !== ' ') return;
    e.preventDefault(); 

    if (state.isFinished) return;

    if (state.currentIndex === 0 && !state.startTime && e.key !== 'Backspace') {
        state.startTime = Date.now();
        state.timerInterval = setInterval(updateLiveStats, 1000);
    }

    const currentTarget = state.chars[state.currentIndex];

    if (e.key === 'Backspace') {
        if (state.currentIndex > 0) {
            currentTarget.el.classList.remove('active');
            state.currentIndex--;
            const prevTarget = state.chars[state.currentIndex];
            prevTarget.el.className = 'char active';
            highlightVirtualKey();
            updateScrollPosition(); // Update scroll on backspace
        }
        return;
    }

    const typedChar = e.key;
    const expectedChar = currentTarget.char;
    state.totalTyped++;

    const virtualKeyId = expectedChar === ' ' ? 'key-space' : `key-${expectedChar.toLowerCase()}`;
    const vKey = document.getElementById(virtualKeyId);

    if (typedChar === expectedChar) {
        currentTarget.el.className = 'char correct';
        playSound('correct');
        if (vKey && !state.settings.blindMode) triggerKeyAnimation(vKey, 'pressed-correct');
    } else {
        currentTarget.el.className = 'char incorrect';
        state.errors++;
        playSound('error');
        if (vKey && !state.settings.blindMode) triggerKeyAnimation(vKey, 'pressed-incorrect');
        
        const charKey = expectedChar.toLowerCase();
        if (charKey !== ' ') {
            state.weakKeys[charKey] = (state.weakKeys[charKey] || 0) + 1;
            localStorage.setItem('proType_weakKeys', JSON.stringify(state.weakKeys));
            applyKeyboardHeatmap(); 
        }
    }

    state.currentIndex++;
    if (state.currentIndex < state.chars.length) {
        state.chars[state.currentIndex].el.className = 'char active';
        highlightVirtualKey();
        updateScrollPosition(); // Update scroll after moving forward
    } else {
        finishLesson();
    }
}

function highlightVirtualKey() {
    document.querySelectorAll('.key').forEach(k => k.classList.remove('active-target'));
    if (state.isFinished || state.settings.blindMode) return;
    
    const expectedChar = state.chars[state.currentIndex].char;
    const targetId = expectedChar === ' ' ? 'key-space' : `key-${expectedChar.toLowerCase()}`;
    const targetKey = document.getElementById(targetId);
    if (targetKey) targetKey.classList.add('active-target');
}

function triggerKeyAnimation(element, className) {
    element.classList.add(className);
    setTimeout(() => element.classList.remove(className), 150);
}

// --- 6. STATISTICS & DAILY GOAL STORAGE ---
function checkDailyGoalReset() {
    const today = new Date().toDateString();
    const savedDate = localStorage.getItem('proType_date');
    if (savedDate !== today) {
        localStorage.setItem('proType_date', today);
        localStorage.setItem('proType_dailySeconds', '0');
        state.dailySeconds = 0;
    } else {
        state.dailySeconds = parseInt(localStorage.getItem('proType_dailySeconds')) || 0;
    }
}

function updateDailyGoalUI() {
    let percentage = (state.dailySeconds / state.dailyGoalSeconds) * 100;
    if (percentage > 100) percentage = 100;
    document.getElementById('daily-progress').style.width = percentage + '%';
}

function updateLiveStats() {
    if (!state.startTime) return;
    
    state.dailySeconds++;
    localStorage.setItem('proType_dailySeconds', state.dailySeconds);
    updateDailyGoalUI();

    const elapsedMinutes = (Date.now() - state.startTime) / 60000;
    let netWpm = Math.round(((state.totalTyped - state.errors) / 5) / elapsedMinutes) || 0;
    if (netWpm < 0) netWpm = 0;

    let accuracy = 100;
    if (state.totalTyped > 0) {
        accuracy = Math.round(((state.totalTyped - state.errors) / state.totalTyped) * 100);
    }

    document.getElementById('stat-wpm').textContent = netWpm;
    document.getElementById('stat-accuracy').textContent = `${accuracy}%`;
    document.getElementById('stat-errors').textContent = state.errors;
}

function finishLesson() {
    state.isFinished = true;
    clearInterval(state.timerInterval);
    updateLiveStats(); 

    const finalWpm = parseInt(document.getElementById('stat-wpm').textContent);
    const accuracyValue = parseInt(document.getElementById('stat-accuracy').textContent);
    const finalAcc = accuracyValue + '%';
    
    const currentLesson = document.getElementById('course-select').value;
    
    if (currentLesson.startsWith('day')) {
        if (accuracyValue >= 90) {
            if (!state.completedLessons.includes(currentLesson)) {
                state.completedLessons.push(currentLesson);
                localStorage.setItem('proType_completed', JSON.stringify(state.completedLessons));
                updateCourseDropdownUI();
            }
        } else {
            setTimeout(() => {
                alert(`You scored ${finalAcc} accuracy. You need at least 90% accuracy to unlock the next lesson. Please try again!`);
            }, 300);
        }
    }

    let bestWpm = parseInt(localStorage.getItem('proType_bestWpm')) || 0;
    if (finalWpm > bestWpm) {
        bestWpm = finalWpm;
        localStorage.setItem('proType_bestWpm', bestWpm);
        document.getElementById('stat-best-wpm').textContent = bestWpm;
    }

    const sortedWeak = Object.entries(state.weakKeys)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(entry => entry[0].toUpperCase());

    document.getElementById('res-wpm').textContent = finalWpm;
    document.getElementById('res-acc').textContent = finalAcc;
    document.getElementById('res-weak').textContent = sortedWeak.length ? sortedWeak.join(', ') : 'None!';
    
    document.getElementById('results-overlay').classList.add('show');
}

// --- 7. WEAK KEY ALGORITHM ---
function generateWeakKeyText() {
    const keys = Object.keys(state.weakKeys);
    if (keys.length === 0) return "You have no weak keys yet! Keep practicing.";
    
    const topWeak = keys.sort((a, b) => state.weakKeys[b] - state.weakKeys[a]).slice(0, 4);
    let text = "";
    for(let i=0; i<30; i++) {
        if (Math.random() > 0.3) {
            text += topWeak[Math.floor(Math.random() * topWeak.length)];
        } else {
            const standard = "asdfjkl;";
            text += standard[Math.floor(Math.random() * standard.length)];
        }
        if (i % 5 === 0 && i !== 0) text += " ";
    }
    return text.trim();
}

// --- 8. UTILITIES & CONTROLS ---
function restartLesson() {
    loadLesson(document.getElementById('course-select').value);
    document.getElementById('typing-arena').focus();
}

function nextLesson() {
    const select = document.getElementById('course-select');
    if (select.selectedIndex < select.options.length - 1) {
        let nextIndex = select.selectedIndex + 1;
        if (!select.options[nextIndex].disabled) {
            select.selectedIndex = nextIndex;
            restartLesson();
        } else {
            alert("The next lesson is locked! You must pass the current one with 90% accuracy first.");
        }
    }
}

function toggleTheme() {
    const newTheme = state.settings.theme === 'light' ? 'dark' : 'light';
    state.settings.theme = newTheme;
    applyTheme(newTheme);
    localStorage.setItem('proType_theme', newTheme);
}

function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    document.getElementById('btn-theme').textContent = theme === 'light' ? '🌓' : '☀️';
}

function toggleSound() {
    state.settings.sound = !state.settings.sound;
    document.getElementById('btn-sound').textContent = state.settings.sound ? '🔊' : '🔇';
}

function toggleBlindMode(forceState = null) {
    if (forceState !== null) {
        state.settings.blindMode = forceState;
    } else {
        state.settings.blindMode = !state.settings.blindMode;
    }
    
    const btn = document.getElementById('btn-blind');
    const kbContainer = document.getElementById('keyboard-container');
    
    if (state.settings.blindMode) {
        btn.textContent = '🙈 Blind Mode: ON';
        kbContainer.classList.add('blind-mode');
        document.querySelectorAll('.key').forEach(k => k.classList.remove('active-target'));
    } else {
        btn.textContent = '🙈 Blind Mode: OFF';
        kbContainer.classList.remove('blind-mode');
        highlightVirtualKey();
    }
    document.getElementById('typing-arena').focus();
}

function updateDashboardBestStats() {
    const bestWpm = localStorage.getItem('proType_bestWpm') || 0;
    document.getElementById('stat-best-wpm').textContent = bestWpm;
}