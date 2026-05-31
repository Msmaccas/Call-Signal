/** @type {import('ts-jest/dist/types').JestConfigWithTsJest} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/tests'],
  testMatch: ['**/*.test.ts'],
  moduleNameMapper: {
    '^@callsignal/core$': '<rootDir>/packages/core/src',
    '^@callsignal/data$': '<rootDir>/packages/data/src',
    '^@callsignal/agents$': '<rootDir>/packages/agents/src',
    '^@callsignal/workflows$': '<rootDir>/packages/workflows/src',
    '^@callsignal/reports$': '<rootDir>/packages/reports/src',
    '^@callsignal/server$': '<rootDir>/packages/server/src',
  },
};