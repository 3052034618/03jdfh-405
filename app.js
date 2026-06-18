const STATE = {
    currentTime: 0,
    totalDuration: 30,
    isPlaying: false,
    isShowcaseMode: false,
    volume: 0.7,
    timelineElements: [],
    selectedElementId: null,
    feedbackList: [],
    showIntentions: true,
    elementIdCounter: 0
};

const ASSETS = {
    sound: [
        { id: 'footsteps', name: '脚步声', icon: '👣', type: 'sound', defaultDuration: 2, description: '由远及近的脚步声' },
        { id: 'doorCreak', name: '开门声', icon: '🚪', type: 'sound', defaultDuration: 1.5, description: '吱呀的开门声' },
        { id: 'whisper', name: '低语声', icon: '👂', type: 'sound', defaultDuration: 2, description: '模糊的低语' },
        { id: 'jumpScareSound', name: '跳吓音效', icon: '💥', type: 'sound', defaultDuration: 0.5, description: '突然的惊吓音效' },
        { id: 'heartbeat', name: '心跳声', icon: '❤️', type: 'sound', defaultDuration: 3, description: '加速的心跳' },
        { id: 'breathing', name: '喘息声', icon: '😤', type: 'sound', defaultDuration: 2, description: '沉重的呼吸' },
        { id: 'glassBreak', name: '玻璃破碎', icon: '🪟', type: 'sound', defaultDuration: 0.8, description: '突然的玻璃碎裂声' },
        { id: 'bell', name: '钟声', icon: '🔔', type: 'sound', defaultDuration: 1.5, description: '远处的钟声' }
    ],
    visual: [
        { id: 'shadow', name: '影子闪过', icon: '👤', type: 'visual', defaultDuration: 0.8, description: '边缘闪过的黑影', effectType: 'shadow' },
        { id: 'monsterFace', name: '怪物贴近', icon: '👹', type: 'visual', defaultDuration: 0.5, description: '突然出现的恐怖面孔', effectType: 'monster' },
        { id: 'flash', name: '闪光', icon: '⚡', type: 'visual', defaultDuration: 0.3, description: '突然的白光', effectType: 'flash' },
        { id: 'flicker', name: '画面闪烁', icon: '📺', type: 'visual', defaultDuration: 1, description: '画面闪烁干扰', effectType: 'flicker' },
        { id: 'fog', name: '雾气', icon: '🌫️', type: 'visual', defaultDuration: 3, description: '弥漫的雾气', effectType: 'fog' },
        { id: 'door', name: '门', icon: '🚪', type: 'visual', defaultDuration: 2, description: '缓缓打开的门', effectType: 'door' },
        { id: 'text', name: '剧情文字', icon: '📝', type: 'visual', defaultDuration: 2, description: '显示剧情文字', effectType: 'text' },
        { id: 'eyes', name: '眼睛反光', icon: '👁️', type: 'visual', defaultDuration: 1, description: '黑暗中的眼睛', effectType: 'eyes' }
    ],
    combined: [
        { id: 'jumpScare', name: '完整跳吓', icon: '🎭', type: 'combined', defaultDuration: 1, description: '音效+画面的完整跳吓', hasSound: true, hasVisual: true },
        { id: 'buildup', name: '氛围铺垫', icon: '🌑', type: 'combined', defaultDuration: 4, description: '音效+雾气的氛围', hasSound: true, hasVisual: true },
        { id: 'fakeout', name: '假跳吓', icon: '🐱', type: 'combined', defaultDuration: 1.5, description: '虚惊一场的桥段', hasSound: true, hasVisual: true }
    ]
};

const FEEDBACK_TAGS = [
    { id: 'too_early', label: '太早猜到', color: '#e94560' },
    { id: 'sound_scarier', label: '音效比画面吓人', color: '#f093fb' },
    { id: 'visual_scarier', label: '画面比音效吓人', color: '#667eea' },
    { id: 'text_unreadable', label: '剧情信息没看清', color: '#ffd700' },
    { id: 'perfect_timing', label: '节奏刚刚好', color: '#4ade80' },
    { id: 'predictable', label: '太 predictable', color: '#f97316' },
    { id: 'atmosphere_good', label: '氛围很棒', color: '#60a5fa' },
    { id: 'jump_scare_weak', label: '跳吓力度不够', color: '#ec4899' },
    { id: 'too_loud', label: '声音太大', color: '#ef4444' },
    { id: 'needs_setup', label: '需要更多铺垫', color: '#a855f7' }
];

let audioContext = null;

function initAudio() {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioContext.state === 'suspended') {
        audioContext.resume();
    }
}

function playSound(type, duration, volume = 0.7) {
    if (!audioContext) return;
    
    const now = audioContext.currentTime;
    const actualVolume = volume * STATE.volume;

    switch (type) {
        case 'footsteps':
            playFootsteps(now, duration, actualVolume);
            break;
        case 'doorCreak':
            playDoorCreak(now, duration, actualVolume);
            break;
        case 'whisper':
            playWhisper(now, duration, actualVolume);
            break;
        case 'jumpScareSound':
            playJumpScareSound(now, duration, actualVolume);
            break;
        case 'heartbeat':
            playHeartbeat(now, duration, actualVolume);
            break;
        case 'breathing':
            playBreathing(now, duration, actualVolume);
            break;
        case 'glassBreak':
            playGlassBreak(now, duration, actualVolume);
            break;
        case 'bell':
            playBell(now, duration, actualVolume);
            break;
        case 'jumpScare':
            playJumpScareSound(now, duration, actualVolume);
            break;
        case 'buildup':
            playBuildupSound(now, duration, actualVolume);
            break;
        case 'fakeout':
            playFakeoutSound(now, duration, actualVolume);
            break;
    }
}

