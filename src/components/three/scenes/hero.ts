import gsap from "gsap";
import * as THREE from "three";

import { box, damp, face, fit, lerp, makeScene, mesh, plastic, range, smooth, type Frame, type Stage } from "../kit";

const FOV = 26;
const TALL = 4.5;
/** Largeur / hauteur de public/hermann-richy.webp. */
const PHOTO_RATIO = 1000 / 1764;

const loader = new THREE.TextureLoader();
function texture(src: string, w: number) {
    const tex = loader.load(`/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=75`);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
}

/** La photo détourée, telle quelle : une image plate, toujours face à la caméra. Jamais de relief ni de rotation sur un visage. */
function portrait() {
    const geo = new THREE.PlaneGeometry(TALL * PHOTO_RATIO, TALL);
    geo.translate(0, TALL / 2, 0);
    return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: texture("/hermann-richy.webp", 1080), transparent: true, alphaTest: 0.02 }));
}

function phone(src: string) {
    const g = new THREE.Group();
    const shell = mesh(new THREE.ExtrudeGeometry(phoneShape(), { depth: 0.07, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 4, curveSegments: 12 }), plastic("#15151b", { roughness: 0.3 }), [0, 0, -0.035]);
    const screen = new THREE.Mesh(face(0.97, 0.97 * (844 / 390), 0.13), new THREE.MeshBasicMaterial({ map: texture(src, 750) }));
    screen.position.z = 0.067;
    g.add(shell, screen);
    return g;
}
function phoneShape() {
    const w = 1.0;
    const h = 2.13;
    const r = 0.145;
    const s = new THREE.Shape();
    s.absarc(w / 2 - r, h / 2 - r, r, 0, Math.PI / 2, false);
    s.absarc(-w / 2 + r, h / 2 - r, r, Math.PI / 2, Math.PI, false);
    s.absarc(-w / 2 + r, -h / 2 + r, r, Math.PI, Math.PI * 1.5, false);
    s.absarc(w / 2 - r, -h / 2 + r, r, Math.PI * 1.5, Math.PI * 2, false);
    return s;
}

function laptop(src: string) {
    const g = new THREE.Group();
    const w = 2.5;
    const h = w * (911 / 1309);
    const lid = new THREE.Group();
    const screen = new THREE.Mesh(face(w - 0.12, h - 0.08, 0.05), new THREE.MeshBasicMaterial({ map: texture(src, 1080) }));
    screen.position.set(0, h / 2, 0.045);
    lid.add(mesh(box(w, h + 0.04, 0.08, 0.038), plastic("#15151b"), [0, h / 2, 0]), screen);
    lid.rotation.x = -0.22;
    lid.position.z = -0.72;
    g.add(lid, mesh(box(w, 0.1, 1.55, 0.045), plastic("#d9d9e2"), [0, -0.05, 0.05]), mesh(box(w - 0.3, 0.02, 0.75, 0.01), plastic("#23232b"), [0, 0.005, -0.2], false), mesh(box(0.8, 0.02, 0.42, 0.01), plastic("#c3c3cf"), [0, 0.005, 0.5], false));
    g.position.y = -0.5;
    const wrap = new THREE.Group();
    wrap.add(g);
    return wrap;
}

/**
 * Hermann au centre, ses vraies applications en orbite autour de lui. Au scroll, la ronde tourne,
 * il glisse sur le côté et laisse la place au texte de présentation.
 */
export function heroStage(intro: boolean): Stage {
    const { scene } = makeScene({ shadow: 5, sun: [-3, 6, 7] });
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 80);
    const rig = new THREE.Group();
    scene.add(rig);
    const man = portrait();
    rig.add(man);

    const start = { rise: intro ? 1 : 0, spread: intro ? 0 : 1, turn: intro ? -1.6 : 0 };
    if (intro) {
        gsap.to(start, { rise: 0, duration: 1.2, delay: 0.1, ease: "expo.out" });
        gsap.to(start, { spread: 1, turn: 0, duration: 1.9, delay: 0.35, ease: "expo.out" });
    }

    // Angle 0 = devant lui. Aucun appareil n'est placé pile devant : il reste toujours visible.
    const STEP = (Math.PI * 2) / 5;
    const devices = [
        phone("/screens/moly.webp"),
        laptop("/projects/kamply-v2.webp"),
        phone("/screens/wink.webp"),
        phone("/screens/tomodachi-messages.webp"),
        phone("/screens/tomodachi.webp"),
    ].map((g, i) => {
        rig.add(g);
        return { g, a: (i + 0.5) * STEP, wide: i === 1 };
    });

    const look = new THREE.Vector2();
    let dist = 10;
    let narrow = false;
    let half = 1;

    return {
        scene,
        camera,
        resize(aspect) {
            narrow = aspect < 0.95;
            camera.aspect = aspect;
            dist = narrow ? fit(FOV, aspect, 3.5, 6.6) : fit(FOV, aspect, 8.4, 4.75);
            camera.updateProjectionMatrix();
            half = dist * Math.tan((FOV * Math.PI) / 360);
        },
        update({ p, t, dt, pointer, el }: Frame) {
            const go = smooth(range(p, 0.12, 0.62));
            look.x = damp(look.x, pointer.active ? pointer.x : Math.sin(t * 0.45) * 0.55, 3, dt);
            look.y = damp(look.y, pointer.active ? pointer.y : Math.sin(t * 0.3) * 0.2, 3, dt);
            camera.position.set(look.x * 0.9, look.y * 0.35, dist);
            camera.lookAt(0, 0, 0);

            // Bas de la photo toujours sous le bord de l'écran (ou sous le fondu, sur mobile).
            const floor = narrow ? lerp(-half * 0.87, -half * 0.1, go) : -half - 0.4;
            const size = narrow ? lerp(0.98, 0.66, go) : lerp(1, 1.06, go);
            rig.position.set(half * camera.aspect * (narrow ? lerp(0.52, 0, go) : lerp(0.15, 0.52, go)), floor - start.rise * 5, 0);
            rig.scale.setScalar(size);
            man.quaternion.copy(camera.quaternion);

            const turn = go * STEP * 2 + Math.sin(t * 0.35) * 0.09 + look.x * 0.12 + start.turn;
            const radius = (narrow ? 1.62 : lerp(2.6, 1.42, go)) * start.spread;
            devices.forEach(({ g, a, wide }, i) => {
                const u = a + turn;
                const front = Math.cos(u);
                g.position.set(Math.sin(u) * radius * (narrow ? 1 : 1.12), (narrow ? 1.75 : lerp(2.45, 2.3, go)) - front * (narrow ? 0.62 : 0.5) + Math.sin(t * 0.9 + i * 1.7) * 0.07, front * radius * 0.85);
                g.rotation.set(0.06 + look.y * 0.1, Math.sin(u) * -0.5 + look.x * 0.18, Math.sin(u) * -0.1 + Math.sin(t * 0.6 + i) * 0.03);
                g.scale.setScalar(Math.max(0.001, start.spread * (narrow ? 0.62 : lerp(0.78, 0.66, go)) * (wide ? 0.95 : 1)));
            });
            el.style.setProperty("--copy", String(1 - range(p, 0.04, 0.2)));
        },
    };
}
