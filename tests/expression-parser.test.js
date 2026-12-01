import assert from "node:assert/strict";
import test from "node:test";
import { compileExpression } from "../src/physics/expression-parser.js";

test("evaluates supported functions, constants, and named parameters", () => {
  const evaluate = compileExpression(
    "A*sin(k*x) + epsilon*sin(3*k*x) + sqrt(4) + log(e) + min(2, 3)",
    ["A", "k", "epsilon"]
  );
  const value = evaluate({ A: 2, k: 1, epsilon: 0.5, x: Math.PI / 2 });
  assert.ok(Math.abs(value - 6.5) < 1e-12);
});

test("respects standard unary and right-associative power precedence", () => {
  assert.equal(compileExpression("-2^2")(), -4);
  assert.equal(compileExpression("2^3^2")(), 512);
  assert.equal(compileExpression("2^-2")(), 0.25);
});

test("rejects unsupported symbols, functions, characters, and JavaScript", () => {
  assert.throws(() => compileExpression("x + window"), /Unsupported symbol/);
  assert.throws(() => compileExpression("foo(x)"), /Unsupported function/);
  assert.throws(() => compileExpression("x; alert(1)"), /Unsupported character/);
  assert.throws(() => compileExpression("x.constructor"), /Unsupported character/);
});

test("reports invalid operations and missing or nonfinite parameter values", () => {
  assert.throws(() => compileExpression("1 / (x - 1)")({ x: 1 }), /Division by zero/);
  assert.throws(() => compileExpression("sqrt(x)")({ x: -1 }), /nonnegative/);
  assert.throws(() => compileExpression("log(x)")({ x: 0 }), /positive/);
  assert.throws(() => compileExpression("A", ["A"])(), /No value was provided/);
  assert.throws(() => compileExpression("A", ["A"])({ A: Infinity }), /finite number/);
  assert.throws(() => compileExpression("1e308 * 1e308")(), /non-finite/);
});

test("bounds source length, parser nesting, and parameter identifiers", () => {
  assert.throws(() => compileExpression("1".repeat(513)), /characters or fewer/);
  assert.throws(() => compileExpression("(".repeat(34) + "x" + ")".repeat(34)), /nesting/);
  assert.throws(() => compileExpression("A", ["sin"]), /reserved parameter/);
  assert.throws(() => compileExpression("A", ["A", "A"]), /Duplicate parameter/);
});
