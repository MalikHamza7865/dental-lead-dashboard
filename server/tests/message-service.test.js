const test = require("node:test");
const assert = require("node:assert/strict");

const {
  renderMessage,
  replacePlaceholders,
} = require("../services/messageService");

test("replacePlaceholders supports both single and double brace tokens", () => {
  const output = replacePlaceholders("Hello {clinicName} / {{doctorName}}", {
    clinicName: "Smile Hub",
    doctorName: "Ali",
  });

  assert.equal(output, "Hello Smile Hub / Ali");
});

test("renderMessage renders friendly template with injected values", () => {
  const message = renderMessage({
    clinicName: "Smile Hub",
    doctorName: "Ali",
    area: "DHA",
    serviceType: "Website Design",
    tone: "Friendly",
  });

  assert.match(message, /Smile Hub/);
  assert.match(message, /Ali/);
  assert.match(message, /Website Design/);
});
