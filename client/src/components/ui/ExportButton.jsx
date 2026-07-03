import { Download } from "lucide-react";
import { Button } from "./index.jsx";
import { downloadCsv } from "../../lib/csv.js";

// Small "Export CSV" button. Pass the column defs and the rows to export.
export default function ExportButton({ filename, columns, rows, label = "Export CSV" }) {
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => downloadCsv(filename, columns, rows)}
      disabled={!rows?.length}
    >
      <Download size={15} /> {label}
    </Button>
  );
}
