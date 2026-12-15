import { connection } from "next/server";
import { Suspense } from "react";
import { pageMetadata } from "@/lib/i18n/server";
import { listProfileDTOs } from "@/lib/profile";
import { ProfilesClient } from "./profiles-client";

export async function generateMetadata() {
  return pageMetadata("profiles");
}

export default function ProfilesPage(props: PageProps<"/profiles">) {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 p-4 sm:p-6">
      <Suspense fallback={null}>
        <Profiles searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}

async function Profiles({ searchParams }: { searchParams: PageProps<"/profiles">["searchParams"] }) {
  await connection();
  const [profiles, params] = await Promise.all([listProfileDTOs(), searchParams]);
  const raw = typeof params.next === "string" ? params.next : "/";
  const next = raw.startsWith("/") && !raw.startsWith("//") && !raw.startsWith("/profiles") ? raw : "/";
  const edit = typeof params.edit === "string" ? Number(params.edit) : null;
  return (
    <ProfilesClient
      profiles={profiles}
      next={next}
      startNew={params.new === "1" || profiles.length === 0}
      editId={edit}
    />
  );
}
