import { formGA } from "../GAHandler/index.js";
import { checkModel } from "../dataChecker/index.js"
import { readFile, writeFile } from "node:fs/promises";

const model = JSON.parse(await readFile(new URL("../data/fr-01.json", import.meta.url), "utf8"));

console.log(checkModel(model))

const gaObj = formGA(model, [], new Date("2026-12-18T12:00:00.000Z"));
await writeFile(new URL("./gaObj.json", import.meta.url), JSON.stringify(gaObj, null, 4));