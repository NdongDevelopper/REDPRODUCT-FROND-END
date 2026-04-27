document.querySelector('#form-connexion').addEventListener('submit', async (e) => {
    e.preventDefault();
  
    const email    = document.querySelector('#email').value;
    const password = document.querySelector('#password').value;
  
    try {
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
  
      const data = await response.json();
  
      if (response.ok) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        alert('✅ Connexion réussie !');
        window.location.href = 'dashboard.html';
      } else {
        alert('❌ ' + data.message);
      }
    } catch (err) {
      alert('❌ Erreur de connexion au serveur');
    }
  });