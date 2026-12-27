const facts = [
    { value: "5 ans", label: "à construire pour le web" },
    { value: "50", label: "projets développés" },
    { value: "4 ans", label: "à former des développeurs" },
    { value: "98", label: "de score Lighthouse moyen" },
];

/** Les chiffres, dans la continuité du fond citron de la présentation. */
export default function About() {
    return (
        <section aria-label="En chiffres" className="relative bg-lime text-dark px-5 sm:px-8 lg:px-14 pt-16 pb-24 lg:pt-24 lg:pb-36">
            <dl className="max-w-330 mx-auto my-0 grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
                {facts.map((f) => (
                    <div key={f.label} className="flex flex-col-reverse justify-end">
                        <dt className="mt-2 text-[15px] sm:text-base font-medium">{f.label}</dt>
                        <dd className="m-0 font-display uppercase text-[clamp(3rem,6.4vw,6rem)] leading-[0.9]">{f.value}</dd>
                    </div>
                ))}
            </dl>
        </section>
    );
}
