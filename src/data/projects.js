/* 05_Tech_Spec.md §6 — ProjectData schema */
/* 06_Content.md §2 — Project copy */
/* 07_Asset_Manifest.md §1 — Thumbnail paths */

const projects = [
  {
    id: "qid",
    title: "Quick Information Delivery (QID)",
    subtitle: "Software Engineering Internship",
    category: "web",
    focusDescription:
      "Fleet monitoring dashboard that brings GPS positions, vehicle status, and delivery progress into one view for dispatchers.",
    highlights: [
      "Inspect a vehicle on the map alongside its current route and delivery stops.",
      "Receive telemetry over Server-Sent Events, with polling as a fallback.",
    ],
    techTags: ["React", "TypeScript", "Leaflet", "Express", "MySQL"],
    thumbnail: "/images/projects/qid-monitoring.webp",
    demoMedia: {
      status: "Simulated data",
      note: "The real monitoring interface rendered with simulated fleet, route, and stop data. The internal dashboard is not linked.",
      gallery: [{
        src: "/images/projects/qid-monitoring.webp",
        title: "Fleet monitoring dashboard",
        description: "Fleet status on the left, a map in the center, and delivery progress for the selected vehicle on the right.",
      }],
    },
    featured: true,
    order: 0,
  },
  {
    id: "gap-sense",
    title: "Gap Sense",
    subtitle: "Dicoding Capstone Project",
    category: "ai",
    focusDescription:
      "AI-powered skill-gap analysis platform for IT fresh graduates. Uses SentenceTransformers (SBERT) for semantic similarity matching between user skills and real-world job posting data, a TensorFlow classification model, and a Groq-based AI career consultation module — delivered end-to-end via Streamlit, backed by FastAPI.",
    highlights: [
      "Led a 4-person capstone team; conceived the core product idea.",
      "Deployed FastAPI/AI backend to Hugging Face Spaces; Streamlit dashboard live at gapsense.streamlit.app.",
    ],
    techTags: [
      "Python",
      "FastAPI",
      "Streamlit",
      "TensorFlow",
      "SentenceTransformers",
      "Groq",
    ],
    thumbnail: "/images/projects/gap-sense.webp",
    demoUrl: "https://gapsense.streamlit.app",
    repoUrl: "https://github.com/Alvin-Ardiyansyah/Capstone-Project-Dicoding",
    featured: true,
    order: 1,
  },
  {
    id: "cuanify",
    title: "Cuanify",
    subtitle: "Academic Project",
    category: "ai",
    focusDescription:
      "AI-powered personal finance assistant combining Random Forest financial-health classification (Kritis/Sehat/Waspada) with Google Gemini 2.5 Flash advisory narratives. Features synthetic dataset generation pipeline for cold-start and full-stack integration with React Native, Laravel 11, and FastAPI.",
    highlights: [
      "Engineered synthetic data generation pipeline to resolve cold-start data scarcity in financial health modeling.",
      "Secured with Google OAuth and Laravel Sanctum in a clean monorepo architecture.",
    ],
    techTags: [
      "React Native",
      "Laravel 11",
      "FastAPI",
      "Random Forest",
      "Scikit-learn",
      "Gemini 2.5 Flash",
      "MySQL",
    ],
    thumbnail: "/images/projects/cuanify.jpeg",
    demoUrl: undefined,
    demoMedia: {
      status: "Live demo retired",
      walkthroughUrl: "/videos/cuanify-walkthrough.mp4",
      poster: "/images/projects/walkthrough/cuanify/01-home.webp",
      note: "The hosted build is offline (the free-tier Laravel + FastAPI stack was retired). This walkthrough was captured from the real React Native (Expo) client running locally, served by a harness that replays the backend's exact API response contracts — so the UI, navigation, and states shown are the genuine application, not a mockup.",
      gallery: [
        {
          src: "/images/projects/walkthrough/cuanify/01-home.webp",
          title: "Home dashboard",
          description: "Total balance, income vs. expense, monthly spending ratio, and recent transactions with skeleton loaders.",
        },
        {
          src: "/images/projects/walkthrough/cuanify/02-home-insight.webp",
          title: "AI insight & trend chart",
          description: "Random Forest health classification (Sehat/Stabil/Kritis) paired with a Gemini-generated advisory narrative.",
        },
        {
          src: "/images/projects/walkthrough/cuanify/03-analytics.webp",
          title: "Analytics",
          description: "Range switcher (week/month/year) with a trend bar chart and category distribution breakdown.",
        },
        {
          src: "/images/projects/walkthrough/cuanify/04-add-transaction.webp",
          title: "Add transaction",
          description: "Animated expense/income switcher, live Rp thousand-separator input, and emoji-mapped category chips.",
        },
        {
          src: "/images/projects/walkthrough/cuanify/05-profile.webp",
          title: "Profile & settings",
          description: "Google OAuth session, editable profile, and notification preferences secured by Laravel Sanctum.",
        },
      ],
    },
    repoUrl: "https://github.com/nabilmkr/Cuanify",
    featured: true,
    order: 2,
  },
  {
    id: "luxe-news",
    title: "Luxe News",
    subtitle: "Academic Project",
    category: "web",
    focusDescription:
      "Full-scale monorepo gaming news portal separating a public frontend (React 18, Vite, Tailwind CSS) from a REST API backend (Laravel 12). Engineered the Laravel backend, Filament CMS, and 50+ REST API endpoints covering news, games, tournaments, categories, banners, and comments. Secured all endpoints with Laravel Sanctum; slug-based routing reduces manual publishing overhead.",
    highlights: [
      "50+ REST API endpoints with Filament CMS admin management.",
      "Lazy loading and on-demand Axios API calls for optimal initial load performance.",
    ],
    techTags: [
      "React 18",
      "Vite",
      "Tailwind CSS",
      "Laravel 12",
      "Filament",
      "MySQL",
      "Laravel Sanctum",
    ],
    thumbnail: "/images/projects/walkthrough/luxe-news/01-home.webp",
    demoUrl: undefined,
    demoMedia: {
      status: "Live demo retired",
      walkthroughUrl: "/videos/luxe-news-walkthrough.mp4",
      poster: "/images/projects/walkthrough/luxe-news/01-home.webp",
      note: "The hosted deployment is offline (its backend at luxenews.novatix.site no longer resolves). This walkthrough was captured from the real React frontend running locally against a harness that replays the Laravel REST API's exact response contracts — the rendered pages and data shown are the genuine application.",
      gallery: [
        {
          src: "/images/projects/walkthrough/luxe-news/01-home.webp",
          title: "Home — hero & featured carousel",
          description: "Landing page with rotating hero carousel, hot-news grid, and genre navigation.",
        },
        {
          src: "/images/projects/walkthrough/luxe-news/02-games.webp",
          title: "Games catalogue",
          description: "Filterable game grid (MOBA/FPS/RPG/Battle Royale) driven by the /games and /categories endpoints.",
        },
        {
          src: "/images/projects/walkthrough/luxe-news/03-moba-category.webp",
          title: "MOBA category & banner carousel",
          description: "Category page with Filament-managed banner slider, search, and article list.",
        },
        {
          src: "/images/projects/walkthrough/luxe-news/04-tournaments.webp",
          title: "Esports tournaments",
          description: "Tournament listings with status filters, search, prize pools, and detail routing by slug.",
        },
        {
          src: "/images/projects/walkthrough/luxe-news/05-news-detail.webp",
          title: "Article detail & comments",
          description: "Slug-based article page with category metadata and a working comment form.",
        },
      ],
    },
    repoUrl: "https://github.com/nabilmkr/Luxe-News",
    featured: true,
    order: 3,
  },
  {
    id: "smart-fan-control",
    title: "Smart Fan CV Control",
    subtitle: "Academic Project",
    category: "ai",
    focusDescription:
      "Touchless smart fan controller on Raspberry Pi 4 using DeepFace (ArcFace) biometric face verification to gate access and MediaPipe hand gesture recognition (1–5 fingers) to adjust fan speed via GPIO/PWM. Orchestrated locally via Finite State Machine (FSM) and FastAPI without cloud dependency.",
    highlights: [
      "Real-time edge computer vision inference on Raspberry Pi 4.",
      "FSM architecture orchestrating biometric security and touchless PWM hardware control.",
    ],
    techTags: [
      "Raspberry Pi 4",
      "DeepFace (ArcFace)",
      "MediaPipe",
      "FastAPI",
      "OpenCV",
      "GPIO/PWM",
    ],
    thumbnail: "/images/projects/smart-fan.png",
    demoUrl: undefined,
    demoMedia: {
      status: "Hardware-dependent",
      note: "Runs on a physical Raspberry Pi 4 with a camera and a PWM-driven fan, so there is no web demo to host. The screenshot below is a real capture of the application running: MediaPipe hand-landmark tracking over a live webcam feed, and the gesture-mapped fan speed (SPEED: 4).",
      gallery: [
        {
          src: "/images/projects/walkthrough/smart-fan/01-app.webp",
          title: "Live inference & fan control",
          description: "MediaPipe 21-point hand landmarks drawn over the webcam feed, with the current fan speed reported in the status bar. The face and account name are covered for privacy.",
        },
      ],
    },
    repoUrl: "https://github.com/nabilmkr/smart-fan-cv-control",
    featured: true,
    order: 4,
  },
];

export default projects
  .filter((p) => p.featured)
  .sort((a, b) => a.order - b.order);
