document.addEventListener('DOMContentLoaded', async () => {
  const user = Auth.requireAuth('student');
  if (!user) return;

  const container = document.getElementById('subjects-container');
  const errorAlert = document.getElementById('error-alert');

  try {
    const subjectRes = await API.get('/subjects');
    const subjects = subjectRes.subjects;

    if (!subjects || subjects.length === 0) {
      container.innerHTML = `<div class="empty-state"><h3>No subjects available</h3></div>`;
      return;
    }

    const topicsRes = await API.get('/topics');
    const topics = topicsRes.topics;

    const badgeClass = {
      Easy: 'badge-strong',
      Medium: 'badge-average',
      Hard: 'badge-weak'
    };

    const html = subjects.map(subject => {
      const subjectTopics = topics.filter(t => t.subjectId === subject._id);

      const topicCards = subjectTopics.map(topic => `
        <div class="card" style="display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.75rem;">
              <h3 style="font-size: 1.1rem; font-weight: 700;">${topic.name}</h3>
              <span class="badge ${badgeClass[topic.difficulty] || 'badge-average'}">${topic.difficulty}</span>
            </div>
            <p style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 1.25rem;">
              ${topic.description}
            </p>
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--border); padding-top: 1rem;">
            <span style="font-size: 0.85rem; color: var(--text-muted);">${topic.questionCount} questions</span>
            <a href="quiz.html?topicId=${topic._id}" class="btn btn-primary" style="font-size: 0.85rem; padding: 0.5rem 1rem;">Start Quiz</a>
          </div>
        </div>
      `).join('');

      return `
        <div style="margin-bottom: 3rem;">
          <div style="margin-bottom: 1.25rem;">
            <h2 style="font-size: 1.4rem; margin-bottom: 0.25rem;">${subject.name}</h2>
            <p style="color: var(--text-muted); font-size: 0.9rem;">${subject.description}</p>
          </div>
          <div class="dashboard-grid" style="grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));">
            ${topicCards || '<p style="color: var(--text-muted);">No topics yet.</p>'}
          </div>
        </div>
      `;
    }).join('');

    container.innerHTML = html;
  } catch (error) {
    errorAlert.textContent = error.message;
    errorAlert.style.display = 'block';
  }
});