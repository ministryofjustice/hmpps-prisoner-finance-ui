import { GENERAL_LEDGER_URL } from '../constants.js'
import type { Account } from '../interfaces/account.js'
import type { CreateSubAccountRequest, SubAccountResponse } from '../interfaces/subAccount.js'
import { buildHeaders, runInBatches } from './utils.js'

interface SubAccountToCreate {
  accountId: string
  subAccountReference: string
}
export async function seedPrisonerSubAccounts(prisonerAccounts: Account[], bearerToken: string) {
  const cashToCreate: SubAccountToCreate[] = []
  const spendsToCreate: SubAccountToCreate[] = []
  const savingsToCreate: SubAccountToCreate[] = []

  prisonerAccounts.forEach(acc => {
    const cashAccountExists = acc.subAccounts.find(sa => sa.reference === 'CASH')
    if (!cashAccountExists) {
      cashToCreate.push({ accountId: acc.id, subAccountReference: 'CASH' })
    }
    const spendsAccountExists = acc.subAccounts.find(sa => sa.reference === 'SPENDS')
    if (!spendsAccountExists) {
      spendsToCreate.push({ accountId: acc.id, subAccountReference: 'SPENDS' })
    }
    const savingsAccountExists = acc.subAccounts.find(sa => sa.reference === 'SAVINGS')
    if (!savingsAccountExists) {
      savingsToCreate.push({ accountId: acc.id, subAccountReference: 'SAVINGS' })
    }
  })

  const createdCashSubAccounts = await runInBatches(
    cashToCreate,
    'Create Cash Sub Accounts',
    async batch => {
      return Promise.all(
        batch.map(saToCreate =>
          createSubAccountPromise(saToCreate.accountId, saToCreate.subAccountReference, bearerToken),
        ),
      )
    },
    25,
  )
  const createdSpendsSubAccounts = await runInBatches(
    spendsToCreate,
    'Create Spends Sub Accounts',
    async batch => {
      return Promise.all(
        batch.map(saToCreate =>
          createSubAccountPromise(saToCreate.accountId, saToCreate.subAccountReference, bearerToken),
        ),
      )
    },
    25,
  )
  const createdSavingsSubAccounts = await runInBatches(
    savingsToCreate,
    'Create Savings Sub Accounts',
    async batch => {
      return Promise.all(
        batch.map(saToCreate =>
          createSubAccountPromise(saToCreate.accountId, saToCreate.subAccountReference, bearerToken),
        ),
      )
    },
    25,
  )

  const allCreatedSubAccounts = [...createdCashSubAccounts, ...createdSpendsSubAccounts, ...createdSavingsSubAccounts]
  console.log(`Created ${allCreatedSubAccounts.length} sub accounts`)
  return allCreatedSubAccounts
}

// Required for service tests
const requiredPrisonSubAccounts = ['2199:HOA', '2199:HOR', '2199:WHF', '2199:WHR', '1502:ADV']
// Extra test accounts for transaction creation checks without interfering with service sub-accounts
const testPrisonSubAccounts = [
  '8774:VGN',
  '5239:SGY',
  '2415:OQB',
  '4551:GAC',
  '1889:WHP',
  '3359:TGS',
  '2019:SLT',
  '5372:ZJS',
  '7679:NTN',
  '8476:MRO',
]
const allPrisonSubAccounts = [...requiredPrisonSubAccounts, ...testPrisonSubAccounts]

export async function seedPrisonSubAccounts(prisonAccounts: Account[], bearerToken: string) {
  const subAccountsToCreate: SubAccountToCreate[] = []

  for (const acc of prisonAccounts) {
    const existingRefs = new Set(acc.subAccounts.map(sa => sa.reference))

    for (const ref of allPrisonSubAccounts) {
      if (!existingRefs.has(ref)) {
        subAccountsToCreate.push({
          accountId: acc.id,
          subAccountReference: ref,
        })
      }
    }
  }

  const createdSubAccounts = await runInBatches(
    subAccountsToCreate,
    'Create Prison Sub Accounts',
    async batch => {
      return Promise.all(
        batch.map(saToCreate =>
          createSubAccountPromise(saToCreate.accountId, saToCreate.subAccountReference, bearerToken),
        ),
      )
    },
    30,
  )

  return createdSubAccounts
}

export async function createSubAccountPromise(
  accountId: string,
  subAccountReference: string,
  bearerToken: string,
): Promise<SubAccountResponse> {
  const response = await fetch(`${GENERAL_LEDGER_URL}/accounts/${accountId}/sub-accounts`, {
    method: 'POST',
    headers: buildHeaders(bearerToken),
    body: JSON.stringify({ subAccountReference }),
  })

  if (!response.ok) {
    throw new Error(`Failed to create sub account ${subAccountReference} for ${accountId} : ${response.status}`)
  }

  return (await response.json()) as SubAccountResponse
}
