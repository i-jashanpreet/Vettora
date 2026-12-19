export const SCORE_THRESHOLDS = {
  STRONG_MATCH_MIN: 80,
  POTENTIAL_MATCH_MIN: 60,
};

/**
 * Maps numeric score (0-100) to review category and recommendation.
 * Thresholds are advisory review tiers, never automatic rejection.
 */
export function categorizeScore(score) {
  if (typeof score !== 'number' || Number.isNaN(score)) {
    return { recommendation: 'pending', matchCategory: 'Pending' };
  }
  if (score >= SCORE_THRESHOLDS.STRONG_MATCH_MIN) {
    return { recommendation: 'strong_match', matchCategory: 'Strong Match' };
  }
  if (score >= SCORE_THRESHOLDS.POTENTIAL_MATCH_MIN) {
    return { recommendation: 'potential_match', matchCategory: 'Potential Match' };
  }
  return { recommendation: 'review', matchCategory: 'Needs Review' };
}

export function sortRankedCandidates(items, sortBy = 'highest_score') {
  const sorted = [...items];

  sorted.sort((a, b) => {
    const scoreA = a.evaluation?.overallScore ?? -1;
    const scoreB = b.evaluation?.overallScore ?? -1;

    switch (sortBy) {
      case 'lowest_score': {
        if (scoreA === -1 && scoreB === -1) return 0;
        if (scoreA === -1) return 1;
        if (scoreB === -1) return -1;
        return scoreA - scoreB;
      }
      case 'skill_match': {
        const skillA = a.evaluation?.skillsScore ?? -1;
        const skillB = b.evaluation?.skillsScore ?? -1;
        return skillB - skillA;
      }
      case 'experience': {
        const expA = a.candidate?.experienceYears ?? -1;
        const expB = b.candidate?.experienceYears ?? -1;
        return expB - expA;
      }
      case 'screening_status': {
        return (a.candidate?.screeningStatus || '').localeCompare(
          b.candidate?.screeningStatus || ''
        );
      }
      case 'highest_score':
      default:
        return scoreB - scoreA;
    }
  });

  return sorted.map((item, idx) => ({
    ...item,
    rank: idx + 1,
  }));
}
