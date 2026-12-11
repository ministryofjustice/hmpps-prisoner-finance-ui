import { NextFunction, Request, Response } from 'express'
import { Services } from '../../../services'
import { AuditPage, SubjectType } from '../../../services/auditService'
import buildPaginationItems from '../../../utils/mojPaginationHelper'
import pageNumberQuerySchema from '../../../validators/pageNumberQueryValidator'
import { PrisonerSubscriptionResponse } from '../../../interfaces/PrisonerSubscriptionResponse'

class SubscriptionController {
  constructor(private readonly services: Services) {}

  public getSubscriptions = async (req: Request, res: Response, next: NextFunction) => {
    const accountReference = req.params.accountReference.toString()

    await this.services.auditService.logPageView(AuditPage.PRISONER_SUBSCRIPTIONS, {
      who: res.locals.user.username,
      correlationId: req.id,
      subjectType: SubjectType.PRISONER,
      subjectId: accountReference,
    })

    const parsedQueries = pageNumberQuerySchema.safeParse(req.query)

    const pageNumber = parsedQueries.data.page.toString()

    const [pagedSubscriptions, subscriptionSummary] = await Promise.all([
      this.services.prisonerFinanceSubscriptionsService.getSubscriptions(
        accountReference,
        pageNumber,
        !parsedQueries.success,
      ),
      this.services.prisonerFinanceSubscriptionsService.getSubscriptionsSummary(accountReference),
    ])

    const { content, ...paginationItems } = parsedQueries.success
      ? buildPaginationItems<PrisonerSubscriptionResponse, typeof pageNumberQuerySchema>({
          ...pagedSubscriptions,
          filters: parsedQueries.data,
        })
      : { content: [] as PrisonerSubscriptionResponse[] }

    res.render('pages/prisoner/subscriptions/subscriptions', {
      subscriptions: content,
      prisonNumber: accountReference,
      paginationItems,
      subscriptionTotal: subscriptionSummary.weeklyPaymentAmount,
    })
  }
}

export default SubscriptionController
