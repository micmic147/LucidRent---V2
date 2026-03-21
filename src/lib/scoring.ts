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
