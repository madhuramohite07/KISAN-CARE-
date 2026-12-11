/*
 * Broad rule-based indicators only. These thresholds are not an ICAR
 * certification, laboratory interpretation or crop-specific fertilizer plan.
 */
function analyzeSoil({ ph, nitrogen, phosphorus, potassium, moisture }) {
  const recommendations = [];
  let score = 100;

  let phNote = "Within this tool's broad pH range";
  if (ph < 5.5) {
    score -= 22;
    phNote = "Below this tool's broad pH range";
    recommendations.push({
      title: "Confirm soil acidity with a local expert",
      detail: "This pH is below the tool's broad reference range. Confirm the laboratory method, crop, and amendment plan with a qualified local agronomist before applying anything.",
    });
  } else if (ph < 6.2) {
    score -= 10;
    phNote = "Slightly below this tool's broad pH range";
  } else if (ph > 8.4) {
    score -= 22;
    phNote = "Above this tool's broad pH range";
    recommendations.push({
      title: "Confirm soil alkalinity with a local expert",
      detail: "This pH is above the tool's broad reference range. Do not apply an amendment based on this screen; confirm the laboratory report and treatment with a qualified local agronomist.",
    });
  } else if (ph > 7.6) {
    score -= 10;
    phNote = "Slightly above this tool's broad pH range";
  }

  if (nitrogen < 200) {
    score -= 20;
    recommendations.push({
      title: "Review nitrogen result with the lab",
      detail: "The entered nitrogen value is below this tool's broad reference range. Fertilizer needs depend on crop, soil, sampling and test method; confirm the dose with the lab or a qualified agronomist.",
    });
  } else if (nitrogen < 280) {
    score -= 10;
  }

  if (phosphorus < 10) {
    score -= 18;
    recommendations.push({
      title: "Review phosphorus result with the lab",
      detail: "The entered phosphorus value is below this tool's broad reference range. Confirm a crop-specific plan with the lab or a qualified agronomist before applying fertilizer.",
    });
  } else if (phosphorus < 22) {
    score -= 8;
  }

  if (potassium < 110) {
    score -= 16;
    recommendations.push({
      title: "Review potassium result with the lab",
      detail: "The entered potassium value is below this tool's broad reference range. Confirm a crop-specific plan with the lab or a qualified agronomist before applying fertilizer.",
    });
  } else if (potassium < 160) {
    score -= 6;
  }

  if (moisture < 25) {
    score -= 12;
    recommendations.push({
      title: "Check field moisture conditions",
      detail: "The entered moisture value is low for this tool's broad range. Interpret it with the sampling depth, soil texture, irrigation conditions and laboratory method.",
    });
  } else if (moisture > 75) {
    score -= 10;
    recommendations.push({
      title: "Check drainage and sampling conditions",
      detail: "The entered moisture value is high for this tool's broad range. Confirm the field conditions and measurement method before making a change.",
    });
  }

  if (recommendations.length === 0) {
    recommendations.push({
      title: "No broad threshold was crossed",
      detail: "This rule-based screen did not flag an entered value. Follow the full laboratory report and crop-specific guidance; this is not a soil diagnosis.",
    });
  }

  score = Math.max(25, Math.min(98, Math.round(score)));
  const status =
    score >= 85
      ? "Within broad reference ranges"
      : score >= 70
        ? "Review with lab"
        : "Needs expert review";

  const nLabel = nitrogen < 200 ? "Below broad range" : nitrogen < 280 ? "Near lower broad range" : "Within broad range";
  const pLabel = phosphorus < 10 ? "Below broad range" : phosphorus < 22 ? "Near lower broad range" : "Within broad range";
  const kLabel = potassium < 110 ? "Below broad range" : potassium < 240 ? "Within broad range" : "Above broad range";
  const verdict =
    phNote + " (pH " + ph + "); N " + nLabel + " (" + nitrogen + " kg/ha), " +
    "P " + pLabel + " (" + phosphorus + " kg/ha), K " + kLabel + " (" + potassium + " kg/ha).";

  return { healthScore: score, status, verdict, recommendations };
}

module.exports = { analyzeSoil };
