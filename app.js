// 🔥 CONFIG FIREBASE - REMPLACE PAR TES INFOS
const firebaseConfig = {
  apiKey: "AIzaSyCuFWrXl7A2PfoXiMSezgmnO-Ia_qR5z9o",
  authDomain: "betsaleel-docs.firebaseapp.com",
  projectId: "betsaleel-docs",
  storageBucket: "betsaleel-docs.firebasestorage.app",
  messagingSenderId: "553632456671",
  appId: "1:553632456671:web:3f38ccee6474b63f996e6a"
};

const ADMIN_PASS = "Betsaleel2026@";
const OM_NUMBER = "22606625715";

console.log('🚀 App.js chargé');

document.addEventListener('DOMContentLoaded', () => {
  console.log('✅ DOM prêt');
  
  firebase.initializeApp(firebaseConfig);
  const db = firebase.firestore();
  
  let cart = JSON.parse(localStorage.getItem('edudocs_cart') || '[]');
  let allDocs = [];
  
  const $ = s => document.querySelector(s);
  const $$ = s => document.querySelectorAll(s);
  const money = n => new Intl.NumberFormat('fr-FR').format(n) + ' FCFA';
  const toast = (msg, type = 'success') => {
    const t = document.createElement('div');
    t.className = `toast ${type}`;
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 3000);
  };

  window.addEventListener('scroll', () => {
    const header = $('#header');
    if (header) header.classList.toggle('scrolled', window.scrollY > 20);
  });

  async function renderDocs() {
    console.log('📄 Chargement docs...');
    try {
      const docsRef = await db.collection('documents').orderBy('createdAt', 'desc').get();
      console.log('✅ Docs:', docsRef.size);
      allDocs = docsRef.docs.map(d => ({ id: d.id, ...d.data() }));
      displayDocs(allDocs);
      const loading = $('#loadingDocs');
      if (loading) loading.style.display = 'none';
    } catch (err) {
      console.error('❌ Erreur:', err);
      const loading = $('#loadingDocs');
      if (loading) loading.innerHTML = `<p class="empty">Erreur: ${err.message}</p>`;
    }
  }

  function displayDocs(docs) {
    const grid = $('#docsGrid');
    if (!grid) return;
    if (!docs.length) {
      grid.innerHTML = '<p class="empty" style="grid-column:1/-1">Aucun document disponible</p>';
      return;
    }
    grid.innerHTML = docs.map(d => `
      <div class="card">
        <img src="${d.imageUrl || 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=600'}" alt="${d.title}" loading="lazy">
        <div class="body">
          <span class="badge">${d.niveau} • ${d.matiere}</span>
          <h3>${d.title}</h3>
          <p>${d.description || 'Document pédagogique de qualité.'}</p>
          <div class="price-row">
            <div class="price">${money(d.price)}</div>
            <button class="btn" onclick="addToCart('${d.id}')">Ajouter +</button>
          </div>
        </div>
      </div>
    `).join('');
  }

  const searchInput = $('#searchInput');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase().trim();
      const filtered = !q ? allDocs : allDocs.filter(d => 
        d.title.toLowerCase().includes(q) || 
        d.matiere.toLowerCase().includes(q) ||
        d.niveau.toLowerCase().includes(q)
      );
      displayDocs(filtered);
    });
  }

  window.addToCart = async (id) => {
    try {
      const doc = await db.collection('documents').doc(id).get();
      if (!doc.exists) return toast('Document introuvable', 'error');
      const item = { id, ...doc.data() };
      if (!cart.find(c => c.id === id)) {
        cart.push(item);
        localStorage.setItem('edudocs_cart', JSON.stringify(cart));
        updateCartUI();
        toast('Ajouté au panier !');
        $('#cartBtn')?.click();
      } else {
        toast('Déjà dans le panier', 'error');
      }
    } catch (err) {
      toast('Erreur: ' + err.message, 'error');
    }
  };

  window.removeFromCart = (id) => {
    cart = cart.filter(c => c.id !== id);
    localStorage.setItem('edudocs_cart', JSON.stringify(cart));
    updateCartUI();
    toast('Retiré du panier');
  };

  function updateCartUI() {
    const cartCount = $('#cartCount');
    if (cartCount) {
      cartCount.textContent = cart.length;
      cartCount.style.animation = 'none';
      setTimeout(() => cartCount.style.animation = 'pop .3s', 10);
    }
    const total = cart.reduce((s, i) => s + i.price, 0);
    if ($('#cartTotal')) $('#cartTotal').textContent = money(total);
    if ($('#cartTotal2')) $('#cartTotal2').textContent = money(total);
    
    const cartItems = $('#cartItems');
    if (cartItems) {
      cartItems.innerHTML = cart.length ? cart.map(i => `
        <div class="cart-item">
          <div>
            <strong>${i.title}</strong><br>
            <span style="color:var(--muted);font-size:14px">${i.niveau} • ${i.matiere}</span>
          </div>
          <div style="display:flex;align-items:center;gap:12px">
            <span style="font-weight:700">${money(i.price)}</span>
            <button class="icon-btn" onclick="removeFromCart('${i.id}')">🗑️</button>
          </div>
        </div>
      `).join('') : '<p class="empty">Ton panier est vide</p>';
    }
  }

  $$('.filter-btn').forEach(btn => {
    btn.onclick = () => {
      $$('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const f = btn.dataset.filter;
      const filtered = f === 'all' ? allDocs : allDocs.filter(d => d.niveau === f || d.matiere === f);
      displayDocs(filtered);
      $('#docs')?.scrollIntoView({behavior:'smooth'});
    };
  });

  $('#cartBtn')?.addEventListener('click', () => $('#cartModal')?.classList.add('show'));
  $('#closeCart')?.addEventListener('click', () => $('#cartModal')?.classList.remove('show'));
  $('#checkoutBtn')?.addEventListener('click', () => {
    if (!cart.length) return toast('Panier vide', 'error');
    $('#cartModal')?.classList.remove('show');
    $('#checkoutModal')?.classList.add('show');
  });
  $('#closeCheckout')?.addEventListener('click', () => $('#checkoutModal')?.classList.remove('show'));
  $('#closeSuccess')?.addEventListener('click', () => $('#successModal')?.classList.remove('show'));
  $$('.modal').forEach(m => m.addEventListener('click', e => {
    if (e.target === m) m.classList.remove('show');
  }));

  $('#checkoutForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('#submitOrder');
    btn.disabled = true;
    btn.innerHTML = 'Enregistrement... <div class="spinner"></div>';
    try {
      const email = $('#clientEmail').value.trim();
      localStorage.setItem('user_email', email);
      
      const orderData = {
        nom: $('#clientName').value.trim(),
        email: email,
        transactionId: $('#transactionId').value.trim(),
        telephone: $('#clientPhone').value.trim(),
        items: cart,
        total: cart.reduce((s, i) => s + i.price, 0),
        status: 'pending',
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      };
      
      await db.collection('orders').add(orderData);
      
      $('#checkoutModal')?.classList.remove('show');
      $('#successModal')?.classList.add('show');
      cart = [];
      localStorage.removeItem('edudocs_cart');
      updateCartUI();
      e.target.reset();
      checkMyOrders();
      
    } catch (err) {
      console.error(err);
      toast('Erreur: ' + err.message, 'error');
    } finally {
      btn.disabled = false;
      btn.innerHTML = 'Confirmer et payer';
    }
  });

  // ===== SYSTÈME MES DOCS =====
  async function checkMyOrders() {
    const userEmail = localStorage.getItem('user_email');
    if (!userEmail) return;
    
    try {
      const orders = await db.collection('orders')
        .where('email', '==', userEmail)
        .where('status', '==', 'validated')
        .get();
      
      if (orders.size > 0) {
        showMyDocsButton(orders.docs);
      }
    } catch (err) {
      console.log('Pas de commandes validées');
    }
  }

  function showMyDocsButton(orders) {
    if ($('#myDocsBtn')) return;
    const btn = document.createElement('button');
    btn.id = 'myDocsBtn';
    btn.className = 'btn';
    btn.style = 'position:fixed;bottom:20px;right:20px;z-index:999;background:var(--success);box-shadow:var(--shadow-lg)';
    btn.innerHTML = `📥 Mes Docs (${orders.length})`;
    btn.onclick = () => showMyDocsModal(orders);
    document.body.appendChild(btn);
  }

  window.showMyDocsModal = (orders) => {
    let html = '<div class="modal show" id="myDocsModal"><div class="modal-content"><div class="modal-head"><h2>Mes Documents Achetés</h2><button class="icon-btn" onclick="this.closest(\'.modal\').remove()">✕</button></div><div style="padding:24px">';
    
    orders.forEach(o => {
      const ord = o.data();
      html += `<h3 style="margin-bottom:12px">Commande du ${ord.createdAt?.toDate().toLocaleDateString()}</h3>`;
      ord.items.forEach(i => {
        html += `
          <div class="item-row" style="margin-bottom:12px">
            <div>
              <strong>${i.title}</strong><br>
              <span style="color:var(--muted);font-size:13px">${i.niveau} • ${i.matiere}</span>
            </div>
            <a href="https://drive.google.com/uc?export=download&id=${i.driveId}" class="btn" download target="_blank">Télécharger</a>
          </div>
        `;
      });
    });
    
    html += '</div></div></div>';
    document.body.insertAdjacentHTML('beforeend', html);
  };

  // ===== ADMIN =====
  const adminLoginForm = $('#adminLogin');
  if (adminLoginForm) {
    console.log('🔐 Page admin');
    adminLoginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const passInput = $('#adminPass');
      if (passInput.value === ADMIN_PASS) {
        $('#loginScreen').style.display = 'none';
        $('#adminDashboard').style.display = 'block';
        loadAdminDocs();
        loadAdminOrders();
        toast('Bienvenue Admin !');
      } else {
        toast('Mot de passe incorrect', 'error');
      }
    });
  }

  $('#logoutBtn')?.addEventListener('click', () => {
    $('#loginScreen').style.display = 'flex';
    $('#adminDashboard').style.display = 'none';
    $('#adminPass').value = '';
  });

  $('#docForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector('button');
    btn.disabled = true;
    btn.innerHTML = 'Publication... <div class="spinner"></div>';
    try {
      await db.collection('documents').add({
        title: $('#docTitle').value.trim(),
        niveau: $('#docNiveau').value,
        matiere: $('#docMatiere').value,
        price: parseInt($('#docPrice').value),
        driveId: $('#docDriveId').value.trim(),
        description: $('#docDesc').value.trim(),
        imageUrl: $('#docImage').value.trim() || '',
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });
      e.target.reset();
      loadAdminDocs();
      toast('Document publié !');
    } catch (err) {
      toast('Erreur: ' + err.message, 'error');
    } finally {
      btn.disabled = false;
      btn.innerHTML = '🚀 Publier le document';
    }
  });

  async function loadAdminDocs() {
    try {
      const docs = await db.collection('documents').orderBy('createdAt', 'desc').get();
      if ($('#docsCount')) $('#docsCount').textContent = docs.size;
      const docsList = $('#docsList');
      if (docsList) {
        docsList.innerHTML = docs.size ? docs.docs.map(d => {
          const doc = d.data();
          return `
            <div class="item-row">
              <div>
                <strong>${doc.title}</strong> - ${money(doc.price)}<br>
                <span style="color:var(--muted);font-size:13px">${doc.niveau} • ${doc.matiere}</span>
              </div>
              <button class="btn danger" onclick="deleteDoc('${d.id}')">Supprimer</button>
            </div>
          `;
        }).join('') : '<p class="empty">Aucun document</p>';
      }
    } catch (err) { 
      console.error(err);
    }
  }

  async function loadAdminOrders() {
    try {
      const orders = await db.collection('orders').orderBy('createdAt', 'desc').limit(20).get();
      const ordersList = $('#ordersList');
      if (ordersList) {
        ordersList.innerHTML = orders.size ? orders.docs.map(o => {
          const ord = o.data();
          const date = ord.createdAt?.toDate().toLocaleString('fr-FR', {dateStyle:'short',timeStyle:'short'}) || '';
          const statusColor = ord.status === 'pending' ? '#f59e0b' : ord.status === 'validated' ? '#10b981' : '#ef4444';
          const statusText = ord.status === 'pending' ? 'En attente' : ord.status === 'validated' ? 'Validée' : 'Refusée';
          
          return `
            <div class="item-row" style="flex-direction:column;align-items:stretch;gap:12px">
              <div>
                <div style="display:flex;justify-content:space-between;margin-bottom:6px">
                  <strong>${ord.nom}</strong>
                  <span class="badge" style="background:${statusColor};color:#fff">${statusText}</span>
                </div>
                <div style="font-size:13px;color:var(--muted);line-height:1.8">
                  📧 ${ord.email}<br>
                  📱 ${ord.telephone}<br>
                  💳 ${ord.transactionId}<br>
                  💰 ${money(ord.total)}<br>
                  🕐 ${date}
                </div>
                <div style="margin-top:8px;font-size:13px">
                  <strong>Documents:</strong><br>
                  ${ord.items.map(i => `• ${i.title}`).join('<br>')}
                </div>
              </div>
              ${ord.status === 'pending' ? `
                <div style="display:flex;gap:8px">
                  <button class="btn full" style="background:var(--success)" onclick="validateOrder('${o.id}')">✅ Valider</button>
                  <button class="btn danger" onclick="rejectOrder('${o.id}')">❌</button>
                </div>
              ` : ''}
            </div>
          `;
        }).join('') : '<p class="empty">Aucune commande</p>';
      }
    } catch (err) { 
      console.error(err);
    }
  }

  window.validateOrder = async (orderId) => {
    if (!confirm('Paiement Orange Money reçu ? Confirmer ?')) return;
    try {
      await db.collection('orders').doc(orderId).update({
        status: 'validated',
        validatedAt: firebase.firestore.FieldValue.serverTimestamp()
      });
      toast('Commande validée ! Le client peut télécharger dans l’app');
      loadAdminOrders();
    } catch (err) {
      toast('Erreur: ' + err.message, 'error');
    }
  };

  window.rejectOrder = async (orderId) => {
    if (!confirm('Refuser cette commande ?')) return;
    try {
      await db.collection('orders').doc(orderId).update({ status: 'rejected' });
      toast('Commande refusée');
      loadAdminOrders();
    } catch (err) {
      toast('Erreur: ' + err.message, 'error');
    }
  };

  window.deleteDoc = async (id) => {
    if (confirm('Supprimer ce document définitivement ?')) {
      try {
        await db.collection('documents').doc(id).delete();
        loadAdminDocs();
        toast('Document supprimé');
      } catch (err) {
        toast('Erreur: ' + err.message, 'error');
      }
    }
  };

  // INIT
  console.log('🎯 Lancement...');
  renderDocs();
  updateCartUI();
  checkMyOrders();
  console.log('✅ Prêt');
});