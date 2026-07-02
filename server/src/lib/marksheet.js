import PDFDocument from "pdfkit";

const BLUE = "#2563EB";
const DARK = "#0F172A";
const GRAY = "#64748B";
const LINE = "#E4ECFC";

// Streams a branded marksheet/transcript PDF to the Express response.
export function streamMarksheet(res, { student, college, department, rows, cgpa, totalCredits }) {
  const doc = new PDFDocument({ size: "A4", margin: 50 });
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="marksheet-${student.rollNo || student.id}.pdf"`);
  doc.pipe(res);

  // ---- header band ----
  doc.rect(0, 0, doc.page.width, 90).fill(BLUE);
  doc.fillColor("#FFFFFF").fontSize(22).font("Helvetica-Bold").text("CampusOS", 50, 30);
  doc.fontSize(11).font("Helvetica").text("Kalinga State University", 50, 58);
  doc.fontSize(9).text("Official Statement of Grades", 50, 74);

  // ---- student block ----
  let y = 120;
  doc.fillColor(DARK).fontSize(16).font("Helvetica-Bold").text(student.name, 50, y);
  y += 24;
  doc.fontSize(10).font("Helvetica").fillColor(GRAY);
  const meta = [
    ["Roll No", student.rollNo || "—"],
    ["Programme", department?.name || "—"],
    ["College", college?.name || "—"],
    ["Admission Year", String(student.admissionYear || "—")],
  ];
  meta.forEach(([k, v], i) => {
    const col = i % 2;
    const yy = y + Math.floor(i / 2) * 18;
    doc.fillColor(GRAY).text(`${k}:`, 50 + col * 260, yy, { continued: true }).fillColor(DARK).text(`  ${v}`);
  });
  y += 54;

  // ---- table header ----
  doc.moveTo(50, y).lineTo(545, y).strokeColor(LINE).stroke();
  y += 10;
  doc.fontSize(9).font("Helvetica-Bold").fillColor(GRAY);
  const cols = [
    { x: 50, w: 70, label: "CODE" },
    { x: 120, w: 230, label: "COURSE" },
    { x: 350, w: 60, label: "CREDITS", align: "right" },
    { x: 410, w: 60, label: "GRADE", align: "right" },
    { x: 470, w: 75, label: "POINTS", align: "right" },
  ];
  cols.forEach((c) => doc.text(c.label, c.x, y, { width: c.w, align: c.align || "left" }));
  y += 16;
  doc.moveTo(50, y).lineTo(545, y).strokeColor(LINE).stroke();
  y += 8;

  // ---- rows ----
  doc.font("Helvetica").fontSize(10).fillColor(DARK);
  rows.forEach((r) => {
    if (y > 740) { doc.addPage(); y = 60; }
    doc.fillColor(DARK).fontSize(9).text(r.code || "—", 50, y, { width: 70 });
    doc.text(r.title || "—", 120, y, { width: 230 });
    doc.text(String(r.credits ?? "—"), 350, y, { width: 60, align: "right" });
    doc.font("Helvetica-Bold").text(r.grade || "—", 410, y, { width: 60, align: "right" });
    doc.font("Helvetica").text(String(r.points ?? "—"), 470, y, { width: 75, align: "right" });
    y += 18;
  });

  // ---- summary ----
  y += 6;
  doc.moveTo(50, y).lineTo(545, y).strokeColor(LINE).stroke();
  y += 14;
  doc.rect(350, y - 4, 195, 46).fill("#F1F5FD");
  doc.fillColor(GRAY).fontSize(9).font("Helvetica").text("TOTAL CREDITS", 362, y + 2);
  doc.fillColor(DARK).fontSize(13).font("Helvetica-Bold").text(String(totalCredits), 362, y + 14);
  doc.fillColor(GRAY).fontSize(9).font("Helvetica").text("CGPA", 470, y + 2);
  doc.fillColor(BLUE).fontSize(16).font("Helvetica-Bold").text(cgpa, 470, y + 12);

  // ---- footer ----
  doc.fillColor(GRAY).fontSize(8).font("Helvetica").text(
    "This is a system-generated statement from CampusOS and does not require a signature.",
    50, 790, { width: 495, align: "center" }
  );

  doc.end();
}
