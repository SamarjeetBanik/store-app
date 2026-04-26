// The base URL for all API calls.
// Since we're opening HTML files via a local server (or directly), all API
// calls go to the Express backend running on port 5000.
const API_BASE = 'http://localhost:5000/api';

const loginBtn  = document.getElementById('loginBtn');
const errorMsg  = document.getElementById('errorMsg');

// Allow pressing Enter in the password field to submit
document.getElementById('password').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') loginBtn.click();
});

loginBtn.addEventListener('click', async () => {
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value;

  errorMsg.textContent = '';

  if (!username || !password) {
    errorMsg.textContent = 'Please enter both username and password.';
    return;
  }

  loginBtn.textContent = 'Signing in…';
  loginBtn.disabled = true;

  try {
    // POST the credentials to the backend
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });

    const data = await res.json();

    if (!res.ok) {
      // Backend returned an error (e.g. wrong password)
      errorMsg.textContent = data.message || 'Login failed.';
      return;
    }

    // Persist the token and username so other pages can use them
    localStorage.setItem('token',    data.token);
    localStorage.setItem('username', username);
    localStorage.setItem('role',     data.role);

    // Redirect based on role
    if (data.role === 'admin') {
      window.location.href = 'admin.html';
    } else {
      window.location.href = 'user.html';
    }
  } catch (err) {
    // Network-level error — backend probably not running
    errorMsg.textContent = 'Cannot reach the server. Is the backend running?';
  } finally {
    loginBtn.textContent = 'Login';
    loginBtn.disabled = false;
  }
});
