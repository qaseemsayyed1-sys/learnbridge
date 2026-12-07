document.addEventListener('DOMContentLoaded', async () => {
  const user = Auth.requireAuth('student');
  if (!user) return;

  const loadingState = document.getElementById('loading-state');
  const progressContainer = document.getElementById('progress-container');
  const errorAlert = document.getElementById('error-alert');

  const PRIMARY = '#4f46e5';
  const SECONDARY = '#a855f7';
  const WEAK = '#ef4444';
  const AVERAGE = '#f97316';
  const STRONG = '#22c55e';

  try {
    const [progressData, historyData] = await Promise.all([
      API.get('/analytics/progress'),
      API.get('/quizzes/history')
    ]);

    loadingState.style.display = 'none';
    progressContainer.style.display = 'block';

    const progress = progressData.progress;
    const history = historyData.history;

    const overallCanvas = document.getElementById('overallChart').getContext('2d');
    new Chart(overallCanvas, {
      type: 'line',
      data: {
        labels: progress.overallTrend.map((p, i) => `Attempt ${i + 1}`),
        datasets: [{
          label: 'Score (%)',
          data: progress.overallTrend.map(p => p.score),
          borderColor: PRIMARY,
          backgroundColor: 'rgba(79, 70, 229, 0.1)',
          fill: true,
          tension: 0.3,
          pointBackgroundColor: PRIMARY,
          pointRadius: 5,
          pointHoverRadius: 7
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              afterLabel: (ctx) => {
                const item = progress.overallTrend[ctx.dataIndex];
                return item ? `Topic: ${item.topicName}` : '';
              }
            }
          }
        },
        scales: {
          y: { beginAtZero: true, max: 100, ticks: { callback: v => v + '%' } }
        }
      }
    });

    const topicLabels = progress.topicPerformance.map(t => t.topicName);
    const topicScores = progress.topicPerformance.map(t => t.score !== null ? t.score : 0);
    const topicColors = progress.topicPerformance.map(t => {
      if (t.classification === 'Weak') return WEAK;
      if (t.classification === 'Average') return AVERAGE;
      if (t.classification === 'Strong') return STRONG;
      return '#cbd5e1';
    });

    const topicCanvas = document.getElementById('topicChart').getContext('2d');
    new Chart(topicCanvas, {
      type: 'bar',
      data: {
        labels: topicLabels,
        datasets: [{
          label: 'Latest Score (%)',
          data: topicScores,
          backgroundColor: topicColors,
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => {
                const t = progress.topicPerformance[ctx.dataIndex];
                return t.score !== null ? `${t.score}% (${t.classification})` : 'Not Attempted';
              }
            }
          }
        },
        scales: {
          y: { beginAtZero: true, max: 100, ticks: { callback: v => v + '%' } }
        }
      }
    });

    const distCanvas = document.getElementById('distributionChart').getContext('2d');
    const dist = progress.distribution;
    new Chart(distCanvas, {
      type: 'doughnut',
      data: {
        labels: ['Strong', 'Average', 'Weak', 'Not Attempted'],
        datasets: [{
          data: [dist.strong, dist.average, dist.weak, dist.notAttempted],
          backgroundColor: [STRONG, AVERAGE, WEAK, '#cbd5e1'],
          borderWidth: 2,
          borderColor: '#fff'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom' }
        }
      }
    });

    const tbody = document.getElementById('history-body');
    if (history.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; padding: 2rem; color: var(--text-muted);">No attempts yet.</td></tr>`;
    } else {
      tbody.innerHTML = history.map(h => {
        const cls = h.classification.toLowerCase();
        const date = new Date(h.attemptedAt).toLocaleString();
        return `
          <tr>
            <td style="font-weight: 600;">${h.topicName}</td>
            <td style="font-weight: 700;">${h.score}%</td>
            <td>${h.correctAnswers} / ${h.totalQuestions}</td>
            <td><span class="badge badge-${cls}">${h.classification}</span></td>
            <td style="color: var(--text-muted); font-size: 0.85rem;">${date}</td>
            <td><a href="result.html?attemptId=${h.attemptId}" class="btn btn-secondary" style="font-size: 0.8rem; padding: 0.3rem 0.7rem;">View</a></td>
          </tr>
        `;
      }).join('');
    }
  } catch (error) {
    loadingState.style.display = 'none';
    errorAlert.textContent = error.message;
    errorAlert.style.display = 'block';
  }
});