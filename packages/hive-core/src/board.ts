import type { SpeciesId } from "@bsscomb/game-data";

export type Column = "A" | "B" | "C" | "D" | "E";
export type SlotId = `${Column}${1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10}`;
export interface Slot {
  readonly id: SlotId;
  readonly index: number;
  readonly x: number;
  readonly y: number;
}
export const slots: readonly Slot[] = Array.from({ length: 50 }, (_, index) => {
  const x = index % 5,
    row = 10 - Math.floor(index / 5);
  return {
    index,
    id: ("ABCDE"[x] + String(row)) as SlotId,
    x,
    y: 2 * row + (x % 2),
  };
});
export function slotAt(x: number, y: number) {
  const row = (y - (x % 2)) / 2;
  if (
    Number.isInteger(x) &&
    x >= 0 &&
    x < 5 &&
    Number.isInteger(row) &&
    row >= 1 &&
    row <= 10
  )
    return slots[(10 - row) * 5 + x];
}
export type InstanceId = `${string}/${number}`;
export interface Instance {
  readonly id: InstanceId;
  readonly speciesId: SpeciesId;
  readonly gifted?: boolean;
  readonly level?: number;
  readonly energy?: number;
  readonly notes?: string;
  readonly mutation?: { type: string; roll?: number };
  readonly locks: {
    position: boolean;
    replacement: boolean;
    attributes: boolean;
  };
}
export interface Hive {
  readonly title: string;
  readonly catalogRevision: string;
  readonly mode: "standard" | "sandbox";
  readonly cells: readonly (InstanceId | null)[];
  readonly roster: readonly Instance[];
}
