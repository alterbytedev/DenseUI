import { Field, Textarea } from "../../registry/alterbyte/form";

export default function Example() {
  return (
    <Field label="Change note" hint="Say why, for the audit log.">
      <Textarea defaultValue="Raise the connection limit for the month-end run." />
    </Field>
  );
}
