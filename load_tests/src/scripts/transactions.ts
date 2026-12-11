import { randomUUIDv7 } from 'node:crypto'
import getAuthToken from './auth.js'

interface CreatePostingRequest {
  type: 'CR' | 'DR'
  amount: number
  subAccountId: string
  entrySequence: number
}
interface CreateTransactionRequest {
  reference: string
  description: string
  timestamp: string
  amount: number
  postings: CreatePostingRequest[]
  legacyTransactionId: number
  entrySequence: number
}

interface PostingResponse {
  type: 'CR' | 'DR'
  amount: number
  subAccountId: string
}

interface TransactionResponse {
  id: string
  createdBy: string
  createdAt: string
  reference: string
  description: string
  timestamp: string
  amount: number
  postings: PostingResponse[]
  legacyTransactionId: number
}
const GENERAL_LEDGER_URL = process.env.GENERAL_LEDGER_URL || ''

async function buildHeaders(): Promise<Record<string, string>> {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${await getAuthToken('API')}`,
    'Idempotency-Key': randomUUIDv7(),
  }
}

export const createTransaction = async (
  debitAccountID: string,
  creditAccountID: string,
  amount: number,
): Promise<TransactionResponse> => {
  const createTransactionRequest: CreateTransactionRequest = {
    reference: 'string',
    description: 'string',
    timestamp: new Date(Date.now()).toISOString(),
    amount,
    entrySequence: 1,
    postings: [
      {
        subAccountId: debitAccountID,
        type: 'DR',
        amount,
        entrySequence: 1,
      },
      {
        subAccountId: creditAccountID,
        type: 'CR',
        amount,
        entrySequence: 2,
      },
    ],
    legacyTransactionId: 0,
  }

  const response = await fetch(`${GENERAL_LEDGER_URL}/transactions`, {
    method: 'POST',
    headers: await buildHeaders(),
    body: JSON.stringify(createTransactionRequest, null, 2),
  })

  const body = (await response.json()) as TransactionResponse

  return body
}

export const stopShoutingAtMeEsLint = 0
