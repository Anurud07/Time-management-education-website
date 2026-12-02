// TimeWise: navigation, daily planner, productivity calculator and checklist interactions.
document.addEventListener('DOMContentLoaded', () => {
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav-links');
  if (menuButton && nav) {
    menuButton.addEventListener('click', () => {
      const opened = nav.classList.toggle('open');
      menuButton.setAttribute('aria-expanded', String(opened));
    });
  }

  // Daily planner: form validation, DOM updates, localStorage and task completion.
  const taskForm = document.getElementById('task-form');
  if (taskForm) {
    const taskName = document.getElementById('task-name');
    const taskTime = document.getElementById('task-time');
    const priority = document.getElementById('task-priority');
    const taskList = document.getElementById('task-list');
    const message = document.getElementById('form-message');
    const count = document.getElementById('task-count');
    const bar = document.getElementById('task-progress-bar');
    const label = document.getElementById('task-progress-label');
    let tasks = JSON.parse(localStorage.getItem('timewiseTasks') || '[]');

    function saveTasks() { localStorage.setItem('timewiseTasks', JSON.stringify(tasks)); }
    function renderTasks() {
      taskList.innerHTML = '';
      if (!tasks.length) taskList.innerHTML = '<li class="empty-state">No tasks yet. Add your first task to get started.</li>';
      tasks.forEach((task, index) => {
        const li = document.createElement('li');
        if (task.done) li.classList.add('task-done');
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox'; checkbox.className = 'task-check'; checkbox.checked = task.done;
        checkbox.setAttribute('aria-label', 'Mark task complete');
        checkbox.addEventListener('change', () => { tasks[index].done = checkbox.checked; saveTasks(); renderTasks(); });
        const details = document.createElement('div'); details.className = 'task-details';
        const title = document.createElement('strong'); title.textContent = task.name;
        const sub = document.createElement('small'); sub.textContent = `${task.time} • ${task.priority} priority`;
        details.append(title, sub);
        const badge = document.createElement('span'); badge.className = `priority ${task.priority}`; badge.textContent = task.priority;
        const remove = document.createElement('button'); remove.className = 'delete-task'; remove.type = 'button'; remove.textContent = '×'; remove.setAttribute('aria-label', 'Delete task');
        remove.addEventListener('click', () => { tasks.splice(index, 1); saveTasks(); renderTasks(); });
        li.append(checkbox, details, badge, remove); taskList.appendChild(li);
      });
      const done = tasks.filter(t => t.done).length;
      const percent = tasks.length ? Math.round(done / tasks.length * 100) : 0;
      count.textContent = `${done} of ${tasks.length} tasks completed`;
      bar.style.width = `${percent}%`; label.textContent = `${percent}% complete`;
    }
    taskForm.addEventListener('submit', event => {
      event.preventDefault();
      const name = taskName.value.trim();
      if (!name || !taskTime.value) { message.textContent = 'Please enter a task name and choose a time.'; return; }
      tasks.push({ name, time: taskTime.value, priority: priority.value, done: false });
      saveTasks(); renderTasks(); taskForm.reset(); message.textContent = 'Task added successfully.';
    });
    document.getElementById('clear-tasks').addEventListener('click', () => {
      tasks = []; saveTasks(); renderTasks(); message.textContent = 'Your task list has been cleared.';
    });
    renderTasks();
  }

  // Productivity calculator with range and logical validation.
  const calculatorForm = document.getElementById('calculator-form');
  if (calculatorForm) {
    calculatorForm.addEventListener('submit', event => {
      event.preventDefault();
      const fields = ['planned-hours','planned-minutes','focused-hours','focused-minutes'].map(id => document.getElementById(id));
      const values = fields.map(field => Number(field.value));
      const message = document.getElementById('calc-message');
      if (fields.some((field, i) => field.value === '' || !Number.isFinite(values[i]) || values[i] < 0 || values[i] > Number(field.max))) {
        message.textContent = 'Enter valid non-negative hours and minutes.'; return;
      }
      const planned = values[0] * 60 + values[1];
      const focused = values[2] * 60 + values[3];
      if (planned === 0 || focused > planned) { message.textContent = 'Planned time must be above zero and focused time cannot exceed it.'; return; }
      const percent = Math.round(focused / planned * 100);
      document.getElementById('productivity-value').textContent = `${percent}%`;
      document.getElementById('planned-total').textContent = `${Math.floor(planned/60)}h ${String(planned%60).padStart(2,'0')}m`;
      document.getElementById('focused-total').textContent = `${Math.floor(focused/60)}h ${String(focused%60).padStart(2,'0')}m`;
      const title = document.getElementById('result-title');
      const description = document.getElementById('result-description');
      if (percent >= 80) { title.textContent = 'Excellent focus!'; description.textContent = 'You stayed focused for most of your planned work time. Remember to include breaks.'; }
      else if (percent >= 50) { title.textContent = 'A good start!'; description.textContent = 'You used a good part of your planned work time for focused tasks.'; }
      else { title.textContent = 'Room to improve'; description.textContent = 'Try setting one clear priority and a short focused session next time.'; }
      message.textContent = 'Your productivity result has been updated.';
    });
  }

  // Study checklist updates its progress text as boxes are checked.
  const checks = [...document.querySelectorAll('.check-row input')];
  const checkProgress = document.getElementById('check-progress');
  function updateCheckProgress() {
    if (checkProgress) checkProgress.textContent = `${checks.filter(c => c.checked).length} of ${checks.length} ready`;
  }
  checks.forEach(check => check.addEventListener('change', updateCheckProgress));
  updateCheckProgress();
});