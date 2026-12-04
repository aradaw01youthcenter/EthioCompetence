/** Shared display rules; official scoring remains server-authoritative. */
export const PASS_THRESHOLD_EXCLUSIVE = 70;
export function scorePercent(correctCount: number, totalQuestions: number): number {
 if (!Number.isInteger(correctCount) || !Number.isInteger(totalQuestions) || totalQuestions <= 0 || correctCount < 0 || correctCount > totalQuestions) throw new RangeError('Invalid quiz counts');
 return Math.round((correctCount / totalQuestions) * 10000) / 100;
}
/** Requirement is strictly greater than 70%. */
export function meetsPassThreshold(percent: number): boolean { return Number.isFinite(percent) && percent > PASS_THRESHOLD_EXCLUSIVE && percent <= 100; }
