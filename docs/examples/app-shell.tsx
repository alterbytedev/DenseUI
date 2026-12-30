import { AppBody, AppHeader, AppShell, Main, Sidebar, StatusBar } from "../../registry/alterbyte/app-shell";

export default function Example() {
  return (
    <AppShell>
      <AppHeader><b>My console</b></AppHeader>
      <AppBody>
        <Sidebar title="Resources" aria-label="Resources">...</Sidebar>
        <Main>...</Main>
      </AppBody>
      <StatusBar><span role="status">Ready</span></StatusBar>
    </AppShell>
  );
}
