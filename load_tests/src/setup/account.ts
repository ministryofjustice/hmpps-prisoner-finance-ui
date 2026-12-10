type AccountType = 'PRISON' | 'PRISONER'
interface Account {
  id: string
  type: AccountType
  reference: string
}

export async function getAccounts(accountReferences: string[], bearerToken: string): Promise<Account[]> {
  const generalLedgerUrl = process.env.GENERAL_LEDGER_URL || ''

  const response = await fetch(`${generalLedgerUrl}/accounts/search`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${bearerToken}`,
    },
    body: JSON.stringify(accountReferences, null, 2),
  })

  const account = await response.json()

  return account as Account[]
}

export async function getOrCreatePrisonerAccounts(
  accountReferences: string[],
  bearerToken: string,
): Promise<Account[]> {
  const generalLedgerUrl = process.env.GENERAL_LEDGER_URL || ''

  const getAccountsResponse = await getAccounts(accountReferences, bearerToken)

  const accountsToCreate = accountReferences.filter(ref => !getAccountsResponse.find(acc => acc.reference === ref))

  const createAccountPromises = accountsToCreate.map(ref => {
    return fetch(`${generalLedgerUrl}/accounts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${bearerToken}`,
      },
      body: JSON.stringify(
        {
          accountReference: ref,
          type: 'PRISONER',
        },
        null,
        2,
      ),
    }).then(response => {
      return response.json()
    })
  })

  const createdAccounts = await Promise.all(createAccountPromises)

  const allAccounts = [...createdAccounts, ...getAccountsResponse]

  return allAccounts
}
