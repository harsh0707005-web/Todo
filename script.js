// ========================================
// FLOW — Todo Experience Engine
// ========================================

// ===== PARTICLE SYSTEM =====
const canvas = document.getElementById('particleCanvas');
const ctx = canvas.getContext('2d');
let particles = [];
let mouse = { x: null, y: null };

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

document.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
});

class Particle {
    constructor() {
        this.reset();
    }

    reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 2 + 0.5;
        this.speedX = (Math.random() - 0.5) * 0.3;
        this.speedY = (Math.random() - 0.5) * 0.3;
        this.opacity = Math.random() * 0.5 + 0.1;
        this.hue = Math.random() * 60 + 240; // purples and blues
    }

    update() {
        this.x += this.speedX;
        this.y += this.speedY;

        // Mouse interaction
        if (mouse.x !== null) {
            const dx = mouse.x - this.x;
            const dy = mouse.y - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 120) {
                const force = (120 - dist) / 120;
                this.x -= dx * force * 0.01;
                this.y -= dy * force * 0.01;
                this.opacity = Math.min(this.opacity + 0.02, 0.8);
            }
        }

        // Wrap around
        if (this.x < 0) this.x = canvas.width;
        if (this.x > canvas.width) this.x = 0;
        if (this.y < 0) this.y = canvas.height;
        if (this.y > canvas.height) this.y = 0;
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${this.hue}, 80%, 70%, ${this.opacity})`;
        ctx.fill();
    }
}

// Create particles
for (let i = 0; i < 80; i++) {
    particles.push(new Particle());
}

function connectParticles() {
    for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 100) {
                const opacity = (1 - dist / 100) * 0.08;
                ctx.beginPath();
                ctx.strokeStyle = `rgba(124, 92, 252, ${opacity})`;
                ctx.lineWidth = 0.5;
                ctx.moveTo(particles[i].x, particles[i].y);
                ctx.lineTo(particles[j].x, particles[j].y);
                ctx.stroke();
            }
        }
    }
}

function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
        p.update();
        p.draw();
    });
    connectParticles();
    requestAnimationFrame(animateParticles);
}
animateParticles();

// ===== CURRENT FILTER =====
let currentFilter = 'all';

// ===== TODO FUNCTIONS =====

function addTodo() {
    const todoInput = document.getElementById('todoInput');
    const taskTime = document.getElementById('taskTime');
    const todoText = todoInput.value.trim();
    const taskTimeValue = taskTime.value;

    if (todoText !== '') {
        const todoList = document.getElementById('todoList');

        const li = document.createElement('li');

        // Custom checkbox
        const checkbox = document.createElement('div');
        checkbox.className = 'custom-checkbox';
        checkbox.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`;

        const todoContent = document.createElement('div');
        todoContent.className = 'todo-content';

        const todoSpan = document.createElement('span');
        todoSpan.textContent = todoText;

        // Add time display if time is provided
        if (taskTimeValue) {
            const timeSpan = document.createElement('span');
            timeSpan.className = 'task-time';
            timeSpan.textContent = formatTimeForDisplay(taskTimeValue);
            timeSpan.setAttribute('data-time', taskTimeValue);
            updateTaskTimeStatus(timeSpan, taskTimeValue);
            todoContent.appendChild(timeSpan);
        }

        const deleteBtn = document.createElement('button');
        deleteBtn.innerHTML = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`;
        deleteBtn.className = 'delete-btn';
        deleteBtn.onclick = function (e) {
            e.stopPropagation();
            li.classList.add('removing');
            li.addEventListener('animationend', () => {
                li.remove();
                saveTodos();
                updateStats();
                updateEmptyState();
            });
        };

        li.onclick = function () {
            li.classList.toggle('completed');

            // Celebration burst on complete
            if (li.classList.contains('completed')) {
                createCompletionBurst(li);
            }

            saveTodos();
            updateStats();
            applyFilter();
        };

        todoContent.prepend(todoSpan);
        li.appendChild(checkbox);
        li.appendChild(todoContent);
        li.appendChild(deleteBtn);
        todoList.appendChild(li);

        // Staggered animation for new items
        li.style.animationDelay = '0s';

        todoInput.value = '';
        taskTime.value = '';
        saveTodos();
        updateStats();
        updateEmptyState();
        applyFilter();

        // Animate the add button
        const addBtn = document.getElementById('addBtn');
        addBtn.style.transform = 'scale(0.85)';
        setTimeout(() => { addBtn.style.transform = ''; }, 150);
    } else {
        // Shake animation on empty input
        const wrapper = document.querySelector('.input-wrapper');
        wrapper.style.animation = 'shake 0.4s ease';
        wrapper.addEventListener('animationend', () => {
            wrapper.style.animation = '';
        }, { once: true });
    }
}

// Shake animation (injected via JS)
const shakeStyle = document.createElement('style');
shakeStyle.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        20% { transform: translateX(-8px); }
        40% { transform: translateX(8px); }
        60% { transform: translateX(-4px); }
        80% { transform: translateX(4px); }
    }
    @keyframes completionBurst {
        0% { transform: scale(0); opacity: 1; }
        100% { transform: scale(1); opacity: 0; }
    }
`;
document.head.appendChild(shakeStyle);

