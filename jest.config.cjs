module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  globals: {
    'ts-jest': {
      useESM: true,
    },
  },
  transform: {
    '^.+\\.tsx?$': ['ts-jest', {
      useESM: true,
    }],
  },
  setupFilesAfterEnv: ['<rootDir>/src/__tests__/mocks/global-mocks.ts'],
  coverage: {
    reporter: ['text', 'lcov'],
    branches: 80,
    functions: 70,
    lines: 75,
    statements: 75,
  },
};
