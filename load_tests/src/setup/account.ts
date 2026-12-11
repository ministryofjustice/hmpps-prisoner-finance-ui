type AccountType = 'PRISON' | 'PRISONER'

interface Account {
  id: string
  type: AccountType
  reference: string
}

const BATCH_SIZE = 100
const GENERAL_LEDGER_URL = process.env.GENERAL_LEDGER_URL || ''

function buildHeaders(bearerToken: string): Record<string, string> {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${bearerToken}`,
  }
}

async function runInBatches<T, R>(items: T[], label: string, handler: (batch: T[]) => Promise<R[]>): Promise<R[]> {
  const results: R[] = []
  const totalBatches = Math.ceil(items.length / BATCH_SIZE)

  for (let i = 0; i < items.length; i += BATCH_SIZE) {
    const batchNumber = Math.floor(i / BATCH_SIZE) + 1
    const batch = items.slice(i, i + BATCH_SIZE)

    console.log(`[${label}] Processing batch ${batchNumber}/${totalBatches} (${batch.length} items)`)

    // eslint-disable-next-line no-await-in-loop
    const batchResults = await handler(batch)
    results.push(...batchResults)
  }

  return results
}

export async function getAccounts(accountReferences: string[], bearerToken: string): Promise<Account[]> {
  if (accountReferences.length === 0) return []

  return runInBatches(accountReferences, 'Search Accounts', async batch => {
    const response = await fetch(`${GENERAL_LEDGER_URL}/accounts/search`, {
      method: 'POST',
      headers: buildHeaders(bearerToken),
      body: JSON.stringify(batch),
    })

    if (!response.ok) {
      throw new Error(`Account search failed with status ${response.status}`)
    }

    return (await response.json()) as Account[]
  })
}

async function createAccount(reference: string, type: AccountType, bearerToken: string): Promise<Account> {
  const response = await fetch(`${GENERAL_LEDGER_URL}/accounts`, {
    method: 'POST',
    headers: buildHeaders(bearerToken),
    body: JSON.stringify({ accountReference: reference, type }),
  })

  if (!response.ok) {
    throw new Error(`Failed to create ${type} account ${reference}: ${response.status}`)
  }

  return (await response.json()) as Account
}

async function getOrCreateAccounts(
  accountReferences: string[],
  type: AccountType,
  bearerToken: string,
): Promise<Account[]> {
  const existingAccounts = await getAccounts(accountReferences, bearerToken)
  const existingRefs = new Set(existingAccounts.map(acc => acc.reference))
  const missingRefs = accountReferences.filter(ref => !existingRefs.has(ref))

  const createdAccounts = await runInBatches(missingRefs, `Create ${type} Accounts`, batch =>
    Promise.all(batch.map(ref => createAccount(ref, type, bearerToken))),
  )

  return [...createdAccounts, ...existingAccounts]
}

export async function getOrCreatePrisonerAccounts(
  accountReferences: string[],
  bearerToken: string,
): Promise<Account[]> {
  return getOrCreateAccounts(accountReferences, 'PRISONER', bearerToken)
}

export async function getOrCreatePrisonAccounts(bearerToken: string): Promise<Account[]> {
  return getOrCreateAccounts(['XXI', 'YYZ'], 'PRISON', bearerToken)
}
