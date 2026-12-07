document.addEventListener('DOMContentLoaded', async () => {
  const user = Auth.requireAuth('student');
  if (!user) return;

  const loadingState = document.getElementById('loading-state');
  const container = document.getElementById('recommendations-container');
  const errorAlert = document.getElementById('error-alert');

  const iconMap = {
    Article: '📄',
    Video: '🎥',
    Tutorial: '📘',
    Documentation: '📚',
    Practice: '✏️',
    Notes: '📝'
  };

  try {
    const data = await API.get('/recommendations');
    const recommendations = data.recommendations;

    loadingState.style.display = 'none';
    container.style.display = 'block';

    const useful = recommendations.filter(r => r.classification !== 'Not Attempted');
    const notAttempted = recommendations.filter(r => r.classification === 'Not Attempted');

    if (useful.length === 0 && notAttempted.length > 0) {
      container.innerHTML = `
        <div class="section-card">
          <div class="empty-rec">
            <h3 style="margin-bottom: 0.5rem; color: var(--text-main);">No quiz data yet</h3>
            <p style="margin-bottom: 1rem;">Take a quiz to receive personalised recommendations.</p>
            <a href="subjects.html" class="btn btn-primary">Go to Subjects</a>
          </div>
        </div>
        <div style="margin-top: 2rem;">
          <h2 style="font-size: 1.15rem; margin-bottom: 1rem;">Topics You Haven't Attempted</h2>
          ${notAttempted.map(r => renderCard(r)).join('')}
        </div>
      `;
      return;
    }

    container.innerHTML = `
      ${useful.map(r => renderCard(r)).join('')}
      ${notAttempted.length > 0 ? `
        <div style="margin-top: 3rem; margin-bottom: 1rem;">
          <h2 style="font-size: 1.15rem; margin-bottom: 1rem;">Topics You Haven't Attempted</h2>
          ${notAttempted.map(r => renderCard(r)).join('')}
        </div>
      ` : ''}
    `;

  } catch (error) {
    loadingState.style.display = 'none';
    errorAlert.textContent = error.message;
    errorAlert.style.display = 'block';
  }

  function renderCard(rec) {
    const cls = rec.classification.toLowerCase().replace(' ', '');
    const badgeClass = `badge-${cls}`;
    const scoreDisplay = rec.score !== null ? ` · ${rec.score}%` : '';

    const headlineColor =
      rec.classification === 'Weak' ? 'var(--weak)' :
      rec.classification === 'Average' ? 'var(--average)' :
      rec.classification === 'Strong' ? 'var(--strong)' : 'var(--text-muted)';

    const resourcesHtml = rec.resources && rec.resources.length > 0
      ? rec.resources.map(res => `
          <a href="${res.url}" target="_blank" rel="noopener noreferrer" class="resource-item">
            <div class="resource-icon">${iconMap[res.resourceType] || '🔗'}</div>
            <div class="resource-info">
              <div class="resource-title">${res.title}</div>
              <div class="resource-desc">${res.description}</div>
            </div>
            <div style="font-size: 0.75rem; color: var(--text-muted);">${res.resourceType}</div>
          </a>
        `).join('')
      : '<p style="color: var(--text-muted); font-size: 0.85rem;">No resources available for this topic yet.</p>';

    const actionBtn = rec.classification === 'Not Attempted'
      ? `<a href="quiz.html?topicId=${rec.topicId}" class="btn btn-primary" style="margin-top: 1rem;">Start Quiz</a>`
      : `<a href="quiz.html?topicId=${rec.topicId}" class="btn btn-secondary" style="margin-top: 1rem;">Retake Quiz</a>`;

    return `
      <div class="recommendation-card ${cls}">
        <div class="rec-header">
          <div>
            <div class="rec-title">${rec.topicName}${scoreDisplay}</div>
            <div class="rec-headline" style="color: ${headlineColor};">${rec.headline}</div>
          </div>
          <span class="badge ${badgeClass}">${rec.classification}</span>
        </div>
        <p class="rec-guidance">${rec.guidance}</p>
        <div class="resource-list">
          ${resourcesHtml}
        </div>
        <div>${actionBtn}</div>
      </div>
    `;
  }
});