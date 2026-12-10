import { getAuthToken } from "./scripts/auth.js";

getAuthToken().then((token) => {
    console.log(token);
})
