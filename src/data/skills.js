/* 05_Tech_Spec.md §6 — SkillGroup schema */
/* 06_Content.md §3 — Tech Stack & Skills
 * `where` names the project or training that backs the tools; keep it in line with
 * the case studies, experience.js and the resume. `short` is the navbar label. */

const skills = [
  {
    id: "programming-languages",
    category: "Languages",
    short: "Languages",
    uses: [
      { tools: ["Python"], where: "Gap Sense, Cuanify, Smart Fan CV Control" },
      { tools: ["PHP"], where: "Luxe News, Cuanify" },
      { tools: ["JavaScript", "HTML", "CSS"], where: "Web interfaces" },
    ],
  },
  {
    id: "frontend",
    category: "Frontend",
    short: "Frontend",
    uses: [
      { tools: ["React.js"], where: "QID, Luxe News" },
      { tools: ["Vite", "Tailwind CSS", "React Router", "Axios"], where: "Luxe News" },
    ],
  },
  {
    id: "backend-db",
    category: "Backend & Database",
    short: "Backend",
    uses: [
      { tools: ["Laravel", "Laravel Sanctum", "REST API"], where: "Luxe News, Cuanify" },
      { tools: ["FastAPI"], where: "Gap Sense, Cuanify, Smart Fan CV Control" },
      { tools: ["MySQL"], where: "QID, Luxe News, Cuanify" },
      { tools: ["Filament"], where: "Luxe News" },
    ],
  },
  {
    id: "ai-dl-nlp",
    category: "AI & Machine Learning",
    short: "AI & ML",
    focus: true,
    uses: [
      { tools: ["Sentence-BERT (SBERT)", "TensorFlow", "Pandas & NumPy"], where: "Gap Sense" },
      { tools: ["Scikit-learn", "Random Forest"], where: "Cuanify" },
      { tools: ["OpenCV", "MediaPipe", "DeepFace (ArcFace)"], where: "Smart Fan CV Control" },
    ],
  },
  {
    id: "cloud-devops",
    category: "Cloud & DevOps",
    short: "Cloud",
    uses: [
      { tools: ["GitHub Actions (CI/CD)", "Hugging Face Spaces", "Streamlit Cloud"], where: "Gap Sense" },
      { tools: ["AWS"], where: "AWS Academy training" },
      { tools: ["Microsoft Azure"], where: "Microsoft Elevate training" },
    ],
  },
  {
    id: "tools-workflow",
    category: "Tools & Workflow",
    short: "Tools",
    uses: [
      { tools: ["Git", "GitHub", "Postman"], where: "Development" },
      { tools: ["Figma", "Notion"], where: "Design and planning" },
    ],
  },
];

export default skills;
