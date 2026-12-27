import { projects as allProjects } from "@/data/projects";
import { OG_SIZE, ogImage } from "@/lib/og";

export const alt = "Projets - Hermann Richy";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
    const count = allProjects.length;
    return ogImage({ eyebrow: `${count} réalisations`, title: "Tous mes projets", subtitle: "Plateformes, SaaS, outils et sites vitrines livrés au Bénin et en Afrique.", theme: "cream" });
}
