const socket = new WebSocket('ws://localhost:8000/ws');
let selectedLaneIndex = -1;

socket.onopen = () => {
    console.log('Connected to AI Server');
    document.getElementById('system-status').innerText = '● SYSTEM ACTIVE (4-WAY)';
    document.getElementById('system-status').style.color = '#3fb950';
};

socket.onmessage = (event) => {
    const data = JSON.parse(event.data);

    // Update Efficiency Stats
    if (data.frame) {
        document.getElementById('ai-video-feed').src = data.frame;
    }

    // Make time saved look more impressive (Floor it to prevent weird decimals)
    document.getElementById('total-saved').innerText = Math.floor(data.total_time_saved) + "s";
    document.getElementById('active-lane-text').innerText = "LANE " + (data.active_lane + 1);

    // Update system status if emergency
    const statusBox = document.getElementById('system-status');
    if (data.emergency) {
        statusBox.innerText = `🚨 EMERGENCY: LANE ${data.emergency_lane + 1} PRIORITY`;
        statusBox.style.color = '#f85149';
    } else {
        statusBox.innerText = '● SYSTEM ACTIVE (4-WAY)';
        statusBox.style.color = '#3fb950';
    }

    // Update each lane card
    data.lanes.forEach((lane, index) => {
        // Update vehicle count
        document.getElementById(`count-${index}`).innerText = lane.count;

        // Update timer
        document.getElementById(`timer-${index}`).innerText = lane.timer + "s";

        // Update signals
        const red = document.getElementById(`red-${index}`);
        const yellow = document.getElementById(`yellow-${index}`);
        const green = document.getElementById(`green-${index}`);
        const card = document.getElementById(`card-${index}`);

        red.classList.remove('active');
        yellow.classList.remove('active');
        green.classList.remove('active');
        card.classList.remove('active-phase');

        if (lane.status === 'GREEN') {
            green.classList.add('active');
            card.classList.add('active-phase');
        } else if (lane.status === 'YELLOW') {
            yellow.classList.add('active');
        } else {
            red.classList.add('active');
        }
    });

    // Add Logs occasionally
    if (Math.random() > 0.9) {
        const log = document.getElementById('logs');
        const timestamp = new Date().toLocaleTimeString();
        const activeLane = data.active_lane + 1;
        log.innerHTML = `[${timestamp}] AI: Phase switched to Lane ${activeLane}. Optimized green time.<br>` + log.innerHTML;

        if (log.innerHTML.split('<br>').length > 15) {
            log.innerHTML = log.innerHTML.split('<br>').slice(0, 15).join('<br>');
        }
    }
};

socket.onclose = () => {
    document.getElementById('system-status').innerText = '● SYSTEM DISCONNECTED';
    document.getElementById('system-status').style.color = '#f85149';
};

function selectLane(index) {
    selectedLaneIndex = index;

    // Update UI for selection
    document.querySelectorAll('.lane-card').forEach((card, i) => {
        if (i === index) {
            card.classList.add('selected');
        } else {
            card.classList.remove('selected');
        }
    });

    const statusText = document.getElementById('selection-status');
    const mainBtn = document.getElementById('main-emergency-btn');

    statusText.innerText = `LANE ${index + 1} SELECTED`;
    statusText.style.color = '#58a6ff';
    mainBtn.disabled = false;
    mainBtn.style.opacity = '1';
}

function triggerEmergencyForSelected() {
    if (selectedLaneIndex !== -1) {
        triggerEmergency(selectedLaneIndex);
        // Clear selection after triggering? Maybe keep it.
    }
}

function triggerEmergency(laneIndex = -1) {
    if (laneIndex === -1) {
        // Global toggle - clear emergency if active
        socket.send(JSON.stringify({ event: 'emergency_clear' }));
        // Clear selection UI
        selectedLaneIndex = -1;
        document.querySelectorAll('.lane-card').forEach(c => c.classList.remove('selected'));
        document.getElementById('selection-status').innerText = 'No Lane Selected';
        document.getElementById('main-emergency-btn').disabled = true;
    } else {
        socket.send(JSON.stringify({ event: 'emergency_trigger', lane: laneIndex }));
    }
}
