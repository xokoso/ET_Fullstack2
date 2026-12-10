import '@testing-library/jest-dom/vitest';
import React from 'react';
import { vi } from 'vitest';

vi.mock('@react-oauth/google', () => ({
  GoogleLogin: vi.fn(({ onSuccess, onError }) =>
    React.createElement(
      'div',
      null,
      React.createElement(
        'button',
        {
          type: 'button',
          onClick: () => onSuccess?.({ credential: 'token-google-123' }),
        },
        'Continuar con Google'
      ),
      React.createElement(
        'button',
        {
          type: 'button',
          onClick: () => onError?.(),
        },
        'Simular error Google'
      )
    )
  ),
}));