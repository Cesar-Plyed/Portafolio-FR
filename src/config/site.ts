/**
 * Central site configuration for SEO / OpenGraph tags.
 *
 * Set PUBLIC_SITE_URL in your environment (or .env) to override the default.
 * Example: PUBLIC_SITE_URL=https://portafolio-fr.vercel.app
 *
 * The default is the verified Vercel deployment of this portfolio.
 * Canonical/OG URLs are derived from it, so keep it in sync with wherever
 * the site is actually served from (set the variable in Vercel project
 * settings for deploys, since .env is gitignored).
 */
export const SITE_URL: string = (
  import.meta.env.PUBLIC_SITE_URL ??
  "https://portafolio-fr.vercel.app"
).replace(/\/+$/, "");

export const SITE_NAME = "Cesar Eduardo Castañeda López — Portfolio";

export const PERSON = {
  name: "Cesar Eduardo Castañeda López",
  jobTitle: "Junior Backend / Full-Stack Developer",
  sameAs: [
    "https://github.com/Cesar-Plyed",
    "https://www.linkedin.com/in/cesar-casta%C3%B1eda-l%C3%B3pez-24053b363/",
    "https://www.facebook.com/profile.php?id=61594686941655",
  ],
  knowsAbout: [
    "Java",
    "Spring Boot",
    "Micronaut",
    "Microservices",
    "REST APIs",
    "PostgreSQL",
    "Angular",
    "React",
    "TypeScript",
    "Python",
    "Kotlin",
    "Docker",
    "GitHub Actions",
    "Spec-Driven Development",
  ],
} as const;
