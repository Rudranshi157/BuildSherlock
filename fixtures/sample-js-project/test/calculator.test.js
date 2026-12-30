import test from "node:test";
import assert from "node:assert";

import { add, subtract } from "../src/calculator.js";

test("addition works correctly", () => {
    assert.strictEqual(add(10, 20), 30);
});

test("subtraction works correctly", () => {
    assert.strictEqual(subtract(10, 5), 10);
});