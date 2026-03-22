// Scoring engine — transparent, explainable calculations for property evaluation

type Property = Record<string, any>;
type Preferences = Record<string, any>;

export function computeTrueMonthlyCost(p: Property): number | null {
  const rent = p.monthly_rent;
  if (rent == null) return null;
  return (
    Number(rent) +
    Number(p.vaad_bayit ?? 0) +
    Number(p.arnona_bimonthly ?? 0) / 2 +
    Number(p.electricity_estimate ?? 0) +
    Number(p.water_gas_estimate ?? 0) +
    Number(p.parking_cost ?? 0)
  );
}

export function computeCostPerSqm(trueCost: number | null, sizeSqm: number | null): number | null {
  if (trueCost == null || !sizeSqm) return null;
  return Math.round((trueCost / Number(sizeSqm)) * 100) / 100;
}

export function computeWithinBudgetStatus(trueCost: number | null, maxBudget: number | null): string | null {
  if (trueCost == null || maxBudget == null) return null;
  if (trueCost <= maxBudget) return "במסגרת התקציב";
  if (trueCost <= maxBudget * 1.1) return "גבולי";
  return "מעל התקציב";
}

export function computeWinterScore(p: Property): number | null {
  let score = 50; // baseline
  let factors = 0;

  if (p.has_heating === true) { score += 15; factors++; }
  else if (p.has_heating === false) { score -= 15; factors++; }

  if (p.double_glazed_windows === true) { score += 12; factors++; }
  else if (p.double_glazed_windows === false) { score -= 8; factors++; }

  if (p.insulation_quality === "good" || p.insulation_quality === "טוב") { score += 10; factors++; }
  else if (p.insulation_quality === "poor" || p.insulation_quality === "גרוע") { score -= 12; factors++; }

  if (p.hot_water_speed_rating != null) {
    score += (Number(p.hot_water_speed_rating) - 3) * 5;
    factors++;
  }

  if (p.ventilation_rating != null) {
    score += (Number(p.ventilation_rating) - 3) * 4;
    factors++;
  }

  if (p.boiler_type === "solar_electric" || p.boiler_type === "שמש+חשמל") { score += 5; factors++; }

  if (factors === 0) return null;
  return Math.max(0, Math.min(100, Math.round(score)));
}

export function computeFamilyScore(p: Property): number | null {
  let score = 50;
  let factors = 0;

  if (p.has_mamad === true) { score += 12; factors++; }
  else if (p.has_mamad === false) { score -= 10; factors++; }

  if (p.has_elevator === true) { score += 8; factors++; }
  else if (p.has_elevator === false && Number(p.floor ?? 0) > 2) { score -= 10; factors++; }

  if (p.steps_to_entrance != null) {
    score += Number(p.steps_to_entrance) > 10 ? -8 : Number(p.steps_to_entrance) <= 3 ? 5 : 0;
    factors++;
  }

  if (p.has_bathtub === true) { score += 5; factors++; }
  if (p.has_bars === true) { score += 6; factors++; }

  if (p.quiet_rating != null) {
    score += (Number(p.quiet_rating) - 3) * 4;
    factors++;
  }

  if (p.park_nearby === true) { score += 6; factors++; }
  if (p.schools_nearby === true) { score += 6; factors++; }
  if (p.safe_balcony === true) { score += 5; factors++; }
  else if (p.safe_balcony === false) { score -= 5; factors++; }

  if (factors === 0) return null;
  return Math.max(0, Math.min(100, Math.round(score)));
}

export function computeRiskScore(p: Property, redFlagCount: number, redFlags?: any[]): number {
  let score = 10; // baseline low risk

  // Red flags contribution
  score += redFlagCount * 8;
  if (redFlags) {
    const criticalCount = redFlags.filter(f => f.severity === "critical" && !f.is_resolved).length;
    const highCount = redFlags.filter(f => f.severity === "high" && !f.is_resolved).length;
    score += criticalCount * 15;
    score += highCount * 8;
  }

  if (p.building_condition_rating != null && Number(p.building_condition_rating) <= 2) {
    score += 12;
  }

  if (p.contract_flexibility_rating != null && Number(p.contract_flexibility_rating) <= 2) {
    score += 8;
  }

  if (p.overall_condition_rating != null && Number(p.overall_condition_rating) <= 2) {
    score += 10;
  }

  return Math.max(0, Math.min(100, Math.round(score)));
}

