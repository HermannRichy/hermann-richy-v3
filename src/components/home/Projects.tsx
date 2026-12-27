"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";

import type { Project } from "@/data/projects";

import { useActiveIndex } from "./useActiveIndex";
import { toneOf } from "./worlds";

export default function Projects({ projects }: { projects: Project[] }) {
    const ref = useRef<HTMLElement>(null);
    const last = projects.length - 1;
    const active = useActiveIndex(ref, (p) => Math.round(p * last));
    const tone = toneOf(projects[active]);

    const goTo = (i: number) => {
        const el = ref.current;
        if (!el) return;
        const top = el.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: top + ((el.offsetHeight - window.innerHeight) * i) / Math.max(1, last), behavior: "smooth" });
    };

    return (
        <section
            ref={ref}
            id="projets"
            data-stage="projects"
            aria-label="Projets"
            className="projects-section relative"
            style={{ height: `${projects.length * 85 + 60}svh`, color: tone.ink, ["--bg" as string]: tone.bg }}
        >
            <div data-stage-view className="stage projects">
                <div className="projects-head">
                    <h2 className="m-0 font-sans font-bold text-base sm:text-lg">Projets</h2>
                    <Link href="/projets" className="link">Tous les projets</Link>
                </div>

                <div className="veil" aria-hidden="true" />
                <div className="projects-panels">
                    {projects.map((p, i) => (
                        <article key={p.id} className="project" data-active={i === active} data-past={i < active} aria-hidden={i !== active}>
                            {/* Version simple, affichée seulement si la 3D ne peut pas démarrer. */}
                            <Image src={p.image} alt="" width={1200} height={900} sizes="(max-width: 768px) 90vw, 45vw" className="project-flat" />
                            <h3 className="title title--project">{p.title}</h3>
                            <p className="project-desc">{p.desc}</p>
                            <p className="project-tags">{p.tags.map((t) => t.label).join(", ")}</p>
                            {p.url && (
                                <a href={p.url} target="_blank" rel="noopener noreferrer" tabIndex={i === active ? 0 : -1} className="btn project-link">
                                    Ouvrir {p.title}
                                </a>
                            )}
                        </article>
                    ))}
                </div>

                <nav className="projects-dots" aria-label="Aller à un projet">
                    {projects.map((p, i) => (
                        <button key={p.id} type="button" onClick={() => goTo(i)} aria-label={p.title} aria-current={i === active} />
                    ))}
                </nav>
            </div>
        </section>
    );
}
