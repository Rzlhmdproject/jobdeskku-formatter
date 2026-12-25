import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import {
  DEFAULT_GEMINI_MODEL,
  GEMINI_SYSTEM_INSTRUCTION,
  normalizeJobdeskData,
} from "@/lib/constants";
import type { JobdeskData, JobdeskMetadata, JobdeskNotes } from "@/types/jobdesk";

export const maxDuration = 60;

interface GenerateRequestBody {
  metadata: JobdeskMetadata;
  notes: JobdeskNotes;
  rawText: string;
  enforceStandards?: boolean;
}

function stripJsonFence(input: string): string {
  const trimmed = input.trim();
  if (trimmed.startsWith("```")) {
    return trimmed
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();
  }
  return trimmed;
}

function mapGeminiError(rawMessage: string): string {
  const lower = rawMessage.toLowerCase();
  if (lower.includes("401") || lower.includes("403") || lower.includes("api key")) {
    return "API key Gemini tidak valid atau belum memiliki akses. Periksa kembali GEMINI_API_KEY di Environment Variables.";
  }
  if (lower.includes("404") || lower.includes("not found") || lower.includes("no longer available")) {
    return "Model Gemini yang dikonfigurasi tidak tersedia. Atur GEMINI_MODEL menjadi gemini-3.5-flash-lite di Environment Variables lalu Redeploy.";
  }
  if (lower.includes("429") || lower.includes("quota") || lower.includes("resource_exhausted")) {
    return "Batas kuota permintaan Gemini API sedang penuh (429). Tunggu beberapa saat lalu coba kembali.";
  }
  if (lower.includes("timeout") || lower.includes("deadline")) {
    return "Waktu tunggu ke Gemini API habis. Coba ringkas teks mentah atau tekan Generate Dokumen sekali lagi.";
  }
  return rawMessage;
}

export async function POST(req: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "your_gemini_api_key_here") {
      return NextResponse.json(
        {
          error:
            "GEMINI_API_KEY belum dikonfigurasi pada server. Tambahkan GEMINI_API_KEY di file .env.local atau Environment Variables Vercel.",
        },
        { status: 500 }
      );
    }

    const body = (await req.json()) as Partial<GenerateRequestBody>;
    const metadata = body.metadata;
    const notes = body.notes || {
      atasanLangsung: "",
      bawahanLangsung: "",
      divisi: "",
      instruksiKhusus: "",
    };
    const rawText = (body.rawText || "").trim();
    const enforceStandards = body.enforceStandards ?? true;

    if (!metadata || !metadata.namaPosisi?.trim()) {
      return NextResponse.json(
        { error: "Nama Posisi wajib diisi sebelum melakukan generate dokumen." },
        { status: 400 }
      );
    }

    if (!rawText) {
      return NextResponse.json(
        {
          error:
            "Teks mentah atau file sumber wajib diunggah / diisi terlebih dahulu.",
        },
        { status: 400 }
      );
    }

    const modelName = process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL;
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: modelName,
      systemInstruction: GEMINI_SYSTEM_INSTRUCTION,
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.1,
      },
    });

    const userPrompt = `Susun ulang dokumen mentah berikut menjadi JSON Deskripsi Jabatan resmi perusahaan.

CHECKLIST WAJIB:
1. FIDELITY 1:1 — JANGAN menambah, menghilangkan, atau menggabungkan poin jobdesk dari dokumen sumber.
2. SINGKATAN — Setiap singkatan wajib disertai kepanjangannya dalam tanda kurung (contoh: *Standard Operating Procedure* (SOP)).
3. BAHASA INGGRIS — Bungkus SEMUA kata/frasa bahasa Inggris dengan tanda bintang tunggal agar miring (*italic*).
4. RINGKASAN — Awali 'ringkasan_pekerjaan' dengan "Bertanggung jawab melakukan ...".
5. JANGAN tambahkan 3 poin baku penutup Tugas Utama maupun poin LPJ Laporan — sistem akan menambahkan otomatis jika diaktifkan.

METADATA:
- Nama Posisi: ${metadata.namaPosisi}
- Nomor Dokumen: ${metadata.nomorDokumen || "-"}
- Badan Usaha: ${metadata.badanUsaha || "-"}
- Level Jabatan: ${metadata.levelJabatan}

CATATAN TAMBAHAN:
- Divisi: ${notes.divisi || "(ekstrak dari konteks jika ada, atau tulis '-')"}
- Atasan Langsung: ${notes.atasanLangsung || "Chief Executive Officer (CEO)"}
- Bawahan Langsung: ${notes.bawahanLangsung || "(ekstrak dari konteks jika ada, atau tulis '-')"}
- Instruksi Khusus: ${notes.instruksiKhusus || "-"}

ISI FILE MENTAH / JOB ANALYSIS:
"""
${rawText}
"""`;

    let lastError: unknown = null;
    for (let attempt = 1; attempt <= 2; attempt += 1) {
      try {
        const result = await model.generateContent(userPrompt);
        const textResponse = result.response.text();
        const cleaned = stripJsonFence(textResponse);
        const parsed = JSON.parse(cleaned) as Partial<JobdeskData>;
        const normalized = normalizeJobdeskData(
          parsed,
          metadata,
          notes,
          enforceStandards
        );

        return NextResponse.json({
          data: normalized,
          model: modelName,
        });
      } catch (err) {
        lastError = err;
        const msg = err instanceof Error ? err.message.toLowerCase() : "";
        const retryable =
          attempt === 1 &&
          (msg.includes("json") ||
            msg.includes("unexpected") ||
            msg.includes("429") ||
            msg.includes("503"));
        if (!retryable) break;
      }
    }

    const rawMsg =
      lastError instanceof Error
        ? lastError.message
        : "Terjadi kesalahan saat memproses permintaan ke Gemini API.";
    return NextResponse.json(
      { error: mapGeminiError(rawMsg) },
      { status: 500 }
    );
  } catch (error) {
    const rawMsg =
      error instanceof Error
        ? error.message
        : "Terjadi kesalahan saat memproses permintaan ke Gemini API.";
    return NextResponse.json(
      { error: mapGeminiError(rawMsg) },
      { status: 500 }
    );
  }
}
