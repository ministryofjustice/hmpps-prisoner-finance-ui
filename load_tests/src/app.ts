import getAuthToken from './scripts/auth.js'
import { getOrCreatePrisonAccounts, getOrCreatePrisonerAccounts } from './setup/account.js'
import prisonerReferencesList from './data/prisonerAccountReferences.json' with { type: 'json' }
import { createTransaction } from './scripts/transactions.js'
import { seedPrisonerSubAccounts } from './setup/subAccount.js'
import setupAccounts from './setup/index.js'

async function main() {
  await setupAccounts()
}

main()
