// ==================== APP ROUTER & VIEWS CONTROLLER ====================

const router = {
  currentRoute: 'home',
  params: {},

  navigate(route, params = {}) {
    this.currentRoute = route;
    this.params = params;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    this.render();
    this.updateActiveNav();
  },

  updateActiveNav() {
    document.querySelectorAll('.nav-link').forEach(link => {
      if (link.dataset.route === this.currentRoute) {
        link.classList.add('bg-brand-500', 'text-white', 'shadow-md');
        link.classList.remove('text-slate-600', 'dark:text-slate-400');
      } else {
        link.classList.remove('bg-brand-500', 'text-white', 'shadow-md');
        link.classList.add('text-slate-600', 'dark:text-slate-400');
      }
    });
  },

  render() {
    const container = document.getElementById('appContainer');
    renderHeaderAuth();

    switch (this.currentRoute) {
      case 'home':
        container.innerHTML = renderHomeView();
        break;
      case 'catalog':
        container.innerHTML = renderCatalogView(this.params);
        break;
      case 'listingDetail':
        container.innerHTML = renderListingDetailView(this.params.id);
        break;
      case 'lenderProfile':
        container.innerHTML = renderLenderProfileView(this.params.id);
        break;
      case 'bookingCheckout':
        container.innerHTML = renderBookingCheckoutView(this.params.id);
        break;
      case 'bookingConfirmation':
        container.innerHTML = renderBookingConfirmationView(this.params.bookingId);
        break;
      case 'login':
        container.innerHTML = renderLoginView();
        break;
      case 'register':
        container.innerHTML = renderRegisterView();
        break;
      case 'clientDashboard':
        container.innerHTML = renderClientDashboardView();
        break;
      case 'lenderDashboard':
        container.innerHTML = renderLenderDashboardView();
        break;
      case 'createListing':
        container.innerHTML = renderCreateListingView();
        break;
      case 'editListing':
        container.innerHTML = renderEditListingView(this.params.id);
        break;
      case 'admin':
        container.innerHTML = renderAdminView();
        break;
      case 'faq':
        container.innerHTML = renderFaqView();
        break;
      case 'cgu':
        container.innerHTML = renderCguView();
        break;
      case 'privacy':
        container.innerHTML = renderPrivacyView();
        break;
      default:
        container.innerHTML = renderHomeView();
    }
  }
};

function getLenderForListing(listing) {
  return JSON.parse(localStorage.getItem('ef_users') || '[]').find(user => user.id === listing.lenderId);
}

