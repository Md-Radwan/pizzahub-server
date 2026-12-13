import app from "./src/app.js";
import { env } from "./src/config/env.js";
import { connectDatabase } from "./src/config/database.js";

if (process.env.VERCEL !== "1") {
  const startServer = async () => {
    try {
      await connectDatabase();

      app.listen(env.PORT, () => {
        console.log(
          `PizzaHub server running at http://localhost:${env.PORT}`
        );

        console.log(
          `Environment: ${env.NODE_ENV}`
        );
      });
    } catch (error) {
      console.error(
        "Failed to start PizzaHub server:",
        error.message
      );

      process.exit(1);
    }
  };

  startServer();
}

export default app;
