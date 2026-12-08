import { Request, Response, NextFunction, Router } from 'express'
import { capitalize } from 'lodash'
import { Services } from '../../services'
import { getPrisonerData, populatePrisonerDetails } from '../../middleware/populatePrisonerDetails'
import getPrisonNames from '../../middleware/getPrisonNames'
import prisonerNotFoundHandler from '../../middleware/prisonerNotFoundHandler'
import creditAPrisonerRouter from '../creditAPrisoner/creditAPrisoner'
import prisonerTransactionsRouter from './transactions/prisonerTransactions'
import prisonerHoldsRouter from './holds/prisonerHolds'
import prisonerAdvancesRouter from './advances/prisonerAdvances'
import prisonerSubscriptionsRouter from './subscriptions/prisonerSubscriptions'
import FindPrisonerController from '../../controllers/prisoner/findPrisoner/findPrisonerController'
import prisonerProfileController from './profile/prisonerProfile'

export default function routes(services: Services): Router {
  const prisonerRouter = Router()
  const findPrisonerController = new FindPrisonerController(services)

  prisonerRouter.get('/', findPrisonerController.getFindPrisoner)

  // default middlewares
  prisonerRouter.use(
    '/:prisonNumber',
    populatePrisonerDetails(services),
    getPrisonerData,
    getPrisonNames(services),
    prisonerNotFoundHandler,
  )
  prisonerRouter.get('/:prisonNumber', prisonerProfileController(services))

  function formatName(firstName: string, lastName: string): string {
    return `${capitalize(lastName)}, ${capitalize(firstName)}`
  }

  prisonerRouter.use('/:prisonNumber', (req: Request, res: Response, next: NextFunction) => {
    // Default to undefined and fallback to prisonNumber incase service unreachable
    const prisonNumber = req.params.prisonNumber as string
    const { firstName, lastName } = res.locals.prisonerDetails ?? {}
    const text = firstName ? formatName(firstName, lastName) : prisonNumber

    res.locals.breadcrumbs?.addItems({ text, href: `/prisoner/${prisonNumber}` })
    next()
  })

  prisonerRouter.use('/:prisonNumber/account', prisonerTransactionsRouter(services))
  prisonerRouter.use('/:prisonNumber/holds', prisonerHoldsRouter(services))
  prisonerRouter.use('/:prisonNumber/advances', prisonerAdvancesRouter(services))
  prisonerRouter.use('/:prisonNumber/subscriptions', prisonerSubscriptionsRouter(services))
  prisonerRouter.use('/:prisonNumber/money/credit-a-prisoner', creditAPrisonerRouter(services))

  return prisonerRouter
}
