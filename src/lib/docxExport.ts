import {
  AlignmentType,
  BorderStyle,
  Document,
  Header,
  ImageRun,
  Packer,
  PageNumber,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
} from "docx";
import { saveAs } from "file-saver";
import type {
  ApprovalConfig,
  JobdeskData,
  JobdeskMetadata,
} from "@/types/jobdesk";

const BLACK_BORDER = { style: BorderStyle.SINGLE, size: 6, color: "000000" };
const NO_BORDER = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };

const GRID_BORDERS = {
  top: BLACK_BORDER,
  bottom: BLACK_BORDER,
  left: BLACK_BORDER,
  right: BLACK_BORDER,
  insideHorizontal: BLACK_BORDER,
  insideVertical: BLACK_BORDER,
};

const NONE_BORDERS = {
  top: NO_BORDER,
  bottom: NO_BORDER,
  left: NO_BORDER,
  right: NO_BORDER,
  insideHorizontal: NO_BORDER,
  insideVertical: NO_BORDER,
};

function dataUrlToUint8Array(dataUrl: string): Uint8Array | null {
  try {
    const parts = dataUrl.split(",");
    if (parts.length < 2) return null;
    const binary = atob(parts[1]);
    const len = binary.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

function sectionHeading(letter: string, title: string, font: string): Paragraph {
  return new Paragraph({
    spacing: { before: 200, after: 60 },
    keepNext: true,
    children: [
      new TextRun({
        text: `${letter}.  ${title}`,
        bold: true,
        font,
        size: 20, // 10pt
        color: "000000",
      }),
    ],
  });
}

function cellParagraph(
  text: string,
  font: string,
  options: {
    bold?: boolean;
    italic?: boolean;
    size?: number;
    align?: (typeof AlignmentType)[keyof typeof AlignmentType];
    after?: number;
    line?: number;
  } = {}
): Paragraph {
  return new Paragraph({
    alignment: options.align || AlignmentType.LEFT,
    spacing: { before: 0, after: options.after ?? 0, line: options.line ?? 240 },
    children: [
      new TextRun({
        text,
        bold: options.bold ?? false,
        italics: options.italic ?? false,
        font,
        size: options.size ?? 19, // 9.5pt
        color: "000000",
      }),
    ],
  });
}

function buildTugasRows(
  items: string[],
  categoryLabel: string,
  startNo: number,
  font: string
): TableRow[] {
  const safe = items.length > 0 ? items : [""];
  return safe.map((item, idx) => {
    const cells: TableCell[] = [
      new TableCell({
        width: { size: 7, type: WidthType.PERCENTAGE },
        margins: { top: 55, bottom: 55, left: 70, right: 70 },
        verticalAlign: VerticalAlign.TOP,
        children: [
          cellParagraph(`${startNo + idx}.`, font, { align: AlignmentType.LEFT }),
        ],
      }),
      new TableCell({
        width: { size: 75, type: WidthType.PERCENTAGE },
        margins: { top: 55, bottom: 55, left: 100, right: 100 },
        verticalAlign: VerticalAlign.TOP,
        children: [cellParagraph(item, font, { align: AlignmentType.LEFT, line: 235 })],
      }),
    ];

    if (idx === 0) {
      cells.push(
        new TableCell({
          rowSpan: safe.length,
          width: { size: 18, type: WidthType.PERCENTAGE },
          margins: { top: 55, bottom: 55, left: 80, right: 80 },
          verticalAlign: VerticalAlign.CENTER,
          children: [
            cellParagraph(categoryLabel, font, {
              align: AlignmentType.CENTER,
            }),
          ],
        })
      );
    }

    return new TableRow({
      cantSplit: true,
      children: cells,
    });
  });
}

function buildHeaderTable(
  data: JobdeskData,
  metadata: JobdeskMetadata,
  font: string
): Table {
  const logoBytes = metadata.logoDataUrl
    ? dataUrlToUint8Array(metadata.logoDataUrl)
    : null;

  const logoChildren = logoBytes
    ? [
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new ImageRun({
              data: logoBytes,
              transformation: { width: 88, height: 42 },
            }),
          ],
        }),
      ]
    : [
        cellParagraph("Logo", font, {
          align: AlignmentType.CENTER,
          size: 19,
        }),
      ];

  const metaCellPad = { top: 35, bottom: 35, left: 80, right: 80 };

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: GRID_BORDERS,
    rows: [
      new TableRow({
        children: [
          new TableCell({
            rowSpan: 4,
            width: { size: 20, type: WidthType.PERCENTAGE },
            verticalAlign: VerticalAlign.CENTER,
            margins: { top: 60, bottom: 60, left: 60, right: 60 },
            children: logoChildren,
          }),
          new TableCell({
            rowSpan: 2,
            width: { size: 46, type: WidthType.PERCENTAGE },
            verticalAlign: VerticalAlign.CENTER,
            margins: { top: 55, bottom: 55, left: 90, right: 90 },
            children: [
              cellParagraph(
                data.identitas.badan_usaha || metadata.badanUsaha || "Nama Badan Usaha",
                font,
                { bold: true, align: AlignmentType.CENTER, size: 20 }
              ),
            ],
          }),
          new TableCell({
            width: { size: 17, type: WidthType.PERCENTAGE },
            margins: metaCellPad,
            verticalAlign: VerticalAlign.CENTER,
            children: [cellParagraph("Nomor", font, { size: 18 })],
          }),
          new TableCell({
            width: { size: 17, type: WidthType.PERCENTAGE },
            margins: metaCellPad,
            verticalAlign: VerticalAlign.CENTER,
            children: [
              cellParagraph(
                data.identitas.nomor_dokumen || metadata.nomorDokumen || "000/JD-...",
                font,
                { size: 18 }
              ),
            ],
          }),
        ],
      }),
      new TableRow({
        children: [
          new TableCell({
            margins: metaCellPad,
            verticalAlign: VerticalAlign.CENTER,
            children: [cellParagraph("Revisi", font, { size: 18 })],
          }),
          new TableCell({
            margins: metaCellPad,
            verticalAlign: VerticalAlign.CENTER,
            children: [cellParagraph(metadata.revisi || "00", font, { size: 18 })],
          }),
        ],
      }),
      new TableRow({
        children: [
          new TableCell({
            rowSpan: 2,
            verticalAlign: VerticalAlign.CENTER,
            margins: { top: 45, bottom: 45, left: 90, right: 90 },
            children: [
              cellParagraph("JOB DESCRIPTION", font, {
                bold: true,
                italic: true,
                align: AlignmentType.CENTER,
                size: 19,
                after: 15,
              }),
              cellParagraph(
                `(${data.identitas.nama_jabatan || metadata.namaPosisi || "Nama Posisi"})`,
                font,
                {
                  bold: true,
                  align: AlignmentType.CENTER,
                  size: 19,
                }
              ),
            ],
          }),
          new TableCell({
            margins: metaCellPad,
            verticalAlign: VerticalAlign.CENTER,
            children: [cellParagraph("Berlaku Tanggal", font, { size: 18 })],
          }),
          new TableCell({
            margins: metaCellPad,
            verticalAlign: VerticalAlign.CENTER,
            children: [
              cellParagraph(metadata.berlakuTanggal || "31/12/2026", font, { size: 18 }),
            ],
          }),
        ],
      }),
      new TableRow({
        children: [
          new TableCell({
            margins: metaCellPad,
            verticalAlign: VerticalAlign.CENTER,
            children: [cellParagraph("Halaman", font, { size: 18 })],
          }),
          new TableCell({
            margins: metaCellPad,
            verticalAlign: VerticalAlign.CENTER,
            children: [
              new Paragraph({
                spacing: { before: 0, after: 0 },
                children: [
                  new TextRun({ children: [PageNumber.CURRENT], font, size: 18, color: "000000" }),
                  new TextRun({ text: " dari ", font, size: 18, color: "000000" }),
                  new TextRun({ children: [PageNumber.TOTAL_PAGES], font, size: 18, color: "000000" }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });
}

function buildIdentityRow(
  no: string,
  label: string,
  colon: string,
  value: string,
  font: string,
  leftIndent = 0
): TableRow {
  const pad = { top: 28, bottom: 28, left: 40 + leftIndent, right: 40 };
  return new TableRow({
    children: [
      new TableCell({
        width: { size: 5, type: WidthType.PERCENTAGE },
        margins: { top: 28, bottom: 28, left: 260, right: 20 },
        children: [cellParagraph(no, font, { size: 19 })],
      }),
      new TableCell({
        width: { size: 34, type: WidthType.PERCENTAGE },
        margins: pad,
        children: [cellParagraph(label, font, { size: 19 })],
      }),
      new TableCell({
        width: { size: 3, type: WidthType.PERCENTAGE },
        margins: { top: 28, bottom: 28, left: 20, right: 20 },
        children: [cellParagraph(colon, font, { align: AlignmentType.CENTER, size: 19 })],
      }),
      new TableCell({
        width: { size: 58, type: WidthType.PERCENTAGE },
        margins: { top: 28, bottom: 28, left: 40, right: 40 },
        children: [cellParagraph(value, font, { size: 19 })],
      }),
    ],
  });
}

function bulletItem(text: string, font: string, italicMsOffice = false): Paragraph {
  if (italicMsOffice && text.toLowerCase().includes("ms. office")) {
    const idx = text.toLowerCase().indexOf("ms. office");
    const before = text.slice(0, idx);
    const after = text.slice(idx);
    return new Paragraph({
      indent: { left: 720, hanging: 240 },
      spacing: { before: 20, after: 35, line: 235 },
      children: [
        new TextRun({ text: "●  ", font, size: 17, color: "000000" }),
        new TextRun({ text: before, font, size: 19, color: "000000" }),
        new TextRun({ text: after, italics: true, font, size: 19, color: "000000" }),
      ],
    });
  }

  return new Paragraph({
    indent: { left: 720, hanging: 240 },
    spacing: { before: 20, after: 35, line: 235 },
    children: [
      new TextRun({ text: "●  ", font, size: 17, color: "000000" }),
      new TextRun({ text, font, size: 19, color: "000000" }),
    ],
  });
}

export async function exportJobdeskToDocx(params: {
  data: JobdeskData;
  metadata: JobdeskMetadata;
  approval: ApprovalConfig;
  font?: "Arial" | "Calibri" | "Times New Roman";
}): Promise<void> {
  const { data, metadata, approval, font = "Arial" } = params;
  const isLeader = metadata.levelJabatan === "Leader ke atas" && data.wewenang.length > 0;

  // A. IDENTITAS JABATAN (Borderless exact template layout)
  const identitasTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: NONE_BORDERS,
    rows: [
      buildIdentityRow("1", "Nama Jabatan", ":", data.identitas.nama_jabatan || "-", font),
      buildIdentityRow("2", "Divisi", ":", data.identitas.divisi || "-", font),
      buildIdentityRow("3", "Kedudukan Dalam Organisasi", "", "", font),
      buildIdentityRow("", "a.  Atasan Langsung", ":", data.identitas.atasan_langsung || "-", font, 160),
      buildIdentityRow("", "b.  Bawahan Langsung", ":", data.identitas.bawahan_langsung || "-", font, 160),
    ],
  });

  // C. TUGAS DAN TANGGUNG JAWAB (Pure white header, black borders, vertical merge)
  const tugasHeader = new TableRow({
    tableHeader: true,
    children: [
      new TableCell({
        width: { size: 7, type: WidthType.PERCENTAGE },
        margins: { top: 65, bottom: 65, left: 60, right: 60 },
        verticalAlign: VerticalAlign.CENTER,
        children: [cellParagraph("NO", font, { bold: true, align: AlignmentType.CENTER })],
      }),
      new TableCell({
        width: { size: 75, type: WidthType.PERCENTAGE },
        margins: { top: 65, bottom: 65, left: 90, right: 90 },
        verticalAlign: VerticalAlign.CENTER,
        children: [cellParagraph("TANGGUNG JAWAB", font, { bold: true, align: AlignmentType.CENTER })],
      }),
      new TableCell({
        width: { size: 18, type: WidthType.PERCENTAGE },
        margins: { top: 65, bottom: 65, left: 70, right: 70 },
        verticalAlign: VerticalAlign.CENTER,
        children: [cellParagraph("KATEGORI", font, { bold: true, align: AlignmentType.CENTER })],
      }),
    ],
  });

  let counter = 1;
  const tugasRows = buildTugasRows(data.tugas_utama, "Tugas Utama", counter, font);
  counter += Math.max(data.tugas_utama.length, 1);
  const adminRows = buildTugasRows(data.administrasi, "Administrasi", counter, font);
  counter += Math.max(data.administrasi.length, 1);
  const laporanRows = buildTugasRows(data.laporan, "Laporan", counter, font);

  const tugasTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: GRID_BORDERS,
    rows: [tugasHeader, ...tugasRows, ...adminRows, ...laporanRows],
  });

  // D. WEWENANG (Leader ke atas only)
  const wewenangParagraphs: Paragraph[] = isLeader
    ? [
        sectionHeading("D", "WEWENANG", font),
        ...data.wewenang.map(
          (w, idx) =>
            new Paragraph({
              indent: { left: 540, hanging: 240 },
              spacing: { before: 15, after: 35, line: 235 },
              children: [
                new TextRun({ text: `${idx + 1}.  ${w}`, font, size: 19, color: "000000" }),
              ],
            })
        ),
      ]
    : [];

  // E. KUALIFIKASI & KOMPETENSI (Borderless numbered list matching template)
  const qualLetter = isLeader ? "E" : "D";
  const qualMetaRow = (no: string, label: string, value: string, italic = false) =>
    new TableRow({
      children: [
        new TableCell({
          width: { size: 5, type: WidthType.PERCENTAGE },
          margins: { top: 28, bottom: 28, left: 260, right: 20 },
          children: [cellParagraph(no, font, { size: 19 })],
        }),
        new TableCell({
          width: { size: 30, type: WidthType.PERCENTAGE },
          margins: { top: 28, bottom: 28, left: 40, right: 40 },
          children: [cellParagraph(label, font, { italic, size: 19 })],
        }),
        new TableCell({
          width: { size: 3, type: WidthType.PERCENTAGE },
          margins: { top: 28, bottom: 28, left: 20, right: 20 },
          children: [cellParagraph(":", font, { align: AlignmentType.CENTER, size: 19 })],
        }),
        new TableCell({
          width: { size: 62, type: WidthType.PERCENTAGE },
          margins: { top: 28, bottom: 28, left: 40, right: 40 },
          children: [cellParagraph(value, font, { size: 19 })],
        }),
      ],
    });

  // Signature block (Exact template order: label -> italic role -> space -> plain name)
  const signatureTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: NONE_BORDERS,
    rows: [
      new TableRow({
        cantSplit: true,
        children: [
          new TableCell({
            width: { size: 42, type: WidthType.PERCENTAGE },
            margins: { top: 260, bottom: 10, left: 40, right: 40 },
            children: [
              cellParagraph(approval.left.label, font, { align: AlignmentType.CENTER, size: 19 }),
            ],
          }),
          new TableCell({ width: { size: 16, type: WidthType.PERCENTAGE }, children: [new Paragraph({})] }),
          new TableCell({
            width: { size: 42, type: WidthType.PERCENTAGE },
            margins: { top: 260, bottom: 10, left: 40, right: 40 },
            children: [
              cellParagraph(approval.right.label, font, { align: AlignmentType.CENTER, size: 19 }),
            ],
          }),
        ],
      }),
      new TableRow({
        cantSplit: true,
        children: [
          new TableCell({
            margins: { top: 0, bottom: 10, left: 40, right: 40 },
            children: [
              cellParagraph(approval.left.role, font, {
                italic: true,
                align: AlignmentType.CENTER,
                size: 19,
              }),
            ],
          }),
          new TableCell({ children: [new Paragraph({})] }),
          new TableCell({
            margins: { top: 0, bottom: 10, left: 40, right: 40 },
            children: [
              cellParagraph(approval.right.role, font, {
                italic: true,
                align: AlignmentType.CENTER,
                size: 19,
              }),
            ],
          }),
        ],
      }),
      new TableRow({
        cantSplit: true,
        children: [
          new TableCell({ children: [new Paragraph({ spacing: { before: 800, after: 0 } })] }),
          new TableCell({ children: [new Paragraph({})] }),
          new TableCell({ children: [new Paragraph({ spacing: { before: 800, after: 0 } })] }),
        ],
      }),
      new TableRow({
        cantSplit: true,
        children: [
          new TableCell({
            margins: { top: 20, bottom: 20, left: 40, right: 40 },
            children: [
              cellParagraph(approval.left.name, font, {
                align: AlignmentType.CENTER,
                size: 19,
              }),
            ],
          }),
          new TableCell({ children: [new Paragraph({})] }),
          new TableCell({
            margins: { top: 20, bottom: 20, left: 40, right: 40 },
            children: [
              cellParagraph(approval.right.name, font, {
                align: AlignmentType.CENTER,
                size: 19,
              }),
            ],
          }),
        ],
      }),
    ],
  });

  const doc = new Document({
    styles: {
      default: {
        document: {
          run: {
            font,
            size: 19,
            color: "000000",
          },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            size: {
              width: 11906, // A4 210mm
              height: 16838, // A4 297mm
            },
            margin: {
              top: 1700, // ~30mm matching template
              bottom: 1140, // ~20mm
              left: 1140, // ~20mm
              right: 1140, // ~20mm
              header: 420,
              footer: 420,
            },
          },
        },
        headers: {
          default: new Header({
            children: [buildHeaderTable(data, metadata, font)],
          }),
        },
        children: [
          sectionHeading("A", "IDENTITAS JABATAN", font),
          identitasTable,

          sectionHeading("B", "RINGKASAN PEKERJAAN", font),
          new Paragraph({
            alignment: AlignmentType.JUSTIFIED,
            indent: { left: 260 },
            spacing: { before: 10, after: 100, line: 245 },
            children: [
              new TextRun({
                text: data.ringkasan_pekerjaan || "Bertanggung jawab melakukan ...",
                font,
                size: 19,
                color: "000000",
              }),
            ],
          }),

          sectionHeading("C", "TUGAS DAN TANGGUNG JAWAB", font),
          tugasTable,

          ...wewenangParagraphs,

          sectionHeading(qualLetter, "KUALIFIKASI & KOMPETENSI", font),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            borders: NONE_BORDERS,
            rows: [
              qualMetaRow("1.", "Pendidikan", data.kualifikasi.pendidikan || "-"),
              qualMetaRow("2.", "Pengalaman", data.kualifikasi.pengalaman || "-"),
              qualMetaRow("3.", "Standar Fisik & Mental", ""),
            ],
          }),
          bulletItem(data.kualifikasi.standar_fisik_mental || "Sehat jasmani dan rohani", font),

          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            borders: NONE_BORDERS,
            rows: [qualMetaRow("4.", "Soft Skill", "", true)],
          }),
          ...data.kualifikasi.soft_skill.map((s) => bulletItem(s, font)),

          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            borders: NONE_BORDERS,
            rows: [qualMetaRow("5.", "Hard Skill", "", true)],
          }),
          ...data.kualifikasi.hard_skill.map((s) => bulletItem(s, font, true)),

          new Paragraph({ spacing: { before: 160, after: 0 } }),
          signatureTable,
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const safeName = (data.identitas.nama_jabatan || "Jobdesk")
    .replace(/[^a-zA-Z0-9-_]+/g, "_")
    .replace(/^_+|_+$/g, "");
  saveAs(blob, `Jobdesk_${safeName || "Dokumen"}.docx`);
}
