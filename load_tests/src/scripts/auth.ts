import { HMPPS_AUTH_URL } from '../constants.js'

async function authenticate(clientID: string, clientSecret: string): Promise<string> {
  const basicToken = Buffer.from(`${clientID}:${clientSecret}`, 'utf-8').toString('base64')

  const response = await fetch(`${HMPPS_AUTH_URL}/auth/oauth/token?grant_type=client_credentials`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${basicToken}`,
      'Content-Type': 'application/json',
    },
  })

  const responseJson = (await response.json()) as { access_token: string }

  return responseJson.access_token
}

type Service = 'UI' | 'API'
export default async function getAuthToken(service: Service): Promise<string> {
  let clientID = process.env.UI_CLIENT_ID || ''
  let clientSecret = process.env.CLIENT_SECRET || ''
  if (service === 'API') {
    clientID = process.env.API_CLIENT_ID || ''
    clientSecret = process.env.API_CLIENT_SECRET || ''
  }

  return authenticate(clientID, clientSecret)
}
