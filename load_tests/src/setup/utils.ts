const BATCH_SIZE = 100
export async function runInBatches<T, R>(
  items: T[],
  label: string,
  handler: (batch: T[]) => Promise<R[]>,
  batchSize: number = BATCH_SIZE,
): Promise<R[]> {
  const results: R[] = []
  const totalBatches = Math.ceil(items.length / batchSize)

  for (let i = 0; i < items.length; i += batchSize) {
    const batchNumber = Math.floor(i / batchSize) + 1
    const batch = items.slice(i, i + batchSize)

    console.log(`[${label}] Processing batch ${batchNumber}/${totalBatches} (${batch.length} items)`)

    // eslint-disable-next-line no-await-in-loop
    const batchResults = await handler(batch)
    results.push(...batchResults)
  }

  return results
}

export function buildHeaders(bearerToken: string): Record<string, string> {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${bearerToken}`,
  }
}
