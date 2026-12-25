import {
  AlignmentType,
  BorderStyle,
  Document,
  Header,
  Footer,
  Packer,
  PageNumber,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
} from "docx";
import { saveAs } from "file-saver";
import type { ApprovalConfig, JobdeskData, LevelJabatan } from "@/types/jobdesk";

const DARK_BORDER = { style: BorderStyle.SINGLE, size: 4, color: "1E293B" };
const LIGHT_BORDER = { style: BorderStyle.SINGLE, size: 4, color: "CBD5E1" };
const NO_BORDER = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };

const TABLE_BORDERS = {
  top: DARK_BORDER,
  bottom: DARK_BORDER,
  left: DARK_BORDER,
  right: DARK_BORDER,
  insideHorizontal: LIGHT_BORDER,
  insideVertical: LIGHT_BORDER,
};

const CELL_PADDING = {
  top: 80,
  bottom: 80,
  left: 120,
  right: 120,
};

function sectionTitle(text: string, font: string): Paragraph {
  return new Paragraph({
    spacing: { before: 220, after: 80 },
    keepNext: true,
    children: [
      new TextRun({
        text,
        bold: true,
        size: 21, // 10.5pt
        font,
        color: "0F172A",
      }),
    ],
  });
}

function makeTextCell(
  text: string,
  font: string,
  options: {
    bold?: boolean;
    fill?: string;
    color?: string;
    align?: (typeof AlignmentType)[keyof typeof AlignmentType];
    widthPercent?: number;
    rowSpan?: number;
    columnSpan?: number;
    size?: number;
    verticalAlign?: (typeof VerticalAlign)[keyof typeof VerticalAlign];
  } = {}
): TableCell {
  return new TableCell({
    rowSpan: options.rowSpan,
    columnSpan: options.columnSpan,
    width: options.widthPercent
      ? { size: options.widthPercent, type: WidthType.PERCENTAGE }
      : undefined,
    shading: options.fill
      ? { fill: options.fill, type: ShadingType.CLEAR, color: "auto" }
      : undefined,
    verticalAlign: options.verticalAlign || VerticalAlign.CENTER,
    margins: CELL_PADDING,
    children: [
      new Paragraph({
        alignment: options.align || AlignmentType.LEFT,
        spacing: { after: 0, line: 260 },
        children: [
          new TextRun({
            text,
            bold: options.bold ?? false,
            font,
            size: options.size ?? 19, // 9.5pt formal compact table
            color: options.color ?? "1E293B",
          }),
        ],
      }),
    ],
  });
}

function buildCategoryRows(
  items: string[],
  categoryLabel: string,
  startNumber: number,
  font: string
): TableRow[] {
  const safeItems = items.length > 0 ? items : ["-"];
  return safeItems.map((item, idx) => {
    const cells: TableCell[] = [
      makeTextCell(String(startNumber + idx), font, {
        align: AlignmentType.CENTER,
        widthPercent: 7,
        verticalAlign: VerticalAlign.TOP,
      }),
      makeTextCell(item, font, {
        align: AlignmentType.LEFT,
        widthPercent: 71,
        verticalAlign: VerticalAlign.TOP,
      }),
    ];

    if (idx === 0) {
      cells.push(
        makeTextCell(categoryLabel, font, {
          bold: true,
          align: AlignmentType.CENTER,
          widthPercent: 22,
          fill: "F1F5F9",
          rowSpan: safeItems.length,
          verticalAlign: VerticalAlign.CENTER,
        })
      );
    }

    return new TableRow({
      cantSplit: true,
      children: cells,
    });
  });
}

