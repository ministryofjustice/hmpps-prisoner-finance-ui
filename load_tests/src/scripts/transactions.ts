import { randomUUIDv7 } from 'node:crypto'
import getAuthToken from './auth.js'
import prisonerReferencesList from '../data/prisonerAccountReferences.json' with { type: 'json' }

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

interface SubAccount {
      id: string
      reference: string
      parentAccountId: string
      createdBy: string
      createdAt: string
}

interface AccountResponse {
  id: string
  reference: string
  createdBy: string
  createdAt: string
  type: string
  subAccounts: SubAccount[]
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



export async function resolveAccount(accountReference: string, subAccountReference: string) : Promise<string> {
  
  const response = await fetch(`${GENERAL_LEDGER_URL}/accounts?reference=${accountReference}`, {
    method: 'GET',
    headers: await buildHeaders(),
  })
  
  const accounts = (await response.json()) as AccountResponse[]

  const account = accounts[0]
  if (!account) {
    throw new Error(`Account "${accountReference}" not found`)
  }

  const subAccount = account.subAccounts.find((x) => x.reference === subAccountReference)

  if (!subAccount) {
    throw new Error(`Sub-account "${subAccountReference}" not found under account "${accountReference}"`)
  }
  
  return subAccount.id
}

function selectRandomPrisoners(count : number = 5) {

  var selectedPrisoners : string[] = []

  for (let index = 0; index < count; index++) {
    const random = Math.floor(Math.random() * prisonerReferencesList.length)
    
    var selectedPrisoner = prisonerReferencesList[random] as string

    while(selectedPrisoners.find((x) => x === selectedPrisoner )){  
      const random = Math.floor(Math.random() * prisonerReferencesList.length)
      selectedPrisoner = prisonerReferencesList[random] as string     
    }

    selectedPrisoners.push(selectedPrisoner)      
  }
}


async function testCreateTransaction() {
  
  selectRandomPrisoners(5)

  const prisonerSubAccountId: string = await resolveAccount('E4666ZX', 'CASH')
  const prisonSubAccount: string = await  resolveAccount('XXI', '5239:SGY')

  // TODO: We should create a 1000 random transacions per selected prisoner

  // await createTransaction(prisonerSubAccountId, prisonSubAccount, 20)

  console.log(prisonerSubAccountId)
  console.log(prisonSubAccount)
}

await testCreateTransaction()

export const stopShoutingAtMeEsLint = 0
