"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Pencil, Trash2 } from "lucide-react";
import { deletePostAction, togglePublishAction } from "@/app/admin/actions";

interface AdminPostRowActionsProps {
  id: string;
  title: string;
  status: "draft" | "published";
}

export function AdminPostRowActions({
  id,
  title,
  status,
}: AdminPostRowActionsProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function handleToggle() {
    setBusy(true);
    const next = status === "published" ? "draft" : "published";
    const res = await togglePublishAction(id, next);
    setBusy(false);
    if (!res.ok) {
      alert(res.error || "상태 변경에 실패했습니다.");
      return;
    }
    router.refresh();
  }

  async function handleDelete() {
    const ok = window.confirm(`"${title}" 글을 정말 삭제하시겠습니까?`);
    if (!ok) return;
    setBusy(true);
    const res = await deletePostAction(id);
    setBusy(false);
    if (!res.ok) {
      alert(res.error || "삭제에 실패했습니다.");
      return;
    }
    router.refresh();
  }

  return (
    <div className="flex items-center justify-end gap-1.5">
      <button
        type="button"
        disabled={busy}
        onClick={handleToggle}
        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        title={status === "published" ? "비공개(임시저장)로 전환" : "발행하기"}
      >
        {status === "published" ? (
          <>
            <EyeOff className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">내리기</span>
          </>
        ) : (
          <>
            <Eye className="h-3.5 w-3.5 text-emerald-700" />
            <span className="hidden sm:inline text-emerald-700">발행</span>
          </>
        )}
      </button>

      <Link
        href={`/admin/posts/${id}/edit`}
        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
      >
        <Pencil className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">수정</span>
      </Link>

      <button
        type="button"
        disabled={busy}
        onClick={handleDelete}
        className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
      >
        <Trash2 className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">삭제</span>
      </button>
    </div>
  );
}
