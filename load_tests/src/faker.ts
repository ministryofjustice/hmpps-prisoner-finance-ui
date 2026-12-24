// Only run if you want to regenerate your prisoner reference list
import { faker } from '@faker-js/faker';
import fs from "node:fs/promises"

// eslint-disable-prefer-regex-literals
const prisonerRegExp = new RegExp("[A-Z][0-9]{4}[A-Z]{2}")


const prisonNumberList = []

// eslint-disable-no-plusplus
for(let i = 0; i <= 1000; i++){
 prisonNumberList.push(faker.helpers.fromRegExp(prisonerRegExp))
}

await fs.writeFile("./data/prisonerAccountReferences.json", JSON.stringify(prisonNumberList, null, 2))
