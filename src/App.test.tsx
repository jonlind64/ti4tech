import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

describe('Tech Vector interactions', () => {
  beforeEach(() => localStorage.clear());

  it('selects a faction and reveals only its faction technologies', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.selectOptions(screen.getByLabelText('Faction'), 'arborec');
    expect(await screen.findByRole('article', { name: /inspect bioplasmosis/i })).toBeInTheDocument();
    expect(screen.queryByRole('article', { name: /inspect l4 disruptors/i })).not.toBeInTheDocument();
  });

  it('marks technology researched and updates a newly unlocked card', async () => {
    const user = userEvent.setup();
    render(<App />);
    const antimass = screen.getByRole('article', { name: /inspect antimass deflectors/i });
    await user.click(within(antimass).getByRole('button', { name: 'Researched' }));
    expect(within(antimass).getByText('Already researched.')).toBeInTheDocument();
    const gravity = screen.getByRole('article', { name: /inspect gravity drive/i });
    expect(within(gravity).getByText('Researchable now.')).toBeInTheDocument();
  });

  it('searches technology names and rules text', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByLabelText('Find technology'), 'neural motivator');
    expect(screen.getByRole('article', { name: /inspect neural motivator/i })).toBeInTheDocument();
    expect(screen.queryByRole('article', { name: /inspect antimass deflectors/i })).not.toBeInTheDocument();
  });

  it('keeps the plan available at a mobile viewport', () => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 320 });
    fireEvent(window, new Event('resize'));
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Technology Plan' })).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Technology Overview' })).toBeVisible();
  });

  it('asks for confirmation before resetting progress', async () => {
    const user = userEvent.setup();
    render(<App />);
    const antimass = screen.getByRole('article', { name: /inspect antimass deflectors/i });
    await user.click(within(antimass).getByRole('button', { name: 'Researched' }));
    await user.click(screen.getByRole('button', { name: 'Clear progress…' }));
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Clear progress' }));
    expect(within(antimass).queryByText('Already researched.')).not.toBeInTheDocument();
  });
});
