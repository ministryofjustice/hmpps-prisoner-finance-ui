# Prisoner Finance Gatling Tests

This repo contains code to test the performance of the prisoner finance services using Gatling for JavaScript.

Currently the repo contains a set of setup scripts designed to work in a local environment to check functionality and journeys.

To get started, spin up the services with

```sh
docker-compose up
docker compose -f docker-compose-load-test.yml up
```

Then run the setup scripts with

```sh
npm run setup
```

Services may take a minute to become ready so if you get any ECONNRESET issues then try again after 30 seconds or check the docker logs for a more accurate check.
