import assert from "node:assert/strict";
import test from "node:test";
import { ORIGINAL_RESEARCH_QUESTIONS } from "../src/research/questions.js";

test("original research questions remain verbatim and in their supplied order", () => {
  assert.deepEqual(
    ORIGINAL_RESEARCH_QUESTIONS.map(({ question }) => question),
    [
      "What are the limitations of following the traditional symmetry when confronted with data that does agree with the predictions said symmetries have established.",
      "How is the magnetic multiscale mission benefiting from symmetries and how does it prove symmetry as a constraint?",
      "What is at least one solution that is consistent with how the developers of these symmetries were successful without linear data?",
      "Why is it necessary to develop a different approach when physical symmetry already governs how magnetic fields and plasma behave during magnetic reconnection?",
    ]
  );
});
