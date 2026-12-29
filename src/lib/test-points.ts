import { calculateTournamentPoints } from "./points";
import { strict as assert } from "node:assert";
import { validateTournamentHistorySubmission } from "./tournament-history-validation";

console.log(
  "District Gold:",
  calculateTournamentPoints({
    tournamentType: "DISTRICT",
    medal: "GOLD",
  })
);

console.log(
  "State Silver:",
  calculateTournamentPoints({
    tournamentType: "STATE",
    medal: "SILVER",
  })
);

console.log(
  "District Bronze:",
  calculateTournamentPoints({
    tournamentType: "DISTRICT",
    medal: "BRONZE",
  })
);

console.log(
  "National Gold:",
  calculateTournamentPoints({
    tournamentType: "NATIONAL",
    medal: "GOLD",
  })
);

console.log(
  "International Bronze:",
  calculateTournamentPoints({
    tournamentType: "INTERNATIONAL",
    medal: "BRONZE",
  })
);

console.log(
  "Invalid:",
  calculateTournamentPoints({
    tournamentType: "UNKNOWN",
    medal: "GOLD",
  })
);

for (const [tournamentType, expectedPoints] of Object.entries({
  DISTRICT: 2,
  STATE: 5,
  NATIONAL: 10,
  INTERNATIONAL: 15,
})) {
  assert.equal(
    calculateTournamentPoints({
      tournamentType,
      medal: "NONE",
    }),
    expectedPoints,
    `${tournamentType} participation points should match the published table`
  );
}

const participationSubmission = {
  tournamentName: "Test tournament",
  tournamentDate: "2020-01-15",
  result: "Participation",
  medal: "NONE",
};

assert.equal(
  validateTournamentHistorySubmission(participationSubmission).success,
  false,
  "A tournament level is required to calculate ranking points"
);
assert.equal(
  validateTournamentHistorySubmission({
    ...participationSubmission,
    tournamentType: "district",
  }).success,
  true,
  "A valid tournament level allows a participation submission"
);
