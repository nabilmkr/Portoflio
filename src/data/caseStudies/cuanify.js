/* SPEC-13 — Cuanify: AI-Powered Financial Tracker
/* SPEC-13 Part — Level 2 (Medium Project)
/* Per-project case study data (split from projectCaseStudies.js) */

export const cuanify = {
  id: "cuanify",
  title: "Cuanify",
  tagline: "An AI-powered personal finance assistant that analyzes spending habits and generates personalized financial recommendations through machine learning and generative AI.",
  overview: {
    role: "Full-Stack Developer & AI Engineer",
    duration: "3–4 months",
    teamSize: 3,
    status: "Completed",
    database: "MySQL",
    technologies: ["React Native", "Laravel 11", "FastAPI", "Random Forest (Scikit-learn)", "Google Gemini 2.5 Flash", "Laravel Sanctum", "Google OAuth"],
  },
  context:
    "Cuanify was developed to combine finance tracking, predictive analytics, and automated advice in a single mobile dashboard. The project transforms passive expense recording into active financial health understanding through AI-driven analysis.",
  problem:
    "Most financial tracking applications only record transactions without helping users understand their financial behavior. Users often know where money is spent but struggle to identify unhealthy spending patterns or receive practical recommendations for improvement. Cuanify aims to transform financial records into actionable insights through AI-driven analysis.",
  users: {
    primary: ["Students", "Young adults", "Beginner budget planners"],
    secondary: ["Tech-savvy users seeking automated advisory support"],
  },
  goals: [
    "Provide clear financial health predictions (Healthy, Stable, Critical).",
    "Generate advisory narratives grounded in the classified financial state rather than generic tips.",
    "Protect API access with Google OAuth for login and Laravel Sanctum for token authentication.",
  ],
  constraints: [
    "Personal project scope with non-production data sources.",
    "Need to integrate multiple technology stacks in one monorepo.",
    "AI inference depends on external Gemini API availability.",
  ],
  alternatives: [
    {
      option: "Simple budget tracker only",
      pros: ["Faster to build", "Low data requirements"],
      cons: ["Less insight", "No predictive value"],
    },
    {
      option: "Full analytics platform with charts and dashboards",
      pros: ["Rich insight", "More engagement"],
      cons: ["Longer build time", "Higher complexity"],
    },
    {
      option: "ML classification + AI advisory narrative",
      pros: ["Combines prediction and explanation", "Demonstrates full AI pipeline"],
      cons: ["Requires separate ML and LLM services", "External API dependency"],
    },
  ],
  challenges: [
    {
      challenge: "Building an AI pipeline that produces meaningful financial insights.",
      why: "Machine learning classification (Healthy/Stable/Critical) and generative AI advisory text serve different purposes and require different processing stages.",
      response: "Separated the workflow into structured stages: Random Forest classifies financial health first, then contextual information is sent to Gemini for personalized narrative generation.",
      outcome: "Advice is generated from the classified financial state, so recommendations stay consistent with the user's actual condition.",
    },
    {
      challenge: "Integrating AI services without affecting backend stability.",
      why: "AI inference requires additional computation time and depends on external services that may be slow or unavailable.",
      response: "Separated the AI pipeline into a FastAPI microservice while Laravel handled authentication and business logic.",
      outcome: "Laravel handles requests without waiting on AI processing; the FastAPI service owns all model and Gemini calls.",
    },
    {
      challenge: "Maintaining secure authentication across the mobile application.",
      why: "User authentication needed to remain simple (Google OAuth) while protecting all API access.",
      response: "Implemented Google OAuth for user login and Laravel Sanctum for securing all API endpoints.",
      outcome: "Google OAuth handles login, so users do not create and manage a separate password.",
    },
    {
      challenge: "Connecting multiple application layers (React Native, Laravel, FastAPI, ML, Gemini AI).",
      why: "The monorepo contains five distinct service layers that must communicate reliably.",
      response: "Established a layered architecture where each service performs a single responsibility and communicates through well-defined interfaces.",
      outcome: "React Native, Laravel, FastAPI, and the AI model can each be changed without rewriting the others.",
    },
  ],
  implementation: [
    {
      area: "Mobile Application",
      technology: ["React Native", "Expo"],
      responsibility:
        "Built the mobile interface for transaction input, a financial dashboard, and AI insight display.",
    },
    {
      area: "Backend API",
      technology: ["Laravel 11", "MySQL", "Laravel Sanctum"],
      responsibility:
        "Manages user authentication, REST APIs, and data storage for transactions and financial summaries.",
    },
    {
      area: "AI Service",
      technology: ["FastAPI", "Python", "Scikit-learn", "Google Gemini 2.5 Flash"],
      responsibility:
        "Executes data preprocessing, Random Forest classification for financial health, and Gemini-powered advisory narrative generation.",
    },
    {
      area: "Authentication",
      technology: ["Google OAuth", "Laravel Sanctum"],
      responsibility:
        "Google OAuth handles user login. Laravel Sanctum secures all API communication between mobile app and backend.",
    },
  ],
  architecture:
    "Mobile User → React Native → Laravel REST API → MySQL (transactions) → FastAPI → Random Forest (health classification) → Google Gemini 2.5 Flash → Personalized Financial Recommendation → Laravel → React Native.",
  decisions: [
    {
      technology: "React Native",
      reason: "Build Android and iOS applications from a single codebase.",
      tradeoff: "Requires native bridge integration for platform-specific functionality.",
      contribution: "Provides a consistent mobile experience across platforms.",
    },
    {
      technology: "Laravel 11",
      reason: "Acts as the primary backend service responsible for authentication, business logic, and REST APIs.",
      tradeoff: "Requires communication with external AI services.",
      contribution: "Coordinates application logic and mobile communication.",
    },
    {
      technology: "FastAPI",
      reason: "Serves the AI endpoints from the Python service that already hosts the machine-learning libraries.",
      tradeoff: "Introduces an additional backend service.",
      contribution: "Executes AI-related processing independently from Laravel.",
    },
    {
      technology: "Google Gemini 2.5 Flash",
      reason: "Generates personalized financial explanations from structured AI outputs.",
      tradeoff: "Depends on external API availability.",
      contribution: "Transforms classification results into human-readable recommendations.",
    },
    {
      technology: "Scikit-learn",
      reason: "Implements financial health classification using supervised machine learning.",
      tradeoff: "Prediction quality depends on available training data.",
      contribution: "Determines financial condition before narrative generation.",
    },
    {
      technology: "MySQL",
      reason: "Stores user accounts, financial transactions, and application data.",
      tradeoff: "Structured relational database.",
      contribution: "Acts as the primary persistent storage.",
    },
  ],
  tradeOffs: [
    {
      decision: "Use a monorepo structure for the full stack.",
      benefit: "Simpler dependency management and shared context across frontend and backend.",
      cost: "Potentially larger repository complexity.",
    },
    {
      decision: "Separate FastAPI AI service from Laravel backend.",
      benefit: "Isolates AI processing from core business logic. Easier to scale or replace the AI model.",
      cost: "Introduces inter-service communication overhead.",
    },
    {
      decision: "Use Random Forest for classification over a neural network.",
      benefit: "Interpretable model with clear feature importance. Easier to explain health status to users.",
      cost: "May not capture complex non-linear relationships as well as deep learning.",
    },
  ],
  result: [
    "Delivered a working mobile app that classifies financial health into three states (Healthy, Stable, Critical) and returns a personalized recommendation for each.",
    "The AI pipeline runs as a separate FastAPI service, so Laravel API responses are not blocked by model inference or the Gemini API.",
    "Integrated five services — React Native, Laravel, FastAPI, the Random Forest model, and Gemini — behind one authentication layer (Google OAuth + Laravel Sanctum).",
  ],
  reflection:
    "Cuanify taught me the importance of separating business logic from AI processing. Building the AI service independently simplified experimentation without affecting the primary backend. The project also highlighted how combining traditional machine learning with generative AI can produce more understandable recommendations than either approach alone.",
  futureImprovements: [
    "Add a budget planning module with spending limits and alerts.",
    "Support bank data import or aggregator connectivity for automatic transaction categorization.",
    "Implement spending trend visualization with historical charts.",
    "Add offline insight caching for poor connectivity environments.",
  ],
  technologies: [
    "React Native",
    "Laravel 11",
    "MySQL",
    "FastAPI",
    "Scikit-learn (Random Forest)",
    "Google Gemini 2.5 Flash",
    "Laravel Sanctum",
    "Google OAuth",
  ],
};
