/** Adresse du site : NEXT_PUBLIC_APP_URL si définie, sinon le domaine de production du projet Vercel. */
const production = process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
/** URL publique du site (canonical, OG, sitemap, e-mails). */
export const SITE_URL = (process.env.NEXT_PUBLIC_APP_URL || production || "https://hermann-richy-v3.vercel.app").replace(/\/$/, "");
/** Nom de domaine seul, pour l'affichage. */
export const SITE_HOST = new URL(SITE_URL).host;
export const SITE_NAME = "Hermann Richy";
