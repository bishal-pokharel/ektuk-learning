"use server";

import { createHash } from "node:crypto";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import sharp from "sharp";
import { z } from "zod";
import { canManageSchool } from "@/auth/permissions";
import { requireUser } from "@/auth/user";
import { db } from "@/db";
import { schoolLogos } from "@/db/schema";

const MAX_BYTES = 1_000_000; // the browser already made it small, so more than 1 MB is strange
const NOT_A_PICTURE = "We can't read this file. Use a JPG, PNG or WebP picture.";

// Saves a new logo. Gives back an error text, or null when it worked.
export async function saveLogo(schoolId: string, formData: FormData): Promise<string | null> {
  if (!(await mayChange(schoolId))) return "You are not allowed to do this.";

  const file = formData.get("logo");
  if (!(file instanceof File) || file.size === 0) return "Choose a picture first.";
  if (file.size > MAX_BYTES) return "This picture is too big.";

  const image = await makeLogo(Buffer.from(await file.arrayBuffer()));
  if (!image) return NOT_A_PICTURE;

  // A short fingerprint of the picture. A different picture always gets a different version.
  const version = createHash("sha256").update(image).digest("hex").slice(0, 16);

  await db
    .insert(schoolLogos)
    .values({ schoolId, image, version })
    .onConflictDoUpdate({ target: schoolLogos.schoolId, set: { image, version } });
  revalidatePath("/dashboard", "layout");
  return null;
}

export async function removeLogo(schoolId: string): Promise<string | null> {
  if (!(await mayChange(schoolId))) return "You are not allowed to do this.";
  await db.delete(schoolLogos).where(eq(schoolLogos.schoolId, schoolId));
  revalidatePath("/dashboard", "layout");
  return null;
}

async function mayChange(schoolId: string) {
  const user = await requireUser();
  return z.uuid().safeParse(schoolId).success && canManageSchool(user, schoolId);
}

// We never save the file we were given. sharp opens it as a picture and draws a NEW one from
// its pixels. Anything hidden in the file (a script, or the place where a photo was taken) is gone.
async function makeLogo(file: Buffer) {
  try {
    // limitInputPixels stops a tiny file that opens into a giant picture and fills the memory.
    const picture = sharp(file, { limitInputPixels: 4000 * 4000 });

    // sharp looks inside the file. The name and the type that the browser sends can be lies.
    const { format } = await picture.metadata();
    if (!["jpeg", "png", "webp"].includes(format ?? "")) return null;

    return await picture
      .rotate() // phone photos can lie on their side; this puts them straight
      .resize(256, 256, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 85 })
      .toBuffer();
  } catch {
    return null; // not a picture, or a broken one
  }
}