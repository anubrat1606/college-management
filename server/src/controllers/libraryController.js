import {
  listBooks,
  getBook,
  createBook,
  updateBook,
  deleteBook,
  issueBook,
  returnLoan,
  getStudentLoans,
  listLoans,
  logActivity,
} from "../data/store.js";

// GET /api/books — catalog (scoped to college; university sees all)
export function list(req, res) {
  res.json(listBooks(req.user));
}

// POST /api/books — college adds a book to its catalog
export function create(req, res) {
  const { title } = req.body || {};
  if (!title) return res.status(400).json({ error: "title is required" });
  const book = createBook({ ...req.body, collegeId: req.user.collegeId });
  logActivity(req.user, "added a library book", book.title);
  res.status(201).json(book);
}

export function update(req, res) {
  const book = getBook(req.params.id);
  if (!book) return res.status(404).json({ error: "Book not found" });
  if (book.collegeId !== req.user.collegeId) return res.status(403).json({ error: "Book outside your college" });
  res.json(updateBook(req.params.id, req.body || {}));
}

export function remove(req, res) {
  const book = getBook(req.params.id);
  if (!book) return res.status(404).json({ error: "Book not found" });
  if (book.collegeId !== req.user.collegeId) return res.status(403).json({ error: "Book outside your college" });
  deleteBook(req.params.id);
  res.status(204).end();
}

// POST /api/books/:id/issue — student borrows
export function issue(req, res) {
  const book = getBook(req.params.id);
  if (!book) return res.status(404).json({ error: "Book not found" });
  if (book.collegeId !== req.user.collegeId) return res.status(403).json({ error: "Book outside your college" });
  const result = issueBook(req.params.id, req.user);
  if (result.error) return res.status(400).json({ error: result.error });
  res.status(201).json(result.loan);
}

// POST /api/loans/:id/return — student returns
export function returnBook(req, res) {
  const updated = returnLoan(req.params.id, req.user.id);
  if (!updated) return res.status(400).json({ error: "Could not return this loan" });
  res.json(updated);
}

// GET /api/me/loans — student's borrowed books
export function myLoans(req, res) {
  res.json(getStudentLoans(req.user.id));
}

// GET /api/loans — college/university loans overview
export function loans(req, res) {
  res.json(listLoans(req.user));
}
