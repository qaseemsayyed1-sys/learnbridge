document.addEventListener('DOMContentLoaded', async () => {
  const user = Auth.requireAuth('student');
  if (!user) return;

  const loadingState = document.getElementById('loading-state');
  const gapsContainer = document.getElementById('gaps-container');
  const errorAlert = document.getElementById('error-alert');

  const scoreClass = (cls) => cls.toLowerCase().replace(' ', '');

  const renderTopicPill = (topic, cls) => {
    const bgClass = `badge-${scoreClass(cls)}`;
    const score = topic.score !== null ? `${topic.score}%` : 'N/A';
    return `<span class="badge ${bgClass}" style="padding: 0.5rem 0.9rem; font-size: 0.8rem;">${topic.topicName} · ${score}</span>`;
  };

  try {
    const data = await API.get('/analytics/learning-gaps');
    const gaps = data.gaps;

    loadingState.style.display = 'none';
    gapsContainer.style.display = 'block';

    document.getElementById('gap-message-text').textContent = gaps.message;

    document.getElementById('count-strong').textContent = gaps.strongTopics.length;
    document.getElementById('count-average').textContent = gaps.averageTopics.length;
    document.getElementById('count-weak').textContent = gaps.weakTopics.length;
    document.getElementById('count-notattempted').textContent = gaps.notAttempted.length;

    const revisionEl = document.getElementById('revision-order');
    if (gaps.revisionOrder.length === 0) {
      revisionEl.innerHTML = `<p style="color: var(--text-muted); font-size: 0.9rem;">No topics need revision yet. Attempt a quiz to generate recommendations.</p>`;
    } else {
      revisionEl.innerHTML = gaps.revisionOrder.map(r => `
        <div class="revision-item">
          <div class="revision-priority">${r.priority}</div>
          <div style="flex: 1;">
            <strong>${r.topicName}</strong>
            <span style="color: var(--text-muted); font-size: 0.85rem; margin-left: 0.5rem;">
              (${r.score}% · ${r.classification})
            </span>
          </div>
          <a href="quiz.html?topicId=${r.topicId}" class="btn btn-primary" style="font-size: 0.8rem; padding: 0.4rem 0.8rem;">Revise</a>
        </div>
      `).join('');
    }

    const allTopicsEl = document.getElementById('all-topics');
    allTopicsEl.innerHTML = gaps.topicPerformance.map(t => {
      const cls = scoreClass(t.classification);
      const barColor = t.score === null ? 'var(--text-muted)' : `var(--${cls === 'notattempted' ? 'text-muted' : cls})`;
      const pct = t.score === null ? 0 : t.score;
      return `
        <div class="topic-row">
          <div style="flex: 1;">
            <div style="font-weight: 600; margin-bottom: 0.25rem;">${t.topicName}</div>
            <div style="font-size: 0.8rem; color: var(--text-muted);">
              ${t.attempts} attempt${t.attempts !== 1 ? 's' : ''} · ${t.difficulty}
            </div>
          </div>
          <div class="progress-bar-mini">
            <div class="progress-bar-mini-fill" style="width: ${pct}%; background: ${barColor};"></div>
          </div>
          <div class="topic-score ${cls}" style="min-width: 70px; text-align: right;">
            ${t.score !== null ? `${t.score}%` : 'N/A'}
          </div>
        </div>
      `;
    }).join('');

    document.getElementById('weak-list').innerHTML = gaps.weakTopics.length > 0
      ? gaps.weakTopics.map(t => renderTopicPill(t, 'Weak')).join('')
      : '<span style="color: var(--text-muted); font-size: 0.85rem;">No weak topics.</span>';

    document.getElementById('average-list').innerHTML = gaps.averageTopics.length > 0
      ? gaps.averageTopics.map(t => renderTopicPill(t, 'Average')).join('')
      : '<span style="color: var(--text-muted); font-size: 0.85rem;">No average topics.</span>';

    document.getElementById('strong-list').innerHTML = gaps.strongTopics.length > 0
      ? gaps.strongTopics.map(t => renderTopicPill(t, 'Strong')).join('')
      : '<span style="color: var(--text-muted); font-size: 0.85rem;">No strong topics yet.</span>';

    document.getElementById('notattempted-list').innerHTML = gaps.notAttempted.length > 0
      ? gaps.notAttempted.map(t => renderTopicPill(t, 'Not Attempted')).join('')
      : '<span style="color: var(--text-muted); font-size: 0.85rem;">You have attempted all topics.</span>';

  } catch (error) {
    loadingState.style.display = 'none';
    errorAlert.textContent = error.message;
    errorAlert.style.display = 'block';
  }
});