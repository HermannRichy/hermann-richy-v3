"use client";

import { useRef, useState, type ComponentProps } from "react";
import Link from "next/link";
import { IconArrowRight, IconArrowUp, IconMenu, IconX } from "@tabler/icons-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { scrollToTarget } from "@/components/motion/Motion";

gsap.registerPlugin(ScrollTrigger);

const StarIcon = () => (
    <svg width="22" height="22" viewBox="0 0 100 100" aria-hidden="true">
        <path d="M50 0 C54 32 68 46 100 50 C68 54 54 68 50 100 C46 68 32 54 0 50 C32 46 46 32 50 0 Z" fill="#CDF22B" />
    </svg>
);

const navLinks = [
    { href: "/#apropos", label: "À propos" },
    { href: "/#projets", label: "Projets" },
    { href: "/#services", label: "Services" },
    { href: "/#contact", label: "Contact" },
    { href: "/blog", label: "Blog" },
];

/** Ancres de l'accueil en <a> (défilées par Motion sur l'accueil), pages en <Link>. */
function NavLink({ href, ...props }: ComponentProps<"a"> & { href: string }) {
    return href.startsWith("/#") ? <a href={href} {...props} /> : <Link href={href} {...props} />;
}

/**
 * Navigation « dynamic island » :
 * repliée = logo + pastille ; survol (desktop) = liens et libellé du bouton ;
 * en remontant la page, loin du haut, un bouton « retour en haut » se glisse dans l'île.
 */
export default function Nav() {
    const islandRef = useRef<HTMLDivElement>(null);
    const [open, setOpen] = useState(false);
    const [sheet, setSheet] = useState(false);
    const [up, setUp] = useState(false);
    const upRef = useRef(false);

    useGSAP(() => {
        const mm = gsap.matchMedia();
        mm.add("(prefers-reduced-motion: no-preference)", () => {
            gsap.fromTo(islandRef.current, { yPercent: -160, scale: 0.86 }, { yPercent: 0, scale: 1, duration: 1.3, delay: 0.4, ease: "expo.out" });
        });

        ScrollTrigger.create({
            start: 0,
            end: "max",
            onUpdate: (self) => {
                const next = self.scroll() > window.innerHeight * 0.9 && self.direction === -1;
                if (next !== upRef.current) {
                    upRef.current = next;
                    setUp(next);
                }
            },
        });

        return () => mm.revert();
    });

    return (
        <div className="island-wrap">
            <div
                ref={islandRef}
                className="island"
                data-open={open}
                data-up={up}
                onMouseEnter={() => setOpen(true)}
                onMouseLeave={() => setOpen(false)}
                onFocus={() => setOpen(true)}
                onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false);
                }}
            >
                <div className="drawer drawer--top">
                    <div>
                        <button type="button" className="island-top" onClick={() => scrollToTarget(0)} aria-label="Revenir en haut de la page" tabIndex={up ? 0 : -1}>
                            <IconArrowUp size={20} stroke={2.4} />
                        </button>
                    </div>
                </div>

                <Link href="/" className="island-logo" aria-label="Hermann Richy, accueil">
                    <StarIcon />
                    <span className="island-logo-name">Hermann Richy</span>
                </Link>

                <div className="drawer drawer--links">
                    <div>
                        <nav className="island-links" aria-label="Navigation principale">
                            {navLinks.map((l) => (
                                <NavLink key={l.href} href={l.href} tabIndex={open ? 0 : -1}>
                                    {l.label}
                                </NavLink>
                            ))}
                        </nav>
                    </div>
                </div>

                <a href="/#contact" className="island-cta" aria-label="Me contacter">
                    <span className="island-cta-label">
                        <span>Me contacter</span>
                    </span>
                    <span className="island-cta-dot" aria-hidden="true">
                        <IconArrowRight size={16} stroke={2.4} />
                    </span>
                </a>

                <button
                    type="button"
                    className="island-menu"
                    aria-label={sheet ? "Fermer le menu" : "Ouvrir le menu"}
                    aria-expanded={sheet}
                    onClick={() => setSheet((s) => !s)}
                >
                    {sheet ? <IconX size={20} stroke={2.2} /> : <IconMenu size={20} stroke={2.2} />}
                </button>
            </div>

            <div className="island-sheet" data-open={sheet}>
                {navLinks.map((l) => (
                    <NavLink key={l.href} href={l.href} onClick={() => setSheet(false)} tabIndex={sheet ? 0 : -1}>
                        {l.label}
                        <IconArrowRight size={18} stroke={2.2} />
                    </NavLink>
                ))}
                <a href="/#contact" className="island-sheet-cta" onClick={() => setSheet(false)} tabIndex={sheet ? 0 : -1}>
                    Me contacter
                    <IconArrowRight size={18} stroke={2.2} />
                </a>
            </div>
        </div>
    );
}
