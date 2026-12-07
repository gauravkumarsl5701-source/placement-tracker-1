// Historical Student Placement Dataset & Feature Engineering
// Based on BIT Mesra & Engineering Placements Data Patterns

export function generateHistoricalDataset(numSamples = 350) {
  const records = [];

  for (let i = 0; i < numSamples; i++) {
    // 1. Synthesize diverse student preparation signals
    const cgpa = Number((6.0 + Math.random() * 3.9).toFixed(2)); // 6.0 to 9.9
    const dsaSolved = Math.floor(Math.random() * 450); // 0 to 450 problems
    const dsaConsistency = Number((Math.random() * 0.95 + 0.05).toFixed(2)); // 0.05 to 1.0
    const coreSubjectCompletion = Math.min(100, Math.floor(Math.random() * 85 + (cgpa > 8.0 ? 25 : 10))); // 10% to 100%
    const projectCount = Math.floor(Math.random() * 6); // 0 to 5 projects
    const mockRating = Number((4.0 + Math.random() * 5.8).toFixed(1)); // 4.0 to 9.8
    const aptitudeScore = Math.floor(Math.random() * 50 + 50); // 50 to 100
    const contestRating = Math.floor(1100 + Math.random() * 850); // 1100 to 1950
    const hardProblemsSolved = Math.floor(dsaSolved * (Math.random() * 0.25));

    // 2. Derive ground truth placement outcome:
    // 0: Needs Improvement / Low
    // 1: Core / Tier-2 Placed
    // 2: Dream / Super Dream Tier-1 Placed
    const compositeIndex = (
      (cgpa / 10) * 20 +
      Math.min(30, (dsaSolved / 350) * 30) +
      (dsaConsistency * 10) +
      (coreSubjectCompletion / 100) * 15 +
      (Math.min(4, projectCount) / 4) * 10 +
      ((mockRating / 10) * 15)
    );

    let outcome = 0;
    if (compositeIndex >= 72 && cgpa >= 7.5 && dsaSolved >= 200) {
      outcome = 2; // Dream / Super Dream (Google, Microsoft, Amazon)
    } else if (compositeIndex >= 48 && cgpa >= 6.5) {
      outcome = 1; // Core / Tier-2
    } else {
      outcome = 0; // Needs Improvement
    }

    records.push({
      id: i + 1,
      cgpa,
      dsaSolved,
      dsaConsistency,
      coreSubjectCompletion,
      projectCount,
      mockRating,
      aptitudeScore,
      contestRating,
      hardProblemsSolved,
      compositeIndex: Number(compositeIndex.toFixed(1)),
      outcome // 0, 1, 2
    });
  }

  return records;
}

// Global cached dataset
export let historicalData = generateHistoricalDataset(400);

export function resetDataset(count = 400) {
  historicalData = generateHistoricalDataset(count);
  return historicalData;
}
