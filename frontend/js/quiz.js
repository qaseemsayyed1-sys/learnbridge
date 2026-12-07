document.addEventListener('DOMContentLoaded', async () => {
  const user = Auth.requireAuth('student');
  if (!user) return;

  const params = new URLSearchParams(window.location.search);
  const topicId = params.get('topicId');
  if (!topicId) {
    window.location.href = 'subjects.html';
    return;
  }

  const loadingState = document.getElementById('loading-state');
  const quizContainer = document.getElementById('quiz-container');
  const errorAlert = document.getElementById('error-alert');

  let questions = [];
  let answers = {};
  let currentIndex = 0;
  let timerInterval = null;
  let seconds = 0;
  let isSubmitting = false;

  const formatTime = (s) => {
    const m = String(Math.floor(s / 60)).padStart(2, '0');
    const sec = String(s % 60).padStart(2, '0');
    return `${m}:${sec}`;
  };

  const startTimer = () => {
    timerInterval = setInterval(() => {
      seconds++;
      document.getElementById('quiz-timer').textContent = formatTime(seconds);
    }, 1000);
  };

  const renderQuestion = () => {
    const q = questions[currentIndex];
    document.getElementById('question-number').textContent = `Question ${currentIndex + 1}`;
    document.getElementById('question-text').textContent = q.questionText;
    document.getElementById('quiz-question-counter').textContent = `Question ${currentIndex + 1} of ${questions.length}`;

    const list = document.getElementById('option-list');
    list.innerHTML = q.options.map((opt, i) => {
      const selected = answers[q._id] === i;
      return `
        <div class="option-item ${selected ? 'selected' : ''}" data-index="${i}">
          <div class="option-radio"></div>
          <div class="option-label">${opt}</div>
        </div>
      `;
    }).join('');

    list.querySelectorAll('.option-item').forEach(el => {
      el.addEventListener('click', () => {
        const idx = parseInt(el.getAttribute('data-index'), 10);
        answers[q._id] = idx;
        renderQuestion();
        renderDots();
      });
    });

    const progress = ((currentIndex + 1) / questions.length) * 100;
    document.getElementById('quiz-progress').style.width = `${progress}%`;

    document.getElementById('prev-btn').disabled = currentIndex === 0;
    document.getElementById('next-btn').style.display = currentIndex === questions.length - 1 ? 'none' : 'inline-flex';
  };

  const renderDots = () => {
    const dots = document.getElementById('question-dots');
    dots.innerHTML = questions.map((q, i) => {
      const answered = answers[q._id] !== undefined;
      const current = i === currentIndex;
      const cls = ['question-dot'];
      if (answered) cls.push('answered');
      if (current) cls.push('current');
      return `<button class="${cls.join(' ')}" data-idx="${i}">${i + 1}</button>`;
    }).join('');
    dots.querySelectorAll('.question-dot').forEach(btn => {
      btn.addEventListener('click', () => {
        currentIndex = parseInt(btn.getAttribute('data-idx'), 10);
        renderQuestion();
        renderDots();
      });
    });
  };

  document.getElementById('prev-btn').addEventListener('click', () => {
    if (currentIndex > 0) {
      currentIndex--;
      renderQuestion();
      renderDots();
    }
  });

  document.getElementById('next-btn').addEventListener('click', () => {
    if (currentIndex < questions.length - 1) {
      currentIndex++;
      renderQuestion();
      renderDots();
    }
  });

  document.getElementById('submit-btn').addEventListener('click', () => {
    const unanswered = questions.filter(q => answers[q._id] === undefined).length;
    const text = unanswered > 0
      ? `You have ${unanswered} unanswered question${unanswered > 1 ? 's' : ''}. Submit anyway?`
      : 'Are you sure you want to submit your answers?';
    document.getElementById('confirm-text').textContent = text;
    document.getElementById('confirm-modal').classList.add('open');
  });

  document.getElementById('cancel-submit').addEventListener('click', () => {
    document.getElementById('confirm-modal').classList.remove('open');
  });

  document.getElementById('confirm-submit').addEventListener('click', async () => {
    if (isSubmitting) return;
    isSubmitting = true;
    const btn = document.getElementById('confirm-submit');
    btn.disabled = true;
    btn.textContent = 'Submitting...';

    try {
      if (timerInterval) clearInterval(timerInterval);
      const payload = {
        topicId,
        answers: questions.map(q => ({
          questionId: q._id,
          selectedOption: answers[q._id] !== undefined ? answers[q._id] : null
        }))
      };
      const res = await API.post('/quizzes/submit', payload);
      window.location.href = `result.html?attemptId=${res.attemptId}`;
    } catch (error) {
      isSubmitting = false;
      btn.disabled = false;
      btn.textContent = 'Yes, Submit';
      document.getElementById('confirm-modal').classList.remove('open');
      errorAlert.textContent = error.message;
      errorAlert.style.display = 'block';
    }
  });

  try {
    const data = await API.get(`/quizzes/topic/${topicId}`);
    questions = data.questions;
    document.getElementById('quiz-topic-name').textContent = data.topic.name;

    loadingState.style.display = 'none';
    quizContainer.style.display = 'block';

    renderQuestion();
    renderDots();
    startTimer();
  } catch (error) {
    loadingState.style.display = 'none';
    errorAlert.textContent = error.message;
    errorAlert.style.display = 'block';
  }
});