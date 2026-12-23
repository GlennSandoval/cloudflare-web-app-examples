export function waitForMockLatency(latencyMs: number): Promise<void> {
  if (latencyMs <= 0) {
    return Promise.resolve();
  }

  const { promise, resolve } = Promise.withResolvers<void>();
  setTimeout(resolve, latencyMs);
  return promise;
}
