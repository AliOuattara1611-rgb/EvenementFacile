// ==================== UI HELPERS & TOASTS ====================

function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');

  let bgClass = 'bg-emerald-600 text-white';
  let icon = 'fa-circle-check';
  if (type === 'error') {
    bgClass = 'bg-rose-600 text-white';
    icon = 'fa-triangle-exclamation';
  } else if (type === 'info') {
    bgClass = 'bg-brand-600 text-white';
    icon = 'fa-circle-info';
  }

  toast.className = `pointer-events-auto flex items-center gap-3 px-4 py-3.5 rounded-2xl shadow-xl ${bgClass} font-medium text-sm animate-fade-in transition-all duration-300`;
  toast.innerHTML = `
    <i class="fa-solid ${icon} text-lg"></i>
    <span class="flex-grow">${message}</span>
    <button onclick="this.parentElement.remove()" class="text-white/80 hover:text-white"><i class="fa-solid fa-xmark"></i></button>
  `;

  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

function formatXOF(amount) {
  return new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';
}

function toggleDarkMode() {
  document.documentElement.classList.toggle('dark');
  const isDark = document.documentElement.classList.contains('dark');
  localStorage.setItem('ef_darkMode', isDark);
}

// Check saved theme
if (localStorage.getItem('ef_darkMode') === 'true') {
  document.documentElement.classList.add('dark');
}

function toggleMobileMenu() {
  const menu = document.getElementById('mobileMenu');
  menu.classList.toggle('hidden');
}

// Render dynamic Auth buttons in header & mobile drawer
function renderHeaderAuth() {
  const currentUser = JSON.parse(localStorage.getItem('ef_currentUser'));
  const container = document.getElementById('authHeaderContainer');
  const mobileContainer = document.getElementById('mobileAuthContainer');

  if (!container) return;

  if (currentUser) {
    let dashboardRoute = 'clientDashboard';
    if (currentUser.role === 'lender') dashboardRoute = 'lenderDashboard';
    if (currentUser.role === 'admin') dashboardRoute = 'admin';

    container.innerHTML = `
      <div class="relative group">
        <button class="flex items-center gap-2.5 pl-2 pr-4 py-1.5 rounded-full border border-slate-200 dark:border-slate-800 hover:border-brand-500 transition-colors bg-white dark:bg-slate-900 shadow-sm">
          <img src="${currentUser.avatar}" alt="${currentUser.name}" class="w-8 h-8 rounded-full object-cover">
          <div class="text-left hidden sm:block">
            <span class="block text-xs font-bold leading-none">${currentUser.name}</span>
            <span class="text-[10px] text-slate-500 dark:text-slate-400 capitalize">${currentUser.role}</span>
          </div>
          <i class="fa-solid fa-chevron-down text-xs text-slate-400 ml-1"></i>
        </button>

        <!-- Dropdown menu -->
        <div class="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 py-2 hidden group-hover:block z-50 animate-fade-in">
          <div class="px-4 py-2 border-b border-slate-100 dark:border-slate-800">
            <span class="block text-xs text-slate-400">Connecté en tant que</span>
            <span class="font-bold text-sm truncate block">${currentUser.email}</span>
          </div>
          <a href="#" onclick="router.navigate('${dashboardRoute}')" class="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-slate-50 dark:hover:bg-slate-800 font-medium">
            <i class="fa-solid fa-gauge text-brand-500 w-5"></i> Mon Tableau de bord
          </a>
          ${currentUser.role === 'lender' ? `
            <a href="#" onclick="router.navigate('createListing')" class="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-slate-50 dark:hover:bg-slate-800 font-medium">
              <i class="fa-solid fa-plus text-emerald-500 w-5"></i> Publier une annonce
            </a>
          ` : ''}
          ${currentUser.role === 'admin' ? `
            <a href="#" onclick="router.navigate('admin')" class="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-slate-50 dark:hover:bg-slate-800 font-medium text-brand-500">
              <i class="fa-solid fa-shield-halved w-5"></i> Administration
            </a>
          ` : ''}
          <div class="border-t border-slate-100 dark:border-slate-800 my-1"></div>
          <a href="#" onclick="switchDemoUser()" class="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400">
            <i class="fa-solid fa-users-gear w-5"></i> Basculer (Client/Loueur/Admin)
          </a>
          <a href="#" onclick="logout()" class="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-rose-50 dark:hover:bg-rose-950/30 text-rose-600">
            <i class="fa-solid fa-right-from-bracket w-5"></i> Déconnexion
          </a>
        </div>
      </div>
    `;

    if (mobileContainer) {
      mobileContainer.innerHTML = `
        <div class="flex items-center gap-3 px-4 py-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl mb-2">
          <img src="${currentUser.avatar}" alt="${currentUser.name}" class="w-10 h-10 rounded-full object-cover">
          <div>
            <span class="block font-bold text-sm">${currentUser.name}</span>
            <span class="text-xs text-slate-500 dark:text-slate-400 capitalize">${currentUser.role}</span>
          </div>
        </div>
        <button onclick="router.navigate('${dashboardRoute}'); toggleMobileMenu();" class="w-full text-left px-4 py-3 rounded-xl bg-brand-50 dark:bg-brand-950/40 text-brand-600 dark:text-brand-400 font-semibold flex items-center gap-3">
          <i class="fa-solid fa-gauge"></i> Tableau de bord
        </button>
        <button onclick="switchDemoUser(); toggleMobileMenu();" class="w-full text-left px-4 py-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 font-medium flex items-center gap-3">
          <i class="fa-solid fa-users-gear"></i> Basculer de compte
        </button>
        <button onclick="logout(); toggleMobileMenu();" class="w-full text-left px-4 py-3 rounded-xl text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 font-medium flex items-center gap-3">
          <i class="fa-solid fa-right-from-bracket"></i> Déconnexion
        </button>
      `;
    }

  } else {
    container.innerHTML = `
      <button onclick="router.navigate('login')" class="text-sm font-semibold px-4 py-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors">Connexion</button>
      <button onclick="router.navigate('register')" class="text-sm font-semibold px-5 py-2.5 rounded-full bg-brand-600 hover:bg-brand-700 text-white shadow-lg shadow-brand-500/25 transition-all duration-200">Inscription</button>
    `;

    if (mobileContainer) {
      mobileContainer.innerHTML = `
        <button onclick="router.navigate('login'); toggleMobileMenu();" class="w-full text-center px-4 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 font-semibold mb-2">Connexion</button>
        <button onclick="router.navigate('register'); toggleMobileMenu();" class="w-full text-center px-4 py-3 rounded-xl bg-brand-600 text-white font-semibold">Inscription</button>
      `;
    }
  }
}

function logout() {
  localStorage.removeItem('ef_currentUser');
  showToast('Déconnexion réussie.', 'info');
  router.navigate('home');
  renderHeaderAuth();
}

function switchDemoUser() {
  const users = JSON.parse(localStorage.getItem('ef_users'));
  const current = JSON.parse(localStorage.getItem('ef_currentUser'));

  let nextIndex = 0;
  if (current) {
    const currentIndex = users.findIndex(u => u.id === current.id);
    nextIndex = (currentIndex + 1) % users.length;
  }

  localStorage.setItem('ef_currentUser', JSON.stringify(users[nextIndex]));
  showToast(`Compte basculé : ${users[nextIndex].name} (${users[nextIndex].role})`, 'success');
  renderHeaderAuth();
  router.navigate(router.currentRoute);
}
