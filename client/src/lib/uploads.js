import api from "./api.js";

// Upload a File to /uploads, returns { id, name, size }.
export async function uploadFile(file, kind = "document") {
  const fd = new FormData();
  fd.append("file", file);
  const { data } = await api.post(`/uploads?kind=${kind}`, fd);
  return data;
}

// Download an access-controlled file by id (with auth) and save it.
export async function downloadFile(fileId, name) {
  const res = await api.get(`/files/${fileId}`, { responseType: "blob" });
  const url = URL.createObjectURL(res.data);
  const a = document.createElement("a");
  a.href = url;
  a.download = name || "file";
  a.click();
  URL.revokeObjectURL(url);
}

// public avatar URL (safe for <img src>)
export const avatarUrl = (id) => (id ? `/api/public/avatar/${id}` : null);
