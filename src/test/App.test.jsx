import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('gsap', () => {
  const timeline = () => {
    const chain = {
      from: () => chain,
      fromTo: () => chain,
    };
    return chain;
  };

  const gsap = {
    registerPlugin: vi.fn(),
    context: vi.fn(() => ({ revert: vi.fn() })),
    quickTo: vi.fn(() => vi.fn()),
    timeline,
  };

  return { default: gsap };
});

vi.mock('gsap/ScrollTrigger', () => ({
  ScrollTrigger: { create: vi.fn() },
}));

vi.mock('../hooks/useAerovexGsap', () => ({
  useAerovexGsap: vi.fn(),
}));

vi.mock('../components/canvas/DroneScene', () => ({
  default: () => <div data-testid="drone-scene" />,
}));

vi.mock('../components/HeroVideoBackground', () => ({
  default: () => null,
}));

vi.mock('../components/BodyVideoBackground', () => ({
  default: () => null,
}));

vi.mock('../components/AudioToggle', () => ({
  default: () => null,
}));

import App from '../App';
import { UAV_SUBSYSTEMS } from '../data/engineeringData';

describe('AEROVEX application', () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    globalThis.fetch = vi.fn(() =>
      Promise.resolve({
        ok: false,
        headers: { get: () => null },
      }),
    );
  });

  it('defines nine unique, complete UAV subsystems', () => {
    expect(UAV_SUBSYSTEMS).toHaveLength(9);
    expect(new Set(UAV_SUBSYSTEMS.map((subsystem) => subsystem.id)).size).toBe(9);

    for (const subsystem of UAV_SUBSYSTEMS) {
      expect(subsystem.id).toBeTruthy();
      expect(subsystem.code).toMatch(/^SUB-\d{2}$/);
      expect(subsystem.name).toBeTruthy();
      expect(subsystem.functionText).toBeTruthy();
      expect(subsystem.purpose).toBeTruthy();
      expect(subsystem.inputs.length).toBeGreaterThan(0);
      expect(subsystem.outputs.length).toBeGreaterThan(0);
      expect(subsystem.hotspotCoord).toHaveLength(3);
    }
  });

  it('renders the primary interface and switches the active subsystem', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: /ENGINEERING THE.*FUTURE OF FLIGHT/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Flight Controller (FC)' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Brushless DC \(BLDC\) Motors.*SUB-02/i }));

    expect(screen.getByRole('heading', { name: 'Brushless DC (BLDC) Motors' })).toBeInTheDocument();
  });

  it('opens the mobile navigation and submits a completed inquiry', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Menu' }));
    expect(screen.getAllByRole('link', { name: 'ABOUT' })).toHaveLength(2);

    fireEvent.change(screen.getByPlaceholderText('Full Name / Organization'), {
      target: { value: 'Test Organization' },
    });
    fireEvent.change(screen.getByPlaceholderText('Email Address'), {
      target: { value: 'test@example.com' },
    });
    fireEvent.change(screen.getByPlaceholderText('Message'), {
      target: { value: 'Requesting an engineering review.' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'SUBMIT INQUIRY' }));

    expect(screen.getByText('INQUIRY LOGGED')).toBeInTheDocument();
  });
});
