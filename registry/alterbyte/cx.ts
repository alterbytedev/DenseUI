export const cx = (...names: Array<string | false | null | undefined>) => names.filter(Boolean).join(" ");

/** For a select: it counts a mouse click as visible focus, so this marks focus that came from the pointer. */
export const pointerFocus = {
  onPointerDown: (e: { currentTarget: HTMLElement }) => { e.currentTarget.dataset.pointer = ""; },
  onKeyDown: (e: { currentTarget: HTMLElement }) => { delete e.currentTarget.dataset.pointer; },
  onBlur: (e: { currentTarget: HTMLElement }) => { delete e.currentTarget.dataset.pointer; },
};
