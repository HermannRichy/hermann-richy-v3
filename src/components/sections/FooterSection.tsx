import Link from "next/link";

const links = [
    { href: "/#apropos", label: "À propos" },
    { href: "/#projets", label: "Projets" },
    { href: "/#parcours", label: "Parcours" },
    { href: "/#services", label: "Services" },
    { href: "/#contact", label: "Contact" },
    { href: "/blog", label: "Blog" },
];

export default function FooterSection() {
    return (
        <footer className="relative bg-lime text-dark px-5 sm:px-8 lg:px-14 pt-12 lg:pt-16 overflow-hidden">
            <div className="flex flex-wrap justify-between gap-x-12 gap-y-6 font-bold text-base">
                <nav aria-label="Pied de page" className="flex flex-wrap gap-x-7 gap-y-3">
                    {links.map(({ href, label }) =>
                        href.startsWith("/#") ? <a key={href} href={href} className="link">{label}</a> : <Link key={href} href={href} className="link">{label}</Link>,
                    )}
                </nav>
                <p className="m-0">© 2026 Hermann Richy, Cotonou</p>
            </div>
            <p aria-hidden="true" className="footer-name">Hermann Richy</p>
        </footer>
    );
}
