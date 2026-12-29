import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { SITE_CONFIG } from "@/lib/site";

export const ALLOWED_IMAGE_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".gif",
]);

export const DEFAULT_BRAND_TAGLINE = "공장철거 · 폐기물처리 · 고철·비철 매입";

export function getBlogImageInboxDir(): string {
  const custom = (process.env.BLOG_IMAGE_INBOX_DIR || "").trim();
  if (custom) return path.resolve(custom);
  return path.join(process.cwd(), "이미지", "블로그자동업로드");
}

export function getBlogImageDoneDir(): string {
  return path.join(getBlogImageInboxDir(), "완료");
}

export async function ensureInboxDirs(): Promise<{
  inboxDir: string;
  doneDir: string;
}> {
  const inboxDir = getBlogImageInboxDir();
  const doneDir = getBlogImageDoneDir();
  await fs.mkdir(inboxDir, { recursive: true });
  await fs.mkdir(doneDir, { recursive: true });
  return { inboxDir, doneDir };
}

export interface InboxImageFile {
  filename: string;
  sizeBytes: number;
  modifiedAt: string;
}

export async function listInboxImages(): Promise<{
  inboxDir: string;
  files: InboxImageFile[];
}> {
  const { inboxDir } = await ensureInboxDirs();
  const entries = await fs.readdir(inboxDir, { withFileTypes: true });
  const files: InboxImageFile[] = [];

  for (const entry of entries) {
    if (!entry.isFile()) continue;
    const ext = path.extname(entry.name).toLowerCase();
    if (!ALLOWED_IMAGE_EXTENSIONS.has(ext)) continue;

    const fullPath = path.join(inboxDir, entry.name);
    const stat = await fs.stat(fullPath);
    files.push({
      filename: entry.name,
      sizeBytes: stat.size,
      modifiedAt: stat.mtime.toISOString(),
    });
  }

  files.sort((a, b) => b.modifiedAt.localeCompare(a.modifiedAt));
  return { inboxDir, files };
}

export function resolveSafeInboxFilePath(filename: string): string | null {
  const base = path.basename(filename);
  if (!base || base !== filename || base.includes("..")) {
    return null;
  }
  const ext = path.extname(base).toLowerCase();
  if (!ALLOWED_IMAGE_EXTENSIONS.has(ext)) {
    return null;
  }
  return path.join(getBlogImageInboxDir(), base);
}

export async function moveInboxFileToDone(filename: string): Promise<void> {
  const src = resolveSafeInboxFilePath(filename);
  if (!src) return;
  const { doneDir } = await ensureInboxDirs();
  const ext = path.extname(filename);
  const stem = path.basename(filename, ext);
  let target = path.join(doneDir, filename);
  try {
    await fs.access(target);
    target = path.join(doneDir, `${stem}-${Date.now()}${ext}`);
  } catch {
    // target does not exist yet
  }
  try {
    await fs.rename(src, target);
  } catch {
    await fs.copyFile(src, target);
    await fs.unlink(src).catch(() => {});
  }
}

export type WatermarkStyle = "banner" | "badge";

export interface AutoEditOptions {
  role: "thumbnail" | "body";
  autoEnhance?: boolean;
  addWatermark?: boolean;
  watermarkStyle?: WatermarkStyle;
  brandName?: string;
  brandPhone?: string;
  brandTagline?: string;
}

