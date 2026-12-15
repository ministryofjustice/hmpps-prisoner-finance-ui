import { Router, NextFunction, Request, Response } from 'express'
import createError from 'http-errors'
import ChartOfAccountsController from '../../controllers/prison/chartOfAccounts/chartOfAccountsController'
import { AuditPage } from '../../services/auditService'
import { Services } from '../../services'
import TransactionsController from '../../controllers/transactions/transactionsController'
import getCurrentActiveCaseload from '../../middleware/getCurrentActiveCaseLoad'

export default function routes(services: Services): Router {
  const chartOfAccountsRouter = Router({ mergeParams: true })
  const chartOfAccountsController = new ChartOfAccountsController(services)

  const transactionsController = new TransactionsController(services)

  chartOfAccountsRouter.use('/', getCurrentActiveCaseload(services), (req, res, next) => {
    if (res.locals.featureFlags.CHART_OF_ACCOUNTS_ENABLED === false) {
      return next(createError(404, 'Not found'))
    }
    return next()
  })

  chartOfAccountsRouter.get('/', (req: Request, res: Response, next: NextFunction) => {
    res.locals.auditPage = AuditPage.CHART_OF_ACCOUNTS_LIST
    req.params.accountReference = res.locals.accountReference
    return chartOfAccountsController.getPrisonSubAccounts(req, res, next)
  })

  chartOfAccountsRouter.get('/:subAccountReference', async (req: Request, res: Response, next: NextFunction) => {
    req.params.accountReference = res.locals.accountReference
    res.locals.subAccount = req.params.subAccountReference
    res.locals.breadcrumbs.addItems({ text: 'Prison accounts', href: '/prison' })
    res.locals.isPrisonerSubAccount = false
    res.locals.headerTitle = `${req.params.subAccountReference} transactions`
    res.locals.auditPage = AuditPage.CHART_OF_ACCOUNTS_TRANSACTIONS
    res.locals.showHolds = false
    return transactionsController.getTransactions(req, res, next)
  })

  return chartOfAccountsRouter
}
