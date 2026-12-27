export type Milestone = { year: string; period: string; title: string; place: string; desc: string };

/** Le parcours, une marche par étape. `year` est gravé sur la marche en 3D. */
export const journey: Milestone[] = [
    { year: "2020", period: "2020 à 2021", title: "Premières lignes", place: "Apprenant, TCI Bénin", desc: "HTML, CSS, JavaScript et les fondamentaux du développement web." },
    { year: "2021", period: "2021 à 2022", title: "Du front au serveur", place: "Apprenant, Cefora Formation", desc: "PHP, MySQL, bases de données et premiers projets complets." },
    { year: "2022", period: "2022", title: "Premiers clients", place: "Freelance", desc: "Premières missions en PHP et Bootstrap, initiation à l'architecture web." },
    { year: "2023", period: "2023 à 2026", title: "React, et transmettre", place: "Dev React et formateur, Cefora Formation", desc: "Passage au front-end moderne avec React, Tailwind et Firebase, et formation des développeurs juniors." },
    { year: "2024", period: "2024 à 2026", title: "Fullstack Next.js", place: "Dev fullstack et formateur, FuturCraft Institut", desc: "Next.js, Node.js et Express sur des projets clients complexes, premières intégrations d'IA." },
    { year: "Janv. 24", period: "Depuis janvier 2024", title: "Lead dev", place: "Digital Innovation", desc: "Plateformes SaaS, e-commerce, apps React Native / Expo, WordPress sur mesure, paiements FeexPay, GeniusPay et Stripe, SEO." },
    { year: "Mai 24", period: "Depuis mai 2024", title: "Responsable Web", place: "Programme FUTUR", desc: "Direction technique des projets web, et lead dev back-end de la plateforme de pilotage nationale dans une équipe de 8 développeurs." },
];
