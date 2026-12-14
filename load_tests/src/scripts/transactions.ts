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

interface AccountResponse {
  id: string
  referenc: string
  createdB: string
  createdA: string
  type: string
  subAccount: [
    {
      id: string
      reference: string
      parentAccountId: string
      createdBy: string
      createdAt: string
    },
  ]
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

async function resolveAccount(accountReference: string, subAccountReference: string) {
  const response = await fetch(`${GENERAL_LEDGER_URL}/accounts?reference=${accountReference}`, {
    method: 'GET',
    headers: await buildHeaders(),
  })
  const body = (await response.json()) as AccountResponse
  console.log(body)
}

async function testCreateTransaction() {
  // createTransaction('87153a34-31c9-42fb-9ecf-6f2bd4b620f0', 'f115c2ba-f34c-4acf-a960-3535603275fa', 10)
  resolveAccount('E4666ZX', '')
}

await testCreateTransaction()

export const stopShoutingAtMeEsLint = 0
