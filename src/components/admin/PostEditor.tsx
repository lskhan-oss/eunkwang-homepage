"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Bold,
  Check,
  ExternalLink,
  Eye,
  FolderOpen,
  Heading2,
  ImagePlus,
  List,
  Loader2,
  Quote,
  RefreshCw,
  Save,
  Send,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { POST_CATEGORIES, type PostCategory } from "@/lib/categories";
import { PROMO_BANNERS, type PromoBannerMode } from "@/lib/promo-banners";
import { createClient } from "@/lib/supabase/client";
import { parseTags, slugify } from "@/lib/utils";
import { createPostAction, updatePostAction } from "@/app/admin/actions";
import { MarkdownRenderer } from "@/components/blog/MarkdownRenderer";
import type { Post, PostStatus } from "@/lib/types";

async function compressPhotoForUpload(file: File): Promise<File> {
  if (
    !file.type.startsWith("image/") ||
    file.type === "image/gif" ||
    file.size <= 900 * 1024
  ) {
    return file;
  }

  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const maxSide = 1600;
        let targetW = img.naturalWidth || img.width;
        let targetH = img.naturalHeight || img.height;
        if (targetW > maxSide || targetH > maxSide) {
          if (targetW >= targetH) {
            targetH = Math.round((targetH * maxSide) / targetW);
            targetW = maxSide;
          } else {
            targetW = Math.round((targetW * maxSide) / targetH);
            targetH = maxSide;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          resolve(file);
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        canvas.toBlob(
          (blob) => {
            URL.revokeObjectURL(objectUrl);
            if (!blob || blob.size >= file.size) {
              resolve(file);
              return;
            }
            const baseName = file.name.replace(/\.[^.]+$/, "") || "photo";
            resolve(
              new File([blob], `${baseName}.jpg`, {
                type: "image/jpeg",
                lastModified: Date.now(),
              })
            );
          },
          "image/jpeg",
          0.84
        );
      } catch {
        URL.revokeObjectURL(objectUrl);
        resolve(file);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };
    img.src = objectUrl;
  });
}

interface PostEditorProps {
  mode: "create" | "edit";
  initialPost?: Post;
}

