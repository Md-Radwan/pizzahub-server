import app from "./src/app.js";
import { env } from "./src/config/env.js";

// Start local server.
// Vercel uses the exported Express app.
if (process.env.VERCEL !== "1") {
  app.listen(env.PORT, () => {
    console.log(
      `PizzaHub server running at http://localhost:${env.PORT}`
    );

    console.log(
      `Environment: ${env.NODE_ENV}`
    );
  });
}

export default app;
