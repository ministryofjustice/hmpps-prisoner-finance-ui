import getAuthToken from "./scripts/auth.js"
import { getOrCreatePrisonAccounts, getOrCreatePrisonerAccounts } from "./setup/account.js"
import prisonerReferencesList from './data/prisonerAccountReferences.json' with { type: 'json' }
import { writeFile } from "node:fs/promises"


const apiToken = await getAuthToken("API")
const uiToken = await getAuthToken("UI")
const prisonerList = await getOrCreatePrisonerAccounts(prisonerReferencesList,apiToken)
const prisonList = await getOrCreatePrisonAccounts(apiToken)


await writeFile(
    "./src/data/details.json",
    JSON.stringify({
        apiToken,
    uiToken,
    prisonerList,
    prisonList})
)