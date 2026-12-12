import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { App } from "./App";

test("uses the supplied copy for the entire disclosure and escapes it", () => {
  const messages = { status: "Prêt", question: "Aide ?", answer: "<test>" };
  const html = renderToStaticMarkup(<App messages={messages} />);
  expect(html).toContain("<p>Prêt</p>");
  expect(html).toContain("<summary>Aide ?</summary>");
  expect(html).toContain("<p>&lt;test&gt;</p>");
});
