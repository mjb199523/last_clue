// --- Game State & Data ---

const GameState = {
    screen: 'screenHome',
    theme: 'default',
    settings: {
        sound: true,
        music: true,
        particles: true,
        shake: true,
        hintConf: true,
        textSpeed: 'fast',
        difficulty: 'normal'
    },
    stats: {
        casesSolved: 0,
        casesAttempted: 0,
        avgSolveTime: 0,
        totalSolveTime: 0,
        cluesFound: 0,
        evidenceConnected: 0,
        correctAccusations: 0,
        hintsUsed: 0,
        perfectCases: 0,
        highestScore: 0
    },
    achievements: {
        firstCase: false,
        clueCollector: false,
        sharpDetective: false,
        perfectInv: false,
        noHints: false,
        caseClosed: false,
        masterDetective: false,
        legend: false
    },
    mode: 'story',
    
    // Active Game State
    activeCase: null,
    caseTimer: 0,
    caseTimerInterval: null,
    score: 0,
    hintsLeft: 3,
    wrongAccusations: 0,
    
    discoveredClues: [],
    pinnedClues: [],
    connections: [],
    interrogated: {},
    inspectedLocs: {},
    inspectedObjects: {},
    
    boardSelection: []
};

// --- Predefined Cases ---

const Cases = [
    {
        id: 'case1',
        title: 'The Missing Diamond',
        difficulty: 'easy',
        description: 'A valuable diamond disappears during a private party.',
        locations: [
            { id: 'loc1', name: 'Living Room', icon: '🏠', objects: [
                { id: 'obj1', name: 'Table', icon: '🪑', clueId: 'clue1' },
                { id: 'obj2', name: 'Footprints', icon: '👟', clueId: 'clue2' }
            ]},
            { id: 'loc2', name: 'Safe Room', icon: '🔐', objects: [
                { id: 'obj3', name: 'Safe', icon: '🗄️', clueId: 'clue3' },
                { id: 'obj4', name: 'Camera', icon: '📷', clueId: 'clue4' }
            ]},
            { id: 'loc3', name: 'Garden', icon: '🌳', objects: [
                { id: 'obj5', name: 'Phone', icon: '📱', clueId: 'clue5' }
            ]}
        ],
        suspects: [
            { id: 'susp1', name: 'The Host', icon: '🎩', bio: 'Wealthy owner of the diamond.', 
              questions: [
                  { id: 'q1', text: 'Where were you at 8 PM?', answerId: 'stmt1' },
                  { id: 'q2', text: 'Who had access to the safe?', answerId: 'stmt2' }
              ]
            },
            { id: 'susp2', name: 'The Butler', icon: '🤵', bio: 'Long-time servant, in debt.',
              questions: [
                  { id: 'q3', text: 'Where were you at 8 PM?', answerId: 'stmt3' },
                  { id: 'q4', text: 'Did you enter the safe room?', answerId: 'stmt4' }
              ]
            },
            { id: 'susp3', name: 'The Security Guard', icon: '👮', bio: 'Hired for the night.',
              questions: [
                  { id: 'q5', text: 'When did the power go out?', answerId: 'stmt5' }
              ]
            }
        ],
        clues: [
            { id: 'clue1', title: 'Wine Glass', desc: 'A half-empty glass on the table.', type: 'Physical', icon: '🍷' },
            { id: 'clue2', title: 'Muddy Footprints', desc: 'Size 10 footprints leading to the garden.', type: 'Physical', icon: '👟' },
            { id: 'clue3', title: 'Unlocked Safe', desc: 'The safe was opened with a key, not forced.', type: 'Physical', icon: '🗝️' },
            { id: 'clue4', title: 'Security Footage', desc: 'Shows the Butler entering the Safe Room at 8:05 PM.', type: 'Video', icon: '📼' },
            { id: 'clue5', title: 'Phone Record', desc: 'Message demanding debt repayment from the Butler.', type: 'Digital', icon: '📱' },
            
            { id: 'stmt1', title: 'Host Statement 1', desc: '"I was in the dining room at 8 PM."', type: 'Statement', icon: '💬', suspect: 'susp1' },
            { id: 'stmt2', title: 'Host Statement 2', desc: '"Only I and the Butler have a key to the safe."', type: 'Statement', icon: '💬', suspect: 'susp1' },
            { id: 'stmt3', title: 'Butler Statement 1', desc: '"I was in the kitchen during the outage."', type: 'Statement', icon: '💬', suspect: 'susp2' },
            { id: 'stmt4', title: 'Butler Statement 2', desc: '"I never entered the safe room tonight."', type: 'Statement', icon: '💬', suspect: 'susp2' },
            { id: 'stmt5', title: 'Guard Statement 1', desc: '"Power went out at 8:00 PM, came back at 8:15 PM."', type: 'Statement', icon: '💬', suspect: 'susp3' },
            
            // Connected deductions
            { id: 'deduction1', title: 'Butler Lied', desc: 'The Butler claimed he never entered the safe room, but footage shows him there at 8:05 PM.', type: 'Deduction', icon: '🧠' },
            { id: 'deduction2', title: 'Butler Motive', desc: 'The Butler has a debt and access to the safe key.', type: 'Deduction', icon: '🧠' }
        ],
        timeline: [
            { time: '7:00 PM', event: 'Guests arrive.' },
            { time: '7:30 PM', event: 'Dinner begins.' },
            { time: '8:00 PM', event: 'Power outage.' },
            { time: '8:05 PM', event: 'Diamond disappears.' },
            { time: '8:15 PM', event: 'Power returns.' }
        ],
        connections: [
            { req: ['clue4', 'stmt4'], yields: 'deduction1' },
            { req: ['stmt2', 'clue5'], yields: 'deduction2' }
        ],
        solution: {
            culprit: 'susp2',
            motive: 'debt',
            method: 'power_outage',
            evidence: 'clue4'
        },
        solutionOptions: {
            culprits: [{id:'susp1', name:'The Host'}, {id:'susp2', name:'The Butler'}, {id:'susp3', name:'The Guard'}],
            motives: [{id:'greed', name:'Greed'}, {id:'debt', name:'Debt'}, {id:'revenge', name:'Revenge'}],
            methods: [{id:'forced', name:'Forced entry'}, {id:'power_outage', name:'Used power outage'}, {id:'sleight', name:'Sleight of hand'}],
            evidence: [{id:'clue2', name:'Footprints'}, {id:'clue4', name:'Security Footage'}, {id:'stmt1', name:'Host Statement'}]
        }
    },
    {
        id: 'case2',
        title: 'The Silent Code',
        difficulty: 'normal',
        description: 'A programmer\'s secret code is stolen.',
        locations: [ { id:'loc1', name:'Office', icon:'🏢', objects:[] } ],
        suspects: [],
        clues: [], timeline: [], connections: [], solution: {}, solutionOptions: {}
    },
    { id: 'case3', title: 'Midnight Train', difficulty: 'normal', description: 'Murder on the express.', locations: [], suspects: [], clues: [], timeline: [], connections: [], solution: {}, solutionOptions: {} },
    { id: 'case4', title: 'The Poisoned Cup', difficulty: 'hard', description: 'A food critic is poisoned.', locations: [], suspects: [], clues: [], timeline: [], connections: [], solution: {}, solutionOptions: {} },
    { id: 'case5', title: 'Shadows of the Past', difficulty: 'expert', description: 'A cold case reopens.', locations: [], suspects: [], clues: [], timeline: [], connections: [], solution: {}, solutionOptions: {} }
];