function playFootsteps(now, duration, volume) {
    const stepCount = Math.floor(duration / 0.6);
    for (let i = 0; i < stepCount; i++) {
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();
        const filter = audioContext.createBiquadFilter();
        
        filter.type = 'lowpass';
        filter.frequency.value = 200 + Math.random() * 100;
        
        osc.type = 'sine';
        osc.frequency.value = 80 + Math.random() * 40;
        
        gain.gain.setValueAtTime(0, now + i * 0.6);
        gain.gain.linearRampToValueAtTime(volume * 0.3, now + i * 0.6 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.6 + 0.15);
        
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(audioContext.destination);
        
        osc.start(now + i * 0.6);
        osc.stop(now + i * 0.6 + 0.2);
    }
}

function playDoorCreak(now, duration, volume) {
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const filter = audioContext.createBiquadFilter();
    
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(60, now);
    osc.frequency.linearRampToValueAtTime(40, now + duration);
    
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, now);
    filter.frequency.linearRampToValueAtTime(400, now + duration);
    filter.Q.value = 5;
    
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(volume * 0.4, now + 0.1);
    gain.gain.setValueAtTime(volume * 0.4, now + duration - 0.2);
    gain.gain.linearRampToValueAtTime(0, now + duration);
    
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(audioContext.destination);
    
    osc.start(now);
    osc.stop(now + duration);
}

function playWhisper(now, duration, volume) {
    const bufferSize = audioContext.sampleRate * duration;
    const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.5;
    }
    
    const noise = audioContext.createBufferSource();
    noise.buffer = buffer;
    
    const filter = audioContext.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1500;
    filter.Q.value = 2;
    
    const gain = audioContext.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(volume * 0.15, now + 0.3);
    gain.gain.linearRampToValueAtTime(volume * 0.25, now + duration * 0.5);
    gain.gain.linearRampToValueAtTime(0, now + duration);
    
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(audioContext.destination);
    
    noise.start(now);
    noise.stop(now + duration);
}

function playJumpScareSound(now, duration, volume) {
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(200, now);
    osc.frequency.exponentialRampToValueAtTime(50, now + duration);
    
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    
    const noiseBuffer = audioContext.createBuffer(1, audioContext.sampleRate * duration, audioContext.sampleRate);
    const noiseData = noiseBuffer.getChannelData(0);
    for (let i = 0; i < noiseData.length; i++) {
        noiseData[i] = (Math.random() * 2 - 1) * 0.5;
    }
    
    const noise = audioContext.createBufferSource();
    noise.buffer = noiseBuffer;
    const noiseGain = audioContext.createGain();
    noiseGain.gain.setValueAtTime(volume * 0.5, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    
    osc.connect(gain);
    gain.connect(audioContext.destination);
    
    noise.connect(noiseGain);
    noiseGain.connect(audioContext.destination);
    
    osc.start(now);
    osc.stop(now + duration);
    noise.start(now);
    noise.stop(now + duration);
}

function playHeartbeat(now, duration, volume) {
    const beatCount = Math.floor(duration / 0.8);
    for (let i = 0; i < beatCount; i++) {
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();
        
        osc.type = 'sine';
        osc.frequency.value = 60;
        
        const beatTime = now + i * 0.8;
        gain.gain.setValueAtTime(0, beatTime);
        gain.gain.linearRampToValueAtTime(volume * 0.5, beatTime + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, beatTime + 0.3);
        
        osc.connect(gain);
        gain.connect(audioContext.destination);
        
        osc.start(beatTime);
        osc.stop(beatTime + 0.35);
    }
}

function playBreathing(now, duration, volume) {
    const cycleTime = 2;
    const cycles = Math.floor(duration / cycleTime);
    
    for (let i = 0; i < cycles; i++) {
        const cycleStart = now + i * cycleTime;
        
        const noiseBuffer = audioContext.createBuffer(1, audioContext.sampleRate * 1.5, audioContext.sampleRate);
        const data = noiseBuffer.getChannelData(0);
        for (let j = 0; j < data.length; j++) {
            data[j] = (Math.random() * 2 - 1) * 0.3;
        }
        
        const noise = audioContext.createBufferSource();
        noise.buffer = noiseBuffer;
        
        const filter = audioContext.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 600;
        
        const gain = audioContext.createGain();
        gain.gain.setValueAtTime(0, cycleStart);
        gain.gain.linearRampToValueAtTime(volume * 0.15, cycleStart + 0.6);
        gain.gain.linearRampToValueAtTime(0, cycleStart + 1.5);
        
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(audioContext.destination);
        
        noise.start(cycleStart);
        noise.stop(cycleStart + 1.5);
    }
}

function playGlassBreak(now, duration, volume) {
    const bufferSize = audioContext.sampleRate * duration;
    const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < bufferSize; i++) {
        const t = i / bufferSize;
        data[i] = (Math.random() * 2 - 1) * Math.exp(-t * 15) * 0.8;
    }
    
    const noise = audioContext.createBufferSource();
    noise.buffer = buffer;
    
    const filter = audioContext.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 2000;
    
    const gain = audioContext.createGain();
    gain.gain.value = volume;
    
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(audioContext.destination);
    
    noise.start(now);
    noise.stop(now + duration);
}

