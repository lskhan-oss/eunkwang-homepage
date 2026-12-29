import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { SetupNotice } from "@/components/admin/SetupNotice";
import { PostEditor } from "@/components/admin/PostEditor";

export const dynamic = "force-dynamic";

export default async function NewPostPage() {
  const session = await getAdminSession();

  if (!session.configured) {
    return (
      <div className="min-h-screen bg-slate-100">
        <AdminHeader />
        <div className="px-4 py-12">
          <SetupNotice />
        </div>
      </div>
    );
  }

  if (!session.user) {
    redirect("/admin/login");
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <AdminHeader userEmail={session.user.email} />
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <PostEditor mode="create" />
      </div>
    </div>
  );
}
