import { boot } from "./kit.js";

const name = new URLSearchParams(location.search).get("video") ?? "promo";
if (!/^[a-z-]+$/.test(name)) throw new Error(`bad video name: ${name}`);
await boot(await import(`./videos/${name}.js`));
