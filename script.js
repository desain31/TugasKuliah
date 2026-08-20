document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const taskForm = document.getElementById('task-form');
    const taskInput = document.getElementById('task-input');
    const taskDesc = document.getElementById('task-desc');
    const taskMembers = document.getElementById('task-members');
    const taskPriority = document.getElementById('task-priority');
    const taskTag = document.getElementById('task-tag');
    const taskStartDate = document.getElementById('task-start-date');
    const taskDueDate = document.getElementById('task-due-date');

    const searchInput = document.getElementById('search-input');
    const taskList = document.getElementById('task-list');
    const filterBtns = document.querySelectorAll('.tab-btn');
    const monthFilter = document.getElementById('month-filter');
    const weekFilter = document.getElementById('week-filter');
    const themeToggleBtn = document.getElementById('theme-toggle-btn');
    const notifyBtn = document.getElementById('notify-btn');
    const downloadPdfBtn = document.getElementById('download-pdf-btn');
    const colorDots = document.querySelectorAll('.color-dot');

    // Live Clock Elements
    const liveDateEl = document.getElementById('live-date');
    const liveTimeEl = document.getElementById('live-time');

    // Stats
    const statTotal = document.getElementById('stat-total');
    const statPending = document.getElementById('stat-pending');
    const statCompleted = document.getElementById('stat-completed');
    const statProgress = document.getElementById('stat-progress');

    // Edit Modal Elements
    const editModal = document.getElementById('edit-modal');
    const editForm = document.getElementById('edit-form');
    const editId = document.getElementById('edit-id');
    const editTitle = document.getElementById('edit-title');
    const editDesc = document.getElementById('edit-desc');
    const editMembers = document.getElementById('edit-members');
    const editPriority = document.getElementById('edit-priority');
    const editTag = document.getElementById('edit-tag');
    const editStartDate = document.getElementById('edit-start-date');
    const editDueDate = document.getElementById('edit-due-date');
    const cancelEditBtn = document.getElementById('cancel-edit-btn');

    // AI Modal Elements
    const aiModal = document.getElementById('ai-modal');
    const aiContent = document.getElementById('ai-content');
    const closeAiModal = document.getElementById('close-ai-modal');

    // Delete Modal Elements
    const deleteModal = document.getElementById('delete-modal');
    const cancelDeleteBtn = document.getElementById('cancel-delete-btn');
    const confirmDeleteBtn = document.getElementById('confirm-delete-btn');

    // App State
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let currentFilter = 'all';
    let searchQuery = '';
    let selectedMonth = 'all';
    let selectedWeek = 'all';
    let taskToDeleteId = null;

    // Live Clock Real-time
    function updateClock() {
        const now = new Date();
        const dateOptions = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
        liveDateEl.innerHTML = `<i class="fa-regular fa-calendar"></i> ${now.toLocaleDateString('id-ID', dateOptions)}`;
        liveTimeEl.innerHTML = `<i class="fa-regular fa-clock"></i> ${now.toLocaleTimeString('id-ID')} WIB`;
    }
    setInterval(updateClock, 1000);
    updateClock();

    // Theme Color Accent
    const savedColor = localStorage.getItem('theme-color') || 'blue';
    setThemeColor(savedColor);

    colorDots.forEach(dot => {
        dot.addEventListener('click', () => {
            const color = dot.getAttribute('data-color');
            setThemeColor(color);
        });
    });

    function setThemeColor(color) {
        document.body.setAttribute('data-theme-color', color);
        localStorage.setItem('theme-color', color);
        colorDots.forEach(d => {
            if (d.getAttribute('data-color') === color) {
                d.classList.add('active');
            } else {
                d.classList.remove('active');
            }
        });
    }

    // Dark Mode Init
    const savedTheme = localStorage.getItem('theme') || 'light';
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        themeToggleBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
    }

    themeToggleBtn.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        const isDark = document.body.classList.contains('dark-mode');
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
        themeToggleBtn.innerHTML = isDark ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
    });

    // Browser Push Notifications
    notifyBtn.addEventListener('click', () => {
        if (!("Notification" in window)) {
            alert("Browser Anda tidak mendukung Notifikasi.");
            return;
        }

        Notification.requestPermission().then(permission => {
            if (permission === "granted") {
                new Notification("Notifikasi Aktif!", {
                    body: "Anda akan mendapatkan pengingat deadline tugas kuliah.",
                    icon: "https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
                });
            } else {
                alert("Izin notifikasi ditolak.");
            }
        });
    });

    function saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
        populateMonthOptions();
    }

    function formatDate(dateStr) {
        if (!dateStr) return '-';
        const options = { day: 'numeric', month: 'short', year: 'numeric' };
        return new Date(dateStr).toLocaleDateString('id-ID', options);
    }

    function getWeekOfMonth(dateStr) {
        const d = new Date(dateStr);
        return Math.ceil(d.getDate() / 7);
    }

    function getMonthKey(dateStr) {
        if (!dateStr) return '';
        const d = new Date(dateStr);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    }

    function populateMonthOptions() {
        const monthsSet = new Set();
        tasks.forEach(task => {
            if (task.dueDate) monthsSet.add(getMonthKey(task.dueDate));
        });

        const currentVal = monthFilter.value;
        monthFilter.innerHTML = '<option value="all">Semua Bulan</option>';

        Array.from(monthsSet).sort().forEach(mKey => {
            const [year, month] = mKey.split('-');
            const dateObj = new Date(year, month - 1);
            const label = dateObj.toLocaleString('id-ID', { month: 'long', year: 'numeric' });
            
            const opt = document.createElement('option');
            opt.value = mKey;
            opt.textContent = label;
            monthFilter.appendChild(opt);
        });

        monthFilter.value = currentVal;
    }

    function isOverdue(dueDateStr, isCompleted) {
        if (!dueDateStr || isCompleted) return false;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return new Date(dueDateStr) < today;
    }

    function updateStats() {
        const total = tasks.length;
        const completed = tasks.filter(t => t.completed).length;
        const pending = total - completed;
        const progress = total === 0 ? 0 : Math.round((completed / total) * 100);

        statTotal.textContent = total;
        statPending.textContent = pending;
        statCompleted.textContent = completed;
        statProgress.textContent = `${progress}%`;
    }

    function escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Render Task List
    function renderTasks() {
        taskList.innerHTML = '';

        const filteredTasks = tasks.filter(task => {
            const matchesFilter = 
                currentFilter === 'all' || 
                (currentFilter === 'pending' && !task.completed) || 
                (currentFilter === 'completed' && task.completed);

            const matchesSearch = 
                task.text.toLowerCase().includes(searchQuery.toLowerCase()) || 
                (task.description && task.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
                (task.members && task.members.toLowerCase().includes(searchQuery.toLowerCase())) ||
                (task.tag && task.tag.toLowerCase().includes(searchQuery.toLowerCase()));

            const matchesMonth = 
                selectedMonth === 'all' || 
                getMonthKey(task.dueDate) === selectedMonth;

            const matchesWeek = 
                selectedWeek === 'all' || 
                getWeekOfMonth(task.dueDate).toString() === selectedWeek;

            return matchesFilter && matchesSearch && matchesMonth && matchesWeek;
        });

        if (filteredTasks.length === 0) {
            taskList.innerHTML = `
                <li style="text-align: center; color: var(--text-secondary); padding: 30px 10px;">
                    <i class="fa-regular fa-clipboard" style="font-size: 2rem; margin-bottom: 8px; display: block;"></i>
                    Tidak ada tugas yang ditemukan.
                </li>`;
            updateStats();
            return;
        }

        filteredTasks.forEach((task) => {
            const li = document.createElement('li');
            li.className = `task-item ${task.completed ? 'completed' : ''}`;
            const overdue = isOverdue(task.dueDate, task.completed);

            li.innerHTML = `
                <div class="task-left">
                    <input type="checkbox" class="checkbox-btn" ${task.completed ? 'checked' : ''}>
                    <div class="task-details">
                        <div class="task-header-line">
                            <span class="task-title">${escapeHtml(task.text)}</span>
                            <span class="priority-badge priority-${task.priority || 'Sedang'}">${task.priority || 'Sedang'}</span>
                            ${task.tag ? `<span class="tag-badge">${escapeHtml(task.tag.startsWith('#') ? task.tag : '#' + task.tag)}</span>` : ''}
                        </div>
                        ${task.description ? `<span class="task-desc-text">${escapeHtml(task.description)}</span>` : ''}
                        ${task.members ? `<div class="task-members-text"><i class="fa-solid fa-users"></i> Anggota: ${escapeHtml(task.members)}</div>` : ''}
                        <div class="task-dates-container">
                            <span class="task-date-badge">
                                <i class="fa-regular fa-calendar-plus"></i> Mulai: ${formatDate(task.startDate)}
                            </span>
                            <span class="task-date-badge ${overdue ? 'overdue' : ''}">
                                <i class="fa-regular fa-calendar-check"></i> Batas: ${formatDate(task.dueDate)} ${overdue ? '(Terlewat)' : ''}
                            </span>
                        </div>
                    </div>
                </div>
                <div class="task-actions">
                    <button class="action-btn ai-btn"><i class="fa-solid fa-wand-magic-sparkles"></i> AI</button>
                    <button class="action-btn edit-btn"><i class="fa-solid fa-pen"></i></button>
                    <button class="action-btn delete-btn"><i class="fa-solid fa-trash"></i></button>
                </div>
            `;

            li.querySelector('.checkbox-btn').addEventListener('change', () => toggleTask(task.id));
            li.querySelector('.ai-btn').addEventListener('click', () => showAiAssistant(task));
            li.querySelector('.edit-btn').addEventListener('click', () => openEditModal(task));
            li.querySelector('.delete-btn').addEventListener('click', () => promptDelete(task.id));

            taskList.appendChild(li);
        });

        updateStats();
    }

    // Add Task
    taskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = taskInput.value.trim();
        const desc = taskDesc.value.trim();
        const members = taskMembers.value.trim();
        const priority = taskPriority.value;
        const tag = taskTag.value.trim();
        const startDate = taskStartDate.value;
        const dueDate = taskDueDate.value;

        if (text && startDate && dueDate) {
            tasks.push({
                id: Date.now(),
                text: text,
                description: desc,
                members: members,
                priority: priority,
                tag: tag,
                startDate: startDate,
                dueDate: dueDate,
                completed: false
            });
            saveTasks();
            renderTasks();

            taskForm.reset();
        }
    });

    function toggleTask(id) {
        tasks = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
        saveTasks();
        renderTasks();
    }

    // Edit Operations
    function openEditModal(task) {
        editId.value = task.id;
        editTitle.value = task.text;
        editDesc.value = task.description || '';
        editMembers.value = task.members || '';
        editPriority.value = task.priority || 'Sedang';
        editTag.value = task.tag || '';
        editStartDate.value = task.startDate || '';
        editDueDate.value = task.dueDate;
        editModal.classList.add('show');
    }

    cancelEditBtn.addEventListener('click', () => editModal.classList.remove('show'));

    editForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const id = parseInt(editId.value);
        tasks = tasks.map(t => t.id === id ? {
            ...t,
            text: editTitle.value.trim(),
            description: editDesc.value.trim(),
            members: editMembers.value.trim(),
            priority: editPriority.value,
            tag: editTag.value.trim(),
            startDate: editStartDate.value,
            dueDate: editDueDate.value
        } : t);
        saveTasks();
        renderTasks();
        editModal.classList.remove('show');
    });

    // AI Assistant
    function showAiAssistant(task) {
        aiContent.innerHTML = `
            <p style="margin-bottom: 12px;"><strong>Rekomendasi Pengerjaan Tugas:</strong> "${escapeHtml(task.text)}"</p>
            <div class="ai-step">🚨 <strong>Tingkat Prioritas:</strong> ${task.priority || 'Sedang'}</div>
            ${task.members ? `<div class="ai-step">👥 <strong>Pembagian Peran:</strong> ${escapeHtml(task.members)}</div>` : ''}
            <div class="ai-step">📅 <strong>Jadwal:</strong> Minggu ke-${getWeekOfMonth(task.dueDate)} bulan ${new Date(task.dueDate).toLocaleString('id-ID', { month: 'long' })}.</div>
            <div class="ai-step">⏱️ <strong>Estimasi Beban:</strong> 2 - 3 Jam per sesi.</div>
            <div class="ai-step">📌 <strong>Langkah 1:</strong> Koordinasikan pembagian tugas jika dikerjakan berkelompok.</div>
            <div class="ai-step">📌 <strong>Langkah 2:</strong> Cicil draf pengerjaan mulai tanggal ${formatDate(task.startDate)}.</div>
            <div style="margin-top: 14px; font-style: italic; color: var(--text-secondary);">
                💡 <strong>Tips AI:</strong> Selesaikan tugas ini sebelum ${formatDate(task.dueDate)}!
            </div>
        `;
        aiModal.classList.add('show');
    }

    closeAiModal.addEventListener('click', () => aiModal.classList.remove('show'));

    // Delete Operations
    function promptDelete(id) {
        taskToDeleteId = id;
        deleteModal.classList.add('show');
    }

    cancelDeleteBtn.addEventListener('click', () => {
        deleteModal.classList.remove('show');
        taskToDeleteId = null;
    });

    confirmDeleteBtn.addEventListener('click', () => {
        if (taskToDeleteId) {
            tasks = tasks.filter(t => t.id !== taskToDeleteId);
            saveTasks();
            renderTasks();
            deleteModal.classList.remove('show');
            taskToDeleteId = null;
        }
    });

    monthFilter.addEventListener('change', (e) => { selectedMonth = e.target.value; renderTasks(); });
    weekFilter.addEventListener('change', (e) => { selectedWeek = e.target.value; renderTasks(); });
    searchInput.addEventListener('input', (e) => { searchQuery = e.target.value; renderTasks(); });

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.getAttribute('data-filter');
            renderTasks();
        });
    });

    // PDF Export
    downloadPdfBtn.addEventListener('click', () => {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();

        doc.setFontSize(18);
        doc.text('Daftar Tugas Kuliah', 14, 20);

        doc.setFontSize(10);
        doc.text(`Dicetak pada: ${new Date().toLocaleDateString('id-ID')}`, 14, 28);

        const tableData = tasks.map((task, index) => [
            index + 1,
            task.text,
            task.members || '-',
            task.priority || 'Sedang',
            task.tag || '-',
            formatDate(task.startDate),
            formatDate(task.dueDate),
            task.completed ? 'Selesai' : 'Belum Selesai'
        ]);

        doc.autoTable({
            startY: 34,
            head: [['No', 'Nama Tugas', 'Anggota/Peran', 'Prioritas', 'Tag', 'Tgl Mulai', 'Tgl Batas', 'Status']],
            body: tableData,
            theme: 'striped',
            headStyles: { fillColor: [37, 99, 235] }
        });

        doc.save('Daftar_Tugas_Kuliah.pdf');
    });

    populateMonthOptions();
    renderTasks();
});