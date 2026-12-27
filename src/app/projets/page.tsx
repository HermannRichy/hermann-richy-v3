import type { Metadata } from "next";
import Nav from "@/components/Nav";
import Motion from "@/components/motion/Motion";
import FooterSection from "@/components/sections/FooterSection";
import { ProjectCard } from "@/components/sections/ProjectCard";
import { projects as allProjects } from "@/data/projects";

export const metadata: Metadata = {
    title: "Projets",
    description:
        "Toutes mes réalisations : plateformes web, apps mobiles, SaaS et sites vitrines, pour des clients et pour mes propres produits.",
    alternates: { canonical: "/projets" },
    openGraph: {
        title: "Projets - Hermann Richy",
        description:
            "Toutes mes réalisations : plateformes web, apps mobiles, SaaS et sites vitrines, pour des clients et pour mes propres produits.",
    },
    twitter: {
        card: "summary_large_image",
    },
};

export default function ProjetsPage() {
    const projects = allProjects;
    return (
        <>
            <Nav />
            <Motion>
                <main className="bg-cream text-dark font-sans antialiased w-full min-h-screen">

                    <section className="px-5 sm:px-8 lg:px-14 pt-36 pb-28 lg:pt-48 lg:pb-40">
                        <div className="max-w-330 mx-auto">
                            <h1 data-reveal-title className="title title--page">
                                Tous mes projets
                            </h1>
                            <p className="mt-6 mb-0 text-lg sm:text-xl leading-normal text-muted max-w-140">
                                Plateformes web, apps mobiles, SaaS et sites vitrines, livrés pour des clients et pour mes propres produits.
                            </p>
                            <div className="mt-14 lg:mt-20 grid md:grid-cols-2 gap-x-8 lg:gap-x-12 gap-y-12 lg:gap-y-16">
                                {projects.map((proj) => (
                                    <ProjectCard key={proj.id} proj={proj} />
                                ))}
                            </div>
                        </div>
                    </section>

                    <FooterSection />
                </main>
            </Motion>
        </>
    );
}
