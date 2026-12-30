"use client";

import { useState } from "react";
import { SettingRow, SettingsGroup, SettingsLayout } from "../../registry/alterbyte/settings";
import { Switch } from "../../registry/alterbyte/switch";

export default function Example() {
  const [section, setSection] = useState("general");
  return (
    <SettingsLayout sections={[{ id: "general", label: "General" }, { id: "alerts", label: "Alerts" }]} current={section} onSelect={setSection}>
      <SettingsGroup title="Updates">
        <SettingRow label="Update automatically" hint="Every 15 seconds"><Switch defaultChecked /></SettingRow>
      </SettingsGroup>
    </SettingsLayout>
  );
}
