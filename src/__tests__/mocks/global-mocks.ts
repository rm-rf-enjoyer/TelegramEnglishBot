// Global mocks for tests
import { jest } from "@jest/globals";

export const mockConsoleLog = () => {
  jest.spyOn(console, "log").mockImplementation(() => {});
};

export const mockConsoleError = () => {
  jest.spyOn(console, "error").mockImplementation(() => {});
};

export const mockConsoleWarn = () => {
  jest.spyOn(console, "warn").mockImplementation(() => {});
};
