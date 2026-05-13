import {NovelAIClient} from "../src";

const client = new NovelAIClient();

client.login({
    email: process.env.NOVELAI_EMAIL,
    password: process.env.NOVELAI_PASSWORD,
})
.then(async () => {
    console.log(client.isLoggedIn());
})
.finally(() => client.logout());