export function computeDataCompletionPercent(p: Property): number {
  const importantFields = [
    'monthly_rent', 'rooms', 'size_sqm', 'floor', 'bedrooms', 'city', 'address',
    'has_mamad', 'has_elevator', 'has_parking', 'has_heating', 'has_ac',
    'quiet_rating', 'natural_light_rating', 'overall_condition_rating',
    'vaad_bayit', 'arnona_bimonthly', 'contract_duration_months',
  ];
  const filled = importantFields.filter(f => p[f] != null && p[f] !== '').length;
  return Math.round((filled / importantFields.length) * 100);
}

// ── Detailed Completeness / Confidence Engine ──

export interface CategoryBreakdown {
  category: string;
  percent: number;
  missing: string[];
}

export interface DetailedCompleteness {
  percent: number;
  confidenceState: string;
  decisionReadiness: string;
  missingItems: string[];
  categoryBreakdown: CategoryBreakdown[];
}

function categoryScore(fields: { key: string; label: string }[], p: Property): { percent: number; missing: string[] } {
  if (fields.length === 0) return { percent: 100, missing: [] };
  const missing: string[] = [];
  let filled = 0;
  for (const f of fields) {
    if (p[f.key] != null && p[f.key] !== '' && p[f.key] !== false) {
      filled++;
    } else if (p[f.key] === false) {
      // false is a valid answer for boolean fields
      filled++;
    } else {
      missing.push(f.label);
    }
  }
  return { percent: Math.round((filled / fields.length) * 100), missing };
}

export function computeDetailedCompleteness(
  p: Property,
  visitCount: number = 0,
  answeredQuestionCount: number = 0,
  totalQuestionCount: number = 0
): DetailedCompleteness {
  const basicFields = [
    { key: 'address', label: 'כתובת' },
    { key: 'city', label: 'עיר' },
    { key: 'rooms', label: 'חדרים' },
    { key: 'monthly_rent', label: 'שכירות' },
    { key: 'size_sqm', label: 'שטח' },
    { key: 'entry_date', label: 'תאריך כניסה' },
  ];

  const financialFields = [
    { key: 'monthly_rent', label: 'שכירות' },
    { key: 'vaad_bayit', label: 'ועד בית' },
    { key: 'arnona_bimonthly', label: 'ארנונה' },
    { key: 'electricity_estimate', label: 'חשמל משוער' },
    { key: 'contract_duration_months', label: 'משך חוזה' },
    { key: 'guarantee_amount', label: 'ערבות' },
  ];

  const physicalFields = [
    { key: 'has_mamad', label: 'ממ"ד' },
    { key: 'has_elevator', label: 'מעלית' },
    { key: 'has_parking', label: 'חניה' },
    { key: 'has_ac', label: 'מיזוג' },
    { key: 'has_heating', label: 'חימום' },
    { key: 'double_glazed_windows', label: 'חלונות כפולים' },
    { key: 'overall_condition_rating', label: 'מצב כללי' },
  ];

  const basic = categoryScore(basicFields, p);
  const financial = categoryScore(financialFields, p);
  const physical = categoryScore(physicalFields, p);

  // Visits
  const visitPercent = visitCount >= 2 ? 100 : visitCount === 1 ? 70 : 0;
  const visitMissing: string[] = [];
  if (visitCount === 0) visitMissing.push('עדיין לא בוצע ביקור');

  // Questions
  const questionPercent = totalQuestionCount > 0
    ? Math.round((answeredQuestionCount / totalQuestionCount) * 100)
    : 100; // no questions = not penalized
  const questionMissing: string[] = [];
  const unanswered = totalQuestionCount - answeredQuestionCount;
  if (unanswered > 0) questionMissing.push(`${unanswered} שאלות ללא מענה`);

  // Risk awareness
  const riskPercent = (p.risk_score != null || (p.red_flag_count ?? 0) >= 0) ? 100 : 0;
  const riskMissing: string[] = [];

  const categories: (CategoryBreakdown & { weight: number })[] = [
    { category: 'בסיסי', percent: basic.percent, missing: basic.missing, weight: 25 },
    { category: 'פיננסי', percent: financial.percent, missing: financial.missing, weight: 20 },
    { category: 'מפרט פיזי', percent: physical.percent, missing: physical.missing, weight: 20 },
    { category: 'ביקורים', percent: visitPercent, missing: visitMissing, weight: 15 },
    { category: 'שאלות ובדיקות', percent: questionPercent, missing: questionMissing, weight: 10 },
    { category: 'סיכונים', percent: riskPercent, missing: riskMissing, weight: 10 },
  ];

  const totalWeight = categories.reduce((s, c) => s + c.weight, 0);
  const weightedPercent = Math.round(
    categories.reduce((s, c) => s + c.percent * c.weight, 0) / totalWeight
  );

  const allMissing = categories.flatMap(c => c.missing);

  let confidenceState: string;
  if (weightedPercent < 25) confidenceState = 'מידע חלקי מאוד';
  else if (weightedPercent < 50) confidenceState = 'מידע בסיסי בלבד';
  else if (weightedPercent < 75) confidenceState = 'תמונה טובה';
  else if (weightedPercent < 90) confidenceState = 'כמעט מוכן להחלטה';
  else confidenceState = 'מוכן להחלטה';

  let decisionReadiness: string;
  if (weightedPercent < 40) decisionReadiness = 'לא מוכן להחלטה';
  else if (weightedPercent < 65) decisionReadiness = 'נדרש עוד בירור';
  else if (weightedPercent < 85) decisionReadiness = 'כמעט מוכן';
  else decisionReadiness = 'מוכן להחלטה';

  return {
    percent: weightedPercent,
    confidenceState,
    decisionReadiness,
    missingItems: allMissing,
    categoryBreakdown: categories.map(({ weight: _, ...rest }) => rest),
  };
}

