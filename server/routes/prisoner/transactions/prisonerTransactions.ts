import { Router, NextFunction, Request, Response } from 'express'
import TransactionController from '../../../controllers/transactions/transactionsController'
import { AuditPage } from '../../../services/auditService'
import { Services } from '../../../services'
import { getPrisonerData, populatePrisonerDetails } from '../../../middleware/populatePrisonerDetails'

export default function routes(services: Services): Router {
  const prisonerTransactionsRouter = Router({ mergeParams: true })
  const transactionController = new TransactionController(services)

  prisonerTransactionsRouter.get('/', (req: Request, res: Response, next: NextFunction) => {
    res.locals.auditPage = AuditPage.PRISONER_TRANSACTIONS
    return transactionController.getTransactions(req, res, next)
  })

  prisonerTransactionsRouter.get('/private-cash', (req: Request, res: Response, next: NextFunction) => {
    res.locals.subAccount = 'CASH'
    res.locals.headerTitle = 'Private cash transactions'
    res.locals.auditPage = AuditPage.PRISONER_CASH_TRANSACTIONS
    return transactionController.getTransactions(req, res, next)
  })

  prisonerTransactionsRouter.get('/spends', (req: Request, res: Response, next: NextFunction) => {
    res.locals.subAccount = 'SPENDS'
    res.locals.headerTitle = 'Spends transactions'
    res.locals.auditPage = AuditPage.PRISONER_SPENDS_TRANSACTIONS
    return transactionController.getTransactions(req, res, next)
  })

  prisonerTransactionsRouter.get('/savings', (req: Request, res: Response, next: NextFunction) => {
    res.locals.subAccount = 'SAVINGS'
    res.locals.headerTitle = 'Savings transactions'
    res.locals.auditPage = AuditPage.PRISONER_SAVINGS_TRANSACTIONS
    return transactionController.getTransactions(req, res, next)
  })

  prisonerTransactionsRouter.get(
    '/print-preview',
    populatePrisonerDetails(services),
    getPrisonerData,
    (req: Request, res: Response, next: NextFunction) => {
      res.locals.auditPage = AuditPage.PRISONER_TRANSACTIONS_PRINT_PREVIEW
      return transactionController.printTransactions(req, res, next)
    },
  )

  prisonerTransactionsRouter.get('/transactions-csv', (req: Request, res: Response, next: NextFunction) => {
    res.locals.auditPage = AuditPage.PRISONER_TRANSACTIONS_CSV_DOWNLOAD
    return transactionController.downloadTransactionsCSV(req, res, next)
  })

  return prisonerTransactionsRouter
}
