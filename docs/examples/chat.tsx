"use client";

import { useState } from "react";
import { Avatar } from "../../registry/alterbyte/avatar";
import { Button } from "../../registry/alterbyte/button";
import { Attachment, Message, MessageScroller } from "../../registry/alterbyte/chat";
import { InputGroup } from "../../registry/alterbyte/form";
import { Marker } from "../../registry/alterbyte/item-list";

export default function Example() {
  const [sent, setSent] = useState<string[]>([]);
  return (
    <div className="flex h-96 flex-col gap-ab-gap">
      <MessageScroller label="Incident 42" className="border border-ab-line">
        <Marker variant="separator">Today</Marker>
        <Message author="Budi" time="09:12" avatar={<Avatar name="Budi Santoso" />}>db-02 stopped answering. The log is attached.</Message>
        <Attachment name="db-02.log" size="24 KB" />
        <Message author="You" time="09:14" own>Looking at it now.</Message>
        {sent.map((text, i) => <Message key={i} author="You" own>{text}</Message>)}
      </MessageScroller>
      <form onSubmit={(e) => {
        e.preventDefault();
        const field = e.currentTarget.elements.namedItem("text") as HTMLInputElement;
        if (field.value.trim()) setSent([...sent, field.value]);
        field.value = "";
      }}>
        <InputGroup name="text" aria-label="Message" placeholder="Write a message" autoComplete="off" end={<Button type="submit" variant="primary">Send</Button>} />
      </form>
    </div>
  );
}
