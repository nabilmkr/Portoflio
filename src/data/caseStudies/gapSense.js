/* SPEC-13 — Gap Sense: AI Skill Gap & Career Platform
/* SPEC-13 Part — Level 3 (Major Project, capstone)
/* Per-project case study data (split from projectCaseStudies.js) */

export const gapSense = {
  id: "gap-sense",
  title: "Gap Sense",
  tagline: "An AI-powered career recommendation platform that analyzes skill gaps against industry requirements and generates personalized learning roadmaps.",
  overview: {
    role: "Capstone Team Lead · AI & Backend Development",
    duration: "5 weeks (Feb–Apr, Capstone Project)",
    teamSize: 4,
    status: "Completed",
    database: "JSON / CSV (Kaggle, LinkedIn, Adzuna API)",
    technologies: ["Python", "FastAPI", "Streamlit", "Sentence-BERT", "TensorFlow", "Groq (Llama 3.3)", "Pandas", "NumPy"],
  },
  context:
    "Gap Sense was built as a Dicoding capstone project to help students and early-career developers understand which technical skills they still lack for their target careers. The project automates the tedious process of manually comparing dozens of job descriptions to identify learning priorities.",
  problem:
    "Learners often know which career they want to pursue but cannot tell which technical skills they are still missing for it. Job descriptions are long and inconsistent, so comparing current skills against real industry demand by hand — across dozens of postings — is slow and error-prone, and rarely ends in a clear learning priority. The intended users are university students, fresh graduates, career switchers, and self-taught developers who need a concrete, ordered list of skills to close rather than generic advice.",
  users: {
    primary: ["University students", "Fresh graduates", "Career switchers", "Self-taught developers"],
    secondary: ["Career advisors and educators"],
  },
  goals: [
    "Help users identify missing skills for their target careers using semantic matching.",
    "Generate structured, prioritized learning recommendations.",
    "Deliver AI-supported insights without requiring heavy manual input.",
  ],
  constraints: [
    "4-person capstone timeline with academic deadline.",
    "Inconsistent job posting data — duplicates, irrelevant entries, skill name aliases.",
    "Deployment budget limited to free-tier hosting (Hugging Face Spaces).",
  ],
  alternatives: [
    {
      option: "Manual skill checklist",
      pros: ["Fast to build", "Easy to understand"],
      cons: ["Too generic", "Does not capture semantic meaning"],
    },
    {
      option: "Rule-based keyword matching",
      pros: ["More precise than checklist", "Easier to deploy"],
      cons: ["Hard to maintain", "Fails for varied phrasing (e.g., 'JS' vs 'JavaScript')"],
    },
    {
      option: "Semantic similarity with AI embeddings",
      pros: ["Handles varied language naturally", "Flexibly matches skills to job postings"],
      cons: ["Higher implementation complexity", "Requires model inference"],
    },
  ],
  challenges: [
    {
      challenge: "Processing inconsistent job posting data.",
      why: "Job postings contain duplicates, irrelevant entries, and the same technology appears under multiple aliases (e.g., 'JS' vs 'JavaScript').",
      response: "Implemented preprocessing and normalization before analysis. Skill aliases were standardized to reduce inconsistent matching.",
      outcome: "Generated cleaner input for semantic comparison.",
    },
    {
      challenge: "Matching similar skills instead of exact keywords.",
      why: "Keyword matching cannot recognize semantic similarity. For example, 'JS' and 'JavaScript' should represent the same concept.",
      response: "Used Sentence-BERT embeddings with cosine similarity to measure semantic closeness rather than string matching.",
      outcome: "The pipeline ranks skills by embedding similarity instead of requiring an exact string match.",
    },
    {
      challenge: "Producing recommendations users can understand.",
      why: "Similarity scores alone provide little practical guidance for learning.",
      response: "Combined structured gap analysis with Llama 3.3 70B via Groq API to generate natural-language learning roadmaps.",
      outcome: "Users receive both analytical results (gap score, priority skills) and actionable learning recommendations.",
    },
    {
      challenge: "Separating analytical computation from presentation.",
      why: "Data processing, AI inference, and UI each require different responsibilities and performance characteristics.",
      response: "Separated Streamlit, FastAPI, semantic analysis, and LLM generation into dedicated layers with clear interfaces.",
      outcome: "Streamlit handles presentation, while FastAPI coordinates analysis and recommendation generation.",
    },
  ],
  implementation: [
    {
      area: "Data Preprocessing",
      technology: ["Python", "Pandas", "NumPy"],
      responsibility:
        "Cleaned and normalized job posting data from Kaggle and LinkedIn datasets. Standardized skill aliases and removed duplicates before embedding.",
    },
    {
      area: "Backend API",
      technology: ["FastAPI", "Python"],
      responsibility:
        "Coordinates preprocessing, semantic analysis, and LLM communication. Exposes endpoints for skill submission and recommendation retrieval.",
    },
    {
      area: "Semantic Analysis",
      technology: ["Sentence-BERT", "TensorFlow"],
      responsibility:
        "Converts user skills and job postings into embeddings. Computes cosine similarity to rank skill gaps by priority.",
    },
    {
      area: "LLM Integration",
      technology: ["Groq API", "Llama 3.3 70B"],
      responsibility:
        "Transforms structured gap analysis into natural-language learning roadmaps and career advice.",
    },
    {
      area: "Frontend",
      technology: ["Streamlit"],
      responsibility:
        "Provides interactive forms for skill input, result visualization, and recommendation display.",
    },
  ],
  architecture:
    "User Input → Input Validation → Skill Normalization → Sentence-BERT Embedding → Cosine Similarity → Gap Analysis → FastAPI → Llama 3.3 (Groq) → Career Recommendation → Streamlit Interface.",
  decisions: [
    {
      technology: "Streamlit",
      reason: "Rapid development of interactive data applications.",
      tradeoff: "Less flexible than custom frontend frameworks.",
      contribution: "Provides a single-page interface for skill input and result display.",
    },
    {
      technology: "FastAPI",
      reason: "A lightweight Python API framework that fits the existing ML and data-processing stack.",
      tradeoff: "Introduces an additional backend layer.",
      contribution: "Coordinates semantic analysis and AI communication.",
    },
    {
      technology: "Sentence-BERT",
      reason: "Measures semantic similarity instead of relying on exact keyword matching.",
      tradeoff: "Requires embedding generation before comparison.",
      contribution: "Matches skills by meaning rather than exact wording.",
    },
    {
      technology: "Llama 3.3 70B",
      reason: "Transforms structured analysis into understandable career recommendations.",
      tradeoff: "Requires external inference service.",
      contribution: "Produces personalized learning roadmaps.",
    },
    {
      technology: "JSON & CSV Dataset",
      reason: "Simple and flexible format for structured job data.",
      tradeoff: "Requires preprocessing before analysis.",
      contribution: "Serves as the primary knowledge source for skill comparison.",
    },
  ],
  tradeOffs: [
    {
      decision: "Use Sentence-BERT embeddings instead of a large fine-tuned model.",
      benefit: "Faster development and simpler deployment on free-tier hosting.",
      cost: "Less tailored predictions for niche job roles.",
    },
    {
      decision: "Use JSON/CSV datasets instead of a database.",
      benefit: "Simpler setup, zero infrastructure cost.",
      cost: "Requires preprocessing before analysis. No user search history persistence.",
    },
    {
      decision: "Deploy on Hugging Face Spaces.",
      benefit: "Free hosting with GPU inference support.",
      cost: "Cold start latency. Limited compute resources.",
    },
  ],
  result: [
    "Delivered a Streamlit demo backed by a FastAPI service hosted on Hugging Face Spaces.",
    "Implemented a four-stage pipeline: skill normalization, Sentence-BERT embedding, cosine-similarity gap analysis, and LLM-generated learning roadmaps.",
    "Led the four-person capstone team and contributed to the AI and backend pipeline.",
    "The demo shows end-to-end behavior. This case study does not report a measured accuracy gain over keyword matching.",
  ],
  reflection:
    "I learned how to integrate semantic search into a web application and how to design a system that balances AI capability with deployability constraints. The capstone taught me the importance of separating concerns across the data pipeline — preprocessing, analysis, and presentation each benefit from independent refinement.",
  futureImprovements: [
    "Add role-specific input flows with resume parsing.",
    "Collect more structured job posting data from verified sources.",
    "Implement persistent user search history with a database.",
    "Improve the advisory narrative with user career goal context.",
  ],
  technologies: [
    "Python",
    "FastAPI",
    "Streamlit",
    "Sentence-BERT",
    "TensorFlow",
    "Groq (Llama 3.3)",
    "Pandas",
    "NumPy",
  ],
};
