import PDFDocument from "pdfkit";

const BLUE = "#2563EB";
const GREEN = "#059669";
const DARK = "#0F172A";
const GRAY = "#64748B";
const LINE = "#E4ECFC";

const money = (n) => "INR " + Number(n).toLocaleString("en-IN");

// Streams a branded payment receipt PDF.
export function streamReceipt(res, { payment, invoice, student, college }) {
  const doc = new PDFDocument({ size: "A4", margin: 50 });
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="receipt-${payment.reference}.pdf"`);
  doc.pipe(res);

  doc.rect(0, 0, doc.page.width, 90).fill(BLUE);
  doc.fillColor("#FFFFFF").fontSize(22).font("Helvetica-Bold").text("CampusOS", 50, 30);
  doc.fontSize(11).font("Helvetica").text("Fee Payment Receipt", 50, 60);

  // paid badge
  doc.roundedRect(440, 34, 105, 26, 6).fill(GREEN);
  doc.fillColor("#FFFFFF").fontSize(12).font("Helvetica-Bold").text("PAID", 440, 41, { width: 105, align: "center" });

  let y = 120;
  doc.fillColor(GRAY).fontSize(10).font("Helvetica");
  const meta = [
    ["Receipt No", payment.reference],
    ["Date", payment.paidAt],
    ["Student", student?.name || "—"],
    ["Roll No", student?.rollNo || "—"],
    ["College", college?.name || "—"],
    ["Method", (payment.method || "card").toUpperCase()],
  ];
  meta.forEach(([k, v], i) => {
    const col = i % 2;
    const yy = y + Math.floor(i / 2) * 20;
    doc.fillColor(GRAY).text(`${k}:`, 50 + col * 260, yy, { continued: true }).fillColor(DARK).font("Helvetica-Bold").text(`  ${v}`).font("Helvetica");
  });
  y += 78;

  doc.moveTo(50, y).lineTo(545, y).strokeColor(LINE).stroke();
  y += 16;
  doc.fillColor(DARK).fontSize(11).font("Helvetica-Bold").text(invoice?.title || "Tuition Fee", 50, y);
  doc.text(money(payment.amount), 50, y, { width: 495, align: "right" });
  y += 30;
  doc.moveTo(50, y).lineTo(545, y).strokeColor(LINE).stroke();
  y += 16;

  doc.rect(340, y, 205, 44).fill("#ECFDF5");
  doc.fillColor(GRAY).fontSize(9).font("Helvetica").text("AMOUNT PAID", 352, y + 8);
  doc.fillColor(GREEN).fontSize(18).font("Helvetica-Bold").text(money(payment.amount), 352, y + 20);

  doc.fillColor(GRAY).fontSize(8).font("Helvetica").text(
    "This is a system-generated receipt from CampusOS and is valid without a signature.",
    50, 790, { width: 495, align: "center" }
  );

  doc.end();
}
