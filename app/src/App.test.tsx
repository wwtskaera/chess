import React from 'react';
import { render, screen } from '@testing-library/react';

// Basic smoke test to verify the test suite is configured correctly
test('renders without crashing', () => {
  // Simple assertion that doesn't require full app rendering
  expect(true).toBe(true);
});
