import { constantConcurrentUsers, simulation } from "@gatling.io/core";

import { createTransactionsScenario } from "./api.js";
import { http } from "@gatling.io/http";
import seed from '../data/details.json' with { type: 'json' }

const {apiToken, uiToken, prisonerList, prisonList} = seed

export default simulation((setUp) => {

    // In theory, the below for the UI should run, but we have paused here as it requires a review of interaction
    // we have been unable to fully run the UI purley against localstack as of yet.
    // get UI bearer token
    // const httpProtocol = http.baseUrl("http://localhost:3000")
    // .header("Authorization", `Bearer ${uiToken}`)
    // const uiScenario = createUIScenario(prisonerList);

    // setUp(
    //     uiScenario.injectClosed(
    //         constantConcurrentUsers(10).during(20)
    //     )
    // ).protocols(httpProtocol)
    const transactionScenario = createTransactionsScenario(apiToken, prisonerList, prisonList)

    return setUp(
        transactionScenario.injectClosed(
            constantConcurrentUsers(100).during(30)
        )
    ).protocols(http)
})