// --- Audio System ---
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playSound(type) {
    if (!GameState.settings.sound || audioCtx.state === 'suspended') return;
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    if (type === 'click') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(400, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(600, audioCtx.currentTime + 0.1);
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
        osc.start(); osc.stop(audioCtx.currentTime + 0.1);
    } else if (type === 'found') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(600, audioCtx.currentTime);
        osc.frequency.setValueAtTime(800, audioCtx.currentTime + 0.1);
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.3);
        osc.start(); osc.stop(audioCtx.currentTime + 0.3);
    } else if (type === 'error') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(200, audioCtx.currentTime);
        osc.frequency.linearRampToValueAtTime(150, audioCtx.currentTime + 0.2);
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.2);
        osc.start(); osc.stop(audioCtx.currentTime + 0.2);
    } else if (type === 'connect') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, audioCtx.currentTime);
        osc.frequency.setValueAtTime(880, audioCtx.currentTime + 0.1);
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.3);
        osc.start(); osc.stop(audioCtx.currentTime + 0.3);
    }
}

// --- DOM Elements ---
const screens = {
    home: document.getElementById('screenHome'),
    modes: document.getElementById('screenModes'),
    settings: document.getElementById('screenSettings'),
    stats: document.getElementById('screenStats'),
    pause: document.getElementById('screenPause'),
    game: document.getElementById('screenGame'),
    end: document.getElementById('screenEnd')
};

