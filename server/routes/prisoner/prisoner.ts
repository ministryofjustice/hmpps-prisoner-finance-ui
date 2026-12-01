import { Request, Response, NextFunction, Router } from 'express'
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
import { capitalize } from 'lodash'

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

    function formatName(firstName : string, lastName : string) : string {
      return capitalize(lastName) + ', ' + capitalize(firstName)
    }

   prisonerRouter.use((req :Request, res:Response, next:NextFunction)=>{
      const {firstName, lastName} = res.locals.prisonerDetails
      // text = firstName? formatName(firstName, lastName) : req.params.prisonNumber as string

      res.locals.breadcrumbs?.addItems({ text: formatName(firstName, lastName) , href: '' })
      next()
    })


  prisonerRouter.use('/:prisonNumber/account', prisonerTransactionsRouter(services))
  prisonerRouter.use('/:prisonNumber', prisonerHoldsRouter(services))
  prisonerRouter.use('/:prisonNumber', prisonerAdvancesRouter(services))
  prisonerRouter.use('/:prisonNumber', prisonerSubscriptionsRouter(services))
  prisonerRouter.use('/:prisonNumber/money/credit-a-prisoner', creditAPrisonerRouter(services))
  prisonerRouter.get('/:prisonNumber', prisonerProfileController(services))

  return prisonerRouter
}
