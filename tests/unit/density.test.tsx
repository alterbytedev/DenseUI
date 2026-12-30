import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DensityProvider, DensitySwitch, useDensity } from "../../registry/alterbyte/density";

const Show = () => <output>{useDensity().density}</output>;
const shown = () => screen.getByRole("status").textContent;

describe("DensityProvider", () => {
  afterEach(() => vi.restoreAllMocks());

  it("starts ultra, or at defaultDensity", () => {
    const { unmount } = render(<DensityProvider><Show /></DensityProvider>);
    expect(shown()).toBe("ultra");
    unmount();
    render(<DensityProvider defaultDensity="comfortable"><Show /></DensityProvider>);
    expect(shown()).toBe("comfortable");
  });

  it("changes, sets data-density and remembers", async () => {
    const { container, unmount } = render(<DensityProvider><DensitySwitch /><Show /></DensityProvider>);
    await userEvent.selectOptions(screen.getByLabelText("Density"), "comfortable");
    expect(shown()).toBe("comfortable");
    expect(container.firstChild).toHaveAttribute("data-density", "comfortable");
    unmount();
    render(<DensityProvider><Show /></DensityProvider>);
    expect(shown()).toBe("comfortable");
  });

  it("ignores a saved value it does not know", () => {
    localStorage.setItem("ab-density", "huge");
    render(<DensityProvider><Show /></DensityProvider>);
    expect(shown()).toBe("ultra");
  });

  it("follows a change made in another tab", () => {
    render(<DensityProvider><Show /></DensityProvider>);
    act(() => {
      localStorage.setItem("ab-density", "ultra");
      window.dispatchEvent(new StorageEvent("storage", { key: "ab-density" }));
    });
    expect(shown()).toBe("ultra");
  });

  it("still switches when storage is blocked", async () => {
    const blocked = () => { throw new DOMException("blocked", "SecurityError"); };
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(blocked);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(blocked);
    render(<DensityProvider storageKey="blocked"><DensitySwitch /><Show /></DensityProvider>);
    await userEvent.selectOptions(screen.getByLabelText("Density"), "ultra");
    expect(shown()).toBe("ultra");
  });

  it("renders on the server with the default density", () => {
    expect(renderToString(<DensityProvider><Show /></DensityProvider>)).toContain('data-density="ultra"');
  });

  it("explains a missing provider", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Show />)).toThrow("inside <DensityProvider>");
  });
});