export async function exportJobdeskToDocx(params: {
  data: JobdeskData;
  levelJabatan: LevelJabatan;
  approval: ApprovalConfig;
  font?: "Arial" | "Calibri" | "Times New Roman";
}): Promise<void> {
  const { data, levelJabatan, approval, font = "Arial" } = params;
  const isLeader = levelJabatan === "Leader ke atas" && data.wewenang.length > 0;

  // 1. IDENTITAS JABATAN table
  const identitasRows: TableRow[] = [
    new TableRow({
      children: [
        makeTextCell("1.", font, { bold: true, widthPercent: 6, align: AlignmentType.CENTER }),
        makeTextCell("Nama Jabatan", font, { bold: true, widthPercent: 32, fill: "F8FAFC" }),
        makeTextCell(data.identitas.nama_jabatan || "-", font, { widthPercent: 62, bold: true }),
      ],
    }),
    new TableRow({
      children: [
        makeTextCell("2.", font, { bold: true, widthPercent: 6, align: AlignmentType.CENTER }),
        makeTextCell("Divisi", font, { bold: true, widthPercent: 32, fill: "F8FAFC" }),
        makeTextCell(data.identitas.divisi || "-", font, { widthPercent: 62 }),
      ],
    }),
    new TableRow({
      children: [
        makeTextCell("3.", font, {
          bold: true,
          widthPercent: 6,
          align: AlignmentType.CENTER,
          rowSpan: 2,
          verticalAlign: VerticalAlign.CENTER,
        }),
        makeTextCell("Kedudukan Dalam Organisasi", font, {
          bold: true,
          widthPercent: 32,
          fill: "F8FAFC",
          rowSpan: 2,
          verticalAlign: VerticalAlign.CENTER,
        }),
        new TableCell({
          width: { size: 62, type: WidthType.PERCENTAGE },
          margins: CELL_PADDING,
          children: [
            new Paragraph({
              spacing: { after: 40 },
              children: [
                new TextRun({ text: "Atasan Langsung: ", bold: true, font, size: 19, color: "1E293B" }),
                new TextRun({ text: data.identitas.atasan_langsung || "-", font, size: 19, color: "1E293B" }),
              ],
            }),
          ],
        }),
      ],
    }),
    new TableRow({
      children: [
        new TableCell({
          width: { size: 62, type: WidthType.PERCENTAGE },
          margins: CELL_PADDING,
          children: [
            new Paragraph({
              spacing: { after: 0 },
              children: [
                new TextRun({ text: "Bawahan Langsung: ", bold: true, font, size: 19, color: "1E293B" }),
                new TextRun({ text: data.identitas.bawahan_langsung || "-", font, size: 19, color: "1E293B" }),
              ],
            }),
          ],
        }),
      ],
    }),
  ];

  const identitasTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: TABLE_BORDERS,
    rows: identitasRows,
  });

  // 3. TUGAS DAN TANGGUNG JAWAB table with vertical merge on KATEGORI
  const tugasRows: TableRow[] = [
    new TableRow({
      tableHeader: true,
      children: [
        makeTextCell("NO", font, {
          bold: true,
          fill: "0F172A",
          color: "FFFFFF",
          align: AlignmentType.CENTER,
          widthPercent: 7,
        }),
        makeTextCell("TANGGUNG JAWAB", font, {
          bold: true,
          fill: "0F172A",
          color: "FFFFFF",
          align: AlignmentType.CENTER,
          widthPercent: 71,
        }),
        makeTextCell("KATEGORI", font, {
          bold: true,
          fill: "0F172A",
          color: "FFFFFF",
          align: AlignmentType.CENTER,
          widthPercent: 22,
        }),
      ],
    }),
  ];

  let counter = 1;
  tugasRows.push(...buildCategoryRows(data.tugas_utama, "Tugas Utama", counter, font));
  counter += Math.max(data.tugas_utama.length, 1);

  tugasRows.push(...buildCategoryRows(data.administrasi, "Administrasi", counter, font));
  counter += Math.max(data.administrasi.length, 1);

  tugasRows.push(...buildCategoryRows(data.laporan, "Laporan", counter, font));

  const tugasTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: TABLE_BORDERS,
    rows: tugasRows,
  });

  // 4. WEWENANG (conditional)
  const wewenangElements: (Paragraph | Table)[] = [];
  if (isLeader) {
    wewenangElements.push(sectionTitle("4. WEWENANG", font));
    wewenangElements.push(
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: TABLE_BORDERS,
        rows: [
          new TableRow({
            tableHeader: true,
            children: [
              makeTextCell("NO", font, {
                bold: true,
                fill: "0F172A",
                color: "FFFFFF",
                align: AlignmentType.CENTER,
                widthPercent: 7,
              }),
              makeTextCell("URAIAN WEWENANG", font, {
                bold: true,
                fill: "0F172A",
                color: "FFFFFF",
                align: AlignmentType.CENTER,
                widthPercent: 93,
              }),
            ],
          }),
          ...data.wewenang.map(
            (item, idx) =>
              new TableRow({
                cantSplit: true,
                children: [
                  makeTextCell(String(idx + 1), font, {
                    align: AlignmentType.CENTER,
                    widthPercent: 7,
                  }),
                  makeTextCell(item, font, { widthPercent: 93 }),
                ],
              })
          ),
        ],
      })
    );
  }

  // 5. KUALIFIKASI & KOMPETENSI
  const kualifikasiNumber = isLeader ? "5" : "4";
  const bulletParagraphs = (items: string[]): Paragraph[] =>
    (items.length > 0 ? items : ["-"]).map(
      (item) =>
        new Paragraph({
          spacing: { after: 30, line: 250 },
          children: [
            new TextRun({
              text: `•  ${item}`,
              font,
              size: 19,
              color: "1E293B",
            }),
          ],
        })
    );

  const kualifikasiTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: TABLE_BORDERS,
    rows: [
      new TableRow({
        cantSplit: true,
        children: [
          makeTextCell("Pendidikan", font, { bold: true, fill: "F8FAFC", widthPercent: 30 }),
          makeTextCell(data.kualifikasi.pendidikan || "-", font, { widthPercent: 70 }),
        ],
      }),
      new TableRow({
        cantSplit: true,
        children: [
          makeTextCell("Pengalaman", font, { bold: true, fill: "F8FAFC", widthPercent: 30 }),
          makeTextCell(data.kualifikasi.pengalaman || "-", font, { widthPercent: 70 }),
        ],
      }),
      new TableRow({
        cantSplit: true,
        children: [
          makeTextCell("Standar Fisik & Mental", font, {
            bold: true,
            fill: "F8FAFC",
            widthPercent: 30,
          }),
          makeTextCell(
            data.kualifikasi.standar_fisik_mental || "Sehat jasmani dan rohani",
            font,
            { widthPercent: 70 }
          ),
        ],
      }),
      new TableRow({
        cantSplit: true,
        children: [
          makeTextCell("Soft Skill", font, {
            bold: true,
            fill: "F8FAFC",
            widthPercent: 30,
            verticalAlign: VerticalAlign.TOP,
          }),
          new TableCell({
            width: { size: 70, type: WidthType.PERCENTAGE },
            margins: CELL_PADDING,
            children: bulletParagraphs(data.kualifikasi.soft_skill),
          }),
        ],
      }),
      new TableRow({
        cantSplit: true,
        children: [
          makeTextCell("Hard Skill", font, {
            bold: true,
            fill: "F8FAFC",
            widthPercent: 30,
            verticalAlign: VerticalAlign.TOP,
          }),
          new TableCell({
            width: { size: 70, type: WidthType.PERCENTAGE },
            margins: CELL_PADDING,
            children: bulletParagraphs(data.kualifikasi.hard_skill),
          }),
        ],
      }),
    ],
  });

  // 6. Signature Block (no visible borders)
  const signatureTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: NO_BORDER,
      bottom: NO_BORDER,
      left: NO_BORDER,
      right: NO_BORDER,
      insideHorizontal: NO_BORDER,
      insideVertical: NO_BORDER,
    },
    rows: [
      new TableRow({
        cantSplit: true,
        children: [
          new TableCell({
            width: { size: 50, type: WidthType.PERCENTAGE },
            margins: { top: 120, bottom: 40, left: 60, right: 60 },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 900 },
                children: [
                  new TextRun({ text: approval.left.label, font, size: 19, color: "334155" }),
                ],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 20 },
                children: [
                  new TextRun({
                    text: approval.left.name,
                    bold: true,
                    underline: {},
                    font,
                    size: 20,
                    color: "0F172A",
                  }),
                ],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({ text: approval.left.role, font, size: 18, color: "475569" }),
                ],
              }),
            ],
          }),
          new TableCell({
            width: { size: 50, type: WidthType.PERCENTAGE },
            margins: { top: 120, bottom: 40, left: 60, right: 60 },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 900 },
                children: [
                  new TextRun({ text: approval.right.label, font, size: 19, color: "334155" }),
                ],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 20 },
                children: [
                  new TextRun({
                    text: approval.right.name,
                    bold: true,
                    underline: {},
                    font,
                    size: 20,
                    color: "0F172A",
                  }),
                ],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({ text: approval.right.role, font, size: 18, color: "475569" }),
                ],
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
            size: 20,
            color: "1E293B",
          },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            size: {
              width: 11906, // A4 width in twips (210mm)
              height: 16838, // A4 height in twips (297mm)
            },
            margin: {
              top: 900,
              bottom: 900,
              left: 950,
              right: 950,
            },
          },
        },
        headers: {
          default: new Header({
            children: [
              new Table({
                width: { size: 100, type: WidthType.PERCENTAGE },
                borders: {
                  top: DARK_BORDER,
                  bottom: DARK_BORDER,
                  left: DARK_BORDER,
                  right: DARK_BORDER,
                  insideHorizontal: LIGHT_BORDER,
                  insideVertical: DARK_BORDER,
                },
                rows: [
                  new TableRow({
                    children: [
                      new TableCell({
                        width: { size: 62, type: WidthType.PERCENTAGE },
                        margins: { top: 80, bottom: 80, left: 120, right: 120 },
                        verticalAlign: VerticalAlign.CENTER,
                        children: [
                          new Paragraph({
                            spacing: { after: 20 },
                            children: [
                              new TextRun({
                                text: (data.identitas.badan_usaha || "PERUSAHAAN").toUpperCase(),
                                bold: true,
                                font,
                                size: 22,
                                color: "0F172A",
                              }),
                            ],
                          }),
                          new Paragraph({
                            children: [
                              new TextRun({
                                text: "DESKRIPSI JABATAN (JOB DESCRIPTION)",
                                bold: true,
                                font,
                                size: 17,
                                color: "475569",
                              }),
                            ],
                          }),
                        ],
                      }),
                      new TableCell({
                        width: { size: 38, type: WidthType.PERCENTAGE },
                        margins: { top: 80, bottom: 80, left: 120, right: 120 },
                        shading: { fill: "F8FAFC", type: ShadingType.CLEAR, color: "auto" },
                        verticalAlign: VerticalAlign.CENTER,
                        children: [
                          new Paragraph({
                            spacing: { after: 20 },
                            children: [
                              new TextRun({ text: "No. Dokumen: ", bold: true, font, size: 17, color: "475569" }),
                              new TextRun({
                                text: data.identitas.nomor_dokumen || "-",
                                bold: true,
                                font,
                                size: 18,
                                color: "0F172A",
                              }),
                            ],
                          }),
                          new Paragraph({
                            children: [
                              new TextRun({ text: "Level: ", bold: true, font, size: 17, color: "475569" }),
                              new TextRun({ text: levelJabatan, font, size: 17, color: "1E293B" }),
                            ],
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({
                    text: `${data.identitas.badan_usaha || "Dokumen Resmi Perusahaan"}  |  Halaman `,
                    font,
                    size: 16,
                    color: "64748B",
                  }),
                  new TextRun({
                    children: [PageNumber.CURRENT],
                    font,
                    size: 16,
                    color: "64748B",
                  }),
                  new TextRun({ text: " dari ", font, size: 16, color: "64748B" }),
                  new TextRun({
                    children: [PageNumber.TOTAL_PAGES],
                    font,
                    size: 16,
                    color: "64748B",
                  }),
                ],
              }),
            ],
          }),
        },
        children: [
          sectionTitle("1. IDENTITAS JABATAN", font),
          identitasTable,
          sectionTitle("2. RINGKASAN PEKERJAAN", font),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            borders: TABLE_BORDERS,
            rows: [
              new TableRow({
                cantSplit: true,
                children: [
                  new TableCell({
                    margins: { top: 100, bottom: 100, left: 140, right: 140 },
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.JUSTIFIED,
                        spacing: { line: 270, after: 0 },
                        children: [
                          new TextRun({
                            text: data.ringkasan_pekerjaan || "-",
                            font,
                            size: 19,
                            color: "1E293B",
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
          sectionTitle("3. TUGAS DAN TANGGUNG JAWAB", font),
          tugasTable,
          ...wewenangElements,
          sectionTitle(`${kualifikasiNumber}. KUALIFIKASI & KOMPETENSI`, font),
          kualifikasiTable,
          new Paragraph({
            spacing: { before: 320, after: 40 },
            keepNext: true,
            children: [
              new TextRun({
                text: "PENGESAHAN DOKUMEN",
                bold: true,
                size: 19,
                font,
                color: "0F172A",
              }),
            ],
          }),
          signatureTable,
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const safeName = (data.identitas.nama_jabatan || "Jobdesk")
    .replace(/[^a-zA-Z0-9-_]+/g, "_")
    .replace(/^_+|_+$/g, "");
  const fileName = `Jobdesk_${safeName || "Dokumen"}.docx`;
  saveAs(blob, fileName);
}
