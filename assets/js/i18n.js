/**
 * ======================================================================
 * KOURI — Internationalization & Currency Engine (i18n.js)
 * Languages: Haitian Creole ('ht' - default), French ('fr'), English ('en')
 * Currency: HTG (primary) + USD display option
 * ======================================================================
 */

const DICTIONARY = {
  ht: {
    // Brand & Meta
    app_name: "KOURI +",
    tagline: "Transpò rapid, fyab e an sekirite nan Ayiti",
    designed_by: "Designed by Cvisual",
    
    // Navbar & Common
    nav_home: "Akèy",
    nav_trips: "Kous mwen",
    nav_subscription: "Abònman",
    nav_wallet: "Bous",
    nav_account: "Kont mwen",
    nav_driver_portal: "Espas Chofè",
    nav_admin: "Administrasyon",
    nav_login: "Konekte",
    nav_register: "Enskri",
    nav_logout: "Dekonekte",
    
    // Actions
    action_confirm: "Konfime",
    action_cancel: "Anile",
    action_save: "Anrejistre",
    action_delete: "Efase",
    action_retry: "Re-eseye",
    action_search: "Chèche",
    action_close: "Fèmen",
    action_back: "Retounen",
    action_next: "Swivan",
    action_copy: "Kopye",
    btn_continue_vehicles: "Kontinye nan Chwa Machin",
    trip_code_help: "Chofè a pap ka kòmanse kous la san kòd sa a.",

    // Landing Page
    hero_title: "Chak deplasman ou vin pi senp, rapid e an sekirite.",
    hero_subtitle: "Kòmande yon kous fasilman nan Pòtoprens ak tout Ayiti, oswa rantre kòm chofè patnè pou ogmante revni ou.",
    btn_book_ride: "Kòmande yon kous",
    btn_become_driver: "Vin yon chofè",
    features_title: "Poukisa chwazi KOURI +?",
    feature_1_title: "Kous san entènèt (Mòd Ofline)",
    feature_1_desc: "Depi chofè a pran w, kous la kontinye fonksyone epi konfime menm lè rezo tonbe.",
    feature_2_title: "Pri Klè & Transparan",
    feature_2_desc: "Pa gen sipriz. Pri a fiks oswa kalkile avan ou monte, peyab an Goud, MonCash oswa NatCash.",
    feature_3_title: "Abònman ak Chofè Dedye",
    feature_3_desc: "Fè yon abònman pou wout travay ou oswa lekòl timoun yo ak yon chofè verifye pèsonèlman.",
    pricing_teaser_title: "Opsyon machin ki adapte a bezwen ou",
    safety_title: "Sekirite ou se priyorite absoli nou",
    safety_desc: "Bouton SOS dirèk, pataj wout an dirèk ak fanmi ou, epi kòd verifikasyon 6 chif avan demaraj.",
    install_pwa_title: "Enstale aplikasyon KOURI sou telefòn ou",
    install_pwa_desc: "Aksè rapid san pase nan App Store. Travay pi vit epi itilize mwens done.",
    btn_install: "Enstale KOURI",

    // Rider Booking
    where_to: "Ki kote ou prale?",
    pickup_location: "Kote pou pran w lan",
    destination_location: "Destinasyon ou",
    saved_places: "Kote ou anrejistre",
    recent_places: "Kote ou fèk ale",
    choose_vehicle: "Chwazi kategori machin",
    estimated_arrival: "Rive estime",
    price_estimate: "Pri estime",
    payment_method: "Mwayen peman",
    cash: "Kach (Lajan kach)",
    wallet: "Bous KOURI",
    moncash: "MonCash",
    natcash: "NatCash",
    subscription_applied: "Abònman w ap aplike (0 HTG kous sa)",
    btn_request_kouri: "Kòmande KOURI kounye a",
    searching_driver: "N ap chèche yon chofè ki toupre w...",
    driver_assigned: "Chofè asiyen!",
    driver_arriving: "Chofè a ap vini",
    driver_arrived: "Chofè a rive sou plas",
    trip_in_progress: "Kous la ap fèt...",
    trip_completed: "Kous la fini!",
    trip_code_label: "Kòd sekirite pou bay chofè a:",
    trip_qr_label: "Oswa fè chofè a eskane kòd sa a:",
    sos_button: "SOS Ijans",
    share_trip: "Pataje kous la",
    call_driver: "Rele chofè",
    rate_trip_title: "Ki jan kous la te pase?",
    add_tip: "Ajoute yon ti kras poubwa (Tip)",
    btn_submit_rating: "Voye evalyasyon",

    // Driver App
    driver_status_online: "Ou an liy (Disponib)",
    driver_status_offline: "Ou pa an liy",
    go_online: "Mete w an liy",
    go_offline: "Mete w pa an liy",
    new_ride_request: "Nouvo demann kous!",
    pickup_distance: "Distans pou pran pasaje a",
    trip_distance: "Distans vwayaj la",
    estimated_earnings: "Revni ou estime",
    accept_ride: "Aksepte kous la",
    decline_ride: "Refize",
    confirm_pickup_code: "Mete kòd pasaje a (6 chif)",
    btn_confirm_pickup: "Konfime pasaje a monte",
    btn_arrived_pickup: "Mwen rive sou plas",
    btn_start_trip: "Kòmanse kous la",
    btn_complete_trip: "Fini kous la",
    offline_sync_saved: "Mòd San Entènèt: Kous la anrejistre lokalman sou telefòn ou.",
    offline_sync_badge_synced: "Senkronize ak sèvè a",
    offline_sync_badge_pending: "Ap tann rezo pou voye",

    // Categories & Showcase
    cat_moto: "Kouri Moto",
    cat_standard: "Kouri Klasik",
    cat_comfort: "Kouri Konfò",
    cat_van: "Kouri Van",
    cat_moto_badge: "1 Pasaje",
    cat_standard_badge: "Popilè",
    cat_comfort_badge: "Primyòm",
    cat_van_badge: "7 Pasaje",
    cat_moto_desc: "ETA 4 min • 1 pasaje",
    cat_standard_desc: "ETA 6 min • 4 plas",
    cat_comfort_desc: "ETA 8 min • SUV VIP",
    cat_van_desc: "ETA 10 min • 7 plas",
    cat_moto_landing_desc: "Pi rapid nan anbouteyaj Pòtoprens, ekonomik pou yon sèl moun.",
    cat_standard_landing_desc: "Sedan 4 plas konfòtab ak èkondisyone pou kous chak jou.",
    cat_comfort_landing_desc: "SUV oswa machin modèn, chofè ki pi byen note, sèvis VIP.",
    cat_van_landing_desc: "Minivan gwo espas pou fanmi, delegasyon, oswa bagaj ayewopò.",
    category_from: "Apati",
    saved_work: "Biwo / Travay",
    saved_work_desc: "Rue Pan Américaine, Pétion-Ville",
    saved_airport: "Aewopò Mais Gâté",
    saved_airport_desc: "Boulevard Toussaint Louverture",
    fixed_zone_badge: "Fiks Zòn",
    searching_subtitle: "Nou kontakte chofè ki pi pre a nan kategori Klasik la.",
    btn_cancel_search: "Anile demann lan",
    driver_approach_eta: "Nan wout pou pran w lan",
    trip_code_help: "Chofè a pap ka kòmanse kous la san kòd sa a.",
    btn_start_trip_rider: "Monte nan Machin (Kòmanse Wout la)",
    destination_label: "Destinasyon :",
    call_btn: "Rele",
    chat_btn: "Mesaj",
    share_btn: "Pataje",
    sos_btn: "SOS Ijans",
    drawer_help: "Èd & Sipò WhatsApp",
    drawer_delete: "Suprime Kont Mwen",
    rate_question: "Ki jan kous la te pase ?",
    badge_popular: "Popilè",
    badge_premium: "Primyòm",
    badge_safety: "Sekirite Maksimòm",
    safety_card_1_title: "Kòd Verifikasyon 6 Chif",
    safety_card_1_desc: "Ou resevwa yon kòd PIN ak yon kòd QR; chofè a pa ka kòmanse kous la san konfimasyon w.",
    safety_card_2_title: "Bouton SOS Dirèk",
    safety_card_2_desc: "Voye kowòdone GPS ou an dirèk bay sant kontwòl nou ak kontak ijans ou an yon sèl klik.",
    safety_card_3_title: "Pataje Wout an Dirèk",
    safety_card_3_desc: "Pataje lyen swivi kous la ak fanmi ou pou yo ka wè kote ou ye toutotan ou nan wout la.",
    pwa_open_browser: "Ouvri nan Navigatè",
    pwa_badge: "Aplikasyon Enstale",
    social_proof_drivers: "14 chofè verifye an liy nan zòn Pòtoprens kounye a",
    badge_reliable_tech: "Teknoloji Fyab",
    badge_our_fleet: "Flòt Nou",
    footer_terms: "Kondisyon Itilizasyon",
    footer_privacy: "Règleman Konfidansyalite",
    footer_driver: "Chofè",
    hero_fare_label: "Pri Estime",
    hero_map_live_route: "Pòtoprens • Wout an dirèk",
    nav_order: "Kòmande Kous",
    nav_earnings: "Revni",
    nav_documents: "Dokiman",
    cat_moto_rider_meta: "ETA 4 min • 1 pasaje",
    cat_standard_rider_meta: "ETA 6 min • 4 plas",
    cat_comfort_rider_meta: "ETA 8 min • SUV VIP",
    payment_cash_label: "Lajan Kach (Goud)",
    trip_in_progress_badge: "Kous la ap fèt",
    delete_modal_title: "Èske w sèten ou vle suprime kont ou?",
    delete_modal_desc: "Tout enfòmasyon pèsonèl ou, balans nan bous ou ak istwa kous ou ap efase nèt nan sistèm nan. Aksyon sa a pa ka defèt.",
    delete_modal_confirm: "Wi, Suprime Kont Mwen",
    payment_inapp_title: "Peman Sekirize KOURI +",
    payment_inapp_subtitle: "MonCash & NatCash Pasrèl Dirèk",
    payment_amount_label: "Montan",
    payment_ref_label: "Referans Tranzaksyon",
    payment_tab_direct: "Peman Dirèk & SMS",
    payment_tab_web: "Paj MonCash (In-App)",
    payment_merchant_num: "Nimewo Machann KOURI :",
    payment_enter_code: "Kòd Tranzaksyon MonCash / NatCash (SMS) :",
    payment_btn_validate: "Valide Peman Mwen Kounye a",
    payment_success_title: "Peman Konfime avèk Siksè !",
    payment_success_desc: "Tranzaksyon an valide sou rezo a. Kòd referans ou anrejistre.",
    payment_btn_continue: "Kontinye Kous la",

    // Subscriptions
    subscription_title: "Abònman mwen",
    no_active_subscription: "Ou pa gen yon abònman aktif pou kounye a.",
    active_plan: "Plan aktif",
    rides_remaining: "Kous ki rete",
    renewal_date: "Dat renouvèlman",
    assigned_driver: "Chofè dedye ou",
    no_assigned_driver: "Chofè a pral asiyen pa administratè a.",
    driver_schedule: "Orè disponiblite",
    btn_upgrade_plan: "Chanje oswa renouvle plan",
    available_plans: "Plan ki disponib yo",

    // Wallet
    wallet_balance: "Balans Bous ou",
    btn_top_up: "Rechaje bous",
    top_up_instructions: "Voye montan an sou kont MonCash oswa NatCash ofisyèl KOURI, epi voye prèv tranzaksyon an.",
    upload_proof: "Telechaje foto resi oswa capture ekran",
    transaction_history: "Istorik tranzaksyon yo",

    // Admin
    admin_dashboard: "Tablodbò Jeneral",
    admin_live_map: "Kat jeyografik an dirèk",
    admin_rides: "Jesyon Kous yo",
    admin_drivers: "Jesyon Chofè yo",
    admin_riders: "Jesyon Pasaje yo",
    admin_pricing: "Konfigirasyon Pri",
    admin_zones: "Zòn ak Pri Fiks",
    admin_subscriptions: "Plan Abònman",
    admin_payments: "Validasyon Peman & Payout",
    admin_support: "Tikè & Alèt SOS",
    admin_settings: "Paramèt Sistèm & Mak"
  },

  fr: {
    // Brand & Meta
    app_name: "KOURI +",
    tagline: "Transport rapide, fiable et sécurisé en Haïti",
    designed_by: "Designed by Cvisual",
    
    // Navbar & Common
    nav_home: "Accueil",
    nav_trips: "Mes courses",
    nav_subscription: "Abonnement",
    nav_wallet: "Portefeuille",
    nav_account: "Mon compte",
    nav_driver_portal: "Espace Chauffeur",
    nav_admin: "Administration",
    nav_login: "Connexion",
    nav_register: "Inscription",
    nav_logout: "Déconnexion",

    // Actions
    action_confirm: "Confirmer",
    action_cancel: "Annuler",
    action_save: "Enregistrer",
    action_delete: "Supprimer",
    action_retry: "Réessayer",
    action_search: "Rechercher",
    action_close: "Fermer",
    action_back: "Retour",
    action_next: "Suivant",
    action_copy: "Copier",
    btn_continue_vehicles: "Continuer vers le choix du véhicule",
    trip_code_help: "Le chauffeur ne pourra pas démarrer la course sans ce code.",

    // Landing Page
    hero_title: "Chaque trajet devient plus simple, rapide et sécurisé.",
    hero_subtitle: "Commandez une course facilement à Port-au-Prince et partout en Haïti, ou rejoignez-nous comme chauffeur partenaire pour accroître vos revenus.",
    btn_book_ride: "Commander une course",
    btn_become_driver: "Devenir chauffeur",
    features_title: "Pourquoi choisir KOURI ?",
    feature_1_title: "Courses hors-ligne (Mode Offline)",
    feature_1_desc: "Dès que le chauffeur vous a pris en charge, la course continue et se confirme sans aucune connexion Internet.",
    feature_2_title: "Tarifs Clairs & Transparents",
    feature_2_desc: "Aucune mauvaise surprise. Prix fixe ou calculé à l'avance, payable en Gourdes, MonCash ou NatCash.",
    feature_3_title: "Abonnements avec Chauffeur Dédié",
    feature_3_desc: "Abonnez-vous pour vos trajets travail ou école avec un chauffeur vérifié et réservé.",
    pricing_teaser_title: "Des catégories de véhicules adaptées à vos besoins",
    safety_title: "Votre sécurité est notre priorité absolue",
    safety_desc: "Bouton SOS d'urgence, partage de trajet en direct et code de sécurité à 6 chiffres.",
    install_pwa_title: "Installez l'application KOURI sur votre téléphone",
    install_pwa_desc: "Accès instantané sans passer par l'App Store. Plus rapide et économe en données.",
    btn_install: "Installer KOURI",

    // Rider Booking
    where_to: "Où allez-vous ?",
    pickup_location: "Lieu de prise en charge",
    destination_location: "Lieu de destination",
    saved_places: "Lieux enregistrés",
    recent_places: "Lieux récents",
    choose_vehicle: "Choisissez une catégorie",
    estimated_arrival: "Arrivée estimée",
    price_estimate: "Prix estimé",
    payment_method: "Moyen de paiement",
    cash: "Espèces (Cash)",
    wallet: "Portefeuille KOURI",
    moncash: "MonCash",
    natcash: "NatCash",
    subscription_applied: "Abonnement appliqué (0 HTG pour ce trajet)",
    btn_request_kouri: "Commander maintenant",
    searching_driver: "Recherche d'un chauffeur à proximité...",
    driver_assigned: "Chauffeur assigné !",
    driver_arriving: "Le chauffeur arrive",
    driver_arrived: "Le chauffeur est sur place",
    trip_in_progress: "Course en cours...",
    trip_completed: "Course terminée !",
    trip_code_label: "Code secret à communiquer au chauffeur :",
    trip_qr_label: "Ou présentez ce QR code au chauffeur :",
    sos_button: "SOS Urgence",
    share_trip: "Partager la course",
    call_driver: "Appeler le chauffeur",
    rate_trip_title: "Comment s'est passée votre course ?",
    add_tip: "Ajouter un pourboire",
    btn_submit_rating: "Envoyer l'évaluation",

    // Driver App
    driver_status_online: "Vous êtes en ligne (Disponible)",
    driver_status_offline: "Vous êtes hors-ligne",
    go_online: "Passer en ligne",
    go_offline: "Passer hors-ligne",
    new_ride_request: "Nouvelle demande de course !",
    pickup_distance: "Distance vers le client",
    trip_distance: "Distance de la course",
    estimated_earnings: "Revenus estimés",
    accept_ride: "Accepter la course",
    decline_ride: "Refuser",
    confirm_pickup_code: "Saisir le code client (6 chiffres)",
    btn_confirm_pickup: "Confirmer la prise en charge",
    btn_arrived_pickup: "Je suis arrivé sur place",
    btn_start_trip: "Démarrer la course",
    btn_complete_trip: "Terminer la course",
    offline_sync_saved: "Mode Hors-ligne : Course enregistrée localement sur votre appareil.",
    offline_sync_badge_synced: "Synchronisé avec le serveur",
    offline_sync_badge_pending: "En attente de connexion réseau",

    // Categories & Showcase
    cat_moto: "Kouri Moto",
    cat_standard: "Kouri Standard",
    cat_comfort: "Kouri Confort",
    cat_van: "Kouri Van",
    cat_moto_badge: "1 Passager",
    cat_standard_badge: "Populaire",
    cat_comfort_badge: "Premium",
    cat_van_badge: "7 Passagers",
    cat_moto_desc: "ETA 4 min • 1 passager",
    cat_standard_desc: "ETA 6 min • 4 places",
    cat_comfort_desc: "ETA 8 min • SUV VIP",
    cat_van_desc: "ETA 10 min • 7 places",
    cat_moto_landing_desc: "Le plus rapide dans les embouteillages de Port-au-Prince, très économique.",
    cat_standard_landing_desc: "Berline 4 places confortable et climatisée pour vos trajets quotidiens.",
    cat_comfort_landing_desc: "SUV ou berline moderne, chauffeurs les mieux notés, service VIP.",
    cat_van_landing_desc: "Minivan spacieux idéal pour familles, délégations ou bagages aéroport.",
    category_from: "À partir de",
    saved_work: "Bureau / Travail",
    saved_work_desc: "Rue Pan Américaine, Pétion-Ville",
    saved_airport: "Aéroport Mais Gâté",
    saved_airport_desc: "Boulevard Toussaint Louverture",
    fixed_zone_badge: "Tarif Fixe",
    searching_subtitle: "Nous contactons le chauffeur disponible le plus proche.",
    btn_cancel_search: "Annuler la demande",
    driver_approach_eta: "En route pour vous récupérer",
    trip_code_help: "Le chauffeur ne pourra pas démarrer la course sans ce code.",
    btn_start_trip_rider: "Monter à bord (Démarrer le trajet)",
    destination_label: "Destination :",
    call_btn: "Appeler",
    chat_btn: "Message",
    share_btn: "Partager",
    sos_btn: "SOS Urgence",
    drawer_help: "Aide & Support WhatsApp",
    drawer_delete: "Supprimer mon compte",
    rate_question: "Comment s'est passée votre course ?",
    badge_popular: "Populaire",
    badge_premium: "Premium",
    badge_safety: "Sécurité Maximale",
    safety_card_1_title: "Code de vérification à 6 chiffres",
    safety_card_1_desc: "Vous recevez un code PIN et un QR code ; le chauffeur ne peut pas démarrer la course sans votre confirmation.",
    safety_card_2_title: "Bouton SOS d'urgence",
    safety_card_2_desc: "Transmettez votre position GPS en temps réel à notre centre de contrôle et vos contacts d'urgence en un clic.",
    safety_card_3_title: "Partage de trajet en direct",
    safety_card_3_desc: "Partagez votre lien de suivi avec vos proches afin qu'ils sachent où vous êtes à chaque instant.",
    pwa_open_browser: "Ouvrir dans le navigateur",
    pwa_badge: "Application Installée",
    social_proof_drivers: "14 chauffeurs vérifiés en ligne à Port-au-Prince en ce moment",
    badge_reliable_tech: "Technologie Fiable",
    badge_our_fleet: "Notre Flotte",
    footer_terms: "Conditions d'utilisation",
    footer_privacy: "Politique de confidentialité",
    footer_driver: "Chauffeurs",
    hero_fare_label: "Prix Estimé",
    hero_map_live_route: "Port-au-Prince • Trajet en direct",
    nav_order: "Commander une course",
    nav_earnings: "Revenus",
    nav_documents: "Documents",
    cat_moto_rider_meta: "ETA 4 min • 1 passager",
    cat_standard_rider_meta: "ETA 6 min • 4 places",
    cat_comfort_rider_meta: "ETA 8 min • SUV VIP",
    payment_cash_label: "Espèces (Gourdes)",
    trip_in_progress_badge: "Course en cours",
    delete_modal_title: "Êtes-vous sûr de vouloir supprimer votre compte ?",
    delete_modal_desc: "Toutes vos données personnelles, le solde de votre portefeuille et votre historique seront définitivement supprimés.",
    delete_modal_confirm: "Oui, supprimer mon compte",
    payment_inapp_title: "Paiement Sécurisé KOURI +",
    payment_inapp_subtitle: "Passerelle Directe MonCash & NatCash",
    payment_amount_label: "Montant",
    payment_ref_label: "Référence Transaction",
    payment_tab_direct: "Paiement Direct & SMS",
    payment_tab_web: "Page MonCash (In-App)",
    payment_merchant_num: "Numéro Marchand KOURI :",
    payment_enter_code: "Code Transaction MonCash / NatCash (SMS) :",
    payment_btn_validate: "Valider mon paiement maintenant",
    payment_success_title: "Paiement Confirmé avec Succès !",
    payment_success_desc: "La transaction a été validée sur le réseau. Votre référence est enregistrée.",
    payment_btn_continue: "Continuer la course",

    // Subscriptions
    subscription_title: "Mon abonnement",
    no_active_subscription: "Vous n'avez aucun abonnement actif actuellement.",
    active_plan: "Plan actif",
    rides_remaining: "Courses restantes",
    renewal_date: "Date de renouvellement",
    assigned_driver: "Votre chauffeur dédié",
    no_assigned_driver: "Votre chauffeur sera assigné par l'administrateur.",
    driver_schedule: "Horaires de disponibilité",
    btn_upgrade_plan: "Changer ou renouveler",
    available_plans: "Formules d'abonnements",

    // Wallet
    wallet_balance: "Solde du Portefeuille",
    btn_top_up: "Recharger",
    top_up_instructions: "Effectuez un virement sur nos comptes officiels MonCash ou NatCash et téléchargez la preuve.",
    upload_proof: "Télécharger le reçu ou la capture",
    transaction_history: "Historique des transactions",

    // Admin
    admin_dashboard: "Tableau de Bord",
    admin_live_map: "Carte en Direct",
    admin_rides: "Gestion des Courses",
    admin_drivers: "Gestion des Chauffeurs",
    admin_riders: "Gestion des Passagers",
    admin_pricing: "Configuration des Prix",
    admin_zones: "Zones & Prix Forfaitaires",
    admin_subscriptions: "Plans d'Abonnement",
    admin_payments: "Validation des Paiements & Payouts",
    admin_support: "Support & Alertes SOS",
    admin_settings: "Paramètres & Marque"
  },

  en: {
    // Brand & Meta
    app_name: "KOURI +",
    tagline: "Fast, reliable and safe transportation in Haiti",
    designed_by: "Designed by Cvisual",
    
    // Navbar & Common
    nav_home: "Home",
    nav_trips: "My Trips",
    nav_subscription: "Subscription",
    nav_wallet: "Wallet",
    nav_account: "My Account",
    nav_driver_portal: "Driver Portal",
    nav_admin: "Administration",
    nav_login: "Sign In",
    nav_register: "Sign Up",
    nav_logout: "Log Out",

    // Actions
    action_confirm: "Confirm",
    action_cancel: "Cancel",
    action_save: "Save",
    action_delete: "Delete",
    action_retry: "Retry",
    action_search: "Search",
    action_close: "Close",
    action_back: "Back",
    action_next: "Next",
    action_copy: "Copy",

    // Landing Page
    hero_title: "Every trip made simpler, faster, and safer.",
    hero_subtitle: "Book a ride seamlessly across Port-au-Prince and throughout Haiti, or sign up as a partner driver to boost your earnings.",
    btn_book_ride: "Book a ride",
    btn_become_driver: "Become a driver",
    features_title: "Why choose KOURI?",
    feature_1_title: "Works Offline",
    feature_1_desc: "Once the driver picks you up, the trip keeps running and completes smoothly with zero internet.",
    feature_2_title: "Transparent Fares",
    feature_2_desc: "No surprises. Fixed or upfront fares payable in Gourdes, MonCash, or NatCash.",
    feature_3_title: "Dedicated Driver Passes",
    feature_3_desc: "Subscribe for work or school commutes with a personally verified and scheduled driver.",
    pricing_teaser_title: "Vehicle categories tailored for you",
    safety_title: "Your safety is our top priority",
    safety_desc: "Instant emergency SOS button, live route sharing, and a 6-digit confirmation pin before departure.",
    install_pwa_title: "Install the KOURI app on your phone",
    install_pwa_desc: "Instant access without downloading from app stores. Fast, lightweight, and low data usage.",
    btn_install: "Install KOURI",

    // Rider Booking
    where_to: "Where to?",
    pickup_location: "Pickup location",
    destination_location: "Destination",
    saved_places: "Saved places",
    recent_places: "Recent places",
    choose_vehicle: "Choose category",
    estimated_arrival: "Estimated arrival",
    price_estimate: "Estimated fare",
    payment_method: "Payment method",
    cash: "Cash",
    wallet: "KOURI Wallet",
    moncash: "MonCash",
    natcash: "NatCash",
    subscription_applied: "Subscription applied (0 HTG for this trip)",
    btn_request_kouri: "Request KOURI now",
    searching_driver: "Searching for a nearby driver...",
    driver_assigned: "Driver assigned!",
    driver_arriving: "Driver is on the way",
    driver_arrived: "Driver has arrived",
    trip_in_progress: "Trip in progress...",
    trip_completed: "Trip completed!",
    trip_code_label: "Give this code to the driver:",
    trip_qr_label: "Or have the driver scan this QR code:",
    sos_button: "Emergency SOS",
    share_trip: "Share trip",
    call_driver: "Call driver",
    rate_trip_title: "How was your trip?",
    add_tip: "Add a tip",
    btn_submit_rating: "Submit rating",

    // Driver App
    driver_status_online: "You are online (Available)",
    driver_status_offline: "You are offline",
    go_online: "Go Online",
    go_offline: "Go Offline",
    new_ride_request: "New trip request!",
    pickup_distance: "Distance to passenger",
    trip_distance: "Trip distance",
    estimated_earnings: "Estimated earnings",
    accept_ride: "Accept ride",
    decline_ride: "Decline",
    confirm_pickup_code: "Enter 6-digit rider code",
    btn_confirm_pickup: "Confirm pickup",
    btn_arrived_pickup: "I have arrived",
    btn_start_trip: "Start trip",
    btn_complete_trip: "Complete trip",
    offline_sync_saved: "Offline Mode: Trip saved locally on your device.",
    offline_sync_badge_synced: "Synced with server",
    offline_sync_badge_pending: "Waiting for network",

    // Categories
    cat_moto: "Kouri Moto",
    cat_standard: "Kouri Classic",
    cat_comfort: "Kouri Comfort",
    cat_van: "Kouri Van",

    // Subscriptions
    subscription_title: "My Subscription",
    no_active_subscription: "You currently have no active subscription.",
    active_plan: "Active plan",
    rides_remaining: "Rides remaining",
    renewal_date: "Renewal date",
    assigned_driver: "Your dedicated driver",
    no_assigned_driver: "Your driver will be assigned by the administrator.",
    driver_schedule: "Availability schedule",
    btn_upgrade_plan: "Change or renew plan",
    available_plans: "Available subscription plans",

    // Wallet
    wallet_balance: "Wallet Balance",
    btn_top_up: "Top Up",
    top_up_instructions: "Transfer to our official MonCash or NatCash account and upload transaction proof.",
    upload_proof: "Upload receipt or screenshot",
    transaction_history: "Transaction history",

    // Admin
    admin_dashboard: "Dashboard",
    admin_live_map: "Live Map",
    admin_rides: "Rides Management",
    admin_drivers: "Drivers Management",
    admin_riders: "Riders Management",
    admin_pricing: "Pricing Rules",
    admin_zones: "Zones & Fixed Prices",
    admin_subscriptions: "Subscription Plans",
    admin_payments: "Payment & Payout Validation",
    admin_support: "Support & SOS Alerts",
    admin_settings: "System & Branding Settings"
  }
};


