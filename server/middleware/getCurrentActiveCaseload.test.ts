import { PermissionsService } from '@ministryofjustice/hmpps-prison-permissions-lib'
import { Request, Response } from 'express'
import { ApplicationInfo } from '../applicationInfo'

import AuditService from '../services/auditService'
import PrisonApiService from '../services/prisonApiService'
import PrisonerFinanceService from '../services/prisonerFinanceService'
import PrisonerSearchService from '../services/prisonerSearchService'
import PrisonRegisterService from '../services/prisonRegisterService'
import FeatureFlagService from '../services/featureFlagService'
import PrisonerFinanceHoldsService from '../services/prisonerFinanceHoldsService'
import PrisonerFinanceAdvancesService from '../services/prisonerFinanceAdvancesService'
import PrisonerFinanceSubscriptionsService from '../services/prisonerFinanceSubscriptionsService'
import getCurrentActiveCaseLoad from './getCurrentActiveCaseLoad'
import ActiveCaseloadResponse from '../interfaces/ActiveCaseloadResponse'

jest.mock('../services/prisonApiService')

describe('getCurrentActiveCaseLoad', () => {
  const applicationInfo = null as undefined as ApplicationInfo
  const auditService = null as undefined as AuditService
  const prisonerFinanceService = null as undefined as PrisonerFinanceService
  const prisonerSearchService = null as undefined as PrisonerSearchService
  const prisonRegisterService = null as undefined as PrisonRegisterService
  const prisonApiService = new PrisonApiService(null) as jest.Mocked<PrisonApiService>
  const prisonPermissionsService = null as undefined as PermissionsService
  const featureFlagService = null as undefined as FeatureFlagService
  const prisonerFinanceHoldsService = null as undefined as PrisonerFinanceHoldsService
  const prisonerFinanceAdvancesService = null as undefined as PrisonerFinanceAdvancesService
  const prisonerFinanceSubscriptionsService = null as undefined as PrisonerFinanceSubscriptionsService

  let mockRes: Response
  let mockReq: Request
  const mockNext = () => {}

  const services = {
    applicationInfo,
    auditService,
    prisonerFinanceService,
    prisonerSearchService,
    prisonRegisterService,
    prisonApiService,
    prisonPermissionsService,
    featureFlagService,
    prisonerFinanceHoldsService,
    prisonerFinanceAdvancesService,
    prisonerFinanceSubscriptionsService,
  }

  beforeEach(() => {
    jest.resetAllMocks()
    mockReq = {} as undefined as Request
    mockRes = { locals: {} } as undefined as Response
  })

  it('should return the current active caseloadId', async () => {
    const activeCaseload: ActiveCaseloadResponse[] = [
      { caseLoadId: 'LEI', description: 'TEST', type: 'TEST', caseloadFunction: 'TEST', currentlyActive: true },
    ]
    prisonApiService.getUserCaseloads.mockResolvedValue(activeCaseload)
    const returnFunction = getCurrentActiveCaseLoad(services)
    await returnFunction(mockReq, mockRes, mockNext)
    expect(mockRes.locals.accountReference).toBe(activeCaseload[0].caseLoadId)
  })
})
