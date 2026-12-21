import { scrypt, randomBytes } from "node:crypto";
import { promisify } from "node:util";

const pw = process.argv[2];
if (!pw || pw.length < 12) {
  console.error("Kullanım: pnpm admin:hash \"en-az-12-karakterlik-parola\"");
  process.exit(1);
}
const salt = randomBytes(16);
const hash = (await promisify(scrypt)(pw, salt, 64)) as Buffer;
console.log(`ADMIN_PASSWORD_HASH=scrypt:${salt.toString("hex")}:${hash.toString("hex")}`);
