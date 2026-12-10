import getAuthToken from './scripts/auth.js'
import {getOrCreatePrisonerAccounts} from './setup/account.js'
// const prisonerReferenceList: string[] = await import( "./data/prisonerAccountReferences.json")
// import * as refList from './data/prisonerAccountReferences.json'
import refList from './data/prisonerAccountReferences.json' with { type: 'json'}

const accessToken = await getAuthToken("API")
const accountRef = 'A9971EC'

console.log(refList);


// const account = await getOrCreatePrisonerAccounts(accountRef, "PRISONER", accessToken)
// console.log(account)

// const foundAccount = await getAccount(account.id, accessToken)

// console.log(foundAccount)