function switchScreen(id) {
    playSound('click');
    Object.values(screens).forEach(s => s.classList.remove('active'));
    screens[id.replace('screen', '').toLowerCase()].classList.add('active');
    GameState.screen = id;
}

// --- Event Listeners ---

// Home
document.getElementById('btnPlay').addEventListener('click', () => { startGame(Cases[0]); });
document.getElementById('btnModes').addEventListener('click', () => switchScreen('screenModes'));
document.getElementById('btnStats').addEventListener('click', () => { updateStatsUI(); switchScreen('screenStats'); });
document.getElementById('btnNavSettings').addEventListener('click', () => switchScreen('screenSettings'));

// Back buttons
document.querySelectorAll('.btnBackToHome').forEach(btn => {
    btn.addEventListener('click', () => {
        saveData();
        switchScreen(GameState.activeCase ? 'screenGame' : 'screenHome');
    });
});

// Settings
document.getElementById('themeSelector').addEventListener('click', e => {
    const card = e.target.closest('.option-card');
    if (!card) return;
    playSound('click');
    document.querySelectorAll('#themeSelector .option-card').forEach(c => c.classList.remove('selected'));
    card.classList.add('selected');
    document.documentElement.setAttribute('data-theme', card.dataset.theme);
    GameState.theme = card.dataset.theme;
});
document.getElementById('diffSelector').addEventListener('click', e => {
    const card = e.target.closest('.option-card');
    if (!card) return;
    playSound('click');
    document.querySelectorAll('#diffSelector .option-card').forEach(c => c.classList.remove('selected'));
    card.classList.add('selected');
    GameState.settings.difficulty = card.dataset.diff;
});
['Sound','Music','Particles','Shake','HintConf','TextSpeed'].forEach(opt => {
    const btn = document.getElementById('opt' + opt);
    btn.addEventListener('click', () => {
        playSound('click');
        const key = opt.charAt(0).toLowerCase() + opt.slice(1);
        if (opt === 'TextSpeed') {
            GameState.settings[key] = GameState.settings[key] === 'fast' ? 'slow' : 'fast';
            btn.innerHTML = GameState.settings[key] === 'fast' ? '⚡ Fast Text' : '🐌 Slow Text';
        } else {
            GameState.settings[key] = !GameState.settings[key];
            btn.classList.toggle('selected', GameState.settings[key]);
            btn.innerHTML = btn.innerHTML.replace(/On|Off/, GameState.settings[key] ? 'On' : 'Off');
        }
    });
});

// Game UI - Tabs
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        playSound('click');
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        e.target.classList.add('active');
        document.getElementById('tab-' + e.target.dataset.tab).classList.add('active');
    });
});

document.getElementById('btnHudPause').addEventListener('click', () => switchScreen('screenPause'));
document.getElementById('btnResume').addEventListener('click', () => switchScreen('screenGame'));
document.getElementById('btnRestart').addEventListener('click', () => startGame(GameState.activeCase));
document.getElementById('btnPauseHome').addEventListener('click', () => {
    endGame(false);
    switchScreen('screenHome');
});

