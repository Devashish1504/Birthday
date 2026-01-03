
document.addEventListener('DOMContentLoaded', () => {
    // === STATE ===
    const state = {
        scene: 'lamp', // lamp, login, home
        lightOn: false,
        authenticated: false
    };

    // === ELEMENTS ===
    const sceneLamp = document.getElementById('scene-lamp');
    const sceneLogin = document.getElementById('scene-login');
    const pullString = document.getElementById('pull-string');
    const loginForm = document.getElementById('login-form');
    const loginError = document.getElementById('login-error');

    // === SCENE 1: LAMP PHYSICS ===
    // Simple pendulum physics for the pull string
    let isDragging = false;
    let startX = 0;
    let startY = 0;
    let currentX = 0;
    let currentY = 0;
    let rotation = 0;
    let velocity = 0;

    // Physics constants
    const DAMPING = 0.95;
    const K = 0.1; // Spring constant
    const THRESHOLD_Y = 50; // Distance to pull to toggle light

    function updateLampString() {
        if (!isDragging) {
            // Spring physics to return to center
            const force = -K * rotation;
            velocity += force;
            velocity *= DAMPING;
            rotation += velocity;

            // Apply rotation
            pullString.style.transform = `translateX(-50%) rotate(${rotation}deg)`;

            // Stop loop if resting (optimization)
            if (Math.abs(rotation) < 0.1 && Math.abs(velocity) < 0.01) {
                rotation = 0;
                pullString.style.transform = `translateX(-50%) rotate(0deg)`;
            }
        }
        requestAnimationFrame(updateLampString);
    }

    // Start physics loop
    updateLampString();

    // Interaction Handlers (Mouse/Touch)
    pullString.addEventListener('mousedown', startDrag);
    pullString.addEventListener('touchstart', startDrag, { passive: false });

    window.addEventListener('mousemove', drag);
    window.addEventListener('touchmove', drag, { passive: false });

    window.addEventListener('mouseup', endDrag);
    window.addEventListener('touchend', endDrag);

    function startDrag(e) {
        if (state.scene !== 'lamp') return;
        isDragging = true;
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        startX = clientX;
        startY = clientY;
        pullString.style.transition = 'none';
    }

    function drag(e) {
        if (!isDragging || state.scene !== 'lamp') return;
        e.preventDefault();

        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;

        const deltaX = clientX - startX;
        const deltaY = clientY - startY;

        // Limit the drag range
        const limitedY = Math.max(0, Math.min(deltaY, 100));
        const limitedX = Math.max(-50, Math.min(deltaX, 50));

        // Visual feedback
        const rot = limitedX * 0.5;
        pullString.style.transform = `translateX(-50%) translate(${limitedX}px, ${limitedY}px) rotate(${rot}deg)`;
    }

    function endDrag(e) {
        if (!isDragging || state.scene !== 'lamp') return;
        isDragging = false;

        const transform = pullString.style.transform;

        // HACK: Read the inline style we just set to see if pulled enough
        const match = transform.match(/translate\(([-\d.]+)px,\s*([-\d.]+)px\)/);
        if (match) {
            const y = parseFloat(match[2]);
            if (y > 30) {
                toggleLight();
            }
        }
        // Physics loop will handle spring back
        const matchRot = transform.match(/rotate\(([-\d.]+)deg\)/);
        if (matchRot) rotation = parseFloat(matchRot[1]);
    }

    function toggleLight() {
        state.lightOn = !state.lightOn;
        if (state.lightOn) {
            sceneLamp.classList.add('light-on');
            // Transition to Login
            setTimeout(() => { transitionToScene('login'); }, 1000);
        } else {
            sceneLamp.classList.remove('light-on');
        }
    }

    function transitionToScene(sceneName) {
        const current = document.querySelector('.scene.active');
        if (current) {
            current.style.opacity = '0';
            setTimeout(() => {
                current.classList.add('hidden');
                current.classList.remove('active');

                const next = document.getElementById(`scene-${sceneName}`);
                if (next) {
                    next.classList.remove('hidden');
                    void next.offsetWidth; // Force reflow
                    next.classList.add('active');
                    next.style.opacity = '1';
                    state.scene = sceneName;

                    if (sceneName === 'home') startTimer();
                }
            }, 1000);
        }
    }

    // === SCENE 2: LOGIN ===
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const user = document.getElementById('username').value.trim().toLowerCase();
            const pass = document.getElementById('password').value.trim();

            if (user === 'jaanu' && pass === '16/12/2022') {
                state.authenticated = true;
                transitionToScene('home');
            } else {
                shakeForm();
                loginError.textContent = "The stars do not align... try again.";
                loginError.classList.add('visible');
            }
        });
    }

    function shakeForm() {
        const paper = document.querySelector('.vintage-paper');
        paper.style.animation = 'shake 0.5s';
        setTimeout(() => { paper.style.animation = ''; }, 500);
    }

    // === SCENE 3: TIMER ===
    function startTimer() {
        // Start Date: 13 Jan 2006
        const startDate = new Date('2006-01-13T00:00:00');
        const timerGrid = document.getElementById('relationship-timer');

        // Static HTML structure
        timerGrid.innerHTML = `
            <div class="time-card"><div class="time-value" id="t-years">0</div><div class="time-label">Years</div></div>
            <div class="time-card"><div class="time-value" id="t-months">0</div><div class="time-label">Months</div></div>
            <div class="time-card"><div class="time-value" id="t-weeks">0</div><div class="time-label">Weeks</div></div>
            <div class="time-card"><div class="time-value" id="t-days">0</div><div class="time-label">Days</div></div>
            <div class="timer-row-2" style="width: 100%; margin-top: 10px;">
                <div class="time-card"><div class="time-value" id="t-hours">0</div><div class="time-label">Hours</div></div>
                <div class="time-card"><div class="time-value" id="t-minutes">0</div><div class="time-label">Minutes</div></div>
                <div class="time-card"><div class="time-value" id="t-seconds">0</div><div class="time-label">Seconds</div></div>
            </div>
        `;

        function update() {
            const now = new Date();

            let d1 = new Date(startDate);
            let d2 = new Date(now);

            let years = d2.getFullYear() - d1.getFullYear();
            let months = d2.getMonth() - d1.getMonth();
            if (months < 0) {
                years--;
                months += 12;
            }

            let days = d2.getDate() - d1.getDate();
            if (days < 0) {
                months--;
                // Days in prev month
                let prevMonthDate = new Date(d2.getFullYear(), d2.getMonth(), 0);
                days += prevMonthDate.getDate();
                if (months < 0) {
                    years--;
                    months += 12;
                }
            }

            let weeks = Math.floor(days / 7);
            days = days % 7;

            const hours = now.getHours();
            const minutes = now.getMinutes();
            const seconds = now.getSeconds();

            // Direct DOM update (no flicker)
            const elYears = document.getElementById('t-years');
            if (elYears) elYears.textContent = years;

            const elMonths = document.getElementById('t-months');
            if (elMonths) elMonths.textContent = months;

            const elWeeks = document.getElementById('t-weeks');
            if (elWeeks) elWeeks.textContent = weeks;

            const elDays = document.getElementById('t-days');
            if (elDays) elDays.textContent = days;

            const elHours = document.getElementById('t-hours');
            if (elHours) elHours.textContent = hours.toString().padStart(2, '0');

            const elMinutes = document.getElementById('t-minutes');
            if (elMinutes) elMinutes.textContent = minutes.toString().padStart(2, '0');

            const elSeconds = document.getElementById('t-seconds');
            if (elSeconds) elSeconds.textContent = seconds.toString().padStart(2, '0');
        }

        update();
        setInterval(update, 1000);
    }

    // === SURPRISE SYSTEM ===
    const overlay = document.getElementById('overlay-container');
    const giftBox1 = document.getElementById('gift-box-1');

    if (giftBox1) {
        giftBox1.addEventListener('click', () => {
            showOverlay('content-cake');
        });
    }

    function showOverlay(contentId) {
        if (!overlay) return;
        overlay.classList.remove('hidden');
        setTimeout(() => {
            overlay.classList.add('active');
            document.querySelectorAll('.overlay-content').forEach(el => el.classList.add('hidden'));
            const content = document.getElementById(contentId);
            if (content) content.classList.remove('hidden');
        }, 10);
    }

    // === SURPRISE 1: CAKE ===
    const btnCutCake = document.getElementById('btn-cut-cake');
    if (btnCutCake) {
        btnCutCake.addEventListener('click', () => {
            const cakeVisual = document.querySelector('.cake-visual');
            if (cakeVisual) cakeVisual.classList.add('slice-animation');
            btnCutCake.classList.add('hidden'); // Hide button

            setTimeout(() => {
                if (cakeVisual) cakeVisual.classList.add('cut');

                // 15 Seconds of Confetti
                let duration = 15000;
                let start = Date.now();
                let crackerInterval = setInterval(() => {
                    if (Date.now() - start > duration) {
                        clearInterval(crackerInterval);
                        // Show Surprise 2 Trigger Button
                        showOverlay('content-surprise-2-trigger');
                    } else {
                        fireChocolateShower();
                    }
                }, 100); // Faster checks for smoother stream

            }, 500);
        });
    }

    // === INTERMEDIATE: TRIGGER SURPRISE 2 ===
    const btnTriggerSurprise2 = document.getElementById('btn-trigger-surprise-2');
    if (btnTriggerSurprise2) {
        btnTriggerSurprise2.addEventListener('click', () => {
            showOverlay('content-letter');
        });
    }

    // === SURPRISE 2: LETTER ===
    const btnOpenLetter = document.getElementById('btn-open-letter');
    const btnNextSurprise2 = document.getElementById('btn-next-surprise-2');
    const envelopeWrapper = document.getElementById('envelope-trigger');
    const letterContent = document.querySelector('.letter-text');

    const letterBody = `
        <p>Happy Birthday Ammmuuu (for 1st birthday)</p>
        <p>Happy Birthday Thangooo (for 2nd birthday)</p>
        <p>Happy Birthday Doraaa (for 3rd birthday)</p>
        <p>Happy Birthday Chellooo (for 4th birthday)</p>
        <p>Happy Birthday Bantuuu (for 5th birthday)</p>
        <p>Happy Birthday Mayuiluhh (for 6th birthday)</p>
        <p>Happy Birthday Pattuuu (for 7th birthday)</p>
        <p>Happy Birthday Darling (for 8th birthday)</p>
        <p>Happy Birthday Cutie Pie (for 9th birthday)</p>
        <p>Happy Birthday Sweet Heart (for 10th birthday)</p>
        <p>Happy Birthday Thanga Pooveyyy (for 11th birthday)</p>
        <p>Happy Birthday Kannnuuuu (for 12th birthday)</p>
        <p>Happy Birthday Azaghiiii (for 13th birthday)</p>
        <p>Happy Birthday Bujjiii (for 14th birthday)</p>
        <p>Happy Birthday Gorgeousss (for 15th birthday)</p>
        <p>Happy Birthday Adorableee (for 16th birthday)</p>
        <p>Happy Birthday Amourrr (for 17th birthday)</p>
        <p>Happy Birthday Princessss (for 18th birthday)</p>
        <p>Happy Birthday Nivaaa (for 19th birthday)</p>
        <p>Happy Birthday Thanga Pillaaa (for 20th birthday)</p>
        <br>
        <p>I have missed all your 19 birthdays from your childhood and here after I’ll never miss anymore of your birthdays.</p>
        <p>Not Diwali. Not Pongal. Not New Year. Not Holi. Not Onam.</p>
        <p>Only your Birthday is my purest form of the festival and I too feel that.</p>
        <div class="signature">Once again Happy Birthday Shaaluuu Kuttyyy</div>
        <div style="text-align: center; margin-top: 30px;">
             <button id="btn-next-surprise-2" class="vintage-btn">Lets go next!</button>
        </div>
    `;

    if (letterContent) {
        letterContent.innerHTML = letterBody;
    }

    // Envelope Click Handler
    if (envelopeWrapper) {
        envelopeWrapper.addEventListener('click', () => {
            if (envelopeWrapper.classList.contains('expanded')) return;

            // Open envelope animation
            const envelope = document.querySelector('.envelope');
            if (envelope) envelope.classList.add('open');

            setTimeout(() => {
                envelopeWrapper.classList.add('expanded');

                // Force Scroll to Top
                const card = document.querySelector('.card');
                const letterText = document.querySelector('.letter-text');
                if (card) card.scrollTop = 0;
                if (letterText) letterText.scrollTop = 0;

                // Ensure button is clickable by re-querying or event delegation
                const nextBtn = document.getElementById('btn-next-surprise-2');
                if (nextBtn) {
                    nextBtn.addEventListener('click', () => {
                        showOverlay('content-mcq');
                        renderQuestions();
                    });
                }
            }, 800);
        });
    }

    // Removed old btnOpenLetter listener
    /*
    if (btnOpenLetter) {
        btnOpenLetter.addEventListener('click', ...);
    }
    */


    // === SURPRISE 3: MCQS (LOVE THEOREM) ===
    const mcqContainer = document.getElementById('mcq-current-question');
    const steps = [
        { q: '11 × 13 = ?', options: ['121', '140', '133', '143'] },
        { q: '11 × 11 + 6 + 16 = ?', options: ['121', '140', '133', '143'] },
        { q: '13 × 13 − 15 − 11 = ?', options: ['121', '140', '133', '143'] },
        { q: '15 × 13 − 15 − 13 − 11 − 13 = ?', options: ['121', '140', '133', '143'] }
    ];
    let currentStep = 0;

    function renderQuestions() {
        if (!mcqContainer) return;

        if (currentStep >= steps.length) {
            mcqContainer.innerHTML = '';
            const successMsg = document.getElementById('theorem-success');
            if (successMsg) successMsg.classList.remove('hidden');
            return;
        }

        const step = steps[currentStep];
        mcqContainer.innerHTML = `
            <div class="question-block">
                <div class="question-text">${step.q}</div>
                <div class="options-grid">
                    ${step.options.map(opt => `<button class="option-btn" onclick="checkAnswer(this, '${opt}')">${opt}</button>`).join('')}
                </div>
            </div>
        `;
    }

    window.checkAnswer = function (btn, value) {
        if (value === '143') {
            btn.classList.add('correct');
            fireGodLevelHearts();
            setTimeout(() => {
                currentStep++;
                renderQuestions();
            }, 1000);
        } else {
            btn.classList.add('wrong');
            setTimeout(() => { btn.classList.remove('wrong'); }, 500);
        }
    };

    // === SURPRISE 4: FINALE ===
    const btnSurprise4 = document.getElementById('btn-surprise-4');
    if (btnSurprise4) {
        btnSurprise4.addEventListener('click', () => {
            showOverlay('content-finale');
        });
    }

    const finalGift = document.getElementById('final-gift-trigger');
    if (finalGift) {
        finalGift.addEventListener('click', () => {
            finalGift.classList.add('opened');

            // Immediate burst to remove delay
            fireHearts();
            fireHearts(); // Double burst for impact

            // 15 seconds of Hearts
            let duration = 15000;
            let start = Date.now();
            let interval = setInterval(() => {
                if (Date.now() - start > duration) {
                    clearInterval(interval);
                    // Show message
                    const finalMsg = document.getElementById('final-message');
                    if (finalMsg) finalMsg.classList.remove('hidden');
                } else {
                    fireHearts();
                }
            }, 150);
        });
    }

    // === PARTICLES (Canvas) ===
    const canvas = document.getElementById('effects-canvas');
    const ctx = canvas ? canvas.getContext('2d') : null;

    if (canvas && ctx) {
        function resizeCanvas() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }
        window.addEventListener('resize', resizeCanvas);
        resizeCanvas();
    }

    // particles and isAnimating are defined in the Optimized Particle System section below

    function fireConfetti() {
        if (!ctx) return;
        for (let i = 0; i < 30; i++) {
            particles.push({
                x: window.innerWidth / 2,
                y: window.innerHeight / 2,
                vx: (Math.random() - 0.5) * 20,
                vy: (Math.random() - 0.5) * 20,
                color: `hsl(${Math.random() * 360}, 100%, 50%)`,
                size: Math.random() * 8 + 4,
                life: 1.0,
                type: 'confetti'
            });
        }
        if (!isAnimating) {
            isAnimating = true;
            animateParticles();
        }
    }

    // === OPTIMIZED PARTICLE SYSTEM ===
    const ParticleCache = {
        canvases: {},
        get(type, color, size) {
            // Round size to nearest 5 to limit cache entries, minimum 5
            const rSize = Math.max(5, Math.round(size / 5) * 5);
            const key = `${type}-${color}-${rSize}`;

            if (this.canvases[key]) return this.canvases[key];

            const pCanvas = document.createElement('canvas');
            // Size needs to accommodate the shape. 
            // Heart is roughly size*2 wide/high.
            const dim = rSize * 3;
            pCanvas.width = dim;
            pCanvas.height = dim;
            const pCtx = pCanvas.getContext('2d');

            // Draw centered
            pCtx.translate(dim / 2, dim / 2);
            pCtx.fillStyle = color;

            if (type === 'heart') {
                drawHeartPath(pCtx, 0, 0, rSize);
            } else if (type === 'butterfly') {
                // Butterfly shape
                pCtx.beginPath();
                pCtx.ellipse(-5, 0, rSize / 2, rSize / 3, 0.5, 0, Math.PI * 2);
                pCtx.ellipse(5, 0, rSize / 2, rSize / 3, -0.5, 0, Math.PI * 2);
                pCtx.fill();
            } else if (type === 'sparkle' || type === 'candy') {
                pCtx.beginPath();
                pCtx.arc(0, 0, rSize / 2, 0, Math.PI * 2);
                pCtx.fill();
            } else if (type === 'bar') {
                // Rectangular Chocolate Bar
                pCtx.fillRect(-rSize / 2, -rSize / 4, rSize, rSize / 2);
            }

            this.canvases[key] = pCanvas;
            return pCanvas;
        }
    };

    function drawHeartPath(ctx, x, y, size) {
        ctx.beginPath();
        let topCurveHeight = size * 0.3;
        ctx.moveTo(0, topCurveHeight);
        ctx.bezierCurveTo(0, 0, -size / 2, 0, -size / 2, topCurveHeight);
        ctx.bezierCurveTo(-size / 2, (size + topCurveHeight) / 2, 0, size, 0, size * 1.3);
        ctx.bezierCurveTo(0, size, size / 2, (size + topCurveHeight) / 2, size / 2, topCurveHeight);
        ctx.bezierCurveTo(size / 2, 0, 0, 0, 0, topCurveHeight);
        ctx.closePath();
        ctx.fill();
    }

    let particles = [];
    let isAnimating = false;

    // Surprise 1: Chocolate Shower (God Level)
    function fireChocolateShower() {
        if (!ctx) return;

        // Batch creation: Mix of Chocolate Bars and Colorful Candies (gems)
        for (let i = 0; i < 40; i++) {
            const isBar = Math.random() > 0.5;
            let color, type, size;

            if (isBar) {
                // Chocolate Bars (Dark, Milk, White)
                const browns = ['#3e2723', '#5d4037', '#795548', '#8d6e63', '#a1887f', '#d7ccc8'];
                color = browns[Math.floor(Math.random() * browns.length)];
                type = 'bar';
                size = Math.random() * 20 + 15; // Bigger bars
            } else {
                // Colorful Candies (Gems/M&Ms)
                const h = Math.random() * 360;
                color = `hsl(${h}, 100%, 50%)`; // Bright saturated colors
                type = 'candy';
                size = Math.random() * 10 + 8; // Small candies
            }

            particles.push({
                x: window.innerWidth / 2 + (Math.random() - 0.5) * 20, // Center burst
                y: window.innerHeight / 2, // From Cake Position (approx center)
                vx: (Math.random() - 0.5) * 30, // Explosion outward
                vy: (Math.random() - 0.5) * 30,
                color: color,
                size: size,
                life: 3.0, // Last longer
                type: type,
                img: ParticleCache.get(type, color, size)
            });
        }

        if (!isAnimating) {
            isAnimating = true;
            animateParticles();
        }
    }

    // Surprise 4: Pink/Red Theme (Optimized)
    function fireHearts() {
        if (!ctx) return;
        // Batch creation
        for (let i = 0; i < 40; i++) {
            const h = Math.random() * 60 + 330; // 330-360 (Red/Pink)
            const color = `hsl(${h}, 100%, 60%)`;
            const size = Math.random() * 20 + 10;

            particles.push({
                x: window.innerWidth / 2 + (Math.random() - 0.5) * 50, // Tighter source
                y: window.innerHeight - 20,
                vx: (Math.random() - 0.5) * 20,
                vy: -Math.random() * 20 - 10, // Faster pop
                color: color,
                size: size,
                life: 2.0,
                type: 'heart',
                img: ParticleCache.get('heart', color, size) // Cache immediately
            });
        }
        if (!isAnimating) {
            isAnimating = true;
            animateParticles();
        }
    }

    // Surprise 3: God Level (Full Spectrum + Sparkles)
    window.fireGodLevelHearts = function () {
        if (!ctx) return;

        // Massive burst
        for (let i = 0; i < 60; i++) {
            const h = Math.random() * 360; // Rainbow
            const color = `hsl(${h}, 100%, 60%)`;
            const size = Math.random() * 25 + 15; // Bigger

            particles.push({
                x: window.innerWidth / 2, // Center explosion
                y: window.innerHeight - 20,
                vx: (Math.random() - 0.5) * 30, // Wider spread
                vy: -Math.random() * 25 - 5,
                color: color,
                size: size,
                life: 2.5,
                type: 'heart',
                img: ParticleCache.get('heart', color, size)
            });

            // Add sparkles
            if (i % 3 === 0) {
                particles.push({
                    x: window.innerWidth / 2,
                    y: window.innerHeight - 20,
                    vx: (Math.random() - 0.5) * 40,
                    vy: -Math.random() * 30,
                    color: '#fff',
                    size: Math.random() * 5 + 2,
                    life: 1.5,
                    type: 'sparkle',
                    img: ParticleCache.get('sparkle', '#fff', Math.random() * 5 + 2)
                });
            }
        }
        if (!isAnimating) {
            isAnimating = true;
            animateParticles();
        }
    };

    function animateParticles() {
        if (!ctx) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        let alive = false;
        // Loop backwards for safe removal
        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.life -= 0.015; // Slightly faster fade

            if (p.life > 0) {
                alive = true;
                p.x += p.vx;
                p.y += p.vy;
                p.vy += 0.4; // Gravity

                // Opacity handling
                ctx.globalAlpha = p.life > 1 ? 1 : p.life;

                // PRE-RENDERED DRAWING (FAST)
                if (p.img) {
                    ctx.drawImage(p.img, p.x - p.img.width / 2, p.y - p.img.height / 2);
                }

            } else {
                particles.splice(i, 1);
            }
        }

        if (alive) {
            requestAnimationFrame(animateParticles);
        } else {
            isAnimating = false;
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    }
});
