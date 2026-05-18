const nextJest = require("next/jest");
const dotEnv = require("dotenv");
dotEnv.config({ path: "./.env.development" });

const createJestConfig = nextJest();

const jestConfig = createJestConfig({
  moduleDirectories: ["node_modules", "<rootDir>/"],
  setupFiles: ["dotenv/config"],
  testTimeout: 60000,
});

module.exports = jestConfig;
