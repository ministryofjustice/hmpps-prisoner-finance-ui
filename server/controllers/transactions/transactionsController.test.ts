import { PermissionsService } from '@ministryofjustice/hmpps-prison-permissions-lib'
import e, { Request, Response } from 'express'
import { ApplicationInfo } from '../../applicationInfo'
import AuditService, { AuditPage, SubjectType } from '../../services/auditService'
import PrisonerFinanceService from '../../services/prisonerFinanceService'
import PrisonRegisterService from '../../services/prisonRegisterService'
import PrisonerSearchService from '../../services/prisonerSearchService'
import { AccountBalanceResponse } from '../../interfaces/AccountBalanceResponse'
import { PrisonerTransactionResponse } from '../../interfaces/PrisonerTransactionResponse'
import { Page } from '../../interfaces/Pageable'
import PrisonApiService from '../../services/prisonApiService'
import FeatureFlagService from '../../services/featureFlagService'
import PrisonerFinanceHoldsService from '../../services/prisonerFinanceHoldsService'
import PrisonerFinanceAdvancesService from '../../services/prisonerFinanceAdvancesService'
import PrisonerFinanceSubscriptionsService from '../../services/prisonerFinanceSubscriptionsService'
import TransactionsController from './transactionsController'

jest.mock('../../applicationInfo')
jest.mock('../../services/auditService')
jest.mock('../../services/prisonerFinanceService')
jest.mock('../../services/prisonerSearchService')
jest.mock('../../services/prisonRegisterService')
jest.mock('../../services/prisonApiService')
jest.mock('@ministryofjustice/hmpps-prison-permissions-lib')
jest.mock('../../services/prisonerFinanceHoldsService')
jest.mock('../../services/prisonerFinanceAdvancesService')
jest.mock('../../services/prisonerFinanceSubscriptionsService')

