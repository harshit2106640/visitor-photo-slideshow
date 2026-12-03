
import "dotenv/config";

import app from "./app.js";
import { initializeDatabase } from "./database/db.js";

const PORT = process.env.PORT || 5000;

try {
  // Initialize SQLite before accepting requests.
  initializeDatabase();

  app.listen(PORT, () => {
    console.log("------------------------------------");
    console.log("Visitor Photo Slideshow Backend");
    console.log("------------------------------------");
    console.log(`Server running at http://localhost:${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
    console.log("------------------------------------");
  });
} catch (error) {
  console.error("Failed to start backend:", error.message);
  process.exit(1);
}
