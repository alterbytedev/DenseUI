"use client";

import { DataGrid } from "../../registry/alterbyte/data-grid";
import { LocaleProvider } from "../../registry/alterbyte/locale";

// Outside the component, so the words are not a new object on every render.
const indonesian = {
  "Filter {label}": "Saring {label}", "Filter rows...": "Saring baris...", "Columns": "Kolom", "{n} rows": "{n} baris", "{label}, table": "{label}, tabel",
};

export default function Example() {
  return (
    <LocaleProvider locale="id-ID" messages={indonesian}>
      <div className="flex h-48 flex-col">
        <DataGrid label="Hosts" rowId={(h) => h.id} rows={[{ id: "db-01", size: 12500 }, { id: "db-02", size: 9800 }]}
          columns={[{ id: "id", header: "Host", value: (h) => h.id }, { id: "size", header: "Ukuran", align: "end", value: (h) => h.size, cell: (h) => h.size.toLocaleString("id-ID") }]} />
      </div>
    </LocaleProvider>
  );
}
