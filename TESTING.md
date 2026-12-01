# Testing Guide

## Running Tests

```bash
# Run all tests
npm test

# Run with coverage report
npm run test:coverage

# Watch mode for development
npm run test:watch
```

## Test Coverage Goals

- Lines: 75%
- Branches: 80%
- Functions: 70%

## Test Structure

### Unit Tests (`src/__tests__/*.test.ts`)

**domain.test.ts** - Level validation and type checking  
**prompts.test.ts** - System prompt generation  
**ui.test.ts** - User interface text rendering  
**state.test.ts** - Conversation store management  
**audio.test.ts** - Audio processing logic (mocked)  
**clients.test.ts** - API client retry logic  

### Integration Tests (`src/__tests__/integration.test.ts`)

- Bot flow simulation
- Command handling validation
- Error recovery scenarios

## Adding New Tests

1. Create test file in `src/__tests__/*.test.ts`
2. Use Jest's `describe`, `it`, and `expect` APIs
3. Mock external dependencies with `jest.spyOn()`
4. Keep tests isolated and deterministic

## CI/CD Integration

Tests run automatically on push to main branch.
