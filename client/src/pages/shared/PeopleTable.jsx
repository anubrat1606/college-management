import { Users, GraduationCap } from "lucide-react";
import { useFetch } from "../../lib/useFetch.js";
import PageHeader from "../../components/ui/PageHeader.jsx";
import { Card, DataTable, Skeleton, Badge } from "../../components/ui/index.jsx";
import ExportButton from "../../components/ui/ExportButton.jsx";
import { initials } from "../../lib/format.js";

// Reusable roster for students / faculty. `kind` = "students" | "faculty".
export default function PeopleTable({ kind, title, subtitle }) {
  const { data, loading } = useFetch(`/${kind}`);
  const isStudents = kind === "students";

  const columns = [
    { key: "name", header: "Name", sortable: true, sortValue: (r) => r.name, render: (r) => (
      <div className="flex items-center gap-3">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-secondary/15 text-secondary text-xs font-semibold">{initials(r.name)}</span>
        <div><p className="font-medium">{r.name}</p><p className="text-xs text-muted-fg">{r.email}</p></div>
      </div>
    )},
    isStudents
      ? { key: "rollNo", header: "Roll No", mono: true, render: (r) => <Badge>{r.rollNo}</Badge> }
      : { key: "title", header: "Designation", render: (r) => r.title || (r.role === "hod" ? "Head of Dept" : "Faculty") },
    { key: "departmentName", header: "Department", render: (r) => r.departmentName || "—" },
    isStudents
      ? { key: "semester", header: "Semester", align: "right", mono: true }
      : { key: "collegeName", header: "College", render: (r) => r.collegeName || "—" },
  ];

  return (
    <div>
      <PageHeader
        title={title}
        subtitle={subtitle}
        action={
          <ExportButton
            filename={kind}
            rows={data}
            columns={
              isStudents
                ? [
                    { header: "Name", value: (r) => r.name },
                    { header: "Email", value: (r) => r.email },
                    { header: "Roll No", value: (r) => r.rollNo },
                    { header: "Department", value: (r) => r.departmentName },
                    { header: "Semester", value: (r) => r.semester },
                  ]
                : [
                    { header: "Name", value: (r) => r.name },
                    { header: "Email", value: (r) => r.email },
                    { header: "Designation", value: (r) => r.title || (r.role === "hod" ? "Head of Dept" : "Faculty") },
                    { header: "Department", value: (r) => r.departmentName },
                    { header: "College", value: (r) => r.collegeName },
                  ]
            }
          />
        }
      />
      <Card className="p-0 overflow-hidden">
        {loading ? (
          <div className="space-y-2 p-5">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>
        ) : (
          <DataTable
            columns={columns}
            rows={data}
            searchable
            pageSize={8}
            searchPlaceholder={`Search ${kind} by name, email${isStudents ? ", roll no" : ""}…`}
            empty={{ title: `No ${kind} found`, icon: isStudents ? GraduationCap : Users }}
          />
        )}
      </Card>
    </div>
  );
}
