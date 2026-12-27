"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { IconBrandGithub, IconBrandWhatsapp, IconMail } from "@tabler/icons-react";

const channels = [
    { icon: IconMail, label: "hermannrichy15@gmail.com", href: "mailto:hermannrichy15@gmail.com" },
    { icon: IconBrandWhatsapp, label: "+229 01 53 10 95 25", href: "https://wa.me/2290153109525" },
    { icon: IconBrandGithub, label: "HermannRichy", href: "https://github.com/HermannRichy" },
];

const PROJECT_TYPES = ["Site vitrine", "Application web", "SaaS", "E-commerce", "API / Backend", "IA & Automatisation", "Animation / Motion", "Formation", "Autre..."];
const EMPTY = { name: "", email: "", title: "", types: [] as string[], message: "" };

export default function Contact() {
    const id = useId();
    const [form, setForm] = useState(EMPTY);
    const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
    const [errorMsg, setErrorMsg] = useState("");
    // Anti-robot : champ piège invisible + heure de première saisie.
    const [website, setWebsite] = useState("");
    const startedAt = useRef(0);

    const set = (key: "name" | "email" | "title" | "message") => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: e.target.value }));
    const toggle = (type: string) => setForm((f) => ({ ...f, types: f.types.includes(type) ? f.types.filter((t) => t !== type) : [...f.types, type] }));

    async function submit(e: FormEvent) {
        e.preventDefault();
        setStatus("loading");
        setErrorMsg("");
        try {
            const res = await fetch("/api/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...form, website, startedAt: startedAt.current || Date.now() }),
            });
            if (!res.ok) {
                const data = (await res.json().catch(() => ({}))) as { error?: string };
                setErrorMsg(data.error ?? "");
                throw new Error();
            }
            setStatus("success");
            setForm(EMPTY);
            window.dispatchEvent(new Event("portfolio:sent"));
        } catch {
            setStatus("error");
        }
    }

    return (
        <section id="contact" data-stage="contact" data-stage-flow className="relative bg-brand text-white px-5 sm:px-8 lg:px-14 pt-24 pb-20 lg:py-28 lg:min-h-svh flex items-center">
            <div data-stage-view className="absolute inset-x-0 top-0 h-svh pointer-events-none" aria-hidden="true" />
            <div className="contact relative z-2 w-full max-w-330 mx-auto grid lg:grid-cols-2 gap-x-20">
                <div className="flex flex-col">
                    <h2 data-reveal-title className="title title--contact">Travaillons ensemble</h2>
                    <div className="h-[42svh] lg:h-[46svh]" aria-hidden="true" />
                </div>

                <form onSubmit={submit} onInput={() => { startedAt.current ||= Date.now(); }} className="form">
                    <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                        <label>
                            Site web (ne pas remplir)
                            <input type="text" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
                        </label>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-5">
                        <div>
                            <label htmlFor={`${id}n`}>Votre nom</label>
                            <input id={`${id}n`} type="text" autoComplete="name" value={form.name} onChange={set("name")} required />
                        </div>
                        <div>
                            <label htmlFor={`${id}e`}>Votre e-mail</label>
                            <input id={`${id}e`} type="email" autoComplete="email" value={form.email} onChange={set("email")} required />
                        </div>
                    </div>
                    <div>
                        <label htmlFor={`${id}t`}>Titre du projet</label>
                        <input id={`${id}t`} type="text" value={form.title} onChange={set("title")} required />
                    </div>
                    <fieldset className="border-0 p-0 m-0">
                        <legend>Type de projet</legend>
                        <div className="flex flex-wrap gap-2">
                            {PROJECT_TYPES.map((type) => (
                                <button key={type} type="button" onClick={() => toggle(type)} aria-pressed={form.types.includes(type)} className="chip">
                                    {type}
                                </button>
                            ))}
                        </div>
                    </fieldset>
                    <div>
                        <label htmlFor={`${id}m`}>Votre projet</label>
                        <textarea id={`${id}m`} rows={4} value={form.message} onChange={set("message")} required />
                    </div>
                    <button type="submit" disabled={status === "loading" || status === "success"} className="btn btn-lime justify-center w-full disabled:opacity-100 disabled:cursor-default">
                        {status === "loading" ? "Envoi en cours…" : status === "success" ? "Message envoyé" : status === "error" ? "Réessayer" : "Envoyer le message"}
                    </button>
                    <p role="status" className="m-0 text-[15px] font-medium empty:hidden">
                        {status === "success" && "Je vous réponds par e-mail."}
                        {status === "error" && (errorMsg || "L'envoi n'a pas abouti. Réessayez, ou écrivez-moi directement par e-mail.")}
                    </p>
                </form>

                <ul className="lg:col-span-2 list-none p-0 mt-12 lg:mt-16 mb-0 flex flex-wrap gap-x-9 gap-y-4">
                    {channels.map(({ icon: Icon, label, href }) => (
                        <li key={href}>
                            <a href={href} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="link inline-flex items-center gap-2.5">
                                <Icon size={21} aria-hidden="true" />
                                {label}
                            </a>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}