export function PostEditor({ mode, initialPost }: PostEditorProps) {
  const router = useRouter();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [title, setTitle] = useState(initialPost?.title || "");
  const [slug, setSlug] = useState(initialPost?.slug || "");
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [category, setCategory] = useState<PostCategory>(
    initialPost?.category || POST_CATEGORIES[0]
  );
  const [region, setRegion] = useState(initialPost?.region || "화성·수도권");
  const [tagsRaw, setTagsRaw] = useState((initialPost?.tags || []).join(", "));
  const [excerpt, setExcerpt] = useState(initialPost?.excerpt || "");
  const [content, setContent] = useState(initialPost?.content || "");
  const [thumbnailUrl, setThumbnailUrl] = useState(
    initialPost?.thumbnail_url || ""
  );
  const [thumbnailAlt, setThumbnailAlt] = useState(
    initialPost?.thumbnail_alt || ""
  );
  const [videoUrl, setVideoUrl] = useState(initialPost?.video_url || "");
  const [activeTab, setActiveTab] = useState<"write" | "preview">("write");
  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [uploadingBody, setUploadingBody] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [aiDailyWorkLog, setAiDailyWorkLog] = useState("");
  const [aiKeyword, setAiKeyword] = useState("");
  const [aiCategory, setAiCategory] = useState<PostCategory | "자동 선택">(
    "자동 선택"
  );
  const [aiTargetLength, setAiTargetLength] = useState<number>(2000);
  const [aiSubheadingCount, setAiSubheadingCount] = useState<number>(4);
  const [aiUseWebSearch, setAiUseWebSearch] = useState<boolean>(true);
  const [aiRegion, setAiRegion] = useState("");
  const [aiExtraNotes, setAiExtraNotes] = useState("");
  const [aiAfterAction, setAiAfterAction] = useState<
    "preview" | "draft" | "published"
  >("preview");
  const [aiBannerMode, setAiBannerMode] = useState<PromoBannerMode>("rotate");
  const [showBannerGallery, setShowBannerGallery] = useState(false);
  const [photoSource, setPhotoSource] = useState<"inbox" | "direct">("direct");
  const photoSourceTouchedRef = useRef(false);
  const [isDraggingDirect, setIsDraggingDirect] = useState(false);
  const [isCloudInbox, setIsCloudInbox] = useState(false);
  const [inboxDir, setInboxDir] = useState("c:\\homepage\\이미지\\블로그자동업로드");
  const [inboxFiles, setInboxFiles] = useState<
    Array<{
      filename: string;
      sizeBytes: number;
      modifiedAt: string;
      previewUrl: string;
    }>
  >([]);
  const [selectedInboxFiles, setSelectedInboxFiles] = useState<string[]>([]);
  const [loadingInbox, setLoadingInbox] = useState(false);
  const [directFiles, setDirectFiles] = useState<
    Array<{ file: File; previewUrl: string }>
  >([]);
  const [autoEnhanceImages, setAutoEnhanceImages] = useState(true);
  const [addWatermark, setAddWatermark] = useState(true);
  const [watermarkStyle, setWatermarkStyle] = useState<"banner" | "badge">(
    "banner"
  );
  const [brandName, setBrandName] = useState("은광수지");
  const [brandPhone, setBrandPhone] = useState("010-8074-4842");
  const [brandTagline, setBrandTagline] = useState(
    "공장철거 · 폐기물처리 · 고철·비철 매입"
  );
  const [moveInboxToDone, setMoveInboxToDone] = useState(true);
  const [editedPreviewImages, setEditedPreviewImages] = useState<
    Array<{ url: string; originalName: string; role: string }>
  >([]);
  const [generatingAi, setGeneratingAi] = useState(false);
  const [generatingPhase, setGeneratingPhase] = useState("");
  const [publishedSlug, setPublishedSlug] = useState<string | null>(null);
  const [aiStats, setAiStats] = useState<{
    totalChars: number;
    targetLength: number;
    sections: Array<{ heading: string; chars: number }>;
    webSearchCount: number;
    webSearchSource: string;
    embeddedImageCount: number;
    bannerLabel?: string | null;
  } | null>(null);
  const [message, setMessage] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);

  const AI_EXAMPLE_KEYWORDS = [
    "화성 향남 공장기계철거",
    "동탄 구리 폐전선 매입",
    "평택 공장폐기물 처리",
    "창고 중량랙 시설물 철거",
  ];

  const loadInboxFiles = useCallback(async () => {
    setLoadingInbox(true);
    try {
      const res = await fetch("/api/admin/image-inbox", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as {
        ok?: boolean;
        isCloud?: boolean;
        inboxDir?: string;
        files?: Array<{
          filename: string;
          sizeBytes: number;
          modifiedAt: string;
          previewUrl: string;
        }>;
      };
      if (data.ok) {
        setIsCloudInbox(Boolean(data.isCloud));
        if (data.inboxDir) setInboxDir(data.inboxDir);
        const list = data.files || [];
        setInboxFiles(list);
        setSelectedInboxFiles((prev) => {
          const validPrev = prev.filter((name) =>
            list.some((f) => f.filename === name)
          );
          if (validPrev.length > 0) return validPrev;
          return list.slice(0, 3).map((f) => f.filename);
        });
        if (!photoSourceTouchedRef.current) {
          setPhotoSource(list.length > 0 ? "inbox" : "direct");
        }
      }
    } catch {
      // ignore inbox load error on non-local environments
    } finally {
      setLoadingInbox(false);
    }
  }, []);

  useEffect(() => {
    void loadInboxFiles();
  }, [loadInboxFiles]);

  function toggleInboxFile(filename: string) {
    setSelectedInboxFiles((prev) => {
      if (prev.includes(filename)) {
        return prev.filter((name) => name !== filename);
      }
      if (prev.length >= 5) {
        setMessage({
          type: "error",
          text: "자동 편집 사진은 한 번에 최대 5장(권장 2~3장)까지 선택할 수 있습니다.",
        });
        return prev;
      }
      return [...prev, filename];
    });
  }

  function appendDirectFiles(fileList: FileList | File[]) {
    const picked = Array.from(fileList).filter((f) =>
      f.type.startsWith("image/")
    );
    if (picked.length === 0) {
      setMessage({
        type: "error",
        text: "이미지 파일(JPG, PNG, WebP, GIF)만 선택할 수 있습니다.",
      });
      return;
    }
    setDirectFiles((prev) => {
      const remainingSlots = Math.max(0, 5 - prev.length);
      if (remainingSlots === 0) {
        setMessage({
          type: "error",
          text: "사진은 한 번에 최대 5장(권장 2~3장)까지 추가할 수 있습니다.",
        });
        return prev;
      }
      const nextAdded = picked.slice(0, remainingSlots).map((file) => ({
        file,
        previewUrl: URL.createObjectURL(file),
      }));
      if (picked.length > remainingSlots) {
        setMessage({
          type: "success",
          text: `최대 5장까지만 가능해 앞의 ${remainingSlots}장만 추가되었습니다.`,
        });
      }
      return [...prev, ...nextAdded];
    });
  }

  function handleDirectFilesChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files) {
      appendDirectFiles(e.target.files);
    }
    e.target.value = "";
  }

  function handleDirectDrop(e: React.DragEvent<HTMLLabelElement>) {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingDirect(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      appendDirectFiles(e.dataTransfer.files);
    }
  }

  function moveDirectFileToFirst(index: number) {
    setDirectFiles((prev) => {
      if (index <= 0 || index >= prev.length) return prev;
      const next = [...prev];
      const [picked] = next.splice(index, 1);
      next.unshift(picked);
      return next;
    });
  }

  function clearDirectFiles() {
    setDirectFiles((prev) => {
      prev.forEach((item) => URL.revokeObjectURL(item.previewUrl));
      return [];
    });
  }

  function removeDirectFile(index: number) {
    setDirectFiles((prev) => {
      const target = prev[index];
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((_, idx) => idx !== index);
    });
  }

  function handleTitleChange(val: string) {
    setTitle(val);
    if (!slugTouched) {
      setSlug(slugify(val));
    }
  }

  function insertMarkdown(prefix: string, suffix = "") {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = content.slice(start, end);
    const next =
      content.slice(0, start) + prefix + selected + suffix + content.slice(end);
    setContent(next);
    setTimeout(() => {
      el.focus();
      const cursor = start + prefix.length + selected.length + suffix.length;
      el.setSelectionRange(cursor, cursor);
    }, 0);
  }

  async function uploadImageToSupabase(file: File): Promise<string | null> {
    if (!file.type.startsWith("image/")) {
      setMessage({ type: "error", text: "이미지 파일(JPG, PNG, WebP, GIF)만 업로드 가능합니다." });
      return null;
    }
    if (file.size > 10 * 1024 * 1024) {
      setMessage({ type: "error", text: "이미지 크기는 10MB 이하만 업로드 가능합니다." });
      return null;
    }

    const supabase = createClient();
    if (!supabase) {
      setMessage({ type: "error", text: "Supabase 연결 설정을 확인해 주세요." });
      return null;
    }

    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const filePath = `${new Date().getFullYear()}/${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 8)}.${ext}`;

    const { error } = await supabase.storage
      .from("blog-images")
      .upload(filePath, file, { cacheControl: "3600", upsert: false });

    if (error) {
      setMessage({ type: "error", text: `이미지 업로드 실패: ${error.message}` });
      return null;
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from("blog-images").getPublicUrl(filePath);
    return publicUrl;
  }

  async function handleThumbnailUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingThumb(true);
    setMessage(null);
    const url = await uploadImageToSupabase(file);
    if (url) {
      setThumbnailUrl(url);
      if (!thumbnailAlt) setThumbnailAlt(title || "은광수지 현장 사진");
      setMessage({ type: "success", text: "대표 이미지가 업로드되었습니다." });
    }
    setUploadingThumb(false);
    e.target.value = "";
  }

  async function handleBodyImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingBody(true);
    setMessage(null);
    const url = await uploadImageToSupabase(file);
    if (url) {
      insertMarkdown(`\n![${title || "현장 사진"}](${url})\n`);
      setMessage({ type: "success", text: "본문에 이미지가 삽입되었습니다." });
    }
    setUploadingBody(false);
    e.target.value = "";
  }

  async function handleSubmit(status: PostStatus) {
    setSubmitting(true);
    setMessage(null);

    const payload = {
      title,
      slug: slug || slugify(title),
      category,
      region,
      tags: parseTags(tagsRaw),
      excerpt,
      content,
      thumbnail_url: thumbnailUrl || null,
      thumbnail_alt: thumbnailAlt || title,
      video_url: videoUrl || null,
      status,
    };

    const result =
      mode === "create"
        ? await createPostAction(payload)
        : await updatePostAction(initialPost!.id, payload);

    setSubmitting(false);

    if (!result.ok) {
      setMessage({ type: "error", text: result.error || "저장 중 오류가 발생했습니다." });
      return;
    }

    router.push("/admin");
    router.refresh();
  }

  async function handleGenerateAiPost() {
    if (aiDailyWorkLog.trim().length < 5 && aiKeyword.trim().length < 2) {
      setMessage({
        type: "error",
        text: "'오늘 했던 일'을 간단히 적거나 핵심 키워드를 2자 이상 입력해 주세요.",
      });
      return;
    }

    setGeneratingAi(true);
    setGeneratingPhase("준비 중...");
    setMessage(null);
    setPublishedSlug(null);
    setAiStats(null);

    try {
      // 1단계: 선택한 현장 사진(폴더 또는 직접 업로드 2~3장) 자동 편집 및 업로드
      let processedImages: Array<{
        url: string;
        previewBase64?: string;
        mimeType?: string;
        originalName?: string;
      }> = [];

      const hasInboxToProcess =
        photoSource === "inbox" && selectedInboxFiles.length > 0;
      const hasDirectToProcess =
        photoSource === "direct" && directFiles.length > 0;

      if (hasInboxToProcess || hasDirectToProcess) {
        if (hasDirectToProcess) {
          const collectedImages: Array<{
            url: string;
            previewBase64?: string;
            mimeType?: string;
            originalName?: string;
            role?: string;
          }> = [];

          for (let i = 0; i < directFiles.length; i++) {
            setGeneratingPhase(
              `현장 사진 ${i + 1}/${directFiles.length}장 압축·자동 편집·업로드 중...`
            );
            const compressed = await compressPhotoForUpload(directFiles[i].file);
            const fd = new FormData();
            fd.append("autoEnhance", String(autoEnhanceImages));
            fd.append("addWatermark", String(addWatermark));
            fd.append("watermarkStyle", watermarkStyle);
            fd.append("brandName", brandName);
            fd.append("brandPhone", brandPhone);
            fd.append("brandTagline", brandTagline);
            fd.append("startIndex", String(i));
            fd.append("files", compressed);

            const imgRes = await fetch("/api/admin/process-images", {
              method: "POST",
              body: fd,
            });
            const imgRaw = await imgRes.text();
            let imgData: {
              ok?: boolean;
              error?: string;
              images?: Array<{
                url: string;
                previewBase64?: string;
                mimeType?: string;
                originalName?: string;
                role?: string;
              }>;
            } = {};
            try {
              imgData = JSON.parse(imgRaw);
            } catch {
              imgData = {
                ok: false,
                error:
                  imgRes.status === 413
                    ? "사진 용량이 너무 큽니다. 해상도를 줄이거나 다른 사진으로 시도해 주세요."
                    : `이미지 편집 응답 오류 (HTTP ${imgRes.status})`,
              };
            }

            if (!imgRes.ok || !imgData.ok || !imgData.images?.[0]) {
              setMessage({
                type: "error",
                text:
                  imgData.error ||
                  `${i + 1}번 사진 편집 중 오류가 발생했습니다.`,
              });
              return;
            }
            collectedImages.push(imgData.images[0]);
          }

          processedImages = collectedImages;
          setEditedPreviewImages(
            collectedImages.map((im, i) => ({
              url: im.url,
              originalName: im.originalName || `편집 사진 ${i + 1}`,
              role: i === 0 ? "1번 대표" : `${i + 1}번 본문`,
            }))
          );
          for (const item of directFiles) {
            URL.revokeObjectURL(item.previewUrl);
          }
          setDirectFiles([]);
        } else {
          setGeneratingPhase(
            `현장 사진 ${selectedInboxFiles.length}장 자동 편집·워터마크 적용 중...`
          );

          const imgRes = await fetch("/api/admin/process-images", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              source: "inbox",
              filenames: selectedInboxFiles,
              autoEnhance: autoEnhanceImages,
              addWatermark,
              watermarkStyle,
              brandName,
              brandPhone,
              brandTagline,
              moveToDone: moveInboxToDone,
            }),
          });

          const imgRaw = await imgRes.text();
          let imgData: {
            ok?: boolean;
            error?: string;
            images?: Array<{
              url: string;
              previewBase64?: string;
              mimeType?: string;
              originalName?: string;
              role?: string;
            }>;
          } = {};
          try {
            imgData = JSON.parse(imgRaw);
          } catch {
            imgData = {
              ok: false,
              error: `이미지 편집 응답 오류 (HTTP ${imgRes.status})`,
            };
          }

          if (!imgRes.ok || !imgData.ok || !imgData.images) {
            setMessage({
              type: "error",
              text: imgData.error || "이미지 자동 편집 중 오류가 발생했습니다.",
            });
            return;
          }

          processedImages = imgData.images;
          setEditedPreviewImages(
            imgData.images.map((im, i) => ({
              url: im.url,
              originalName: im.originalName || `편집 사진 ${i + 1}`,
              role: i === 0 ? "1번 대표" : `${i + 1}번 본문`,
            }))
          );
          if (moveInboxToDone) {
            void loadInboxFiles();
          }
        }
      }

      // 2단계: 웹검색 + 오늘 했던 일 + 사진 분석 기반 AI 블로그 글 생성
      setGeneratingPhase("웹검색 분석 및 AI 블로그 글 작성 중...");

      const response = await fetch("/api/admin/generate-post", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          keyword: aiKeyword.trim() || undefined,
          dailyWorkLog: aiDailyWorkLog.trim() || undefined,
          category: aiCategory,
          region: aiRegion.trim() || undefined,
          extraNotes: aiExtraNotes.trim() || undefined,
          targetLength: aiTargetLength,
          subheadingCount: aiSubheadingCount,
          useWebSearch: aiUseWebSearch,
          images: processedImages.length > 0 ? processedImages : undefined,
          bannerMode: aiBannerMode,
        }),
      });

      const genRaw = await response.text();
      let data: {
        ok?: boolean;
        error?: string;
        model?: string;
        stats?: {
          totalChars: number;
          targetLength: number;
          sections: Array<{ heading: string; chars: number }>;
          webSearchCount: number;
          webSearchSource: string;
          embeddedImageCount: number;
          bannerLabel?: string | null;
        };
        post?: {
          title: string;
          slug: string;
          category: PostCategory;
          region: string;
          tags: string[];
          excerpt: string;
          content: string;
          thumbnail_url: string;
          thumbnail_alt: string;
        };
      } = {};
      try {
        data = JSON.parse(genRaw);
      } catch {
        data = {
          ok: false,
          error: `AI 글 생성 서버 응답 오류 (HTTP ${response.status})`,
        };
      }

      if (!response.ok || !data.ok || !data.post) {
        setMessage({
          type: "error",
          text: data.error || "AI 블로그 글 생성에 실패했습니다.",
        });
        return;
      }

      const generated = data.post;
      if (data.stats) {
        setAiStats(data.stats);
      }

      // 새로 편집된 사진이 있으면 1번 사진을 대표 썸네일로 우선 적용
      const nextThumbUrl =
        processedImages.length > 0
          ? generated.thumbnail_url
          : thumbnailUrl || generated.thumbnail_url || "";
      const nextThumbAlt =
        processedImages.length > 0
          ? generated.thumbnail_alt || generated.title
          : thumbnailUrl && thumbnailAlt
          ? thumbnailAlt
          : generated.thumbnail_alt || generated.title;

      setTitle(generated.title);
      setSlug(generated.slug);
      setSlugTouched(true);
      setCategory(generated.category);
      setRegion(generated.region);
      setTagsRaw(generated.tags.join(", "));
      setExcerpt(generated.excerpt);
      setContent(generated.content);
      setThumbnailUrl(nextThumbUrl);
      setThumbnailAlt(nextThumbAlt);
      setActiveTab("preview");

      if (mode === "create" && aiAfterAction !== "preview") {
        setGeneratingPhase(
          aiAfterAction === "published"
            ? "홈페이지 블로그에 자동 발행 중..."
            : "임시저장 중..."
        );

        const basePayload = {
          title: generated.title,
          slug: generated.slug,
          category: generated.category,
          region: generated.region,
          tags: generated.tags,
          excerpt: generated.excerpt,
          content: generated.content,
          thumbnail_url: nextThumbUrl || null,
          thumbnail_alt: nextThumbAlt,
          video_url: videoUrl || null,
          status: aiAfterAction,
        };

        let saveResult = await createPostAction(basePayload);
        if (
          !saveResult.ok &&
          saveResult.error?.includes("이미 사용 중인 URL 슬러그")
        ) {
          const uniqueSlug = `${generated.slug}-${Date.now().toString(36).slice(-4)}`;
          setSlug(uniqueSlug);
          saveResult = await createPostAction({
            ...basePayload,
            slug: uniqueSlug,
          });
        }

        if (!saveResult.ok) {
          setMessage({
            type: "error",
            text: `글은 생성되었으나 자동 저장에 실패했습니다: ${saveResult.error}`,
          });
          return;
        }

        const photoNotice =
          processedImages.length > 0
            ? ` (사진 ${processedImages.length}장 자동 편집·배치 포함)`
            : "";

        if (aiAfterAction === "published" && saveResult.slug) {
          setPublishedSlug(saveResult.slug);
          setMessage({
            type: "success",
            text: `AI가 블로그 글을 생성하고 홈페이지에 바로 발행했습니다!${photoNotice}`,
          });
        } else {
          setMessage({
            type: "success",
            text: `AI가 블로그 글을 생성하고 임시저장했습니다!${photoNotice}`,
          });
        }
        router.refresh();
      } else {
        const photoNotice =
          processedImages.length > 0
            ? ` 사진 ${processedImages.length}장도 자동 편집되어 대표 이미지와 본문에 배치되었습니다.`
            : "";
        setMessage({
          type: "success",
          text: `AI가 블로그 글을 생성했습니다!${photoNotice} 아래 미리보기에서 확인한 뒤 '바로 발행하기'를 눌러주세요.`,
        });
      }
    } catch (err) {
      setMessage({
        type: "error",
        text: `AI 글 생성 중 오류가 발생했습니다: ${
          err instanceof Error ? err.message : "잠시 후 다시 시도해 주세요."
        }`,
      });
    } finally {
      setGeneratingAi(false);
      setGeneratingPhase("");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/admin"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
            aria-label="목록으로"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
              {mode === "create" ? "새 블로그 포스팅 작성" : "포스팅 수정"}
            </h1>
            <p className="text-xs text-slate-500">
              발행 즉시 홈페이지 블로그와 사이트맵·RSS에 반영됩니다.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleSubmit("draft")}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-800 transition hover:bg-slate-50 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            임시저장
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleSubmit("published")}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            {mode === "create" ? "바로 발행하기" : "수정 내용 발행"}
          </button>
        </div>
      </div>

      {message && (
        <div
          className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium ${
            message.type === "error"
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}
        >
          <span>{message.text}</span>
          {publishedSlug && (
            <Link
              href={`/blog/${publishedSlug}`}
              target="_blank"
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-800"
            >
              발행된 글 바로 보기
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      )}

      {/* AI 키워드 블로그 자동 생성 카드 */}
      <div className="rounded-3xl border border-slate-800 bg-slate-900 p-5 text-white shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-3 py-1 text-xs font-bold text-amber-300">
              <Sparkles className="h-3.5 w-3.5" />
              Gemini AI 자동 글쓰기
            </div>
            <h2 className="mt-2 text-lg font-extrabold text-white">
              오늘 했던 일을 간단히 적고 사진 2~3장만 넣으면 블로그 글이 자동 완성됩니다
            </h2>
            <p className="mt-1 text-xs text-slate-300">
              네이버·구글 최적화 구조(본문 내 SEO 언급 금지) · 웹검색 근거 분석 · Contempo Light 가독성 · 소제목 핵심 요약 제목 · 소제목별 균등 글자수 분배 · 현장 사진 자동 편집(보정·워터마크·본문 배치)이 한 번에 적용됩니다.
            </p>
          </div>
        </div>

        {/* STEP 1: 오늘 했던 일 메모 */}
        <div className="mt-4">
          <label className="mb-1.5 block text-xs font-bold text-amber-300">
            1. 오늘 했던 일 · 현장 작업 내용 (간략하게 적어주세요)
          </label>
          <textarea
            rows={3}
            value={aiDailyWorkLog}
            onChange={(e) => setAiDailyWorkLog(e.target.value)}
            placeholder="예: 오늘 화성 향남 공장에서 노후 프레스 2대와 컨베이어 라인 해체 작업함. 내부 구리 동선과 전기모터 5개를 선별 회수해 철거 비용에서 상계 정산해 드렸고, 잔여 폐목재와 파렛트까지 깔끔하게 반출 완료."
            className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm leading-relaxed text-white placeholder:text-slate-400 focus:border-amber-400 focus:outline-none"
          />
        </div>

        {/* STEP 2: 현장 사진 2~3장 자동 편집 (폴더 불러오기 / 직접 업로드) */}
        <div className="mt-4 rounded-2xl border border-slate-700/90 bg-slate-800/55 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-amber-300">
              2. 현장 사진 자동 편집 & 본문 배치 (권장 2~3장)
            </span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  photoSourceTouchedRef.current = true;
                  setPhotoSource("direct");
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  photoSource === "direct"
                    ? "bg-amber-400 text-slate-950"
                    : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                <Upload className="h-3.5 w-3.5" />
                직접 사진 올리기 ({directFiles.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  photoSourceTouchedRef.current = true;
                  setPhotoSource("inbox");
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  photoSource === "inbox"
                    ? "bg-amber-400 text-slate-950"
                    : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                <FolderOpen className="h-3.5 w-3.5" />
                PC 폴더 ({inboxFiles.length})
              </button>
            </div>
          </div>

          {photoSource === "inbox" ? (
            <div className="mt-3 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-2 text-[11px] text-slate-300">
                <span>
                  자동 업로드 폴더:{" "}
                  <code className="rounded bg-slate-800 px-1.5 py-0.5 text-amber-300">
                    {inboxDir}
                  </code>
                  {selectedInboxFiles.length > 0 && (
                    <span className="ml-2 font-bold text-emerald-300">
                      ({selectedInboxFiles.length}장 선택됨)
                    </span>
                  )}
                </span>
                <div className="flex items-center gap-1.5">
                  {selectedInboxFiles.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedInboxFiles([])}
                      className="rounded-lg border border-slate-600 bg-slate-800 px-2.5 py-1 text-[11px] font-bold text-slate-300 hover:border-red-400 hover:text-red-300"
                    >
                      선택 해제
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={loadingInbox}
                    onClick={() => void loadInboxFiles()}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-600 bg-slate-800 px-2.5 py-1 text-[11px] font-bold text-white hover:border-amber-400 hover:text-amber-300 disabled:opacity-60"
                  >
                    <RefreshCw
                      className={`h-3 w-3 ${loadingInbox ? "animate-spin" : ""}`}
                    />
                    폴더 새로고침
                  </button>
                </div>
              </div>

              {inboxFiles.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-700 px-4 py-4 text-center text-xs text-slate-400">
                  현재 폴더에 대기 중인 사진이 없습니다. 위 폴더에 현장 사진 2~3장을 넣고{" "}
                  <strong className="text-slate-200">폴더 새로고침</strong>을 누르거나, 오른쪽{" "}
                  <strong className="text-slate-200">직접 사진 올리기</strong>를 이용하세요.
                </p>
              ) : (
                <div className="grid max-h-72 grid-cols-2 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-3 md:grid-cols-5">
                  {inboxFiles.map((item) => {
                    const orderIdx = selectedInboxFiles.indexOf(item.filename);
                    const isSelected = orderIdx !== -1;
                    return (
                      <button
                        key={item.filename}
                        type="button"
                        onClick={() => toggleInboxFile(item.filename)}
                        className={`group relative overflow-hidden rounded-xl border-2 text-left transition ${
                          isSelected
                            ? "border-amber-400 ring-2 ring-amber-400/30"
                            : "border-slate-700 opacity-75 hover:border-slate-500 hover:opacity-100"
                        }`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.previewUrl}
                          alt={item.filename}
                          className="aspect-[16/11] w-full object-cover"
                        />
                        <div className="absolute top-1.5 left-1.5">
                          {isSelected ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold text-slate-950 shadow">
                              <Check className="h-3 w-3" />
                              {orderIdx === 0
                                ? "1번 대표"
                                : `${orderIdx + 1}번 본문`}
                            </span>
                          ) : (
                            <span className="rounded-full bg-slate-900/75 px-2 py-0.5 text-[10px] font-semibold text-slate-300">
                              선택 안 함
                            </span>
                          )}
                        </div>
                        <div className="truncate bg-slate-900/90 px-2 py-1 text-[10px] text-slate-300">
                          {item.filename}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div className="mt-3 space-y-3">
              <label
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDraggingDirect(true);
                }}
                onDragLeave={() => setIsDraggingDirect(false)}
                onDrop={handleDirectDrop}
                className={`flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed px-4 py-6 text-center transition ${
                  isDraggingDirect
                    ? "border-amber-400 bg-amber-400/15 text-amber-200"
                    : "border-slate-500 bg-slate-900/60 text-slate-200 hover:border-amber-400 hover:text-amber-300"
                }`}
              >
                <ImagePlus className="h-6 w-6 text-amber-400" />
                <span className="text-xs font-extrabold sm:text-sm">
                  {isDraggingDirect
                    ? "여기에 사진을 놓으면 바로 추가됩니다!"
                    : "클릭하거나 현장 사진을 여기로 끌어다 놓으세요 (최대 5장)"}
                </span>
                <span className="text-[11px] font-medium text-slate-400">
                  Vercel · 휴대폰 · 외부 PC 어디서나 작동 · JPG/PNG/WebP/GIF · 자동 보정·워터마크·본문 배치 지원
                </span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleDirectFilesChange}
                  className="hidden"
                />
              </label>

              {directFiles.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-slate-300">
                    <span>
                      선택된 사진 <strong className="text-amber-300">{directFiles.length}장</strong>{" "}
                      (1번이 대표 썸네일, 나머지는 본문 자동 배치)
                    </span>
                    <button
                      type="button"
                      onClick={clearDirectFiles}
                      className="rounded-lg border border-slate-600 bg-slate-800 px-2.5 py-1 text-[11px] font-bold text-slate-300 hover:border-red-400 hover:text-red-300"
                    >
                      전체 비우기
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-5">
                    {directFiles.map((item, idx) => (
                      <div
                        key={`${item.file.name}-${idx}`}
                        className="group relative overflow-hidden rounded-xl border-2 border-amber-400 bg-slate-900"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.previewUrl}
                          alt={item.file.name}
                          className="aspect-[16/11] w-full object-cover"
                        />
                        <span className="absolute top-1.5 left-1.5 rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold text-slate-950 shadow">
                          {idx === 0 ? "1번 대표" : `${idx + 1}번 본문`}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeDirectFile(idx)}
                          aria-label="사진 제거"
                          className="absolute top-1.5 right-1.5 rounded-full bg-slate-950/80 p-1 text-white hover:bg-red-600"
                        >
                          <X className="h-3 w-3" />
                        </button>
                        {idx > 0 && (
                          <button
                            type="button"
                            onClick={() => moveDirectFileToFirst(idx)}
                            className="absolute right-1.5 bottom-7 rounded-md bg-slate-950/85 px-1.5 py-0.5 text-[10px] font-bold text-amber-300 hover:bg-amber-400 hover:text-slate-950"
                          >
                            대표로
                          </button>
                        )}
                        <div className="truncate bg-slate-900/90 px-2 py-1 text-[10px] text-slate-300">
                          {item.file.name}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {isCloudInbox && (
                <p className="text-[11px] text-emerald-300/90">
                  * 현재 온라인(Vercel) 환경입니다. 위 <strong>직접 사진 올리기</strong>로 PC·휴대폰 사진을 바로 선택해 사용하세요.
                </p>
              )}
            </div>
          )}

          <div className="mt-3 space-y-3 border-t border-slate-700/70 pt-3">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-300">
              <label className="inline-flex cursor-pointer items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={autoEnhanceImages}
                  onChange={(e) => setAutoEnhanceImages(e.target.checked)}
                  className="h-3.5 w-3.5 accent-amber-400"
                />
                블로그 통일 규격(1200×750) + 세로 사진 블러 프레임 + 밝기·선명도 보정
              </label>
              <label className="inline-flex cursor-pointer items-center gap-1.5 font-semibold text-amber-200">
                <input
                  type="checkbox"
                  checked={addWatermark}
                  onChange={(e) => setAddWatermark(e.target.checked)}
                  className="h-3.5 w-3.5 accent-amber-400"
                />
                상호명 · 전화번호 자동 삽입
              </label>
              {photoSource === "inbox" && (
                <label className="inline-flex cursor-pointer items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={moveInboxToDone}
                    onChange={(e) => setMoveInboxToDone(e.target.checked)}
                    className="h-3.5 w-3.5 accent-amber-400"
                  />
                  사용한 폴더 사진은 &apos;완료&apos; 폴더로 이동
                </label>
              )}
            </div>

            {addWatermark && (
              <div className="grid gap-2 sm:grid-cols-12">
                <div className="sm:col-span-3">
                  <label className="mb-1 block text-[11px] font-bold text-slate-400">
                    상호명
                  </label>
                  <input
                    type="text"
                    value={brandName}
                    onChange={(e) => setBrandName(e.target.value)}
                    placeholder="은광수지"
                    className="w-full rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-1.5 text-xs font-bold text-white focus:border-amber-400 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="mb-1 block text-[11px] font-bold text-slate-400">
                    전화번호
                  </label>
                  <input
                    type="text"
                    value={brandPhone}
                    onChange={(e) => setBrandPhone(e.target.value)}
                    placeholder="010-8074-4842"
                    className="w-full rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-1.5 text-xs font-bold text-amber-300 focus:border-amber-400 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="mb-1 block text-[11px] font-bold text-slate-400">
                    하단 한줄 문구 (배너형)
                  </label>
                  <input
                    type="text"
                    value={brandTagline}
                    onChange={(e) => setBrandTagline(e.target.value)}
                    placeholder="공장철거 · 폐기물처리 · 고철·비철 매입"
                    className="w-full rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-1.5 text-xs text-slate-200 focus:border-amber-400 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="mb-1 block text-[11px] font-bold text-slate-400">
                    표시 스타일
                  </label>
                  <select
                    value={watermarkStyle}
                    onChange={(e) =>
                      setWatermarkStyle(e.target.value as "banner" | "badge")
                    }
                    className="w-full rounded-lg border border-slate-700 bg-slate-900/80 px-2.5 py-1.5 text-xs font-semibold text-white focus:border-amber-400 focus:outline-none"
                  >
                    <option value="banner">하단 브랜딩 바형 (추천)</option>
                    <option value="badge">우측 하단 배지형</option>
                  </select>
                </div>
              </div>
            )}

            {editedPreviewImages.length > 0 && (
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/30 p-3">
                <p className="mb-2 text-[11px] font-bold text-emerald-300">
                  자동 편집 완료된 블로그 사진 ({editedPreviewImages.length}장) — 대표 이미지와 본문에 자동 적용됨
                </p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {editedPreviewImages.map((img, idx) => (
                    <div
                      key={`${img.url}-${idx}`}
                      className="overflow-hidden rounded-lg border border-emerald-500/40 bg-slate-900"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={img.url}
                        alt={img.originalName}
                        className="aspect-[16/10] w-full object-cover"
                      />
                      <div className="flex items-center justify-between px-2 py-1 text-[10px] text-slate-300">
                        <span className="font-bold text-amber-300">
                          {img.role}
                        </span>
                        <span className="truncate pl-2">{img.originalName}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* STEP 3: 키워드(선택), 글자수, 소제목, 실행 */}
        <div className="mt-4 grid gap-3 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <label className="mb-1.5 block text-xs font-bold text-slate-300">
              3. 핵심 키워드 / 주제{" "}
              <span className="font-normal text-slate-400">
                (오늘 했던 일을 적었으면 비워도 자동 추출)
              </span>
            </label>
            <input
              type="text"
              value={aiKeyword}
              onChange={(e) => setAiKeyword(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !generatingAi) {
                  e.preventDefault();
                  void handleGenerateAiPost();
                }
              }}
              placeholder="예: 화성 향남 공장기계철거, 평택 구리 폐전선 매입"
              className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm font-semibold text-white placeholder:font-normal placeholder:text-slate-400 focus:border-amber-400 focus:outline-none"
            />
          </div>

          <div className="lg:col-span-2">
            <label className="mb-1.5 block text-xs font-bold text-slate-300">
              목표 글자수
            </label>
            <select
              value={aiTargetLength}
              onChange={(e) => setAiTargetLength(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-3 text-sm font-semibold text-white focus:border-amber-400 focus:outline-none"
            >
              <option value={1500}>1,500자</option>
              <option value={2000}>2,000자 (추천)</option>
              <option value={2500}>2,500자</option>
              <option value={3000}>3,000자</option>
              <option value={3500}>3,500자</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <label className="mb-1.5 block text-xs font-bold text-slate-300">
              소제목 개수
            </label>
            <select
              value={aiSubheadingCount}
              onChange={(e) => setAiSubheadingCount(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-3 text-sm font-semibold text-white focus:border-amber-400 focus:outline-none"
            >
              <option value={3}>3개 (균등 분배)</option>
              <option value={4}>4개 (추천)</option>
              <option value={5}>5개 (균등 분배)</option>
            </select>
          </div>

          <div className="lg:col-span-3">
            <label className="mb-1.5 block text-xs font-bold text-slate-300">
              생성 후 동작
            </label>
            <select
              value={mode === "create" ? aiAfterAction : "preview"}
              disabled={mode !== "create"}
              onChange={(e) =>
                setAiAfterAction(
                  e.target.value as "preview" | "draft" | "published"
                )
              }
              className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-3 text-sm font-semibold text-white focus:border-amber-400 focus:outline-none disabled:opacity-60"
            >
              <option value="preview">미리보기 확인 후 직접 발행 (추천)</option>
              <option value="draft">생성 즉시 임시저장</option>
              <option value="published">생성 즉시 홈페이지 자동 발행</option>
            </select>
          </div>
        </div>

        <div className="mt-3 grid gap-3 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <select
              value={aiCategory}
              onChange={(e) =>
                setAiCategory(e.target.value as PostCategory | "자동 선택")
              }
              aria-label="카테고리"
              className="w-full rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-2.5 text-xs font-semibold text-white focus:border-amber-400 focus:outline-none"
            >
              <option value="자동 선택">카테고리: 자동 선택 (AI 추천)</option>
              {POST_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  카테고리: {cat}
                </option>
              ))}
            </select>
          </div>
          <div className="lg:col-span-3">
            <input
              type="text"
              value={aiRegion}
              onChange={(e) => setAiRegion(e.target.value)}
              placeholder="대상 지역 (선택 · 예: 화성 향남·팔탄)"
              className="w-full rounded-xl border border-slate-700 bg-slate-800/80 px-3.5 py-2.5 text-xs text-white placeholder:text-slate-400 focus:border-amber-400 focus:outline-none"
            />
          </div>
          <div className="lg:col-span-3">
            <input
              type="text"
              value={aiExtraNotes}
              onChange={(e) => setAiExtraNotes(e.target.value)}
              placeholder="추가 강조 메모 (선택)"
              className="w-full rounded-xl border border-slate-700 bg-slate-800/80 px-3.5 py-2.5 text-xs text-white placeholder:text-slate-400 focus:border-amber-400 focus:outline-none"
            />
          </div>
          <div className="lg:col-span-3">
            <button
              type="button"
              disabled={generatingAi || submitting}
              onClick={handleGenerateAiPost}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-extrabold text-slate-950 shadow-sm transition hover:bg-amber-300 disabled:opacity-60"
            >
              {generatingAi ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {generatingPhase || "처리 중..."}
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  {(photoSource === "inbox" && selectedInboxFiles.length > 0) ||
                  (photoSource === "direct" && directFiles.length > 0)
                    ? `사진 ${
                        photoSource === "inbox"
                          ? selectedInboxFiles.length
                          : directFiles.length
                      }장 편집 + AI 글 생성`
                    : "AI 글 자동 생성"}
                </>
              )}
            </button>
          </div>
        </div>

        <div className="mt-3 rounded-2xl border border-slate-700/80 bg-slate-800/45 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-amber-300">
                하단 전화번호 대표 배너 (클릭 시 전화 연결)
              </span>
              <select
                value={aiBannerMode}
                onChange={(e) =>
                  setAiBannerMode(e.target.value as PromoBannerMode)
                }
                aria-label="하단 전화번호 배너 선택"
                className="rounded-lg border border-slate-600 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white focus:border-amber-400 focus:outline-none"
              >
                <option value="rotate">
                  4종 자동 순환 (1→2→3→4 번갈아 삽입 · 추천)
                </option>
                {PROMO_BANNERS.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.label}
                  </option>
                ))}
                <option value="none">배너 삽입 안 함</option>
              </select>
            </div>
            <button
              type="button"
              onClick={() => setShowBannerGallery((v) => !v)}
              className="rounded-lg border border-slate-600 bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-slate-200 hover:border-amber-400 hover:text-amber-300"
            >
              {showBannerGallery ? "배너 미리보기 닫기" : "대표 배너 4종 미리보기"}
            </button>
          </div>

          {showBannerGallery && (
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {PROMO_BANNERS.map((b) => {
                const active = aiBannerMode === b.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setAiBannerMode(b.id)}
                    className={`overflow-hidden rounded-xl border-2 text-left transition ${
                      active
                        ? "border-amber-400 ring-2 ring-amber-400/30"
                        : "border-slate-700 hover:border-slate-500"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={b.imageUrl}
                      alt={b.label}
                      className="w-full object-cover"
                    />
                    <div className="flex items-center justify-between bg-slate-900 px-2.5 py-1.5 text-[11px]">
                      <span className="font-semibold text-slate-200">
                        {b.label}
                      </span>
                      {active && (
                        <span className="font-bold text-amber-300">고정 선택</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-400">
              예시 키워드:
            </span>
            {AI_EXAMPLE_KEYWORDS.map((kw) => (
              <button
                key={kw}
                type="button"
                onClick={() => setAiKeyword(kw)}
                className="rounded-full border border-slate-700 bg-slate-800 px-2.5 py-1 text-[11px] font-medium text-slate-200 transition hover:border-amber-400 hover:text-amber-300"
              >
                {kw}
              </button>
            ))}
          </div>
          <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-slate-300">
            <input
              type="checkbox"
              checked={aiUseWebSearch}
              onChange={(e) => setAiUseWebSearch(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-slate-600 accent-amber-400"
            />
            최신 웹검색 자료 수집·분석 반영
          </label>
        </div>

        {message && (
          <div
            className={`mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
              message.type === "error"
                ? "border-red-400/50 bg-red-950/60 text-red-200"
                : "border-emerald-400/50 bg-emerald-950/60 text-emerald-200"
            }`}
          >
            <span>{message.text}</span>
            {publishedSlug && (
              <Link
                href={`/blog/${publishedSlug}`}
                target="_blank"
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-500"
              >
                발행된 글 바로 보기
                <ExternalLink className="h-3 w-3" />
              </Link>
            )}
          </div>
        )}

        {aiStats && (
          <div className="mt-4 rounded-2xl border border-slate-700 bg-slate-800/70 p-3.5 text-xs text-slate-200">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-bold text-amber-300">
              <span>
                생성 분량: 약 {aiStats.totalChars.toLocaleString()}자 (목표{" "}
                {aiStats.targetLength.toLocaleString()}자)
              </span>
              {aiStats.embeddedImageCount > 0 && (
                <span className="text-emerald-300">
                  자동 편집·배치 사진: {aiStats.embeddedImageCount}장
                </span>
              )}
              {aiStats.bannerLabel && (
                <span className="text-sky-300">
                  하단 전화 배너: {aiStats.bannerLabel}
                </span>
              )}
              <span className="text-slate-300">
                웹검색 반영: {aiStats.webSearchSource}
                {aiStats.webSearchCount > 0
                  ? ` (${aiStats.webSearchCount}건 분석)`
                  : ""}
              </span>
            </div>
            {aiStats.sections.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {aiStats.sections.map((sec, idx) => (
                  <span
                    key={`${sec.heading}-${idx}`}
                    className="rounded-lg border border-slate-700 bg-slate-900/80 px-2.5 py-1 text-[11px] text-slate-200"
                  >
                    소제목 {idx + 1}:{" "}
                    <strong className="text-white">
                      {sec.chars.toLocaleString()}자
                    </strong>
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* 좌측 메인 에디터 */}
        <div className="space-y-5 lg:col-span-8">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div>
              <label className="mb-1.5 block text-sm font-bold text-slate-900">
                제목 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="예: 화성 향남 공장기계철거 및 구리·모터 회수 작업 후기"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-base font-bold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
              />
            </div>

            <div className="mt-4">
              <label className="mb-1.5 block text-xs font-bold text-slate-600">
                SEO 주소(URL 슬러그) <span className="text-red-500">*</span>
              </label>
              <div className="flex items-center overflow-hidden rounded-xl border border-slate-300 bg-slate-50">
                <span className="border-r border-slate-200 px-3 py-2.5 text-xs text-slate-500">
                  /blog/
                </span>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setSlug(e.target.value);
                  }}
                  placeholder="hwaseong-factory-demolition"
                  className="flex-1 bg-white px-3 py-2.5 text-xs text-slate-800 focus:outline-none"
                />
              </div>
            </div>

            {/* 작성 / 미리보기 탭 */}
            <div className="mt-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setActiveTab("write")}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                      activeTab === "write"
                        ? "bg-slate-900 text-amber-300"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    본문 작성
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("preview")}
                    className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold ${
                      activeTab === "preview"
                        ? "bg-slate-900 text-amber-300"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    미리보기
                  </button>
                </div>

                {activeTab === "write" && (
                  <div className="flex flex-wrap items-center gap-1">
                    <button
                      type="button"
                      onClick={() => insertMarkdown("\n## ", "\n")}
                      title="소제목"
                      className="rounded-lg border border-slate-200 p-1.5 text-slate-700 hover:bg-slate-100"
                    >
                      <Heading2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => insertMarkdown("**", "**")}
                      title="굵게"
                      className="rounded-lg border border-slate-200 p-1.5 text-slate-700 hover:bg-slate-100"
                    >
                      <Bold className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => insertMarkdown("\n- ")}
                      title="목록"
                      className="rounded-lg border border-slate-200 p-1.5 text-slate-700 hover:bg-slate-100"
                    >
                      <List className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => insertMarkdown("\n> ")}
                      title="강조 박스"
                      className="rounded-lg border border-slate-200 p-1.5 text-slate-700 hover:bg-slate-100"
                    >
                      <Quote className="h-4 w-4" />
                    </button>
                    <label
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                      title="본문에 현장 사진 업로드"
                    >
                      {uploadingBody ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <ImagePlus className="h-3.5 w-3.5" />
                      )}
                      <span>사진 삽입</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleBodyImageUpload}
                        className="hidden"
                        disabled={uploadingBody}
                      />
                    </label>
                  </div>
                )}
              </div>

              {activeTab === "write" ? (
                <textarea
                  ref={textareaRef}
                  rows={18}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder={`현장 작업 내용, 품목, 지역, 비용 절감 팁 등을 자유롭게 작성하세요.\n\n## 작업 개요\n- 현장 위치: 경기도 화성시 향남읍\n- 주요 품목: 노후 설비 철거 및 구리·모터 회수`}
                  className="mt-3 w-full rounded-xl border border-slate-300 p-4 font-mono text-sm leading-relaxed text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
                />
              ) : (
                <div className="mt-3 min-h-[380px] rounded-xl border border-slate-200 bg-slate-50 p-6">
                  {content.trim() ? (
                    <MarkdownRenderer content={content} />
                  ) : (
                    <p className="text-sm text-slate-400">
                      본문을 입력하면 이곳에서 미리볼 수 있습니다.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 우측 메타 설정 */}
        <div className="space-y-5 lg:col-span-4">
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-extrabold text-slate-900">분류 및 SEO 설정</h2>

            <div className="mt-4 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  카테고리
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as PostCategory)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-slate-900 focus:border-slate-900 focus:outline-none"
                >
                  {POST_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  작업 · 대상 지역
                </label>
                <input
                  type="text"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  placeholder="예: 화성 향남·팔탄, 동탄, 평택"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  검색 태그 <span className="font-normal text-slate-400">(쉼표 구분)</span>
                </label>
                <input
                  type="text"
                  value={tagsRaw}
                  onChange={(e) => setTagsRaw(e.target.value)}
                  placeholder="화성공장철거, 구리매입, 폐플라스틱"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  요약 문구 (검색 설명용)
                </label>
                <textarea
                  rows={3}
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  placeholder="비워두면 본문 앞부분이 자동으로 들어갑니다."
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  유튜브 / 쇼츠 URL <span className="font-normal text-slate-400">(선택)</span>
                </label>
                <input
                  type="url"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="https://youtube.com/shorts/..."
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* 대표 이미지 */}
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-extrabold text-slate-900">대표 이미지 (썸네일)</h2>

            {thumbnailUrl ? (
              <div className="mt-3 space-y-2.5">
                <div className="overflow-hidden rounded-2xl border border-slate-200">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={thumbnailUrl}
                    alt={thumbnailAlt || "대표 이미지 미리보기"}
                    className="aspect-[16/10] w-full object-cover"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setThumbnailUrl("")}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  이미지 제거
                </button>
              </div>
            ) : (
              <label className="mt-3 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center transition hover:border-emerald-500 hover:bg-emerald-50/40">
                {uploadingThumb ? (
                  <Loader2 className="h-6 w-6 animate-spin text-emerald-600" />
                ) : (
                  <Upload className="h-6 w-6 text-slate-400" />
                )}
                <span className="text-xs font-bold text-slate-700">
                  클릭해서 사진 업로드 (최대 10MB)
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleThumbnailUpload}
                  className="hidden"
                  disabled={uploadingThumb}
                />
              </label>
            )}

            <div className="mt-3">
              <label className="mb-1 block text-xs font-bold text-slate-600">
                이미지 설명 (검색엔진 ALT)
              </label>
              <input
                type="text"
                value={thumbnailAlt}
                onChange={(e) => setThumbnailAlt(e.target.value)}
                placeholder="예: 화성 공장 프레스 기계 철거 현장"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
