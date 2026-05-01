require("dotenv").config();

const app = require("./app");
const { sequelize } = require("./models");

const port = Number(process.env.PORT || 5000);

async function connectWithRetry(retries = 5) {
  for (let attempt = 1; attempt <= retries; attempt += 1) {
    try {
      await sequelize.authenticate();
      console.log("PostgreSQL connected.");
      return;
    } catch (error) {
      if (attempt === retries) {
        throw error;
      }

      console.warn(`Database connection failed (attempt ${attempt}/${retries}).`);
      await new Promise((resolve) => setTimeout(resolve, 3000));
    }
  }
}

async function startServer() {
  try {
    await connectWithRetry();
    app.listen(port, () => {
      console.log(`Server running on http://localhost:${port}`);
    });
  } catch (error) {
    console.error("Unable to start server:", error.message);
    process.exit(1);
  }
}

startServer();

