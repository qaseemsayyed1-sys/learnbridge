document.addEventListener('DOMContentLoaded', async () => {
  const user = Auth.requireAuth('student');
  if (!user) return;

  const params = new URLSearchParams(window.location.search);
  const attemptId = params.get('attemptId');
  if (!attemptId) {
    window.location.href = 'subjects.html';
    return;
  }

  const loadingState = document.getElementById('loading-state');
  const resultContainer = document.getElementById('result-container');
  const errorAlert = document.getElementById('error-alert');

  try {
    const data = await API.get(`/quizzes/${attemptId}/result`);
    const result = data.result;

    loadingState.style.display = 'none';
    resultContainer.style.display = 'block';

    document.getElementById('result-topic-name').textContent = result.topicName;

    const scoreCircle = document.getElementById('score-circle');
    const classificationBadge = document.getElementById('classification-badge');
    const scoreNumber = document.getElementById('score-number');

    scoreNumber.textContent = `${result.score}%`;
    classificationBadge.textContent = result.classification;

    const classLower = result.classification.toLowerCase();
    scoreCircle.classList.add(classLower);
    classificationBadge.classList.add(`badge-${classLower}`);

    document.getElementById('stat-total').textContent = result.totalQuestions;
    document.getElementById('stat-correct').textContent = result.correctAnswers;
    document.getElementById('stat-incorrect').textContent = result.incorrectAnswers;
    document.getElementById('stat-unanswered').textContent = result.unanswered;

    const comparisonEl = document.getElementById('comparison-text');
    if (result.comparison.direction === 'first-attempt') {
      comparisonEl.textContent = 'This is your first attempt at this topic.';
    } else if (result.comparison.direction === 'improved') {
      comparisonEl.innerHTML = `📈 You improved by <strong>${result.comparison.delta}%</strong> since your last attempt (${result.comparison.previousScore}% → ${result.comparison.currentScore}%).`;
      comparisonEl.style.color = 'var(--strong)';
    } else if (result.comparison.direction === 'declined') {
      comparisonEl.innerHTML = `📉 Your score dropped by <strong>${Math.abs(result.comparison.delta)}%</strong> since your last attempt (${result.comparison.previousScore}% → ${result.comparison.currentScore}%).`;
      comparisonEl.style.color = 'var(--weak)';
    } else {
      comparisonEl.textContent = `Your score stayed the same as last time (${result.comparison.currentScore}%).`;
      comparisonEl.style.color = 'var(--text-muted)';
    }

    const explanationsContainer = document.getElementById('explanations-container');
    explanationsContainer.innerHTML = result.explanations.map((exp, i) => {
      const userAnswer = result.answers.find(a => a.questionId === exp.questionId);
      const selected = userAnswer ? userAnswer.selectedOption : null;
      
      let cardClass = 'unanswered';
      let statusText = 'Unanswered';
      if (selected !== null) {
        if (userAnswer.isCorrect) {
          cardClass = 'correct';
          statusText = 'Correct';
        } else {
          cardClass = 'incorrect';
          statusText = 'Incorrect';
        }
      }

      const optionsHtml = exp.options.map((opt, idx) => {
        let cls = 'option-review';
        let icon = '';
        if (idx === exp.correctAnswer) {
          cls += ' correct-answer';
          icon = '✓ ';
        } else if (idx === selected && !userAnswer.isCorrect) {
          cls += ' user-wrong';
          icon = '✗ ';
        }
        return `<div class="${cls}">${icon}${String.fromCharCode(65 + idx)}. ${opt}</div>`;
      }).join('');

      return `
        <div class="explanation-card ${cardClass}">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.75rem;">
            <strong style="font-size: 1.05rem;">Q${i + 1}: ${exp.questionText}</strong>
            <span class="badge ${cardClass === 'correct' ? 'badge-strong' : cardClass === 'incorrect' ? 'badge-weak' : 'badge-average'}">${statusText}</span>
          </div>
          <div style="margin: 1rem 0;">
            ${optionsHtml}
          </div>
          <div style="background: #f8fafc; padding: 0.75rem; border-radius: var(--radius-md); border: 1px solid var(--border); font-size: 0.9rem; color: var(--text-main);">
            <strong>Explanation:</strong> ${exp.explanation}
          </div>
        </div>
      `;
    }).join('');

  } catch (error) {
    loadingState.style.display = 'none';
    errorAlert.textContent = error.message;
    errorAlert.style.display = 'block';
  }
});