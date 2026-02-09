// Premium To-Do List Application
class TodoApp {
    constructor() {
        this.tasks = this.loadTasks() || [];
        this.currentFilter = 'all';
        this.searchQuery = '';
        this.init();
    }

    init() {
        this.cacheDOM();
        this.bindEvents();
        this.render();
        this.updateStats();
    }

    cacheDOM() {
        this.dom = {
            form: document.getElementById('todoForm'),
            input: document.getElementById('todoInput'),
            prioritySelect: document.getElementById('prioritySelect'),
            categorySelect: document.getElementById('categorySelect'),
            dueDate: document.getElementById('dueDate'),
            todoList: document.getElementById('todoList'),
            emptyState: document.getElementById('emptyState'),
            clearCompleted: document.getElementById('clearCompleted'),
            filterBtns: document.querySelectorAll('.filter-btn'),
            searchInput: document.getElementById('searchInput'),
            totalTasks: document.getElementById('totalTasks'),
            activeTasks: document.getElementById('activeTasks'),
            completedTasks: document.getElementById('completedTasks'),
            productivity: document.getElementById('productivity'),
            taskModal: document.getElementById('taskModal'),
            modalContent: document.getElementById('modalContent'),
            toast: document.getElementById('toast'),
            toastMessage: document.getElementById('toastMessage')
        };
    }

