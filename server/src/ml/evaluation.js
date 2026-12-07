// Model Evaluation Module: Accuracy, Precision, Recall, F1-Score, Confusion Matrix
// Directly implements the candidate model evaluation pipeline from Slide 10 & 11

export function evaluateModel(model, X_test, y_test) {
  const y_pred = model.predict(X_test);
  const numClasses = 3;
  const labels = ['Needs Improvement', 'Core / Tier 2', 'Dream / Tier 1'];

  // 1. Build Confusion Matrix [actual][predicted]
  const matrix = Array.from({ length: numClasses }, () => new Array(numClasses).fill(0));
  for (let i = 0; i < y_test.length; i++) {
    const actual = y_test[i];
    const pred = y_pred[i];
    matrix[actual][pred]++;
  }

  // 2. Accuracy
  let correct = 0;
  for (let c = 0; c < numClasses; c++) {
    correct += matrix[c][c];
  }
  const accuracy = Number(((correct / y_test.length) * 100).toFixed(2));

  // 3. Class-wise and Macro Precision, Recall, F1
  const classMetrics = [];
  let sumPrecision = 0;
  let sumRecall = 0;
  let sumF1 = 0;

  for (let c = 0; c < numClasses; c++) {
    const tp = matrix[c][c];
    let fp = 0;
    let fn = 0;

    for (let r = 0; r < numClasses; r++) {
      if (r !== c) fp += matrix[r][c];
    }
    for (let col = 0; col < numClasses; col++) {
      if (col !== c) fn += matrix[c][col];
    }

    const precision = tp + fp > 0 ? tp / (tp + fp) : 0;
    const recall = tp + fn > 0 ? tp / (tp + fn) : 0;
    const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;

    classMetrics.push({
      classIndex: c,
      className: labels[c],
      truePositives: tp,
      falsePositives: fp,
      falseNegatives: fn,
      support: tp + fn,
      precision: Number((precision * 100).toFixed(2)),
      recall: Number((recall * 100).toFixed(2)),
      f1Score: Number((f1 * 100).toFixed(2))
    });

    sumPrecision += precision;
    sumRecall += recall;
    sumF1 += f1;
  }

  const macroPrecision = Number(((sumPrecision / numClasses) * 100).toFixed(2));
  const macroRecall = Number(((sumRecall / numClasses) * 100).toFixed(2));
  const macroF1 = Number(((sumF1 / numClasses) * 100).toFixed(2));

  return {
    modelName: model.name,
    accuracy,
    macroPrecision,
    macroRecall,
    macroF1,
    confusionMatrix: matrix,
    labels,
    classMetrics,
    totalEvaluated: y_test.length
  };
}

export function splitTrainTest(data, testRatio = 0.25) {
  const shuffled = [...data].sort(() => Math.random() - 0.5);
  const splitIdx = Math.floor(shuffled.length * (1 - testRatio));
  return {
    train: shuffled.slice(0, splitIdx),
    test: shuffled.slice(splitIdx)
  };
}
