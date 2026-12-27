/** IP du client derrière le proxy de l'hébergeur (Vercel). */
export function getClientIp(request: Request) {
    return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "inconnue";
}

/** Le formulaire n'est accepté que depuis le site lui-même, quel que soit son domaine. */
export function isSameOrigin(request: Request) {
    const origin = request.headers.get("origin");
    if (!origin) return request.headers.get("sec-fetch-site") === "same-origin";
    const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
    try {
        return new URL(origin).host === host;
    } catch {
        return false;
    }
}
