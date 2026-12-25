import "server-only";
import { desc, eq, isNull } from "drizzle-orm";
import { requireUser } from "@/auth/user";
import { db } from "./index";
import { chapters } from "./schema";

// The chapters this person works with. The EkTuk admin gets EkTuk Stories, a teacher gets
// only the lessons of their own school.
// The function asks "who are you?" by itself. No page can forget the check, and no page can
// ask for another school, because there is nowhere to write a school id.
export async function getMyChapters() {
  const user = await requireUser();

  return db
    .select({
      id: chapters.id,
      title: chapters.title,
      theme: chapters.theme,
      grade: chapters.grade,
      subject: chapters.subject,
      status: chapters.status,
    })
    .from(chapters)
    .where(user.schoolId ? eq(chapters.schoolId, user.schoolId) : isNull(chapters.schoolId))
    .orderBy(desc(chapters.createdAt));
}