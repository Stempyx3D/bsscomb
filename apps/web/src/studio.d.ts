import type { storage } from "./persistence";
export function mount(
  store: Awaited<ReturnType<typeof storage>>,
  png: string[],
): void;
