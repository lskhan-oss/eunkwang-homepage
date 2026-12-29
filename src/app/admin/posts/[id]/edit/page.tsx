import { notFound, redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getAdminPostById } from "@/lib/supabase/posts";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { SetupNotice } from "@/components/admin/SetupNotice";
import { PostEditor } from "@/components/admin/PostEditor";

export const dynamic = "force-dynamic";

interface EditPostPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditPostPage({ params }: EditPostPageProps) {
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

  const { id } = await params;
  const post = await getAdminPostById(id);

  if (!post) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <AdminHeader userEmail={session.user.email} />
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <PostEditor mode="edit" initialPost={post} />
      </div>
    </div>
  );
}
