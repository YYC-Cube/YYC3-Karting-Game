import { defineConfig, type ConfigEnv, type UserConfig } from "vitest/config";
import baseConfig from "./vite.config.ts";

export default defineConfig(async (env: ConfigEnv): Promise<UserConfig> => {
  const base = (typeof baseConfig === "function"
    ? await (baseConfig as unknown as (e: ConfigEnv) => UserConfig | Promise<UserConfig>)(env)
    : await baseConfig) as UserConfig;
  return {
    ...base,
    test: {
      ...(base.test || {}),
      environment: "node",
      include: ["tests/**/*.test.{ts,tsx}", "src/**/*.test.{ts,tsx}"],
      coverage: {
        provider: "v8",
        reporter: ["text", "json-summary"],
        include: ["src/App.tsx"],
        exclude: ["src/**/*.d.ts", "src/main.tsx", "**/*.test.*", "**/__tests__/**"],
        thresholds: {"statements": 42, "branches": 32, "functions": 62, "lines": 48},
      },
    },
  };
});
