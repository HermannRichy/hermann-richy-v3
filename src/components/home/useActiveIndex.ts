"use client";

import { useEffect, useState, type RefObject } from "react";

/** Avancement d'une section longue (0 à 1), converti en étape active. Fonctionne sans WebGL. */
export function useActiveIndex(ref: RefObject<HTMLElement | null>, toIndex: (p: number) => number) {
    const [index, setIndex] = useState(0);
    useEffect(() => {
        const read = () => {
            const el = ref.current;
            if (!el) return;
            const r = el.getBoundingClientRect();
            const travel = r.height - window.innerHeight;
            setIndex(toIndex(Math.min(1, Math.max(0, -r.top / Math.max(1, travel)))));
        };
        read();
        window.addEventListener("scroll", read, { passive: true });
        window.addEventListener("resize", read);
        return () => {
            window.removeEventListener("scroll", read);
            window.removeEventListener("resize", read);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    return index;
}