function playBell(now, duration, volume) {
    const fundamental = 440;
    const harmonics = [1, 2, 2.5, 3];
    
    harmonics.forEach((harm, idx) => {
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();
        
        osc.type = 'sine';
        osc.frequency.value = fundamental * harm;
        
        const vol = volume * 0.3 / (idx + 1);
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(vol, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
        
        osc.connect(gain);
        gain.connect(audioContext.destination);
        
        osc.start(now);
        osc.stop(now + duration);
    });
}

function playBuildupSound(now, duration, volume) {
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const filter = audioContext.createBiquadFilter();
    
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(80, now);
    osc.frequency.linearRampToValueAtTime(150, now + duration);
    
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(200, now);
    filter.frequency.linearRampToValueAtTime(500, now + duration);
    
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(volume * 0.2, now + duration * 0.3);
    gain.gain.linearRampToValueAtTime(volume * 0.35, now + duration);
    
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(audioContext.destination);
    
    osc.start(now);
    osc.stop(now + duration);
}

function playFakeoutSound(now, duration, volume) {
    playFootsteps(now, duration * 0.7, volume * 0.5);
    
    setTimeout(() => {
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();
        osc.type = 'sine';
        osc.frequency.value = 800;
        gain.gain.setValueAtTime(volume * 0.3, audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.3);
        osc.connect(gain);
        gain.connect(audioContext.destination);
        osc.start(audioContext.currentTime);
        osc.stop(audioContext.currentTime + 0.3);
    }, (duration * 0.7) * 1000);
}

function renderAssets() {
    Object.keys(ASSETS).forEach(category => {
        let container;
        if (category === 'sound') {
            container = document.getElementById('soundAssets');
        } else if (category === 'visual') {
            container = document.getElementById('visualAssets');
        } else {
            container = document.getElementById('combinedAssets');
        }
        
        container.innerHTML = '';
        ASSETS[category].forEach(asset => {
            const el = document.createElement('div');
            el.className = 'asset-item';
            el.draggable = true;
            el.dataset.assetId = asset.id;
            el.dataset.assetType = category;
            el.innerHTML = `
                <span class="asset-icon">${asset.icon}</span>
                <span>${asset.name}</span>
                <div class="asset-type">${asset.description}</div>
            `;
            
            el.addEventListener('dragstart', handleDragStart);
            el.addEventListener('dragend', handleDragEnd);
            
            container.appendChild(el);
        });
    });
}

function handleDragStart(e) {
    const assetId = e.target.closest('.asset-item').dataset.assetId;
    const assetType = e.target.closest('.asset-item').dataset.assetType;
    e.dataTransfer.setData('assetId', assetId);
    e.dataTransfer.setData('assetType', assetType);
    e.dataTransfer.effectAllowed = 'copy';
}

function handleDragEnd(e) {
}

function setupTimeline() {
    const ruler = document.getElementById('timelineRuler');
    const trackContent = document.querySelectorAll('.track-content');
    
    for (let i = 0; i <= STATE.totalDuration; i += 1) {
        const mark = document.createElement('div');
        mark.className = `ruler-mark ${i % 5 === 0 ? 'major' : ''}`;
        mark.style.left = `${(i / STATE.totalDuration) * 100}%`;
        mark.textContent = i % 5 === 0 ? i + 's' : '';
        ruler.appendChild(mark);
    }
    
    trackContent.forEach(track => {
        track.addEventListener('dragover', handleDragOver);
        track.addEventListener('dragleave', handleDragLeave);
        track.addEventListener('drop', handleDrop);
    });
    
    const scrubber = document.getElementById('timelineScrubber');
    scrubber.addEventListener('click', handleScrubberClick);
    
    const visualTrack = document.getElementById('visualTrack');
    const soundTrack = document.getElementById('soundTrack');
    
    visualTrack.addEventListener('click', (e) => {
        if (e.target === visualTrack) {
            addElementAtClick(e, 'visual');
        }
    });
    
    soundTrack.addEventListener('click', (e) => {
        if (e.target === soundTrack) {
            addElementAtClick(e, 'sound');
        }
    });
}

function addElementAtClick(e, trackType) {
    const track = e.currentTarget;
    const rect = track.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = x / rect.width;
    const startTime = percentage * STATE.totalDuration;
    
    let defaultAsset;
    if (trackType === 'visual') {
        defaultAsset = ASSETS.visual[0];
    } else {
        defaultAsset = ASSETS.sound[0];
    }
    
    addTimelineElement(defaultAsset, startTime, trackType);
}

function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    e.currentTarget.classList.add('drag-over');
}

function handleDragLeave(e) {
    e.currentTarget.classList.remove('drag-over');
}

function handleDrop(e) {
    e.preventDefault();
    e.currentTarget.classList.remove('drag-over');
    
    const assetId = e.dataTransfer.getData('assetId');
    const assetType = e.dataTransfer.getData('assetType');
    
    if (!assetId) return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = x / rect.width;
    const startTime = percentage * STATE.totalDuration;
    
    const track = e.currentTarget.closest('.track').dataset.track;
    
    let asset = findAsset(assetId, assetType);
    if (asset) {
        addTimelineElement(asset, startTime, track);
    }
}

function findAsset(assetId, assetType) {
    if (ASSETS[assetType]) {
        return ASSETS[assetType].find(a => a.id === assetId);
    }
    return null;
}