// HUD Hint
document.getElementById('btnHudHint').addEventListener('click', () => {
    if (GameState.hintsLeft > 0) {
        if (GameState.settings.hintConf && !confirm('Use a hint?')) return;
        GameState.hintsLeft--;
        GameState.stats.hintsUsed++;
        document.getElementById('hudHints').innerText = GameState.hintsLeft;
        showNotification('Hint: Check connections on the board!', '💡');
    } else {
        showNotification('No hints left!', '❌');
    }
});

// --- Game Logic ---

function startGame(caseData) {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    
    GameState.activeCase = JSON.parse(JSON.stringify(caseData)); // Clone
    GameState.score = 0;
    GameState.hintsLeft = 3;
    GameState.wrongAccusations = 0;
    GameState.discoveredClues = [];
    GameState.pinnedClues = [];
    GameState.connections = [];
    GameState.interrogated = {};
    GameState.inspectedLocs = {};
    GameState.inspectedObjects = {};
    GameState.boardSelection = [];
    GameState.caseTimer = 0;
    
    clearInterval(GameState.caseTimerInterval);
    GameState.caseTimerInterval = setInterval(() => {
        GameState.caseTimer++;
        const m = Math.floor(GameState.caseTimer / 60).toString().padStart(2, '0');
        const s = (GameState.caseTimer % 60).toString().padStart(2, '0');
        document.getElementById('hudTime').innerText = `${m}:${s}`;
    }, 1000);
    
    document.getElementById('hudCaseName').innerText = GameState.activeCase.title;
    document.getElementById('hudScore').innerText = GameState.score;
    document.getElementById('hudHints').innerText = GameState.hintsLeft;
    
    GameState.stats.casesAttempted++;
    saveData();
    
    populateLocations();
    populateSuspects();
    populateTimeline();
    populateAccusationSelects();
    updateBoard();
    
    // Reset views
    document.getElementById('locationList').style.display = 'grid';
    document.getElementById('locationView').style.display = 'none';
    document.getElementById('suspectList').style.display = 'grid';
    document.getElementById('suspectView').style.display = 'none';
    
    switchScreen('screenGame');
}

function endGame(completed) {
    clearInterval(GameState.caseTimerInterval);
    if (!completed) return;
    
    GameState.stats.casesSolved++;
    GameState.stats.totalSolveTime += GameState.caseTimer;
    GameState.stats.avgSolveTime = Math.floor(GameState.stats.totalSolveTime / GameState.stats.casesSolved);
    if (GameState.wrongAccusations === 0) GameState.stats.perfectCases++;
    if (GameState.score > GameState.stats.highestScore) GameState.stats.highestScore = GameState.score;
    
    checkAchievements();
    saveData();
    
    let rank = 'D';
    if (GameState.wrongAccusations === 0 && GameState.hintsLeft == 3 && GameState.caseTimer < 180) rank = 'S';
    else if (GameState.wrongAccusations === 0 && GameState.hintsLeft >= 1) rank = 'A';
    else if (GameState.wrongAccusations <= 1) rank = 'B';
    else if (GameState.wrongAccusations <= 2) rank = 'C';
    
    let stars = '⭐'.repeat({S:5,A:4,B:3,C:2,D:1}[rank]);
    
    document.getElementById('endRankStars').innerText = stars;
    document.getElementById('endRankText').innerText = `Detective Rank: ${rank}`;
    document.getElementById('endScore').innerText = GameState.score;
    const m = Math.floor(GameState.caseTimer / 60);
    const s = GameState.caseTimer % 60;
    document.getElementById('endTime').innerText = `${m}m ${s}s`;
    document.getElementById('endClues').innerText = `${GameState.discoveredClues.length}`;
    document.getElementById('endAccuracy').innerText = GameState.wrongAccusations === 0 ? '100%' : 'Low';
    document.getElementById('endHints').innerText = 3 - GameState.hintsLeft;
    
    document.getElementById('endCulpritText').innerText = `You correctly identified the culprit!`;
    
    switchScreen('screenEnd');
}

document.getElementById('btnNextCase').addEventListener('click', () => switchScreen('screenHome'));
document.getElementById('btnReplayCase').addEventListener('click', () => startGame(Cases[0])); // Hardcoded for now
document.getElementById('btnShare').addEventListener('click', () => {
    alert('Result copied to clipboard!');
});

