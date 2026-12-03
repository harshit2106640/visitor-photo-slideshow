
import "dotenv/config";
import { initializeDatabase, getDatabase } from "./src/database/db.js";

initializeDatabase();

const db = getDatabase();

console.log("\nDATABASE TABLES");

const tables = db.prepare(
  "SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name"
).all();

console.table(tables);

console.log("\nVISITOR COUNT");
console.table(
  db.prepare("SELECT COUNT(*) AS total FROM visitors").get()
);

console.log("\nPHOTO COUNT");
console.table(
  db.prepare("SELECT COUNT(*) AS total FROM photos").get()
);

console.log("\nCONSENT EVENTS");
console.table(
  db.prepare("SELECT COUNT(*) AS total FROM consent_events").get()
);

console.log("\nFOREIGN KEY CHECK");

const violations = db.pragma("foreign_key_check");

if (violations.length === 0) {
  console.log("PASS: No foreign key violations found.");
} else {
  console.table(violations);
}
