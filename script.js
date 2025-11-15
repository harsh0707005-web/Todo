function addTodo() {
    const todoInput = document.getElementById('todoInput');
    const taskTime = document.getElementById('taskTime');
    const todoText = todoInput.value.trim();
    const taskTimeValue = taskTime.value;

    if (todoText !== '') {
        const todoList = document.getElementById('todoList');
        
        const li = document.createElement('li');
        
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
        deleteBtn.textContent = '✕';
        deleteBtn.className = 'delete-btn';
        deleteBtn.onclick = function(e) {
            e.stopPropagation();
            li.remove();
            saveTodos();
        };
        
        li.onclick = function() {
            li.classList.toggle('completed');
            saveTodos();
        };
        
        todoContent.prepend(todoSpan);
        li.appendChild(todoContent);
        li.appendChild(deleteBtn);
        todoList.appendChild(li);
        
        todoInput.value = '';
        taskTime.value = '';
        saveTodos();
    }
}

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
    
    // Reset classes
    timeElement.classList.remove('due-soon', 'overdue');
    
    // Calculate time difference in minutes
    const diffMinutes = (taskTime - now) / (1000 * 60);
    
    if (diffMinutes < 0) {
        timeElement.classList.add('overdue');
    } else if (diffMinutes <= 60) { // Due in the next hour
        timeElement.classList.add('due-soon');
    }
}

function saveTodos() {
    const todos = [];
    document.querySelectorAll('#todoList li').forEach(todo => {
        const timeElement = todo.querySelector('.task-time');
        todos.push({
            text: todo.querySelector('span').textContent,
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
        todos.forEach(todo => {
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
        });
    }
}

// Update task times every minute
setInterval(() => {
    document.querySelectorAll('.task-time').forEach(timeElement => {
        const timeString = timeElement.getAttribute('data-time');
        if (timeString) {
            updateTaskTimeStatus(timeElement, timeString);
        }
    });
}, 60000); // Check every minute


document.getElementById('todoInput').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        addTodo();
    }
});


// Function to update the time display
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
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    document.getElementById('timeDisplay').textContent = `${dateString} • ${timeString}`;
}

// Update time immediately and then every second
updateTime();
setInterval(updateTime, 1000);

// Load todos when the page loads
document.addEventListener('DOMContentLoaded', () => {
    updateTime();
    loadTodos();
});
