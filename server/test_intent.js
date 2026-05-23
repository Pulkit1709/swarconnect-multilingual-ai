/**
 * Intent Engine Verification Script
 * Validates language heuristics, name parsing regex, and intent classification.
 */

import { processQuery } from './services/intentEngine.js';

console.log("====================================================");
console.log("⚙️  Running SwarConnect AI Intent Classification Tests...");
console.log("====================================================");

const testCases = [
  {
    input: "Namaste, my name is Raju",
    expectedIntent: "introducing_name",
    expectedName: "Raju",
    desc: "Greeting and English name intro"
  },
  {
    input: "Naa peru Ramesh garu",
    expectedIntent: "introducing_name",
    expectedName: "Ramesh",
    desc: "Telugu name intro"
  },
  {
    input: "Mera naam Priya hai",
    expectedIntent: "introducing_name",
    expectedName: "Priya",
    desc: "Hindi name intro"
  },
  {
    input: "Mujhe software demo kavali",
    expectedIntent: "demo",
    desc: "Asking for product demo (Hinglish/Telugu-mix)"
  },
  {
    input: "Price entha coordinate chestara?",
    expectedIntent: "pricing",
    desc: "Inquiring price (Telugu-English)"
  },
  {
    input: "Appointment timing slot book karo",
    expectedIntent: "booking",
    desc: "Booking request"
  },
  {
    input: "Thank you ji, dhanyavadhamulu",
    expectedIntent: "thanking",
    desc: "Thanking (Hinglish/Telugu-mix)"
  },
  {
    input: "phir milenge, vellostha bye",
    expectedIntent: "goodbye",
    desc: "Farewell phrases"
  }
];

let failed = false;
let context = {};

testCases.forEach((tc, idx) => {
  const result = processQuery(tc.input, context);
  context = result.updatedContext; // Carry context over (representing sequential dialog session)

  console.log(`Test #${idx + 1}: ${tc.desc}`);
  console.log(`💬 Input: "${tc.input}"`);
  console.log(`🤖 Bot response: "${result.responseText}"`);
  console.log(`🎯 Intent: [${result.intent}] (Expected: [${tc.expectedIntent}])`);
  if (tc.expectedName) {
    console.log(`👤 Name: [${context.userName}] (Expected: [${tc.expectedName}])`);
  }
  
  const intentMatch = result.intent === tc.expectedIntent;
  const nameMatch = !tc.expectedName || context.userName === tc.expectedName;

  if (intentMatch && nameMatch) {
    console.log("✅ PASS\n");
  } else {
    console.log("❌ FAIL\n");
    failed = true;
  }
});

console.log("====================================================");
if (!failed) {
  console.log("🎉 SUCCESS: All intent classifier test cases passed!");
} else {
  console.log("⚠️  FAILURE: Some test cases did not pass. Check matching keywords.");
  process.exit(1);
}
console.log("====================================================");
