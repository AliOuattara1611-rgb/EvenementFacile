// ==================== INITIAL DATASET (DEMO) ====================

const initialData = {
  users: [
    {
      id: "u1",
      name: "Kouassi Jean",
      email: "client@evenement.ci",
      role: "client",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250",
      phone: "+225 0708091011"
    },
    {
      id: "u2",
      name: "Abidjan Sono & Event",
      email: "loueur@evenement.ci",
      role: "lender",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=250",
      phone: "+225 0504030201",
      company: "Abidjan Sono & Event",
      bio: "Spécialiste de la sonorisation professionnelle et des jeux de lumière haut de gamme à Abidjan depuis 8 ans.",
      rating: 4.9,
      reviewsCount: 42
    },
    {
      id: "u3",
      name: "Admin Principal",
      email: "admin@evenement.ci",
      role: "admin",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=250",
      phone: "+225 0101010101"
    }
  ],

  categories: [
    { id: "c1", name: "Sonorisation", icon: "fa-volume-high", count: 12 },
    { id: "c2", name: "Éclairage & Scène", icon: "fa-lightbulb", count: 8 },
    { id: "c3", name: "Tentes & Chapiteaux", icon: "fa-tent", count: 6 },
    { id: "c4", name: "Mobilier & Chaises", icon: "fa-chair", count: 15 },
    { id: "c5", name: "Décoration & Fleurs", icon: "fa-ring", count: 9 },
    { id: "c6", name: "Multimédia & Vidéo", icon: "fa-tv", count: 7 }
  ],

  listings: [
    {
      id: "l1",
      title: "Pack Sonorisation JBL Pro 2000W + Micros sans fil",
      category: "Sonorisation",
      price: 75000,
      priceUnit: "jour",
      location: "Cocody, Abidjan",
      image: "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&q=80&w=800",
      description: "Système de son complet idéal pour mariages, anniversaires et cocktails jusqu'à 300 personnes. Inclut 2 enceintes JBL actives, une table de mixage Pioneer et 2 micros Shure sans fil.",
      lenderId: "u2",
      lenderName: "Abidjan Sono & Event",
      lenderAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=250",
      rating: 4.9,
      reviewsCount: 28,
      stock: 4,
      features: ["Puissance 2000W RMS", "Bluetooth & USB", "2 Micros inclus", "Installation possible"]
    },
    {
      id: "l2",
      title: "Chapiteau Blanc Cristal 10x15m (150 places assises)",
      category: "Tentes & Chapiteaux",
      price: 250000,
      priceUnit: "événement",
      location: "Marcory, Abidjan",
      image: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&q=80&w=800",
      description: "Magnifique chapiteau blanc imperméable avec parois transparentes. Idéal pour mariages prestigieux, galas et séminaires en plein air. Montage et démontage pris en charge par nos équipes.",
      lenderId: "u2",
      lenderName: "Abidjan Sono & Event",
      lenderAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=250",
      rating: 4.8,
      reviewsCount: 15,
      stock: 2,
      features: ["Structure robuste", "Bâche anti-UV", "Montage inclus", "Éclairage LED intégré"]
    },
    {
      id: "l3",
      title: "Chaises Napoléon III Dorées + Housses de luxe",
      category: "Mobilier & Chaises",
      price: 1500,
      priceUnit: "unité / jour",
      location: "Plateau, Abidjan",
      image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&q=80&w=800",
      description: "Chaises Napoléon III élégantes finition dorée avec coussin blanc moelleux. Le choix incontournable pour un mariage chic ou une cérémonie officielle mémorable.",
      lenderId: "u2",
      lenderName: "Abidjan Sono & Event",
      lenderAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=250",
      rating: 5.0,
      reviewsCount: 39,
      stock: 250,
      features: ["Design prestigieux", "Coussin grand confort", "Empilable", "État impeccable"]
    },
    {
      id: "l4",
      title: "Projecteur Laser & Lyres LED RGB (Pack DJ Soirée)",
      category: "Éclairage & Scène",
      price: 60000,
      priceUnit: "jour",
      location: "Yopougon, Abidjan",
      image: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&q=80&w=800",
      description: "Donnez vie à votre piste de danse avec ce pack de 4 lyres LED mobiles, stroboscopes et machine à fumée lourde. Effet boîte de nuit garanti !",
      lenderId: "u2",
      lenderName: "Abidjan Sono & Event",
      lenderAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=250",
      rating: 4.7,
      reviewsCount: 19,
      stock: 5,
      features: ["Contrôle DMX", "Mode automatique musical", "Machine à fumée offerte", "Effets spectaculaires"]
    },
    {
      id: "l5",
      title: "Arche Florale Mariage Sur Mesure + Allée Royale",
      category: "Décoration & Fleurs",
      price: 120000,
      priceUnit: "événement",
      location: "Cocody Riviera, Abidjan",
      image: "https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&q=80&w=800",
      description: "Sublime arche de fleurs artificielles haut de gamme aux teintes blanches et poudrées, accompagnée de 10 bornes florales pour marquer l'entrée des mariés.",
      lenderId: "u2",
      lenderName: "Abidjan Sono & Event",
      lenderAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=250",
      rating: 4.9,
      reviewsCount: 12,
      stock: 3,
      features: ["Fleurs haut de gamme", "Installation sur site", "Design sur mesure", "Effet waouh garanti"]
    },
    {
      id: "l6",
      title: "Écran Géant LED P3.9 Extérieur (3x2 mètres)",
      category: "Multimédia & Vidéo",
      price: 180000,
      priceUnit: "jour",
      location: "Marcory Zone 4, Abidjan",
      image: "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&q=80&w=800",
      description: "Écran LED haute luminosité pour retransmissions de matchs, clips vidéo de mariage ou présentations d'entreprise en plein jour.",
      lenderId: "u2",
      lenderName: "Abidjan Sono & Event",
      lenderAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=250",
      rating: 4.9,
      reviewsCount: 8,
      stock: 2,
      features: ["Haute luminosité soleil", "Processeur vidéo pro", "Technicien sur place", "Câblage complet"]
    }
  ],

  bookings: [
    {
      id: "b1",
      listingId: "l1",
      listingTitle: "Pack Sonorisation JBL Pro 2000W + Micros sans fil",
      listingImage: "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&q=80&w=800",
      clientId: "u1",
      clientName: "Kouassi Jean",
      clientPhone: "+225 0708091011",
      lenderId: "u2",
      startDate: "2026-04-12",
      endDate: "2026-04-13",
      quantity: 1,
      totalPrice: 150000,
      status: "confirmed", // pending, confirmed, completed, cancelled
      createdAt: "2026-03-30"
    },
    {
      id: "b2",
      listingId: "l3",
      listingTitle: "Chaises Napoléon III Dorées + Housses de luxe",
      listingImage: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&q=80&w=800",
      clientId: "u1",
      clientName: "Kouassi Jean",
      clientPhone: "+225 0708091011",
      lenderId: "u2",
      startDate: "2026-05-01",
      endDate: "2026-05-02",
      quantity: 50,
      totalPrice: 75000,
      status: "pending",
      createdAt: "2026-03-31"
    }
  ]
};

// Initialize LocalStorage if empty
function initStorage() {
  if (!localStorage.getItem('ef_users')) {
    localStorage.setItem('ef_users', JSON.stringify(initialData.users));
  }
  if (!localStorage.getItem('ef_categories')) {
    localStorage.setItem('ef_categories', JSON.stringify(initialData.categories));
  }
  if (!localStorage.getItem('ef_listings')) {
    localStorage.setItem('ef_listings', JSON.stringify(initialData.listings));
  }
  if (!localStorage.getItem('ef_bookings')) {
    localStorage.setItem('ef_bookings', JSON.stringify(initialData.bookings));
  }
  if (!localStorage.getItem('ef_currentUser')) {
    // Default logged in as client
    localStorage.setItem('ef_currentUser', JSON.stringify(initialData.users[0]));
  }
}

initStorage();