function addTimelineElement(asset, startTime, track) {
    STATE.elementIdCounter++;
    const element = {
        id: `elem_${STATE.elementIdCounter}`,
        assetId: asset.id,
        assetType: asset.type || track,
        name: asset.name,
        icon: asset.icon,
        startTime: Math.max(0, Math.min(STATE.totalDuration - asset.defaultDuration, startTime)),
        duration: asset.defaultDuration,
        soundLead: 0,
        position: 'center',
        intent: '',
        effectType: asset.effectType || asset.id
    };
    
    if (asset.effectType === 'text') {
        element.textContent = '剧情文字';
    }
    
    STATE.timelineElements.push(element);
    renderTimeline();
    selectElement(element.id);
}

function renderTimeline() {
    const visualTrack = document.getElementById('visualTrack');
    const soundTrack = document.getElementById('soundTrack');
    
    visualTrack.innerHTML = '';
    soundTrack.innerHTML = '';
    
    STATE.timelineElements.forEach(elem => {
        const clip = document.createElement('div');
        clip.className = `timeline-clip ${elem.assetType}`;
        clip.dataset.id = elem.id;
        
        if (STATE.selectedElementId === elem.id) {
            clip.classList.add('selected');
        }
        
        const leftPercent = (elem.startTime / STATE.totalDuration) * 100;
        const widthPercent = (elem.duration / STATE.totalDuration) * 100;
        
        clip.style.left = `${leftPercent}%`;
        clip.style.width = `${widthPercent}%`;
        
        clip.innerHTML = `
            <div class="clip-name">${elem.icon} ${elem.name}</div>
            <div class="clip-time">${elem.startTime.toFixed(1)}s - ${(elem.startTime + elem.duration).toFixed(1)}s</div>
            <div class="clip-resize"></div>
        `;
        
        clip.addEventListener('click', (e) => {
            e.stopPropagation();
            selectElement(elem.id);
        });
        
        clip.addEventListener('mousedown', (e) => {
            if (e.target.classList.contains('clip-resize')) {
                startResize(e, elem.id);
            } else {
                startDrag(e, elem.id);
            }
        });
        
        if (elem.assetType === 'visual' || elem.assetType === 'combined') {
            visualTrack.appendChild(clip);
        }
        if (elem.assetType === 'sound' || elem.assetType === 'combined') {
            if (elem.assetType === 'combined') {
                const soundClip = clip.cloneNode(true);
                soundClip.addEventListener('click', (e) => {
                    e.stopPropagation();
                    selectElement(elem.id);
                });
                soundClip.addEventListener('mousedown', (e) => {
                    if (e.target.classList.contains('clip-resize')) {
                        startResize(e, elem.id);
                    } else {
                        startDrag(e, elem.id);
                    }
                });
                soundTrack.appendChild(soundClip);
            } else {
                soundTrack.appendChild(clip);
            }
        }
    });
}

let isDragging = false;
let dragElementId = null;
let dragStartX = 0;
let dragStartTime = 0;

function startDrag(e, elementId) {
    e.preventDefault();
    isDragging = true;
    dragElementId = elementId;
    dragStartX = e.clientX;
    
    const elem = STATE.timelineElements.find(el => el.id === elementId);
    if (elem) {
        dragStartTime = elem.startTime;
    }
    
    document.addEventListener('mousemove', handleDragMove);
    document.addEventListener('mouseup', handleDragEnd2);
}

function handleDragMove(e) {
    if (!isDragging || !dragElementId) return;
    
    const track = document.querySelector('.track-content');
    const rect = track.getBoundingClientRect();
    const deltaX = e.clientX - dragStartX;
    const deltaTime = (deltaX / rect.width) * STATE.totalDuration;
    
    const elem = STATE.timelineElements.find(el => el.id === dragElementId);
    if (elem) {
        let newStartTime = dragStartTime + deltaTime;
        newStartTime = Math.max(0, Math.min(STATE.totalDuration - elem.duration, newStartTime));
        elem.startTime = newStartTime;
        
        if (STATE.selectedElementId === dragElementId) {
            updateEditorFields(elem);
        }
        
        renderTimeline();
    }
}

function handleDragEnd2() {
    isDragging = false;
    dragElementId = null;
    document.removeEventListener('mousemove', handleDragMove);
    document.removeEventListener('mouseup', handleDragEnd2);
}

let isResizing = false;
let resizeElementId = null;
let resizeStartX = 0;
let resizeStartDuration = 0;

function startResize(e, elementId) {
    e.preventDefault();
    e.stopPropagation();
    isResizing = true;
    resizeElementId = elementId;
    resizeStartX = e.clientX;
    
    const elem = STATE.timelineElements.find(el => el.id === elementId);
    if (elem) {
        resizeStartDuration = elem.duration;
    }
    
    document.addEventListener('mousemove', handleResizeMove);
    document.addEventListener('mouseup', handleResizeEnd);
}

function handleResizeMove(e) {
    if (!isResizing || !resizeElementId) return;
    
    const track = document.querySelector('.track-content');
    const rect = track.getBoundingClientRect();
    const deltaX = e.clientX - resizeStartX;
    const deltaTime = (deltaX / rect.width) * STATE.totalDuration;
    
    const elem = STATE.timelineElements.find(el => el.id === resizeElementId);
    if (elem) {
        let newDuration = resizeStartDuration + deltaTime;
        newDuration = Math.max(0.1, Math.min(STATE.totalDuration - elem.startTime, newDuration));
        elem.duration = newDuration;
        
        if (STATE.selectedElementId === resizeElementId) {
            updateEditorFields(elem);
        }
        
        renderTimeline();
    }
}

