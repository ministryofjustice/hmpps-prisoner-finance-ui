import { Router, NextFunction, Request, Response } from 'express'
import TransactionController from '../../controllers/transactions/transactionsController'
import { AuditPage } from '../../services/auditService'
import { Services } from '../../services'
import { getPrisonerData, populatePrisonerDetails } from '../../middleware/populatePrisonerDetails'

export default function routes(services: Services): Router {
  const printTransactionsRouter = Router({ mergeParams: true })
  const transactionController = new TransactionController(services)

  printTransactionsRouter.get(
    '/:accountReference/account/print-preview',
    populatePrisonerDetails(services),
    getPrisonerData,
    (req: Request, res: Response, next: NextFunction) => {
      res.locals.auditPage = AuditPage.PRISONER_TRANSACTIONS_PRINT_PREVIEW
      return transactionController.printTransactions(req, res, next)
    },
  )

  printTransactionsRouter.get(
    '/:accountReference/account/transactions-csv',
    (req: Request, res: Response, next: NextFunction) => {
      res.locals.auditPage = AuditPage.PRISONER_TRANSACTIONS_CSV_DOWNLOAD
      return transactionController.downloadTransactionsCSV(req, res, next)
    },
  )

  return printTransactionsRouter
}
