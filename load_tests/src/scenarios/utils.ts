import type { Account } from "../interfaces/account.js";

export const getRandomPrisonerId = (prisonerAcccounts : Account[]) : string => {
    return prisonerAcccounts[Math.floor(Math.random() * prisonerAcccounts.length)]!!.reference;
}

export const getRandomSubAccountId = (accounts: Account[]): string => {
    return accounts[Math.floor(Math.random() * accounts.length)]!!.subAccounts[0]!.id;
}