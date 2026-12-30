import { Avatar, AvatarGroup } from "../../registry/alterbyte/avatar";

export default function Example() {
  return (
    <div className="flex items-center gap-4">
      <Avatar name="Siti Rahma" />
      <AvatarGroup aria-label="On call">
        <Avatar name="Budi Santoso" />
        <Avatar name="Dewi Lestari" />
        <Avatar name="Agus Wijaya" />
      </AvatarGroup>
    </div>
  );
}
