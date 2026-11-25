/**
 * Crée un compte administrateur.
 * Usage : npx tsx --env-file=.env.local scripts/create-admin.ts <email> "<Nom>"
 * Le mot de passe est demandé de façon masquée (ou lu dans ADMIN_PASSWORD).
 */
import { createInterface } from "node:readline";
import { createUser } from "../lib/auth/users";
import { getDb } from "../lib/db";

function askHidden(question: string): Promise<string> {
  return new Promise((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    const rlAny = rl as unknown as { _writeToOutput: (s: string) => void; output: NodeJS.WriteStream };
    rlAny._writeToOutput = (s: string) => { if (s.includes(question)) rlAny.output.write(s); };
    rl.question(question, (answer) => { rl.close(); process.stdout.write("\n"); resolve(answer); });
  });
}

async function main() {
  const [email, nom] = process.argv.slice(2);
  if (!email || !nom) throw new Error('Usage : scripts/create-admin.ts <email> "<Nom>"');
  const password = process.env.ADMIN_PASSWORD ?? (await askHidden("Mot de passe (10 caractères min.) : "));
  const user = await createUser({ email, nom, password });
  console.log(`Administrateur créé : ${user.nom} <${user.email}>`);
  await getDb().$client.end();
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
