import type { SubAccountResponse } from './subAccount.js'

export type AccountType = 'PRISON' | 'PRISONER'

export interface Account {
  id: string
  type: AccountType
  reference: string
  subAccounts: SubAccountResponse[]
}
