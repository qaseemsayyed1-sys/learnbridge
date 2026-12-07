const AdminApp = {
  data: { subjects: [], topics: [], questions: [], resources: [], students: [] },
  
  init: async function () {
    const user = Auth.requireAuth('admin');
    if (!user) return;

    this.bindTabs();
    this.bindFilters();
    await this.loadDashboard();
    await this.loadAllData();
  },

  showError: function (msg) {
    const el = document.getElementById('error-alert');
    el.textContent = msg;
    el.style.display = 'block';
    document.getElementById('success-alert').style.display = 'none';
    setTimeout(() => { el.style.display = 'none'; }, 5000);
  },

  showSuccess: function (msg) {
    const el = document.getElementById('success-alert');
    el.textContent = msg;
    el.style.display = 'block';
    document.getElementById('error-alert').style.display = 'none';
    setTimeout(() => { el.style.display = 'none'; }, 3000);
  },

  bindTabs: function () {
    document.querySelectorAll('.admin-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
        tab.classList.add('active');
        document.getElementById(`tab-${tab.dataset.tab}`).classList.add('active');
      });
    });
  },

  bindFilters: function () {
    document.getElementById('question-topic-filter').addEventListener('change', (e) => {
      this.renderQuestions(e.target.value);
    });
  },

  closeModal: function () {
    document.getElementById('modal-backdrop').classList.remove('open');
    document.getElementById('modal-content').innerHTML = '';
  },

  loadDashboard: async function () {
    try {
      const data = await API.get('/admin/dashboard');
      const stats = data.stats;
      document.getElementById('stat-students').textContent = stats.totalStudents;
      document.getElementById('stat-subjects').textContent = stats.totalSubjects;
      document.getElementById('stat-topics').textContent = stats.totalTopics;
      document.getElementById('stat-questions').textContent = stats.totalQuestions;
      document.getElementById('stat-attempts').textContent = stats.totalAttempts;

      const difficultBody = document.getElementById('difficult-topics-body');
      if (stats.mostDifficultTopics.length === 0) {
        difficultBody.innerHTML = `<tr><td colspan="3" style="text-align: center; padding: 1.5rem; color: var(--text-muted);">No attempts yet.</td></tr>`;
      } else {
        difficultBody.innerHTML = stats.mostDifficultTopics.map(t => `
          <tr>
            <td style="font-weight: 600;">${t.topicName}</td>
            <td><span class="badge ${t.averageScore < 40 ? 'badge-weak' : t.averageScore <= 70 ? 'badge-average' : 'badge-strong'}">${t.averageScore}%</span></td>
            <td>${t.attempts}</td>
          </tr>
        `).join('');
      }
    } catch (err) { this.showError(err.message); }
  },

  loadAllData: async function () {
    try {
      const [studentsRes, subjectsRes, topicsRes, questionsRes, resourcesRes] = await Promise.all([
        API.get('/admin/students'),
        API.get('/subjects'),
        API.get('/topics'),
        API.get('/admin/questions'),
        API.get('/admin/resources')
      ]);
      this.data.students = studentsRes.students;
      this.data.subjects = subjectsRes.subjects;
      this.data.topics = topicsRes.topics;
      this.data.questions = questionsRes.questions;
      this.data.resources = resourcesRes.resources;
      
      this.populateTopicFilters();
      this.renderStudents();
      this.renderSubjects();
      this.renderTopics();
      this.renderQuestions();
      this.renderResources();
    } catch (err) { this.showError(err.message); }
  },

  populateTopicFilters: function () {
    const filter = document.getElementById('question-topic-filter');
    const currentVal = filter.value;
    filter.innerHTML = '<option value="">Filter by Topic (All)</option>';
    this.data.topics.forEach(t => {
      filter.innerHTML += `<option value="${t._id}">${t.name}</option>`;
    });
    filter.value = currentVal;
  },

  getTopicName: function (id) {
    const t = this.data.topics.find(t => t._id === id);
    return t ? t.name : 'Unknown';
  },

  getSubjectName: function (id) {
    const s = this.data.subjects.find(s => s._id === id);
    return s ? s.name : 'Unknown';
  },

  renderStudents: function () {
    document.getElementById('students-body').innerHTML = this.data.students.length 
      ? this.data.students.map(s => `
          <tr>
            <td style="font-weight: 600;">${s.name}</td>
            <td>${s.email}</td>
            <td style="color: var(--text-muted); font-size: 0.85rem;">${new Date(s.createdAt).toLocaleDateString()}</td>
          </tr>
        `).join('')
      : '<tr><td colspan="3" style="text-align: center; padding: 1rem; color: var(--text-muted);">No students registered.</td></tr>';
  },

  renderSubjects: function () {
    document.getElementById('subjects-body').innerHTML = this.data.subjects.length
      ? this.data.subjects.map(s => `
          <tr>
            <td style="font-weight: 600;">${s.name}</td>
            <td style="color: var(--text-muted); font-size: 0.9rem;">${s.description}</td>
            <td>
              <div class="action-btns">
                <button class="btn btn-secondary" onclick="AdminApp.openSubjectModal('${s._id}')">Edit</button>
                <button class="btn btn-danger" onclick="AdminApp.deleteItem('subjects', '${s._id}')">Delete</button>
              </div>
            </td>
          </tr>
        `).join('')
      : '<tr><td colspan="3" style="text-align: center; padding: 1rem; color: var(--text-muted);">No subjects.</td></tr>';
  },

  renderTopics: function () {
    document.getElementById('topics-body').innerHTML = this.data.topics.length
      ? this.data.topics.map(t => `
          <tr>
            <td style="font-weight: 600;">${t.name}</td>
            <td>${this.getSubjectName(t.subjectId)}</td>
            <td><span class="badge ${t.difficulty === 'Easy' ? 'badge-strong' : t.difficulty === 'Hard' ? 'badge-weak' : 'badge-average'}">${t.difficulty}</span></td>
            <td>
              <div class="action-btns">
                <button class="btn btn-secondary" onclick="AdminApp.openTopicModal('${t._id}')">Edit</button>
                <button class="btn btn-danger" onclick="AdminApp.deleteItem('topics', '${t._id}')">Delete</button>
              </div>
            </td>
          </tr>
        `).join('')
      : '<tr><td colspan="4" style="text-align: center; padding: 1rem; color: var(--text-muted);">No topics.</td></tr>';
  },

  renderQuestions: function (filterTopicId = '') {
    let filtered = this.data.questions;
    if (filterTopicId) {
      filtered = filtered.filter(q => q.topicId === filterTopicId);
    }
    
    document.getElementById('questions-body').innerHTML = filtered.length
      ? filtered.map(q => `
          <tr>
            <td style="max-width: 300px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${q.questionText}</td>
            <td>${this.getTopicName(q.topicId)}</td>
            <td><span class="badge ${q.difficulty === 'Easy' ? 'badge-strong' : q.difficulty === 'Hard' ? 'badge-weak' : 'badge-average'}">${q.difficulty}</span></td>
            <td>
              <div class="action-btns">
                <button class="btn btn-secondary" onclick="AdminApp.openQuestionModal('${q._id}')">Edit</button>
                <button class="btn btn-danger" onclick="AdminApp.deleteItem('questions', '${q._id}')">Delete</button>
              </div>
            </td>
          </tr>
        `).join('')
      : '<tr><td colspan="4" style="text-align: center; padding: 1rem; color: var(--text-muted);">No questions.</td></tr>';
  },

  renderResources: function () {
    document.getElementById('resources-body').innerHTML = this.data.resources.length
      ? this.data.resources.map(r => `
          <tr>
            <td style="font-weight: 600;">${r.title}</td>
            <td>${this.getTopicName(r.topicId)}</td>
            <td><span class="badge" style="background:var(--background); border:1px solid var(--border); color:var(--text-main);">${r.resourceType}</span></td>
            <td>
              <div class="action-btns">
                <button class="btn btn-secondary" onclick="AdminApp.openResourceModal('${r._id}')">Edit</button>
                <button class="btn btn-danger" onclick="AdminApp.deleteItem('resources', '${r._id}')">Delete</button>
              </div>
            </td>
          </tr>
        `).join('')
      : '<tr><td colspan="4" style="text-align: center; padding: 1rem; color: var(--text-muted);">No resources.</td></tr>';
  },

  openModal: function (html) {
    document.getElementById('modal-content').innerHTML = html;
    document.getElementById('modal-backdrop').classList.add('open');
  },

  openSubjectModal: function (id = null) {
    const subject = id ? this.data.subjects.find(s => s._id === id) : null;
    this.openModal(`
      <h2>${id ? 'Edit' : 'Add'} Subject</h2>
      <form id="entity-form">
        <div class="form-group"><label>Name</label><input type="text" id="f-name" class="form-control" required value="${subject ? subject.name : ''}" /></div>
        <div class="form-group"><label>Description</label><textarea id="f-desc" class="form-control" required rows="3">${subject ? subject.description : ''}</textarea></div>
        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" onclick="AdminApp.closeModal()">Cancel</button>
          <button type="submit" class="btn btn-primary">${id ? 'Update' : 'Create'}</button>
        </div>
      </form>
    `);
    this.handleFormSubmit('subjects', id, () => ({
      name: document.getElementById('f-name').value,
      description: document.getElementById('f-desc').value
    }));
  },

  openTopicModal: function (id = null) {
    const topic = id ? this.data.topics.find(t => t._id === id) : null;
    const subjectOptions = this.data.subjects.map(s => `<option value="${s._id}" ${topic && topic.subjectId === s._id ? 'selected' : ''}>${s.name}</option>`).join('');
    this.openModal(`
      <h2>${id ? 'Edit' : 'Add'} Topic</h2>
      <form id="entity-form">
        <div class="form-group"><label>Subject</label><select id="f-subject" class="form-control" required>${subjectOptions}</select></div>
        <div class="form-group"><label>Name</label><input type="text" id="f-name" class="form-control" required value="${topic ? topic.name : ''}" /></div>
        <div class="form-group"><label>Description</label><textarea id="f-desc" class="form-control" required rows="2">${topic ? topic.description : ''}</textarea></div>
        <div class="form-group"><label>Difficulty</label>
          <select id="f-difficulty" class="form-control">
            <option value="Easy" ${topic && topic.difficulty === 'Easy' ? 'selected' : ''}>Easy</option>
            <option value="Medium" ${topic && topic.difficulty === 'Medium' ? 'selected' : ''}>Medium</option>
            <option value="Hard" ${topic && topic.difficulty === 'Hard' ? 'selected' : ''}>Hard</option>
          </select>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" onclick="AdminApp.closeModal()">Cancel</button>
          <button type="submit" class="btn btn-primary">${id ? 'Update' : 'Create'}</button>
        </div>
      </form>
    `);
    this.handleFormSubmit('topics', id, () => ({
      subjectId: document.getElementById('f-subject').value,
      name: document.getElementById('f-name').value,
      description: document.getElementById('f-desc').value,
      difficulty: document.getElementById('f-difficulty').value
    }));
  },

  openQuestionModal: function (id = null) {
    const q = id ? this.data.questions.find(x => x._id === id) : null;
    const topicOptions = this.data.topics.map(t => `<option value="${t._id}" ${q && q.topicId === t._id ? 'selected' : ''}>${t.name}</option>`).join('');
    
    const opts = q ? q.options : ['', '', '', ''];
    const correct = q ? q.correctAnswer : 0;

    this.openModal(`
      <h2>${id ? 'Edit' : 'Add'} Question</h2>
      <form id="entity-form">
        <div class="form-group"><label>Topic</label><select id="f-topic" class="form-control" required>${topicOptions}</select></div>
        <div class="form-group"><label>Question Text</label><textarea id="f-qtext" class="form-control" required rows="2">${q ? q.questionText : ''}</textarea></div>
        
        <label style="font-size:0.875rem; font-weight:500; margin-bottom:0.5rem; display:block;">Options & Correct Answer</label>
        <div class="options-input-group">
          ${opts.map((opt, i) => `
            <div style="display:flex; align-items:center; gap:0.5rem;">
              <input type="radio" name="correctOption" value="${i}" ${i === correct ? 'checked' : ''} required />
              <input type="text" id="f-opt-${i}" class="form-control" required placeholder="Option ${i+1}" value="${opt}" />
            </div>
          `).join('')}
        </div>

        <div class="form-group"><label>Explanation</label><textarea id="f-explanation" class="form-control" required rows="2">${q ? q.explanation : ''}</textarea></div>
        <div class="form-group"><label>Difficulty</label>
          <select id="f-difficulty" class="form-control">
            <option value="Easy" ${q && q.difficulty === 'Easy' ? 'selected' : ''}>Easy</option>
            <option value="Medium" ${q && q.difficulty === 'Medium' ? 'selected' : ''}>Medium</option>
            <option value="Hard" ${q && q.difficulty === 'Hard' ? 'selected' : ''}>Hard</option>
          </select>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" onclick="AdminApp.closeModal()">Cancel</button>
          <button type="submit" class="btn btn-primary">${id ? 'Update' : 'Create'}</button>
        </div>
      </form>
    `);
    this.handleFormSubmit('questions', id, () => ({
      topicId: document.getElementById('f-topic').value,
      questionText: document.getElementById('f-qtext').value,
      options: [0,1,2,3].map(i => document.getElementById(`f-opt-${i}`).value),
      correctAnswer: parseInt(document.querySelector('input[name="correctOption"]:checked').value, 10),
      explanation: document.getElementById('f-explanation').value,
      difficulty: document.getElementById('f-difficulty').value
    }));
  },

  openResourceModal: function (id = null) {
    const r = id ? this.data.resources.find(x => x._id === id) : null;
    const topicOptions = this.data.topics.map(t => `<option value="${t._id}" ${r && r.topicId === t._id ? 'selected' : ''}>${t.name}</option>`).join('');
    
    this.openModal(`
      <h2>${id ? 'Edit' : 'Add'} Resource</h2>
      <form id="entity-form">
        <div class="form-group"><label>Topic</label><select id="f-topic" class="form-control" required>${topicOptions}</select></div>
        <div class="form-group"><label>Title</label><input type="text" id="f-title" class="form-control" required value="${r ? r.title : ''}" /></div>
        <div class="form-group"><label>Description</label><textarea id="f-desc" class="form-control" required rows="2">${r ? r.description : ''}</textarea></div>
        <div class="form-group"><label>Type</label>
          <select id="f-type" class="form-control">
            ${['Article', 'Video', 'Tutorial', 'Documentation', 'Practice', 'Notes'].map(t => `<option value="${t}" ${r && r.resourceType === t ? 'selected' : ''}>${t}</option>`).join('')}
          </select>
        </div>
        <div class="form-group"><label>URL</label><input type="url" id="f-url" class="form-control" required value="${r ? r.url : ''}" /></div>
        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" onclick="AdminApp.closeModal()">Cancel</button>
          <button type="submit" class="btn btn-primary">${id ? 'Update' : 'Create'}</button>
        </div>
      </form>
    `);
    this.handleFormSubmit('resources', id, () => ({
      topicId: document.getElementById('f-topic').value,
      title: document.getElementById('f-title').value,
      description: document.getElementById('f-desc').value,
      resourceType: document.getElementById('f-type').value,
      url: document.getElementById('f-url').value
    }));
  },

  handleFormSubmit: function (entity, id, getDataFn) {
    document.getElementById('entity-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = e.target.querySelector('button[type="submit"]');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Saving...';
      
      try {
        const data = getDataFn();
        if (id) {
          await API.put(`/admin/${entity}/${id}`, data);
          this.showSuccess(`${entity.slice(0, -1).toUpperCase()} updated successfully`);
        } else {
          await API.post(`/admin/${entity}`, data);
          this.showSuccess(`${entity.slice(0, -1).toUpperCase()} created successfully`);
        }
        this.closeModal();
        await this.loadDashboard();
        await this.loadAllData();
      } catch (err) {
        this.showError(err.message);
        submitBtn.disabled = false;
        submitBtn.textContent = id ? 'Update' : 'Create';
      }
    });
  },

  deleteItem: async function (entity, id) {
    if (!confirm(`Are you sure you want to delete this ${entity.slice(0, -1)}?`)) return;
    try {
      await API.delete(`/admin/${entity}/${id}`);
      this.showSuccess(`${entity.slice(0, -1).toUpperCase()} deleted successfully`);
      await this.loadDashboard();
      await this.loadAllData();
    } catch (err) {
      this.showError(err.message);
    }
  }
};

document.addEventListener('DOMContentLoaded', () => {
  AdminApp.init();
});