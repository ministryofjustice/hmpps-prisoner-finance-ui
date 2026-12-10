export async function getAuthToken(): Promise<string> {
    const clientID = process.env.CLIENT_ID || ""
    const clientSecret = process.env.CLIENT_SECRET || ""
    const authUrl = process.env.HMPPS_AUTH_URL || "";

    const basicToken = Buffer.from(`${clientID}:${clientSecret}`, 'utf-8').toString('base64')

    const response = await fetch(`${authUrl}/auth/oauth/token?grant_type=client_credentials`, {
        method: "POST",
        headers: {
            'Authorization': `Basic ${basicToken}`,
            'Content-Type': 'application/json'
        }
    });

    const responseJson = (await response.json()) as {access_token: string} 
    
    return responseJson.access_token;
}