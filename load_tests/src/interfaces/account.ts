import type { SubAccountResponse } from './subAccount.js'

export type AccountType = 'PRISON' | 'PRISONER'

export interface Account {
  id: string
  type: string
  reference: string
  subAccounts: SubAccountResponse[]
}
