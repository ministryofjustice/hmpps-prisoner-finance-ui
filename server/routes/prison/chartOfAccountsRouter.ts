import { Router, NextFunction, Request, Response } from 'express'
import createError from 'http-errors'
import ChartOfAccountsController from '../../controllers/prison/chartOfAccounts/chartOfAccountsController'
import { AuditPage } from '../../services/auditService'
import { Services } from '../../services'
import TransactionsController from '../../controllers/prisoner/transactions/transactionsController'

export default function routes(services: Services): Router {
  const chartOfAccountsRouter = Router({ mergeParams: true })
  const chartOfAccountsController = new ChartOfAccountsController(services)

  const transactionsController = new TransactionsController(services)

  chartOfAccountsRouter.use('/', (req, res, next) => {
    // if (req.featureFlags.SUBSCRIPTIONS_ENABLED === false) {
    //   return next(createError(404, 'Not found'))
    // }
    return next()
  })

  chartOfAccountsRouter.get('/', (req: Request, res: Response, next: NextFunction) => {
    res.locals.auditPage = AuditPage.CHART_OF_ACCOUNTS_LIST
    return chartOfAccountsController.getPrisonSubAccounts(req, res, next)
  })

  chartOfAccountsRouter.get('/:subAccountReference', async (req: Request, res: Response, next: NextFunction) => {
    /// res.locals.auditPage = AuditPage.CHART_OF_ACCOUNTS_LIST

    /// return chartOfAccountsController.getPrisonSubAccountTransactions(req, res, next)
    res.locals.subAccount = req.params.subAccountReference

    const caseLoadId = await chartOfAccountsController.getCurrentActiveCaseload(req, res, next)

    req.params.prisonNumber = caseLoadId

    res.locals.isPrisonSubAccount = true
    res.locals.headerTitle = `${req.params.subAccountReference} Transactions`
    res.locals.auditPage = AuditPage.PRISONER_CASH_TRANSACTIONS
    res.locals.showHolds = false
    return transactionsController.getTransactions(req, res, next)
  })

  return chartOfAccountsRouter
}