describe('TransactionsController', () => {
  const applicationInfo = {} as unknown as jest.Mocked<ApplicationInfo>
  const auditService = new AuditService(null) as jest.Mocked<AuditService>
  const prisonerFinanceService = new PrisonerFinanceService(null) as jest.Mocked<PrisonerFinanceService>
  const prisonerSearchService = new PrisonerSearchService(null) as jest.Mocked<PrisonerSearchService>
  const prisonRegisterService = {} as unknown as jest.Mocked<PrisonRegisterService>
  const prisonPermissionsService = {} as unknown as jest.Mocked<PermissionsService>
  const prisonApiService = new PrisonApiService(null) as jest.Mocked<PrisonApiService>
  const featureFlagService = {} as unknown as jest.Mocked<FeatureFlagService>
  const prisonerFinanceHoldsService = new PrisonerFinanceHoldsService(null) as jest.Mocked<PrisonerFinanceHoldsService>
  const prisonerFinanceAdvancesService = new PrisonerFinanceAdvancesService(
    null,
  ) as jest.Mocked<PrisonerFinanceAdvancesService>
  const prisonerFinanceSubscriptionsService = new PrisonerFinanceSubscriptionsService(
    null,
  ) as jest.Mocked<PrisonerFinanceSubscriptionsService>

  const transactionsController: TransactionsController = new TransactionsController({
    applicationInfo,
    auditService,
    prisonerFinanceService,
    prisonerSearchService,
    prisonRegisterService,
    prisonPermissionsService,
    prisonApiService,
    featureFlagService,
    prisonerFinanceHoldsService,
    prisonerFinanceAdvancesService,
    prisonerFinanceSubscriptionsService,
  })

  const mockNext: e.NextFunction = jest.fn()

  const mockBalance: AccountBalanceResponse = { accountId: '', balanceDateTime: '', amount: 10 }

  beforeEach(() => {
    jest.resetAllMocks()
    prisonApiService.getUserCaseloads.mockResolvedValue([
      {
        caseLoadId: 'ASI',
        description: 'Ashfield (HMP)',
        type: 'INST',
        caseloadFunction: 'GENERAL',
        currentlyActive: true,
      },
    ])
    prisonerSearchService.getPrisonersBySearchTerm.mockResolvedValue({
      totalElements: 0,
      totalPages: 0,
      size: 0,
      content: [],
      number: 0,
      first: true,
      last: true,
      sort: {
        empty: true,
        sorted: true,
        unsorted: true,
      },
      numberOfElements: 0,
      pageable: {
        offset: 0,
        sort: {
          empty: true,
          sorted: true,
          unsorted: true,
        },
        pageSize: 0,
        paged: true,
        pageNumber: 0,
        unpaged: true,
      },
      empty: true,
    })
  })

  describe.each([
    { subAccount: 'CASH', headerTitle: 'Private cash transactions' },
    { subAccount: 'SPENDS', headerTitle: 'Spends transactions' },
    { subAccount: 'SAVINGS', headerTitle: 'Savings transactions' },
  ])('getTransactions for prisoner sub accounts', testValues => {
    const mockRes: Response = {
      locals: {
        user: { username: 'test-user' },
        subAccount: testValues.subAccount,
        auditPage: AuditPage.PRISONER_HOLDS,
        headerTitle: testValues.headerTitle,
        featureFlags: { HOLDS_ENABLED: true },
        isPrisonerSubAccount: true,
      },

      render: jest.fn(),
      redirect: jest.fn(),
      status: jest.fn().mockReturnThis(),
    } as unknown as Response

    const startDate = '10/10/2010'
    const endDate = '10/10/2020'
    const debit = 'false'
    const credit = 'true'

    const mockReq = {
      id: 'req-id-123',
      query: { startDate, endDate, debit, credit, page: '1' },
      params: { accountReference: 'ABC123XX' },
      protocol: 'http',
      get: jest.fn().mockReturnValue('localhost:3000'),
      originalUrl: '/audit',
    } as unknown as Request

    const mockTransactions: PrisonerTransactionResponse[] = [
      {
        date: '10-10-2010',
        legacyTransactionId: 123,
        description: 'Canteen transaction',
        credit: 10,
        debit: 10,
        location: 'LEI',
        accountType: testValues.subAccount,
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
    const holdBalance = 10

    beforeEach(async () => {
      prisonerFinanceService.getTransactionPage.mockResolvedValue([mockTransactionsPage, mockBalance])

      prisonerFinanceHoldsService.getHoldsBalanceForSubAccount.mockResolvedValue({
        amount: holdBalance,
        balanceDateTime: '',
        hoa: 0,
        whf: 0,
      })

      await transactionsController.getTransactions(mockReq, mockRes, mockNext)
    })

    it(`Should call audit - ${testValues.headerTitle}`, () => {
      expect(auditService.logPageView).toHaveBeenCalledWith(mockRes.locals.auditPage, {
        who: mockRes.locals.user.username,
        correlationId: mockReq.id,
        subjectType: SubjectType.PRISONER,
        subjectId: mockReq.params.accountReference,
      })
    })

    it(`Should get transaction page - ${testValues.headerTitle}`, () => {
      expect(prisonerFinanceService.getTransactionPage).toHaveBeenCalledWith({
        accountReference: mockReq.params.accountReference,
        startDate,
        endDate,
        page: '1',
        pageSize: '25',
        debit,
        credit,
        subAccountReference: mockRes.locals.subAccount,
        hasValidationErrors: false,
        isPrisonerSubAccount: true,
      })
    })

    it(`Should call render - ${testValues.headerTitle}`, () => {
      const subAccountHoldBalance = testValues.subAccount === 'SAVINGS' ? 0 : holdBalance
      expect(mockRes.render).toHaveBeenCalledWith('pages/transactions/transactions', {
        headerTitle: testValues.headerTitle,
        applicationName: 'Transactions',
        transactions: mockTransactions,
        currentBalance: mockBalance.amount,
        holdBalance: subAccountHoldBalance,
        totalBalance: mockBalance.amount + subAccountHoldBalance,
        paginationItems: expect.anything(),
        hasValidationErrors: false,
        filters: {
          startDate,
          endDate,
          debit,
          credit,
          selectedFilters: expect.anything(),
        },
        displayTotalBalance: false,
        printUrl: expect.anything(),
        isPrisonerSubAccount: true,
      })
    })
  })

  describe('get transactions for all accounts', () => {
    const mockRes: Response = {
      locals: {
        user: { username: 'test-user' },
        auditPage: AuditPage.PRISONER_HOLDS,
        featureFlags: { HOLDS_ENABLED: true },
        isPrisonerSubAccount: true,
      },
      render: jest.fn(),
      redirect: jest.fn(),
      status: jest.fn().mockReturnThis(),
    } as unknown as Response

    const startDate = '10/10/2010'
    const endDate = '10/10/2020'
    const debit = 'false'
    const credit = 'true'

    const mockReq = {
      id: 'req-id-123',
      query: { startDate, endDate, debit, credit, page: '1' },
      params: { accountReference: 'ABC123XX' },
      protocol: 'http',
      get: jest.fn().mockReturnValue('localhost:3000'),
      originalUrl: '/audit',
    } as unknown as Request

    const mockTransactions: PrisonerTransactionResponse[] = [
      {
        date: '10-10-2010',
        legacyTransactionId: 123,
        description: 'Canteen transaction',
        credit: 10,
        debit: 10,
        location: 'LEI',
        accountType: 'CASH',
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
    const holdBalance = 10

    beforeEach(async () => {
      prisonerFinanceService.getTransactionPage.mockResolvedValue([mockTransactionsPage, mockBalance])

      prisonerFinanceHoldsService.getHoldsBalance.mockResolvedValue({
        amount: holdBalance,
        balanceDateTime: '',
        hoa: 0,
        whf: 0,
      })

      await transactionsController.getTransactions(mockReq, mockRes, mockNext)
    })

    it(`Should call audit`, () => {
      expect(auditService.logPageView).toHaveBeenCalledWith(mockRes.locals.auditPage, {
        who: mockRes.locals.user.username,
        correlationId: mockReq.id,
        subjectType: SubjectType.PRISONER,
        subjectId: mockReq.params.accountReference,
      })
    })

    it(`Should get transaction page`, () => {
      expect(prisonerFinanceService.getTransactionPage).toHaveBeenCalledWith({
        accountReference: mockReq.params.accountReference,
        startDate,
        endDate,
        page: '1',
        pageSize: '25',
        debit,
        credit,
        subAccountReference: null,
        hasValidationErrors: false,
        isPrisonerSubAccount: true,
      })
    })

    it('Should call render', () => {
      expect(mockRes.render).toHaveBeenCalledWith('pages/transactions/transactions', {
        headerTitle: 'Transactions for all sub accounts',
        applicationName: 'Transactions',
        transactions: mockTransactions,
        currentBalance: mockBalance.amount,
        holdBalance,
        totalBalance: mockBalance.amount + holdBalance,
        paginationItems: expect.anything(),
        hasValidationErrors: false,
        filters: {
          startDate,
          endDate,
          debit,
          credit,
          selectedFilters: expect.anything(),
        },
        displayTotalBalance: true,
        printUrl: expect.anything(),
        isPrisonerSubAccount: true,
      })
    })
  })

  describe('getTransactions for prison sub account', () => {
    const startDate = '10/10/2010'
    const endDate = '10/10/2020'
    const debit = 'false'
    const credit = 'true'

    const mockRes: Response = {
      locals: {
        user: { username: 'test-user' },
        subAccount: '2501:CANT',
        auditPage: AuditPage.CHART_OF_ACCOUNTS_TRANSACTIONS,
        headerTitle: '',
        featureFlags: { HOLDS_ENABLED: false },
        isPrisonerSubAccount: false,
      },
      render: jest.fn(),
      redirect: jest.fn(),
      status: jest.fn().mockReturnThis(),
    } as unknown as Response

    const mockReq = {
      id: 'req-id-123',
      query: { startDate, endDate, debit, credit, page: '1' },
      params: { accountReference: 'LEI' },
      protocol: 'http',
      get: jest.fn().mockReturnValue('localhost:3000'),
      originalUrl: '/audit',
    } as unknown as Request

    const mockTransactions: PrisonerTransactionResponse[] = [
      {
        date: '10-10-2010',
        legacyTransactionId: 123,
        description: 'Canteen transaction',
        credit: 10,
        debit: 10,
        location: 'LEI',
        accountType: '',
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

    beforeEach(async () => {
      jest.resetAllMocks()

      prisonApiService.getUserCaseloads.mockResolvedValue([
        {
          caseLoadId: 'LEI',
          description: 'Leeds (HMP)',
          type: 'INST',
          caseloadFunction: 'GENERAL',
          currentlyActive: true,
        },
      ])

      prisonerFinanceService.getTransactionPage.mockResolvedValue([mockTransactionsPage, mockBalance])

      await transactionsController.getTransactions(mockReq, mockRes, mockNext)
    })

    it('Should call render', () => {
      expect(mockRes.render).toHaveBeenCalledWith('pages/transactions/transactions', {
        headerTitle: '',
        applicationName: 'Transactions',
        transactions: mockTransactions,
        paginationItems: expect.anything(),
        currentBalance: mockBalance.amount,
        holdBalance: 0,
        totalBalance: 10,
        filters: {
          startDate,
          endDate,
          debit,
          credit,
          selectedFilters: expect.anything(),
        },
        hasValidationErrors: false,
        displayTotalBalance: false,
        printUrl:
          '/prisoner/LEI/account/print-preview?startDate=10%2F10%2F2010&endDate=10%2F10%2F2020&debit=false&credit=true&subAccount=2501%3ACANT',
        isPrisonerSubAccount: false,
      })
    })

    it(`Should get transaction page - prison sub account`, () => {
      expect(prisonerFinanceService.getTransactionPage).toHaveBeenCalledWith({
        accountReference: mockReq.params.accountReference,
        startDate,
        endDate,
        page: '1',
        pageSize: '25',
        debit,
        credit,
        subAccountReference: mockRes.locals.subAccount,
        hasValidationErrors: false,
        isPrisonerSubAccount: false,
      })
    })

    it(`Should call audit for chart of accounts`, () => {
      expect(auditService.logPageView).toHaveBeenCalledWith(mockRes.locals.auditPage, {
        who: mockRes.locals.user.username,
        correlationId: mockReq.id,
        subjectType: SubjectType.PRISON,
        subjectId: mockReq.params.accountReference,
      })
    })
  })

  describe('Controller Error handling', () => {
    const mockRes: Response = {
      locals: {
        user: { username: 'test-user' },
        auditPage: AuditPage.PRISONER_HOLDS,
        featureFlags: { HOLDS_ENABLED: true },
      },
      render: jest.fn(),
      redirect: jest.fn(),
      status: jest.fn().mockReturnThis(),
    } as unknown as Response

    const mockReq = {
      id: 'req-id-123',
      query: {},
      params: { accountReference: 'ABC123XX' },
      protocol: 'http',
      get: jest.fn().mockReturnValue('localhost:3000'),
      originalUrl: '/audit',
    } as unknown as Request

    it('get transactions Should catch exceptions ', async () => {
      auditService.logPageView.mockRejectedValue(() => {
        throw new Error('Expected error')
      })

      await transactionsController.getTransactions(mockReq, mockRes, mockNext)

      expect(auditService.logPageView).toHaveBeenCalled()
      expect(mockRes.render).not.toHaveBeenCalled()
      expect(mockNext).toHaveBeenCalled()
    })
  })

  describe('printTransactions', () => {
    const accountReference = 'ABC123XX'
    const backLink = 'google.com'

    const mockRes: Response = {
      locals: {
        user: { username: 'test-user' },
        subAccount: 'CASH',
        auditPage: AuditPage.PRISONER_TRANSACTIONS_PRINT_PREVIEW,
        prisonerDetails: {
          firstName: 'John',
          lastName: 'Smith',
        },
      },
      render: jest.fn(),
      redirect: jest.fn(),
      status: jest.fn().mockReturnThis(),
    } as unknown as Response

    const mockedBalanceResponse = { accountId: '', balanceDateTime: '2026-03-10T10:48:28.094Z', amount: 4400 }
    const mockedBalanceResponseDateFormatted = '10 March 2026'

    beforeEach(() => {
      prisonerFinanceService.getAccountBalance.mockResolvedValue(mockedBalanceResponse)
    })

    test('Should render print transaction page', async () => {
      const mockTransactions: PrisonerTransactionResponse[] = [
        {
          date: '2026-03-10T10:48:28.094Z',
          legacyTransactionId: 123,
          description: 'Canteen transaction',
          credit: 10,
          debit: 10,
          location: 'LEI',
          accountType: 'CASH',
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

      const mockReq: Request = {
        id: 'req-id-123',
        query: { backLink },
        params: { accountReference },
        protocol: 'http',
        get: jest.fn().mockReturnValue('localhost:3000'),
        originalUrl: `/account/${accountReference}/print-preview`,
      } as unknown as Request

      prisonerFinanceService.getAccountTransactionsByReference.mockResolvedValue(mockTransactionsPage)

      await transactionsController.printTransactions(mockReq, mockRes, mockNext)

      expect(prisonerFinanceService.getAccountTransactionsByReference).toHaveBeenCalledWith({
        accountReference: mockReq.params.accountReference,
        page: '1',
        pageSize: '999999',
      })

      expect(mockRes.render).toHaveBeenCalledWith('pages/print/printTransactions', {
        downloadCsvParams: expect.anything(),
        displayTotalBalance: true,
        endDate: '10 March 2026',
        firstName: 'John',
        headerTitle: 'Prisoner Transaction history',
        hideHeader: true,
        lastName: 'Smith',
        accountReference: mockReq.params.accountReference,
        startDate: '10 March 2026',
        transactions: mockTransactionsPage.content,
        statementDate: expect.anything(),
        statementBalance: expect.anything(),
      })
    })

    test('Should return the statement balance and date of all accounts if subAccount is null', async () => {
      const mockTransactions: PrisonerTransactionResponse[] = [
        {
          date: '2026-03-10T10:48:28.094Z',
          legacyTransactionId: 123,
          description: 'Canteen transaction',
          credit: 10,
          debit: 10,
          location: 'LEI',
          accountType: 'CASH',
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

      const mockReq: Request = {
        id: 'req-id-123',
        query: { backLink },
        params: { accountReference },
        protocol: 'http',
        get: jest.fn().mockReturnValue('localhost:3000'),
        originalUrl: `/account/${accountReference}/print-preview`,
      } as unknown as Request

      prisonerFinanceService.getAccountTransactionsByReference.mockResolvedValue(mockTransactionsPage)

      await transactionsController.printTransactions(mockReq, mockRes, mockNext)

      expect(prisonerFinanceService.getAccountTransactionsByReference).toHaveBeenCalledWith({
        accountReference,
        page: '1',
        pageSize: '999999',
      })

      expect(prisonerFinanceService.getSubAccountBalance).toHaveBeenCalledTimes(0)

      expect(mockRes.render).toHaveBeenCalledWith(
        'pages/print/printTransactions',
        expect.objectContaining({
          statementBalance: mockedBalanceResponse.amount,
          statementDate: mockedBalanceResponseDateFormatted,
        }),
      )
    })

    test('Should return the statement balance and date of the account if the sub account is provided', async () => {
      const mockTransactions: PrisonerTransactionResponse[] = [
        {
          date: '2026-03-10T10:48:28.094Z',
          legacyTransactionId: 123,
          description: 'Canteen transaction',
          credit: 10,
          debit: 10,
          location: 'LEI',
          accountType: 'CASH',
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

      const mockReq: Request = {
        id: 'req-id-123',
        query: { backLink, subAccount: 'CASH' },
        params: { accountReference },
        protocol: 'http',
        get: jest.fn().mockReturnValue('localhost:3000'),
        originalUrl: `/account/${accountReference}/print-preview`,
      } as unknown as Request

      prisonerFinanceService.getAccountTransactionsByReference.mockResolvedValue(mockTransactionsPage)

      const mockedSubAccountBalance = { subAccountId: '', balanceDateTime: '2020-03-10T10:45:28.194Z', amount: 20 }
      const mockedSubAccountBalanceDateFormatted = '10 March 2020'

      prisonerFinanceService.getSubAccountBalance.mockResolvedValue(mockedSubAccountBalance)

      await transactionsController.printTransactions(mockReq, mockRes, mockNext)

      expect(prisonerFinanceService.getAccountTransactionsByReference).toHaveBeenCalledWith({
        accountReference,
        page: '1',
        subAccountReference: 'CASH',
        pageSize: '999999',
      })

      expect(prisonerFinanceService.getAccountBalance).toHaveBeenCalledTimes(0)

      expect(mockRes.render).toHaveBeenCalledWith(
        'pages/print/printTransactions',
        expect.objectContaining({
          statementBalance: mockedSubAccountBalance.amount,
          statementDate: mockedSubAccountBalanceDateFormatted,
        }),
      )
    })

    test('Should pass startDate and endDate as the date of the first and last transaction when they are not specified as query params', async () => {
      const mockTransactions: PrisonerTransactionResponse[] = [
        {
          date: '2026-03-10T10:48:28.094Z',
          legacyTransactionId: 123,
          description: 'Canteen transaction',
          credit: 10,
          debit: 10,
          location: 'LEI',
          accountType: 'CASH',
          subAccountBalance: 100,
          accountBalance: 20,
        },
        {
          date: '2026-02-10T10:48:28.094Z',
          legacyTransactionId: 123,
          description: 'Canteen transaction',
          credit: 10,
          debit: 10,
          location: 'LEI',
          accountType: 'CASH',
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

      const mockReq: Request = {
        id: 'req-id-123',
        query: { backLink },
        params: { accountReference },
        protocol: 'http',
        get: jest.fn().mockReturnValue('localhost:3000'),
        originalUrl: `/account/${accountReference}/print-preview`,
      } as unknown as Request

      prisonerFinanceService.getAccountTransactionsByReference.mockResolvedValue(mockTransactionsPage)

      await transactionsController.printTransactions(mockReq, mockRes, mockNext)

      expect(prisonerFinanceService.getAccountTransactionsByReference).toHaveBeenCalledWith({
        accountReference: mockReq.params.accountReference,
        page: '1',
        pageSize: '999999',
      })

      expect(mockRes.render).toHaveBeenCalledWith('pages/print/printTransactions', {
        downloadCsvParams: expect.anything(),
        displayTotalBalance: true,
        endDate: '10 March 2026',
        firstName: 'John',
        headerTitle: 'Prisoner Transaction history',
        hideHeader: true,
        lastName: 'Smith',
        accountReference: mockReq.params.accountReference,
        startDate: '10 February 2026',
        transactions: mockTransactionsPage.content,
        statementDate: expect.anything(),
        statementBalance: expect.anything(),
      })
    })

    test('Should pass startDate and endDate as the filter parames when they are specified as query params', async () => {
      const mockTransactions: PrisonerTransactionResponse[] = [
        {
          date: '2026-03-10T10:48:28.094Z',
          legacyTransactionId: 123,
          description: 'Canteen transaction',
          credit: 10,
          debit: 10,
          location: 'LEI',
          accountType: 'CASH',
          subAccountBalance: 100,
          accountBalance: 20,
        },
        {
          date: '2026-02-10T10:48:28.094Z',
          legacyTransactionId: 123,
          description: 'Canteen transaction',
          credit: 10,
          debit: 10,
          location: 'LEI',
          accountType: 'CASH',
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

      const mockReq: Request = {
        id: 'req-id-123',
        query: { backLink, startDate: '26/10/2023', endDate: '26/12/2026' },
        params: { accountReference },
        protocol: 'http',
        get: jest.fn().mockReturnValue('localhost:3000'),
        originalUrl: `/account/${accountReference}/print-preview`,
      } as unknown as Request

      prisonerFinanceService.getAccountTransactionsByReference.mockResolvedValue(mockTransactionsPage)

      await transactionsController.printTransactions(mockReq, mockRes, mockNext)

      expect(auditService.logPageView).toHaveBeenCalledWith(AuditPage.PRISONER_TRANSACTIONS_PRINT_PREVIEW, {
        who: mockRes.locals.user.username,
        correlationId: mockReq.id,
        subjectType: SubjectType.PRISONER,
        subjectId: mockReq.params.accountReference,
      })

      expect(prisonerFinanceService.getAccountTransactionsByReference).toHaveBeenCalledWith({
        accountReference: mockReq.params.accountReference,
        page: '1',
        pageSize: '999999',
        startDate: mockReq.query.startDate,
        endDate: mockReq.query.endDate,
      })

      expect(mockRes.render).toHaveBeenCalledWith('pages/print/printTransactions', {
        downloadCsvParams: expect.anything(),
        displayTotalBalance: true,
        endDate: '26 December 2026',
        firstName: 'John',
        headerTitle: 'Prisoner Transaction history',
        hideHeader: true,
        lastName: 'Smith',
        accountReference: mockReq.params.accountReference,
        startDate: '26 October 2023',
        transactions: mockTransactionsPage.content,
        statementDate: expect.anything(),
        statementBalance: expect.anything(),
      })
    })
  })

  describe('downloadTransactionsCSV', () => {
    const accountReference = 'ABC123XX'

    const mockRes: Response = {
      locals: {
        user: { username: 'test-user' },
        subAccount: 'CASH',
        auditPage: AuditPage.PRISONER_TRANSACTIONS_CSV_DOWNLOAD,
        prisonerDetails: {
          firstName: 'John',
          lastName: 'Smith',
        },
      },
      render: jest.fn(),
      send: jest.fn(),
      attachment: jest.fn(),
      type: jest.fn(),
      redirect: jest.fn(),
      status: jest.fn().mockReturnThis(),
    } as unknown as Response

    const mockTransactions: PrisonerTransactionResponse[] = [
      {
        date: '2026-03-10T10:48:28.094Z',
        legacyTransactionId: 123,
        description: 'Canteen transaction',
        credit: 10,
        debit: 10,
        location: 'LEI',
        accountType: 'CASH',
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

    const mockReq: Request = {
      id: 'req-id-123',
      query: {},
      params: { accountReference },
      protocol: 'http',
      get: jest.fn().mockReturnValue('localhost:3000'),
      originalUrl: `/account/${accountReference}/print-preview`,
    } as unknown as Request

    beforeEach(async () => {
      prisonerFinanceService.getAccountTransactionsByReference.mockResolvedValue(mockTransactionsPage)
      await transactionsController.downloadTransactionsCSV(mockReq, mockRes, mockNext)
    })

    test('Should log audit', () => {
      expect(auditService.logPageView).toHaveBeenCalledWith(AuditPage.PRISONER_TRANSACTIONS_CSV_DOWNLOAD, {
        who: mockRes.locals.user.username,
        correlationId: mockReq.id,
        subjectType: SubjectType.PRISONER,
        subjectId: accountReference,
      })
    })

    test('Should get transactions', () => {
      expect(prisonerFinanceService.getAccountTransactionsByReference).toHaveBeenCalledWith({
        accountReference,
        page: '1',
        pageSize: '999999',
      })
    })

    test('Should create a buffer', async () => {
      expect(mockRes.attachment).toHaveBeenCalled()
      expect(mockRes.type).toHaveBeenCalledWith('text/csv')
      expect(mockRes.send).toHaveBeenCalled()
    })
  })
})