/* KOURI_PHRASE_MAP_START */
const PHRASE_MAP = {"1 Pasaje":["1 Passager","1 Passenger"],"7 Pasaje":["7 Passagers","7 Passengers"],"Akèy":["Accueil","Home"],"Kous":["Courses","Rides"],"Kous Mwen":["Mes courses","My Trips"],"Kous mwen":["Mes courses","My Trips"],"Bous":["Portefeuille","Wallet"],"Bous KOURI":["Portefeuille KOURI","KOURI Wallet"],"Bous Mwen":["Mon Portefeuille","My Wallet"],"Bous Mwen — KOURI":["Mon Portefeuille — KOURI","My Wallet — KOURI"],"Kont":["Compte","Account"],"Kont mwen":["Mon compte","My Account"],"Kont Mwen — KOURI":["Mon Compte — KOURI","My Account — KOURI"],"Pwofil":["Profil","Profile"],"Pwofil Mwen":["Mon Profil","My Profile"],"Pwofil Mwen — KOURI":["Mon Profil — KOURI","My Profile — KOURI"],"Pwofil & Paramèt":["Profil & Paramètres","Profile & Settings"],"Paramèt":["Paramètres","Settings"],"Paramèt Aplikasyon":["Paramètres de l'application","App Settings"],"Paramèt — KOURI":["Paramètres — KOURI","Settings — KOURI"],"Paramèt — KOURI Admin":["Paramètres — KOURI Admin","Settings — KOURI Admin"],"Pèsonalize eksperyans ou sou KOURI.":["Personnalisez votre expérience sur KOURI.","Customize your KOURI experience."],"Preférans":["Préférences","Preferences"],"Lang Aplikasyon an":["Langue de l'application","App Language"],"Lang pou Aplikasyon an":["Langue de l'application","App Language"],"Lang Sistèm nan":["Langue du système","System Language"],"Lang Prefere":["Langue préférée","Preferred Language"],"Lang ak Lajan":["Langue et devise","Language & Currency"],"Lang ak Notifikasyon":["Langue et notifications","Language & Notifications"],"Lajan Prensipal":["Devise principale","Primary Currency"],"Lajan Afichaj":["Devise d'affichage","Display Currency"],"Lajan pou Afiche":["Devise d'affichage","Display Currency"],"Lajan":["Devise","Currency"],"Goud Ayisyen (HTG)":["Gourde haïtienne (HTG)","Haitian Gourde (HTG)"],"Goud (HTG - Prensipal)":["Gourde (HTG - Principale)","Gourde (HTG - Primary)"],"Goud (HTG)":["Gourde (HTG)","Gourde (HTG)"],"Dola Ameriken (USD)":["Dollar américain (USD)","US Dollar (USD)"],"Kreyòl Ayisyen (Defo)":["Créole haïtien (Défaut)","Haitian Creole (Default)"],"Kreyòl Ayisyen":["Créole haïtien","Haitian Creole"],"Kreyòl Ayisyen (HT)":["Créole haïtien (HT)","Haitian Creole (HT)"],"Notifikasyon WhatsApp & SMS":["Notifications WhatsApp & SMS","WhatsApp & SMS Notifications"],"Notifikasyon Kous sou WhatsApp":["Notifications de course sur WhatsApp","WhatsApp Ride Notifications"],"Resevwa PIN sekirite, notifikasyon chofè ak resi otomatik.":["Recevez le code PIN, les alertes chauffeur et les reçus automatiques.","Receive security PINs, driver updates and automatic receipts."],"Aksyon Kont":["Actions du compte","Account Actions"],"Dekonekte":["Déconnexion","Log Out"],"Dekonekte nan Kont la":["Se déconnecter","Sign Out"],"Suprime Kont Mwen":["Supprimer mon compte","Delete My Account"],"Wi, Suprime Kont Mwen":["Oui, supprimer mon compte","Yes, delete my account"],"Èske w sèten ou vle suprime kont ou?":["Êtes-vous sûr de vouloir supprimer votre compte ?","Are you sure you want to delete your account?"],"Aksyon sa a ap efase tout done ou, bous ou ak istwa kous ou nèt. Aksyon sa a irevokab.":["Cette action supprimera définitivement vos données, votre portefeuille et votre historique. Action irréversible.","This will permanently delete your data, wallet and ride history. This action cannot be undone."],"Aksyon sa a irevokab. Tout done ou yo ap efase nan baz done KOURI a imedyatman.":["Cette action est irréversible. Toutes vos données seront immédiatement supprimées de la base KOURI.","This action is irreversible. All your data will be immediately deleted from KOURI."],"Tout enfòmasyon pèsonèl ou, balans nan bous ou ak istwa kous ou ap efase nèt nan sistèm nan. Aksyon sa a pa ka defèt.":["Toutes vos informations personnelles, votre solde et votre historique seront définitivement supprimés.","All your personal info, wallet balance and ride history will be permanently deleted."],"Lè w suprime kont ou, tout enfòmasyon pèsonèl ou, istwa kous ou ak balans nan bous ou ap efase nèt. Aksyon sa a pa ka defèt.":["En supprimant votre compte, vos données personnelles, votre historique et votre solde seront définitivement effacés.","Deleting your account permanently removes your personal info, ride history and wallet balance."],"Anile":["Annuler","Cancel"],"Konfime":["Confirmer","Confirm"],"Anrejistre":["Enregistrer","Save"],"Anrejistre!":["Enregistré !","Saved!"],"Anrejistre Modifikasyon yo":["Enregistrer les modifications","Save Changes"],"Retounen":["Retour","Back"],"Retounen nan Koneksyon":["Retour à la connexion","Back to Sign In"],"Konekte":["Connexion","Sign In"],"Konekte — KOURI":["Connexion — KOURI","Sign In — KOURI"],"Enskri":["Inscription","Sign Up"],"Enskri sou KOURI":["S'inscrire sur KOURI","Sign up on KOURI"],"Kreye yon kont":["Créer un compte","Create an account"],"Kreye yon kont — KOURI":["Créer un compte — KOURI","Create an account — KOURI"],"Rekipere Modpas — KOURI":["Récupérer le mot de passe — KOURI","Recover Password — KOURI"],"Bliye modpas ou?":["Mot de passe oublié ?","Forgot password?"],"Bliye modpas?":["Mot de passe oublié ?","Forgot password?"],"Ou gen yon kont deja?":["Vous avez déjà un compte ?","Already have an account?"],"Ou poko gen yon kont?":["Vous n'avez pas encore de compte ?","Don't have an account yet?"],"Antre kowòdone ou pou w jwenn kont ou oswa kòmande yon kous.":["Entrez vos identifiants pour accéder à votre compte ou commander une course.","Enter your credentials to access your account or book a ride."],"Chwazi fason ou vle itilize KOURI epi kòmanse nan 1 minit.":["Choisissez comment utiliser KOURI et démarrez en 1 minute.","Choose how you want to use KOURI and get started in 1 minute."],"Mwen vle kous":["Je veux commander","I need a ride"],"Mwen vle kondwi":["Je veux conduire","I want to drive"],"Adrès Imèl":["Adresse e-mail","Email Address"],"Adrès Imèl Kont Ou":["Adresse e-mail de votre compte","Your Account Email"],"Imèl oswa Telefòn":["E-mail ou téléphone","Email or Phone"],"Imèl la pa ka chanje dirèkteman pou rezon sekirite.":["L'e-mail ne peut pas être modifié directement pour des raisons de sécurité.","Email cannot be changed directly for security reasons."],"Modpas":["Mot de passe","Password"],"Kreye yon Modpas sekirize":["Créer un mot de passe sécurisé","Create a secure password"],"Omwen 8 karaktè":["Au moins 8 caractères","At least 8 characters"],"Non Konplè":["Nom complet","Full Name"],"Non ak Siyati konplè":["Nom et prénom complets","Full Name"],"Nimewo Telefòn (Digicel / Natcom)":["Numéro de téléphone (Digicel / Natcom)","Phone Number (Digicel / Natcom)"],"Nimewo Telefòn (WhatsApp)":["Numéro de téléphone (WhatsApp)","Phone Number (WhatsApp)"],"Telefòn":["Téléphone","Phone"],"8 chif lokal otomatikman konvèti an +509.":["8 chiffres locaux convertis automatiquement en +509.","8 local digits automatically converted to +509."],"Mete imèl kont ou pou w resevwa yon lyen re-inisyalizasyon.":["Entrez votre e-mail pour recevoir un lien de réinitialisation.","Enter your account email to receive a reset link."],"Voye Lyen Rekiperasyon":["Envoyer le lien de récupération","Send Recovery Link"],"Erè":["Erreur","Error"],"Erè Koneksyon":["Erreur de connexion","Connection Error"],"Erè Enskripsyon":["Erreur d'inscription","Registration Error"],"Tanpri verifye imèl oswa modpas ou.":["Veuillez vérifier votre e-mail ou mot de passe.","Please check your email or password."],"Tanpri eseye ankò.":["Veuillez réessayer.","Please try again."],"imel@egzanp.ht":["email@exemple.ht","email@example.com"],"ou@egzanp.ht":["vous@exemple.ht","you@example.com"],"Egzanp: Jean Baptiste":["Exemple : Jean Baptiste","Example: Jean Baptiste"],"Eg: Jean-Baptiste Delva":["Ex : Jean-Baptiste Delva","Ex: Jean-Baptiste Delva"],"Eg: 50937123456 oswa 37123456":["Ex : 50937123456 ou 37123456","Ex: 50937123456 or 37123456"],"Jere enfòmasyon pèsonèl ou ak kontak ou sou KOURI.":["Gérez vos informations personnelles et vos contacts sur KOURI.","Manage your personal information and contacts on KOURI."],"Jere balans ou pou peye kous san traka kach.":["Gérez votre solde pour payer vos courses sans espèces.","Manage your balance to pay for rides without cash."],"Balans Disponib":["Solde disponible","Available Balance"],"Rechaje Bous la":["Recharger le portefeuille","Top Up Wallet"],"Rechaje Bous":["Recharger","Top Up"],"Kòmande Kous":["Commander une course","Book a Ride"],"Chwazi Mwayen Rechaj":["Choisir le moyen de recharge","Choose Top-Up Method"],"Kantite Lajan (HTG)":["Montant (HTG)","Amount (HTG)"],"Montan (HTG)":["Montant (HTG)","Amount (HTG)"],"Montan":["Montant","Amount"],"Kontinye nan Peman":["Continuer vers le paiement","Continue to Payment"],"Konfime Rechaj la":["Confirmer la recharge","Confirm Top-Up"],"Dènye Tranzaksyon yo":["Dernières transactions","Recent Transactions"],"Istorik Tranzaksyon yo":["Historique des transactions","Transaction History"],"N ap chaje istorik tranzaksyon yo...":["Chargement de l'historique des transactions...","Loading transaction history..."],"Poko gen okenn tranzaksyon konfime pou kounye a.":["Aucune transaction confirmée pour le moment.","No confirmed transactions yet."],"Rechaj Reyisi!":["Recharge réussie !","Top-Up Successful!"],"Peman an pa t konfime. Balans ou pa chanje.":["Le paiement n'a pas été confirmé. Votre solde est inchangé.","Payment was not confirmed. Your balance did not change."],"Rechaje pa MonCash oswa NatCash":["Recharger via MonCash ou NatCash","Top Up via MonCash or NatCash"],"Chanje foto":["Changer la photo","Change photo"],"Ajoute oswa Ranplase Foto":["Ajouter ou remplacer la photo","Add or Replace Photo"],"Nouvo foto pwofil ou a aplike.":["Votre nouvelle photo de profil est appliquée.","Your new profile photo has been applied."],"Nouvo foto ou an anrejistre.":["Votre nouvelle photo est enregistrée.","Your new photo has been saved."],"Nouvo foto ou anrejistre.":["Votre nouvelle photo est enregistrée.","Your new photo has been saved."],"Kontak Ijans (SOS)":["Contacts d'urgence (SOS)","Emergency Contacts (SOS)"],"Kontak sa yo ap resevwa kowòdone GPS ou ak lyen kous ou si w deklanche bouton SOS la.":["Ces contacts recevront votre position GPS et le lien de la course si vous déclenchez le SOS.","These contacts will receive your GPS coordinates and ride link if you trigger SOS."],"Ajoute Kontak":["Ajouter un contact","Add Contact"],"Zòn Danje — Suprime Kont Ou":["Zone dangereuse — Supprimer votre compte","Danger Zone — Delete Your Account"],"Manm depi Nov 2026":["Membre depuis nov. 2026","Member since Nov 2026"],"Pasaje Verifye":["Passager vérifié","Verified Rider"],"Itilizatè KOURI":["Utilisateur KOURI","KOURI User"],"Tout vwayaj ou te fè ak KOURI.":["Tous vos trajets effectués avec KOURI.","All trips you have taken with KOURI."],"Tout vwayaj ou te fè ak resi ou ka telechaje.":["Tous vos trajets effectués et vos reçus téléchargeables.","All trips taken with downloadable receipts."],"Istwa Kous Mwen":["Historique de mes courses","My Ride History"],"Istwa Kous Ou yo":["Historique de vos courses","Your Ride History"],"Istorik Kous Ou yo":["Historique de vos courses","Your Ride History"],"Resi PDF":["Reçu PDF","PDF Receipt"],"Peye (Kach)":["Payé (Espèces)","Paid (Cash)"],"Peye (MonCash)":["Payé (MonCash)","Paid (MonCash)"],"Abònman":["Abonnement","Subscription"],"Abònman Mwen":["Mon Abonnement","My Subscription"],"Abònman Mwen — KOURI":["Mon Abonnement — KOURI","My Subscription — KOURI"],"Jere plan kous ou, chofè dedye ou, ak orè disponiblite ou.":["Gérez votre forfait, votre chauffeur dédié et vos horaires.","Manage your ride plan, dedicated driver and schedule."],"Chofè Dedye Asiyen":["Chauffeur dédié assigné","Dedicated Driver Assigned"],"Chofè Dedye Asiyen Pou Ou":["Chauffeur dédié assigné pour vous","Dedicated Driver Assigned to You"],"Chanje / Renouvle":["Changer / Renouveler","Change / Renew"],"Anile Abònman":["Annuler l'abonnement","Cancel Subscription"],"Chwazi Plan Sa A":["Choisir ce forfait","Choose This Plan"],"Lòt Plan ki disponib yo":["Autres forfaits disponibles","Other Available Plans"],"Abònman Wout Travay":["Abonnement Trajet Travail","Work Commute Pass"],"Abònman Wout Travay (20 kous/mwa)":["Abonnement Trajet Travail (20 courses/mois)","Work Commute Pass (20 rides/month)"],"Abònman Wout Travay (Commuter Pass)":["Abonnement Trajet Travail (Commuter Pass)","Work Commute Pass"],"Kous Itilize":["Courses utilisées","Rides Used"],"Kous ki rete:":["Courses restantes :","Rides remaining:"],"Itilizasyon Aktyèl":["Utilisation actuelle","Current Usage"],"Orè Disponiblite":["Horaires de disponibilité","Availability Schedule"],"Priyorite & Ekonomi":["Priorité & Économies","Priority & Savings"],"Priyorite Dispatch":["Dispatch prioritaire","Priority Dispatch"],"Pri Fiks Garanti":["Tarif fixe garanti","Guaranteed Fixed Rate"],"100% Garanti":["100% Garanti","100% Guaranteed"],"Pake Lekòl":["Forfait École","School Pass"],"Pake Lekòl / Fanmi Semèn":["Forfait École / Famille Hebdo","Weekly School / Family Pass"],"Kouri Biznis VIP San Limit":["Kouri Business VIP Illimité","Unlimited Kouri Business VIP"],"pa mwa":["par mois","per month"],"pa semèn":["par semaine","per week"],"10 kous pa semèn pou depoze e chache timoun lekòl an sekirite.":["10 courses par semaine pour déposer et récupérer les enfants à l'école en sécurité.","10 rides per week for safe school drop-off and pick-up."],"20 kous pa mwa ant kay ak travay. Chofè dedye asiyen.":["20 courses par mois entre domicile et travail. Chauffeur dédié assigné.","20 rides per month between home and work. Dedicated driver assigned."],"Kous san limit nan tout zòn Pòtoprens ak chofè Konfò dedye.":["Courses illimitées dans tout Port-au-Prince avec chauffeur Confort dédié.","Unlimited rides across Port-au-Prince with dedicated Comfort driver."],"Kous san limit nan zòn Petyonvil, Dèlma ak Taba. Asiyasyon priyoritè.":["Courses illimitées à Pétion-Ville, Delmas et Tabarre. Assignation prioritaire.","Unlimited rides in Pétion-Ville, Delmas and Tabarre. Priority dispatch."],"Sipò ak Asistans — KOURI":["Support et Assistance — KOURI","Support & Assistance — KOURI"],"Sant Sipò KOURI":["Centre d'aide KOURI","KOURI Support Center"],"Nou la pou reponn nenpòt kesyon oswa rezoud nenpòt pwoblèm ou rankontre sou yon kous.":["Nous sommes là pour répondre à vos questions ou résoudre tout problème sur une course.","We are here to answer any questions or resolve any issue on a ride."],"Kesyon Moun Poze Souvan (FAQ)":["Questions Fréquentes (FAQ)","Frequently Asked Questions (FAQ)"],"Kouman Mòd San Entènèt la fonksyone?":["Comment fonctionne le mode hors-ligne ?","How does Offline Mode work?"],"Ki jan abònman ak chofè dedye a fonksyone?":["Comment fonctionne l'abonnement avec chauffeur dédié ?","How does the dedicated driver subscription work?"],"Ki jan pou m peye ak MonCash oswa NatCash?":["Comment payer avec MonCash ou NatCash ?","How do I pay with MonCash or NatCash?"],"Siyale yon pwoblèm sou yon kous":["Signaler un problème sur une course","Report a ride issue"],"Sijè pwoblèm nan":["Sujet du problème","Issue Subject"],"Kous konsène":["Course concernée","Related Ride"],"Eksplike sitiyasyon an an detay":["Expliquez la situation en détail","Explain the situation in detail"],"Tanpri dekri kisa k te pase pou ekip nou an ka ede w rapidman...":["Veuillez décrire ce qui s'est passé pour que notre équipe puisse vous aider rapidement...","Please describe what happened so our team can assist you quickly..."],"Voye Demann bay Sipò":["Envoyer au support","Submit to Support"],"Tikè Louvri!":["Ticket ouvert !","Ticket Opened!"],"Ekip sipò KOURI resevwa mesaj ou a. N ap reponn ou sou WhatsApp oswa pa imèl.":["L'équipe support KOURI a reçu votre message. Nous répondrons sur WhatsApp ou par e-mail.","The KOURI support team received your message. We will reply on WhatsApp or email."],"Mwen bliye yon objè nan machin nan":["J'ai oublié un objet dans le véhicule","I left an item in the vehicle"],"Diskisyon sou pri kous la":["Litige sur le prix de la course","Ride fare dispute"],"Konpòtman chofè a":["Comportement du chauffeur","Driver behavior"],"Kous mwen pa t senkronize byen":["Ma course ne s'est pas bien synchronisée","My ride did not sync properly"],"Lòt kesyon oswa demand":["Autre question ou demande","Other question or request"],"Kondisyon Itilizasyon — KOURI":["Conditions d'utilisation — KOURI","Terms of Service — KOURI"],"Kondisyon Jeneral Itilizasyon":["Conditions Générales d'Utilisation","General Terms of Service"],"Règleman Konfidansyalite — KOURI":["Politique de confidentialité — KOURI","Privacy Policy — KOURI"],"Politik Konfidansyalite":["Politique de confidentialité","Privacy Policy"],"Dènye modifikasyon: Novanm 2026":["Dernière mise à jour : novembre 2026","Last updated: November 2026"],"1. Entwodiksyon":["1. Introduction","1. Introduction"],"2. Verifikasyon ak Sekirite":["2. Vérification et sécurité","2. Verification and Safety"],"3. Mòd San Entènèt (Offline Mode)":["3. Mode hors-ligne (Offline Mode)","3. Offline Mode"],"4. Peman":["4. Paiements","4. Payments"],"1. Done nou kolekte":["1. Données collectées","1. Data We Collect"],"2. Aksè Lokal & Sekirite Done":["2. Stockage local & sécurité des données","2. Local Storage & Data Security"],"3. Pataj Kowòdone Ijans (SOS)":["3. Partage de position d'urgence (SOS)","3. Emergency Coordinate Sharing (SOS)"],"4. Kous Fini & Resi PDF":["4. Course terminée & Reçu PDF","4. Trip Completed & PDF Receipt"],"KOURI — Espas Chofè (Kondwi)":["KOURI — Espace Chauffeur","KOURI — Driver Portal"],"Bonjou, Mackenzy":["Bonjour, Mackenzy","Hello, Mackenzy"],"Ou An Liy":["Vous êtes en ligne","You are Online"],"Ou Pa An Liy":["Vous êtes hors-ligne","You are Offline"],"Ou an liy (Disponib)":["Vous êtes en ligne (Disponible)","You are Online (Available)"],"Ou pa an liy":["Vous êtes hors-ligne","You are Offline"],"Ou pare pou resevwa kous nan zòn ou an.":["Vous êtes prêt à recevoir des courses dans votre zone.","You are ready to receive rides in your area."],"Ou pap resevwa nouvo demann kous.":["Vous ne recevrez pas de nouvelles demandes.","You will not receive new ride requests."],"Mete w an liy":["Passer en ligne","Go Online"],"Pare pou Pwochen Kous":["Prêt pour la prochaine course","Ready for Next Ride"],"Simile yon Demann Kous":["Simuler une demande de course","Simulate Ride Request"],"Revni Jounen an":["Revenus du jour","Today's Earnings"],"Kous Fèt":["Courses effectuées","Rides Completed"],"Nòt":["Note","Rating"],"Repitasyon":["Réputation","Reputation"],"Kous Jodi A":["Courses aujourd'hui","Rides Today"],"Chofè Patnè":["Chauffeur partenaire","Partner Driver"],"Chofè Patnè KOURI":["Chauffeur Partenaire KOURI","KOURI Partner Driver"],"Dokiman":["Documents","Documents"],"Dokiman Chofè ak Machin":["Documents du chauffeur et du véhicule","Driver & Vehicle Documents"],"Dokiman Mwen — KOURI Chofè":["Mes Documents — KOURI Chauffeur","My Documents — KOURI Driver"],"Telechaje dokiman obligatwa yo pou w ka resevwa kous ak abònman san enteripsyon.":["Téléchargez les documents requis pour recevoir des courses sans interruption.","Upload required documents to receive rides and subscriptions seamlessly."],"Tout dokiman prensipal ou yo valide pa administrasyon an.":["Tous vos documents principaux sont validés par l'administration.","All your primary documents are approved by administration."],"Pèmi Kondwi Valab":["Permis de conduire valide","Valid Driver's License"],"Asirans Machin (OAVCT)":["Assurance véhicule (OAVCT)","Vehicle Insurance (OAVCT)"],"Anrejistreman Machin (Kat Woz)":["Immatriculation du véhicule (Carte Rose)","Vehicle Registration"],"Kat Idantifikasyon Nasyonal (CIN)":["Carte d'Identification Nationale (CIN)","National ID Card (CIN)"],"Foto Machin nan (Devan, Dèyè, Enteryè)":["Photos du véhicule (Avant, Arrière, Intérieur)","Vehicle Photos (Front, Rear, Interior)"],"Apwouve":["Approuvé","Approved"],"Prèske Ekspire":["Expire bientôt","Expiring Soon"],"Bezwen Revizyon":["À réviser","Needs Review"],"Telechaje Nouvo Asirans":["Télécharger nouvelle assurance","Upload New Insurance"],"Wè fichye aktyèl la":["Voir le fichier actuel","View current file"],"Wè fichye telechaje a":["Voir le fichier téléchargé","View uploaded file"],"Revni":["Revenus","Earnings"],"Revni Mwen — KOURI Chofè":["Mes Revenus — KOURI Chauffeur","My Earnings — KOURI Driver"],"Revni ak Pèman":["Revenus et paiements","Earnings & Payouts"],"Swiv tout lajan ou antre, komisyon platfòm nan, ak demann retrè ou.":["Suivez vos gains, la commission de la plateforme et vos demandes de retrait.","Track your earnings, platform commission and payout requests."],"Balans Nèt Retrè":["Solde net retirable","Net Withdrawable Balance"],"Disponib pou transfè":["Disponible pour transfert","Available for transfer"],"Mande yon Payout (Retrè)":["Demander un retrait","Request Payout"],"Mande Transfè Revni Ou":["Demander le transfert de vos revenus","Request Earnings Transfer"],"Transfè yo fèt dirèkteman sou nimewo MonCash oswa NatCash ou nan mwens pase 24 èdtan.":["Les transferts sont envoyés sur votre MonCash ou NatCash en moins de 24h.","Transfers are sent to your MonCash or NatCash within 24 hours."],"Chwazi Mwayen Retrè":["Choisir le moyen de retrait","Choose Payout Method"],"Voye Demann Retrè a":["Envoyer la demande de retrait","Submit Payout Request"],"Demann Retrè Enskri":["Demande de retrait enregistrée","Payout Request Submitted"],"Grafik Revni Dènye 7 Jou yo":["Graphique des revenus (7 derniers jours)","Last 7 Days Earnings Chart"],"Semèn Sa A":["Cette semaine","This Week"],"Semèn An Kour":["Semaine en cours","Current Week"],"Istorik Kous — KOURI Chofè":["Historique des courses — KOURI Chauffeur","Ride History — KOURI Driver"],"Detay sou tout kous ou te kondwi, distans, ak revni nèt ou.":["Détails de toutes vos courses effectuées, distances et gains nets.","Details of all rides driven, distance and net earnings."],"Nòt ak Evalyasyon — KOURI Chofè":["Notes et avis — KOURI Chauffeur","Ratings & Reviews — KOURI Driver"],"Evalyasyon Pasaje yo":["Avis des passagers","Rider Reviews"],"Kenbe yon bon nòt pou w rete kalifye pou kous Konfò ak abònman VIP.":["Gardez une bonne note pour rester éligible aux courses Confort et abonnements VIP.","Keep a high rating to stay eligible for Comfort and VIP subscriptions."],"Baze sou 348 evalyasyon pasaje":["Basé sur 348 avis passagers","Based on 348 rider reviews"],"Kòmantè Pasaje yo Fèk Kite":["Commentaires récents des passagers","Recent Rider Comments"],"Pasaje Abònman Mwen — KOURI Chofè":["Mes abonnés — KOURI Chauffeur","My Subscribers — KOURI Driver"],"Pasaje Abònman Dedye":["Passagers abonnés dédiés","Dedicated Subscription Riders"],"Pasaje sa yo te chwazi w oswa administrasyon an te asiyen w pou transpòte yo sou orè regilye.":["Ces passagers vous ont été assignés pour des trajets réguliers.","These riders were assigned to you for scheduled recurring rides."],"Pwofil Chofè — KOURI":["Profil Chauffeur — KOURI","Driver Profile — KOURI"],"Machin & Plak":["Véhicule & Plaque","Vehicle & Plate"],"Mak ak Modèl":["Marque et modèle","Make & Model"],"Plak Imakrikilasyon":["Plaque d'immatriculation","License Plate"],"Koulè":["Couleur","Color"],"Ane Fabrikasyon":["Année","Year"],"Son alèt pou kous":["Sonnerie d'alerte course","Ride alert sound"],"Jwe yon son espesyal lè yon nouvo kous rive":["Jouer un son spécial lorsqu'une nouvelle course arrive","Play a special sound when a new ride arrives"],"Mande pasaje a kòd 6 chif ki sou ekran telefòn li an pou konfime kous la menm san entènèt.":["Demandez le code à 6 chiffres du passager pour confirmer la course même hors-ligne.","Ask the rider for the 6-digit PIN on their screen to confirm even offline."],"Mete kòd pasaje a (6 chif)":["Saisir le code passager (6 chiffres)","Enter rider code (6 digits)"],"Konfime pasaje a monte":["Confirmer la prise en charge","Confirm Rider Pickup"],"Mwen rive sou plas":["Je suis arrivé sur place","I have arrived"],"Fini kous la (Drop-off)":["Terminer la course","Complete Ride"],"Aksepte kous la":["Accepter la course","Accept Ride"],"Refize":["Refuser","Decline"],"Distans Kliyan:":["Distance client :","Pickup distance:"],"Distans Kous la:":["Distance trajet :","Trip distance:"],"Destinasyon Kliyan an:":["Destination client :","Rider destination:"],"Kolekte montan an nan men pasaje a:":["Encaisser auprès du passager :","Collect from rider:"],"Komisyon KOURI (15%):":["Commission KOURI (15%) :","KOURI Commission (15%):"],"Revni nèt ou:":["Votre gain net :","Your net earnings:"],"Kous la fini avèk siksè!":["Course terminée avec succès !","Ride completed successfully!"],"Tablodbò — KOURI Admin":["Tableau de bord — KOURI Admin","Dashboard — KOURI Admin"],"Kous yo — KOURI Admin":["Courses — KOURI Admin","Rides — KOURI Admin"],"Chofè — KOURI Admin":["Chauffeurs — KOURI Admin","Drivers — KOURI Admin"],"Pasaje yo — KOURI Admin":["Passagers — KOURI Admin","Riders — KOURI Admin"],"Kat an Dirèk — KOURI Admin":["Carte en direct — KOURI Admin","Live Map — KOURI Admin"],"Konfigirasyon Pri — KOURI Admin":["Configuration des tarifs — KOURI Admin","Pricing Rules — KOURI Admin"],"Zòn yo — KOURI Admin":["Zones — KOURI Admin","Zones — KOURI Admin"],"Abònman — KOURI Admin":["Abonnements — KOURI Admin","Subscriptions — KOURI Admin"],"Peman & Payouts — KOURI Admin":["Paiements & Retraits — KOURI Admin","Payments & Payouts — KOURI Admin"],"Kòd Promo — KOURI Admin":["Codes Promo — KOURI Admin","Promo Codes — KOURI Admin"],"SOS & Tikè — KOURI Admin":["SOS & Tickets — KOURI Admin","SOS & Tickets — KOURI Admin"],"WhatsApp Gateway — KOURI Admin":["Passerelle WhatsApp — KOURI Admin","WhatsApp Gateway — KOURI Admin"],"Chif D'Afè Jodi A":["Chiffre d'affaires du jour","Today's Revenue"],"Chofè An Liy":["Chauffeurs en ligne","Drivers Online"],"To Anilasyon":["Taux d'annulation","Cancellation Rate"],"Tan Rive Mwayen":["Temps d'arrivée moyen","Average ETA"],"Volim Kous pa Lè (Jodi a)":["Volume des courses par heure (Aujourd'hui)","Hourly Ride Volume (Today)"],"Mini-Kat Flòt An Dirèk":["Mini-carte flotte en direct","Live Fleet Mini-Map"],"Ouvri Gwo Kat":["Ouvrir la grande carte","Open Full Map"],"Detay Dènye Kous yo":["Détails des dernières courses","Recent Rides Details"],"Wè Tout Kous yo":["Voir toutes les courses","View All Rides"],"Tout Kous Platfòm nan":["Toutes les courses de la plateforme","All Platform Rides"],"Filtre, verifye anomalie offline, oswa re-jouwe wout GPS.":["Filtrez, vérifiez les anomalies hors-ligne ou rejouez les trajets GPS.","Filter, audit offline anomalies, or replay GPS routes."],"Verifye dokiman, apwouve aplikasyon, oswa sispann kont.":["Vérifiez les documents, approuvez les candidatures ou suspendez les comptes.","Verify documents, approve applications, or suspend accounts."],"Jere kont pasaje yo, ajiste balans bous yo, oswa bloke kont.":["Gérez les comptes passagers, ajustez les soldes ou bloquez des comptes.","Manage rider accounts, adjust wallet balances, or block accounts."],"Itilizatè Pasaje yo":["Utilisateurs Passagers","Rider Users"],"Pasaje Aktif":["Passagers actifs","Active Riders"],"Chofè Apwouve":["Chauffeurs approuvés","Approved Drivers"],"Ap Tann Apwobasyon (3)":["En attente d'approbation (3)","Pending Approval (3)"],"Tout (42)":["Tous (42)","All (42)"],"Tout":["Tout","All"],"Bloke":["Bloquer","Block"],"Sispann":["Suspendre","Suspend"],"Ouvri":["Ouvrir","Open"],"Rezoud":["Résoudre","Resolve"],"Rejte":["Rejeter","Reject"],"Ajiste Bous":["Ajuster portefeuille","Adjust Wallet"],"Re-asiyen Kous":["Réassigner la course","Reassign Ride"],"Chanje Chofè":["Changer de chauffeur","Change Driver"],"Jesyon Peman PayPlop & File D'atant MonCash / NatCash":["Gestion des paiements PayPlop & File MonCash / NatCash","PayPlop Payment Management & MonCash / NatCash Queue"],"Konfigirasyon pasrèl PayPlop an dirèk, odit litij ak validasyon tranzaksyon pasaje ak chofè yo.":["Configuration en direct de PayPlop, audit des litiges et validation des transactions.","Live PayPlop gateway config, dispute audit and transaction validation."],"Anrejistre Paramèt Peman yo":["Enregistrer les paramètres de paiement","Save Payment Settings"],"Paramèt MonCash ak NatCash yo mete ajou avèk siksè.":["Paramètres MonCash et NatCash mis à jour avec succès.","MonCash and NatCash settings updated successfully."],"Demann Retrè Chofè (Payout Requests)":["Demandes de retrait chauffeur","Driver Payout Requests"],"Istwa & Odit Tranzaksyon PayPlop (Dispute Resolution)":["Historique & Audit des transactions PayPlop","PayPlop Transaction History & Audit"],"Nimewo Resepsyon / Machann":["Numéro de réception / marchand","Merchant Phone Number"],"Rafrechi Lis la":["Actualiser la liste","Refresh List"],"Rafrechi Estati":["Actualiser le statut","Refresh Status"],"Anrejistre Tarif yo":["Enregistrer les tarifs","Save Pricing Rules"],"Anrejistre Mak":["Enregistrer la marque","Save Branding"],"Nouvo koulè ak logo yo aplike sou tout sit la.":["Les nouvelles couleurs et le logo sont appliqués sur tout le site.","New colors and logo applied site-wide."],"Paramèt Global & Jesyon Mak (Branding)":["Paramètres globaux & Image de marque","Global Settings & Branding"],"Chanje logo, koulè tèm, règleman operasyonèl ak lis administratè yo.":["Modifiez le logo, les couleurs, les règles et la liste des administrateurs.","Customize logo, theme colors, operational rules and admin users."],"Jesyon Administratè yo (admin_users)":["Gestion des administrateurs (admin_users)","Admin Users Management"],"Ajoute Nouvo Imèl Admin":["Ajouter un nouvel e-mail admin","Add New Admin Email"],"Ajoute":["Ajouter","Add"],"Kontwòl CVISUAL WhatsApp Gateway":["Contrôle CVISUAL WhatsApp Gateway","CVISUAL WhatsApp Gateway Control"],"Voye yon Mesaj Tès WhatsApp":["Envoyer un message test WhatsApp","Send WhatsApp Test Message"],"Voye sou WhatsApp":["Envoyer sur WhatsApp","Send via WhatsApp"],"Verifye si Nimewo a Gen WhatsApp":["Vérifier si le numéro a WhatsApp","Check if Number Has WhatsApp"],"Tcheke Nimewo":["Vérifier le numéro","Check Number"],"Evènman Otomatik KOURI (Automatic Triggers)":["Déclencheurs automatiques KOURI","KOURI Automatic Triggers"],"Kreye Kòd Promo":["Créer un code promo","Create Promo Code"],"Kòd Rabè & Pwogram Parenaj":["Codes promo & Programme de parrainage","Promo Codes & Referral Program"],"Jesyon Abònman & Asiyasyon Chofè Dedye":["Gestion des abonnements & Chauffeurs dédiés","Subscriptions & Dedicated Driver Assignment"],"Kreye Nouvo Plan":["Créer un nouveau forfait","Create New Plan"],"Edite Plan":["Modifier le forfait","Edit Plan"],"Zòn Jeyografik & Matris Pri Fiks":["Zones géographiques & Grille tarifaire fixe","Geographic Zones & Fixed Price Matrix"],"Trase Nouvo Zòn":["Tracer une nouvelle zone","Draw New Zone"],"Ajoute Pri Zòn":["Ajouter un tarif de zone","Add Zone Rate"],"Alèt SOS Deklanche an Tan Reyèl":["Alertes SOS déclenchées en temps réel","Real-Time SOS Alerts"],"Pa gen alèt aktif kounye a":["Aucune alerte active pour le moment","No active alerts right now"],"Tikè Sipò Kliyan":["Tickets Support Client","Customer Support Tickets"],"Reponn Kliyan":["Répondre au client","Reply to Customer"],"Aksyon":["Action","Action"],"Estati":["Statut","Status"],"Dat":["Date","Date"],"Dat & Lè":["Date & Heure","Date & Time"],"Kategori":["Catégorie","Category"],"Wòl":["Rôle","Role"],"Sijè":["Sujet","Subject"],"Pasaje":["Passager","Rider"],"Chofè":["Chauffeur","Driver"],"Aktif":["Actif","Active"],"An Kou":["En cours","In Progress"],"Ap Tann":["En attente","Pending"],"Konplete":["Terminé","Completed"],"Dezaktive":["Désactivé","Disabled"],"Pran:":["Départ :","Pickup:"],"Rive:":["Arrivée :","Drop-off:"],"Depa:":["Départ :","Pickup:"],"Wout:":["Trajet :","Route:"],"Chofè:":["Chauffeur :","Driver:"],"Kòd Kous":["Code course","Ride Code"],"Kòd Referans":["Code référence","Reference ID"],"ID Kous":["ID Course","Ride ID"],"ID Tikè":["ID Ticket","Ticket ID"],"ID Tranzaksyon Pasrèl":["ID Transaction Passerelle","Gateway Transaction ID"],"Aksyon Litij":["Action litige","Dispute Action"],"Destinasyon Transfè":["Destination du transfert","Transfer Destination"],"Itilize pozisyon mwen":["Utiliser ma position","Use my location"],"Kòmanse Wout":["Démarrer la course","Start Trip"],"Pataje kous la":["Partager la course","Share ride"],"Rele":["Appeler","Call"],"Mesaj":["Message","Message"],"SOS Ijans":["SOS Urgence","Emergency SOS"],"Rive vè 4:45 PM":["Arrivée vers 16h45","Arriving around 4:45 PM"],"Biwo / Travay":["Bureau / Travail","Office / Work"],"Aewopò Mais Gâté":["Aéroport Mais Gâté","Mais Gâté Airport"],"Fiks Zòn":["Tarif Fixe","Flat Rate"],"ETA 4 min • 1 pasaje":["ETA 4 min • 1 passager","ETA 4 min • 1 passenger"],"ETA 6 min • 4 plas":["ETA 6 min • 4 places","ETA 6 min • 4 seats"],"ETA 8 min • SUV VIP":["ETA 8 min • SUV VIP","ETA 8 min • VIP SUV"],"Nou kontakte chofè ki pi pre a nan kategori Klasik la.":["Nous contactons le chauffeur le plus proche.","Contacting the nearest driver."],"Anile demann lan":["Annuler la demande","Cancel request"],"Monte nan Machin (Kòmanse Wout la)":["Monter à bord (Démarrer)","Board Vehicle (Start Trip)"],"Destinasyon:":["Destination :","Destination:"],"Destinasyon :":["Destination :","Destination:"],"Èd & Sipò WhatsApp":["Aide & Support WhatsApp","WhatsApp Help & Support"]};
/* KOURI_PHRASE_MAP_END */