    bindEvents() {
        // Form submission
        this.dom.form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTask();
        });

        // Filter buttons
        this.dom.filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.setFilter(btn.dataset.filter);
            });
        });

        // Search
        this.dom.searchInput.addEventListener('input', (e) => {
            this.searchQuery = e.target.value.toLowerCase();
            this.render();
        });

        // Initialize icons
        this.updateIcons();
    }

    updateIcons() {
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
    }

    loadTasks() {
        const tasks = localStorage.getItem('premium-todo-tasks');
        return tasks ? JSON.parse(tasks) : null;
    }

    saveTasks() {
        localStorage.setItem('premium-todo-tasks', JSON.stringify(this.tasks));
    }

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    addTask() {
        const text = this.dom.input.value.trim();
        if (!text) return;

        const task = {
            id: this.generateId(),
            text: text,
            priority: this.dom.prioritySelect.value,
            category: this.dom.categorySelect.value,
            dueDate: this.dom.dueDate.value,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.tasks.unshift(task);
        this.saveTasks();
        this.render();
        this.updateStats();
        this.dom.input.value = '';
        this.dom.dueDate.value = '';

        this.showToast('Task added successfully!', 'success');
    }

    toggleTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            task.completedAt = task.completed ? new Date().toISOString() : null;
            this.saveTasks();
            this.render();
            this.updateStats();

            if (task.completed) {
                this.showToast('Task completed! 🎉', 'success');
            }
        }
    }

    deleteTask(id) {
        const task = this.tasks.find(t => t.id === id);
        this.tasks = this.tasks.filter(t => t.id !== id);
        this.saveTasks();
        this.render();
        this.updateStats();
        this.showToast('Task deleted', 'error');
    }

    editTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (!task) return;

        const newText = prompt('Edit your task:', task.text);
        if (newText !== null && newText.trim()) {
            task.text = newText.trim();
            this.saveTasks();
            this.render();
            this.showToast('Task updated', 'success');
        }
    }

    setFilter(filter) {
        this.currentFilter = filter;
        this.dom.filterBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });
        this.render();
    }

    filterTasks() {
        let filtered = [...this.tasks];

        // Apply status filter
        if (this.currentFilter === 'active') {
            filtered = filtered.filter(t => !t.completed);
        } else if (this.currentFilter === 'completed') {
            filtered = filtered.filter(t => t.completed);
        }

        // Apply search filter
        if (this.searchQuery) {
            filtered = filtered.filter(t =>
                t.text.toLowerCase().includes(this.searchQuery) ||
                t.category.toLowerCase().includes(this.searchQuery)
            );
        }

        return filtered;
    }

    updateStats() {
        const total = this.tasks.length;
        const active = this.tasks.filter(t => !t.completed).length;
        const completed = this.tasks.filter(t => t.completed).length;
        const productivity = total > 0 ? Math.round((completed / total) * 100) : 0;

        this.animateNumber(this.dom.totalTasks, total);
        this.animateNumber(this.dom.activeTasks, active);
        this.animateNumber(this.dom.completedTasks, completed);
        this.dom.productivity.textContent = `${productivity}%`;

        // Show/hide clear completed button
        this.dom.clearCompleted.classList.toggle('hidden', completed === 0);
    }

    animateNumber(element, target) {
        const current = parseInt(element.textContent) || 0;
        const diff = target - current;
        const duration = 300;
        const steps = 20;
        const stepDuration = duration / steps;
        const increment = diff / steps;

        let step = 0;
        const interval = setInterval(() => {
            step++;
            const value = Math.round(current + (increment * step));
            element.textContent = value;

            if (step >= steps) {
                element.textContent = target;
                clearInterval(interval);
            }
        }, stepDuration);
    }

    showTaskModal(task) {
        const modal = this.dom.taskModal;
        const content = this.dom.modalContent;

        document.getElementById('modalTitle').textContent = task.text;

        const dueDateText = task.dueDate
            ? this.formatDate(task.dueDate)
            : 'No due date';

        const priorityLabels = {
            low: '🟢 Low Priority',
            medium: '🟡 Medium Priority',
            high: '🔴 High Priority'
        };

        const categoryLabels = {
            personal: '👤 Personal',
            work: '💼 Work',
            development: '💻 Development',
            learning: '📚 Learning'
        };

        document.getElementById('modalBody').innerHTML = `
            <div class="space-y-4">
                <div class="flex items-center justify-between p-3 bg-gray-800/50 rounded-xl">
                    <span class="text-gray-400 text-sm">Status</span>
                    <span class="${task.completed ? 'text-emerald-400' : 'text-blue-400'} font-medium">
                        ${task.completed ? '✓ Completed' : '○ Active'}
                    </span>
                </div>
                <div class="flex items-center justify-between p-3 bg-gray-800/50 rounded-xl">
                    <span class="text-gray-400 text-sm">Priority</span>
                    <span class="font-medium">${priorityLabels[task.priority]}</span>
                </div>
                <div class="flex items-center justify-between p-3 bg-gray-800/50 rounded-xl">
                    <span class="text-gray-400 text-sm">Category</span>
                    <span class="font-medium">${categoryLabels[task.category]}</span>
                </div>
                <div class="flex items-center justify-between p-3 bg-gray-800/50 rounded-xl">
                    <span class="text-gray-400 text-sm">Due Date</span>
                    <span class="font-medium ${this.getDueDateClass(task.dueDate)}">${dueDateText}</span>
                </div>
                <div class="flex items-center justify-between p-3 bg-gray-800/50 rounded-xl">
                    <span class="text-gray-400 text-sm">Created</span>
                    <span class="font-medium text-gray-300">${this.formatDateTime(task.createdAt)}</span>
                </div>
                ${task.completedAt ? `
                <div class="flex items-center justify-between p-3 bg-gray-800/50 rounded-xl">
                    <span class="text-gray-400 text-sm">Completed</span>
                    <span class="font-medium text-emerald-400">${this.formatDateTime(task.completedAt)}</span>
                </div>
                ` : ''}
            </div>
        `;

        modal.classList.remove('hidden');
        modal.classList.add('flex');

        setTimeout(() => {
            content.classList.remove('scale-95', 'opacity-0');
        }, 10);

        this.updateIcons();
    }

    getDueDateClass(dateStr) {
        if (!dateStr) return '';
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const due = new Date(dateStr);
        const diff = Math.ceil((due - today) / (1000 * 60 * 60 * 24));

        if (diff < 0) return 'due-overdue';
        if (diff === 0) return 'due-today';
        if (diff <= 2) return 'due-soon';
        return '';
    }

    formatDate(dateStr) {
        const date = new Date(dateStr);
        const options = { month: 'short', day: 'numeric', year: 'numeric' };
        return date.toLocaleDateString('en-US', options);
    }

    formatDateTime(dateStr) {
        const date = new Date(dateStr);
        const options = {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        };
        return date.toLocaleDateString('en-US', options);
    }

    render() {
        const filtered = this.filterTasks();

        if (filtered.length === 0) {
            this.dom.todoList.innerHTML = '';
            this.dom.emptyState.classList.remove('hidden');
            this.dom.clearCompleted.classList.add('hidden');
            return;
        }

        this.dom.emptyState.classList.add('hidden');

        this.dom.todoList.innerHTML = filtered.map(task => this.createTaskElement(task)).join('');

        this.updateIcons();
        this.attachTaskEventListeners();
    }

    createTaskElement(task) {
        const priorityClass = `priority-${task.priority}`;
        const categoryClass = `category-${task.category}`;

        const categoryLabels = {
            personal: 'Personal',
            work: 'Work',
            development: 'Dev',
            learning: 'Learning'
        };

        const dueDateText = task.dueDate ? this.formatDate(task.dueDate) : '';
        const dueDateClass = this.getDueDateClass(task.dueDate);

        return `
            <div class="todo-item ${priorityClass} bg-gray-900/50 border border-gray-800/50 rounded-2xl p-4 hover:border-gray-700/50 transition-all duration-300 group" data-id="${task.id}">
                <div class="flex items-start gap-4">
                    <div class="relative">
                        <input 
                            type="checkbox" 
                            class="custom-checkbox ${task.completed ? 'checked' : ''}"
                            ${task.completed ? 'checked' : ''}
                            onchange="app.toggleTask('${task.id}')"
                        >
                    </div>
                    <div class="flex-1 min-w-0">
                        <div class="flex items-center gap-2 mb-1">
                            <span class="category-badge ${categoryClass}">${categoryLabels[task.category]}</span>
                            ${dueDateText ? `<span class="text-xs text-gray-500 flex items-center gap-1 ${dueDateClass}"><i data-lucide="calendar" class="w-3 h-3"></i>${dueDateText}</span>` : ''}
                        </div>
                        <p class="todo-text text-white font-medium truncate ${task.completed ? 'line-through text-gray-500' : ''}">${this.escapeHtml(task.text)}</p>
                    </div>
                    <div class="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                            onclick="app.showTaskModal(app.tasks.find(t => t.id ===${task.id}'))" 
                            class="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-all"
                            title="View Details"
                        >
                            <i data-lucide="eye" class="w-4 h-4"></i>
                        </button>
                        <button 
                            onclick="app.editTask('${task.id}')" 
                            class="edit-btn p-2 text-gray-400 hover:text-blue-400 rounded-lg transition-all"
                            title="Edit"
                        >
                            <i data-lucide="edit-2" class="w-4 h-4"></i>
                        </button>
                        <button 
                            onclick="app.deleteTask('${task.id}')" 
                            class="delete-btn p-2 text-gray-400 hover:text-red-400 rounded-lg transition-all"
                            title="Delete"
                        >
                            <i data-lucide="trash-2" class="w-4 h-4"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    attachTaskEventListeners() {
        // Add any additional event listeners for dynamic elements
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    showToast(message, type = 'success') {
        const toast = this.dom.toast;
        const toastMessage = this.dom.toastMessage;

        toastMessage.textContent = message;
        toast.querySelector('i').className = `w-5 h-5 ${type === 'success' ? 'text-emerald-400' : 'text-red-400'}`;

        toast.classList.remove('translate-y-20', 'opacity-0');

        setTimeout(() => {
            toast.classList.add('translate-y-20', 'opacity-0');
        }, 3000);
    }
}

// Global functions for onclick handlers
function closeModal() {
    const modal = document.getElementById('taskModal');
    const content = document.getElementById('modalContent');

    content.classList.add('scale-95', 'opacity-0');

    setTimeout(() => {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }, 200);
}

function clearCompleted() {
    if (confirm('Are you sure you want to clear all completed tasks?')) {
        app.tasks = app.tasks.filter(t => !t.completed);
        app.saveTasks();
        app.render();
        app.updateStats();
        app.showToast('Completed tasks cleared', 'success');
    }
}

// Initialize the app
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new TodoApp();

    // Close modal on outside click
    document.getElementById('taskModal').addEventListener('click', (e) => {
        if (e.target === e.currentTarget) {
            closeModal();
        }
    });

    // Close modal on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeModal();
        }
    });
});