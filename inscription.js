document.querySelector('#form-inscription').addEventListener('submit', async (e) => {
    e.preventDefault();
  
    const nom      = document.querySelector('#nom').value;
    const email    = document.querySelector('#email').value;
    const password = document.querySelector('#password').value;
  
    try {
      const response = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nom, email, password })
      });
  
      const data = await response.json();
  
      if (response.ok) {
        // Sauvegarder le token
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        alert('✅ Inscription réussie !');
        window.location.href = 'dashboard.html';
      } else {
        alert('❌ ' + data.message);
      }
    } catch (err) {
      alert('❌ Erreur de connexion au serveur');
    }
  });