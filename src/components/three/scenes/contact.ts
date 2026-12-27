import gsap from "gsap";
import * as THREE from "three";

import { box, C, damp, fit, makeScene, mesh, plastic, range, roundedRect, smooth, type Stage } from "../kit";

const FOV = 30;

/** Un avion en papier plié : deux ailes et une quille. */
function paperPlane() {
    const tri = (...v: number[]) => {
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
        g.computeVertexNormals();
        return g;
    };
    const paper = plastic(C.cream, { side: THREE.DoubleSide });
    const fold = plastic("#c9c7f5", { side: THREE.DoubleSide });
    // Nez vers +x.
    const g = new THREE.Group();
    g.add(
        mesh(tri(1.1, 0, 0, -0.8, 0.16, 0.85, -0.62, 0.02, 0.1), paper),
        mesh(tri(1.1, 0, 0, -0.62, 0.02, -0.1, -0.8, 0.16, -0.85), paper),
        mesh(tri(1.1, 0, 0, -0.62, 0.02, 0.1, -0.6, -0.42, 0), fold),
        mesh(tri(1.1, 0, 0, -0.6, -0.42, 0, -0.62, 0.02, -0.1), fold),
    );
    return g;
}

/** Une bulle « en train d'écrire » et l'avion en papier qui tourne autour. À l'envoi, il file et revient. */
export function contactStage(): Stage & { sent: () => void } {
    const { scene } = makeScene({ shadow: 5, sun: [-3, 5, 7] });
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60);
    const rig = new THREE.Group();
    scene.add(rig);

    const bubble = new THREE.Group();
    const skin = plastic(C.lime);
    const opts = { depth: 0.4, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.1, bevelSegments: 5, curveSegments: 16 };
    const tail = new THREE.Shape([new THREE.Vector2(-1, -0.5), new THREE.Vector2(-1.15, -1.45), new THREE.Vector2(0, -0.7)]);
    bubble.add(mesh(new THREE.ExtrudeGeometry(roundedRect(3, 1.7, 0.6), opts), skin, [0, 0, -0.2]), mesh(new THREE.ExtrudeGeometry(tail, opts), skin, [0, 0, -0.2]));
    const dots = [-0.72, 0, 0.72].map((x) => mesh(new THREE.SphereGeometry(0.23, 32, 24), plastic(C.dark), [x, 0, 0.36]));
    bubble.add(...dots);
    rig.add(bubble);

    const plane = paperPlane();
    rig.add(plane);
    const trail = Array.from({ length: 7 }, (_, i) => mesh(box(0.2 - i * 0.012, 0.045, 0.045, 0.02), plastic(C.cream), [0, 0, 0], false));
    rig.add(...trail);

    const fx = { boost: 0, far: 0, pop: 1 };
    const look = new THREE.Vector2();
    const at = (u: number, out: THREE.Vector3) => out.set(Math.cos(u) * (2.35 + fx.far * 3), Math.sin(u * 2) * 0.35 + Math.sin(u) * -0.55 + fx.far * 1.4, Math.sin(u) * (2.1 + fx.far * 2));
    const pos = new THREE.Vector3();
    const next = new THREE.Vector3();
    const dir = new THREE.Vector3();
    const right = new THREE.Vector3(1, 0, 0);

    return {
        scene,
        camera,
        resize(aspect) {
            const narrow = aspect < 0.95;
            camera.aspect = aspect;
            const d = narrow ? fit(FOV, aspect, 6, 11) : fit(FOV, aspect, 11.4, 6.6);
            camera.position.set(0, 0, d);
            camera.updateProjectionMatrix();
            const visible = 2 * d * Math.tan((FOV * Math.PI) / 360);
            rig.position.set(narrow ? 0 : -visible * aspect * 0.24, narrow ? visible * 0.13 : -visible * 0.13, 0);
        },
        update({ t, dt, p, pointer }) {
            look.x = damp(look.x, pointer.active ? pointer.x : Math.sin(t * 0.5) * 0.4, 4, dt);
            look.y = damp(look.y, pointer.active ? pointer.y : 0, 4, dt);
            bubble.rotation.set(-look.y * 0.3, look.x * 0.5 - 0.15, Math.sin(t * 0.9) * 0.04);
            bubble.scale.setScalar((0.6 + 0.4 * smooth(range(p, 0.2, 0.9))) * fx.pop);
            dots.forEach((o, i) => (o.position.y = Math.max(0, Math.sin(t * 4 - i * 0.75)) * 0.2));

            const u = -t * 0.85 - fx.boost;
            at(u, pos);
            at(u - 0.05, next);
            plane.position.copy(pos);
            plane.quaternion.setFromUnitVectors(right, dir.subVectors(next, pos).normalize());
            plane.rotateX(Math.sin(u) * 0.35 - 0.3);
            plane.scale.setScalar(0.62);
            trail.forEach((o, i) => {
                const v = u + 0.42 + i * 0.13;
                at(v, o.position);
                at(v - 0.04, next);
                o.quaternion.setFromUnitVectors(right, dir.subVectors(next, o.position).normalize());
            });
        },
        sent() {
            gsap.to(fx, { boost: `+=${Math.PI * 4}`, duration: 2.8, ease: "power3.inOut" });
            gsap.timeline().to(fx, { far: 1, duration: 1.1, ease: "power2.in" }).to(fx, { far: 0, duration: 1.7, ease: "power3.out" });
            gsap.timeline().to(fx, { pop: 1.16, duration: 0.25, ease: "power2.out" }).to(fx, { pop: 1, duration: 1.1, ease: "elastic.out(1, 0.4)" });
        },
    };
}
