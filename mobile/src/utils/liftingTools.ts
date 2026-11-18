// Reconstructed from build 41 functions 6486–6487, including rounding and tolerance.
export function buildWarmupLoads(workingLoad: number, barWeight: number, increment: number): number[] {
  if (!Number.isFinite(workingLoad) || !Number.isFinite(barWeight) || workingLoad <= barWeight || increment <= 0) return [];
  return [...new Set([barWeight, workingLoad * .5, workingLoad * .7, workingLoad * .85]
    .map(load => Math.max(barWeight, Math.round(load / increment) * increment))
    .filter(load => load < workingLoad))].sort((a, b) => a - b);
}

export function buildPlateBreakdown(target: number, barWeight: number, availablePlates: number[]): {
  plates: Array<{ plate: number; count: number }>; exact: boolean;
} {
  if (!Number.isFinite(target) || !Number.isFinite(barWeight) || target < barWeight) return { plates: [], exact: false };
  let remaining = (target - barWeight) / 2;
  const plates: Array<{ plate: number; count: number }> = [];
  for (const plate of availablePlates.slice().sort((a, b) => b - a)) {
    const count = Math.floor((remaining + .00001) / plate);
    if (!count) continue;
    plates.push({ plate, count });
    remaining -= count * plate;
  }
  return { plates, exact: Math.abs(remaining) < .00001 };
}
