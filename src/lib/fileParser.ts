/**
 * Client-side text extraction for .docx (mammoth), .pdf (pdfjs-dist), and .txt files.
 * Dynamic imports keep SSR bundles lightweight and avoid browser-only globals on the server.
 */

export async function extractTextFromFile(file: File): Promise<string> {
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
    const result = await mammoth.extractRawText({ arrayBuffer });
    const text = result.value?.trim() || "";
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
  }

  throw new Error(
    "Format file tidak didukung. Gunakan file .docx, .pdf, atau .txt."
  );
}
