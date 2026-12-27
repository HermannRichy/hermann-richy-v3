import * as THREE from "three";

import { box, C, clamp, damp, lerp, makeScene, mesh, plastic, range, smooth, type Stage } from "../kit";
import { atom, backend, code, flag, frontend, mobile, payments } from "../props";

const RISE = 0.62;
const RUN = 1.15;
const DEPTH = 2.3;

/** L'année gravée sur la contremarche, dessinée avec la police du site. */
function label(text: string, ink: string) {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 128;
    const x = c.getContext("2d")!;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    const family = getComputedStyle(document.documentElement).getPropertyValue("--font-robinco") || "sans-serif";
    const draw = () => {
        x.clearRect(0, 0, 512, 128);
        x.fillStyle = ink;
        x.font = `112px ${family}`;
        x.textAlign = "center";
        x.textBaseline = "alphabetic";
        x.fillText(text, 256, 104);
        tex.needsUpdate = true;
    };
    draw();
    document.fonts.load(`112px ${family}`, text).then(draw, () => {});
    return tex;
}

/** Le parcours, en escalier : les marches montent du sol, chacune porte l'objet de son étape. */
export function stepsStage(years: string[]): Stage {
    const { scene, key } = makeScene({ shadow: 5, sun: [-1.5, 7, 5] });
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -40, 80);
    const n = years.length;
    const world = new THREE.Group();
    scene.add(world);

    const steps = years.map((year, i) => {
        const h = (i + 1) * RISE + 9;
        const g = new THREE.Group();
        const body = mesh(box(DEPTH, h, RUN, 0.05), plastic(C.brand), [0, -h / 2, 0]);
        const plate = new THREE.Mesh(new THREE.PlaneGeometry(RISE * 0.72 * 4, RISE * 0.72), new THREE.MeshBasicMaterial({ map: label(year, C.cream), transparent: true }));
        plate.position.set(-0.55, -RISE * 0.5, RUN / 2 + 0.004);
        g.add(body, plate);
        g.position.set(0, i * RISE, -i * RUN);
        world.add(g);
        return { g, up: 0, on: 0 };
    });

    // Un objet par étape, dans l'ordre de data/journey.ts ; `y` pose sa base sur la marche.
    const props = [
        { make: code, s: 0.34, y: 0.36 },
        { make: backend, s: 0.32, y: 0.43 },
        { make: payments, s: 0.34, y: 0.5 },
        { make: atom, s: 0.4, y: 0.54 },
        { make: frontend, s: 0.36, y: 0.46 },
        { make: mobile, s: 0.32, y: 0.58 },
        { make: flag, s: 0.4, y: 0.6 },
    ].slice(0, n).map(({ make, s, y }, i) => {
        const p = make();
        steps[i].g.add(p.group);
        p.group.rotation.order = "YXZ";
        return { ...p, s, y, k: 0 };
    });

    const eye = new THREE.Vector3(6, 6.2, 7.6);
    const goal = new THREE.Vector3();
    let view = 6;
    let shiftX = 0;
    let shiftY = 0;
    let half = 1;

    return {
        scene,
        camera,
        resize(aspect) {
            const narrow = aspect < 0.95;
            view = narrow ? 9.8 : 6.1;
            half = aspect;
            shiftX = narrow ? 0 : view * aspect * 0.23;
            shiftY = narrow ? -view * 0.2 : 0;
        },
        update({ p, t, dt, pointer }) {
            const f = clamp(p * 1.04 - 0.02) * (n - 1);
            const i = Math.min(Math.floor(f), n - 2);
            const local = range(f - i, 0.3, 0.8);
            const e = smooth(local);

            steps.forEach((s, k) => {
                s.up = damp(s.up, k <= f + 1.15 ? 1 : 0, 5, dt);
                s.g.position.y = k * RISE - (1 - s.up) * 4.2;
                s.g.visible = s.up > 0.01;
                const active = Math.round(f) === k ? 1 : 0;
                s.on = damp(s.on, active, 9, dt);
                s.g.position.y -= s.on * 0.05;
            });

            // L'étape active grossit et bondit ; les autres attendent leur tour, posées sur leur marche.
            props.forEach((o, k) => {
                const near = clamp(1 - Math.abs(i + e - k) * 1.25);
                o.k = damp(o.k, k <= f + 1.15 ? 1 : 0, 6, dt);
                const jump = Math.sin(near * Math.PI) * 0.32 + (near === 1 ? Math.abs(Math.sin(t * 1.8)) * 0.05 : 0);
                const size = o.s * o.k * lerp(0.72, 1.3, near);
                o.group.visible = size > 0.01;
                o.group.scale.setScalar(Math.max(size, 0.001));
                o.group.position.x = 0.5;
                o.group.position.y = o.y * lerp(0.72, 1.3, near) + jump;
                o.group.rotation.set(-0.12, 0.62 + Math.sin(t * 0.8 + k) * 0.16 + (1 - near) * 0.3, 0);
                if (Math.abs(i + e - k) < 2) o.tick?.(t);
            });

            goal.set(0, (i + e) * RISE + 0.3, -(i + e) * RUN);
            const sway = pointer.active ? pointer.x * 0.5 : 0;
            camera.position.set(goal.x + eye.x + sway, goal.y + eye.y, goal.z + eye.z);
            camera.lookAt(goal);
            camera.left = -view * half * 0.5 + shiftX;
            camera.right = view * half * 0.5 + shiftX;
            camera.top = view * 0.5 + shiftY;
            camera.bottom = -view * 0.5 + shiftY;
            camera.updateProjectionMatrix();
            key.position.set(goal.x - 1.5, goal.y + 7, goal.z + 5);
            key.target.position.copy(goal);
            scene.position.y = lerp(-1.5, 0, smooth(range(p + 0.12, 0, 0.12)));
        },
    };
}
