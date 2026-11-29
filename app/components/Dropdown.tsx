"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";

export type DropdownOption<T extends string | number> = { value: T; label: string };

type Props<T extends string | number> = {
  /** Id of the button; a visible <label htmlFor={id}> names it. */
  id: string;
  /** Id of the visible label, read out together with the chosen value. */
  labelId: string;
  value: T;
  options: DropdownOption<T>[];
  onChange: (value: T) => void;
  className?: string;
};

/**
 * A pill-shaped dropdown whose list fades in, with options that highlight
 * slowly on hover or with the arrow keys. Works like a native select:
 * - click / Enter / Space / ↓ opens it, with the chosen option highlighted
 * - ↑ ↓ Home End move, Enter or Space chooses, Esc or Tab closes
 * - typing a letter jumps to the next option starting with it
 * - clicking outside closes it
 */
export function Dropdown<T extends string | number>({
  id,
  labelId,
  value,
  options,
  onChange,
  className = "",
}: Props<T>) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const selectedIndex = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );
  const optionId = (i: number) => `${listId}-option-${i}`;

  // Close when clicking anywhere else.
  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  // Highlight an option from the keyboard and keep it in view. (Hovering
  // doesn't scroll: scrolling under the mouse would move a different option
  // under it.)
  function moveTo(index: number) {
    setActive(index);
    requestAnimationFrame(() =>
      document.getElementById(optionId(index))?.scrollIntoView({ block: "nearest" }),
    );
  }

  // Move keyboard focus into the list as soon as it's shown, before the next
  // key press can arrive.
  useLayoutEffect(() => {
    if (open) listRef.current?.focus();
  }, [open]);

  function openList() {
    setOpen(true);
    moveTo(selectedIndex);
  }

  function close(returnFocus = true) {
    setOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  }

  function choose(index: number) {
    onChange(options[index].value);
    close();
  }

  function onButtonKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
      event.preventDefault();
      openList();
    }
  }

  function onListKeyDown(event: KeyboardEvent<HTMLUListElement>) {
    const last = options.length - 1;
    const keys: Record<string, () => void> = {
      ArrowDown: () => moveTo(Math.min(last, active + 1)),
      ArrowUp: () => moveTo(Math.max(0, active - 1)),
      Home: () => moveTo(0),
      End: () => moveTo(last),
      Enter: () => choose(active),
      " ": () => choose(active),
      Escape: () => close(),
    };
    if (event.key === "Tab") return close(false);
    if (keys[event.key]) {
      event.preventDefault();
      keys[event.key]();
      return;
    }
    // Type-ahead: jump to the next option starting with the typed character.
    if (event.key.length === 1) {
      const char = event.key.toLowerCase();
      for (let step = 1; step <= options.length; step++) {
        const i = (active + step) % options.length;
        if (options[i].label.toLowerCase().startsWith(char)) {
          moveTo(i);
          break;
        }
      }
    }
  }

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        ref={buttonRef}
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-labelledby={`${labelId} ${id}`}
        data-value={value}
        onClick={() => (open ? close() : openList())}
        onKeyDown={onButtonKeyDown}
        // Space is handled on key down. Without this, choosing an option with
        // Space returns focus here and releasing the key "clicks" the field,
        // reopening the list.
        onKeyUp={(event) => event.key === " " && event.preventDefault()}
        className={`flex w-full items-center justify-between gap-3 rounded-full border bg-paper py-2 pr-3 pl-4 text-left font-medium text-ink shadow-sm transition-colors duration-300 hover:border-sage-300 hover:bg-sage-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean-600 ${
          open ? "border-sage-500 bg-sage-50" : "border-line"
        }`}
      >
        <span>{options[selectedIndex]?.label}</span>
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          className={`size-4 text-muted transition-transform duration-300 ${open ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m5 7.5 5 5 5-5" />
        </svg>
      </button>

      <ul
        ref={listRef}
        id={listId}
        role="listbox"
        tabIndex={-1}
        aria-labelledby={labelId}
        aria-activedescendant={open ? optionId(active) : undefined}
        onKeyDown={onListKeyDown}
        // Fades in over 300ms. It becomes visible at once when opening (so it can
        // take keyboard focus straight away) and hidden only after fading out.
        className={`absolute top-full left-0 z-30 mt-2 max-h-64 min-w-full overflow-auto rounded-2xl border border-line bg-paper p-1.5 shadow-lg focus:outline-none ${
          open
            ? "visible translate-y-0 opacity-100 [transition:opacity_300ms_ease-out,translate_300ms_ease-out]"
            : "invisible -translate-y-1 opacity-0 [transition:opacity_200ms_ease-in,translate_200ms_ease-in,visibility_0s_linear_200ms]"
        }`}
      >
        {options.map((option, i) => {
          const selected = i === selectedIndex;
          return (
            <li
              key={option.value}
              id={optionId(i)}
              role="option"
              data-value={option.value}
              aria-selected={selected}
              // Only a real mouse movement highlights an option, so a resting
              // pointer doesn't take over from the keyboard when the list opens.
              onPointerMove={() => active !== i && setActive(i)}
              onClick={() => choose(i)}
              className={`flex cursor-pointer items-center justify-between gap-4 rounded-full px-3.5 py-1.5 whitespace-nowrap transition-colors duration-500 ease-out ${
                i === active && open ? "bg-sage-100 text-ink" : "text-ink/85"
              } ${selected ? "font-semibold" : ""}`}
            >
              {option.label}
              <span aria-hidden="true" className={`text-sage-600 ${selected ? "" : "invisible"}`}>
                ✓
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
