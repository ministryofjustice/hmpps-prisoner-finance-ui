import getAuthToken from './scripts/auth.js'
import { getOrCreatePrisonAccounts, getOrCreatePrisonerAccounts } from './setup/account.js'
import prisonerReferencesList from './data/prisonerAccountReferences.json' with { type: 'json' }

const accessToken = await getAuthToken('API')

console.log('Creating')
const [prisonerAccounts, prisonAccounts] = await Promise.all([
  getOrCreatePrisonerAccounts(prisonerReferencesList, accessToken),
  getOrCreatePrisonAccounts(accessToken),
])
console.log('Created')
console.log(`Prisoners: ${prisonerAccounts.length}`)
console.log(`Prisons: ${prisonAccounts.length}`)
