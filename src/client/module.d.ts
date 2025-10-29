declare module '*.png' {
  const content: string;
  export default content;
}

declare module '*.jpg' {
  const content: string;
  export default content;
}

// Vitest globals
import 'vitest/globals';

// Jest DOM matchers
import '@testing-library/jest-dom';
