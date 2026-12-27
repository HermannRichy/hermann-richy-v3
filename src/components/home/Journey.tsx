"use client";

import { useRef } from "react";

import { journey } from "@/data/journey";

import { useActiveIndex } from "./useActiveIndex";

export default function Journey() {
    const ref = useRef<HTMLElement>(null);
    const active = useActiveIndex(ref, (p) => Math.round(Math.min(1, Math.max(0, p * 1.04 - 0.02)) * (journey.length - 1)));

    return (
        <section ref={ref} id="parcours" data-stage="steps" className="relative bg-cream text-dark" style={{ height: `${journey.length * 70 + 70}svh` }}>
            <div data-stage-view className="stage journey">
                <h2 className="m-0 font-sans font-bold text-base sm:text-lg">Parcours</h2>
                <div className="veil" aria-hidden="true" />
                <ol className="journey-list">
                    {journey.map((m, i) => (
                        <li key={m.year} data-active={i === active} data-past={i < active} aria-hidden={i !== active}>
                            <p className="m-0 font-bold text-brand text-base sm:text-lg">{m.period}</p>
                            <h3 className="title title--step">{m.title}</h3>
                            <p className="mt-4 mb-0 font-bold text-[17px] sm:text-lg">{m.place}</p>
                            <p className="mt-2 mb-0 text-[17px] sm:text-lg leading-[1.55] text-muted max-w-115">{m.desc}</p>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
}
