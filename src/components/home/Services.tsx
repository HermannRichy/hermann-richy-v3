"use client";

import { useRef } from "react";

import { useActiveIndex } from "./useActiveIndex";

/** L'ordre correspond aux objets de components/three/scenes/services.ts. */
const services = [
    { title: "Front-end et UI/UX", desc: "Des interfaces React et Next.js soignées au pixel, avec design system et composants typés, de la maquette à la mise en production." },
    { title: "Apps mobiles", desc: "Des applications iOS et Android en React Native / Expo, et des PWA installables qui se comportent comme des apps natives." },
    { title: "Back-end et API", desc: "Des API Node.js, Express ou Hono, des bases PostgreSQL et MySQL, et une authentification sécurisée : OAuth, 2FA, sessions." },
    { title: "Paiements", desc: "Mobile Money et carte avec FeexPay, GeniusPay et Stripe : checkout, portefeuilles, webhooks et suivi des transactions." },
    { title: "Animation et 3D", desc: "Micro-interactions, défilement et mise en scène avec GSAP et Three.js. Cette page en est un exemple." },
    { title: "SEO", desc: "SEO technique, données structurées, sitemap et indexation Google, pour des sites rapides et bien référencés." },
    { title: "IA et agents", desc: "OpenAI, Gemini et Claude intégrés dans les produits, agents IA, et développement agentique avec Claude Code et Cursor." },
    { title: "WordPress sur mesure", desc: "Du front-end maquetté au thème WordPress ou WooCommerce, sans page builder ni plugins superflus." },
];

const stack = [
    { title: "Front-end", items: ["React", "Next.js", "TypeScript", "GSAP", "Three.js", "Tailwind CSS", "Motion", "Zustand", "Redux", "React Query", "SWR", "Vite", "Figma"] },
    { title: "Mobile", items: ["React Native", "Expo", "Expo Router", "EAS Build", "NativeWind", "Reanimated", "PWA", "Notifications push", "Clerk"] },
    { title: "Back-end", items: ["Node.js", "Express", "NestJS", "Hono", "PostgreSQL", "MySQL", "Prisma", "Better Auth", "Firebase", "MongoDB", "Redis", "GraphQL", "Laravel", "Python", "Go", "Docker", "WordPress"] },
    { title: "IA et automatisation", items: ["Claude", "Gemini", "OpenAI", "Claude Code", "Cursor", "LangChain", "Hugging Face", "Puppeteer", "Make", "Zapier"] },
];

export default function Services() {
    const ref = useRef<HTMLElement>(null);
    const n = services.length;
    const active = useActiveIndex(ref, (p) => Math.min(Math.floor(p * n), n - 1));

    const goTo = (i: number) => {
        const el = ref.current;
        if (!el) return;
        const top = el.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: top + ((el.offsetHeight - window.innerHeight) * (i + 0.5)) / n, behavior: "smooth" });
    };

    return (
        <>
            <section ref={ref} id="services" data-stage="services" aria-label="Services" className="relative bg-purple text-white" style={{ height: `${n * 60 + 70}svh` }}>
                <div data-stage-view className="stage services">
                    <h2 className="sr-only">Services</h2>
                    <ul className="services-list">
                        {services.map((s, i) => (
                            <li key={s.title} data-active={i === active}>
                                <h3 className="m-0">
                                    <button type="button" onClick={() => goTo(i)} aria-current={i === active}>{s.title}</button>
                                </h3>
                                <div className="services-desc">
                                    <p>{s.desc}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>
            <section className="relative bg-purple text-white px-5 sm:px-8 lg:px-14 pt-16 pb-24 lg:pb-36">
                <div className="max-w-330 mx-auto">
                    <h2 data-reveal-title className="title">Mes outils</h2>
                    <dl className="mt-12 mb-0 grid gap-y-9 sm:gap-y-11">
                        {stack.map((g) => (
                            <div key={g.title} className="grid lg:grid-cols-[260px_1fr] gap-x-10 gap-y-2">
                                <dt className="font-bold text-lime text-base sm:text-lg lg:pt-1.5">{g.title}</dt>
                                <dd className="m-0 text-[clamp(1.25rem,2.1vw,1.9rem)] leading-[1.4] font-medium text-pretty">{g.items.join(", ")}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </section>
        </>
    );
}
