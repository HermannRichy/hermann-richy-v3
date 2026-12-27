const quotes = [
    { quote: "Le site web de tous mes projets est maintenant géré par une seule agence web : Digital Innovation.", name: "Yoan Melson Dansou", role: "CEO, Programme FUTUR et FuturCraft Institut" },
    { quote: "Notre site inspire enfin la confiance qu'on donne à nos clients tous les jours. Pro, clair, et qui charge vite.", name: "Enock Dekenou", role: "PDG, Well Steven" },
    { quote: "Notre centre a gagné en crédibilité en ligne, et les inscriptions arrivent directement depuis le site.", name: "Serge Houndode", role: "PDG, Cefora Formation" },
    { quote: "Code propre, architecture pensée pour durer. Rare de voir autant de rigueur associée à autant de rapidité d'exécution.", name: "Igor Adande", role: "Analyste programmeur" },
];

const steps = [
    { title: "Cadrage", desc: "Le besoin, les objectifs, l'audience et les spécifications techniques." },
    { title: "Architecture", desc: "Le modèle de données, le choix de la stack et la conception des API." },
    { title: "Design et motion", desc: "Les maquettes, le design system et la mise en scène du défilement." },
    { title: "Développement", desc: "Un code front et back typé en TypeScript, avec les animations intégrées." },
    { title: "Audit", desc: "Rendu, compression, SEO technique et score Lighthouse." },
    { title: "Mise en ligne", desc: "Déploiement sur Vercel ou Docker, suivi des logs et accompagnement." },
];

export default function Trust() {
    return (
        <section id="process" className="relative bg-cream text-dark px-5 sm:px-8 lg:px-14 py-24 lg:py-36">
            <div className="max-w-330 mx-auto">
                <h2 data-reveal-title className="title">Ils en parlent</h2>
                <div className="mt-12 lg:mt-16 grid md:grid-cols-2 gap-x-14 lg:gap-x-24 gap-y-14 lg:gap-y-18">
                    {quotes.map((q) => (
                        <figure key={q.name} className="m-0">
                            <blockquote className="m-0 text-[clamp(1.3rem,2vw,1.8rem)] leading-[1.35] font-medium text-pretty">« {q.quote} »</blockquote>
                            <figcaption className="mt-5 text-[15px] sm:text-base">
                                <span className="font-bold">{q.name}</span>
                                <span className="block text-muted">{q.role}</span>
                            </figcaption>
                        </figure>
                    ))}
                </div>

                <h2 data-reveal-title className="title mt-28 lg:mt-44">Ma méthode</h2>
                <ol className="list-none p-0 mt-10 lg:mt-14 mb-0 grid">
                    {steps.map((s, i) => (
                        <li key={s.title} className="grid grid-cols-[2.6rem_1fr] md:grid-cols-[5rem_1fr_1.1fr] items-baseline gap-x-4 gap-y-1 border-t-2 border-dark py-5 lg:py-6">
                            <span className="font-display text-brand text-2xl lg:text-4xl leading-none">{i + 1}</span>
                            <h3 className="m-0 font-display font-normal uppercase text-[clamp(1.7rem,3.2vw,2.9rem)] leading-none">{s.title}</h3>
                            <p className="m-0 col-start-2 md:col-start-3 text-base sm:text-lg leading-normal text-muted">{s.desc}</p>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
}
