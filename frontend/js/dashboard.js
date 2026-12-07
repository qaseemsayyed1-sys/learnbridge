document.addEventListener('DOMContentLoaded', async () => {
  const user = Auth.requireAuth('student');
  if (!user) return;

  document.getElementById('welcome-title').textContent = `Welcome back, ${user.name}!`;

  const errorAlert = document.getElementById('error-alert');

  try {
    const data = await API.get('/students/dashboard');
    const dashboard = data.dashboard;

    document.getElementById('stat-average').textContent = 
      dashboard.overallAverage !== null ? `${dashboard.overallAverage}%` : '--';
    document.getElementById('stat-attempts').textContent = 
      `${dashboard.totalQuizzesAttempted} quiz${dashboard.totalQuizzesAttempted !== 1 ? 'zes' : ''} attempted`;
    document.getElementById('stat-strong').textContent = dashboard.strongCount;
    document.getElementById('stat-average-count').textContent = dashboard.averageCount;
    document.getElementById('stat-weak').textContent = dashboard.weakCount;

    const tbody = document.getElementById('recent-attempts-body');
    if (dashboard.recentAttempts.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="4">
            <div class="empty-state" style="padding: 2rem 1rem;">
              <h3>No quiz attempts yet</h3>
              <p>Head to Subjects to try your first quiz.</p>
            </div>
          </td>
        </tr>
      `;
    } else {
      tbody.innerHTML = dashboard.recentAttempts.map((attempt) => {
        const badgeClass = 
          attempt.classification === 'Strong' ? 'badge-strong' :
          attempt.classification === 'Weak' ? 'badge-weak' : 'badge-average';
        const date = new Date(attempt.attemptedAt).toLocaleDateString();
        return `
          <tr>
            <td>${attempt.topicName}</td>
            <td style="font-weight: 700;">${attempt.score}%</td>
            <td><span class="badge ${badgeClass}">${attempt.classification}</span></td>
            <td style="color: var(--text-muted);">${date}</td>
          </tr>
        `;
      }).join('');
    }
  } catch (error) {
    errorAlert.textContent = error.message;
    errorAlert.style.display = 'block';
  }
});