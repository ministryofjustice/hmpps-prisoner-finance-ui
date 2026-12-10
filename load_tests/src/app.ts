import getAuthToken from './scripts/auth.js'
import getAccount from './setup/account.js'

const accessToken = await getAuthToken()

const accountRef = 'A9971EC'

const account = await getAccount(accountRef, accessToken)

console.log(account)
