"use client";

import { useEffect, useRef } from "react";

import type { WorldData } from "./world";

/** Canvas 3D de l'accueil. Three.js est chargé après l'affichage du texte ; sans WebGL, la page reste complète. */
export default function WorldCanvas(data: WorldData) {
    const ref = useRef<HTMLCanvasElement>(null);
    const initial = useRef(data);

    useEffect(() => {
        const root = document.documentElement;
        let dispose = () => {};
        let cancelled = false;
        import("./world")
            .then(({ createWorld }) => {
                if (cancelled || !ref.current) return;
                dispose = createWorld(ref.current, initial.current, () => root.classList.add("has-3d"));
            })
            .catch((e) => {
                root.classList.add("no-3d");
                console.warn("[3D] indisponible, version simple affichée", e);
            });
        return () => {
            cancelled = true;
            dispose();
            root.classList.remove("has-3d");
        };
    }, []);

    return <canvas ref={ref} className="world" aria-hidden="true" />;
}
