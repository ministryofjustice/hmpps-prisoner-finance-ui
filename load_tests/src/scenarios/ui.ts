import type { Account } from "../interfaces/account.js";
import { http, status } from "@gatling.io/http";
import { scenario, setInSession } from "@gatling.io/core";
import { getRandomPrisonerId } from "./utils.js";

const setUIPage = (prisonerAccounts: Account[]): string => {
  const prisonerId = getRandomPrisonerId(prisonerAccounts);

  const journeys = [
    `prisoner/${prisonerId}`,
    `prisoner/${prisonerId}/account/spends`,
    `prisoner/${prisonerId}/account/private-cash`,
    `prisoner/${prisonerId}/account/savings`,
    `prisoner/${prisonerId}/holds`,
    `prisoner/${prisonerId}/account`,
    `prisoner/${prisonerId}/advances`,
    `prisoner/${prisonerId}/subscriptions`,
  ];

  return journeys[Math.floor(Math.random() * journeys.length)]!;
};


export const createUIScenario = ((prisonerList: Account[]) => {
    return scenario("UI Load Test")
        .exec(
            setInSession(
                () => setUIPage(prisonerList),
                "uiPage"
            )
        ).exec(
            http("Visit page")
                .get("/#{uiPage}")
                .check(status().is(200))
        )
})