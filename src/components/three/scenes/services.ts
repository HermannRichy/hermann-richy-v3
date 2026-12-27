import * as THREE from "three";

import { damp, fit, makeScene, type Stage } from "../kit";
import { ai, backend, bricks, frontend, mobile, motion, payments, seo } from "../props";

const FOV = 28;

/** Un objet par service ; celui du service affiché prend la place du précédent. */
export function servicesStage(): Stage {
    const { scene } = makeScene({ shadow: 4, sun: [-3, 5, 6] });
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60);
    const rig = new THREE.Group();
    scene.add(rig);
    const props = [frontend(), mobile(), backend(), payments(), motion(), seo(), ai(), bricks()].map((p, i) => {
        rig.add(p.group);
        return { ...p, s: i === 0 ? 1 : 0, v: 0 };
    });
    const look = new THREE.Vector2();

    return {
        scene,
        camera,
        resize(aspect) {
            const narrow = aspect < 0.95;
            camera.aspect = aspect;
            const d = narrow ? fit(FOV, aspect, 4.6, 9.4) : fit(FOV, aspect, 8.6, 5.4);
            camera.position.set(0, 0, d);
            camera.updateProjectionMatrix();
            const visible = 2 * d * Math.tan((FOV * Math.PI) / 360);
            rig.position.set(narrow ? 0 : -visible * aspect * 0.235, narrow ? visible * 0.19 : 0, 0);
        },
        update({ p, t, dt, pointer }) {
            const active = Math.min(Math.floor(p * props.length), props.length - 1);
            look.x = damp(look.x, pointer.active ? pointer.x * 0.5 : 0, 4, dt);
            look.y = damp(look.y, pointer.active ? -pointer.y * 0.25 : 0, 4, dt);
            props.forEach((o, i) => {
                const on = i === active;
                if (on) {
                    // Arrivée élastique une fois l'objet précédent presque parti.
                    const free = props.every((q, k) => k === i || q.s < 0.35);
                    o.v += (((free ? 1 : 0) - o.s) * 130 - o.v * 15) * dt;
                    o.s += o.v * dt;
                } else {
                    o.v = 0;
                    o.s = damp(o.s, 0, 16, dt);
                }
                o.group.visible = o.s > 0.01;
                if (!o.group.visible) return;
                o.group.scale.setScalar(Math.max(0.001, o.s));
                o.group.rotation.set(0.24 + look.y, -0.5 + look.x + Math.sin(t * 0.5) * 0.16 + (1 - o.s) * (on ? -2.2 : 2.2), 0);
                o.tick?.(t);
            });
        },
    };
}
