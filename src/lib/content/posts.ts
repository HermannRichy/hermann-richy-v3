import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { cache } from "react";

import { readingMinutes } from "./text";

/** Articles du blog : un fichier .json (métadonnées) et un .md (contenu) par article dans content/posts. */
const DIR = join(process.cwd(), "content", "posts");

type Meta = { title: string; excerpt: string; tags: string[]; publishedAt: string; updatedAt?: string; coverUrl?: string; seoTitle?: string; seoDescription?: string; draft?: boolean };

export type PostSummary = {
    slug: string;
    title: string;
    excerpt: string;
    tags: string[];
    coverUrl: string | null;
    publishedAt: Date;
    readingMinutes: number;
};

export type PostFull = PostSummary & { content: string; seoTitle: string | null; seoDescription: string | null; updatedAt: Date };

/** Tous les articles, du plus récent au plus ancien. Un brouillon ("draft": true) n'est pas affiché. */
const readPosts = cache(async (): Promise<PostFull[]> => {
    const slugs = (await readdir(DIR)).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5));
    const posts = await Promise.all(
        slugs.map(async (slug) => {
            const [json, content] = await Promise.all([readFile(join(DIR, `${slug}.json`), "utf8"), readFile(join(DIR, `${slug}.md`), "utf8")]);
            const meta = JSON.parse(json) as Meta;
            if (meta.draft) return null;
            const publishedAt = new Date(meta.publishedAt);
            return {
                slug,
                title: meta.title,
                excerpt: meta.excerpt,
                tags: meta.tags,
                coverUrl: meta.coverUrl ?? null,
                publishedAt,
                updatedAt: meta.updatedAt ? new Date(meta.updatedAt) : publishedAt,
                readingMinutes: readingMinutes(content),
                content,
                seoTitle: meta.seoTitle ?? null,
                seoDescription: meta.seoDescription ?? null,
            };
        }),
    );
    return posts.filter((p) => p !== null).sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime());
});

export async function getPublishedPosts(tag?: string): Promise<PostSummary[]> {
    const posts = await readPosts();
    return tag ? posts.filter((p) => p.tags.includes(tag)) : posts;
}

export async function getPost(slug: string): Promise<PostFull | null> {
    return (await readPosts()).find((p) => p.slug === slug) ?? null;
}

/** Article précédent et suivant (ordre chronologique). */
export async function getNeighbours(slug: string) {
    const posts = await readPosts();
    const i = posts.findIndex((p) => p.slug === slug);
    return { prev: posts[i + 1] ?? null, next: posts[i - 1] ?? null };
}

export async function getAllTags(): Promise<{ tag: string; count: number }[]> {
    const map = new Map<string, number>();
    for (const p of await readPosts()) for (const t of p.tags) map.set(t, (map.get(t) ?? 0) + 1);
    return [...map.entries()].map(([tag, count]) => ({ tag, count })).sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag, "fr"));
}

export { fmtLongDate, fmtPostDate, tagSlug } from "./text";