function handleResizeEnd() {
    isResizing = false;
    resizeElementId = null;
    document.removeEventListener('mousemove', handleResizeMove);
    document.removeEventListener('mouseup', handleResizeEnd);
}

function selectElement(elementId) {
    STATE.selectedElementId = elementId;
    renderTimeline();
    
    const editor = document.getElementById('elementEditor');
    const elem = STATE.timelineElements.find(el => el.id === elementId);
    
    if (elem) {
        editor.style.display = 'block';
        updateEditorFields(elem);
    } else {
        editor.style.display = 'none';
    }
}

function updateEditorFields(elem) {
    document.getElementById('editorName').value = elem.name;
    document.getElementById('editorStartTime').value = elem.startTime.toFixed(1);
    document.getElementById('editorDuration').value = elem.duration.toFixed(1);
    document.getElementById('editorSoundLead').value = elem.soundLead.toFixed(1);
    document.getElementById('editorPosition').value = elem.position;
    document.getElementById('editorIntent').value = elem.intent || '';
}

function setupEditor() {
    document.getElementById('editorStartTime').addEventListener('change', (e) => {
        if (!STATE.selectedElementId) return;
        const elem = STATE.timelineElements.find(el => el.id === STATE.selectedElementId);
        if (elem) {
            elem.startTime = Math.max(0, Math.min(STATE.totalDuration - elem.duration, parseFloat(e.target.value) || 0));
            renderTimeline();
        }
    });
    
    document.getElementById('editorDuration').addEventListener('change', (e) => {
        if (!STATE.selectedElementId) return;
        const elem = STATE.timelineElements.find(el => el.id === STATE.selectedElementId);
        if (elem) {
            elem.duration = Math.max(0.1, Math.min(STATE.totalDuration - elem.startTime, parseFloat(e.target.value) || 0.1));
            renderTimeline();
        }
    });
    
    document.getElementById('editorSoundLead').addEventListener('change', (e) => {
        if (!STATE.selectedElementId) return;
        const elem = STATE.timelineElements.find(el => el.id === STATE.selectedElementId);
        if (elem) {
            elem.soundLead = parseFloat(e.target.value) || 0;
        }
    });
    
    document.getElementById('editorPosition').addEventListener('change', (e) => {
        if (!STATE.selectedElementId) return;
        const elem = STATE.timelineElements.find(el => el.id === STATE.selectedElementId);
        if (elem) {
            elem.position = e.target.value;
        }
    });
    
    document.getElementById('editorIntent').addEventListener('input', (e) => {
        if (!STATE.selectedElementId) return;
        const elem = STATE.timelineElements.find(el => el.id === STATE.selectedElementId);
        if (elem) {
            elem.intent = e.target.value;
        }
    });
    
    document.getElementById('deleteElementBtn').addEventListener('click', () => {
        if (!STATE.selectedElementId) return;
        STATE.timelineElements = STATE.timelineElements.filter(el => el.id !== STATE.selectedElementId);
        STATE.selectedElementId = null;
        document.getElementById('elementEditor').style.display = 'none';
        renderTimeline();
    });
    
    document.getElementById('closeEditorBtn').addEventListener('click', () => {
        STATE.selectedElementId = null;
        document.getElementById('elementEditor').style.display = 'none';
        renderTimeline();
    });
}

let playbackRAF = null;
let playbackStartTime = 0;
let playbackStartOffset = 0;

function setupPlayback() {
    document.getElementById('playBtn').addEventListener('click', startPlayback);
    document.getElementById('pauseBtn').addEventListener('click', pausePlayback);
    document.getElementById('resetBtn').addEventListener('click', resetPlayback);
    document.getElementById('volumeSlider').addEventListener('input', (e) => {
        STATE.volume = parseFloat(e.target.value) / 100;
    });
    
    document.getElementById('showcasePlayBtn').addEventListener('click', startShowcasePlayback);
    document.getElementById('showcaseResetBtn').addEventListener('click', resetShowcasePlayback);
}

function startPlayback() {
    if (STATE.isPlaying) return;
    initAudio();
    
    STATE.isPlaying = true;
    playbackStartTime = performance.now();
    playbackStartOffset = STATE.currentTime;
    
    scheduleSounds();
    requestAnimationFrame(playbackTick);
}

function pausePlayback() {
    STATE.isPlaying = false;
    if (playbackRAF) {
        cancelAnimationFrame(playbackRAF);
    }
}

function resetPlayback() {
    pausePlayback();
    STATE.currentTime = 0;
    updateTimeDisplay();
    updatePlayhead();
    clearVisuals();
}

function playbackTick(timestamp) {
    if (!STATE.isPlaying) return;
    
    const elapsed = (timestamp - playbackStartTime) / 1000;
    STATE.currentTime = playbackStartOffset + elapsed;
    
    if (STATE.currentTime >= STATE.totalDuration) {
        STATE.currentTime = STATE.totalDuration;
        STATE.isPlaying = false;
        updateTimeDisplay();
        updatePlayhead();
        clearVisuals();
        return;
    }
    
    updateTimeDisplay();
    updatePlayhead();
    updateVisuals();
    
    playbackRAF = requestAnimationFrame(playbackTick);
}

function scheduleSounds() {
    STATE.timelineElements.forEach(elem => {
        if (elem.assetType === 'sound' || elem.assetType === 'combined') {
            const soundStartTime = elem.startTime + elem.soundLead;
            const delay = soundStartTime - STATE.currentTime;
            
            if (delay >= 0) {
                setTimeout(() => {
                    if (STATE.isPlaying || STATE.isShowcaseMode) {
                        playSound(elem.assetId, elem.duration);
                    }
                }, delay * 1000);
            }
        }
    });
}

