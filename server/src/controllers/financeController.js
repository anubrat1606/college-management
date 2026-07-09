import {
  getStudentInvoices,
  getInvoice,
  payInvoice,
  getPayment,
  financeSummary,
  listInvoices,
  findUserById,
  getCollege,
} from "../data/store.js";
import { streamReceipt } from "../lib/receipt.js";

// GET /api/me/invoices — student's own invoices
export async function myInvoices(req, res) {
  res.json(await getStudentInvoices(req.user.id));
}

// POST /api/invoices/:id/pay — student pays own invoice (mock gateway)
export async function pay(req, res) {
  const inv = await getInvoice(req.params.id);
  if (!inv) return res.status(404).json({ error: "Invoice not found" });
  if (inv.studentId !== req.user.id) return res.status(403).json({ error: "Not your invoice" });
  if (inv.status === "paid") return res.status(400).json({ error: "Invoice already paid" });
  const payment = await payInvoice(inv.id, { method: req.body?.method || "card" });
  res.status(201).json({ payment, invoice: await getInvoice(inv.id) });
}

// GET /api/payments/:id/receipt.pdf
export async function receipt(req, res) {
  const payment = await getPayment(req.params.id);
  if (!payment) return res.status(404).json({ error: "Payment not found" });
  const invoice = await getInvoice(payment.invoiceId);
  const student = await findUserById(payment.studentId);
  // scope: student can only fetch own; admins scoped by college
  const u = req.user;
  const allowed =
    (u.role === "student" && payment.studentId === u.id) ||
    u.role === "university" ||
    (u.role === "college" && invoice?.collegeId === u.collegeId);
  if (!allowed) return res.status(403).json({ error: "Receipt outside your scope" });
  streamReceipt(res, { payment, invoice, student, college: await getCollege(invoice?.collegeId) });
}

// GET /api/finance — role-scoped rollup (college/university/hod)
export async function summary(req, res) {
  res.json(await financeSummary(req.user));
}

// GET /api/invoices — scoped invoice list (admins)
export async function invoices(req, res) {
  res.json(await listInvoices(req.user));
}