export interface AutoEditedImageResult {
  buffer: Buffer;
  previewBase64: string;
  mimeType: "image/webp";
  width: number;
  height: number;
  sizeKB: number;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function buildBrandingBannerSvg(
  width: number,
  height: number,
  brandName: string,
  brandPhone: string,
  brandTagline: string
): Buffer {
  const barH = 66;
  const safeName = escapeXml(brandName || SITE_CONFIG.name);
  const safePhone = escapeXml(brandPhone || SITE_CONFIG.phoneDisplay);
  const safeTagline = escapeXml(brandTagline || "");
  const nameX = 34;
  // Estimate Korean char width (~28px each) + padding so tagline never overlaps brandName
  const taglineX = Math.min(width - 420, nameX + safeName.length * 30 + 22);

  const svg = `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0f172a" stop-opacity="0"/>
      <stop offset="50%" stop-color="#0f172a" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="#0f172a" stop-opacity="0.88"/>
    </linearGradient>
  </defs>
  <rect x="0" y="${height - 132}" width="${width}" height="132" fill="url(#barGrad)"/>
  <rect x="0" y="${height - barH}" width="${width}" height="${barH}" fill="#0f172a" fill-opacity="0.86"/>
  <rect x="0" y="${height - barH}" width="${width}" height="3" fill="#fbbf24" fill-opacity="0.92"/>
  <text x="${nameX}" y="${height - 22}" font-family="Malgun Gothic, Apple SD Gothic Neo, Noto Sans KR, sans-serif" font-size="28" font-weight="800" fill="#ffffff">${safeName}</text>
  ${
    safeTagline && taglineX < width - 380
      ? `<text x="${taglineX}" y="${height - 24}" font-family="Malgun Gothic, Apple SD Gothic Neo, Noto Sans KR, sans-serif" font-size="18" font-weight="600" fill="#cbd5e1">${safeTagline}</text>`
      : ""
  }
  <text x="${width - 34}" y="${height - 21}" text-anchor="end" font-family="Malgun Gothic, Apple SD Gothic Neo, Noto Sans KR, sans-serif" font-size="29" font-weight="800" fill="#fbbf24">문의 ${safePhone}</text>
</svg>`;

  return Buffer.from(svg);
}

function buildBrandingBadgeSvg(
  width: number,
  height: number,
  brandName: string,
  brandPhone: string
): Buffer {
  const safeName = escapeXml(brandName || SITE_CONFIG.name);
  const safePhone = escapeXml(brandPhone || SITE_CONFIG.phoneDisplay);
  const label = `${safeName}  ·  ${safePhone}`;
  const pillW = Math.min(width - 48, Math.max(360, label.length * 16 + 48));
  const pillH = 50;
  const pillX = Math.max(16, width - pillW - 26);
  const pillY = Math.max(16, height - pillH - 22);
  const textX = pillX + Math.round(pillW / 2);
  const textY = pillY + 33;

  const svg = `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="ekFade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0f172a" stop-opacity="0"/>
      <stop offset="100%" stop-color="#0f172a" stop-opacity="0.52"/>
    </linearGradient>
  </defs>
  <rect x="0" y="${height - 120}" width="${width}" height="120" fill="url(#ekFade)"/>
  <rect x="${pillX}" y="${pillY}" width="${pillW}" height="${pillH}" rx="25" fill="#0f172a" fill-opacity="0.82" stroke="#fbbf24" stroke-opacity="0.82" stroke-width="2"/>
  <text x="${textX}" y="${textY}" text-anchor="middle" font-family="Malgun Gothic, Apple SD Gothic Neo, Noto Sans KR, sans-serif" font-size="22" font-weight="800" fill="#ffffff">${safeName}  <tspan fill="#fbbf24">${safePhone}</tspan></text>
</svg>`;

  return Buffer.from(svg);
}

export async function autoEditBlogImage(
  inputBuffer: Buffer,
  options: AutoEditOptions
): Promise<AutoEditedImageResult> {
  const autoEnhance = options.autoEnhance ?? true;
  const addWatermark = options.addWatermark ?? true;
  const watermarkStyle: WatermarkStyle = options.watermarkStyle || "banner";
  const brandName = (options.brandName || SITE_CONFIG.name).trim();
  const brandPhone = (options.brandPhone || SITE_CONFIG.phoneDisplay).trim();
  const brandTagline = (
    options.brandTagline !== undefined
      ? options.brandTagline
      : DEFAULT_BRAND_TAGLINE
  ).trim();

  // 모든 선택 이미지를 블로그 최적 통일 규격(1200x750, 16:10)으로 자동 편집
  const targetW = 1200;
  const targetH = 750;
  const bottomSafeH = addWatermark && watermarkStyle === "banner" ? 66 : 0;

  // 1단계: EXIF 회전 자동 보정
  const { data: rotatedBuf, info: meta } = await sharp(inputBuffer)
    .rotate()
    .toBuffer({ resolveWithObject: true });

  const isPortrait = meta.height > meta.width * 1.05;
  let canvasBuf: Buffer;

  if (isPortrait) {
    // 세로 현장 사진은 기계·설비가 잘리지 않도록 블러 배경 + 중앙 선명 프레임으로 블로그 비율 통일
    const bgBuf = await sharp(rotatedBuf)
      .resize(targetW, targetH, { fit: "cover", position: "center" })
      .blur(22)
      .modulate({ brightness: 0.52 })
      .toBuffer();

    let fgPipe = sharp(rotatedBuf).resize({
      width: targetW - 80,
      height: targetH - bottomSafeH - 24,
      fit: "inside",
    });

    if (autoEnhance) {
      fgPipe = fgPipe
        .modulate({ brightness: 1.04, saturation: 1.08 })
        .sharpen({ sigma: 0.8 });
    }

    const { data: fgBuf, info: fgInfo } = await fgPipe.toBuffer({
      resolveWithObject: true,
    });

    const left = Math.max(0, Math.round((targetW - fgInfo.width) / 2));
    const top = Math.max(
      12,
      Math.round((targetH - bottomSafeH - fgInfo.height) / 2)
    );

    canvasBuf = await sharp(bgBuf)
      .composite([{ input: fgBuf, left, top }])
      .toBuffer();
  } else {
    // 가로 사진은 1200x750 꽉 찬 블로그 규격 + 자동 밝기/선명도 보정
    let pipe = sharp(rotatedBuf).resize(targetW, targetH, {
      fit: "cover",
      position: "attention",
    });

    if (autoEnhance) {
      pipe = pipe
        .modulate({ brightness: 1.04, saturation: 1.08 })
        .sharpen({ sigma: 0.8 });
    }

    canvasBuf = await pipe.toBuffer();
  }

  // 2단계: 상호명 & 전화번호 브랜딩 오버레이 + 경량 WebP 압축
  let finalPipe = sharp(canvasBuf);
  if (addWatermark) {
    const overlaySvg =
      watermarkStyle === "badge"
        ? buildBrandingBadgeSvg(targetW, targetH, brandName, brandPhone)
        : buildBrandingBannerSvg(
            targetW,
            targetH,
            brandName,
            brandPhone,
            brandTagline
          );
    finalPipe = finalPipe.composite([
      {
        input: overlaySvg,
        top: 0,
        left: 0,
      },
    ]);
  }

  const finalBuffer = await finalPipe.webp({ quality: 85 }).toBuffer();

  // Gemini 비전 분석용 초경량 미리보기 (512px)
  const previewBuf = await sharp(canvasBuf)
    .resize({ width: 512, height: 512, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 70 })
    .toBuffer();

  return {
    buffer: finalBuffer,
    previewBase64: previewBuf.toString("base64"),
    mimeType: "image/webp",
    width: targetW,
    height: targetH,
    sizeKB: Math.max(1, Math.round(finalBuffer.length / 1024)),
  };
}

export async function createInboxThumbnailBuffer(
  filePath: string
): Promise<Buffer> {
  const raw = await fs.readFile(filePath);
  return sharp(raw)
    .rotate()
    .resize({ width: 320, height: 220, fit: "cover", position: "attention" })
    .webp({ quality: 72 })
    .toBuffer();
}
