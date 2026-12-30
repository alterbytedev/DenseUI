"use client";

import { Tab, TabList, TabPanel, Tabs } from "../../registry/alterbyte/tabs";

export default function Example() {
  return (
    <Tabs framed defaultValue="sessions">
      <TabList aria-label="Details"><Tab value="sessions">Sessions</Tab><Tab value="locks">Lock waits</Tab><Tab value="off" disabled>Disabled</Tab></TabList>
      <TabPanel value="sessions"><p className="p-ab-pad">118 sessions</p></TabPanel>
      <TabPanel value="locks"><p className="p-ab-pad">4 lock waits</p></TabPanel>
    </Tabs>
  );
}
