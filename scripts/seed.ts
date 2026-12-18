import { seedDatabase } from "../src/lib/db/seed-data";

function main() {
  const result = seedDatabase();
  console.log(result.message);
}

main();
