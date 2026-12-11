import { PermissionsService } from '@ministryofjustice/hmpps-prison-permissions-lib'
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

jest.mock('../applicationInfo')
jest.mock('../services/auditService')
jest.mock('../services/prisonerFinanceService')
jest.mock('../services/prisonerSearchService')
jest.mock('../services/prisonRegisterService')
jest.mock('../services/prisonApiService')
jest.mock('../services/prisonerFinanceHoldsService')
jest.mock('../services/prisonerFinanceAdvancesService')
jest.mock('../services/prisonerFinanceSubscriptionsService')
jest.mock('@ministryofjustice/hmpps-prison-permissions-lib')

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

const mockServices = {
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
}

export default mockServices
