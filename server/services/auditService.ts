import HmppsAuditClient, { AuditEvent } from '../data/hmppsAuditClient'

export enum AuditPage {
  PRISONER_FINANCE_HOME = 'PRISONER_FINANCE_HOME_PAGE',
  FIND_PRISONER = 'FIND_PRISONER_PAGE',
  PRISONER_FINANCIAL_PROFILE = 'PRISONER_FINANCIAL_PROFILE_PAGE',

  // Transaction pages
  PRISONER_TRANSACTIONS = 'PRISONER_TRANSACTIONS_PAGE',
  PRISONER_TRANSACTIONS_PRINT_PREVIEW = 'PRISONER_TRANSACTIONS_PRINT_PREVIEW_PAGE',
  PRISONER_TRANSACTIONS_CSV_DOWNLOAD = 'PRISONER_TRANSACTIONS_CSV_DOWNLOAD_PAGE',
  PRISONER_CASH_TRANSACTIONS = 'PRISONER_CASH_TRANSACTIONS_PAGE',
  PRISONER_SPENDS_TRANSACTIONS = 'PRISONER_SPENDS_TRANSACTIONS_PAGE',
  PRISONER_SAVINGS_TRANSACTIONS = 'PRISONER_SAVINGS_TRANSACTIONS_PAGE',

  // Holds
  PRISONER_HOLDS = 'PRISONER_HOLDS_PAGE',

  // Advances
  PRISONER_ADVANCES = 'PRISONER_ADVANCES_PAGE',
  PRISONER_ADVANCE_DETAIL = 'PRISONER_ADVANCE_DETAIL_PAGE',

  // Subscriptions
  PRISONER_SUBSCRIPTIONS = 'PRISONER_SUBSCRIPTIONS_PAGE',

  // Credit a prisoner wizard
  CREDIT_A_PRISONER_WIZARD_TO = 'CREDIT_A_PRISONER_WIZARD_TO_PAGE',
  CREDIT_A_PRISONER_WIZARD_FROM = 'CREDIT_A_PRISONER_WIZARD_FROM_PAGE',
  CREDIT_A_PRISONER_WIZARD_AMOUNT = 'CREDIT_A_PRISONER_WIZARD_AMOUNT_PAGE',
  CREDIT_A_PRISONER_WIZARD_CONFIRMATION = 'CREDIT_A_PRISONER_WIZARD_CONFIRMATION_PAGE',

  // Grant bonus wizard
  GRANT_BONUS_WIZARD_SELECT_CASELOAD = 'GRANT_BONUS_WIZARD_SELECT_CASELOAD_PAGE',
  GRANT_BONUS_WIZARD_SELECT_AMOUNT = 'GRANT_BONUS_WIZARD_SELECT_AMOUNT_PAGE',
  GRANT_BONUS_WIZARD_CONFIRMATION = 'GRANT_BONUS_WIZARD_CONFIRMATION_PAGE',

  // Chart of accounts
  CHART_OF_ACCOUNTS_LIST = 'CHART_OF_ACCOUNTS_LIST_PAGE',
  CHART_OF_ACCOUNTS_TRANSACTIONS = 'CHART_OF_ACCOUNTS_TRANSACTIONS_PAGE',
}

export enum SearchRequest {
  FIND_PRISONER = 'FIND_PRISONER_SEARCH',
}

export enum SubjectType {
  SEARCH_TERM = 'SEARCH_TERM_ID',
  PRISONER = 'PRISONER_ID',
  PRISON = 'PRISON_ID',
}

export interface AuditEventDetails {
  who: string
  subjectId?: string
  subjectType?: string
  correlationId?: string
  details?: object
}

export default class AuditService {
  constructor(private readonly hmppsAuditClient: HmppsAuditClient) {}

  async logAuditEvent(event: AuditEvent) {
    await this.hmppsAuditClient.sendMessage(event)
  }

  async logPageView(page: AuditPage, eventDetails: AuditEventDetails) {
    const event: AuditEvent = {
      ...eventDetails,
      what: `PAGE_VIEW_${page}`,
    }
    await this.hmppsAuditClient.sendMessage(event)
  }

  async logSearchRequest(searchRequest: SearchRequest, eventDetails: AuditEventDetails) {
    const event: AuditEvent = {
      ...eventDetails,
      what: `SEARCH_REQUEST_${searchRequest}`,
    }
    await this.hmppsAuditClient.sendMessage(event)
  }
}
