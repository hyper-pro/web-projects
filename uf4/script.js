document.addEventListener('DOMContentLoaded', () => {
    // --- Canvas Background (Network Nodes) ---
    const canvas = document.getElementById('network-canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const nodes = [];
    const numNodes = 100;

    for(let i=0; i<numNodes; i++) {
        nodes.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            vx: (Math.random() - 0.5) * 0.5,
            vy: (Math.random() - 0.5) * 0.5
        });
    }

    function drawNetwork() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.strokeStyle = 'rgba(212, 175, 55, 0.15)'; // Gold tint
        ctx.lineWidth = 1;

        for(let i=0; i<numNodes; i++) {
            let n1 = nodes[i];
            n1.x += n1.vx;
            n1.y += n1.vy;

            if(n1.x < 0 || n1.x > canvas.width) n1.vx *= -1;
            if(n1.y < 0 || n1.y > canvas.height) n1.vy *= -1;

            ctx.beginPath();
            ctx.arc(n1.x, n1.y, 2, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(212, 175, 55, 0.5)';
            ctx.fill();

            for(let j=i+1; j<numNodes; j++) {
                let n2 = nodes[j];
                let dist = Math.hypot(n1.x - n2.x, n1.y - n2.y);
                if(dist < 120) {
                    ctx.beginPath();
                    ctx.moveTo(n1.x, n1.y);
                    ctx.lineTo(n2.x, n2.y);
                    ctx.stroke();
                }
            }
        }
        requestAnimationFrame(drawNetwork);
    }
    drawNetwork();

    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });

    // --- Boot Sequence & Auth ---
    const bootText = document.getElementById('boot-text');
    const loginBox = document.getElementById('login-box');
    const authInput = document.getElementById('auth-key');
    const authError = document.getElementById('auth-error');
    const bootScreen = document.getElementById('boot-screen');
    const desktop = document.getElementById('desktop');

    const bootLines = [
        "Initializing AEGIS kernel v9.4.2...",
        "Bypassing public sector firewalls... [OK]",
        "Establishing secure connection to satellite node Alpha-7... [OK]",
        "Decrypting local storage... [OK]",
        "Verifying biometric signature constraints... [BYPASSED]",
        "WARNING: Unauthorized access detected.",
        "Initiating identity verification protocol..."
    ];

    let lineIdx = 0;
    function typeBootLines() {
        if(lineIdx < bootLines.length) {
            bootText.innerHTML += bootLines[lineIdx] + "<br>";
            lineIdx++;
            setTimeout(typeBootLines, 300 + Math.random() * 400);
        } else {
            setTimeout(() => {
                loginBox.classList.remove('hidden');
                authInput.focus();
            }, 500);
        }
    }
    
    // Start boot sequence
    setTimeout(typeBootLines, 500);

    authInput.addEventListener('keypress', (e) => {
        if(e.key === 'Enter') {
            const val = authInput.value.trim().toLowerCase();
            if(val === '') {
                authError.textContent = "KEY REQUIRED";
                return;
            }
            authError.textContent = "VERIFYING HASH...";
            authInput.disabled = true;
            
            setTimeout(() => {
                if(val === 'illuminati' || val === 'admin' || val.length > 0) { // Accept any for now
                    bootScreen.classList.remove('active');
                    desktop.classList.add('active');
                    startClock();
                }
            }, 1000);
        }
    });

    // --- Desktop Functionality ---
    function startClock() {
        setInterval(() => {
            document.getElementById('clock').textContent = new Date().toLocaleTimeString('en-US', { hour12: false });
        }, 1000);
    }

    // Windows
    const icons = document.querySelectorAll('.icon[data-window]');
    const closeBtns = document.querySelectorAll('.close-btn');
    let zIndexCounter = 100;

    icons.forEach(icon => {
        icon.addEventListener('click', () => {
            const winId = icon.getAttribute('data-window');
            const win = document.getElementById(winId);
            win.classList.remove('hidden');
            win.style.zIndex = ++zIndexCounter;
            
            if(winId === 'terminal-window') document.getElementById('cmd-input').focus();
            if(winId === 'comms-window') document.getElementById('chat-input').focus();
        });
    });

    closeBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.target.closest('.os-window').classList.add('hidden');
        });
    });

    // Make windows draggable
    const windows = document.querySelectorAll('.os-window');
    windows.forEach(win => {
        const header = win.querySelector('.window-header');
        let isDragging = false, startX, startY, startLeft, startTop;

        header.addEventListener('mousedown', (e) => {
            isDragging = true;
            win.style.zIndex = ++zIndexCounter;
            startX = e.clientX;
            startY = e.clientY;
            startLeft = parseInt(window.getComputedStyle(win).left, 10);
            startTop = parseInt(window.getComputedStyle(win).top, 10);
        });

        document.addEventListener('mousemove', (e) => {
            if(!isDragging) return;
            const dx = e.clientX - startX;
            const dy = e.clientY - startY;
            win.style.left = `${startLeft + dx}px`;
            win.style.top = `${startTop + dy}px`;
        });

        document.addEventListener('mouseup', () => {
            isDragging = false;
        });
        
        // Click to bring to front
        win.addEventListener('mousedown', () => {
            win.style.zIndex = ++zIndexCounter;
        });
    });

    // Logout
    document.getElementById('logout-btn').addEventListener('click', () => {
        desktop.classList.remove('active');
        bootScreen.classList.add('active');
        authInput.disabled = false;
        authInput.value = '';
        authError.textContent = '';
        loginBox.classList.add('hidden');
        bootText.innerHTML = '';
        lineIdx = 0;
        windows.forEach(w => w.classList.add('hidden'));
        setTimeout(typeBootLines, 500);
    });

    // --- Smart Chatbot (Oracle) ---
    const chatInput = document.getElementById('chat-input');
    const chatHistory = document.getElementById('chat-history');

    chatInput.addEventListener('keypress', (e) => {
        if(e.key === 'Enter' && chatInput.value.trim() !== '') {
            const msg = chatInput.value.trim();
            appendChat('user', msg);
            chatInput.value = '';
            
            setTimeout(() => {
                handleOracleResponse(msg.toLowerCase());
            }, 600 + Math.random() * 800);
        }
    });

    function appendChat(role, text) {
        const div = document.createElement('div');
        div.className = `msg ${role}`;
        div.innerHTML = `<strong>${role === 'user' ? 'YOU' : 'ORACLE'}:</strong> ${text}`;
        chatHistory.appendChild(div);
        chatHistory.scrollTop = chatHistory.scrollHeight;
    }

    function handleOracleResponse(msg) {
        let reply = "Your signal is weak. The order requires clarity.";
        
        if(msg.includes('hello') || msg.includes('hi')) reply = "Identify yourself, operative.";
        else if(msg.includes('mission') || msg.includes('directive')) reply = "Current Directive: Infiltrate Sector 7. Leave no trace.";
        else if(msg.includes('who are you')) reply = "We are the architects of tomorrow. We are everywhere.";
        else if(msg.includes('help')) reply = "There is no help here. Only protocol.";
        else if(msg.includes('secret') || msg.includes('truth')) reply = "The truth is a construct. We control the narrative.";
        
        appendChat('oracle', reply);
    }

    // Initialize chat with greeting
    appendChat('oracle', "Secure channel open. Awaiting input.");

    // --- Smart Terminal ---
    const cmdInput = document.getElementById('cmd-input');
    const cmdOutput = document.getElementById('cmd-output');

    cmdInput.addEventListener('keypress', (e) => {
        if(e.key === 'Enter') {
            const val = cmdInput.value.trim();
            if(val !== '') {
                appendCmd(`root@aegis:~# ${val}`);
                processCmd(val);
                cmdInput.value = '';
            }
        }
    });

    function appendCmd(text) {
        cmdOutput.innerHTML += `<div>${text}</div>`;
        cmdOutput.parentElement.scrollTop = cmdOutput.parentElement.scrollHeight;
    }

    function processCmd(cmd) {
        const parts = cmd.split(' ');
        const main = parts[0].toLowerCase();
        
        if(main === 'help') {
            appendCmd(`Available commands:
  help    - Show this message
  clear   - Clear terminal output
  status  - Display network status
  scan    - Scan for nearby operatives
  hack    - [ACCESS DENIED]`);
        } else if(main === 'clear') {
            cmdOutput.innerHTML = '';
        } else if(main === 'status') {
            appendCmd("STATUS: All systems nominal. 14,023 nodes active. Encryption AES-256 active.");
        } else if(main === 'scan') {
            appendCmd("Scanning frequencies...");
            setTimeout(() => appendCmd("3 unidentified signals found. Triangulating..."), 1000);
            setTimeout(() => appendCmd("Location masked. They know we are looking."), 2500);
        } else if(main === 'hack') {
            appendCmd("ERROR: Insufficient privileges. Security protocol logged your IP.");
        } else {
            appendCmd(`bash: ${main}: command not found`);
        }
    }
});