function makeWhatsAppUrl(phone, message) {
  let digits = String(phone || '').replace(/\D/g, '');
  if (!digits.startsWith('225')) digits = '225' + digits;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

// ==================== VIEWS DEFINITION ====================

// 1. HOME VIEW
function renderHomeView() {
  const categories = JSON.parse(localStorage.getItem('ef_categories'));
  const listings = JSON.parse(localStorage.getItem('ef_listings')).slice(0, 3);

  return `
    <div class="space-y-20 pb-20">
      <!-- Hero Section -->
      <section class="relative overflow-hidden bg-slate-900 text-white pt-24 pb-32">
        <div class="absolute inset-0 z-0 opacity-45">
          <img src="https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&q=80&w=1920" alt="Hero background" class="w-full h-full object-cover">
          <div class="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/60 to-transparent"></div>
        </div>

        <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
          <div class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-500/20 border border-brand-400/30 text-brand-300 text-xs font-semibold backdrop-blur-md">
            <i class="fa-solid fa-bolt text-amber-400"></i> La référence de l'événementiel en Côte d'Ivoire
          </div>
          <h1 class="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight max-w-4xl mx-auto leading-tight">
            Louez le meilleur matériel pour vos <span class="bg-gradient-to-r from-brand-400 to-indigo-300 bg-clip-text text-transparent">événements à Abidjan</span>
          </h1>
          <p class="text-lg sm:text-xl text-slate-300 max-w-2xl mx-auto font-normal">
            Sonorisation, chapiteaux, mobilier de luxe et éclairages professionnels. Mettez en valeur mariages, anniversaires et galas avec des loueurs vérifiés.
          </p>

          <!-- Search Bar Box -->
          <div class="max-w-4xl mx-auto bg-white dark:bg-slate-900 p-3 rounded-2xl shadow-2xl border border-slate-200/80 dark:border-slate-800 flex flex-col md:flex-row gap-3">
            <div class="flex-grow flex items-center gap-3 px-4 py-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
              <i class="fa-solid fa-magnifying-glass text-slate-400"></i>
              <input type="text" id="searchKeyword" placeholder="Que recherchez-vous ? (ex: Sonorisation, Chaises...)" class="w-full bg-transparent text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-none">
            </div>
            <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <input type="text" id="searchLocation" placeholder="Ville ou commune" class="bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white px-4 py-3 rounded-xl text-sm focus:outline-none border-0">
              <input type="date" id="searchDate" aria-label="Date de l'événement" class="bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white px-4 py-3 rounded-xl text-sm focus:outline-none border-0">
              <input type="number" id="searchQuantity" min="1" value="1" aria-label="Quantité souhaitée" class="w-full sm:w-28 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white px-4 py-3 rounded-xl text-sm focus:outline-none border-0" placeholder="Quantité">
              <select id="searchCategory" class="bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white px-4 py-3 rounded-xl text-sm focus:outline-none border-0">
                <option value="">Toutes catégories</option>
                ${categories.map(c => `<option value="${c.name}">${c.name}</option>`).join('')}
              </select>
              <button onclick="handleHeroSearch()" class="px-8 py-3.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm shadow-lg shadow-brand-500/25 transition-all flex items-center justify-center gap-2">
                <span>Rechercher</span>
                <i class="fa-solid fa-arrow-right"></i>
              </button>
            </div>
          </div>

          <!-- Trust Badges -->
          <div class="pt-8 flex flex-wrap items-center justify-center gap-8 text-sm text-slate-300 font-medium">
            <div class="flex items-center gap-2"><i class="fa-solid fa-circle-check text-emerald-400"></i> Plusieurs catégories de matériel</div>
            <div class="flex items-center gap-2"><i class="fa-solid fa-circle-check text-emerald-400"></i> Demande sans paiement sur le site</div>
            <div class="flex items-center gap-2"><i class="fa-solid fa-circle-check text-emerald-400"></i> Échange direct avec le loueur</div>
          </div>
        </div>
      </section>

      <!-- Categories Grid -->
      <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-end justify-between mb-10">
          <div>
            <span class="text-xs font-bold text-brand-600 dark:text-brand-400 uppercase tracking-wider">Explorez par univers</span>
            <h2 class="text-3xl font-extrabold tracking-tight mt-1">Catégories populaires</h2>
          </div>
          <button onclick="router.navigate('catalog')" class="text-sm font-bold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-2">
            Voir tout le catalogue <i class="fa-solid fa-arrow-right text-xs"></i>
          </button>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6">
          ${categories.map(cat => `
            <div onclick="router.navigate('catalog', {category: '${cat.name}'})" class="group bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 hover:border-brand-500 dark:hover:border-brand-500 shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer text-center space-y-4">
              <div class="w-16 h-16 mx-auto rounded-2xl bg-brand-50 dark:bg-brand-950/50 text-brand-600 dark:text-brand-400 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                <i class="fa-solid ${cat.icon}"></i>
              </div>
              <div>
                <h3 class="font-bold text-sm group-hover:text-brand-600 transition-colors">${cat.name}</h3>
                <span class="text-xs text-slate-400">${cat.count} articles</span>
              </div>
            </div>
          `).join('')}
        </div>
      </section>

      <!-- Featured Listings -->
      <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-end justify-between mb-10">
          <div>
            <span class="text-xs font-bold text-brand-600 dark:text-brand-400 uppercase tracking-wider">Sélection du moment</span>
            <h2 class="text-3xl font-extrabold tracking-tight mt-1">Matériel en vedette à Abidjan</h2>
          </div>
          <button onclick="router.navigate('catalog')" class="text-sm font-bold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-2">
            Explorer les offres <i class="fa-solid fa-arrow-right text-xs"></i>
          </button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
          ${listings.map(item => renderListingCard(item)).join('')}
        </div>
      </section>

      <!-- Why Choose Us -->
      <section class="bg-slate-900 text-white py-24 relative overflow-hidden">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div class="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <span class="text-xs font-bold text-brand-400 uppercase tracking-wider">Pourquoi nous choisir</span>
            <h2 class="text-3xl sm:text-4xl font-extrabold tracking-tight">L'excellence pour tous vos événements</h2>
              <p class="text-slate-400">Nous aidons les organisateurs à trouver du matériel événementiel et à contacter directement les loueurs.</p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div class="bg-slate-800/60 p-8 rounded-3xl border border-slate-700/60 space-y-4">
              <div class="w-14 h-14 rounded-2xl bg-brand-600/20 text-brand-400 flex items-center justify-center text-xl">
                <i class="fa-solid fa-shield-halved"></i>
              </div>
              <h3 class="text-xl font-bold">Sécurité & Confiance</h3>
              <p class="text-slate-400 text-sm leading-relaxed">Consultez les informations publiées par le loueur et échangez avec lui pour vérifier le matériel avant de confirmer.</p>
            </div>
            <div class="bg-slate-800/60 p-8 rounded-3xl border border-slate-700/60 space-y-4">
              <div class="w-14 h-14 rounded-2xl bg-emerald-600/20 text-emerald-400 flex items-center justify-center text-xl">
                <i class="fa-solid fa-bolt"></i>
              </div>
              <h3 class="text-xl font-bold">Demande de réservation</h3>
              <p class="text-slate-400 text-sm leading-relaxed">Envoyez une demande, puis confirmez la disponibilité, le prix et les modalités directement avec le loueur.</p>
            </div>
            <div class="bg-slate-800/60 p-8 rounded-3xl border border-slate-700/60 space-y-4">
              <div class="w-14 h-14 rounded-2xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center text-xl">
                <i class="fa-solid fa-headset"></i>
              </div>
              <h3 class="text-xl font-bold">Contact direct</h3>
              <p class="text-slate-400 text-sm leading-relaxed">Le loueur reste votre interlocuteur pour le prix final, la livraison, l'installation et le paiement.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  `;
}

// 2. CATALOG VIEW
function renderCatalogView(params = {}) {
  const listings = JSON.parse(localStorage.getItem('ef_listings'));
  const categories = JSON.parse(localStorage.getItem('ef_categories'));

  const selectedCategory = params.category || '';
  const searchKeyword = params.keyword || '';
  const searchLocation = params.location || '';
  const searchDate = params.date || '';
  const searchQuantity = parseInt(params.quantity, 10) || 1;

  const filtered = listings.filter(item => {
    const matchCat = !selectedCategory || item.category === selectedCategory;
    const matchKey = !searchKeyword || item.title.toLowerCase().includes(searchKeyword.toLowerCase()) || item.description.toLowerCase().includes(searchKeyword.toLowerCase());
    const matchLocation = !searchLocation || item.location.toLowerCase().includes(searchLocation.toLowerCase());
    const matchQuantity = Number(item.stock || 0) >= searchQuantity;
    return matchCat && matchKey && matchLocation && matchQuantity;
  });

  return `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-200 dark:border-slate-800 pb-8">
        <div>
          <span class="text-xs font-bold text-brand-600 dark:text-brand-400 uppercase tracking-wider">Catalogue officiel</span>
          <h1 class="text-3xl font-extrabold tracking-tight mt-1">Matériel événementiel disponible</h1>
          <p class="text-sm text-slate-500 dark:text-slate-400 mt-1">${filtered.length} équipement(s) trouvé(s)</p>
        </div>

        <!-- Filters Form -->
        <div class="flex flex-wrap items-center gap-3">
          <input type="text" id="catalogSearch" value="${searchKeyword}" placeholder="Matériel recherché" class="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:border-brand-500">
          <input type="text" id="catalogLocation" value="${searchLocation}" placeholder="Ville ou commune" class="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:border-brand-500">
          <input type="date" id="catalogDate" value="${searchDate}" aria-label="Date de l'événement" class="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:border-brand-500">
          <input type="number" id="catalogQuantity" min="1" value="${searchQuantity}" placeholder="Quantité" aria-label="Quantité souhaitée" class="w-28 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:border-brand-500">
          <select id="catalogCategory" onchange="applyFilters()" class="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:border-brand-500">
            <option value="">Toutes les catégories</option>
            ${categories.map(c => `<option value="${c.name}" ${selectedCategory === c.name ? 'selected' : ''}>${c.name}</option>`).join('')}
          </select>
          <button onclick="applyFilters()" class="px-5 py-2.5 rounded-xl bg-brand-600 text-white font-bold text-sm hover:bg-brand-700 transition-colors">Filtrer</button>
        </div>
      </div>

      <p class="text-xs text-slate-500">La quantité et la date servent à préciser votre besoin. Le loueur doit confirmer lui-même le stock et sa disponibilité.</p>

      <!-- Listings Grid -->
      ${filtered.length === 0 ? `
        <div class="text-center py-24 space-y-4">
          <div class="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-2xl text-slate-400 mx-auto">
            <i class="fa-solid fa-box-open"></i>
          </div>
          <h3 class="text-xl font-bold">Aucun matériel trouvé</h3>
          <p class="text-sm text-slate-500">Essayez de modifier vos critères de recherche ou la catégorie sélectionnée.</p>
          <button onclick="router.navigate('catalog')" class="px-6 py-2.5 rounded-xl bg-brand-600 text-white font-bold text-sm">Voir tout le catalogue</button>
        </div>
      ` : `
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
          ${filtered.map(item => renderListingCard(item)).join('')}
        </div>
      `}
    </div>
  `;
}

// Listing Card Component
function renderListingCard(item) {
  return `
    <div class="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col group">
      <div class="relative h-56 overflow-hidden bg-slate-100 dark:bg-slate-800 cursor-pointer" onclick="router.navigate('listingDetail', {id: '${item.id}'})">
        <img src="${item.image}" alt="${item.title}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500">
        <span class="absolute top-4 left-4 px-3 py-1 rounded-full bg-white/90 dark:bg-slate-900/90 backdrop-blur-md text-xs font-bold text-slate-900 dark:text-white shadow-sm">
          ${item.category}
        </span>
        <div class="absolute bottom-4 right-4 px-3 py-1.5 rounded-xl bg-slate-900/80 backdrop-blur-md text-white font-extrabold text-sm shadow-lg">
          ${formatXOF(item.price)} <span class="text-xs font-normal text-slate-300">/ ${item.priceUnit}</span>
        </div>
      </div>

      <div class="p-6 flex-grow flex flex-col justify-between space-y-6">
        <div class="space-y-3">
          <div class="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span class="flex items-center gap-1.5"><i class="fa-solid fa-location-dot text-brand-500"></i> ${item.location}</span>
            <span class="flex items-center gap-1 text-amber-500 font-bold"><i class="fa-solid fa-star"></i> ${item.rating} (${item.reviewsCount})</span>
          </div>
          <h3 onclick="router.navigate('listingDetail', {id: '${item.id}'})" class="font-bold text-lg leading-snug hover:text-brand-600 transition-colors cursor-pointer line-clamp-2">
            ${item.title}
          </h3>
          <p class="text-sm text-slate-500 dark:text-slate-400 line-clamp-2">${item.description}</p>
        </div>

        <div class="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div onclick="router.navigate('lenderProfile', {id: '${item.lenderId}'})" class="flex items-center gap-2.5 cursor-pointer group/lender">
            <img src="${item.lenderAvatar}" alt="${item.lenderName}" class="w-8 h-8 rounded-full object-cover">
            <span class="text-xs font-semibold group-hover/lender:text-brand-600 transition-colors">${item.lenderName}</span>
          </div>
          <button onclick="router.navigate('listingDetail', {id: '${item.id}'})" class="px-4 py-2 rounded-xl bg-brand-50 dark:bg-brand-950/50 hover:bg-brand-600 hover:text-white text-brand-600 dark:text-brand-400 font-bold text-xs transition-all">
            Réserver
          </button>
        </div>
      </div>
    </div>
  `;
}

// 3. LISTING DETAIL VIEW
function renderListingDetailView(id) {
  const listings = JSON.parse(localStorage.getItem('ef_listings'));
  const item = listings.find(l => l.id === id);

  if (!item) {
    return `<div class="text-center py-32"><h2 class="text-2xl font-bold">Annonce introuvable</h2><button onclick="router.navigate('catalog')" class="mt-4 px-6 py-2.5 rounded-xl bg-brand-600 text-white">Retour au catalogue</button></div>`;
  }

  return `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <!-- Breadcrumb -->
      <div class="flex items-center gap-2 text-sm text-slate-500">
        <a href="#" onclick="router.navigate('home')" class="hover:underline">Accueil</a>
        <i class="fa-solid fa-chevron-right text-xs"></i>
        <a href="#" onclick="router.navigate('catalog')" class="hover:underline">Catalogue</a>
        <i class="fa-solid fa-chevron-right text-xs"></i>
        <span class="text-slate-900 dark:text-white font-medium truncate">${item.title}</span>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <!-- Left 2 cols : Images & Details -->
        <div class="lg:col-span-2 space-y-8">
          <div class="rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-lg h-[450px] bg-slate-100">
            <img src="${item.image}" alt="${item.title}" class="w-full h-full object-cover">
          </div>

          <div class="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-6">
            <div class="flex flex-wrap items-center justify-between gap-4">
              <span class="px-4 py-1.5 rounded-full bg-brand-50 dark:bg-brand-950/50 text-brand-600 dark:text-brand-400 text-xs font-bold">${item.category}</span>
              <span class="flex items-center gap-1.5 text-amber-500 font-bold"><i class="fa-solid fa-star"></i> ${item.rating} (${item.reviewsCount} avis)</span>
            </div>

            <h1 class="text-3xl font-extrabold tracking-tight">${item.title}</h1>

            <div class="flex items-center gap-2 text-slate-500 text-sm">
              <i class="fa-solid fa-location-dot text-brand-500"></i>
              <span>Localisation : <strong>${item.location}</strong></span>
              <span class="mx-2">•</span>
              <span class="text-emerald-500 font-semibold"><i class="fa-solid fa-box"></i> Quantité indiquée : ${item.stock} (à confirmer)</span>
            </div>

            <hr class="border-slate-200 dark:border-slate-800">

            <div class="space-y-3">
              <h3 class="font-bold text-lg">Description de l'équipement</h3>
              <p class="text-slate-600 dark:text-slate-300 leading-relaxed">${item.description}</p>
            </div>

            <div class="space-y-4 pt-4">
              <h3 class="font-bold text-lg">Caractéristiques principales</h3>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                ${item.features.map(f => `
                  <div class="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-sm font-medium">
                    <i class="fa-solid fa-circle-check text-emerald-500"></i>
                    <span>${f}</span>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        </div>

        <!-- Right 1 col : Checkout Box -->
        <div class="space-y-6">
          <div class="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl sticky top-28 space-y-6">
            <div class="flex items-baseline justify-between border-b border-slate-200 dark:border-slate-800 pb-6">
              <div>
                <span class="text-xs text-slate-400 uppercase font-bold">Tarif indicatif</span>
                <div class="text-3xl font-extrabold text-brand-600 dark:text-brand-400 mt-1">${formatXOF(item.price)}</div>
              </div>
              <span class="text-sm font-semibold text-slate-500">/ ${item.priceUnit}</span>
            </div>

            <!-- Lender Card in Sidebar -->
            <div onclick="router.navigate('lenderProfile', {id: '${item.lenderId}'})" class="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 cursor-pointer hover:border-brand-500 border border-transparent transition-all">
              <img src="${item.lenderAvatar}" alt="${item.lenderName}" class="w-12 h-12 rounded-full object-cover">
              <div>
                <span class="block text-xs text-slate-400">Proposé par</span>
                <span class="font-bold text-sm block">${item.lenderName}</span>
                <span class="text-[10px] text-emerald-500 font-semibold"><i class="fa-solid fa-shield-check"></i> Loueur Professionnel</span>
              </div>
            </div>

            <button onclick="router.navigate('bookingCheckout', {id: '${item.id}'})" class="w-full py-4 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-base shadow-lg shadow-brand-500/25 transition-all text-center flex items-center justify-center gap-2">
              <i class="fa-solid fa-calendar-check"></i> Demander une réservation
            </button>

            <a href="${makeWhatsAppUrl((getLenderForListing(item) || {}).phone, `Bonjour, je suis intéressé(e) par votre matériel : ${item.title}. Est-il disponible à la date souhaitée ?`)}" target="_blank" rel="noopener noreferrer" class="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-lg shadow-emerald-500/25 transition-all text-center flex items-center justify-center gap-2">
              <i class="fa-brands fa-whatsapp text-lg"></i> Discuter sur WhatsApp
            </a>

            <div class="text-center text-xs text-slate-400 pt-2">
              <i class="fa-solid fa-circle-info text-emerald-500"></i> La demande reste à confirmer par le loueur. Paiement convenu directement avec lui.
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

// 4. LENDER PROFILE VIEW
function renderLenderProfileView(id) {
  const users = JSON.parse(localStorage.getItem('ef_users'));
  const lender = users.find(u => u.id === id) || { name: "Abidjan Sono & Event", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=250", company: "Abidjan Sono & Event", bio: "Professionnel de l'événementiel à Abidjan.", rating: 4.9, reviewsCount: 42, phone: "+225 0504030201" };
  const listings = JSON.parse(localStorage.getItem('ef_listings')).filter(l => l.lenderId === id);

  return `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <!-- Lender Header -->
      <div class="bg-white dark:bg-slate-900 p-8 sm:p-12 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-center gap-8">
        <img src="${lender.avatar}" alt="${lender.name}" class="w-32 h-32 rounded-full object-cover shadow-xl border-4 border-brand-500/20">
        <div class="space-y-3 text-center sm:text-left flex-grow">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 text-xs font-bold">
            <i class="fa-solid fa-shield-check"></i> Loueur Vérifié Abidjan
          </div>
          <h1 class="text-3xl font-extrabold">${lender.company || lender.name}</h1>
          <p class="text-slate-500 dark:text-slate-400 max-w-2xl text-sm leading-relaxed">${lender.bio || 'Professionnel passionné par la réussite de vos événements.'}</p>
          <div class="flex flex-wrap items-center justify-center sm:justify-start gap-6 pt-2 text-sm">
            <span class="flex items-center gap-1.5 text-amber-500 font-bold"><i class="fa-solid fa-star"></i> ${lender.rating || 4.9} (${lender.reviewsCount || 20} avis)</span>
            <span class="flex items-center gap-1.5 text-slate-500"><i class="fa-solid fa-box text-brand-500"></i> ${listings.length} annonces actives</span>
            <span class="flex items-center gap-1.5 text-slate-500"><i class="fa-solid fa-phone text-emerald-500"></i> ${lender.phone}</span>
          </div>
        </div>
      </div>

      <!-- Lender Listings -->
      <div class="space-y-6">
        <h2 class="text-2xl font-extrabold tracking-tight">Matériel proposé par ce loueur</h2>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
          ${listings.map(item => renderListingCard(item)).join('')}
        </div>
      </div>
    </div>
  `;
}

// 5. BOOKING CHECKOUT VIEW
function renderBookingCheckoutView(id) {
  const listings = JSON.parse(localStorage.getItem('ef_listings'));
  const item = listings.find(l => l.id === id);
  const currentUser = JSON.parse(localStorage.getItem('ef_currentUser'));

  if (!currentUser) {
    showToast('Veuillez vous connecter pour effectuer une réservation.', 'error');
    return renderLoginView();
  }

  return `
    <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div class="bg-white dark:bg-slate-900 p-8 sm:p-10 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl space-y-8">
        <div>
          <span class="text-xs font-bold text-brand-600 dark:text-brand-400 uppercase tracking-wider">Étape finale</span>
          <h1 class="text-3xl font-extrabold tracking-tight mt-1">Demande de réservation</h1>
          <p class="text-sm text-slate-500 mt-1">Remplissez les détails de votre événement pour confirmer la demande auprès du loueur.</p>
        </div>

        <!-- Summary Item -->
        <div class="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
          <img src="${item.image}" alt="${item.title}" class="w-20 h-20 rounded-xl object-cover">
          <div class="space-y-1">
            <span class="text-xs font-bold text-brand-600">${item.category}</span>
            <h3 class="font-bold text-base line-clamp-1">${item.title}</h3>
            <span class="text-sm font-extrabold text-slate-900 dark:text-white">${formatXOF(item.price)} / ${item.priceUnit}</span>
          </div>
        </div>

        <form onsubmit="handleBookingSubmit(event, '${item.id}')" class="space-y-6">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div class="space-y-2">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Date de début</label>
              <input type="date" id="startDate" value="${sessionStorage.getItem('ef_requestedDate') || ''}" min="${new Date().toISOString().slice(0, 10)}" required class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:border-brand-500">
            </div>
            <div class="space-y-2">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Date de fin</label>
              <input type="date" id="endDate" value="${sessionStorage.getItem('ef_requestedDate') || ''}" min="${new Date().toISOString().slice(0, 10)}" required class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:border-brand-500">
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div class="space-y-2">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Quantité</label>
              <input type="number" id="quantity" value="1" min="1" max="${item.stock}" required class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:border-brand-500">
            </div>
            <div class="space-y-2">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Votre Téléphone (WhatsApp)</label>
              <input type="tel" id="clientPhone" value="${currentUser.phone || ''}" placeholder="+225 07..." required class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:border-brand-500">
            </div>
          </div>

          <div class="space-y-2">
            <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Lieu de l'événement (commune/quartier)</label>
            <input type="text" id="eventLocation" placeholder="Ex. Yopougon, Niangon" required class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:border-brand-500">
          </div>

          <div class="p-6 rounded-2xl bg-brand-50 dark:bg-brand-950/40 border border-brand-200 dark:border-brand-900/50 space-y-2">
            <p class="text-sm font-bold text-brand-700 dark:text-brand-300">Tarif indicatif : ${formatXOF(item.price)} / ${item.priceUnit}</p>
            <p class="text-xs text-slate-500">Votre demande n'est pas encore une réservation confirmée. Le loueur confirmera la disponibilité, le prix total et les frais éventuels. Aucun paiement ne se fait sur le site.</p>
          </div>

          <div class="flex items-center justify-end gap-4">
            <button type="button" onclick="router.navigate('listingDetail', {id: '${item.id}'})" class="px-6 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 font-bold text-sm">Annuler</button>
            <button type="submit" class="px-8 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm shadow-lg shadow-brand-500/25">Confirmer la demande</button>
          </div>
        </form>
      </div>
    </div>
  `;
}

// 6. BOOKING CONFIRMATION VIEW
function renderBookingConfirmationView(bookingId) {
  const bookings = JSON.parse(localStorage.getItem('ef_bookings'));
  const booking = bookings.find(b => b.id === bookingId);

  if (!booking) {
    return `<div class="text-center py-32"><h2 class="text-2xl font-bold">Réservation introuvable</h2></div>`;
  }

  return `
    <div class="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-8">
      <div class="w-24 h-24 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-4xl mx-auto shadow-xl shadow-emerald-500/10">
        <i class="fa-solid fa-circle-check"></i>
      </div>

      <div class="space-y-3">
        <span class="text-xs font-bold text-emerald-600 uppercase tracking-wider">Demande transmise avec succès</span>
        <h1 class="text-3xl font-extrabold tracking-tight">Votre demande est enregistrée !</h1>
        <p class="text-slate-500 max-w-md mx-auto text-sm">Votre demande pour <strong>${booking.listingTitle}</strong> est enregistrée. La disponibilité et le prix final restent à confirmer par le loueur.</p>
      </div>

      <div class="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 text-left space-y-4">
        <div class="flex justify-between text-sm border-b border-slate-100 dark:border-slate-800 pb-3">
          <span class="text-slate-400">Référence</span>
          <span class="font-bold">#${booking.id}</span>
        </div>
        <div class="flex justify-between text-sm border-b border-slate-100 dark:border-slate-800 pb-3">
          <span class="text-slate-400">Période</span>
          <span class="font-bold">${booking.startDate} au ${booking.endDate}</span>
        </div>
        <div class="flex justify-between text-sm">
          <span class="text-slate-400">Quantité demandée</span>
          <span class="font-bold">${booking.quantity}</span>
        </div>
        <div class="flex justify-between text-sm">
          <span class="text-slate-400">Lieu de l'événement</span>
          <span class="font-bold">${booking.eventLocation || 'À confirmer'}</span>
        </div>
        <p class="text-xs text-slate-500">Le loueur doit confirmer la disponibilité et le prix final. Aucun paiement n'a été effectué sur le site.</p>
      </div>

      <div class="flex flex-col sm:flex-row items-center justify-center gap-4">
        <button onclick="router.navigate('clientDashboard')" class="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm shadow-lg shadow-brand-500/25">
          Voir mes réservations
        </button>
        <button onclick="router.navigate('home')" class="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 font-bold text-sm">
          Retour à l'accueil
        </button>
      </div>
    </div>
  `;
}

// 7. LOGIN VIEW
function renderLoginView() {
  return `
    <div class="max-w-md mx-auto px-4 py-20">
      <div class="bg-white dark:bg-slate-900 p-8 sm:p-10 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl space-y-8">
        <div class="text-center space-y-2">
          <div class="w-12 h-12 rounded-2xl bg-brand-600 text-white flex items-center justify-center text-xl mx-auto shadow-lg shadow-brand-500/25">
            <i class="fa-solid fa-champagne-glasses"></i>
          </div>
          <h1 class="text-2xl font-extrabold tracking-tight">Connexion à votre compte</h1>
          <p class="text-xs text-slate-500">Accédez à votre espace Événement Facile CI</p>
        </div>

        <form onsubmit="handleLogin(event)" class="space-y-5">
          <div class="space-y-2">
            <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Adresse Email</label>
            <input type="email" id="loginEmail" value="client@evenement.ci" required class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:border-brand-500">
          </div>
          <div class="space-y-2">
            <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Mot de passe</label>
            <input type="password" id="loginPassword" value="password123" required class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:border-brand-500">
          </div>

          <button type="submit" class="w-full py-3.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm shadow-lg shadow-brand-500/25">
            Se connecter
          </button>
        </form>

        <div class="text-center text-xs text-slate-500">
          Pas encore de compte ? <a href="#" onclick="router.navigate('register')" class="text-brand-600 dark:text-brand-400 font-bold hover:underline">S'inscrire</a>
        </div>
      </div>
    </div>
  `;
}

// 8. REGISTER VIEW
function renderRegisterView() {
  return `
    <div class="max-w-md mx-auto px-4 py-16">
      <div class="bg-white dark:bg-slate-900 p-8 sm:p-10 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl space-y-8">
        <div class="text-center space-y-2">
          <div class="w-12 h-12 rounded-2xl bg-brand-600 text-white flex items-center justify-center text-xl mx-auto shadow-lg shadow-brand-500/25">
            <i class="fa-solid fa-user-plus"></i>
          </div>
          <h1 class="text-2xl font-extrabold tracking-tight">Créer un compte</h1>
          <p class="text-xs text-slate-500">Rejoignez la communauté Événement Facile CI</p>
        </div>

        <form onsubmit="handleRegister(event)" class="space-y-5">
          <div class="space-y-2">
            <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Nom complet</label>
            <input type="text" id="regName" placeholder="Jean Kouassi" required class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:border-brand-500">
          </div>
          <div class="space-y-2">
            <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Adresse Email</label>
            <input type="email" id="regEmail" placeholder="jean@example.ci" required class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:border-brand-500">
          </div>
          <div class="space-y-2">
            <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Téléphone / WhatsApp</label>
            <input type="tel" id="regPhone" placeholder="+225 07..." required class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:border-brand-500">
          </div>
          <div class="space-y-2">
            <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Type de compte</label>
            <select id="regRole" class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:border-brand-500">
              <option value="client">Client (Je veux louer du matériel)</option>
              <option value="lender">Loueur Professionnel (Je loue mon matériel)</option>
            </select>
          </div>
          <div class="space-y-2">
            <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Mot de passe</label>
            <input type="password" id="regPassword" placeholder="••••••••" required class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:border-brand-500">
          </div>

          <button type="submit" class="w-full py-3.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm shadow-lg shadow-brand-500/25">
            S'inscrire
          </button>
        </form>

        <div class="text-center text-xs text-slate-500">
          Déjà un compte ? <a href="#" onclick="router.navigate('login')" class="text-brand-600 dark:text-brand-400 font-bold hover:underline">Se connecter</a>
        </div>
      </div>
    </div>
  `;
}

// 9. CLIENT DASHBOARD
function renderClientDashboardView() {
  const currentUser = JSON.parse(localStorage.getItem('ef_currentUser'));
  if (!currentUser) return renderLoginView();

  const bookings = JSON.parse(localStorage.getItem('ef_bookings')).filter(b => b.clientId === currentUser.id);

  return `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-8">
        <div>
          <span class="text-xs font-bold text-brand-600 dark:text-brand-400 uppercase tracking-wider">Espace Client</span>
          <h1 class="text-3xl font-extrabold tracking-tight mt-1">Bonjour, ${currentUser.name}</h1>
        </div>
        <button onclick="logout()" class="px-5 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 font-bold text-sm">Déconnexion</button>
      </div>

      <div class="space-y-6">
        <h2 class="text-2xl font-extrabold tracking-tight">Mes demandes de réservation (${bookings.length})</h2>

        ${bookings.length === 0 ? `
          <div class="bg-white dark:bg-slate-900 p-12 rounded-3xl border border-slate-200 dark:border-slate-800 text-center space-y-4">
            <div class="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-2xl text-slate-400 mx-auto"><i class="fa-solid fa-calendar-xmark"></i></div>
            <h3 class="font-bold text-lg">Aucune réservation en cours</h3>
            <p class="text-sm text-slate-500">Explorez le catalogue pour louer du matériel pour votre prochain événement.</p>
            <button onclick="router.navigate('catalog')" class="px-6 py-2.5 rounded-xl bg-brand-600 text-white font-bold text-sm">Explorer le catalogue</button>
          </div>
        ` : `
          <div class="grid grid-cols-1 gap-6">
            ${bookings.map(b => `
              <div class="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
                <div class="flex items-center gap-4 w-full md:w-auto">
                  <img src="${b.listingImage}" alt="${b.listingTitle}" class="w-20 h-20 rounded-2xl object-cover">
                  <div class="space-y-1">
                    <span class="text-xs font-bold text-brand-600">Réf : #${b.id}</span>
                    <h3 class="font-bold text-base line-clamp-1">${b.listingTitle}</h3>
                    <span class="text-xs text-slate-500"><i class="fa-solid fa-calendar"></i> ${b.startDate} au ${b.endDate}</span>
                  </div>
                </div>

                <div class="flex items-center justify-between md:justify-end gap-6 w-full md:w-auto pt-4 md:pt-0 border-t md:border-t-0 border-slate-100 dark:border-slate-800">
                  <div class="text-right">
                    <span class="block font-extrabold text-brand-600">${b.indicativePrice ? `${formatXOF(b.indicativePrice)} / ${b.priceUnit || 'unité'} (indicatif)` : 'Prix à confirmer'}</span>
                    <span class="inline-block px-3 py-1 rounded-full text-xs font-bold mt-1 ${b.status === 'confirmed' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50' : b.status === 'pending' ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/50' : b.status === 'cancelled' ? 'bg-rose-50 text-rose-600' : 'bg-slate-100 text-slate-600'}">
                      ${b.status === 'confirmed' ? 'Acceptée, détails à confirmer' : b.status === 'pending' ? 'En attente du loueur' : b.status === 'cancelled' ? 'Refusée / annulée' : 'Terminée'}
                    </span>
                  </div>
                  <a href="${makeWhatsAppUrl((getLenderForListing({ lenderId: b.lenderId }) || {}).phone, `Bonjour, je souhaite échanger au sujet de ma demande ${b.id} pour ${b.listingTitle}, prévue le ${b.startDate} à ${b.eventLocation || 'lieu à préciser'}.`)}" target="_blank" rel="noopener noreferrer" class="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-2">
                    <i class="fa-brands fa-whatsapp text-sm"></i> WhatsApp
                  </a>
                </div>
              </div>
            `).join('')}
          </div>
        `}
      </div>
    </div>
  `;
}

// 10. LENDER DASHBOARD
function renderLenderDashboardView() {
  const currentUser = JSON.parse(localStorage.getItem('ef_currentUser'));
  if (!currentUser || currentUser.role !== 'lender') return renderLoginView();

  const listings = JSON.parse(localStorage.getItem('ef_listings')).filter(l => l.lenderId === currentUser.id);
  const bookings = JSON.parse(localStorage.getItem('ef_bookings')).filter(b => b.lenderId === currentUser.id);

  return `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-8">
        <div>
          <span class="text-xs font-bold text-brand-600 dark:text-brand-400 uppercase tracking-wider">Espace Loueur Pro</span>
          <h1 class="text-3xl font-extrabold tracking-tight mt-1">Tableau de bord — ${currentUser.company || currentUser.name}</h1>
        </div>
        <button onclick="router.navigate('createListing')" class="px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm shadow-lg shadow-brand-500/25 flex items-center gap-2">
          <i class="fa-solid fa-plus"></i> Publier une annonce
        </button>
      </div>

      <!-- Stats Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div class="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-2">
          <span class="text-xs text-slate-400 uppercase font-bold">Annonces actives</span>
          <div class="text-3xl font-extrabold text-brand-600">${listings.length}</div>
        </div>
        <div class="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-2">
          <span class="text-xs text-slate-400 uppercase font-bold">Demandes reçues</span>
          <div class="text-3xl font-extrabold text-emerald-600">${bookings.length}</div>
        </div>
        <div class="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-2">
          <span class="text-xs text-slate-400 uppercase font-bold">Demandes à traiter</span>
          <div class="text-3xl font-extrabold text-indigo-600">${bookings.filter(b => b.status === 'pending').length}</div>
        </div>
      </div>

      <!-- Listings Management -->
      <div class="space-y-6">
        <div class="flex items-center justify-between">
          <h2 class="text-2xl font-extrabold tracking-tight">Mes annonces publiées</h2>
          <button onclick="router.navigate('createListing')" class="text-sm font-bold text-brand-600 hover:underline">Ajouter +</button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          ${listings.map(item => `
            <div class="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm flex flex-col justify-between">
              <div>
                <img src="${item.image}" alt="${item.title}" class="w-full h-40 object-cover">
                <div class="p-5 space-y-2">
                  <span class="text-xs font-bold text-brand-600">${item.category}</span>
                  <h3 class="font-bold text-base line-clamp-1">${item.title}</h3>
                  <div class="text-sm font-extrabold text-slate-900 dark:text-white">${formatXOF(item.price)} / ${item.priceUnit}</div>
                </div>
              </div>
              <div class="p-5 pt-0 flex items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800 mt-4">
                <button onclick="router.navigate('editListing', {id: '${item.id}'})" class="w-full py-2 rounded-xl bg-slate-100 dark:bg-slate-800 font-bold text-xs hover:bg-brand-50 hover:text-brand-600 transition-colors">Modifier</button>
                <button onclick="deleteListing('${item.id}')" class="w-full py-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 font-bold text-xs hover:bg-rose-100 transition-colors">Supprimer</button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <section class="space-y-6">
        <div>
          <h2 class="text-2xl font-extrabold tracking-tight">Demandes reçues (${bookings.length})</h2>
          <p class="text-sm text-slate-500 mt-1">Vérifiez vous-même la disponibilité, puis contactez le client pour confirmer le prix et les modalités.</p>
        </div>
        ${bookings.length === 0 ? `
          <div class="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 text-sm text-slate-500">Aucune demande reçue pour le moment.</div>
        ` : `
          <div class="space-y-4">
            ${bookings.map(b => `
              <article class="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                <div class="space-y-1">
                  <div class="font-bold">${b.listingTitle}</div>
                  <div class="text-sm text-slate-600 dark:text-slate-300">Client : ${b.clientName} · ${b.quantity} unité(s)</div>
                  <div class="text-sm text-slate-500">${b.startDate} au ${b.endDate} · ${b.eventLocation || 'Lieu à préciser'}</div>
                  <div class="text-xs text-amber-600 font-semibold">${b.status === 'pending' ? 'À traiter' : b.status === 'confirmed' ? 'Acceptée, à confirmer avec le client' : b.status === 'cancelled' ? 'Refusée / annulée' : 'Terminée'}</div>
                </div>
                <div class="flex flex-wrap gap-2">
                  <a href="${makeWhatsAppUrl(b.clientPhone, `Bonjour ${b.clientName}, je vous contacte au sujet de votre demande ${b.id} pour ${b.listingTitle} (${b.quantity} unité(s)), prévue le ${b.startDate} à ${b.eventLocation || 'lieu à préciser'}.`)}" target="_blank" rel="noopener noreferrer" class="px-4 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-xs"><i class="fa-brands fa-whatsapp mr-1"></i> Contacter le client</a>
                  ${b.status === 'pending' ? `
                    <button onclick="updateBookingStatus('${b.id}', 'confirmed')" class="px-4 py-2.5 rounded-xl bg-brand-600 text-white font-bold text-xs">Accepter la demande</button>
                    <button onclick="updateBookingStatus('${b.id}', 'cancelled')" class="px-4 py-2.5 rounded-xl bg-rose-50 text-rose-600 font-bold text-xs">Refuser</button>
                  ` : ''}
                </div>
              </article>
            `).join('')}
          </div>
        `}
      </section>
    </div>
  `;
}

// 11. CREATE LISTING VIEW
function renderCreateListingView() {
  const categories = JSON.parse(localStorage.getItem('ef_categories'));

  return `
    <div class="max-w-2xl mx-auto px-4 py-12">
      <div class="bg-white dark:bg-slate-900 p-8 sm:p-10 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl space-y-8">
        <div>
          <span class="text-xs font-bold text-brand-600 uppercase tracking-wider">Espace Loueur</span>
          <h1 class="text-3xl font-extrabold tracking-tight mt-1">Publier une nouvelle annonce</h1>
          <p class="text-sm text-slate-500 mt-1">Renseignez les détails du matériel que vous souhaitez louer à Abidjan.</p>
        </div>

        <form onsubmit="handleCreateListing(event)" class="space-y-5">
          <div class="space-y-2">
            <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Titre de l'annonce</label>
            <input type="text" id="listingTitle" placeholder="Ex: Pack Sonorisation JBL Pro 2000W" required class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:border-brand-500">
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div class="space-y-2">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Catégorie</label>
              <select id="listingCategory" class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:border-brand-500">
                ${categories.map(c => `<option value="${c.name}">${c.name}</option>`).join('')}
              </select>
            </div>
            <div class="space-y-2">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Localisation (Abidjan)</label>
              <input type="text" id="listingLocation" value="Cocody, Abidjan" required class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:border-brand-500">
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div class="space-y-2 sm:col-span-2">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Prix (FCFA)</label>
              <input type="number" id="listingPrice" placeholder="75000" required class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:border-brand-500">
            </div>
            <div class="space-y-2">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Unité</label>
              <select id="listingPriceUnit" class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:border-brand-500">
                <option value="jour">/ jour</option>
                <option value="événement">/ événement</option>
                <option value="unité / jour">/ unité / jour</option>
              </select>
            </div>
          </div>

          <div class="space-y-2">
            <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Quantité disponible (à confirmer pour chaque demande)</label>
            <input type="number" id="listingStock" min="1" value="1" required class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:border-brand-500">
          </div>

          <div class="space-y-2">
            <label class="text-xs font-bold uppercase tracking-wider text-slate-500">URL de l'image (Unsplash ou autre)</label>
            <input type="url" id="listingImage" placeholder="https://images.unsplash.com/..." required class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:border-brand-500">
          </div>

          <div class="space-y-2">
            <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Description détaillée</label>
            <textarea id="listingDescription" rows="4" placeholder="Décrivez votre matériel en détail..." required class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:border-brand-500"></textarea>
          </div>

          <div class="flex items-center justify-end gap-4">
            <button type="button" onclick="router.navigate('lenderDashboard')" class="px-6 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 font-bold text-sm">Annuler</button>
            <button type="submit" class="px-8 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm shadow-lg shadow-brand-500/25">Publier l'annonce</button>
          </div>
        </form>
      </div>
    </div>
  `;
}

// 12. EDIT LISTING VIEW
function renderEditListingView(id) {
  const listings = JSON.parse(localStorage.getItem('ef_listings'));
  const item = listings.find(l => l.id === id);
  const categories = JSON.parse(localStorage.getItem('ef_categories'));

  if (!item) return `<div class="text-center py-32">Annonce introuvable</div>`;

  return `
    <div class="max-w-2xl mx-auto px-4 py-12">
      <div class="bg-white dark:bg-slate-900 p-8 sm:p-10 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl space-y-8">
        <div>
          <span class="text-xs font-bold text-brand-600 uppercase tracking-wider">Espace Loueur</span>
          <h1 class="text-3xl font-extrabold tracking-tight mt-1">Modifier l'annonce</h1>
        </div>

        <form onsubmit="handleEditListing(event, '${item.id}')" class="space-y-5">
          <div class="space-y-2">
            <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Titre de l'annonce</label>
            <input type="text" id="editTitle" value="${item.title}" required class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:border-brand-500">
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div class="space-y-2">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Catégorie</label>
              <select id="editCategory" class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:border-brand-500">
                ${categories.map(c => `<option value="${c.name}" ${item.category === c.name ? 'selected' : ''}>${c.name}</option>`).join('')}
              </select>
            </div>
            <div class="space-y-2">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Localisation</label>
              <input type="text" id="editLocation" value="${item.location}" required class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:border-brand-500">
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div class="space-y-2 sm:col-span-2">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Prix (FCFA)</label>
              <input type="number" id="editPrice" value="${item.price}" required class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:border-brand-500">
            </div>
            <div class="space-y-2">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Unité</label>
              <input type="text" id="editPriceUnit" value="${item.priceUnit}" required class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:border-brand-500">
            </div>
          </div>

          <div class="space-y-2">
            <label class="text-xs font-bold uppercase tracking-wider text-slate-500">URL de l'image</label>
            <input type="url" id="editImage" value="${item.image}" required class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:border-brand-500">
          </div>

          <div class="space-y-2">
            <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Description</label>
            <textarea id="editDescription" rows="4" required class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:border-brand-500">${item.description}</textarea>
          </div>

          <div class="flex items-center justify-end gap-4">
            <button type="button" onclick="router.navigate('lenderDashboard')" class="px-6 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 font-bold text-sm">Annuler</button>
            <button type="submit" class="px-8 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm shadow-lg shadow-brand-500/25">Enregistrer</button>
          </div>
        </form>
      </div>
    </div>
  `;
}

// 13. ADMIN VIEW
function renderAdminView() {
  const users = JSON.parse(localStorage.getItem('ef_users'));
  const listings = JSON.parse(localStorage.getItem('ef_listings'));
  const bookings = JSON.parse(localStorage.getItem('ef_bookings'));

  return `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div class="border-b border-slate-200 dark:border-slate-800 pb-8 flex items-center justify-between">
        <div>
          <span class="text-xs font-bold text-brand-600 uppercase tracking-wider">Administration Générale</span>
          <h1 class="text-3xl font-extrabold tracking-tight mt-1">Supervision de la Plateforme</h1>
        </div>
        <div class="px-4 py-2 rounded-full bg-brand-50 dark:bg-brand-950/50 text-brand-600 text-xs font-bold">Mode Administrateur</div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div class="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-2">
          <span class="text-xs text-slate-400 uppercase font-bold">Utilisateurs inscrits</span>
          <div class="text-3xl font-extrabold text-brand-600">${users.length}</div>
        </div>
        <div class="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-2">
          <span class="text-xs text-slate-400 uppercase font-bold">Annonces totales</span>
          <div class="text-3xl font-extrabold text-emerald-600">${listings.length}</div>
        </div>
        <div class="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-2">
          <span class="text-xs text-slate-400 uppercase font-bold">Réservations globales</span>
          <div class="text-3xl font-extrabold text-indigo-600">${bookings.length}</div>
        </div>
      </div>

      <div class="space-y-6">
        <h2 class="text-2xl font-extrabold tracking-tight">Liste des Utilisateurs</h2>
        <div class="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
          <table class="w-full text-left border-collapse text-sm">
            <thead>
              <tr class="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th class="p-4">Utilisateur</th>
                <th class="p-4">Email</th>
                <th class="p-4">Rôle</th>
                <th class="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              ${users.map(u => `
                <tr class="border-b border-slate-100 dark:border-slate-800">
                  <td class="p-4 flex items-center gap-3">
                    <img src="${u.avatar}" class="w-8 h-8 rounded-full object-cover">
                    <span class="font-bold">${u.name}</span>
                  </td>
                  <td class="p-4 text-slate-500">${u.email}</td>
                  <td class="p-4"><span class="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 capitalize">${u.role}</span></td>
                  <td class="p-4 text-right">
                    <button onclick="deleteUser('${u.id}')" class="text-rose-600 hover:underline font-bold text-xs">Supprimer</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

// 14. FAQ VIEW
function renderFaqView() {
  return `
    <div class="max-w-4xl mx-auto px-4 py-16 space-y-10">
      <div class="text-center space-y-3">
        <span class="text-xs font-bold text-brand-600 uppercase tracking-wider">Centre d'aide</span>
        <h1 class="text-4xl font-extrabold tracking-tight">Foire Aux Questions (FAQ)</h1>
        <p class="text-slate-500">Tout ce que vous devez savoir sur la location de matériel événementiel à Abidjan.</p>
      </div>

      <div class="space-y-4">
        <div class="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
          <h3 class="font-bold text-lg">Comment réserver du matériel sur Événement Facile CI ?</h3>
          <p class="text-sm text-slate-500 leading-relaxed">Parcourez notre catalogue, choisissez le matériel souhaité, indiquez vos dates de location et validez votre demande en un clic. Le loueur vous contactera directement pour finaliser les détails.</p>
        </div>
        <div class="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
          <h3 class="font-bold text-lg">Le paiement s'effectue-t-il en ligne ?</h3>
          <p class="text-sm text-slate-500 leading-relaxed">Non, aucun paiement en ligne n'est requis sur la plateforme. Vous réglez directement le loueur professionnel par Mobile Money (Orange, MTN, Moov) ou en espèces selon ses modalités.</p>
        </div>
        <div class="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
          <h3 class="font-bold text-lg">Comment devenir loueur sur la plateforme ?</h3>
          <p class="text-sm text-slate-500 leading-relaxed">Inscrivez-vous en choisissant le profil "Loueur Professionnel". Vous pourrez immédiatement publier vos annonces de sonorisation, chaises, chapiteaux et gérer vos demandes.</p>
        </div>
      </div>
    </div>
  `;
}

// 15. CGU VIEW
function renderCguView() {
  return `
    <div class="max-w-4xl mx-auto px-4 py-16 space-y-8">
      <h1 class="text-3xl font-extrabold tracking-tight">Conditions Générales d'Utilisation (CGU)</h1>
      <p class="text-sm text-slate-500">Dernière mise à jour : Mars 2026</p>
      <div class="space-y-6 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
        <p>Bienvenue sur Événement Facile CI. En accédant à notre plateforme, vous acceptez les présentes CGU. La plateforme met en relation des loueurs professionnels de matériel événementiel et des clients à Abidjan et en Côte d'Ivoire.</p>
        <h3 class="font-bold text-lg text-slate-900 dark:text-white">1. Objet de la plateforme</h3>
        <p>Événement Facile CI est un service de mise en relation frontend. Les transactions financières et la livraison du matériel sont gérées directement entre le client et le loueur partenaire.</p>
        <h3 class="font-bold text-lg text-slate-900 dark:text-white">2. Responsabilité</h3>
        <p>La plateforme ne saurait être tenue responsable des litiges relatifs à la casse, au retard de livraison ou au non-respect des engagements entre loueurs et clients.</p>
      </div>
    </div>
  `;
}

// 16. PRIVACY VIEW
function renderPrivacyView() {
  return `
    <div class="max-w-4xl mx-auto px-4 py-16 space-y-8">
      <h1 class="text-3xl font-extrabold tracking-tight">Politique de Confidentialité</h1>
      <p class="text-sm text-slate-500">Dernière mise à jour : Mars 2026</p>
      <div class="space-y-6 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
        <p>Événement Facile CI attache une grande importance à la protection de vos données personnelles.</p>
        <h3 class="font-bold text-lg text-slate-900 dark:text-white">1. Collecte des données</h3>
        <p>Les données collectées (nom, email, téléphone) sont stockées localement dans votre navigateur (LocalStorage) dans le cadre de cette démonstration frontend et ne sont jamais revendues à des tiers.</p>
      </div>
    </div>
  `;
}

// ==================== EVENT HANDLERS & ACTIONS ====================

function handleHeroSearch() {
  const keyword = document.getElementById('searchKeyword').value;
  const category = document.getElementById('searchCategory').value;
  const location = document.getElementById('searchLocation').value;
  const date = document.getElementById('searchDate').value;
  const quantity = document.getElementById('searchQuantity').value;
  if (date) sessionStorage.setItem('ef_requestedDate', date);
  else sessionStorage.removeItem('ef_requestedDate');
  router.navigate('catalog', { keyword, category, location, date, quantity });
}

function applyFilters() {
  const keyword = document.getElementById('catalogSearch').value;
  const category = document.getElementById('catalogCategory').value;
  const location = document.getElementById('catalogLocation').value;
  const date = document.getElementById('catalogDate').value;
  const quantity = document.getElementById('catalogQuantity').value;
  if (date) sessionStorage.setItem('ef_requestedDate', date);
  else sessionStorage.removeItem('ef_requestedDate');
  router.navigate('catalog', { keyword, category, location, date, quantity });
}

function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value;
  const users = JSON.parse(localStorage.getItem('ef_users'));
  const user = users.find(u => u.email === email) || users[0];

  localStorage.setItem('ef_currentUser', JSON.stringify(user));
  showToast(`Bienvenue, ${user.name} !`, 'success');
  router.navigate(user.role === 'lender' ? 'lenderDashboard' : user.role === 'admin' ? 'admin' : 'clientDashboard');
}

function handleRegister(e) {
  e.preventDefault();
  const name = document.getElementById('regName').value;
  const email = document.getElementById('regEmail').value;
  const phone = document.getElementById('regPhone').value.trim();
  const role = document.getElementById('regRole').value;

  const users = JSON.parse(localStorage.getItem('ef_users'));
  const newUser = {
    id: 'u_' + Date.now(),
    name,
    email,
    role,
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=250',
    phone,
    company: role === 'lender' ? name + ' Location' : undefined
  };

  users.push(newUser);
  localStorage.setItem('ef_users', JSON.stringify(users));
  localStorage.setItem('ef_currentUser', JSON.stringify(newUser));

  showToast('Compte créé avec succès !', 'success');
  router.navigate(role === 'lender' ? 'lenderDashboard' : 'clientDashboard');
}

function handleBookingSubmit(e, listingId) {
  e.preventDefault();
  const listings = JSON.parse(localStorage.getItem('ef_listings'));
  const item = listings.find(l => l.id === listingId);
  const currentUser = JSON.parse(localStorage.getItem('ef_currentUser'));

  const startDate = document.getElementById('startDate').value;
  const endDate = document.getElementById('endDate').value;
  const quantity = parseInt(document.getElementById('quantity').value);
  const eventLocation = document.getElementById('eventLocation').value.trim();

  if (new Date(endDate) < new Date(startDate)) {
    showToast('La date de fin doit être égale ou postérieure à la date de début.', 'error');
    return;
  }
  if (quantity > Number(item.stock || 0)) {
    showToast('La quantité demandée dépasse le stock indicatif. Contactez le loueur pour vérifier.', 'error');
    return;
  }

  const bookings = JSON.parse(localStorage.getItem('ef_bookings'));
  const newBooking = {
    id: 'b_' + Date.now(),
    listingId: item.id,
    listingTitle: item.title,
    listingImage: item.image,
    clientId: currentUser.id,
    clientName: currentUser.name,
    clientPhone: document.getElementById('clientPhone').value,
    lenderId: item.lenderId,
    startDate,
    endDate,
    quantity,
    eventLocation,
    indicativePrice: item.price,
    priceUnit: item.priceUnit,
    status: 'pending',
    createdAt: new Date().toISOString().split('T')[0]
  };

  bookings.push(newBooking);
  localStorage.setItem('ef_bookings', JSON.stringify(bookings));

  showToast('Demande de réservation enregistrée !', 'success');
  router.navigate('bookingConfirmation', { bookingId: newBooking.id });
}

function updateBookingStatus(bookingId, status) {
  const bookings = JSON.parse(localStorage.getItem('ef_bookings') || '[]');
  const booking = bookings.find(item => item.id === bookingId);
  const currentUser = JSON.parse(localStorage.getItem('ef_currentUser') || 'null');
  if (!booking || !currentUser || booking.lenderId !== currentUser.id) {
    showToast('Cette demande ne peut pas être modifiée depuis ce compte.', 'error');
    return;
  }
  booking.status = status;
  localStorage.setItem('ef_bookings', JSON.stringify(bookings));
  showToast(status === 'confirmed' ? 'Demande acceptée. Contactez le client pour confirmer les détails.' : 'Demande refusée.', 'info');
  router.navigate('lenderDashboard');
}

function handleCreateListing(e) {
  e.preventDefault();
  const currentUser = JSON.parse(localStorage.getItem('ef_currentUser'));

  const listings = JSON.parse(localStorage.getItem('ef_listings'));
  const newListing = {
    id: 'l_' + Date.now(),
    title: document.getElementById('listingTitle').value,
    category: document.getElementById('listingCategory').value,
    price: parseInt(document.getElementById('listingPrice').value),
    priceUnit: document.getElementById('listingPriceUnit').value,
    location: document.getElementById('listingLocation').value,
    image: document.getElementById('listingImage').value,
    description: document.getElementById('listingDescription').value,
    lenderId: currentUser.id,
    lenderName: currentUser.company || currentUser.name,
    lenderAvatar: currentUser.avatar,
    rating: 5.0,
    reviewsCount: 1,
    stock: Math.max(1, parseInt(document.getElementById('listingStock').value, 10) || 1),
    features: ["Matériel professionnel", "Testé et vérifié", "Prêt à l'emploi"]
  };

  listings.unshift(newListing);
  localStorage.setItem('ef_listings', JSON.stringify(listings));

  showToast('Annonce publiée avec succès !', 'success');
  router.navigate('lenderDashboard');
}

function handleEditListing(e, id) {
  e.preventDefault();
  let listings = JSON.parse(localStorage.getItem('ef_listings'));
  const index = listings.findIndex(l => l.id === id);

  if (index !== -1) {
    listings[index] = {
      ...listings[index],
      title: document.getElementById('editTitle').value,
      category: document.getElementById('editCategory').value,
      price: parseInt(document.getElementById('editPrice').value),
      priceUnit: document.getElementById('editPriceUnit').value,
      location: document.getElementById('editLocation').value,
      image: document.getElementById('editImage').value,
      description: document.getElementById('editDescription').value,
    };
    localStorage.setItem('ef_listings', JSON.stringify(listings));
    showToast('Annonce modifiée avec succès !', 'success');
    router.navigate('lenderDashboard');
  }
}

function deleteListing(id) {
  if (confirm('Voulez-vous vraiment supprimer cette annonce ?')) {
    let listings = JSON.parse(localStorage.getItem('ef_listings'));
    listings = listings.filter(l => l.id !== id);
    localStorage.setItem('ef_listings', JSON.stringify(listings));
    showToast('Annonce supprimée.', 'info');
    router.navigate('lenderDashboard');
  }
}

function deleteUser(id) {
  if (confirm('Voulez-vous supprimer cet utilisateur ?')) {
    let users = JSON.parse(localStorage.getItem('ef_users'));
    users = users.filter(u => u.id !== id);
    localStorage.setItem('ef_users', JSON.stringify(users));
    showToast('Utilisateur supprimé.', 'info');
    router.navigate('admin');
  }
}

// Initial Load
window.addEventListener('DOMContentLoaded', () => {
  router.navigate('home');
});