// --- UI Generators ---

function populateLocations() {
    const list = document.getElementById('locationList');
    list.innerHTML = '';
    GameState.activeCase.locations.forEach(loc => {
        const el = document.createElement('div');
        el.className = 'inv-card';
        if (GameState.inspectedLocs[loc.id]) el.classList.add('inspected');
        el.innerHTML = `<div class="inv-icon">${loc.icon}</div><div class="inv-title">${loc.name}</div>`;
        el.onclick = () => openLocation(loc);
        list.appendChild(el);
    });
}

function openLocation(loc) {
    playSound('click');
    GameState.inspectedLocs[loc.id] = true;
    document.getElementById('locationList').style.display = 'none';
    const lv = document.getElementById('locationView');
    lv.style.display = 'flex';
    document.getElementById('currentLocName').innerText = loc.name;
    
    const objList = document.getElementById('objectList');
    objList.innerHTML = '';
    loc.objects.forEach(obj => {
        const el = document.createElement('div');
        el.className = 'inv-card';
        if (GameState.inspectedObjects[obj.id]) el.classList.add('inspected');
        el.innerHTML = `<div class="inv-icon">${obj.icon}</div><div class="inv-title">${obj.name}</div>`;
        el.onclick = () => inspectObject(obj, el);
        objList.appendChild(el);
    });
    populateLocations(); // Refresh main list to show inspected state
}
document.getElementById('btnBackLocations').addEventListener('click', () => {
    playSound('click');
    document.getElementById('locationList').style.display = 'grid';
    document.getElementById('locationView').style.display = 'none';
});

function inspectObject(obj, el) {
    playSound('click');
    GameState.inspectedObjects[obj.id] = true;
    el.classList.add('inspected');
    if (obj.clueId) {
        discoverClue(obj.clueId);
    } else {
        showNotification('Nothing of interest here.', '🔍');
    }
}

function discoverClue(clueId) {
    if (GameState.discoveredClues.includes(clueId)) {
        showNotification('Already found this clue.', 'ℹ️');
        return;
    }
    playSound('found');
    GameState.discoveredClues.push(clueId);
    GameState.pinnedClues.push(clueId);
    GameState.score += 50;
    GameState.stats.cluesFound++;
    document.getElementById('hudScore').innerText = GameState.score;
    
    const clue = GameState.activeCase.clues.find(c => c.id === clueId);
    showClueModal(clue);
    updateBoard();
}

function showClueModal(clue) {
    const modal = document.getElementById('clueModal');
    document.getElementById('modalClueIcon').innerText = clue.icon;
    document.getElementById('modalClueTitle').innerText = clue.title;
    document.getElementById('modalClueDesc').innerText = clue.desc;
    modal.classList.add('active');
}
document.getElementById('btnCloseClue').addEventListener('click', () => {
    playSound('click');
    document.getElementById('clueModal').classList.remove('active');
});
document.getElementById('btnPinClue').addEventListener('click', () => {
    playSound('click');
    document.getElementById('clueModal').classList.remove('active');
    showNotification('Clue pinned to board.', '📌');
});


function populateSuspects() {
    const list = document.getElementById('suspectList');
    list.innerHTML = '';
    GameState.activeCase.suspects.forEach(susp => {
        const el = document.createElement('div');
        el.className = 'inv-card';
        if (GameState.interrogated[susp.id]) el.classList.add('inspected');
        el.innerHTML = `<div class="inv-icon">${susp.icon}</div><div class="inv-title">${susp.name}</div>`;
        el.onclick = () => openSuspect(susp);
        list.appendChild(el);
    });
}

