import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import {
  DEFAULT_GEMINI_MODEL,
  GEMINI_SYSTEM_INSTRUCTION,
  normalizeJobdeskData,
} from "@/lib/constants";
import type { JobdeskData, JobdeskMetadata, JobdeskNotes } from "@/types/jobdesk";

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
        temperature: 0.2,
      },
    });

    const userPrompt = `Susun ulang data berikut menjadi JSON Deskripsi Jabatan resmi perusahaan sesuai aturan sistem.

PASTIKAN:
- Kalimat efektif, lugas, dan tidak rancu.
- SEMUA singkatan/akronim (kecuali "Ms. Office" yang dijelaskan) wajib ditulis kepanjangannya diikuti singkatannya dalam tanda kurung pada penyebutan pertama.
- Ringkasan pekerjaan diawali dengan "Bertanggung jawab melakukan ...".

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

    const result = await model.generateContent(userPrompt);
    const textResponse = result.response.text();
    const cleaned = stripJsonFence(textResponse);

    let parsed: Partial<JobdeskData>;
    try {
      parsed = JSON.parse(cleaned) as Partial<JobdeskData>;
    } catch {
      return NextResponse.json(
        {
          error:
            "Respons dari Gemini API tidak berupa JSON valid. Silakan coba klik Generate Dokumen kembali.",
        },
        { status: 502 }
      );
    }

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
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Terjadi kesalahan saat memproses permintaan ke Gemini API.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
