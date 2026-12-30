// app/hosts/page.tsx: a Server Component reads the query from the address and fetches one page.
import { Suspense } from "react";
import { findHosts } from "./data";
import HostTable from "./host-table";
import { readQuery } from "./query";

type Search = Promise<Record<string, string | string[] | undefined>>;

async function Hosts({ searchParams }: { searchParams: Search }) {
  const query = readQuery(await searchParams);
  const { rows, total } = await findHosts(query);
  return <HostTable rows={rows} total={total} query={query} />;
}

export default function Page({ searchParams }: { searchParams: Search }) {
  return (
    <main className="ab-root flex h-dvh flex-col">
      <h1 className="m-0 px-2 font-semibold">Hosts</h1>
      <Suspense fallback={<p className="px-2">Loading...</p>}>
        <Hosts searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
