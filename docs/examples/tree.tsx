"use client";

import { useState, type ReactNode } from "react";
import { StatusDot } from "../../registry/alterbyte/status";
import { Tree, type TreeNode } from "../../registry/alterbyte/tree";

/** A folder or group. An id is its path, so equal names in two places stay apart. */
const dir = (id: string, ...children: TreeNode[]): TreeNode => ({ id, label: id.split("/").pop()!, children });
const file = (id: string, note?: ReactNode): TreeNode => ({ id, label: id.split("/").pop()!, note });

const servers: TreeNode[] = [
  { id: "jkt", label: "Jakarta", note: 2, children: [{ id: "a1", label: "alpha-01", icon: <StatusDot tone="ok" /> }, { id: "a2", label: "alpha-02", icon: <StatusDot tone="warning" /> }] },
  { id: "sby", label: "Surabaya", note: 1, children: [{ id: "c1", label: "charlie-01", icon: <StatusDot tone="ok" /> }] },
  { id: "bdg", label: "Bandung", note: 2, children: [{ id: "d1", label: "delta-01", icon: <StatusDot tone="ok" /> }, { id: "d2", label: "delta-02", icon: <StatusDot tone="critical" /> }] },
  { id: "mdn", label: "Medan", note: 1, children: [{ id: "e1", label: "echo-01", icon: <StatusDot tone="ok" /> }] },
];

const project: TreeNode[] = [
  dir("src",
    dir("src/app",
      dir("src/app/dashboard",
        dir("src/app/dashboard/hosts", file("src/app/dashboard/hosts/page.tsx"), file("src/app/dashboard/hosts/actions.ts")),
        file("src/app/dashboard/layout.tsx")),
      file("src/app/page.tsx")),
    dir("src/components",
      dir("src/components/ui", file("src/components/ui/button.tsx"), file("src/components/ui/tree.tsx"))),
    dir("src/lib", file("src/lib/db.ts"), file("src/lib/auth.ts"))),
  dir("tests", file("tests/auth.test.ts")),
  file("package.json"),
];

const disk: TreeNode[] = [
  dir("u01",
    dir("u01/app",
      dir("u01/app/oracle",
        dir("u01/app/oracle/admin",
          dir("u01/app/oracle/admin/ERP",
            dir("u01/app/oracle/admin/ERP/adump"),
            dir("u01/app/oracle/admin/ERP/pfile", file("u01/app/oracle/admin/ERP/pfile/init.ora", "2 KB")))),
        dir("u01/app/oracle/oradata",
          dir("u01/app/oracle/oradata/ERP", file("u01/app/oracle/oradata/ERP/system01.dbf", "900 MB"), file("u01/app/oracle/oradata/ERP/users01.dbf", "5 GB"))),
        dir("u01/app/oracle/diag", file("u01/app/oracle/diag/alert_ERP.log", "48 MB")))),
    file("u01/README.txt", "1 KB")),
  dir("backup", dir("backup/rman", file("backup/rman/full_sun.bkp", "12 GB"), file("backup/rman/arch_mon.bkp", "800 MB"))),
];

const objects: TreeNode[] = [
  { id: "erp", label: "ERP-PROD", icon: <StatusDot tone="ok" />, children: [
    dir("erp/Schemas",
      { ...dir("erp/Schemas/FINANCE",
        { ...dir("erp/Schemas/FINANCE/Tables",
          dir("erp/Schemas/FINANCE/Tables/INVOICE",
            dir("erp/Schemas/FINANCE/Tables/INVOICE/Columns", file("erp/ID", "NUMBER"), file("erp/AMOUNT", "NUMBER"), file("erp/DUE_DATE", "DATE")),
            dir("erp/Schemas/FINANCE/Tables/INVOICE/Indexes", file("erp/INVOICE_PK"), file("erp/INVOICE_DUE_IX"))),
          file("erp/PAYMENT")), note: 2 },
        dir("erp/Schemas/FINANCE/Views", file("erp/OPEN_INVOICES"))), note: "2.4 GB" },
      dir("erp/Schemas/HR", dir("erp/Schemas/HR/Tables", file("erp/EMPLOYEE")))),
    dir("erp/Users", file("erp/APP_OWNER"), file("erp/REPORTING")),
  ] },
  { id: "crm", label: "CRM-PROD", icon: <StatusDot tone="warning" />, children: [dir("crm/Schemas")] },
];

function Sample({ title, nodes, start, ...props }: { title: string; nodes: TreeNode[]; start: string; guides?: "indent" | "connectors"; folders?: boolean; searchable?: boolean }) {
  const [selected, setSelected] = useState(start);
  return (
    <figure className="m-0 flex h-96 min-w-0 flex-col border border-[var(--ab-frame)] bg-[var(--ab-surface)]">
      <figcaption className="border-b border-[var(--ab-frame)] px-2 py-1 font-semibold">{title}</figcaption>
      <Tree label={title} nodes={nodes} selected={selected} onSelect={setSelected} {...props} />
    </figure>
  );
}

export default function Example() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <Sample title="Servers" nodes={servers} start="a1" searchable />
      <Sample title="Indent guides" nodes={project} start="src/app/dashboard/hosts/page.tsx" guides="indent" folders searchable />
      <Sample title="Folders and connectors" nodes={disk} start="u01/app/oracle/admin/ERP/pfile/init.ora" guides="connectors" folders searchable />
      <Sample title="Database objects" nodes={objects} start="erp/AMOUNT" guides="connectors" folders searchable />
    </div>
  );
}
