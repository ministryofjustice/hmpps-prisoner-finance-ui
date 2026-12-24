import { scenario, StringBody } from "@gatling.io/core";
import { http, status } from "@gatling.io/http";
import type { Account } from "../interfaces/account.js";
import { getRandomSubAccountId } from "./utils.js";

export const createTransactionsScenario = ((apiToken: string, prisonerList: Account[], prisonList: Account[]) => {
    // in theory we could modify this to be unique per a request
    const testAmount = Math.floor(Math.random() * 1000) + 1;
    return scenario("Transactions Load Test")
        .exec(
            http("Create Transactions")
            .post(`http://localhost:8082/transactions`)
            .headers({
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${apiToken}`,
                    'Idempotency-Key': "#{randomUuid()}",
            })
            .body(
                StringBody(
                    JSON.stringify({
                            reference: 'string',
                            description: 'string',
                            timestamp: new Date(Date.now()).toISOString(),
                            amount: testAmount,
                            entrySequence: 1,
                            postings: [
                            {
                                subAccountId: getRandomSubAccountId(prisonerList),
                                type: 'DR',
                                amount: testAmount,
                                entrySequence: 1,
                            },
                            {
                                subAccountId: getRandomSubAccountId(prisonList),
                                type: 'CR',
                                amount: testAmount,
                                entrySequence: 2,
                            },
                            ],
                            legacyTransactionId: 0,
                    })
                )
            )
            .check(status().is(201))
        )
});