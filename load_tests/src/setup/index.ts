import getAuthToken from '../scripts/auth.js'
import { getOrCreatePrisonAccounts, getOrCreatePrisonerAccounts } from './account.js'
import { seedPrisonerSubAccounts, seedPrisonSubAccounts } from './subAccount.js'
import prisonerReferencesList from '../data/prisonerAccountReferences.json' with { type: 'json' }

export default async function setupAccounts() {
  const bearerToken = await getAuthToken('API')

  console.log('Creating accounts')
  const [prisonerAccounts, prisonAccounts] = await Promise.all([
    getOrCreatePrisonerAccounts(prisonerReferencesList, bearerToken),
    getOrCreatePrisonAccounts(bearerToken),
  ])
  console.log('Created:')
  console.log(`Prisoners: ${prisonerAccounts.length}`)
  console.log(`Prisons: ${prisonAccounts.length}`)

  console.log('Creating sub accounts')
  const [createdPrisonerSubAccounts, createdPrisonSubAccounts] = await Promise.all([
    seedPrisonerSubAccounts(prisonerAccounts, bearerToken),
    seedPrisonSubAccounts(prisonAccounts, bearerToken),
  ])
  console.log(`Created all sub accounts required`)
  console.log(`Prisoner sub accounts: ${createdPrisonerSubAccounts.length}`)
  console.log(`Prison sub accounts: ${createdPrisonSubAccounts.length}`)

  const [prisonerAccountsWithSubAccounts, prisonAccountsWithSubAccounts] = await Promise.all([
    getOrCreatePrisonerAccounts(prisonerReferencesList, bearerToken),
    getOrCreatePrisonAccounts(bearerToken),
  ])

  //  TODO: Setup base prisoner personas i.e. existing transactions, holds, advances, subscriptions ready for gatling tests.
}

await setupAccounts()
