import type { Project } from "@/data/projects";

/** Couleur d'ambiance d'un projet et tranche de sa plaque 3D. */
type Tone = { bg: string; ink: string; edge: string };

const LIGHT = "#ffffff";
const DARK = "#0d0d0d";

/** Projets dont l'identité a sa propre couleur. Les autres prennent le ton choisi dans le dashboard. */
const own: Record<string, Tone> = {
    tomodachi: { bg: "#6a43d9", ink: LIGHT, edge: "#cdf22b" },
    wink: { bg: "#e3173a", ink: LIGHT, edge: "#ffd23c" },
    moly: { bg: "#cdf22b", ink: DARK, edge: "#1e45fb" },
    "benin-events": { bg: "#ffb422", ink: DARK, edge: "#0d0d0d" },
    kamply: { bg: "#2fd3cc", ink: DARK, edge: "#ff5a26" },
    kraken: { bg: "#1e45fb", ink: LIGHT, edge: "#ffffff" },
    pfplatform: { bg: "#0d6c86", ink: LIGHT, edge: "#f5f4ef" },
    nextpress: { bg: "#f5f4ef", ink: DARK, edge: "#1e45fb" },
};

const byTone: Record<string, Tone> = {
    "bg-brand": { bg: "#1e45fb", ink: LIGHT, edge: "#cdf22b" },
    "bg-dark": { bg: "#0d0d0d", ink: LIGHT, edge: "#cdf22b" },
    "bg-purple": { bg: "#613dc1", ink: LIGHT, edge: "#cdf22b" },
    "bg-lime": { bg: "#cdf22b", ink: DARK, edge: "#1e45fb" },
    "bg-card": { bg: "#edebe2", ink: DARK, edge: "#1e45fb" },
};

export const toneOf = (p: Project): Tone => own[p.id] ?? byTone[p.photoBg] ?? byTone["bg-brand"];
