"use client";

import { useMemo, useState } from "react";
import {
  Camera,
  Check,
  Copy,
  MessageCircle,
  MessageSquare,
  Phone,
} from "lucide-react";
import { SITE_CONFIG } from "@/lib/site";

const WORK_TYPES = [
  "공장기계·설비철거",
  "시설물·구조물철거",
  "고철·비철금속 매입",
  "공장폐기물·산업폐기물",
  "복합 상담 (철거+매입+폐기물)",
] as const;

interface SmsQuoteHelperProps {
  defaultWorkType?: string;
}

export function SmsQuoteHelper({ defaultWorkType }: SmsQuoteHelperProps) {
  const initialType =
    WORK_TYPES.find((t) => defaultWorkType && t.includes(defaultWorkType)) ||
    WORK_TYPES[0];

  const [workType, setWorkType] = useState<string>(initialType);
  const [items, setItems] = useState("");
  const [amount, setAmount] = useState("");
  const [location, setLocation] = useState("");
  const [extra, setExtra] = useState("");
  const [copied, setCopied] = useState(false);

  const generatedMessage = useMemo(() => {
    const lines = [
      `[${SITE_CONFIG.name} 견적·매입 문의]`,
      `- 업무 유형: ${workType}`,
      `- 품목/종류: ${items.trim() || "(예: 노후 프레스, 구리, 폐플라스틱 등)"}`,
      `- 예상 물량: ${amount.trim() || "(예: 약 1톤 / 공장 100평 등)"}`,
      `- 현장 위치: ${location.trim() || "(예: 화성 향남읍)"}`,
    ];
    if (extra.trim()) {
      lines.push(`- 추가 메모: ${extra.trim()}`);
    }
    lines.push("※ 현장 사진도 함께 첨부해 드립니다.");
    return lines.join("\n");
  }, [workType, items, amount, location, extra]);

  const smsLink = `sms:${SITE_CONFIG.smsNumber}?body=${encodeURIComponent(generatedMessage)}`;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(generatedMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = generatedMessage;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  }

  return (
    <div
      id="sms-helper"
      className="scroll-mt-24 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
    >
      <div className="bg-slate-900 px-6 py-5 text-white sm:px-8">
        <div className="inline-flex items-center gap-2 rounded-full bg-amber-500/20 px-3 py-1 text-xs font-bold text-amber-300">
          <MessageSquare className="h-3.5 w-3.5" />
          10초 스마트 문자 견적 도우미
        </div>
        <h2 className="mt-2.5 text-xl font-extrabold sm:text-2xl">
          4가지만 입력하면 문자·카톡 문구가 자동 완성됩니다
        </h2>
        <p className="mt-1 text-sm text-slate-300">
          별도 회원가입이나 대기 없이, 완성된 문구로 바로 문자 또는 카카오톡 상담을 시작하세요.
        </p>
      </div>

      <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-12">
        {/* 입력 폼 */}
        <div className="space-y-5 lg:col-span-7">
          <div>
            <label className="mb-2 block text-sm font-bold text-slate-900">
              1. 업무 유형 선택
            </label>
            <div className="flex flex-wrap gap-2">
              {WORK_TYPES.map((type) => {
                const selected = workType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setWorkType(type)}
                    className={`rounded-xl border px-3.5 py-2 text-sm font-semibold transition ${
                      selected
                        ? "border-slate-900 bg-slate-900 text-amber-300 shadow-sm"
                        : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-400"
                    }`}
                  >
                    {type}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="quote-items"
                className="mb-1.5 block text-sm font-bold text-slate-900"
              >
                2. 품목 · 종류
              </label>
              <input
                id="quote-items"
                type="text"
                value={items}
                onChange={(e) => setItems(e.target.value)}
                placeholder="예: 구리, 폐전선, 노후 프레스"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
              />
            </div>

            <div>
              <label
                htmlFor="quote-amount"
                className="mb-1.5 block text-sm font-bold text-slate-900"
              >
                3. 예상 물량 · 규모
              </label>
              <input
                id="quote-amount"
                type="text"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="예: 약 1톤, 기계 2대, 공장 100평"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="quote-location"
              className="mb-1.5 block text-sm font-bold text-slate-900"
            >
              4. 현장 위치 (시·군·구)
            </label>
            <input
              id="quote-location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="예: 경기도 화성시 향남읍 / 평택 / 동탄"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            />
          </div>

          <div>
            <label
              htmlFor="quote-extra"
              className="mb-1.5 block text-sm font-bold text-slate-900"
            >
              추가 요청 사항 <span className="font-normal text-slate-400">(선택)</span>
            </label>
            <textarea
              id="quote-extra"
              rows={2}
              value={extra}
              onChange={(e) => setExtra(e.target.value)}
              placeholder="희망 작업 일정, 차량 진입 가능 여부 등"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            />
          </div>
        </div>

        {/* 실시간 미리보기 & 발송 버튼 */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50 p-5 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                자동 완성된 메시지
              </span>
              <span className="text-xs font-semibold text-emerald-700">
                수신: {SITE_CONFIG.phoneDisplay}
              </span>
            </div>
            <pre className="mt-3 whitespace-pre-wrap rounded-xl border border-slate-200 bg-white p-4 font-sans text-sm leading-relaxed text-slate-800">
              {generatedMessage}
            </pre>
            <p className="mt-3 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
              <Camera className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <span>
                문자 앱이 열리면 <strong>현장 사진 2~3장</strong>을 함께 첨부해 보내주시면 가장 정확한 안내가 가능합니다.
              </span>
            </p>
          </div>

          <div className="mt-5 space-y-2.5">
            <a
              href={smsLink}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-emerald-700"
            >
              <MessageSquare className="h-4 w-4" />
              문자로 바로 보내기
            </a>

            <button
              type="button"
              onClick={handleCopy}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-bold text-slate-800 transition hover:bg-slate-100"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-600" />
                  <span className="text-emerald-700">복사 완료! 카톡/문자에 붙여넣기 하세요</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>문구 복사하기 (카톡·PC용)</span>
                </>
              )}
            </button>

            <div className={`grid gap-2 ${SITE_CONFIG.kakaoUrl ? "grid-cols-2" : "grid-cols-1"}`}>
              <a
                href={SITE_CONFIG.phoneHref}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-amber-300 transition hover:bg-slate-800"
              >
                <Phone className="h-4 w-4" />
                전화 바로 연결
              </a>
              {SITE_CONFIG.kakaoUrl && (
                <a
                  href={SITE_CONFIG.kakaoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-[#FEE500] px-4 py-3 text-sm font-extrabold text-[#191919] transition hover:brightness-95"
                >
                  <MessageCircle className="h-4 w-4" />
                  카카오톡 상담
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