class I18nEngine {
  constructor() {
    this.currentLang = localStorage.getItem('kouri_lang') || 'ht';
    this.currentCurrency = localStorage.getItem('kouri_currency') || 'HTG';
    this.usdRate = 132.0;
    this._origText = new WeakMap();
    this._origAttr = new WeakMap();
    this._isTranslating = false;
    this._htToKey = null;
  }

  _ensureReverseDict() {
    if (this._htToKey) return;
    this._htToKey = {};
    Object.entries(DICTIONARY.ht || {}).forEach(([k, v]) => {
      if (typeof v === 'string') {
        this._htToKey[v.replace(/\s+/g, ' ').trim()] = k;
      }
    });
  }

  _translatePhrase(raw, lang) {
    if (!raw || lang === 'ht') return raw;
    const norm = raw.replace(/\s+/g, ' ').trim();
    if (!norm) return raw;
    const hit = PHRASE_MAP[norm];
    if (hit) {
      return lang === 'fr' ? hit[0] : (hit[1] || hit[0]);
    }
    this._ensureReverseDict();
    const key = this._htToKey[norm];
    if (key && DICTIONARY[lang] && DICTIONARY[lang][key]) {
      return DICTIONARY[lang][key];
    }
    return null;
  }

  getLang() {
    return this.currentLang;
  }

