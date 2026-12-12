/** Single source of truth for CV content. Translatable text lives in src/locales. */

export const SKILL_GROUPS = [
  { key: "skills.languages", items: ["Java (11+, 21)", "TypeScript", "JavaScript", "SQL", "Python", "Kotlin", "COBOL"] },
  { key: "skills.backend", items: ["Spring Boot", "Spring Cloud (Gateway, Eureka)", "Micronaut", "Next.js", "REST APIs", "Microservices", "JWT", "Flyway", "Swagger/OpenAPI"] },
  { key: "skills.frontend", items: ["Angular", "React", "HTML5", "CSS3", "Tailwind CSS", "Tauri", "PySide6"] },
  { key: "skills.databases", items: ["PostgreSQL", "MySQL", "MongoDB"] },
  { key: "skills.devops", items: ["Docker", "Docker Compose", "GitHub Actions (CI/CD)", "Automated Testing", "Husky", "Linux (CLI)", "Git/GitHub", "Maven", "Gradle"] },
  { key: "skills.methods", items: ["Scrum", "Kanban", "Spec-Driven Development (SDD)"] },
] as const;

export const CV_PROJECTS = [
  {
    repo: "cidem-project",
    title: "cv.cidem.title",
    bullets: ["cv.cidem.1", "cv.cidem.2", "cv.cidem.3"],
    tech: ["Java", "Docker", "GitHub Actions", "Tauri"],
    github: "https://github.com/Cesar-Plyed/cidem-project",
    demo: "https://cidem-project.vercel.app",
    stacks: ["java"],
  },
  {
    repo: "ai-assistant",
    title: "cv.ai.title",
    bullets: ["cv.ai.1", "cv.ai.2"],
    tech: ["Python", "PySide6", "MCP", "CI/CD"],
    github: "https://github.com/Cesar-Plyed/ai-assistant",
    demo: null,
    stacks: ["python"],
  },
  {
    repo: "Role-Based-Dashboard",
    title: "cv.rbd.title",
    bullets: ["cv.rbd.1", "cv.rbd.2"],
    tech: ["Angular", "Spring Boot", "PostgreSQL", "Docker", "JWT"],
    github: "https://github.com/Cesar-Plyed/Role-Based-Dashboard",
    demo: null,
    stacks: ["java", "spring-boot", "angular-typescript"],
  },
] as const;

export const CERTIFICATIONS = [
  { name: "Scrum Fundamentals Certified (SFC) — SCRUMstudy", date: "cv.cert.scrum", href: "https://drive.google.com/file/d/1_7XQE4swX5cMkBnkhwWRxPIgmxprFPZg/view" },
  { name: "Project Management & Agile Methodology Fundamentals", date: "cv.cert.pm", href: "https://drive.google.com/file/d/1d3ldSnBVyNaDritUzO47H_zlxUY9zoOM/view" },
  { name: "Power BI", date: "cv.cert.powerbi", href: "https://drive.google.com/file/d/1ooB1I3k4OT_62Am4i_Vrs1vCI927CtVl/view" },
] as const;
