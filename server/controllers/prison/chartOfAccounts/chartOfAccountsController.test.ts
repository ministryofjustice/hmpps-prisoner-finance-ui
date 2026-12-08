import e, { Request, Response, NextFunction } from 'express'
import PrisonerFinanceService from '../../../services/prisonerFinanceService'
import mockServices from '../../../utils/unitTestHelper'
import ChartOfAccountsController from './chartOfAccountsController'
import { AuditPage } from '../../../services/auditService'
import { PrisonerTransactionResponse } from '../../../interfaces/PrisonerTransactionResponse'
import { Page } from '../../../interfaces/Pageable'

const chartOfAccountsController: ChartOfAccountsController = new ChartOfAccountsController(mockServices)

const mockNext: e.NextFunction = jest.fn()

describe('ChartOfAccountsController', () => {
  beforeEach(() => {
    jest.resetAllMocks()
  })

  describe('list of sub-accounts', () => {
    const subAccounts = [
      {
        id: '27410e48-1a26-4b65-8b82-d909408fd7b9',
        reference: '1101:AJ',
        parentAccountId: 'aa681e24-2752-4ac0-88db-29071a2f7f0f',
        createdBy: 'hmpps-prisoner-finance-sync-api-1',
        createdAt: '2026-11-05T13:57:56.744120Z',
      },
      {
        id: 'a81e5f47-45ec-41d3-9e24-7801b5443d52',
        reference: '1101:RELS',
        parentAccountId: 'aa681e24-2752-4ac0-88db-29071a2f7f0f',
        createdBy: 'hmpps-prisoner-finance-gl-api-1',
        createdAt: '2026-06-12T13:20:57.676983Z',
      },
      {
        id: 'b4256864-8550-4a39-95bd-bc7f0d848d8e',
        reference: '1101:TIR',
        parentAccountId: 'aa681e24-2752-4ac0-88db-29071a2f7f0f',
        createdBy: 'hmpps-prisoner-finance-gl-api-1',
        createdAt: '2026-07-21T07:46:50.449369Z',
      },
      {
        id: '7e19cec0-f139-4114-b04d-49c359bda3f8',
        reference: '1101:TLCASH',
        parentAccountId: 'aa681e24-2752-4ac0-88db-29071a2f7f0f',
        createdBy: 'hmpps-prisoner-finance-gl-api-1',
        createdAt: '2026-06-12T13:05:16.145099Z',
      },
    ]

    const mockRes: Response = {
      locals: {
        user: { username: 'test-user' },
        auditPage: AuditPage.CHART_OF_ACCOUNTS_LIST,
      },
      render: jest.fn(),
      redirect: jest.fn(),
      status: jest.fn().mockReturnThis(),
    } as unknown as Response

    const mockReq = {
      id: 'req-id-123',
      params: {},
      protocol: 'http',
      get: jest.fn().mockReturnValue('localhost:3000'),
      originalUrl: '/prison',
      query: {
        page: '1',
      },
      user: { token: 'ABC' },
    } as unknown as Request

    beforeEach(() => {
      mockServices.prisonApiService.getUserCaseloads.mockResolvedValue([
        {
          caseLoadId: 'LEI',
          description: 'Leeds HMP',
          type: '',
          caseloadFunction: 'GENERAL',
          currentlyActive: true,
        },
      ])

      mockServices.prisonerFinanceService.getAccountByReference.mockResolvedValue({
        id: 'aa681e24-2752-4ac0-88db-29071a2f7f0f',
        reference: 'LEI',
        createdBy: 'hmpps-prisoner-finance-gl-api-1',
        createdAt: '2026-01-29T16:35:42.484899Z',
        type: 'PRISON',
        subAccounts,
      })

      chartOfAccountsController.getPrisonSubAccounts(mockReq, mockRes, mockNext)
    })

    it('should call get user case loads', async () => {
      expect(mockServices.prisonApiService.getUserCaseloads).toHaveBeenCalledWith(mockReq.user?.token)
    })

    it('should call account by reference', async () => {
      expect(mockServices.prisonerFinanceService.getAccountByReference).toHaveBeenCalledWith('LEI')
    })

    it('should call render and render four sub accounts', () => {
      expect(mockRes.render).toHaveBeenCalledWith('pages/prison/chartofaccounts/accountlist', {
        subAccountList: subAccounts,
      })
    })
  })

  describe('view list of sub account transactions', () => {
    const subAccountReference = '74ea4736-d4ce-40f2-8bc3-4096f2751e5b'

    const mockRes: Response = {
      locals: {
        user: { username: 'test-user' },
        auditPage: AuditPage.CHART_OF_ACCOUNTS_LIST,
      },
      render: jest.fn(),
      redirect: jest.fn(),
      status: jest.fn().mockReturnThis(),
    } as unknown as Response

    const mockReq = {
      id: 'req-id-123',
      params: { subAccountReference },
      protocol: 'http',
      get: jest.fn().mockReturnValue('localhost:3000'),
      originalUrl: `/prison/${subAccountReference}`,
      query: {
        page: '1',
      },
      user: { token: 'ABC' },
      body: {
        caseLoadId: 'LEI',
      },
    } as unknown as Request

    beforeEach(() => {
      const mockTransactions: PrisonerTransactionResponse[] = [
        {
          date: '10-10-2010',
          legacyTransactionId: 123,
          description: 'Canteen transaction',
          credit: 10,
          debit: 10,
          location: 'LEI',
          accountType: 'accountType??',
          subAccountBalance: 100,
          accountBalance: 20,
        },
      ]

      const mockTransactionsPage: Page<PrisonerTransactionResponse> = {
        content: mockTransactions,
        totalElements: mockTransactions.length,
        totalPages: 1,
        pageNumber: 1,
        pageSize: 99,
        isLastPage: true,
      }

      const balanceResponse = { accountId: '', balanceDateTime: '', amount: 1000 }
      mockServices.prisonerFinanceService.getTransactionPage.mockResolvedValue([mockTransactionsPage, balanceResponse])

      chartOfAccountsController.getPrisonSubAccountTransactions(mockReq, mockRes, mockNext)
    })

    it('should call get transactions page for subaccount', async () => {
      const accountReference = 'LEI'

      expect(mockServices.prisonerFinanceService.getTransactionPage).toHaveBeenCalledWith({
        accountReference,
        subAccountReference,
        page: '1',
        pageSize: '25',
        startDate: undefined,
        endDate: undefined,
        credit: undefined,
        debit: undefined,
        description: undefined,
        hasValidationErrors: false,
      })
    })
  })
})
