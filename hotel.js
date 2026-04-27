const token   = localStorage.getItem('token');
const backdrop = document.querySelector('#modalBackdrop');
let   editId   = null; // null = création, sinon = modification

// ══════════════════════════════════════════
// MODAL — Ouvrir / Fermer
// ══════════════════════════════════════════
document.querySelector('#openModal').addEventListener('click', () => {
  editId = null;
  resetForm();
  document.querySelector('#modalTitle').innerHTML =
    '<i class="fa-solid fa-hotel"></i> Créer un nouveau hôtel';
  document.querySelector('.btn-save').textContent = '💾 Enregistrer';
  backdrop.classList.add('active');
});

document.querySelector('#closeModal').addEventListener('click',  () => backdrop.classList.remove('active'));
document.querySelector('#cancelModal').addEventListener('click', () => backdrop.classList.remove('active'));
backdrop.addEventListener('click', (e) => {
  if (e.target === backdrop) backdrop.classList.remove('active');
});

function resetForm() {
  document.querySelector('#hotelName').value     = '';
  document.querySelector('#hotelAddr').value     = '';
  document.querySelector('#hotelEmail').value    = '';
  document.querySelector('#hotelPhone').value    = '';
  document.querySelector('#hotelPrice').value    = '';
  document.querySelector('#hotelCurrency').value = 'XOF';
  document.querySelector('#photo-preview').src   = '';
  document.querySelector('#photo-preview').style.display = 'none';
}

// ══════════════════════════════════════════
// PHOTO PREVIEW
// ══════════════════════════════════════════
document.querySelector('#hotelPhoto').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    const preview = document.querySelector('#photo-preview');
    preview.src = ev.target.result;
    preview.style.display = 'block';
  };
  reader.readAsDataURL(file);
});

// ══════════════════════════════════════════
// CHARGER LES HÔTELS
// ══════════════════════════════════════════
async function chargerHotels() {
  try {
    const response = await fetch('http://localhost:5000/api/hotels');
    const hotels   = await response.json();
    const grid     = document.querySelector('.hotels-grid');

    document.querySelector('.count-label').textContent = hotels.length;

    if (hotels.length === 0) {
      grid.innerHTML = '<p style="padding:20px;color:#888">Aucun hôtel trouvé.</p>';
      return;
    }

    grid.innerHTML = '';
    hotels.forEach(hotel => {
      grid.innerHTML += `
        <div class="hotel-card" data-id="${hotel._id}">
          <img class="hotel-img"
               src="${hotel.image || 'images/hotels/default.jpg'}"
               alt="${hotel.nom}">
          <div class="hotel-body">
            <div class="hotel-addr">${hotel.adresse || hotel.ville + ', ' + hotel.pays}</div>
            <div class="hotel-name">${hotel.nom}</div>
            <div class="hotel-price">${hotel.prix.toLocaleString()} ${hotel.devise || 'XOF'} par nuit</div>
          </div>
          <div class="hotel-actions">
            <button class="btn-edit"   onclick="ouvrirModification('${hotel._id}')">
              <i class="fa-solid fa-pen"></i> Modifier
            </button>
            <button class="btn-delete" onclick="supprimerHotel('${hotel._id}')">
              <i class="fa-solid fa-trash"></i> Supprimer
            </button>
          </div>
        </div>
      `;
    });
  } catch (err) {
    console.error('Erreur chargement hôtels :', err);
  }
}

// ══════════════════════════════════════════
// CRÉER OU MODIFIER UN HÔTEL
// ══════════════════════════════════════════
document.querySelector('.btn-save').addEventListener('click', async () => {
  if (!token) {
    alert('❌ Vous devez être connecté');
    window.location.href = 'se-connecter.html';
    return;
  }

  const nom      = document.querySelector('#hotelName').value.trim();
  const adresse  = document.querySelector('#hotelAddr').value.trim();
  const email    = document.querySelector('#hotelEmail').value.trim();
  const telephone= document.querySelector('#hotelPhone').value.trim();
  const prix     = document.querySelector('#hotelPrice').value;
  const devise   = document.querySelector('#hotelCurrency').value;

  if (!nom || !adresse || !prix) {
    alert('⚠️ Nom, adresse et prix sont obligatoires');
    return;
  }

  const hotelData = {
    nom,
    adresse,
    ville: adresse,
    pays: 'Sénégal',
    email,
    telephone,
    prix: Number(prix),
    devise,
  };

  try {
    const url    = editId
      ? `http://localhost:5000/api/hotels/${editId}`
      : `http://localhost:5000/api/hotels`;
    const method = editId ? 'PUT' : 'POST';

    const response = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + token
      },
      body: JSON.stringify(hotelData)
    });

    const data = await response.json();

    if (response.ok) {
      alert(editId ? '✅ Hôtel modifié !' : '✅ Hôtel créé !');
      backdrop.classList.remove('active');
      editId = null;
      chargerHotels();
    } else {
      alert('❌ ' + data.message);
    }
  } catch (err) {
    alert('❌ Erreur serveur');
  }
});

// ══════════════════════════════════════════
// OUVRIR LE MODAL EN MODE MODIFICATION
// ══════════════════════════════════════════
async function ouvrirModification(id) {
  try {
    const response = await fetch(`http://localhost:5000/api/hotels/${id}`);
    const hotel    = await response.json();

    editId = id;
    document.querySelector('#hotelName').value     = hotel.nom;
    document.querySelector('#hotelAddr').value     = hotel.adresse || hotel.ville;
    document.querySelector('#hotelEmail').value    = hotel.email || '';
    document.querySelector('#hotelPhone').value    = hotel.telephone || '';
    document.querySelector('#hotelPrice').value    = hotel.prix;
    document.querySelector('#hotelCurrency').value = hotel.devise || 'XOF';

    document.querySelector('#modalTitle').innerHTML =
      '<i class="fa-solid fa-pen"></i> Modifier l\'hôtel';
    document.querySelector('.btn-save').textContent = '💾 Mettre à jour';

    backdrop.classList.add('active');
  } catch (err) {
    alert('❌ Impossible de charger les données de cet hôtel');
  }
}

// ══════════════════════════════════════════
// SUPPRIMER UN HÔTEL
// ══════════════════════════════════════════
async function supprimerHotel(id) {
  const confirmer = confirm('⚠️ Voulez-vous vraiment supprimer cet hôtel ?');
  if (!confirmer) return;

  if (!token) {
    alert('❌ Vous devez être connecté');
    window.location.href = 'se-connecter.html';
    return;
  }

  try {
    const response = await fetch(`http://localhost:5000/api/hotels/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': 'Bearer ' + token }
    });

    const data = await response.json();

    if (response.ok) {
      alert('✅ Hôtel supprimé !');
      chargerHotels();
    } else {
      alert('❌ ' + data.message);
    }
  } catch (err) {
    alert('❌ Erreur serveur');
  }
}

// ══════════════════════════════════════════
// LANCER AU CHARGEMENT
// ══════════════════════════════════════════
chargerHotels();