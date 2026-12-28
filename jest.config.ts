import nextJest from "next/jest.js";

const createJestConfig = nextJest({ dir: "./" });

const customJestConfig = {
  testEnvironment: "node", // 純関数のテストなら node が軽い
  // "@/xxx" を使ってるなら必要（tsconfig の paths と合わせる）
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
  },
};

export default createJestConfig(customJestConfig);
