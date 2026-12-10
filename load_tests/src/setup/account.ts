interface Account {
  id: string
  type: 'PRISON' | 'PRISONER'
}
export default async function getAccount(accountReference: string, bearerToken: string): Promise<Account> {
  const generalLedgerUrl = process.env.GENERAL_LEDGER_URL || ''

  const response = await fetch(`${generalLedgerUrl}/account/${accountReference}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${bearerToken}`,
    },
  })

  const account = await response.json()

  return account as Account
}
