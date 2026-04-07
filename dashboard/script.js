const socket = new WebSocket('ws://localhost:8000/ws');
let countdownInterval = null;
let currentRemainingTime = 0;

socket.onopen = () => {
    console.log('Connected to AI Server');
    document.getElementById('system-status').innerText = '● SYSTEM ACTIVE (LIVE)';
    document.getElementById('system-status').style.color = '#00ff88';
};

socket.onmessage = (event) => {
    const data = JSON.parse(event.data);
    
    // Update Stats
    document.getElementById('count-cars').innerText = data.vehicle_count;
    document.getElementById('congestion-level').innerText = data.congestion;
    
    // Only reset timer if it's a new state or significant jump
    if (Math.abs(currentRemainingTime - data.green_time) > 5 || data.congestion === 'EMERGENCY') {
        startCountdown(data.green_time);
    }
    
    // Highlight Congestion Color
    const congestionEl = document.getElementById('congestion-level');
    if (data.congestion === 'HIGH' || data.congestion === 'EMERGENCY') congestionEl.style.color = '#ff4d4d';
    else if (data.congestion === 'MEDIUM') congestionEl.style.color = '#ffcc00';
    else congestionEl.style.color = '#00ff88';

    // Update Signal Lights
    updateSignals(data.congestion);
    
    // Add Logs
    const log = document.getElementById('logs');
    const timestamp = new Date().toLocaleTimeString();
    log.innerHTML = `[${timestamp}] AI: ${data.vehicle_count} vehicles, ${data.congestion} traffic.<br>` + log.innerHTML;
    
    // Keep logs short
    if (log.innerHTML.split('<br>').length > 10) {
        log.innerHTML = log.innerHTML.split('<br>').slice(0, 10).join('<br>');
    }
};

function startCountdown(seconds) {
    clearInterval(countdownInterval);
    currentRemainingTime = seconds;
    document.getElementById('green-timer').innerText = currentRemainingTime + "s";
    
    countdownInterval = setInterval(() => {
        if (currentRemainingTime > 0) {
            currentRemainingTime--;
            document.getElementById('green-timer').innerText = currentRemainingTime + "s";
        }
    }, 1000);
}

socket.onclose = () => {
    document.getElementById('system-status').innerText = '● SYSTEM DISCONNECTED';
    document.getElementById('system-status').style.color = '#ff4d4d';
    clearInterval(countdownInterval);
};

function updateSignals(congestion) {
    const red = document.getElementById('light-red');
    const yellow = document.getElementById('light-yellow');
    const green = document.getElementById('light-green');

    red.classList.remove('active');
    yellow.classList.remove('active');
    green.classList.remove('active');

    // Logic: HIGH/EMERGENCY gets GREEN (to clear traffic)
    // MEDIUM gets YELLOW (warning)
    // LOW gets RED (standard stop)
    if (congestion === 'HIGH' || congestion === 'EMERGENCY') {
        green.classList.add('active'); 
    } else if (congestion === 'MEDIUM') {
        yellow.classList.add('active');
    } else {
        red.classList.add('active');
    }
}

function triggerEmergency() {
    socket.send(JSON.stringify({ event: 'emergency_trigger' }));
    const log = document.getElementById('logs');
    log.innerHTML = `<span style="color: #ff4d4d;">[${new Date().toLocaleTimeString()}] EMERGENCY TRIGGERED ON DASHBOARD!</span><br>` + log.innerHTML;
}
