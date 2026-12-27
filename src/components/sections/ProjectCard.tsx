"use client";

import { useRef, type PointerEvent } from "react";
import Image from "next/image";

import { toneOf } from "@/components/home/worlds";
import type { Project } from "@/data/projects";

/** Carte de projet : une plaque épaisse qui s'incline sous le curseur, l'image se détachant du fond. */
export function ProjectCard({ proj, className = "" }: { proj: Project; className?: string }) {
    const ref = useRef<HTMLDivElement>(null);
    const tone = toneOf(proj);
    const Tag = proj.url ? "a" : "div";
    const link = proj.url ? { href: proj.url, target: "_blank", rel: "noopener noreferrer" } : {};

    const move = (e: PointerEvent) => {
        if (e.pointerType === "touch" || !ref.current) return;
        const r = e.currentTarget.getBoundingClientRect();
        ref.current.style.setProperty("--rx", `${(0.5 - (e.clientY - r.top) / r.height) * 11}deg`);
        ref.current.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 13}deg`);
    };
    const leave = () => {
        ref.current?.style.setProperty("--rx", "0deg");
        ref.current?.style.setProperty("--ry", "0deg");
    };

    return (
        <Tag {...link} onPointerMove={move} onPointerLeave={leave} className={`plate-wrap ${className}`}>
            <div ref={ref} className="plate" style={{ backgroundColor: tone.bg, color: tone.ink, ["--edge" as string]: tone.edge }}>
                <div className="plate-img">
                    <Image src={proj.image} alt="" fill sizes="(max-width: 768px) 90vw, 600px" className="object-cover object-top" />
                </div>
                <div className="plate-body">
                    <h2 className="m-0 font-display font-normal uppercase text-[clamp(2rem,3.4vw,3rem)] leading-[0.92]">{proj.title}</h2>
                    <p className="mt-3 mb-0 text-base leading-normal font-medium">{proj.desc}</p>
                    <p className="mt-4 mb-0 text-[15px] font-bold">{proj.tags.map((t) => t.label).join(", ")}</p>
                </div>
            </div>
        </Tag>
    );
}
