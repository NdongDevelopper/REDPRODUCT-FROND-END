const token = localStorage.getItem('token');
const user  = JSON.parse(localStorage.getItem('user'));

// Rediriger si pas connecté
if (!token) {
  window.location.href = 'index.html'; // ← nom correct de votre page
}

// Afficher le nom de l'utilisateur
if (user) {
  document.querySelector('#nom-user').textContent = user.nom;
}

// Bouton déconnexion
document.querySelector('#btn-deconnexion').addEventListener('click', (e) => {
  e.preventDefault(); // empêche le href de s'exécuter
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = 'index.html';
});