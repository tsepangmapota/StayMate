const WEIGHTS = {
  district: 25,
  area: 15,
  budget: 20,
  gender: 12,
  smoking: 10,
  studyHabits: 10,
  lifestyle: 8
};

function normalize(value) {
  return String(value || '').trim().toLowerCase();
}

function lifestyleOverlap(a = [], b = []) {
  const setA = new Set(a.map(normalize).filter(Boolean));
  const shared = b.map(normalize).filter((item) => setA.has(item));
  const ratio = setA.size ? shared.length / setA.size : 0;
  return { score: Math.round(ratio * WEIGHTS.lifestyle), shared };
}

export function scoreRoommateMatch(profile, filters, viewerProfile = {}) {
  let score = 0;
  const sharedPreferences = [];

  if (profile.preferredDistrict === filters.district) {
    score += WEIGHTS.district;
    sharedPreferences.push(`Same district (${filters.district})`);
  }

  if (filters.area && normalize(profile.preferredArea) === normalize(filters.area)) {
    score += WEIGHTS.area;
    sharedPreferences.push(`Same area (${filters.area})`);
  }

  const budgetCap = Number(filters.maxBudget || viewerProfile.budget || 0);
  if (!budgetCap || Number(profile.budget) <= budgetCap) {
    score += WEIGHTS.budget;
    sharedPreferences.push('Compatible budget');
  }

  const genderFilter = filters.gender || viewerProfile.genderPreference;
  if (!genderFilter || profile.genderPreference === 'Any' || profile.genderPreference === genderFilter) {
    score += WEIGHTS.gender;
    if (genderFilter && genderFilter !== 'Any') {
      sharedPreferences.push(`Gender preference: ${genderFilter}`);
    }
  }

  const smokingFilter = filters.smokingPreference || viewerProfile.smokingPreference;
  if (!smokingFilter || normalize(profile.smokingPreference) === normalize(smokingFilter)) {
    score += WEIGHTS.smoking;
    if (smokingFilter) sharedPreferences.push(`Smoking: ${smokingFilter}`);
  }

  const studyFilter = filters.studyHabits || viewerProfile.studyHabits;
  if (!studyFilter || normalize(profile.studyHabits) === normalize(studyFilter)) {
    score += WEIGHTS.studyHabits;
    if (studyFilter) sharedPreferences.push(`Study habits: ${studyFilter}`);
  }

  const lifestyle = lifestyleOverlap(
    filters.lifestylePreferences || viewerProfile.lifestylePreferences,
    profile.lifestylePreferences
  );
  score += lifestyle.score;
  sharedPreferences.push(...lifestyle.shared.map((item) => `Lifestyle: ${item}`));

  return {
    score: Math.min(100, score),
    sharedPreferences: sharedPreferences.slice(0, 5)
  };
}

export function rankRoommates(roommates, filters, viewerProfile = {}) {
  return roommates
    .map((profile) => {
      const { score, sharedPreferences } = scoreRoommateMatch(profile, filters, viewerProfile);
      return { ...profile, matchScore: score, sharedPreferences };
    })
    .sort((a, b) => Number(b.matchScore || 0) - Number(a.matchScore || 0));
}
