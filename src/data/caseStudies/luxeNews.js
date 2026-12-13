/* SPEC-13 — Luxe News: Gaming & Esports News Portal
/* SPEC-13 Part — Level 2 (Medium Project)
/* Per-project case study data (split from projectCaseStudies.js) */

export const luxeNews = {
  id: "luxe-news",
  title: "Luxe News",
  tagline: "A modern gaming news platform built with React and Laravel, featuring dynamic content management through REST APIs and an integrated admin dashboard.",
  overview: {
    role: "Backend Developer & REST API Developer",
    duration: "3–4 months",
    teamSize: 4,
    status: "Completed",
    database: "MySQL",
    technologies: ["React 18", "Vite", "Tailwind CSS", "Laravel 12", "Filament", "Laravel Sanctum", "MySQL"],
  },
  context:
    "Luxe News was built as a portfolio project to demonstrate a full-stack news platform with editorial workflows for news, tournaments, banners, and comments. The project separates public content delivery from administrative publishing so editors can update content without code changes.",
  problem:
    "Many gaming news websites require manual content updates or tightly couple frontend pages with backend logic. This makes publishing new articles, tournaments, banners, or categories inefficient and increases maintenance effort. The project aimed to separate content management from presentation so administrators could update information through an admin interface while users always received dynamic content.",
  users: {
    primary: ["Gaming editors and publishers"],
    secondary: ["Readers seeking curated gaming news", "Esports audiences"],
  },
  goals: [
    "Build a CMS-driven news portal with 50+ REST API endpoints.",
    "Keep editorial publishing secure and efficient through role-based admin access.",
    "Separate frontend and backend development via standardized API contracts.",
  ],
  constraints: [
    "Need to demonstrate both frontend and backend capabilities in one portfolio example.",
    "Limited time to implement a full CMS workflow.",
    "4-person team with 1 frontend and 1 backend developer.",
  ],
  alternatives: [
    {
      option: "Static blog frontend only",
      pros: ["Faster completion", "Simpler deployment"],
      cons: ["Less backend depth", "No CMS support"],
    },
    {
      option: "Headless CMS service (Contentful, Strapi)",
      pros: ["Faster content management", "Less backend work"],
      cons: ["Less hands-on backend engineering", "External dependency"],
    },
    {
      option: "Custom Laravel backend with Filament CMS",
      pros: ["Full control over API design", "Demonstrates backend engineering"],
      cons: ["Longer development time", "More maintenance responsibility"],
    },
  ],
  challenges: [
    {
      challenge: "Managing multiple content types within one backend.",
      why: "The system needed to support news, tournaments, categories, banners, and comments while maintaining a consistent API structure across all resources.",
      response: "Built reusable REST API resources using Laravel and centralized content management through Filament Admin. Standardized response formats and error handling across all endpoints.",
      outcome: "Content became easier to maintain and new resources could be added without restructuring the application.",
    },
    {
      challenge: "Reducing unnecessary frontend loading on the homepage.",
      why: "The homepage displays multiple visual assets and dynamic content. Rendering everything immediately would increase initial load time significantly.",
      response: "Implemented lazy loading for selected React pages and components. Used Axios for on-demand API calls rather than fetching all data at once.",
      outcome: "The homepage requests only the content it needs instead of fetching all resources up front.",
    },
    {
      challenge: "Keeping frontend and backend development independent.",
      why: "Both applications needed to evolve without tightly coupling implementation details.",
      response: "Separated responsibilities using REST APIs between Laravel and React. API contracts were documented first, enabling parallel development.",
      outcome: "Frontend and backend could be developed independently while communicating through standardized endpoints.",
    },
  ],
  implementation: [
    {
      area: "Backend API",
      technology: ["Laravel 12", "MySQL", "Laravel Sanctum"],
      responsibility:
        "Developed 50+ REST API endpoints for news, categories, tournaments, banners, and comments. Secured all endpoints with Laravel Sanctum authentication.",
    },
    {
      area: "Admin CMS",
      technology: ["Filament", "Laravel 12"],
      responsibility:
        "Configured Filament admin panel for content administrators to manage all content types without touching source code.",
    },
    {
      area: "Frontend",
      technology: ["React 18", "Vite", "Tailwind CSS", "Axios"],
      responsibility:
        "Built a responsive public-facing news portal that consumes the Laravel REST API. Implemented lazy loading and optimistic UI updates.",
    },
    {
      area: "Authentication",
      technology: ["Laravel Sanctum"],
      responsibility:
        "Protected administrative endpoints with session-based auth for Filament and token-based auth for API access.",
    },
  ],
  architecture:
    "Administrator → Filament Admin → Laravel REST API → MySQL (news, tournaments, categories, banners, comments) → REST API → React Frontend → Visitor.",
  decisions: [
    {
      technology: "Laravel 12",
      reason: "Provides built-in routing, an ORM, and first-party authentication for REST API development.",
      tradeoff: "PHP ecosystem compared to Python-based alternatives.",
      contribution: "Served as the primary backend service exposing application data.",
    },
    {
      technology: "Filament Admin",
      reason: "Rapid development of administrative interfaces.",
      tradeoff: "Adds dependency on Filament ecosystem.",
      contribution: "Allows administrators to manage application content without modifying source code.",
    },
    {
      technology: "React 18",
      reason: "Component-based architecture simplifies reusable UI development.",
      tradeoff: "Requires explicit state management.",
      contribution: "Delivered responsive user interface consuming backend APIs.",
    },
    {
      technology: "React Router",
      reason: "Supports dynamic routing using slugs.",
      tradeoff: "Requires coordination of paths and dynamic params.",
      contribution: "Enables pages such as /news/{slug} without manual routing.",
    },
    {
      technology: "Laravel Sanctum",
      reason: "Protect authenticated API endpoints.",
      tradeoff: "Requires session or token storage on the client side.",
      contribution: "Provides secure authentication for administrative functionality.",
    },
    {
      technology: "Tailwind CSS",
      reason: "Accelerates responsive interface development.",
      tradeoff: "Adds Tailwind-specific syntax inline inside React classes.",
      contribution: "Maintains consistent design system across pages.",
    },
  ],
  tradeOffs: [
    {
      decision: "Implement a custom Laravel backend instead of a headless SaaS CMS.",
      benefit: "Full control over API design and database schema. Backend work is implemented directly rather than configured through a third party.",
      cost: "Longer development time and more maintenance responsibility.",
    },
    {
      decision: "Use Filament for admin panel.",
      benefit: "Rapid development of administrative interfaces without custom UI code.",
      cost: "Adds dependency on the Filament ecosystem. Less flexible for complex publishing workflows.",
    },
    {
      decision: "Slug-based routing for content pages.",
      benefit: "SEO-friendly URLs. Allows administrators to update slugs without code changes.",
      cost: "Requires careful slug uniqueness validation and redirect handling on updates.",
    },
  ],
  result: [
    "Delivered 50+ REST API endpoints covering five content types: news, categories, tournaments, banners, and comments.",
    "All administrative endpoints are protected by Laravel Sanctum, and content is managed through a Filament admin panel instead of direct database edits.",
    "Frontend and backend run as separate applications connected only through REST APIs, so the React client can change without touching Laravel.",
  ],
  reflection:
    "This project reinforced the importance of separating presentation and business logic. Using Laravel as an API backend and React as the presentation layer simplified maintenance and reduced coupling between applications. Developing with Filament also showed how an admin panel lets editors manage content without code changes.",
  futureImprovements: [
    "Add full-text search for news articles.",
    "Implement tournament filtering by game, date, and prize pool.",
    "Build an image optimization pipeline for automatic thumbnail generation.",
    "Add pagination improvements with infinite scroll and filter persistence.",
  ],
  technologies: [
    "React 18",
    "Vite",
    "Tailwind CSS",
    "Laravel 12",
    "Filament",
    "Laravel Sanctum",
    "MySQL",
    "Axios",
  ],
};