  setLang(lang, opts = {}) {
    if (!DICTIONARY[lang]) return;
    this.currentLang = lang;
    localStorage.setItem('kouri_lang', lang);
    document.documentElement.lang = lang;
    this.translateDOM();
    window.dispatchEvent(new CustomEvent('kouri:language-changed', { detail: { lang } }));

    // Persist selected language across pages & devices in Supabase if logged in
    if (!opts.skipRemote && window.authService && typeof window.authService.updateProfile === 'function') {
      try {
        const sess = localStorage.getItem('kouri_auth_session');
        if (sess) {
          window.authService.updateProfile({ language: lang }).catch(() => {});
        }
      } catch (e) {}
    }
  }

  getCurrency() {
    return this.currentCurrency;
  }

  setCurrency(cur) {
    if (cur !== 'HTG' && cur !== 'USD') return;
    this.currentCurrency = cur;
    localStorage.setItem('kouri_currency', cur);
    this.translateDOM();
    window.dispatchEvent(new CustomEvent('kouri:currency-changed', { detail: { cur } }));
  }

  t(key, fallback = '') {
    const langDict = DICTIONARY[this.currentLang] || DICTIONARY.ht;
    if (langDict[key] !== undefined) return langDict[key];
    if (DICTIONARY.ht[key] !== undefined) return DICTIONARY.ht[key];
    return fallback || key;
  }

