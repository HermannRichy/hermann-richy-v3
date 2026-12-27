import { NextResponse } from "next/server";
import { z } from "zod";

import { contactMail, sendEmail } from "@/lib/server/email";
import { rateLimit, retryMessage } from "@/lib/server/rate-limit";
import { getClientIp, isSameOrigin } from "@/lib/server/request";

const schema = z.object({
    name: z.string().trim().min(2, "Nom trop court.").max(80, "Nom trop long."),
    email: z.string().trim().toLowerCase().max(254).pipe(z.email("Adresse e-mail invalide.")),
    title: z.string().trim().min(2, "Titre du projet trop court.").max(140, "Titre trop long."),
    types: z.array(z.string().trim().max(40)).max(10).default([]),
    message: z.string().trim().min(10, "Message trop court.").max(5000, "Message trop long (5 000 caractères maximum)."),
    website: z.string().max(200).optional(),
    startedAt: z.number().int().nonnegative().optional(),
});

const MIN_FILL_MS = 3000;

/** Formulaire de contact : validation, anti-robot, limitation de débit, puis e-mail. */
export async function POST(request: Request) {
    if (!isSameOrigin(request)) return NextResponse.json({ error: "Origine non autorisée." }, { status: 403 });

    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
    }
    const parsed = schema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Champs invalides." }, { status: 400 });
    const d = parsed.data;

    // Robot : champ piège rempli ou envoi trop rapide → réponse « succès » sans rien faire.
    if (d.website || (d.startedAt && Date.now() - d.startedAt < MIN_FILL_MS)) return NextResponse.json({ success: true });

    const ip = getClientIp(request);
    const wait = rateLimit(`burst:${ip}`, 1, 30) || rateLimit(`hour:${ip}`, 5, 60 * 60);
    if (wait) return NextResponse.json({ error: retryMessage(wait) }, { status: 429 });

    const sent = await sendEmail({ to: process.env.CONTACT_TO || "hermannrichy15@gmail.com", replyTo: d.email, ...contactMail(d) });
    // Rien n'est stocké : sans e-mail envoyé, le visiteur doit le savoir.
    if (!sent) return NextResponse.json({ error: "L'envoi n'a pas abouti. Écrivez-moi directement par e-mail ou sur WhatsApp." }, { status: 502 });
    return NextResponse.json({ success: true });
}
