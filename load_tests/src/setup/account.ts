import { buildHeaders, runInBatches } from './utils.js'
import { GENERAL_LEDGER_URL } from '../constants.js'
import type { Account, AccountType } from '../interfaces/account.js'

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

  const createdAccounts = await runInBatches(
    missingRefs,
    `Create ${type} Accounts`,
    batch => Promise.all(batch.map(ref => createAccount(ref, type, bearerToken))),
    50,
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