  formatMoney(amountInHTG, targetCurrency = null) {
    const cur = targetCurrency || this.currentCurrency;
    const num = parseFloat(amountInHTG) || 0;
    if (cur === 'USD') {
      const usdVal = num / this.usdRate;
      return `$${usdVal.toFixed(2)} USD`;
    }
    return `${Math.round(num).toLocaleString('fr-FR')} HTG`;
  }

  translateDOM(container = document) {
    if (this._isTranslating) return;
    this._isTranslating = true;
    try {
      const root = container === document ? document.body : container;
      if (!root) return;

      // 1. Explicit [data-i18n] keys
      const elements = container.querySelectorAll('[data-i18n]');
      elements.forEach(el => {
        const key = el.getAttribute('data-i18n');
        const text = this.t(key);
        if (text) {
          if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
            if (el.hasAttribute('placeholder')) el.setAttribute('placeholder', text);
          } else {
            const icon = el.querySelector('i, svg');
            const span = el.querySelector('span');
            if (span && !span.hasAttribute('data-i18n')) {
              span.textContent = text;
            } else if (icon) {
              let replaced = false;
              for (let child of el.childNodes) {
                if (child.nodeType === Node.TEXT_NODE && child.nodeValue.trim()) {
                  child.nodeValue = ' ' + text;
                  replaced = true;
                  break;
                }
              }
              if (!replaced) el.innerHTML = `${icon.outerHTML} <span>${text}</span>`;
            } else {
              el.textContent = text;
            }
          }
        }
      });

      // 2. Explicit placeholders
      container.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        const text = this.t(key);
        if (text) el.setAttribute('placeholder', text);
      });

      // 3. Currency values
      container.querySelectorAll('[data-money-htg]').forEach(el => {
        const htgVal = parseFloat(el.getAttribute('data-money-htg')) || 0;
        el.textContent = this.formatMoney(htgVal);
      });

      // 4. Universal text-node translator (covers ALL 36 pages including Admin/Driver/Account)
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          const p = node.parentElement;
          if (!p) return NodeFilter.FILTER_REJECT;
          const tag = p.tagName;
          if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'TEXTAREA' || tag === 'CODE') {
            return NodeFilter.FILTER_REJECT;
          }
          if (p.closest('[data-i18n], [data-no-i18n]')) return NodeFilter.FILTER_REJECT;
          if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        }
      });

      const nodes = [];
      let curNode;
      while ((curNode = walker.nextNode())) nodes.push(curNode);

      nodes.forEach(node => {
        if (!this._origText.has(node)) {
          this._origText.set(node, node.nodeValue);
        }
        const orig = this._origText.get(node);
        if (this.currentLang === 'ht') {
          if (node.nodeValue !== orig) node.nodeValue = orig;
          return;
        }
        const lead = orig.match(/^\s*/)?.[0] || '';
        const trail = orig.match(/\s*$/)?.[0] || '';
        const tr = this._translatePhrase(orig, this.currentLang);
        if (tr) {
          const nextVal = lead + tr + trail;
          if (node.nodeValue !== nextVal) node.nodeValue = nextVal;
        }
      });

      // 5. Universal placeholder & title attributes
      root.querySelectorAll('input[placeholder], textarea[placeholder], [title]').forEach(el => {
        if (!this._origAttr.has(el)) {
          this._origAttr.set(el, {
            placeholder: el.getAttribute('placeholder'),
            title: el.getAttribute('title')
          });
        }
        const origAttrs = this._origAttr.get(el);
        if (!el.hasAttribute('data-i18n-placeholder') && origAttrs.placeholder) {
          const nextPh = this.currentLang === 'ht' ? origAttrs.placeholder : (this._translatePhrase(origAttrs.placeholder, this.currentLang) || origAttrs.placeholder);
          if (el.getAttribute('placeholder') !== nextPh) el.setAttribute('placeholder', nextPh);
        }
        if (origAttrs.title) {
          const nextTitle = this.currentLang === 'ht' ? origAttrs.title : (this._translatePhrase(origAttrs.title, this.currentLang) || origAttrs.title);
          if (el.getAttribute('title') !== nextTitle) el.setAttribute('title', nextTitle);
        }
      });

      // 6. Document title
      if (container === document) {
        if (!this._origDocTitle) this._origDocTitle = document.title;
        const nextDocTitle = this.currentLang === 'ht' ? this._origDocTitle : (this._translatePhrase(this._origDocTitle, this.currentLang) || this._origDocTitle);
        document.title = nextDocTitle;
      }

      if (window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons();
      }
    } finally {
      this._isTranslating = false;
    }
  }
}

window.i18n = new I18nEngine();
window.t = (key, fallback) => window.i18n.t(key, fallback);
window.formatMoney = (amt, cur) => window.i18n.formatMoney(amt, cur);

document.addEventListener('DOMContentLoaded', () => {
  document.documentElement.lang = window.i18n.getLang();
  window.i18n.translateDOM();

  // Observe dynamic DOM updates (e.g. tables, modals, bottom sheet steps)
  let rafScheduled = false;
  const obs = new MutationObserver(() => {
    if (window.i18n._isTranslating || rafScheduled || window.i18n.getLang() === 'ht') return;
    rafScheduled = true;
    requestAnimationFrame(() => {
      rafScheduled = false;
      window.i18n.translateDOM();
    });
  });
  if (document.body) {
    obs.observe(document.body, { childList: true, subtree: true });
  }
});