function updateTimeDisplay() {
    document.getElementById('currentTime').textContent = STATE.currentTime.toFixed(1);
    document.getElementById('showcaseTime').textContent = STATE.currentTime.toFixed(1) + 's';
}

function updatePlayhead() {
    const playhead = document.getElementById('playhead');
    const percent = (STATE.currentTime / STATE.totalDuration) * 100;
    playhead.style.left = `${percent}%`;
}

function clearVisuals() {
    const visualElements = document.getElementById('visualElements');
    const showcaseVisualElements = document.getElementById('showcaseVisualElements');
    if (visualElements) visualElements.innerHTML = '';
    if (showcaseVisualElements) showcaseVisualElements.innerHTML = '';
}

function updateVisuals() {
    const container = STATE.isShowcaseMode 
        ? document.getElementById('showcaseVisualElements')
        : document.getElementById('visualElements');
    
    if (!container) return;
    
    const activeElements = STATE.timelineElements.filter(elem => {
        if (elem.assetType !== 'visual' && elem.assetType !== 'combined') return false;
        const visualStart = elem.startTime;
        const visualEnd = elem.startTime + elem.duration;
        return STATE.currentTime >= visualStart && STATE.currentTime <= visualEnd;
    });
    
    const activeIds = activeElements.map(e => e.id);
    const existingEls = container.querySelectorAll('.visual-effect');
    
    existingEls.forEach(el => {
        if (!activeIds.includes(el.dataset.id)) {
            el.remove();
        }
    });
    
    activeElements.forEach(elem => {
        let effectEl = container.querySelector(`[data-id="${elem.id}"]`);
        if (!effectEl) {
            effectEl = createVisualEffect(elem);
            container.appendChild(effectEl);
        }
    });
}

function createVisualEffect(elem) {
    const el = document.createElement('div');
    el.className = `visual-effect pos-${elem.position}`;
    el.dataset.id = elem.id;
    
    switch (elem.effectType) {
        case 'shadow':
            el.innerHTML = '<div class="effect-shadow"></div>';
            break;
        case 'monster':
            el.innerHTML = '<div class="effect-monster">👹</div>';
            break;
        case 'flash':
            el.innerHTML = '<div class="effect-flash"></div>';
            break;
        case 'flicker':
            el.innerHTML = '<div class="effect-flicker"></div>';
            el.style.position = 'absolute';
            el.style.inset = '0';
            break;
        case 'fog':
            el.innerHTML = '<div class="effect-fog"></div>';
            el.style.position = 'absolute';
            el.style.inset = '0';
            break;
        case 'door':
            el.innerHTML = '<div class="effect-door"></div>';
            break;
        case 'text':
            el.innerHTML = `<div class="effect-text">${elem.textContent || '剧情文字'}</div>`;
            break;
        case 'eyes':
            el.innerHTML = '<div class="effect-text" style="font-size:40px;">👁️👁️</div>';
            break;
        case 'jumpScare':
            el.innerHTML = '<div class="effect-monster">👹</div>';
            break;
        case 'buildup':
            el.innerHTML = '<div class="effect-fog"></div>';
            el.style.position = 'absolute';
            el.style.inset = '0';
            break;
        case 'fakeout':
            el.innerHTML = '<div class="effect-text" style="font-size:60px;">🐱</div>';
            break;
        default:
            el.innerHTML = `<div class="effect-text">${elem.name}</div>`;
    }
    
    return el;
}

function handleScrubberClick(e) {
    const scrubber = e.currentTarget;
    const rect = scrubber.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percent = x / rect.width;
    STATE.currentTime = percent * STATE.totalDuration;
    STATE.currentTime = Math.max(0, Math.min(STATE.totalDuration, STATE.currentTime));
    
    updateTimeDisplay();
    updatePlayhead();
    updateVisuals();
}

function setupModeSwitcher() {
    document.getElementById('editModeBtn').addEventListener('click', switchToEditMode);
    document.getElementById('showcaseModeBtn').addEventListener('click', switchToShowcaseMode);
    document.getElementById('exitShowcaseBtn').addEventListener('click', switchToEditMode);
}

function switchToEditMode() {
    STATE.isShowcaseMode = false;
    pausePlayback();
    resetShowcasePlayback();
    
    document.getElementById('editView').style.display = 'flex';
    document.getElementById('showcaseView').style.display = 'none';
    
    document.getElementById('editModeBtn').classList.add('active');
    document.getElementById('showcaseModeBtn').classList.remove('active');
}

function switchToShowcaseMode() {
    initAudio();
    STATE.isShowcaseMode = true;
    pausePlayback();
    STATE.currentTime = 0;
    
    document.getElementById('editView').style.display = 'none';
    document.getElementById('showcaseView').style.display = 'flex';
    
    document.getElementById('editModeBtn').classList.remove('active');
    document.getElementById('showcaseModeBtn').classList.add('active');
    
    renderIntentions();
    updateShowcaseVisuals();
}

function startShowcasePlayback() {
    if (STATE.isPlaying) return;
    initAudio();
    
    STATE.isPlaying = true;
    playbackStartTime = performance.now();
    playbackStartOffset = STATE.currentTime;
    
    scheduleSounds();
    requestAnimationFrame(showcasePlaybackTick);
}

