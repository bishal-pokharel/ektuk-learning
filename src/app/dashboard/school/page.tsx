import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireUser } from "@/auth/user";
import { SchoolForm } from "@/components/dashboard/school-form";
import { SchoolReady } from "@/components/dashboard/school-ready";
import { getSchoolInformation } from "@/db/school-queries";
import { LogoPicker } from "@/components/dashboard/logo-picker";

export const metadata: Metadata = { title: "School | EkTuk", robots: { index: false } };

// The lead teacher's own school. The school comes from the login, never from the address.
export default async function MySchoolPage() {
  const user = await requireUser();
  if (!user.schoolId) notFound(); // the EkTuk admin uses the Schools page
  const school = await getSchoolInformation(user.schoolId); // a normal teacher gets "not found"

  return (
    <div className="max-w-3xl">
      <h1 className="font-heading text-4xl font-bold wrap-anywhere">{school.name}</h1>
      <p className="mt-1 text-lg text-slate-600">
        Fill in what you know, and finish the rest later. To change the school&apos;s name, ask EkTuk.
      </p>
      <SchoolReady school={school} />
      <div className="mt-10 space-y-10">
        <LogoPicker schoolId={school.id} logo={school.logo} />
        <SchoolForm school={school} isAdmin={false} />
      </div>
    </div>
  );
}