// ── Comparison Insights ──

export function generateComparisonInsights(properties: Property[], prefs?: Preferences | null): string[] {
  if (properties.length < 2) return [];
  const insights: string[] = [];

  // Best budget fit
  const withinBudget = properties.filter(p => p.within_budget_status === 'במסגרת התקציב');
  if (withinBudget.length > 0) {
    const cheapest = withinBudget.reduce((a, b) => (Number(a.true_monthly_cost ?? Infinity) < Number(b.true_monthly_cost ?? Infinity) ? a : b));
    insights.push(`הדירה החזקה ביותר בתקציב: ${cheapest.title}`);
  }

  // Best family fit
  const withFamily = properties.filter(p => p.family_score != null);
  if (withFamily.length >= 2) {
    const best = withFamily.reduce((a, b) => (Number(a.family_score) > Number(b.family_score) ? a : b));
    insights.push(`הדירה המתאימה ביותר למשפחה: ${best.title}`);
  }

  // Best winter fit
  const withWinter = properties.filter(p => p.winter_score != null);
  if (withWinter.length >= 2) {
    const best = withWinter.reduce((a, b) => (Number(a.winter_score) > Number(b.winter_score) ? a : b));
    insights.push(`הדירה המוכנה ביותר לחורף: ${best.title}`);
  }

  // Lowest risk
  const withRisk = properties.filter(p => p.risk_score != null);
  if (withRisk.length >= 2) {
    const safest = withRisk.reduce((a, b) => (Number(a.risk_score) < Number(b.risk_score) ? a : b));
    if (Number(safest.risk_score) < 30) {
      insights.push(`רמת הסיכון הנמוכה ביותר: ${safest.title}`);
    }
  }

  // Hard constraint failures
  if (prefs) {
    for (const p of properties) {
      const failures = getHardConstraintFailures(p, prefs);
      if (failures.length > 0) {
        insights.push(`${p.title} נפסלת: ${failures.join(', ')}`);
      }
    }
  }

  // Most complete
  const withCompletion = properties.filter(p => p.data_completion_percent != null);
  if (withCompletion.length >= 2) {
    const least = withCompletion.reduce((a, b) => (Number(a.data_completion_percent) < Number(b.data_completion_percent) ? a : b));
    if (Number(least.data_completion_percent) < 50) {
      insights.push(`דורשת עוד מידע: ${least.title} (${Math.round(Number(least.data_completion_percent))}%)`);
    }
  }

  // Overall strongest
  const withScore = properties.filter(p => p.final_match_score != null);
  if (withScore.length >= 2) {
    const best = withScore.reduce((a, b) => (Number(a.final_match_score) > Number(b.final_match_score) ? a : b));
    insights.push(`הדירה שנראית הכי מבטיחה כרגע: ${best.title} (ציון ${Math.round(Number(best.final_match_score))})`);
  }

  return insights;
}

