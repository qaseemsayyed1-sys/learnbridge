document.addEventListener('DOMContentLoaded', async () => {
  const user = Auth.requireAuth('student');
  if (!user) return;

  const loadingState = document.getElementById('loading-state');
  const profileContainer = document.getElementById('profile-container');
  const errorAlert = document.getElementById('error-alert');
  const successAlert = document.getElementById('success-alert');

  const showError = (msg) => {
    errorAlert.textContent = msg;
    errorAlert.style.display = 'block';
    successAlert.style.display = 'none';
  };

  const showSuccess = (msg) => {
    successAlert.textContent = msg;
    successAlert.style.display = 'block';
    errorAlert.style.display = 'none';
    setTimeout(() => { successAlert.style.display = 'none'; }, 4000);
  };

  try {
    const data = await API.get('/students/profile');
    const profile = data.profile;

    loadingState.style.display = 'none';
    profileContainer.style.display = 'grid';

    document.getElementById('avatar').textContent = (profile.name || 'U').charAt(0).toUpperCase();
    document.getElementById('display-name').textContent = profile.name;
    document.getElementById('display-email').textContent = profile.email;
    document.getElementById('member-since').textContent = new Date(profile.createdAt).toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric'
    });
    document.getElementById('total-attempts').textContent = profile.totalQuizzesAttempted;
    document.getElementById('role-label').textContent = profile.role.charAt(0).toUpperCase() + profile.role.slice(1);

    document.getElementById('name-input').value = profile.name;

    const avgData = await API.get('/analytics/dashboard');
    const avg = avgData.dashboard.overallAverage;
    document.getElementById('overall-avg').textContent = avg !== null ? `${avg}%` : '—';
  } catch (error) {
    loadingState.style.display = 'none';
    showError(error.message);
    return;
  }

  document.getElementById('name-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('save-name-btn');
    btn.disabled = true;
    btn.textContent = 'Saving...';
    try {
      const name = document.getElementById('name-input').value.trim();
      if (name.length < 2) throw new Error('Name must be at least 2 characters');
      const res = await API.put('/students/profile', { name });
      const storedUser = API.getUser();
      if (storedUser) {
        storedUser.name = res.user.name;
        API.setUser(storedUser);
      }
      document.getElementById('display-name').textContent = res.user.name;
      document.getElementById('avatar').textContent = res.user.name.charAt(0).toUpperCase();
      showSuccess('Name updated successfully.');
    } catch (error) {
      showError(error.message);
    } finally {
      btn.disabled = false;
      btn.textContent = 'Save Name';
    }
  });

  document.getElementById('password-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('save-password-btn');
    const current = document.getElementById('current-password').value;
    const newPass = document.getElementById('new-password').value;
    const confirm = document.getElementById('confirm-new-password').value;

    if (newPass !== confirm) {
      showError('New passwords do not match.');
      return;
    }

    btn.disabled = true;
    btn.textContent = 'Updating...';

    try {
      await API.put('/students/change-password', {
        currentPassword: current,
        newPassword: newPass
      });
      document.getElementById('password-form').reset();
      showSuccess('Password changed successfully.');
    } catch (error) {
      showError(error.message);
    } finally {
      btn.disabled = false;
      btn.textContent = 'Change Password';
    }
  });
});