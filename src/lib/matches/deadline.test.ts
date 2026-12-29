import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  deadlineFrom,
  isDeadlineExpired,
  parseResponseDays,
  responseLimitLabel,
} from "./deadline";

describe("correspondence deadlines", () => {
  it("accepts only the supported response limits", () => {
    assert.equal(parseResponseDays(null), null);
    assert.equal(parseResponseDays("none"), null);
    assert.equal(parseResponseDays(1), 1);
    assert.equal(parseResponseDays("3"), 3);
    assert.equal(parseResponseDays(7), 7);
    assert.equal(parseResponseDays(2), undefined);
  });

  it("expires a limited deadline and leaves unlimited games open", () => {
    const now = new Date("2026-12-29T12:00:00.000Z");
    assert.equal(deadlineFrom(now, null), null);
    const deadline = deadlineFrom(now, 1);
    assert.equal(deadline?.toISOString(), "2026-12-30T12:00:00.000Z");
    assert.equal(isDeadlineExpired(deadline, new Date("2026-12-30T12:00:00.000Z")), true);
    assert.equal(isDeadlineExpired(null, now), false);
    assert.equal(responseLimitLabel(7), "Срок ответа: 7 дней");
  });
});
