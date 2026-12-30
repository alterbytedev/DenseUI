import { CodeBlock } from "../../registry/alterbyte/code-block";

export default function Example() {
  return (
    <div className="flex flex-col gap-ab-gap">
      <CodeBlock title="slow.sql" lineNumbers highlight={[3]} code={"select host, count(*)\nfrom sessions\nwhere state = 'active'\ngroup by host;"} />
      <CodeBlock title="postgresql.conf" diff code={" shared_buffers = 8GB\n-max_connections = 100\n+max_connections = 200"} />
    </div>
  );
}
