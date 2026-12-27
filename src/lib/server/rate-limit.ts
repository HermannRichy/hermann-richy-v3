/**
 * Limiteur de débit en mémoire, sans base de données. Chaque instance serverless a son propre compteur :
 * il freine les envois répétés, le champ piège et le délai minimal du formulaire arrêtent le reste.
 */
const hits = new Map<string, { count: number; resetAt: number }>();

/** Renvoie 0 si la requête passe, sinon le nombre de secondes à attendre. */
export function rateLimit(key: string, limit: number, windowSec: number): number {
    const now = Date.now();
    if (hits.size > 5000) for (const [k, v] of hits) if (v.resetAt < now) hits.delete(k);
    const entry = hits.get(key);
    if (!entry || entry.resetAt < now) {
        hits.set(key, { count: 1, resetAt: now + windowSec * 1000 });
        return 0;
    }
    entry.count++;
    return entry.count > limit ? Math.max(1, Math.ceil((entry.resetAt - now) / 1000)) : 0;
}

export function retryMessage(retryAfter: number) {
    return retryAfter < 90 ? `Trop de tentatives. Réessayez dans ${retryAfter} s.` : `Trop de tentatives. Réessayez dans ${Math.ceil(retryAfter / 60)} min.`;
}
