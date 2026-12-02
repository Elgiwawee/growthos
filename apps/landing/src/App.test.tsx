import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import LandingPage from './app/page';
import StartPage from './app/start/page';
import FaqPage from './app/faq/page';

describe('GrowthOS Next.js landing page', () => {
  it('preserves required hero copy and Start Growth CTA', () => {
    render(<LandingPage />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      /accelerate your business growth\./i,
    );
    expect(screen.getByText(/identify opportunities\. diagnose growth gaps\./i)).toBeInTheDocument();
    expect(
      screen.getByText(/a workspace where ai agents handle your business issues, work as your pa\/va\./i),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /start growth/i }).length).toBeGreaterThan(0);
  });

  it('uses only the approved PNG brand assets and avoids sample fake metrics', () => {
    render(<LandingPage />);
    const logos = screen.getAllByAltText(/growthos/i);
    expect(logos.length).toBeGreaterThan(0);
    for (const img of logos) {
      expect(img).toHaveAttribute('src', expect.stringMatching(/\/brand\/growthos-(logo|icon)\.png$/));
    }
    expect(screen.queryByText(/£75m/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/15k/i)).not.toBeInTheDocument();
  });

  it('renders all four How It Works steps and exact three FAQ questions', () => {
    render(<LandingPage />);
    expect(
      screen.getByRole('heading', { level: 3, name: /tell growthos what you want to achieve/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 3, name: /let growthos understand your business/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 3, name: /discover opportunities and growth gaps/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 3, name: /turn insights into measurable growth/i }),
    ).toBeInTheDocument();

    expect(screen.getByRole('button', { name: /what is growthos\?/i })).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /what if the agent gets something wrong\?/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /is my data safe\?/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /read all frequently asked questions/i })).toHaveAttribute(
      'href',
      '/faq',
    );
  });

  it('renders the exact Final CTA headline without a standalone Guardrails section', () => {
    render(<LandingPage />);
    expect(
      screen.getByRole('heading', {
        name: /stop getting confused on what to do\. let opportunities follow you\./i,
      }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /autonomy is a dial/i })).not.toBeInTheDocument();
  });

  it('renders the dedicated /start conversational interface and /faq page', () => {
    const { unmount } = render(<StartPage searchParams={{ prompt: 'Grow qualified leads' }} />);
    expect(screen.getByRole('textbox', { name: /your request/i })).toHaveValue(
      'Grow qualified leads',
    );
    unmount();

    render(<FaqPage />);
    expect(screen.getByRole('heading', { name: /frequently asked questions/i })).toBeInTheDocument();
  });
});
