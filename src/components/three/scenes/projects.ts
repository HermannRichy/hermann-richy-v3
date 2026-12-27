import * as THREE from "three";

import { box, C, clamp, damp, face, fit, makeScene, mesh, plastic, roundedRect, smooth, type Stage } from "../kit";

export type Slab = { image: string; url?: string; edge: string };

const W = 4;
const H = 3;
const FOV = 28;
const TURN = 1.12;
const RISE = 2.45;
const RISE_NARROW = 3.4;
const RADIUS = 3.1;

/** Marque un temps d'arrêt sur chaque projet au lieu de défiler à vitesse constante. */
export function settle(f: number) {
    const i = Math.floor(f);
    return i + smooth(clamp((f - i - 0.22) / 0.56));
}

/** Les projets, en plaques épaisses fixées en spirale autour d'un axe qui tourne avec le scroll. */
export function projectsStage(slabs: Slab[]): Stage {
    const { scene } = makeScene({ shadow: 6, sun: [-3, 5, 9] });
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 80);
    const rig = new THREE.Group();
    const spiral = new THREE.Group();
    rig.add(spiral);
    scene.add(rig);

    const bodyGeo = new THREE.ExtrudeGeometry(roundedRect(W + 0.16, H + 0.16, 0.2), { depth: 0.22, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 3, curveSegments: 8 });
    bodyGeo.translate(0, 0, -0.26);
    const faceGeo = face(W, H, 0.13);
    const pegGeo = box(0.2, 0.2, RADIUS, 0.09);
    const loader = new THREE.TextureLoader();

    const items = slabs.map((s, i) => {
        const arm = new THREE.Group();
        arm.rotation.y = i * TURN;
        const slab = new THREE.Group();
        slab.position.z = RADIUS;
        const screen = new THREE.MeshBasicMaterial({ color: "#d8d6ce" });
        const f = new THREE.Mesh(faceGeo, screen);
        f.position.z = 0.024;
        const body = mesh(bodyGeo, plastic(s.edge));
        const peg = mesh(pegGeo, plastic(s.edge), [0, 0, RADIUS / 2 - 0.25]);
        slab.add(body, f);
        arm.add(slab, peg);
        spiral.add(arm);
        return { arm, slab, body, screen, loaded: false, src: s, tilt: new THREE.Vector2() };
    });

    const axis = mesh(new THREE.CylinderGeometry(0.13, 0.13, slabs.length * RISE_NARROW + 14, 32), plastic(C.cream), [0, (-(slabs.length - 1) * RISE_NARROW) / 2, 0]);
    spiral.add(axis);

    /** Image chargée seulement à l'approche du projet, à la taille servie par next/image. */
    const load = (i: number) => {
        const it = items[i];
        if (!it || it.loaded) return;
        it.loaded = true;
        loader.load(`/_next/image?url=${encodeURIComponent(it.src.image)}&w=1080&q=75`, (tex) => {
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.anisotropy = 8;
            // Recadrage « cover », calé en haut comme sur les cartes du site.
            const img = tex.image as HTMLImageElement;
            const k = img.width / img.height / (W / H);
            if (k > 1) {
                tex.repeat.set(1 / k, 1);
                tex.offset.set((1 - 1 / k) / 2, 0);
            } else {
                tex.repeat.set(1, k);
                tex.offset.set(0, 1 - k);
            }
            it.screen.map = tex;
            it.screen.color.set("#ffffff");
            it.screen.needsUpdate = true;
        });
    };

    let current = 0;
    let rise = RISE;
    return {
        scene,
        camera,
        resize(aspect) {
            const narrow = aspect < 0.95;
            camera.aspect = aspect;
            rise = narrow ? RISE_NARROW : RISE;
            items.forEach((it, i) => (it.arm.position.y = -i * rise));
            const d = narrow ? fit(FOV, aspect, W * 1.27, H * 2.4) : fit(FOV, aspect, W * 2.35, H * 1.75);
            camera.position.set(0, 0, d + RADIUS);
            camera.updateProjectionMatrix();
            const visible = 2 * d * Math.tan((FOV * Math.PI) / 360);
            rig.position.set(narrow ? 0 : visible * aspect * 0.215, narrow ? visible * 0.15 : 0, 0);
        },
        update({ p, t, dt, pointer }) {
            const f = settle(p * (slabs.length - 1));
            current = Math.round(f);
            [current, current + 1, current - 1].forEach(load);
            spiral.rotation.y = -f * TURN;
            spiral.position.y = f * rise;
            items.forEach((it, i) => {
                const d = Math.abs(i - f);
                it.arm.visible = d < 2.6;
                const on = i === current && pointer.active;
                it.tilt.x = damp(it.tilt.x, on ? -pointer.y * 0.16 : Math.sin(t * 0.7) * 0.025, 5, dt);
                it.tilt.y = damp(it.tilt.y, on ? pointer.x * 0.3 - 0.1 : -0.17 + Math.cos(t * 0.6) * 0.06, 5, dt);
                it.slab.rotation.set(it.tilt.x, it.tilt.y, 0);
                it.slab.position.z = RADIUS + 0.35 * Math.max(0, 1 - d * 1.6);
            });
        },
        hot: (r) => Boolean(items[current].src.url) && r.intersectObject(items[current].body).length > 0,
        click(r) {
            const { url } = items[current].src;
            if (url && r.intersectObject(items[current].body).length) window.open(url, "_blank", "noopener,noreferrer");
        },
    };
}
