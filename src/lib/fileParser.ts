/**
 * Client-side text extraction for .docx (mammoth HTML->structured lines), .pdf (pdfjs-dist), and .txt files.
 * Preserves table rows and list items cleanly so 1:1 jobdesk point fidelity stays accurate.
 */

const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB

function htmlToStructuredText(html: string): string {
  if (typeof window === "undefined") {
    return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  }
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");
  const lines: string[] = [];

  const blocks = doc.body.querySelectorAll("p, li, tr, h1, h2, h3, h4");
  blocks.forEach((el) => {
    // Skip paragraphs nested inside table rows or list items so we don't duplicate
    if (el.tagName === "P" && (el.closest("tr") || el.closest("li"))) {
      return;
    }

    if (el.tagName === "TR") {
      const cells = Array.from(el.querySelectorAll("td, th"))
        .map((c) => c.textContent?.replace(/\s+/g, " ").trim() || "")
        .filter(Boolean);
      if (cells.length > 0) {
        lines.push(cells.join(" | "));
      }
      return;
    }

    const text = el.textContent?.replace(/\s+/g, " ").trim() || "";
    if (!text) return;

    if (el.tagName === "LI") {
      lines.push(`- ${text}`);
    } else {
      lines.push(text);
    }
  });

  return lines.join("\n").trim();
}

export async function extractTextFromFile(file: File): Promise<string> {
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error(
      "Ukuran file melebihi batas 15 MB. Kompres atau salin teks mentahnya secara manual."
    );
  }

  const fileName = file.name.toLowerCase();

  if (fileName.endsWith(".txt") || file.type === "text/plain") {
    const text = await file.text();
    if (!text.trim()) {
      throw new Error("File .txt kosong atau tidak berisi teks yang dapat dibaca.");
    }
    return text.trim();
  }

  if (
    fileName.endsWith(".docx") ||
    file.type ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    const mammoth = await import("mammoth");
    const arrayBuffer = await file.arrayBuffer();
    try {
      const htmlResult = await mammoth.convertToHtml({ arrayBuffer });
      const structured = htmlToStructuredText(htmlResult.value || "");
      if (structured) return structured;
    } catch {
      // Fallback to raw text below
    }
    const rawResult = await mammoth.extractRawText({ arrayBuffer });
    const text = rawResult.value?.trim() || "";
    if (!text) {
      throw new Error(
        "Teks tidak dapat diekstrak dari file .docx. Pastikan file tidak kosong atau terproteksi kata sandi."
      );
    }
    return text;
  }

  if (fileName.endsWith(".pdf") || file.type === "application/pdf") {
    const pdfjsLib = await import("pdfjs-dist");
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

    try {
      const arrayBuffer = await file.arrayBuffer();
      const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
      const pdf = await loadingTask.promise;

      const pages: string[] = [];
      for (let i = 1; i <= pdf.numPages; i += 1) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const strings = content.items
          .map((item) => ("str" in item ? item.str : ""))
          .filter((s) => s.trim().length > 0);
        pages.push(strings.join(" "));
      }

      const combined = pages.join("\n\n").trim();
      if (!combined) {
        throw new Error(
          "File PDF tidak mengandung teks yang dapat dipilih (kemungkinan hasil scan gambar). Silakan salin-tempel teks secara manual."
        );
      }
      return combined;
    } catch (err) {
      if (err instanceof Error && err.message.includes("scan gambar")) {
        throw err;
      }
      throw new Error(
        "Gagal memproses file PDF (kemungkinan worker PDF diblokir jaringan atau file terproteksi). Silakan salin-tempel teks ke tab Teks."
      );
    }
  }

  throw new Error(
    "Format file tidak didukung. Gunakan file .docx, .pdf, atau .txt."
  );
}
