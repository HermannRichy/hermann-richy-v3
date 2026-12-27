import Nav from "@/components/Nav";
import About from "@/components/home/About";
import Contact from "@/components/home/Contact";
import Hero from "@/components/home/Hero";
import Journey from "@/components/home/Journey";
import Projects from "@/components/home/Projects";
import Services from "@/components/home/Services";
import Trust from "@/components/home/Trust";
import { toneOf } from "@/components/home/worlds";
import Motion from "@/components/motion/Motion";
import FooterSection from "@/components/sections/FooterSection";
import WorldCanvas from "@/components/three/WorldCanvas";
import { journey } from "@/data/journey";
import type { Metadata } from "next";

import { SITE_URL } from "@/config/site";
import { projects as allProjects } from "@/data/projects";

export const metadata: Metadata = { alternates: { canonical: "/" } };

/** Données structurées : la personne et le site. */
const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
        {
            "@type": "Person",
            "@id": `${SITE_URL}/#person`,
            name: "Hermann Richy",
            alternateName: "Hermann Ulrich Hounnouvi",
            url: SITE_URL,
            image: `${SITE_URL}/opengraph-image`,
            jobTitle: "Développeur Full Stack, Lead Dev Front-end",
            worksFor: { "@type": "Organization", name: "Digital Innovation", url: "https://digitalinnovation.bj" },
            address: { "@type": "PostalAddress", addressLocality: "Cotonou", addressCountry: "BJ" },
            knowsAbout: ["Next.js", "React", "React Native", "Expo", "TypeScript", "GSAP", "Node.js", "PostgreSQL", "UI/UX", "SEO", "IA agentique"],
            sameAs: ["https://github.com/HermannRichy"],
        },
        { "@type": "WebSite", "@id": `${SITE_URL}/#website`, url: SITE_URL, name: "Hermann Richy", inLanguage: "fr", publisher: { "@id": `${SITE_URL}/#person` } },
    ],
};

export default function Portfolio() {
    const projects = allProjects.filter((p) => p.featured);
    return (
        <>
            <Nav />
            <WorldCanvas slabs={projects.map((p) => ({ image: p.image, url: p.url, edge: toneOf(p).edge }))} years={journey.map((m) => m.year)} />
            <Motion>
                <main className="font-sans antialiased w-full">
                    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\u003c") }} />
                    <Hero />
                    <About />
                    <Projects projects={projects} />
                    <Journey />
                    <Services />
                    <Trust />
                    <Contact />
                    <FooterSection />
                </main>
            </Motion>
        </>
    );
}