export function computeFinalMatchScore(
  p: Property,
  prefs: Preferences,
  winterScore: number | null,
  familyScore: number | null,
  riskScore: number,
  budgetStatus: string | null
): number | null {
  // Weighted dimensions (each normalized to 0-100)
  const dims: { key: string; score: number | null; weight: number }[] = [
    { key: "price", score: getPriceScore(p, budgetStatus), weight: Number(prefs.weight_price ?? 5) },
    { key: "location", score: getLocationScore(p), weight: Number(prefs.weight_location ?? 5) },
    { key: "size_layout", score: getSizeLayoutScore(p, prefs), weight: Number(prefs.weight_size_layout ?? 5) },
    { key: "safety", score: getSafetyScore(p), weight: Number(prefs.weight_safety ?? 5) },
    { key: "quiet", score: p.quiet_rating != null ? Number(p.quiet_rating) * 20 : null, weight: Number(prefs.weight_quiet ?? 5) },
    { key: "light", score: p.natural_light_rating != null ? Number(p.natural_light_rating) * 20 : null, weight: Number(prefs.weight_light ?? 5) },
    { key: "winter", score: winterScore, weight: Number(prefs.weight_winter ?? 3) },
    { key: "family", score: familyScore, weight: Number(prefs.weight_family ?? 3) },
  ];

  const validDims = dims.filter(d => d.score != null);
  if (validDims.length === 0) return null;

  const totalWeight = validDims.reduce((s, d) => s + d.weight, 0);
  if (totalWeight === 0) return null;

  let weighted = validDims.reduce((s, d) => s + d.score! * d.weight, 0) / totalWeight;

  // Risk penalty
  if (riskScore > 50) weighted -= (riskScore - 50) * 0.3;

  return Math.max(0, Math.min(100, Math.round(weighted)));
}

function getPriceScore(p: Property, budgetStatus: string | null): number | null {
  if (budgetStatus === "במסגרת התקציב") return 85;
  if (budgetStatus === "גבולי") return 55;
  if (budgetStatus === "מעל התקציב") return 20;
  return null;
}

function getLocationScore(p: Property): number | null {
  let score = 50;
  let factors = 0;
  if (p.public_transport_rating != null) { score += (Number(p.public_transport_rating) - 3) * 8; factors++; }
  if (p.daily_convenience_rating != null) { score += (Number(p.daily_convenience_rating) - 3) * 8; factors++; }
  if (p.near_main_road === true) { score -= 5; factors++; }
  if (factors === 0) return null;
  return Math.max(0, Math.min(100, score));
}

function getSizeLayoutScore(p: Property, prefs: Preferences): number | null {
  if (p.size_sqm == null) return null;
  let score = 60;
  if (prefs.minimum_size_sqm && Number(p.size_sqm) >= Number(prefs.minimum_size_sqm)) score += 20;
  else if (prefs.minimum_size_sqm && Number(p.size_sqm) < Number(prefs.minimum_size_sqm)) score -= 20;
  if (p.balcony_sqm && Number(p.balcony_sqm) > 0) score += 10;
  return Math.max(0, Math.min(100, score));
}

function getSafetyScore(p: Property): number | null {
  let score = 50;
  let factors = 0;
  if (p.has_mamad === true) { score += 20; factors++; }
  else if (p.has_mamad === false) { score -= 15; factors++; }
  if (p.has_bars === true) { score += 10; factors++; }
  if (p.safe_balcony === true) { score += 10; factors++; }
  else if (p.safe_balcony === false) { score -= 10; factors++; }
  if (factors === 0) return null;
  return Math.max(0, Math.min(100, score));
}

// ── Hebrew explanation helpers ──

