"use client";

import type { ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, ScrollSmoother, SplitText);

/** Défile vers une cible (sélecteur, élément ou position) avec la courbe du site. */
export function scrollToTarget(target: string | HTMLElement | number) {
    const smoother = ScrollSmoother.get();
    if (smoother) {
        smoother.scrollTo(target, true, "top top");
        return;
    }
    if (typeof target === "number") window.scrollTo({ top: target, behavior: "smooth" });
    else {
        const el = typeof target === "string" ? document.querySelector<HTMLElement>(target) : target;
        el?.scrollIntoView({ behavior: "smooth" });
    }
}

/**
 * Système de mouvement commun aux pages publiques (enveloppe le contenu, pas la navigation fixe) :
 * - scroll fluide GSAP ScrollSmoother, synchronisé nativement avec ScrollTrigger ;
 * - [data-reveal] : apparition en fondu montant, en cascade pour les blocs qui entrent ensemble ;
 * - [data-reveal-title] : titres révélés ligne par ligne derrière un masque ;
 * - ancres internes (#id, et /#id sur l'accueil) défilées en douceur.
 * Tout est désactivé si l'appareil demande moins de mouvement.
 */
export default function Motion({ children }: { children: ReactNode }) {
    return (
        <div id="smooth-wrapper">
            <div id="smooth-content">
                {/* Placé avant le contenu : ses effets s'exécutent avant ceux des sections, donc le smoother existe avant leurs ScrollTriggers. */}
                <MotionInit />
                {children}
            </div>
        </div>
    );
}

function MotionInit() {
    useGSAP(
        () => {
            const mm = gsap.matchMedia();

            mm.add("(prefers-reduced-motion: no-preference)", () => {
                const smoother = ScrollSmoother.create({
                    wrapper: "#smooth-wrapper",
                    content: "#smooth-content",
                    smooth: 1.1,
                    effects: true,
                    smoothTouch: false,
                });

                gsap.utils.toArray<HTMLElement>("[data-reveal-title]").forEach((el) => {
                    const split = new SplitText(el, { type: "lines", mask: "lines", autoSplit: true });
                    gsap.set(el, { opacity: 1 });
                    gsap.from(split.lines, {
                        yPercent: 110,
                        duration: 1.1,
                        ease: "expo.out",
                        stagger: 0.09,
                        scrollTrigger: { trigger: el, start: "top 88%", once: true },
                    });
                });

                ScrollTrigger.batch("[data-reveal]", {
                    start: "top 90%",
                    once: true,
                    onEnter: (batch) =>
                        gsap.to(batch, { opacity: 1, y: 0, scale: 1, duration: 1, ease: "expo.out", stagger: 0.08, overwrite: true }),
                });

                // Arrivée sur /#section depuis une autre page
                if (window.location.hash) {
                    const t = document.querySelector<HTMLElement>(window.location.hash);
                    if (t) gsap.delayedCall(0.3, () => smoother.scrollTo(t, false, "top top"));
                }

                return () => smoother.kill();
            });

            // Les sections épinglées sont créées par leurs propres composants : on remet l'ordre et les mesures à jour.
            const refresh = () => {
                ScrollTrigger.sort();
                ScrollTrigger.refresh();
            };
            const raf = requestAnimationFrame(refresh);
            window.addEventListener("load", refresh);
            document.fonts?.ready.then(refresh);

            const onClick = (e: MouseEvent) => {
                const a = (e.target as HTMLElement).closest<HTMLAnchorElement>("a[href]");
                if (!a) return;
                const href = a.getAttribute("href") ?? "";
                const hash = href.startsWith("#") ? href : href.startsWith("/#") && window.location.pathname === "/" ? href.slice(1) : null;
                if (!hash || hash === "#") return;
                const target = hash === "#top" ? 0 : document.querySelector<HTMLElement>(hash);
                if (target === null) return;
                e.preventDefault();
                scrollToTarget(target);
            };
            document.addEventListener("click", onClick);

            return () => {
                cancelAnimationFrame(raf);
                window.removeEventListener("load", refresh);
                document.removeEventListener("click", onClick);
                mm.revert();
            };
        },
    );

    return null;
}
