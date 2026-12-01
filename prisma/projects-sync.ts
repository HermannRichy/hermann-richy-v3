/**
 * Aligne les projets en base sur src/data/projects.ts :
 * - crée les projets absents, met à jour les autres (texte, tags, image, lien, ordre, mise en avant) ;
 * - dépublie les projets en base qui ne figurent plus dans la liste (ex. maxi-views), sans les supprimer.
 *   pnpm projects:sync
 */
import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "../src/generated/prisma/client";
import { projects } from "../src/data/projects";
import { fromStatic } from "../src/lib/content/project-shared";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DIRECT_URL ?? process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL! }) });

async function main() {
  const slugs = projects.map((p) => p.id);
  for (const [i, p] of projects.entries()) {
    const data = fromStatic(p, i);
    await db.project.upsert({ where: { slug: data.slug }, create: data, update: { ...data, published: true } });
  }
  const hidden = await db.project.updateMany({ where: { slug: { notIn: slugs }, published: true }, data: { published: false } });
  console.log(`Projets synchronisés : ${projects.length}, dépubliés : ${hidden.count}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