function openSuspect(susp) {
    playSound('click');
    GameState.interrogated[susp.id] = true;
    document.getElementById('suspectList').style.display = 'none';
    const sv = document.getElementById('suspectView');
    sv.style.display = 'flex';
    document.getElementById('currentSuspectName').innerText = susp.name;
    document.getElementById('suspectBio').innerText = susp.bio;
    document.getElementById('dialogueText').innerText = '"What do you want to ask me?"';
    
    // Calculate suspicion based on deductions involving this suspect (mock logic)
    let suspLevel = 20;
    if (GameState.discoveredClues.includes('deduction1') && susp.id === 'susp2') suspLevel += 50;
    document.getElementById('suspicionBar').style.width = suspLevel + '%';
    
    const opts = document.getElementById('dialogueOptions');
    opts.innerHTML = '';
    susp.questions.forEach(q => {
        const el = document.createElement('div');
        el.className = 'dialogue-opt';
        el.innerText = q.text;
        el.onclick = () => askQuestion(q, susp);
        opts.appendChild(el);
    });
    populateSuspects();
}
document.getElementById('btnBackSuspects').addEventListener('click', () => {
    playSound('click');
    document.getElementById('suspectList').style.display = 'grid';
    document.getElementById('suspectView').style.display = 'none';
});

function askQuestion(q, susp) {
    playSound('click');
    const statement = GameState.activeCase.clues.find(c => c.id === q.answerId);
    document.getElementById('dialogueText').innerText = `"${statement.desc}"`;
    discoverClue(q.answerId);
}

function populateTimeline() {
    const c = document.getElementById('timelineContainer');
    c.innerHTML = '';
    GameState.activeCase.timeline.forEach(ev => {
        const el = document.createElement('div');
        el.className = 'timeline-event';
        el.innerHTML = `<div class="timeline-time">${ev.time}</div><div>${ev.event}</div>`;
        c.appendChild(el);
    });
}

function updateBoard() {
    const area = document.getElementById('clueBoardArea');
    area.innerHTML = '';
    
    GameState.pinnedClues.forEach(clueId => {
        const clue = GameState.activeCase.clues.find(c => c.id === clueId);
        if (!clue) return;
        const el = document.createElement('div');
        el.className = 'clue-node';
        if (GameState.boardSelection.includes(clueId)) el.classList.add('selected');
        el.innerHTML = `<div class="clue-type">${clue.type}</div><div style="font-size:24px">${clue.icon}</div><div style="font-weight:600;margin-top:4px">${clue.title}</div>`;
        
        el.onclick = () => {
            playSound('click');
            if (GameState.boardSelection.includes(clueId)) {
                GameState.boardSelection = GameState.boardSelection.filter(id => id !== clueId);
            } else {
                GameState.boardSelection.push(clueId);
                if (GameState.boardSelection.length > 2) GameState.boardSelection.shift();
            }
            updateBoard();
            
            if (GameState.boardSelection.length === 2) {
                checkConnection();
            }
        };
        area.appendChild(el);
    });
}

function checkConnection() {
    const [c1, c2] = GameState.boardSelection;
    const connection = GameState.activeCase.connections.find(conn => 
        (conn.req.includes(c1) && conn.req.includes(c2))
    );
    
    GameState.boardSelection = [];
    setTimeout(updateBoard, 300);
    
    if (connection) {
        if (!GameState.discoveredClues.includes(connection.yields)) {
            playSound('connect');
            showNotification('Connection made! Contradiction found.', '🔗');
            GameState.score += 150;
            GameState.stats.evidenceConnected++;
            document.getElementById('hudScore').innerText = GameState.score;
            discoverClue(connection.yields);
        } else {
            showNotification('Already connected.', 'ℹ️');
        }
    } else {
        playSound('error');
        showNotification('These do not seem related.', '❌');
    }
}

function populateAccusationSelects() {
    const opts = GameState.activeCase.solutionOptions;
    
    const pop = (id, arr) => {
        const sel = document.getElementById(id);
        sel.innerHTML = '<option value="">-- Choose --</option>';
        arr.forEach(item => {
            sel.innerHTML += `<option value="${item.id}">${item.name}</option>`;
        });
    };
    
    pop('selCulprit', opts.culprits);
    pop('selMotive', opts.motives);
    pop('selMethod', opts.methods);
    pop('selEvidence', opts.evidence);
}

