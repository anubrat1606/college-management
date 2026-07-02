import { listNotices } from "../data/store.js";

export function list(req, res) {
  res.json(listNotices(req.user));
}
