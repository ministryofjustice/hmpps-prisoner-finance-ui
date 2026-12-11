export interface CreateSubAccountRequest {
  subAccountReference: string
}

export interface SubAccountResponse {
  id: string
  reference: string
  parentAccountId: string
}