function resetShowcasePlayback() {
    STATE.isPlaying = false;
    if (playbackRAF) {
        cancelAnimationFrame(playbackRAF);
    }
    STATE.currentTime = 0;
    updateTimeDisplay();
    clearShowcaseVisuals();
}

function showcasePlaybackTick(timestamp) {
    if (!STATE.isPlaying || !STATE.isShowcaseMode) return;
    
    const elapsed = (timestamp - playbackStartTime) / 1000;
    STATE.currentTime = playbackStartOffset + elapsed;
    
    if (STATE.currentTime >= STATE.totalDuration) {
        STATE.currentTime = STATE.totalDuration;
        STATE.isPlaying = false;
        updateTimeDisplay();
        clearShowcaseVisuals();
        return;
    }
    
    updateTimeDisplay();
    updateShowcaseVisuals();
    
    playbackRAF = requestAnimationFrame(showcasePlaybackTick);
}

function updateShowcaseVisuals() {
    const container = document.getElementById('showcaseVisualElements');
    if (!container) return;
    
    const activeElements = STATE.timelineElements.filter(elem => {
        if (elem.assetType !== 'visual' && elem.assetType !== 'combined') return false;
        const visualStart = elem.startTime;
        const visualEnd = elem.startTime + elem.duration;
        return STATE.currentTime >= visualStart && STATE.currentTime <= visualEnd;
    });
    
    const activeIds = activeElements.map(e => e.id);
    const existingEls = container.querySelectorAll('.visual-effect');
    
    existingEls.forEach(el => {
        if (!activeIds.includes(el.dataset.id)) {
            el.remove();
        }
    });
    
    activeElements.forEach(elem => {
        let effectEl = container.querySelector(`[data-id="${elem.id}"]`);
        if (!effectEl) {
            effectEl = createVisualEffect(elem);
            container.appendChild(effectEl);
        }
    });
}

function clearShowcaseVisuals() {
    const container = document.getElementById('showcaseVisualElements');
    if (container) container.innerHTML = '';
}

function setupFeedback() {
    const tagsContainer = document.getElementById('feedbackTags');
    
    FEEDBACK_TAGS.forEach(tag => {
        const tagEl = document.createElement('div');
        tagEl.className = 'feedback-tag';
        tagEl.dataset.tagId = tag.id;
        tagEl.textContent = tag.label;
        tagEl.style.borderColor = tag.color;
        
        tagEl.addEventListener('click', () => {
            toggleFeedbackTag(tag);
        });
        
        tagsContainer.appendChild(tagEl);
    });
    
    document.getElementById('addFeedbackBtn').addEventListener('click', addCustomFeedback);
    document.getElementById('customFeedback').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addCustomFeedback();
        }
    });
    
    document.getElementById('toggleIntentionsBtn').addEventListener('click', toggleIntentions);
}

function toggleFeedbackTag(tag) {
    const existingIdx = STATE.feedbackList.findIndex(f => f.id === tag.id && f.isTag);
    
    if (existingIdx >= 0) {
        STATE.feedbackList.splice(existingIdx, 1);
        document.querySelector(`[data-tag-id="${tag.id}"]`).classList.remove('active');
    } else {
        STATE.feedbackList.push({
            id: tag.id,
            label: tag.label,
            color: tag.color,
            isTag: true
        });
        document.querySelector(`[data-tag-id="${tag.id}"]`).classList.add('active');
    }
    
    renderFeedbackList();
}

function addCustomFeedback() {
    const input = document.getElementById('customFeedback');
    const text = input.value.trim();
    
    if (!text) return;
    
    STATE.feedbackList.push({
        id: `custom_${Date.now()}`,
        label: text,
        color: '#60a5fa',
        isTag: false
    });
    
    input.value = '';
    renderFeedbackList();
}

function renderFeedbackList() {
    const container = document.getElementById('feedbackList');
    container.innerHTML = '';
    
    STATE.feedbackList.forEach(item => {
        const el = document.createElement('div');
        el.className = 'feedback-item';
        el.innerHTML = `
            <span style="color: ${item.color};">${item.isTag ? '🏷️ ' : '💬 '}${item.label}</span>
            <span class="remove-feedback" data-id="${item.id}">×</span>
        `;
        
        el.querySelector('.remove-feedback').addEventListener('click', () => {
            removeFeedback(item.id);
        });
        
        container.appendChild(el);
    });
    
    if (STATE.feedbackList.length === 0) {
        container.innerHTML = '<div style="color:#666; font-size:12px;">暂无反馈</div>';
    }
}

function removeFeedback(id) {
    const item = STATE.feedbackList.find(f => f.id === id);
    if (item && item.isTag) {
        document.querySelector(`[data-tag-id="${id}"]`).classList.remove('active');
    }
    STATE.feedbackList = STATE.feedbackList.filter(f => f.id !== id);
    renderFeedbackList();
}

function toggleIntentions() {
    STATE.showIntentions = !STATE.showIntentions;
    const list = document.getElementById('intentionsList');
    if (STATE.showIntentions) {
        list.classList.remove('hidden');
    } else {
        list.classList.add('hidden');
    }
}

