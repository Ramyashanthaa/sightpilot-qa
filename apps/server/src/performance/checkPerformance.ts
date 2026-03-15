export function checkPerformance(start: number, end: number, step: string) {
  const duration = end - start;

  console.log(`PERFORMANCE: ${step} took ${duration} ms`);

  if (duration > 3000) {
    console.log(`PERFORMANCE WARNING: ${step} is slow`);
  }
}