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
  TableLayoutType,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
} from "docx";
import { saveAs } from "file-saver";
import type {
  ApprovalConfig,
  ExportFont,
  JobdeskData,
  JobdeskMetadata,
} from "@/types/jobdesk";
import { getImageDimensions, parseItalicSegments } from "@/lib/textFormat";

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

// A4 = 11906 x 16838 twips. L/R margin = 1140 twips (~20mm) => printable width = 9626 twips.
const CONTENT_WIDTH = 9626;
const FONT_SIZE_12PT = 24; // 12pt in Word half-points
const HEADER_COL_WIDTHS = [1925, 4428, 1636, 1637];
const TUGAS_COL_WIDTHS = [625, 7380, 1621]; // ~6.5% | 76.7% | 16.8%
const IDENTITY_COL_WIDTHS = [480, 3250, 260, 5636];
const SIG_COL_WIDTHS = [4043, 1540, 4043];

function fontObj(font: string) {
  return { ascii: font, hAnsi: font, cs: font, eastAsia: font };
}

function dataUrlToUint8Array(dataUrl: string): Uint8Array | null {
  try {
    const parts = dataUrl.split(",");
    if (parts.length < 2) return null;
    const binary = atob(parts[1]);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

function buildTextRuns(
  text: string,
  font: string,
  options: { bold?: boolean; forceItalic?: boolean; size?: number } = {}
): TextRun[] {
  const segments = parseItalicSegments(text || "");
  if (segments.length === 0) {
    return [
      new TextRun({
        text: "",
        font: fontObj(font),
        size: options.size ?? FONT_SIZE_12PT,
        bold: options.bold ?? false,
        italics: options.forceItalic ?? false,
        color: "000000",
      }),
    ];
  }
  return segments.map(
    (seg) =>
      new TextRun({
        text: seg.text,
        font: fontObj(font),
        size: options.size ?? FONT_SIZE_12PT,
        bold: options.bold ?? false,
        italics: options.forceItalic ? true : seg.italic,
        color: "000000",
      })
  );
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
    keepNext?: boolean;
  } = {}
): Paragraph {
  return new Paragraph({
    alignment: options.align || AlignmentType.LEFT,
    keepNext: options.keepNext ?? false,
    spacing: { before: 0, after: options.after ?? 0, line: options.line ?? 255 },
    children: buildTextRuns(text, font, {
      bold: options.bold,
      forceItalic: options.italic,
      size: options.size ?? FONT_SIZE_12PT,
    }),
  });
}

function sectionHeading(letter: string, title: string, font: string): Paragraph {
  return new Paragraph({
    spacing: { before: 220, after: 70 },
    keepNext: true,
    children: [
      new TextRun({
        text: `${letter}.  ${title}`,
        bold: true,
        font: fontObj(font),
        size: FONT_SIZE_12PT,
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
        width: { size: TUGAS_COL_WIDTHS[0], type: WidthType.DXA },
        margins: { top: 60, bottom: 60, left: 65, right: 55 },
        verticalAlign: VerticalAlign.TOP,
        children: [cellParagraph(`${startNo + idx}.`, font, { align: AlignmentType.LEFT })],
      }),
      new TableCell({
        width: { size: TUGAS_COL_WIDTHS[1], type: WidthType.DXA },
        margins: { top: 60, bottom: 60, left: 95, right: 95 },
        verticalAlign: VerticalAlign.TOP,
        children: [cellParagraph(item, font, { align: AlignmentType.JUSTIFIED, line: 250 })],
      }),
    ];

    if (idx === 0) {
      cells.push(
        new TableCell({
          rowSpan: safe.length,
          width: { size: TUGAS_COL_WIDTHS[2], type: WidthType.DXA },
          margins: { top: 60, bottom: 60, left: 60, right: 60 },
          verticalAlign: VerticalAlign.CENTER,
          children: [cellParagraph(categoryLabel, font, { align: AlignmentType.CENTER })],
        })
      );
    }

    return new TableRow({
      cantSplit: true,
      children: cells,
    });
  });
}

async function buildHeaderTable(
  data: JobdeskData,
  metadata: JobdeskMetadata,
  font: string
): Promise<Table> {
  const logoBytes = metadata.logoDataUrl
    ? dataUrlToUint8Array(metadata.logoDataUrl)
    : null;

  let logoChildren: Paragraph[] = [
    cellParagraph("Logo", font, { align: AlignmentType.CENTER }),
  ];

  if (logoBytes && metadata.logoDataUrl) {
    const dims = await getImageDimensions(metadata.logoDataUrl);
    const maxW = 92;
    const maxH = 54;
    const ratio = Math.min(maxW / dims.width, maxH / dims.height, 1);
    logoChildren = [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new ImageRun({
            data: logoBytes,
            transformation: {
              width: Math.max(20, Math.round(dims.width * ratio)),
              height: Math.max(16, Math.round(dims.height * ratio)),
            },
          }),
        ],
      }),
    ];
  }

  const metaCellPad = { top: 35, bottom: 35, left: 75, right: 75 };

  return new Table({
    width: { size: CONTENT_WIDTH, type: WidthType.DXA },
    columnWidths: HEADER_COL_WIDTHS,
    layout: TableLayoutType.FIXED,
    borders: GRID_BORDERS,
    rows: [
      new TableRow({
        children: [
          new TableCell({
            rowSpan: 4,
            width: { size: HEADER_COL_WIDTHS[0], type: WidthType.DXA },
            verticalAlign: VerticalAlign.CENTER,
            margins: { top: 50, bottom: 50, left: 50, right: 50 },
            children: logoChildren,
          }),
          new TableCell({
            rowSpan: 2,
            width: { size: HEADER_COL_WIDTHS[1], type: WidthType.DXA },
            verticalAlign: VerticalAlign.CENTER,
            margins: { top: 45, bottom: 45, left: 75, right: 75 },
            children: [
              cellParagraph(
                data.identitas.badan_usaha || metadata.badanUsaha || "Nama badan Usaha",
                font,
                { bold: true, align: AlignmentType.CENTER }
              ),
            ],
          }),
          new TableCell({
            width: { size: HEADER_COL_WIDTHS[2], type: WidthType.DXA },
            margins: metaCellPad,
            verticalAlign: VerticalAlign.CENTER,
            children: [cellParagraph("Nomor", font)],
          }),
          new TableCell({
            width: { size: HEADER_COL_WIDTHS[3], type: WidthType.DXA },
            margins: metaCellPad,
            verticalAlign: VerticalAlign.CENTER,
            children: [
              cellParagraph(
                data.identitas.nomor_dokumen || metadata.nomorDokumen || "000/JD-...",
                font
              ),
            ],
          }),
        ],
      }),
      new TableRow({
        children: [
          new TableCell({
            width: { size: HEADER_COL_WIDTHS[2], type: WidthType.DXA },
            margins: metaCellPad,
            verticalAlign: VerticalAlign.CENTER,
            children: [cellParagraph("Revisi", font)],
          }),
          new TableCell({
            width: { size: HEADER_COL_WIDTHS[3], type: WidthType.DXA },
            margins: metaCellPad,
            verticalAlign: VerticalAlign.CENTER,
            children: [cellParagraph(metadata.revisi || "00", font)],
          }),
        ],
      }),
      new TableRow({
        children: [
          new TableCell({
            rowSpan: 2,
            width: { size: HEADER_COL_WIDTHS[1], type: WidthType.DXA },
            verticalAlign: VerticalAlign.CENTER,
            margins: { top: 40, bottom: 40, left: 75, right: 75 },
            children: [
              cellParagraph("JOB DESCRIPTION", font, {
                bold: true,
                italic: true,
                align: AlignmentType.CENTER,
                after: 10,
              }),
              cellParagraph(
                `(${data.identitas.nama_jabatan || metadata.namaPosisi || "Nama Posisi"})`,
                font,
                { bold: true, align: AlignmentType.CENTER }
              ),
            ],
          }),
          new TableCell({
            width: { size: HEADER_COL_WIDTHS[2], type: WidthType.DXA },
            margins: metaCellPad,
            verticalAlign: VerticalAlign.CENTER,
            children: [cellParagraph("Berlaku Tanggal", font)],
          }),
          new TableCell({
            width: { size: HEADER_COL_WIDTHS[3], type: WidthType.DXA },
            margins: metaCellPad,
            verticalAlign: VerticalAlign.CENTER,
            children: [cellParagraph(metadata.berlakuTanggal || "31/12/2026", font)],
          }),
        ],
      }),
      new TableRow({
        children: [
          new TableCell({
            width: { size: HEADER_COL_WIDTHS[2], type: WidthType.DXA },
            margins: metaCellPad,
            verticalAlign: VerticalAlign.CENTER,
            children: [cellParagraph("Halaman", font)],
          }),
          new TableCell({
            width: { size: HEADER_COL_WIDTHS[3], type: WidthType.DXA },
            margins: metaCellPad,
            verticalAlign: VerticalAlign.CENTER,
            children: [
              new Paragraph({
                spacing: { before: 0, after: 0 },
                children: [
                  new TextRun({ children: [PageNumber.CURRENT], font: fontObj(font), size: FONT_SIZE_12PT, color: "000000" }),
                  new TextRun({ text: " dari ", font: fontObj(font), size: FONT_SIZE_12PT, color: "000000" }),
                  new TextRun({ children: [PageNumber.TOTAL_PAGES], font: fontObj(font), size: FONT_SIZE_12PT, color: "000000" }),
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
  labelIndent = 0
): TableRow {
  return new TableRow({
    children: [
      new TableCell({
        width: { size: IDENTITY_COL_WIDTHS[0], type: WidthType.DXA },
        margins: { top: 28, bottom: 28, left: 220, right: 20 },
        children: [cellParagraph(no, font)],
      }),
      new TableCell({
        width: { size: IDENTITY_COL_WIDTHS[1], type: WidthType.DXA },
        margins: { top: 28, bottom: 28, left: 40 + labelIndent, right: 40 },
        children: [cellParagraph(label, font)],
      }),
      new TableCell({
        width: { size: IDENTITY_COL_WIDTHS[2], type: WidthType.DXA },
        margins: { top: 28, bottom: 28, left: 10, right: 10 },
        children: [cellParagraph(colon, font, { align: AlignmentType.CENTER })],
      }),
      new TableCell({
        width: { size: IDENTITY_COL_WIDTHS[3], type: WidthType.DXA },
        margins: { top: 28, bottom: 28, left: 40, right: 40 },
        children: [cellParagraph(value, font)],
      }),
    ],
  });
}

function bulletItem(text: string, font: string): Paragraph {
  return new Paragraph({
    indent: { left: 760, hanging: 240 },
    spacing: { before: 15, after: 30, line: 250 },
    children: [
      new TextRun({ text: "●  ", font: fontObj(font), size: 18, color: "000000" }),
      ...buildTextRuns(text, font, { size: FONT_SIZE_12PT }),
    ],
  });
}

export async function exportJobdeskToDocx(params: {
  data: JobdeskData;
  metadata: JobdeskMetadata;
  approval: ApprovalConfig;
  font?: ExportFont;
}): Promise<void> {
  const { data, metadata, approval, font = "Arial Narrow" } = params;
  const isLeader = metadata.levelJabatan === "Leader ke atas" && data.wewenang.length > 0;

  const headerTable = await buildHeaderTable(data, metadata, font);

  const identitasTable = new Table({
    width: { size: CONTENT_WIDTH, type: WidthType.DXA },
    columnWidths: IDENTITY_COL_WIDTHS,
    layout: TableLayoutType.FIXED,
    borders: NONE_BORDERS,
    rows: [
      buildIdentityRow("1", "Nama Jabatan", ":", data.identitas.nama_jabatan || "-", font),
      buildIdentityRow("2", "Divisi", ":", data.identitas.divisi || "-", font),
      buildIdentityRow("3", "Kedudukan Dalam Organisasi", "", "", font),
      buildIdentityRow("", "a.  Atasan Langsung", ":", data.identitas.atasan_langsung || "-", font, 160),
      buildIdentityRow("", "b.  Bawahan Langsung", ":", data.identitas.bawahan_langsung || "-", font, 160),
    ],
  });

  const tugasHeader = new TableRow({
    tableHeader: true,
    children: [
      new TableCell({
        width: { size: TUGAS_COL_WIDTHS[0], type: WidthType.DXA },
        margins: { top: 65, bottom: 65, left: 45, right: 45 },
        verticalAlign: VerticalAlign.CENTER,
        children: [cellParagraph("NO", font, { bold: true, align: AlignmentType.CENTER })],
      }),
      new TableCell({
        width: { size: TUGAS_COL_WIDTHS[1], type: WidthType.DXA },
        margins: { top: 65, bottom: 65, left: 95, right: 95 },
        verticalAlign: VerticalAlign.CENTER,
        children: [cellParagraph("TANGGUNG JAWAB", font, { bold: true, align: AlignmentType.CENTER })],
      }),
      new TableCell({
        width: { size: TUGAS_COL_WIDTHS[2], type: WidthType.DXA },
        margins: { top: 65, bottom: 65, left: 60, right: 60 },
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
    width: { size: CONTENT_WIDTH, type: WidthType.DXA },
    columnWidths: TUGAS_COL_WIDTHS,
    layout: TableLayoutType.FIXED,
    borders: GRID_BORDERS,
    rows: [tugasHeader, ...tugasRows, ...adminRows, ...laporanRows],
  });

  const wewenangParagraphs: Paragraph[] = isLeader
    ? [
        sectionHeading("D", "WEWENANG", font),
        ...data.wewenang.map(
          (w, idx) =>
            new Paragraph({
              indent: { left: 540, hanging: 260 },
              spacing: { before: 15, after: 35, line: 250 },
              alignment: AlignmentType.JUSTIFIED,
              children: [
                new TextRun({ text: `${idx + 1}.  `, font: fontObj(font), size: FONT_SIZE_12PT, color: "000000" }),
                ...buildTextRuns(w, font, { size: FONT_SIZE_12PT }),
              ],
            })
        ),
      ]
    : [];

  const qualLetter = isLeader ? "E" : "D";
  const qualMetaRow = (
    no: string,
    label: string,
    value: string,
    italic = false,
    keepNext = false
  ) =>
    new TableRow({
      cantSplit: true,
      children: [
        new TableCell({
          width: { size: IDENTITY_COL_WIDTHS[0], type: WidthType.DXA },
          margins: { top: 28, bottom: 28, left: 220, right: 20 },
          children: [cellParagraph(no, font, { keepNext })],
        }),
        new TableCell({
          width: { size: IDENTITY_COL_WIDTHS[1], type: WidthType.DXA },
          margins: { top: 28, bottom: 28, left: 40, right: 40 },
          children: [cellParagraph(label, font, { italic, keepNext })],
        }),
        new TableCell({
          width: { size: IDENTITY_COL_WIDTHS[2], type: WidthType.DXA },
          margins: { top: 28, bottom: 28, left: 10, right: 10 },
          children: [cellParagraph(":", font, { align: AlignmentType.CENTER, keepNext })],
        }),
        new TableCell({
          width: { size: IDENTITY_COL_WIDTHS[3], type: WidthType.DXA },
          margins: { top: 28, bottom: 28, left: 40, right: 40 },
          children: [cellParagraph(value, font, { keepNext })],
        }),
      ],
    });

  const signatureTable = new Table({
    width: { size: CONTENT_WIDTH, type: WidthType.DXA },
    columnWidths: SIG_COL_WIDTHS,
    layout: TableLayoutType.FIXED,
    borders: NONE_BORDERS,
    rows: [
      new TableRow({
        cantSplit: true,
        children: [
          new TableCell({
            width: { size: SIG_COL_WIDTHS[0], type: WidthType.DXA },
            margins: { top: 260, bottom: 10, left: 40, right: 40 },
            children: [cellParagraph(approval.left.label, font, { align: AlignmentType.CENTER })],
          }),
          new TableCell({
            width: { size: SIG_COL_WIDTHS[1], type: WidthType.DXA },
            children: [new Paragraph({})],
          }),
          new TableCell({
            width: { size: SIG_COL_WIDTHS[2], type: WidthType.DXA },
            margins: { top: 260, bottom: 10, left: 40, right: 40 },
            children: [cellParagraph(approval.right.label, font, { align: AlignmentType.CENTER })],
          }),
        ],
      }),
      new TableRow({
        cantSplit: true,
        children: [
          new TableCell({
            width: { size: SIG_COL_WIDTHS[0], type: WidthType.DXA },
            margins: { top: 0, bottom: 10, left: 40, right: 40 },
            children: [
              cellParagraph(approval.left.role, font, {
                italic: true,
                align: AlignmentType.CENTER,
              }),
            ],
          }),
          new TableCell({
            width: { size: SIG_COL_WIDTHS[1], type: WidthType.DXA },
            children: [new Paragraph({})],
          }),
          new TableCell({
            width: { size: SIG_COL_WIDTHS[2], type: WidthType.DXA },
            margins: { top: 0, bottom: 10, left: 40, right: 40 },
            children: [
              cellParagraph(approval.right.role, font, {
                italic: true,
                align: AlignmentType.CENTER,
              }),
            ],
          }),
        ],
      }),
      new TableRow({
        cantSplit: true,
        children: [
          new TableCell({
            width: { size: SIG_COL_WIDTHS[0], type: WidthType.DXA },
            children: [new Paragraph({ spacing: { before: 860, after: 0 } })],
          }),
          new TableCell({
            width: { size: SIG_COL_WIDTHS[1], type: WidthType.DXA },
            children: [new Paragraph({})],
          }),
          new TableCell({
            width: { size: SIG_COL_WIDTHS[2], type: WidthType.DXA },
            children: [new Paragraph({ spacing: { before: 860, after: 0 } })],
          }),
        ],
      }),
      new TableRow({
        cantSplit: true,
        children: [
          new TableCell({
            width: { size: SIG_COL_WIDTHS[0], type: WidthType.DXA },
            margins: { top: 20, bottom: 20, left: 40, right: 40 },
            children: [cellParagraph(approval.left.name, font, { align: AlignmentType.CENTER })],
          }),
          new TableCell({
            width: { size: SIG_COL_WIDTHS[1], type: WidthType.DXA },
            children: [new Paragraph({})],
          }),
          new TableCell({
            width: { size: SIG_COL_WIDTHS[2], type: WidthType.DXA },
            margins: { top: 20, bottom: 20, left: 40, right: 40 },
            children: [cellParagraph(approval.right.name, font, { align: AlignmentType.CENTER })],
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
            font: fontObj(font),
            size: FONT_SIZE_12PT,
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
              width: 11906,
              height: 16838,
            },
            margin: {
              top: 2100,
              bottom: 1140,
              left: 1140,
              right: 1140,
              header: 220,
              footer: 220,
            },
          },
        },
        headers: {
          default: new Header({
            children: [headerTable, new Paragraph({ spacing: { before: 0, after: 60 } })],
          }),
        },
        children: [
          sectionHeading("A", "IDENTITAS JABATAN", font),
          identitasTable,

          sectionHeading("B", "RINGKASAN PEKERJAAN", font),
          new Paragraph({
            alignment: AlignmentType.JUSTIFIED,
            indent: { left: 240 },
            spacing: { before: 10, after: 100, line: 260 },
            children: buildTextRuns(
              data.ringkasan_pekerjaan || "Bertanggung jawab melakukan ...",
              font
            ),
          }),

          sectionHeading("C", "TUGAS DAN TANGGUNG JAWAB", font),
          tugasTable,

          ...wewenangParagraphs,

          sectionHeading(qualLetter, "KUALIFIKASI & KOMPETENSI", font),
          new Table({
            width: { size: CONTENT_WIDTH, type: WidthType.DXA },
            columnWidths: IDENTITY_COL_WIDTHS,
            layout: TableLayoutType.FIXED,
            borders: NONE_BORDERS,
            rows: [
              qualMetaRow("1.", "Pendidikan", data.kualifikasi.pendidikan || "-"),
              qualMetaRow("2.", "Pengalaman", data.kualifikasi.pengalaman || "-"),
              qualMetaRow("3.", "Standar Fisik & Mental", "", false, true),
            ],
          }),
          bulletItem(data.kualifikasi.standar_fisik_mental || "Sehat jasmani dan rohani", font),

          new Table({
            width: { size: CONTENT_WIDTH, type: WidthType.DXA },
            columnWidths: IDENTITY_COL_WIDTHS,
            layout: TableLayoutType.FIXED,
            borders: NONE_BORDERS,
            rows: [qualMetaRow("4.", "Soft Skill", "", true, true)],
          }),
          ...data.kualifikasi.soft_skill.map((s) => bulletItem(s, font)),

          new Table({
            width: { size: CONTENT_WIDTH, type: WidthType.DXA },
            columnWidths: IDENTITY_COL_WIDTHS,
            layout: TableLayoutType.FIXED,
            borders: NONE_BORDERS,
            rows: [qualMetaRow("5.", "Hard Skill", "", true, true)],
          }),
          ...data.kualifikasi.hard_skill.map((s) => bulletItem(s, font)),

          new Paragraph({ spacing: { before: 180, after: 0 } }),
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