function renderIntentions() {
    const container = document.getElementById('intentionsList');
    container.innerHTML = '';
    
    const elementsWithIntent = STATE.timelineElements.filter(elem => elem.intent && elem.intent.trim());
    
    if (elementsWithIntent.length === 0) {
        container.innerHTML = '<div style="color:#666; font-size:12px;">暂无设计意图说明</div>';
        return;
    }
    
    elementsWithIntent.sort((a, b) => a.startTime - b.startTime);
    
    elementsWithIntent.forEach(elem => {
        const el = document.createElement('div');
        el.className = 'intention-item';
        el.innerHTML = `
            <div class="intention-time">${elem.startTime.toFixed(1)}s - ${(elem.startTime + elem.duration).toFixed(1)}s</div>
            <div class="intention-name">${elem.icon} ${elem.name}</div>
            <div class="intention-text">"${elem.intent}"</div>
        `;
        container.appendChild(el);
    });
}

function setupClearTimeline() {
    document.getElementById('clearTimelineBtn').addEventListener('click', () => {
        if (confirm('确定要清空时间轴吗？')) {
            STATE.timelineElements = [];
            STATE.selectedElementId = null;
            document.getElementById('elementEditor').style.display = 'none';
            renderTimeline();
        }
    });
}

function loadSampleProject() {
    STATE.elementIdCounter = 0;
    
    STATE.timelineElements = [
        {
            id: `elem_${++STATE.elementIdCounter}`,
            assetId: 'fog',
            assetType: 'visual',
            name: '雾气',
            icon: '🌫️',
            startTime: 0,
            duration: 8,
            soundLead: 0,
            position: 'center',
            intent: '营造恐怖氛围，让玩家逐渐进入紧张状态',
            effectType: 'fog'
        },
        {
            id: `elem_${++STATE.elementIdCounter}`,
            assetId: 'heartbeat',
            assetType: 'sound',
            name: '心跳声',
            icon: '❤️',
            startTime: 2,
            duration: 6,
            soundLead: 0,
            position: 'center',
            intent: '通过心跳声增加玩家的紧张感',
            effectType: 'heartbeat'
        },
        {
            id: `elem_${++STATE.elementIdCounter}`,
            assetId: 'footsteps',
            assetType: 'sound',
            name: '脚步声',
            icon: '👣',
            startTime: 7,
            duration: 3,
            soundLead: 0.5,
            position: 'right',
            intent: '误导玩家以为危险从右侧接近',
            effectType: 'footsteps'
        },
        {
            id: `elem_${++STATE.elementIdCounter}`,
            assetId: 'shadow',
            assetType: 'visual',
            name: '影子闪过',
            icon: '👤',
            startTime: 9.5,
            duration: 0.6,
            soundLead: -0.2,
            position: 'left',
            intent: '在左侧余光闪过影子，进一步误导玩家',
            effectType: 'shadow'
        },
        {
            id: `elem_${++STATE.elementIdCounter}`,
            assetId: 'whisper',
            assetType: 'sound',
            name: '低语声',
            icon: '👂',
            startTime: 12,
            duration: 2.5,
            soundLead: 0,
            position: 'center',
            intent: '模糊的低语声让玩家感到不安',
            effectType: 'whisper'
        },
        {
            id: `elem_${++STATE.elementIdCounter}`,
            assetId: 'door',
            assetType: 'visual',
            name: '门',
            icon: '🚪',
            startTime: 16,
            duration: 3,
            soundLead: 0,
            position: 'left',
            intent: '左侧的门缓缓打开，吸引玩家注意力',
            effectType: 'door'
        },
        {
            id: `elem_${++STATE.elementIdCounter}`,
            assetId: 'doorCreak',
            assetType: 'sound',
            name: '开门声',
            icon: '🚪',
            startTime: 16,
            duration: 2,
            soundLead: 0.3,
            position: 'left',
            intent: '配合门的吱呀声，强化玩家对左侧的注意',
            effectType: 'doorCreak'
        },
        {
            id: `elem_${++STATE.elementIdCounter}`,
            assetId: 'jumpScare',
            assetType: 'combined',
            name: '完整跳吓',
            icon: '🎭',
            startTime: 19.5,
            duration: 1,
            soundLead: 0.1,
            position: 'right',
            intent: '玩家注意力在左侧时，从右侧突然出现！',
            effectType: 'jumpScare'
        },
        {
            id: `elem_${++STATE.elementIdCounter}`,
            assetId: 'breathing',
            assetType: 'sound',
            name: '喘息声',
            icon: '😤',
            startTime: 22,
            duration: 4,
            soundLead: 0,
            position: 'center',
            intent: '跳吓后的喘息，让玩家以为危险已经过去',
            effectType: 'breathing'
        },
        {
            id: `elem_${++STATE.elementIdCounter}`,
            assetId: 'eyes',
            assetType: 'visual',
            name: '眼睛反光',
            icon: '👁️',
            startTime: 26,
            duration: 2,
            soundLead: 0,
            position: 'peripheral',
            intent: '结尾铺垫：黑暗中一双眼睛在注视着玩家...',
            effectType: 'eyes'
        },
        {
            id: `elem_${++STATE.elementIdCounter}`,
            assetId: 'bell',
            assetType: 'sound',
            name: '钟声',
            icon: '🔔',
            startTime: 28,
            duration: 2,
            soundLead: 0,
            position: 'center',
            intent: '远处的钟声为下一段埋下伏笔',
            effectType: 'bell'
        }
    ];
}

function init() {
    loadSampleProject();
    renderAssets();
    setupTimeline();
    setupEditor();
    setupPlayback();
    setupModeSwitcher();
    setupFeedback();
    setupClearTimeline();
    renderTimeline();
    updateTimeDisplay();
    updatePlayhead();
    renderFeedbackList();
}

document.addEventListener('DOMContentLoaded', init);
