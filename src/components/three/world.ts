import * as THREE from "three";

import { clamp, damp, makeEnv, type Pointer, type Stage } from "./kit";
import { contactStage } from "./scenes/contact";
import { heroStage } from "./scenes/hero";
import { projectsStage, type Slab } from "./scenes/projects";
import { servicesStage } from "./scenes/services";
import { stepsStage } from "./scenes/steps";

export type WorldData = { slabs: Slab[]; years: string[] };

type Slot = { name: string; section: HTMLElement; view: HTMLElement; stage: Stage | null; p: number; aspect: number };

/**
 * Un seul canvas et un seul contexte WebGL pour toute la page. Chaque [data-stage] réserve un emplacement
 * ([data-stage-view]) où sa scène est dessinée avec sa propre caméra. Une scène n'est construite qu'à
 * l'approche de sa section et n'est calculée que si elle est à l'écran.
 */
export function createWorld(canvas: HTMLCanvasElement, data: WorldData, onReady: () => void) {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
    renderer.setClearColor(0x000000, 0);
    renderer.autoClear = false;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    makeEnv(renderer);

    const build: Record<string, () => Stage> = {
        hero: () => {
            // Si la photo simple est déjà affichée (chargement lent), la scène prend sa place sans refaire son entrée.
            const still = document.querySelector(".hero-still");
            const shown = still ? Number(getComputedStyle(still).opacity) > 0.05 : false;
            return heroStage(!calm && !shown && window.scrollY < window.innerHeight * 0.3);
        },
        projects: () => projectsStage(data.slabs),
        steps: () => stepsStage(data.years),
        services: servicesStage,
        contact: contactStage,
    };
    const slots: Slot[] = [...document.querySelectorAll<HTMLElement>("[data-stage]")].map((section) => ({
        name: section.dataset.stage!,
        section,
        view: section.querySelector<HTMLElement>("[data-stage-view]") ?? section,
        stage: null,
        p: -1,
        aspect: 0,
    }));

    let W = 0;
    let H = 0;
    // Résolution : plafonnée d'emblée, puis abaissée si l'appareil ne suit pas.
    const tiers = [2, 1.5, 1];
    let tier = 0;
    const resize = () => {
        W = canvas.clientWidth;
        H = canvas.clientHeight;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, tiers[tier]));
        renderer.setSize(W, H, false);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const mouse = { x: -1, y: -1, active: false };
    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const aim = (s: Slot, x: number, y: number) => {
        const r = s.view.getBoundingClientRect();
        ndc.set(((x - r.left) / r.width) * 2 - 1, -(((y - r.top) / r.height) * 2 - 1));
        return ndc;
    };
    const onMove = (e: PointerEvent) => {
        if (e.pointerType === "touch") return;
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        mouse.active = true;
    };
    const onLeave = () => (mouse.active = false);
    const onClick = (e: MouseEvent) => {
        const target = e.target as HTMLElement;
        if (target.closest("a,button,input,textarea,label")) return;
        const slot = slots.find((s) => s.stage?.click && s.section.contains(target));
        if (!slot) return;
        ray.setFromCamera(aim(slot, e.clientX, e.clientY), slot.stage!.camera);
        slot.stage!.click!(ray);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("click", onClick);
    const onSent = () => (slots.find((s) => s.name === "contact")?.stage as ReturnType<typeof contactStage> | null)?.sent();
    window.addEventListener("portfolio:sent", onSent);

    const dropShadows = (stage: Stage) =>
        stage.scene.traverse((o) => {
            if ((o as THREE.DirectionalLight).isDirectionalLight) o.castShadow = false;
        });
    const prepare = (s: Slot) => {
        s.stage = build[s.name]();
        if (tier === tiers.length - 1) dropShadows(s.stage);
        renderer.compile(s.stage.scene, s.stage.camera);
    };

    let raf = 0;
    let last = performance.now();
    let time = 0;
    let ready = false;
    let slow = 0;
    let samples = 0;
    const pointer: Pointer = { x: 0, y: 0, active: false };

    const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        const raw = (now - last) / 1000;
        last = now;
        const dt = clamp(raw, 0.001, 0.034);
        time += calm ? 0 : dt;

        renderer.setScissorTest(false);
        renderer.clear();
        renderer.setScissorTest(true);
        let drawn = false;
        let hot = false;

        for (const s of slots) {
            const box = s.section.getBoundingClientRect();
            // Construite une hauteur d'écran avant d'apparaître.
            if (!s.stage && box.top < H * 1.9 && box.bottom > -H) {
                prepare(s);
                last = performance.now();
            }
            if (!s.stage || box.bottom <= 0 || box.top >= H) continue;

            const v = s.view.getBoundingClientRect();
            const travel = box.height - v.height;
            // Section fixe : progression = entrée dans l'écran. Section longue : progression = défilement interne.
            const p = travel > 1 && !("stageFlow" in s.section.dataset) ? clamp(-box.top / travel) : clamp((H - box.top) / (H * 0.9));
            s.p = s.p < 0 ? p : damp(s.p, p, 9, dt);
            if (Math.abs(s.p - p) < 0.0004) s.p = p;

            const aspect = v.width / v.height;
            if (aspect !== s.aspect) {
                s.aspect = aspect;
                s.stage.resize(aspect);
            }
            aim(s, mouse.x, mouse.y);
            pointer.x = ndc.x;
            pointer.y = ndc.y;
            pointer.active = mouse.active && Math.abs(ndc.x) <= 1 && Math.abs(ndc.y) <= 1;
            s.stage.update({ p: s.p, t: time, dt, aspect, pointer, calm, el: s.view, section: s.section });
            if (pointer.active && s.stage.hot) {
                s.stage.camera.updateMatrixWorld();
                ray.setFromCamera(ndc, s.stage.camera);
                hot ||= s.stage.hot(ray);
            }

            const top = Math.max(0, box.top);
            const bottom = Math.min(H, box.bottom);
            renderer.setViewport(v.left, H - v.bottom, v.width, v.height);
            renderer.setScissor(0, H - bottom, W, bottom - top);
            renderer.render(s.stage.scene, s.stage.camera);
            drawn = true;
        }
        document.documentElement.classList.toggle("is-hot", hot);

        if (drawn && !ready) {
            ready = true;
            onReady();
        }
        // Mesure continue : au-delà de 26 ms par image en moyenne, on passe à la résolution inférieure.
        if (drawn && raw < 0.25) {
            slow += raw;
            if (++samples === 45) {
                if (slow / samples > 0.026 && tier < tiers.length - 1) {
                    tier++;
                    if (tier === tiers.length - 1) {
                        slots.forEach((s) => s.stage && dropShadows(s.stage));
                    }
                    resize();
                }
                slow = samples = 0;
            }
        }
    };

    const onVisibility = () => {
        cancelAnimationFrame(raf);
        if (document.hidden) return;
        last = performance.now();
        raf = requestAnimationFrame(frame);
    };
    document.addEventListener("visibilitychange", onVisibility);
    raf = requestAnimationFrame(frame);

    return () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        window.removeEventListener("pointermove", onMove);
        document.documentElement.removeEventListener("pointerleave", onLeave);
        window.removeEventListener("click", onClick);
        window.removeEventListener("portfolio:sent", onSent);
        document.removeEventListener("visibilitychange", onVisibility);
        document.documentElement.classList.remove("is-hot");
        renderer.dispose();
    };
}
