import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/auth/user";
import { SchoolForm } from "@/components/dashboard/school-form";
import { SchoolReady } from "@/components/dashboard/school-ready";
import { getSchoolInformation } from "@/db/school-queries";
import { LogoPicker } from "@/components/dashboard/logo-picker";

export const metadata: Metadata = { title: "School information | EkTuk", robots: { index: false } };

type Props = { params: Promise<{ id: string }> };

export default async function SchoolInformationPage({ params }: Props) {
  await requireAdmin();
  const { id } = await params;
  const school = await getSchoolInformation(id);

  return (
    <div className="max-w-3xl">
      <Link href={`/dashboard/schools/${school.id}`} className="text-brand underline">
        {school.name}
      </Link>
      <h1 className="mt-1 font-heading text-4xl font-bold">School information</h1>
      <SchoolReady school={school} />
      <div className="mt-10 space-y-10">
        <LogoPicker schoolId={school.id} logo={school.logo} />
        <SchoolForm school={school} isAdmin />
      </div>
    </div>
  );
}