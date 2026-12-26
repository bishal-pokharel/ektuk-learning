import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ExerciseView } from "@/components/exercises/exercise-view";
import { getLessonExercise } from "@/db/lesson-queries";
import { getSchoolPage } from "@/schools/access";

type Props = { params: Promise<{ school: string; id: string; exerciseId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { school, id, exerciseId } = await params;
  const exercise = await getLessonExercise(school, id, exerciseId);
  return { title: exercise ? `${exercise.title} | EkTuk` : "EkTuk", robots: { index: false } };
}

export default async function LessonExercisePage({ params }: Props) {
  const { school: slug, id, exerciseId } = await params;
  const school = await getSchoolPage(slug);
  if (!school) notFound();
  if (!school.isOpen) redirect(`/${school.slug}`);

  const exercise = await getLessonExercise(slug, id, exerciseId);
  if (!exercise || exercise.questions.length === 0) notFound();

  return <ExerciseView exercise={exercise} backTo={`/${school.slug}/lessons/${id}`} />;
}