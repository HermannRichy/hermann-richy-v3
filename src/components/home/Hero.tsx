"use client";

import { useRef } from "react";
import Image from "next/image";

import { useActiveIndex } from "./useActiveIndex";

/**
 * Héros et présentation dans un seul plan : le nom passe derrière la photo, puis le fond change
 * et le texte « À propos » arrive à côté d'elle. La photo simple reste affichée tant que la 3D n'est pas prête.
 */
export default function Hero() {
    const ref = useRef<HTMLElement>(null);
    const about = useActiveIndex(ref, (p) => (p > 0.46 ? 1 : 0)) === 1;

    return (
        <section ref={ref} id="top" data-stage="hero" data-about={about} className="hero-section">
            <div id="apropos" className="absolute top-[165svh]" aria-hidden="true" />
            <div className="hero-back">
                <h1 className="hero-name">
                    <span>Hermann</span> <span>Richy</span>
                </h1>
                <Image src="/hermann-richy.webp" alt="" width={1000} height={1764} priority sizes="(max-aspect-ratio: 95/100) 80vw, 45vw" className="hero-still" />
            </div>
            <div data-stage-view className="stage hero">
                <div className="veil hero-veil" aria-hidden="true" />
                <div className="hero-copy" inert={about}>
                    <p className="m-0 text-[clamp(1.0625rem,1.3vw,1.25rem)] leading-normal font-medium">
                        Développeur web et mobile à Cotonou. Interfaces Next.js, apps React Native / Expo, et le back-end qui va avec.
                    </p>
                    <div className="flex flex-wrap gap-3">
                        <a href="#projets" className="btn btn-lime">Voir mes projets</a>
                        <a href="#contact" className="btn btn-line">Me contacter</a>
                    </div>
                </div>
                <div className="hero-about">
                    <h2 className="title">Chaque interface se démarque, chaque <span className="whitespace-nowrap">back-end</span> tient la charge.</h2>
                    <p>
                        Je construis pour le web depuis 2020, aujourd&apos;hui en fullstack avec Next.js, React, Node.js, PostgreSQL et MySQL. L&apos;IA agentique fait partie de ma façon de développer au quotidien.
                    </p>
                    <p>
                        Je suis lead dev chez Digital Innovation et Responsable Web du Programme FUTUR. J&apos;ai aussi formé des développeurs pendant quatre ans.
                    </p>
                </div>
            </div>
        </section>
    );
}
