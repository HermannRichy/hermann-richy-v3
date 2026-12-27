"use client";

import type { ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

/** Défile en douceur vers une cible (sélecteur, élément ou position). */
export function scrollToTarget(target: string | HTMLElement | number) {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const behavior: ScrollBehavior = reduced ? "auto" : "smooth";
    if (typeof target === "number") {
        window.scrollTo({ top: target, behavior });
        return;
    }
    const el = typeof target === "string" ? document.querySelector<HTMLElement>(target) : target;
    el?.scrollIntoView({ behavior, block: "start" });
}

/**
 * Système de mouvement commun aux pages publiques, sur le scroll natif du navigateur
 * (pas de lissage du scroll : il se battait avec les sections épinglées et créait des à-coups).
 * - [data-reveal] : apparition en fondu montant, en cascade pour les blocs qui entrent ensemble ;
 * - [data-reveal-title] : titres révélés ligne par ligne derrière un masque ;
 * - ancres internes (#id, et /#id sur l'accueil) défilées en douceur.
 * Tout est désactivé si l'appareil demande moins de mouvement.
 */
export default function Motion({ children }: { children: ReactNode }) {
    return (
        <>
            {/* Placé avant le contenu : ses effets s'exécutent avant ceux des sections. */}
            <MotionInit />
            {children}
        </>
    );
}

function MotionInit() {
    useGSAP(() => {
        // La barre d'adresse mobile qui apparaît/disparaît ne doit pas tout recalculer en plein scroll.
        ScrollTrigger.config({ ignoreMobileResize: true });

        const mm = gsap.matchMedia();
        mm.add("(prefers-reduced-motion: no-preference)", () => {
            gsap.utils.toArray<HTMLElement>("[data-reveal-title]").forEach((el) => {
                let played = false;
                SplitText.create(el, {
                    type: "lines",
                    mask: "lines",
                    autoSplit: true,
                    // Recréé à chaque redécoupage (chargement des polices, redimensionnement) : jamais de lignes orphelines.
                    onSplit(self) {
                        gsap.set(el, { opacity: 1 });
                        if (played) return;
                        return gsap.from(self.lines, {
                            yPercent: 110,
                            duration: 1.1,
                            ease: "expo.out",
                            stagger: 0.09,
                            scrollTrigger: { trigger: el, start: "top 88%", once: true, onEnter: () => (played = true) },
                        });
                    },
                });
            });

            ScrollTrigger.batch("[data-reveal]", {
                start: "top 90%",
                once: true,
                onEnter: (batch) =>
                    gsap.to(batch, { opacity: 1, y: 0, scale: 1, duration: 0.9, ease: "power3.out", stagger: 0.07, overwrite: "auto" }),
            });
        });

        // Les sections épinglées sont créées par leurs propres composants : on remet l'ordre et les mesures à jour.
        const refresh = () => {
            ScrollTrigger.sort();
            ScrollTrigger.refresh();
        };
        const raf = requestAnimationFrame(refresh);
        window.addEventListener("load", refresh);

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
            history.replaceState(null, "", hash);
        };
        document.addEventListener("click", onClick);

        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener("load", refresh);
            document.removeEventListener("click", onClick);
            mm.revert();
        };
    });

    return null;
}
