import { expect, test } from "vitest";
import { frameWriter, inflate } from "./localFrames";
test("Record reuse, append, closure, recovery and legacy workspace loading", () => {
  const make = () => ({
    state: { n: 1 },
    log: [{ n: 1 }],
    history: [{ n: 0 }],
    redo: [],
  });
  const a = make(),
    b = make(),
    ws = { docs: [a, b], closed: [] as (typeof a)[] };
  const pack = frameWriter(),
    one = pack(ws),
    raw = JSON.stringify(ws);
  expect(JSON.parse(inflate(one, one.records))).toEqual(ws);
  expect(inflate({ raw }, new Map())).toEqual(raw);
  expect(frameWriter(one)(JSON.parse(raw))).toEqual(one);
  a.log.unshift({ n: 2 });
  a.history.push(a.state);
  a.state = { n: 2 };
  const two = pack(ws);
  expect(two.parts!.slice(2)).toEqual(one.parts!.slice(2));
  expect(two.parts![0]).not.toBe(one.parts![0]);
  expect(JSON.parse(inflate(one, one.records))).toEqual(JSON.parse(raw));
  ws.closed.push(ws.docs.pop()!);
  const three = pack(ws);
  expect(JSON.parse(inflate(three, three.records))).toEqual(ws);
  three.records.delete(three.parts![0]!);
  expect(inflate(three, three.records)).toBe("");
});
