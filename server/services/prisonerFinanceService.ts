import PrisonerFinanceApiClient from '../clients/prisonerFinanceApi'
import { PrisonerTransactionResponse } from '../interfaces/PrisonerTransactionResponse'
import { AccountBalanceResponse } from '../interfaces/AccountBalanceResponse'
import { SubAccountBalanceResponse } from '../interfaces/SubAccountBalanceResponse'
import { Page } from '../interfaces/Pageable'
import AccountResponse from '../interfaces/AccountResponse'
import CreatedTransactionResponse from '../interfaces/CreatedTransactionResponse'
import TransactionRequest from '../interfaces/TransactionRequest'
import { CreateBatchTransactionFormRequest } from '../interfaces/BatchTransactionFormRequest'

const emptyPage: Page<PrisonerTransactionResponse> = {
  content: [],
  totalElements: 0,
  totalPages: 1,
  pageNumber: 1,
  pageSize: 99,
  isLastPage: true,
}

export default class PrisonerFinanceService {
  constructor(private readonly prisonerFinanceApiClient: PrisonerFinanceApiClient) {}

  getAccountTransactionsByReference({
    accountReference,
    subAccountReference,
    page = '1',
    pageSize = '25',
    startDate,
    endDate,
    debit,
    credit,
    description,
  }: {
    accountReference: string
    subAccountReference?: string
    page: string
    pageSize: string
    startDate?: string
    endDate?: string
    debit?: string
    credit?: string
    description?: string
  }): Promise<Page<PrisonerTransactionResponse>> {
    return this.prisonerFinanceApiClient.getAccountTransactionsByReference({
      accountReference,
      subAccountReference,
      startDate,
      endDate,
      page,
      pageSize,
      debit,
      credit,
      description,
    })
  }

  getAccountBalance(accountReference: string): Promise<AccountBalanceResponse> {
    return this.prisonerFinanceApiClient.getAccountBalance(accountReference)
  }

  async getSubAccountBalance(accountReference: string, subAccountRef: string): Promise<SubAccountBalanceResponse> {
    try {
      return await this.prisonerFinanceApiClient.getSubAccountBalance(accountReference, subAccountRef)
    } catch (error) {
      if (error.responseStatus === 404) {
        return { subAccountId: '', balanceDateTime: '', amount: 0 }
      }
      throw error
    }
  }

  async getPrisonerSubAccountBalances(prisonNumber: string): Promise<Record<string, SubAccountBalanceResponse>> {
    const [spends, cash, savings] = await Promise.all([
      this.getSubAccountBalance(prisonNumber, 'SPENDS'),
      this.getSubAccountBalance(prisonNumber, 'CASH'),
      this.getSubAccountBalance(prisonNumber, 'SAVINGS'),
    ])

    return {
      SPENDS: spends,
      CASH: cash,
      SAVINGS: savings,
    }
  }

  async getTransactionPage({
    accountReference,
    subAccountReference,
    page = '1',
    pageSize = '25',
    startDate,
    endDate,
    credit,
    debit,
    description,
    hasValidationErrors,
    isPrisonerSubAccount,
  }: {
    accountReference: string
    subAccountReference?: string
    page: string
    pageSize: string
    startDate?: string
    endDate?: string
    credit?: string
    debit?: string
    description?: string
    hasValidationErrors: boolean
    isPrisonerSubAccount: boolean
  }): Promise<
    | [Page<PrisonerTransactionResponse>, AccountBalanceResponse | SubAccountBalanceResponse]
    | [Page<PrisonerTransactionResponse>]
  > {
    const transactionsPromise = !hasValidationErrors
      ? this.getAccountTransactionsByReference({
          accountReference,
          subAccountReference,
          page,
          pageSize,
          startDate,
          endDate,
          credit,
          debit,
          description,
        })
      : Promise.resolve(emptyPage)

    if (isPrisonerSubAccount) {
      const balancePromise = subAccountReference
        ? this.getSubAccountBalance(accountReference, subAccountReference)
        : this.getAccountBalance(accountReference)
      return Promise.all([transactionsPromise, balancePromise])
    }
    return Promise.all([transactionsPromise])
  }

  getAccountByReference(accountReference: string): Promise<AccountResponse> {
    return this.prisonerFinanceApiClient.getAccountByReference(accountReference)
  }

  postTransaction(transaction: TransactionRequest): Promise<CreatedTransactionResponse> {
    return this.prisonerFinanceApiClient.postTransaction(transaction)
  }

  postBatchTransaction(transaction: CreateBatchTransactionFormRequest): Promise<CreatedTransactionResponse> {
    return this.prisonerFinanceApiClient.postBatchTransactions(transaction)
  }
}
