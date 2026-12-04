export type ProgressSnapshot = { lastBlockId: string | null; completedBlockIds: string[]; updatedAt: string };
function time(v:string):number { const n=Date.parse(v); return Number.isFinite(n)?n:0; }
/** Union monotonic completion; position comes from latest valid timestamp. */
export function mergeProgress(local:ProgressSnapshot,remote:ProgressSnapshot):ProgressSnapshot {
 const newest=time(local.updatedAt)>=time(remote.updatedAt)?local:remote;
 return {lastBlockId:newest.lastBlockId,completedBlockIds:[...new Set([...local.completedBlockIds,...remote.completedBlockIds])].sort(),updatedAt:new Date(Math.max(time(local.updatedAt),time(remote.updatedAt))).toISOString()};
}
