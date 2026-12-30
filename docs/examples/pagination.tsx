"use client";

import { useState } from "react";
import { Pagination } from "../../registry/alterbyte/pagination";

export default function Example() {
  const [page, setPage] = useState(1);
  return (
    <div className="flex flex-col gap-ab-gap">
      <Pagination page={page} pages={24} onPageChange={setPage} />
      <span role="status">Page {page} of 24</span>
    </div>
  );
}
