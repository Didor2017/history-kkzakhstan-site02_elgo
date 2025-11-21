// script.js: профиль-модал, задания (localStorage), кнопки топбара

// -------------------- Utils --------------------
function qs(id){ return document.getElementById(id); }

// -------------------- Elements --------------------
const profileBtn = qs('profileBtn');
const taskBtn = qs('taskBtn');
const contactBtn = qs('contactBtn');
const profileModal = qs('profileModal');
const modalCloseBtn = qs('modalCloseBtn');
const modalCloseBtn2 = qs('modalCloseBtn2');
const modalTrialBtn = qs('modalTrialBtn');
const trialSection = qs('trial');

const tasksListEl = qs('tasksList');
const newTaskInput = qs('newTaskInput');
const addTaskBtn = qs('addTaskBtn');

const modalProgressFill = qs('modalProgressFill');
const modalProgressPercent = qs('modalProgressPercent');

// -------------------- Basic handlers --------------------
if(contactBtn && qs('contact')){
    contactBtn.addEventListener('click', () => {
        qs('contact').scrollIntoView({ behavior:'smooth' });
    });
}

// Profile modal open
if(profileBtn && profileModal){
    profileBtn.addEventListener('click', () => {
        profileModal.style.display = 'flex';
        profileModal.setAttribute('aria-hidden','false');
        renderTasks(); // когда открывается, отрисуем
    });
}

// Close modal
if(modalCloseBtn){
    modalCloseBtn.addEventListener('click', closeProfileModal);
}
if(modalCloseBtn2){
    modalCloseBtn2.addEventListener('click', closeProfileModal);
}
if(profileModal){
    profileModal.addEventListener('click', (e) => {
        if(e.target === profileModal) closeProfileModal();
    });
}
function closeProfileModal(){
    profileModal.style.display = 'none';
    profileModal.setAttribute('aria-hidden','true');
}

// Trial button inside modal
if(modalTrialBtn){
    modalTrialBtn.addEventListener('click', () => {
        closeProfileModal();
        if(trialSection) trialSection.scrollIntoView({ behavior:'smooth' });
    });
}

// Topbar task button — прокрутка к модальному виду заданий (открыть модал)
if(taskBtn){
    taskBtn.addEventListener('click', () => {
        // открыть профиль-модал и переключиться на задачи
        profileModal.style.display = 'flex';
        profileModal.setAttribute('aria-hidden','false');
        renderTasks();
    });
}

// -------------------- Tasks system (localStorage) --------------------
const STORAGE_KEY = 'qaz_tasks_v1';

// предварительный набор задач (если в localStorage пусто)
const defaultTasks = [
    { id: genId(), text: 'Прочитать лекцию: Қазақ хандығы — негізгі оқиға', done:false },
    { id: genId(), text: 'Просмотреть видео: "Ерте қазақ мемлекеті"', done:true },
    { id: genId(), text: 'Решить тест: XIX – XX ғасырдағы оқиғалар', done:false }
];

function genId(){ return 't'+Math.random().toString(36).slice(2,9); }

function loadTasks(){
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : defaultTasks.slice();
    } catch(e){
        return defaultTasks.slice();
    }
}

function saveTasks(tasks){
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function renderTasks(){
    const tasks = loadTasks();
    tasksListEl.innerHTML = '';
    tasks.forEach(task => {
        const li = document.createElement('li');
        li.dataset.id = task.id;
        if(task.done) li.classList.add('completed');

        const chk = document.createElement('input');
        chk.type = 'checkbox';
        chk.checked = !!task.done;
        chk.addEventListener('change', () => {
            task.done = chk.checked;
            saveTasks(tasks);
            renderTasks();
            updateProgressUI();
        });

        const span = document.createElement('div');
        span.className = 'task-text';
        span.textContent = task.text;

        const actions = document.createElement('div');
        actions.className = 'task-actions';
        const delBtn = document.createElement('button');
        delBtn.textContent = 'Удалить';
        delBtn.className = 'btn outline';
        delBtn.addEventListener('click', () => {
            const filtered = tasks.filter(t=>t.id !== task.id);
            saveTasks(filtered);
            renderTasks();
            updateProgressUI();
        });

        actions.appendChild(delBtn);
        li.appendChild(chk);
        li.appendChild(span);
        li.appendChild(actions);

        tasksListEl.appendChild(li);
    });
    updateProgressUI();
}

// add new task
if(addTaskBtn && newTaskInput){
    addTaskBtn.addEventListener('click', () => {
        const text = newTaskInput.value.trim();
        if(!text) return;
        const tasks = loadTasks();
        tasks.unshift({ id: genId(), text, done:false });
        saveTasks(tasks);
        newTaskInput.value = '';
        renderTasks();
    });

    newTaskInput.addEventListener('keydown', (e) => {
        if(e.key === 'Enter') addTaskBtn.click();
    });
}

// progress calculation
function updateProgressUI(){
    const tasks = loadTasks();
    const total = tasks.length || 1;
    const done = tasks.filter(t => t.done).length;
    const pct = Math.round((done/total)*100);
    modalProgressPercent.textContent = pct + '%';
    modalProgressFill.style.width = pct + '%';
    // обновим мини-статы (если нужны — можно расширять)
    qs('statTests').textContent = tasks.filter(t=>t.done).length;
    qs('modalProgressFill').style.width = pct + '%';
}

// initial render if modal is invisible
document.addEventListener('DOMContentLoaded', () => {
    // если нет задач в хранилище — создадим дефолтные
    if(!localStorage.getItem(STORAGE_KEY)){
        saveTasks(defaultTasks);
    }
    updateProgressUI();
});