export function getStrengths(p: Property): string[] {
  const list: string[] = [];
  if (p.has_mamad === true) list.push('יש ממ"ד');
  if (p.has_elevator === true) list.push("יש מעלית");
  if (p.has_parking === true) list.push("יש חניה");
  if (p.has_heating === true) list.push("יש חימום");
  if (p.double_glazed_windows === true) list.push("חלונות כפולים");
  if (Number(p.quiet_rating ?? 0) >= 4) list.push("שקט");
  if (Number(p.natural_light_rating ?? 0) >= 4) list.push("אור טבעי טוב");
  if (p.park_nearby === true) list.push("גינה קרובה");
  if (p.schools_nearby === true) list.push("מוסדות חינוך קרובים");
  if (Number(p.overall_condition_rating ?? 0) >= 4) list.push("מצב כללי טוב");
  if (p.has_bathtub === true) list.push("יש אמבטיה");
  if (p.has_storage === true) list.push("יש מחסן");
  if (Number(p.balcony_sqm ?? 0) > 0) list.push("יש מרפסת");
  if (p.within_budget_status === "במסגרת התקציב") list.push("במסגרת התקציב");
  return list;
}

export function getWeaknesses(p: Property): string[] {
  const list: string[] = [];
  if (p.has_mamad === false) list.push('אין ממ"ד');
  if (p.has_elevator === false && Number(p.floor ?? 0) > 2) list.push("אין מעלית (קומה גבוהה)");
  if (p.has_parking === false) list.push("אין חניה");
  if (p.has_heating === false) list.push("אין חימום");
  if (Number(p.quiet_rating ?? 5) <= 2) list.push("רועש");
  if (Number(p.natural_light_rating ?? 5) <= 2) list.push("חשוך");
  if (Number(p.overall_condition_rating ?? 5) <= 2) list.push("מצב כללי ירוד");
  if (Number(p.building_condition_rating ?? 5) <= 2) list.push("מצב בניין ירוד");
  if (p.within_budget_status === "מעל התקציב") list.push("מעל התקציב");
  if (Number(p.red_flag_count ?? 0) > 0) list.push(`${p.red_flag_count} דגלים אדומים`);
  return list;
}

export function getHardConstraintFailures(p: Property, prefs: Preferences): string[] {
  const failures: string[] = [];
  if (prefs.mamad_required && p.has_mamad === false) failures.push('נדרש ממ"ד אך אין');
  if (prefs.elevator_required && p.has_elevator === false) failures.push("נדרשת מעלית אך אין");
  if (prefs.parking_required && p.has_parking === false) failures.push("נדרשת חניה אך אין");
  if (prefs.minimum_bedrooms && p.bedrooms != null && Number(p.bedrooms) < Number(prefs.minimum_bedrooms)) {
    failures.push(`חדרי שינה (${p.bedrooms}) מתחת למינימום (${prefs.minimum_bedrooms})`);
  }
  if (prefs.minimum_size_sqm && p.size_sqm != null && Number(p.size_sqm) < Number(prefs.minimum_size_sqm)) {
    failures.push(`שטח (${p.size_sqm} מ"ר) מתחת למינימום (${prefs.minimum_size_sqm} מ"ר)`);
  }
  if (p.within_budget_status === "מעל התקציב") failures.push("חריגה מהתקציב");
  return failures;
}

// Compute all scores for a property and return an update object
export function computeAllScores(p: Property, prefs: Preferences, redFlagCount: number, redFlags?: any[]) {
  const true_monthly_cost = computeTrueMonthlyCost(p);
  const cost_per_sqm = computeCostPerSqm(true_monthly_cost, p.size_sqm);
  const within_budget_status = computeWithinBudgetStatus(true_monthly_cost, prefs.max_budget);
  const winter_score = computeWinterScore(p);
  const family_score = computeFamilyScore(p);
  const risk_score = computeRiskScore(p, redFlagCount, redFlags);
  const data_completion_percent = computeDataCompletionPercent(p);
  const final_match_score = computeFinalMatchScore(p, prefs, winter_score, family_score, risk_score, within_budget_status);

  return {
    true_monthly_cost,
    cost_per_sqm,
    within_budget_status,
    winter_score,
    family_score,
    risk_score,
    final_match_score,
    data_completion_percent,
    red_flag_count: redFlagCount,
  };
}
