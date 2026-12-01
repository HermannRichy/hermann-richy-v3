"use client";

import { useRef } from "react";
import {
    IconCode,
    IconServerBolt,
    IconBolt,
    IconGauge,
    IconBrain,
    IconBrandWordpress,
    IconDeviceMobile,
    IconCreditCard,
} from "@tabler/icons-react";
import type { TablerIcon } from "@tabler/icons-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";

gsap.registerPlugin(ScrollTrigger, ScrambleTextPlugin);

const KATAKANA =
    "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン";

const services: {
    icon: TablerIcon;
    title: string;
    desc: string;
    iconBg: string;
}[] = [
    {
        icon: IconCode,
        title: "Front-end & UI/UX",
        desc: "Interfaces React / Next.js qui se démarquent : UI soignée au pixel, design systems et composants typés, du maquettage à la mise en prod.",
        iconBg: "bg-brand",
    },
    {
        icon: IconDeviceMobile,
        title: "Apps mobiles",
        desc: "Applications iOS et Android en React Native / Expo, et PWA installables qui se comportent comme des apps natives.",
        iconBg: "bg-dark",
    },
    {
        icon: IconServerBolt,
        title: "Backend, API & Auth",
        desc: "API REST avec Node.js, Express ou Hono, bases PostgreSQL / MySQL et authentification sécurisée (OAuth, 2FA, sessions).",
        iconBg: "bg-purple",
    },
    {
        icon: IconCreditCard,
        title: "Paiements en ligne",
        desc: "Mobile Money et carte avec FeexPay, GeniusPay et Stripe : checkout, portefeuilles, webhooks et suivi des transactions.",
        iconBg: "bg-brand",
    },
    {
        icon: IconBolt,
        title: "Animation & Motion",
        desc: "Micro-interactions, scroll fluide et storytelling avec GSAP (ScrollTrigger, SplitText) et Three.js, pour des interfaces qui prennent vie.",
        iconBg: "bg-brand",
    },
    {
        icon: IconGauge,
        title: "SEO & Indexation",
        desc: "SEO technique, données structurées, sitemap et indexation Google via Search Console, pour des sites rapides et bien référencés.",
        iconBg: "bg-purple",
    },
    {
        icon: IconBrain,
        title: "IA & Dev agentique",
        desc: "Intégration de LLM (OpenAI, Gemini, Claude) dans les produits, agents IA, et développement agentique au quotidien avec Claude Code et Cursor.",
        iconBg: "bg-dark",
    },
    {
        icon: IconBrandWordpress,
        title: "WordPress sur mesure",
        desc: "Du front-end maquetté au thème WordPress / WooCommerce sur mesure, sans page builder ni plugins superflus.",
        iconBg: "bg-brand",
    },
];

export default function ServicesSection() {
    const sectionRef = useRef<HTMLElement>(null);
    const labelRef = useRef<HTMLParagraphElement>(null);

    useGSAP(() => {
        if (!labelRef.current) return;
        gsap.to(labelRef.current, {
            duration: 1.5,
            scrambleText: {
                text: "06 - Services",
                chars: KATAKANA,
                revealDelay: 0.3,
                speed: 0.5,
            },
            scrollTrigger: {
                trigger: labelRef.current,
                start: "top 90%",
                once: true,
            },
        });
    });

    return (
        <section
            ref={sectionRef}
            id="services"
            className="relative overflow-hidden bg-lime text-dark px-4 sm:px-8 lg:px-14 py-16 lg:py-30"
        >
            {/* Japanese watermark */}
            <div
                aria-hidden="true"
                className="absolute bottom-0 right-0 select-none pointer-events-none overflow-hidden"
            >
                <span className="font-jp font-black text-[clamp(4rem,14vw,10rem)] text-dark/5 leading-none whitespace-nowrap">
                    サービス
                </span>
            </div>

            <div className="max-w-310 mx-auto">
                {/* En-tête avec classes d'état initiales */}
                <div className="mb-12">
                    <p
                        ref={labelRef}
                        className="font-mono text-2xs tracking-[0.14em] uppercase text-brand"
                    >
                        06 - サービス
                    </p>
                    <h2 data-reveal-title className="font-display text-[clamp(2.5rem,7vw,4.5rem)] uppercase leading-[0.9] mt-4 mb-0">
                        Ce que je fais
                    </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {services.map(
                        ({ icon: ServiceIcon, title, desc, iconBg }) => (
                            <div
                                key={title}
                                data-reveal className="bg-white border-brutal rounded-[22px] p-8 shadow-brutal"
                            >
                                <div
                                    className={`flex items-center justify-center w-15.5 h-15.5 ${iconBg} rounded-2xl mb-5`}
                                >
                                    <ServiceIcon
                                        size={32}
                                        className="text-white"
                                    />
                                </div>
                                <h3 className="font-display text-[26px] sm:text-[30px] uppercase mt-0 mb-2.5">
                                    {title}
                                </h3>
                                <p className="text-sm sm:text-base leading-[1.55] text-muted m-0">
                                    {desc}
                                </p>
                            </div>
                        ),
                    )}
                </div>
            </div>
        </section>
    );
}