// ===== COMPLETION BURST EFFECT =====
function createCompletionBurst(element) {
    const rect = element.getBoundingClientRect();
    const colors = ['#7c5cfc', '#00d4aa', '#ff6b9d', '#ffa502', '#2ed573'];

    for (let i = 0; i < 12; i++) {
        const particle = document.createElement('div');
        const color = colors[Math.floor(Math.random() * colors.length)];
        const angle = (Math.PI * 2 * i) / 12;
        const velocity = 40 + Math.random() * 30;
        const size = 4 + Math.random() * 4;

        particle.style.cssText = `
            position: fixed;
            left: ${rect.left + 20}px;
            top: ${rect.top + rect.height / 2}px;
            width: ${size}px;
            height: ${size}px;
            background: ${color};
            border-radius: 50%;
            pointer-events: none;
            z-index: 9999;
            transition: all 0.6s cubic-bezier(0.16, 1, 0.3, 1);
        `;
        document.body.appendChild(particle);

        requestAnimationFrame(() => {
            particle.style.transform = `translate(${Math.cos(angle) * velocity}px, ${Math.sin(angle) * velocity}px)`;
            particle.style.opacity = '0';
        });

        setTimeout(() => particle.remove(), 700);
    }
}

// ===== FILTER SYSTEM =====
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        applyFilter();
    });
});

function applyFilter() {
    const items = document.querySelectorAll('#todoList li');
    items.forEach(li => {
        const isCompleted = li.classList.contains('completed');
        if (currentFilter === 'all') {
            li.style.display = '';
        } else if (currentFilter === 'active') {
            li.style.display = isCompleted ? 'none' : '';
        } else if (currentFilter === 'completed') {
            li.style.display = isCompleted ? '' : 'none';
        }
    });
}

// ===== TIME DISPLAY =====
function formatTimeForDisplay(timeString) {
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
}

function updateTaskTimeStatus(timeElement, timeString) {
    const now = new Date();
    const [hours, minutes] = timeString.split(':');
    const taskTime = new Date();
    taskTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);

    timeElement.classList.remove('due-soon', 'overdue');

    const diffMinutes = (taskTime - now) / (1000 * 60);

    if (diffMinutes < 0) {
        timeElement.classList.add('overdue');
    } else if (diffMinutes <= 60) {
        timeElement.classList.add('due-soon');
    }
}

// ===== STATS =====
function updateStats() {
    const total = document.querySelectorAll('#todoList li').length;
    const completed = document.querySelectorAll('#todoList li.completed').length;
    const pending = total - completed;
    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

    animateNumber('totalTasks', total);
    animateNumber('completedTasks', completed);
    animateNumber('pendingTasks', pending);

    document.getElementById('progressPercent').textContent = `${percent}%`;
    document.getElementById('progressRing').setAttribute('stroke-dasharray', `${percent}, 100`);
}

function animateNumber(elementId, target) {
    const el = document.getElementById(elementId);
    const current = parseInt(el.textContent) || 0;
    if (current === target) return;

    const duration = 400;
    const start = performance.now();

    function step(timestamp) {
        const progress = Math.min((timestamp - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
        el.textContent = Math.round(current + (target - current) * eased);
        if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
}

// ===== EMPTY STATE =====
function updateEmptyState() {
    const todoList = document.getElementById('todoList');
    const emptyState = document.getElementById('emptyState');
    if (todoList.children.length === 0) {
        emptyState.classList.remove('hidden');
    } else {
        emptyState.classList.add('hidden');
    }
}

// ===== SAVE / LOAD =====
function saveTodos() {
    const todos = [];
    document.querySelectorAll('#todoList li').forEach(todo => {
        const timeElement = todo.querySelector('.task-time');
        todos.push({
            text: todo.querySelector('.todo-content span:first-child').textContent,
            time: timeElement ? timeElement.getAttribute('data-time') : null,
            completed: todo.classList.contains('completed')
        });
    });
    localStorage.setItem('todos', JSON.stringify(todos));
}

function loadTodos() {
    const savedTodos = localStorage.getItem('todos');
    if (savedTodos) {
        const todos = JSON.parse(savedTodos);
        todos.forEach((todo, index) => {
            const todoInput = document.getElementById('todoInput');
            const taskTime = document.getElementById('taskTime');
            todoInput.value = todo.text;
            if (todo.time) {
                taskTime.value = todo.time;
            }
            addTodo();

            const todoList = document.getElementById('todoList');
            const lastTodo = todoList.lastChild;
            if (todo.completed) {
                lastTodo.classList.add('completed');
            }

            // Stagger load animations
            lastTodo.style.animationDelay = `${index * 0.06}s`;
        });
    }
    updateStats();
    updateEmptyState();
}

// ===== TIME UPDATER =====
setInterval(() => {
    document.querySelectorAll('.task-time').forEach(timeElement => {
        const timeString = timeElement.getAttribute('data-time');
        if (timeString) {
            updateTaskTimeStatus(timeElement, timeString);
        }
    });
}, 60000);

// ===== ENTER KEY =====
document.getElementById('todoInput').addEventListener('keypress', function (e) {
    if (e.key === 'Enter') {
        addTodo();
    }
});

// ===== CLOCK =====
function updateTime() {
    const now = new Date();
    const timeString = now.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
    });
    const dateString = now.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric'
    });

    const dateEl = document.getElementById('dateDisplay');
    const clockEl = document.getElementById('clockDisplay');
    if (dateEl) dateEl.textContent = dateString;
    if (clockEl) clockEl.textContent = timeString;
}

updateTime();
setInterval(updateTime, 1000);

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
    updateTime();
    loadTodos();
});