document.getElementById('btnSubmitAccusation').addEventListener('click', () => {
    playSound('click');
    const culprit = document.getElementById('selCulprit').value;
    const motive = document.getElementById('selMotive').value;
    const method = document.getElementById('selMethod').value;
    const evidence = document.getElementById('selEvidence').value;
    
    if (!culprit || !motive || !method || !evidence) {
        showNotification('Please fill out all fields.', '⚠️');
        return;
    }
    
    const sol = GameState.activeCase.solution;
    if (culprit === sol.culprit && motive === sol.motive && method === sol.method && evidence === sol.evidence) {
        GameState.score += 1000;
        GameState.stats.correctAccusations++;
        endGame(true);
    } else {
        playSound('error');
        GameState.wrongAccusations++;
        GameState.score = Math.max(0, GameState.score - 200);
        document.getElementById('hudScore').innerText = GameState.score;
        
        // Shake screen
        document.getElementById('screenGame').style.transform = 'translate(10px, 10px)';
        setTimeout(() => document.getElementById('screenGame').style.transform = 'none', 100);
        showNotification('Incorrect Accusation! Case is falling apart.', '❌');
    }
});

// --- Notifications & Achievements ---
function showNotification(text, icon) {
    const el = document.getElementById('eventNotification');
    document.getElementById('evIcon').innerText = icon;
    document.getElementById('evText').innerText = text;
    el.classList.add('active');
    setTimeout(() => el.classList.remove('active'), 2500);
}

function checkAchievements() {
    if (!GameState.achievements.firstCase && GameState.stats.casesSolved > 0) unlockAchiev('firstCase', 'First Case');
    if (!GameState.achievements.perfectInv && GameState.stats.perfectCases > 0) unlockAchiev('perfectInv', 'Perfect Investigation');
}

function unlockAchiev(id, title) {
    GameState.achievements[id] = true;
    const pop = document.getElementById('achievementPopup');
    document.getElementById('achievTitle').innerText = title;
    pop.classList.add('show');
    playSound('found');
    setTimeout(() => pop.classList.remove('show'), 4000);
}

// --- Save/Load System ---
function saveData() {
    localStorage.setItem('theLastClueSave', JSON.stringify({
        settings: GameState.settings,
        stats: GameState.stats,
        achievements: GameState.achievements
    }));
}

function loadData() {
    const saved = localStorage.getItem('theLastClueSave');
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            GameState.settings = {...GameState.settings, ...parsed.settings};
            GameState.stats = {...GameState.stats, ...parsed.stats};
            GameState.achievements = {...GameState.achievements, ...parsed.achievements};
            
            // apply theme/settings visually
            document.querySelectorAll('#themeSelector .option-card').forEach(c => {
                if (c.dataset.theme === GameState.theme) c.classList.add('selected');
                else c.classList.remove('selected');
            });
            document.documentElement.setAttribute('data-theme', GameState.theme);
        } catch(e) {}
    }
}

function updateStatsUI() {
    document.getElementById('statSolved').innerText = GameState.stats.casesSolved;
    document.getElementById('statAttempted').innerText = GameState.stats.casesAttempted;
    const rate = GameState.stats.casesAttempted > 0 ? Math.round((GameState.stats.casesSolved / GameState.stats.casesAttempted)*100) : 0;
    document.getElementById('statSuccess').innerText = rate + '%';
    const m = Math.floor(GameState.stats.avgSolveTime / 60);
    const s = GameState.stats.avgSolveTime % 60;
    document.getElementById('statTime').innerText = `${m}m ${s}s`;
    document.getElementById('statClues').innerText = GameState.stats.cluesFound;
    document.getElementById('statConnected').innerText = GameState.stats.evidenceConnected;
    document.getElementById('statAccusations').innerText = GameState.stats.correctAccusations;
    document.getElementById('statHints').innerText = GameState.stats.hintsUsed;
    document.getElementById('statPerfect').innerText = GameState.stats.perfectCases;
    document.getElementById('statScore').innerText = GameState.stats.highestScore;
}

// Init
window.addEventListener('load', () => {
    loadData();
    switchScreen('screenHome');
});
