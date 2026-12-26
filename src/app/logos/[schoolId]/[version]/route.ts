import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { schoolLogos } from "@/db/schema";

type Context = { params: Promise<{ schoolId: string; version: string }> };

// A route.ts file answers with data, not with a page. This one gives a picture.
// Logos are public: they are in the header, before the school code.
export async function GET(_request: Request, { params }: Context) {
  const { schoolId, version } = await params;
  if (!z.uuid().safeParse(schoolId).success) return new Response("Not found", { status: 404 });

  const [logo] = await db
    .select({ image: schoolLogos.image })
    .from(schoolLogos)
    .where(and(eq(schoolLogos.schoolId, schoolId), eq(schoolLogos.version, version)));
  if (!logo) return new Response("Not found", { status: 404 });

  return new Response(new Uint8Array(logo.image), {
    headers: {
      "Content-Type": "image/webp",
      // Keep it for one year. max-age is for the browser, s-maxage is for Vercel's own copies,
      // so the database is asked only once for each logo.
      "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
    },
  });
}