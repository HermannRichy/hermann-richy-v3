"use client";

import { useRef } from "react";
import Image from "next/image";
import { IconArrowUpRight, IconArrowRight } from "@tabler/icons-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import type { Project } from "@/data/projects";

gsap.registerPlugin(ScrollTrigger, ScrambleTextPlugin);

const KATAKANA =
    "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン";

export function ProjectCard({
    proj,
    className = "flex-none w-[82vw] sm:w-110",
}: {
    proj: Project;
    className?: string;
}) {
    const Wrapper = proj.url ? "a" : "div";
    const linkProps = proj.url
        ? { href: proj.url, target: "_blank", rel: "noopener noreferrer" }
        : {};

    return (
        <Wrapper
            {...linkProps}
            className={`block no-underline text-dark bg-white border-brutal rounded-[22px] overflow-hidden shadow-brutal ${className}`}
        >
            <div className={`relative w-full h-50 sm:h-65 ${proj.photoBg}`}>
                <Image
                    src={proj.image}
                    alt={proj.title}
                    fill
                    sizes="(max-width: 640px) 82vw, 440px"
                    className="object-cover object-top"
                />
            </div>
            <div className="p-4 sm:px-6.5 sm:py-5">
                <div className="flex justify-between items-center">
                    <h3 className="font-display text-2xl sm:text-[32px] uppercase m-0 leading-[0.95]">
                        {proj.title}
                    </h3>
                    {proj.url && <IconArrowUpRight size={24} />}
                </div>
                <p className="text-sm sm:text-[15px] text-muted mt-2.5 mb-4">
                    {proj.desc}
                </p>
                <div className="flex flex-wrap gap-2">
                    {proj.tags.map((tag) => (
                        <span
                            key={tag.label}
                            className={`${tag.bg} ${tag.color} font-semibold text-xs px-3.25 py-1.5 rounded-full ${tag.mono ? "font-mono" : ""}`}
                        >
                            {tag.label}
                        </span>
                    ))}
                </div>
            </div>
        </Wrapper>
    );
}

/** Carte large du projet, empilée au scroll sur l'accueil. */
function StackCard({ proj, index, total }: { proj: Project; index: number; total: number }) {
    return (
        <article
            data-stack-card
            className="relative grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] bg-white text-dark border-brutal rounded-[26px] overflow-hidden shadow-brutal will-change-transform"
        >
            <div className={`relative h-56 sm:h-80 lg:h-auto lg:min-h-115 ${proj.photoBg}`}>
                <Image
                    src={proj.image}
                    alt={proj.title}
                    fill
                    sizes="(max-width: 1024px) 92vw, 640px"
                    className="object-cover object-top"
                />
            </div>
            <div className="flex flex-col p-6 sm:p-9 lg:p-11">
                <span className="font-mono text-2xs tracking-[0.14em] text-muted">
                    {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
                </span>
                <h3 className="font-display text-[clamp(2.25rem,5vw,3.75rem)] uppercase leading-[0.9] mt-3 mb-0">
                    {proj.title}
                </h3>
                <p className="text-base sm:text-lg leading-normal text-muted mt-4 mb-6">
                    {proj.desc}
                </p>
                <div className="flex flex-wrap gap-2">
                    {proj.tags.map((tag) => (
                        <span
                            key={tag.label}
                            className={`${tag.bg} ${tag.color} font-semibold text-xs px-3.25 py-1.5 rounded-full ${tag.mono ? "font-mono" : ""}`}
                        >
                            {tag.label}
                        </span>
                    ))}
                </div>
                {proj.url && (
                    <a
                        href={proj.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-auto pt-8 self-start inline-flex items-center gap-2 font-bold text-dark no-underline group"
                    >
                        <span className="border-b-2 border-dark pb-0.5">Voir le projet</span>
                        <IconArrowUpRight size={20} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </a>
                )}
            </div>
        </article>
    );
}

export default function ProjectsSection({ projects: allProjects }: { projects: Project[] }) {
    const projects = allProjects.filter((proj) => proj.featured);
    const sectionRef = useRef<HTMLElement>(null);
    const listRef = useRef<HTMLDivElement>(null);
    const labelRef = useRef<HTMLParagraphElement>(null);

    // Cartes empilées : chacune s'épingle un peu sous la précédente, qui recule quand la suivante arrive.
    useGSAP(
        () => {
            const mm = gsap.matchMedia();
            mm.add("(prefers-reduced-motion: no-preference)", () => {
                const cards = gsap.utils.toArray<HTMLElement>("[data-stack-card]", listRef.current);
                if (cards.length < 2) return;
                const offset = (i: number) => (window.innerWidth < 640 ? 76 + i * 10 : 96 + i * 16);
                const last = cards[cards.length - 1];

                cards.forEach((card, i) => {
                    if (i === cards.length - 1) return;
                    ScrollTrigger.create({
                        trigger: card,
                        start: () => `top top+=${offset(i)}`,
                        endTrigger: last,
                        end: () => `top top+=${offset(cards.length - 1)}`,
                        pin: true,
                        pinSpacing: false,
                        invalidateOnRefresh: true,
                    });
                    gsap.to(card, {
                        scale: 0.94,
                        transformOrigin: "50% 0%",
                        ease: "none",
                        scrollTrigger: {
                            trigger: cards[i + 1],
                            start: "top bottom",
                            end: () => `top top+=${offset(i + 1)}`,
                            scrub: true,
                            invalidateOnRefresh: true,
                        },
                    });
                });
            });
            return () => mm.revert();
        },
        { scope: sectionRef },
    );

    useGSAP(() => {
        if (!labelRef.current) return;
        gsap.to(labelRef.current, {
            duration: 1.5,
            scrambleText: {
                text: "04 - Projets",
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
            id="projets"
            className="relative bg-brand text-white px-4 sm:px-8 lg:px-14 py-16 lg:py-30"
        >
            {/* Watermark japonais */}
            <div
                aria-hidden="true"
                className="absolute top-0 right-0 select-none pointer-events-none overflow-hidden"
            >
                <span className="font-jp font-black text-[clamp(4rem,14vw,10rem)] text-white/5 leading-none whitespace-nowrap">
                    作品集
                </span>
            </div>

            <div className="max-w-310 mx-auto relative">
                <div className="flex flex-wrap justify-between items-end gap-5 mb-10 lg:mb-14">
                    <div>
                        <p
                            ref={labelRef}
                            className="font-mono text-2xs tracking-[0.14em] uppercase text-lime"
                        >
                            04 - プロジェクト
                        </p>
                        <h2 data-reveal-title className="font-display text-[clamp(2.5rem,7vw,4.5rem)] uppercase leading-[0.9] mt-4 mb-0">
                            Travaux récents
                        </h2>
                    </div>
                    <a
                        href="/projets"
                        className="flex items-center gap-2.5 font-bold text-white no-underline border-[2.5px] border-white rounded-full px-6 py-3"
                    >
                        Tous les projets <IconArrowRight size={18} />
                    </a>
                </div>

                <div ref={listRef} className="flex flex-col gap-8 lg:gap-12">
                    {projects.map((proj, i) => (
                        <StackCard key={proj.id} proj={proj} index={i} total={projects.length} />
                    ))}
                </div>
            </div>
        </section>
    );
}
