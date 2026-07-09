import { listNotices } from "../data/store.js";

export async function list(req, res) {
  res.json(await listNotices(req.user));
}
