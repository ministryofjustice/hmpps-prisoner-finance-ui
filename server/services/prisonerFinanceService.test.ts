import PrisonerFinanceApiClient from '../clients/prisonerFinanceApi'
import { Page } from '../interfaces/Pageable'
import { PrisonerTransactionResponse } from '../interfaces/PrisonerTransactionResponse'
import PrisonerFinanceService from './prisonerFinanceService'

jest.mock('../clients/prisonerFinanceApi')
jest.mock('../../logger')

describe('AuditHistoryService', () => {
  const apiClient = new PrisonerFinanceApiClient(null) as jest.Mocked<PrisonerFinanceApiClient>
  let service: PrisonerFinanceService

  beforeEach(() => {
    service = new PrisonerFinanceService(apiClient)
  })

  afterEach(() => {
    jest.resetAllMocks()
  })

  const emptyPageTransactionsResponse: Page<PrisonerTransactionResponse> = {
    content: [],
    totalElements: 0,
    totalPages: 1,
    pageNumber: 1,
    pageSize: 99,
    isLastPage: true,
  }

  describe('getAccountTransactionsByReference', () => {
    it('should call the API client', async () => {
      apiClient.getAccountTransactionsByReference.mockResolvedValue(emptyPageTransactionsResponse)

      const prisonNumber = 'A1234BC'
      const subAccountReference = 'ABC'
      const startDate = '10/10/2010'
      const endDate = '10/10/2020'
      const page = '1'
      const debit = 'true'
      const credit = 'false'
      const description = 'desc'

      await service.getAccountTransactionsByReference({
        accountReference: prisonNumber,
        subAccountReference,
        page,
        pageSize: '25',
        startDate,
        endDate,
        debit,
        credit,
        description,
      })

      expect(apiClient.getAccountTransactionsByReference).toHaveBeenCalledWith({
        accountReference: prisonNumber,
        subAccountReference,
        page,
        pageSize: '25',
        startDate,
        endDate,
        debit,
        credit,
        description,
      })
    })
  })

  describe('getAccountBalance', () => {
    it('should call the API client with the prison number', async () => {
      const mockResponse = { accountId: '0000-0000-0000-0001', amount: 100.5, balanceDateTime: '2023-01-01' }
      apiClient.getAccountBalance.mockResolvedValue(mockResponse)

      const result = await service.getAccountBalance('A1234BC')

      expect(apiClient.getAccountBalance).toHaveBeenCalledWith('A1234BC')
      expect(result).toEqual(mockResponse)
    })
  })

  describe('getSubAccountBalances', () => {
    const prisonNumber = 'A1234BC'
    const mockBalance = { subAccountId: '123', balanceDateTime: 'now', amount: 50 }

    it('should return balances for all three sub-accounts on success', async () => {
      apiClient.getSubAccountBalance.mockResolvedValue(mockBalance)

      const result = await service.getPrisonerSubAccountBalances(prisonNumber)

      expect(apiClient.getSubAccountBalance).toHaveBeenCalledTimes(3)
      expect(apiClient.getSubAccountBalance).toHaveBeenCalledWith(prisonNumber, 'SPENDS')
      expect(apiClient.getSubAccountBalance).toHaveBeenCalledWith(prisonNumber, 'CASH')
      expect(apiClient.getSubAccountBalance).toHaveBeenCalledWith(prisonNumber, 'SAVINGS')

      expect(result).toEqual({
        SPENDS: mockBalance,
        CASH: mockBalance,
        SAVINGS: mockBalance,
      })
    })
  })

  describe('getSubAccountBalance', () => {
    const prisonNumber = 'A1234BC'
    const mockBalance = { subAccountId: '123', balanceDateTime: 'now', amount: 50 }

    it('should return balance for sub-account on success', async () => {
      apiClient.getSubAccountBalance.mockResolvedValue(mockBalance)

      const result = await service.getSubAccountBalance(prisonNumber, 'SPENDS')

      expect(apiClient.getSubAccountBalance).toHaveBeenCalled()
      expect(apiClient.getSubAccountBalance).toHaveBeenCalledWith(prisonNumber, 'SPENDS')

      expect(result).toEqual(mockBalance)
    })

    it('should return default zeroed values if the API returns a 404', async () => {
      apiClient.getSubAccountBalance.mockRejectedValueOnce({ responseStatus: 404 })

      const result = await service.getSubAccountBalance(prisonNumber, 'CASH')

      expect(result).toEqual({ subAccountId: '', balanceDateTime: '', amount: 0 })
    })

    it('should throw an error if the API returns a non-404 error', async () => {
      apiClient.getSubAccountBalance.mockRejectedValue(new Error('API Down'))

      await expect(service.getSubAccountBalance(prisonNumber, 'CASH')).rejects.toThrow('API Down')
    })
  })

  describe('getTransactionPage', () => {
    it('should call both getTransactions and getBalance when there are no validation errors and is prisonerSubAccount', async () => {
      const mockResponse = { accountId: '0000-0000-0000-0001', amount: 100.5, balanceDateTime: '2023-01-01' }
      apiClient.getAccountBalance.mockResolvedValue(mockResponse)
      apiClient.getAccountTransactionsByReference.mockResolvedValue(emptyPageTransactionsResponse)

      const prisonNumber = 'A1234BC'
      const startDate = '10/10/2010'
      const endDate = '10/10/2020'
      const page = '1'
      const description = 'Mars Bar'

      const result = await service.getTransactionPage({
        accountReference: prisonNumber,
        page,
        pageSize: '25',
        startDate,
        endDate,
        description,
        hasValidationErrors: false,
        isPrisonerSubAccount: true,
      })

      expect(apiClient.getAccountBalance).toHaveBeenCalledWith('A1234BC')
      expect(apiClient.getAccountTransactionsByReference).toHaveBeenCalledWith({
        accountReference: prisonNumber,
        page,
        pageSize: '25',
        startDate,
        endDate,
        description,
      })

      expect(result).toEqual([emptyPageTransactionsResponse, mockResponse])
    })

    it('should only call getBalance when there are validation errors and is prisonerSubAccount', async () => {
      const mockResponse = { accountId: '0000-0000-0000-0001', amount: 100.5, balanceDateTime: '2023-01-01' }
      apiClient.getAccountBalance.mockResolvedValue(mockResponse)
      apiClient.getAccountTransactionsByReference.mockResolvedValue(emptyPageTransactionsResponse)

      const prisonNumber = 'A1234BC'
      const startDate = '10/10/2010'
      const endDate = '10/10/2020'
      const page = '1'

      const result = await service.getTransactionPage({
        accountReference: prisonNumber,
        page,
        pageSize: '25',
        startDate,
        endDate,
        hasValidationErrors: true,
        isPrisonerSubAccount: true,
      })

      expect(apiClient.getAccountBalance).toHaveBeenCalledWith('A1234BC')
      expect(apiClient.getAccountTransactionsByReference).not.toHaveBeenCalled()

      expect(result).toEqual([emptyPageTransactionsResponse, mockResponse])
    })

    it('should not call getBalance for prisonAccounts', async () => {
      apiClient.getAccountTransactionsByReference.mockResolvedValue(emptyPageTransactionsResponse)

      const prisonNumber = 'A1234BC'
      const startDate = '10/10/2010'
      const endDate = '10/10/2020'
      const page = '1'
      const description = 'Mars Bar'

      const result = await service.getTransactionPage({
        accountReference: prisonNumber,
        page,
        pageSize: '25',
        startDate,
        endDate,
        description,
        hasValidationErrors: false,
        isPrisonerSubAccount: false,
      })

      expect(apiClient.getAccountBalance).not.toHaveBeenCalled()
      expect(apiClient.getAccountTransactionsByReference).toHaveBeenCalledWith({
        accountReference: prisonNumber,
        page,
        pageSize: '25',
        startDate,
        endDate,
        description,
      })

      expect(result).toEqual([emptyPageTransactionsResponse])
    })
  })
})
