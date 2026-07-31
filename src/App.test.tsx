import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

const article = (name: string) => screen.getByRole('article', { name: `Inspect ${name}` });

describe('Tech Vector interactions', () => {
  beforeEach(() => localStorage.clear());

  it('selects a faction and applies its starting technologies after confirmation', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.selectOptions(screen.getByLabelText('Faction'), 'arborec');
    expect(screen.getByRole('dialog', { name: 'Apply this faction’s starting technologies?' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Apply' }));
    expect(screen.getByRole('article', { name: 'Inspect Bioplasmosis' })).toBeInTheDocument();
    expect(within(article('Magen Defense Grid')).getByText('Already researched.')).toBeInTheDocument();
  });

  it('can decline starting technologies without changing the faction', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.selectOptions(screen.getByLabelText('Faction'), 'arborec');
    await user.click(screen.getByRole('button', { name: 'Not now' }));
    expect(screen.getByRole('article', { name: 'Inspect Bioplasmosis' })).toBeInTheDocument();
    expect(within(article('Magen Defense Grid')).queryByText('Already researched.')).not.toBeInTheDocument();
  });

  it('renders the requested collapsible sections open by default', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.selectOptions(screen.getByLabelText('Faction'), 'arborec');
    await user.click(screen.getByRole('button', { name: 'Not now' }));
    expect(screen.getByText('Faction Technologies', { selector: 'h2' }).closest('details')).toHaveAttribute('open');
    expect(screen.getByText('Researchable Now', { selector: 'h2' }).closest('details')).toHaveAttribute('open');
    expect(screen.getByText('Technology Overview', { selector: 'h2' }).closest('details')).toHaveAttribute('open');
    expect(screen.getByText('Unit Upgrades', { selector: 'h2' }).closest('details')).toHaveAttribute('open');
  });

  it('presents a faction starting-technology choice instead of choosing for the player', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.selectOptions(screen.getByLabelText('Faction'), 'winnu');
    await user.selectOptions(screen.getByLabelText('Choose 1 starting technology'), 'sarween-tools');
    await user.click(screen.getByRole('button', { name: 'Apply' }));
    expect(within(article('Sarween Tools')).getByText('Already researched.')).toBeInTheDocument();
  });

  it('asks how to handle existing state when changing faction', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(within(article('Antimass Deflectors')).getByRole('button', { name: 'Mark researched' }));
    await user.selectOptions(screen.getByLabelText('Faction'), 'arborec');
    expect(screen.getByRole('dialog', { name: 'Change faction with existing technology state?' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Keep current technology state' }));
    expect(screen.getByRole('article', { name: 'Inspect Bioplasmosis' })).toBeInTheDocument();
  });

  it('marks technology researched and updates a newly unlocked card', async () => {
    const user = userEvent.setup();
    render(<App />);
    const antimass = article('Antimass Deflectors');
    await user.click(within(antimass).getByRole('button', { name: 'Mark researched' }));
    expect(within(antimass).getByText('Already researched.')).toBeInTheDocument();
    expect(within(article('Gravity Drive')).getByText('Researchable')).toBeInTheDocument();
  });

  it('adds and removes a planned technology with an explicit control', async () => {
    const user = userEvent.setup();
    render(<App />);
    const antimass = article('Antimass Deflectors');
    await user.click(within(antimass).getByRole('button', { name: 'Add to plan' }));
    expect(within(antimass).getByText('Plan 1')).toBeInTheDocument();
    await user.click(within(antimass).getByRole('button', { name: 'Remove from plan' }));
    expect(within(antimass).getByRole('button', { name: 'Add to plan' })).toBeInTheDocument();
  });

  it('optimizes an out-of-order plan after confirmation', async () => {
    const user = userEvent.setup();
    render(<App />);
    for (const name of ['Carrier II', 'Gravity Drive', 'Antimass Deflectors']) {
      await user.click(within(article(name)).getByRole('button', { name: 'Add to plan' }));
    }
    await user.click(screen.getByRole('button', { name: 'Optimize order' }));
    const dialog = screen.getByRole('dialog', { name: 'Optimize the plan order?' });
    expect(dialog).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Optimize order' }));
    const planText = document.querySelector('.plan-list')?.textContent ?? '';
    expect(planText.indexOf('Antimass Deflectors')).toBeLessThan(planText.indexOf('Gravity Drive'));
    expect(planText.indexOf('Gravity Drive')).toBeLessThan(planText.indexOf('Carrier II'));
  });

  it('sets, clears, and plans a prerequisite-based technology goal', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.selectOptions(screen.getByLabelText('Technology goal'), 'carrier-2');
    expect(screen.getByRole('heading', { name: 'Possible path' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Add path to plan' }));
    expect(within(document.getElementById('technology-plan')!).getByText('Carrier II')).toBeInTheDocument();
    await user.click(within(article('Carrier II')).getByRole('button', { name: 'Clear goal' }));
    expect(screen.getByText('Choose an available technology to see prerequisite progress and a valid possible path.')).toBeInTheDocument();
  });

  it('searches technologies and keeps advanced filters usable on mobile', async () => {
    const user = userEvent.setup();
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 320 });
    fireEvent(window, new Event('resize'));
    render(<App />);
    await user.type(screen.getByLabelText('Find technology'), 'neural motivator');
    expect(screen.getByRole('article', { name: 'Inspect Neural Motivator' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Filters · 1' }));
    await user.click(screen.getByRole('button', { name: 'blue' }));
    expect(screen.getByRole('button', { name: 'Filters · 2' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Technology Plan' })).toBeVisible();
  });

  it('switches between compact and detailed views', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Compact' }));
    expect(within(article('Antimass Deflectors')).queryByText(/Your ships can move into and through asteroid fields/)).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Detailed' }));
    expect(within(article('Antimass Deflectors')).getByText(/Your ships can move into and through asteroid fields/)).toBeInTheDocument();
  });

  it('persists selected state after a reload', async () => {
    const user = userEvent.setup();
    const result = render(<App />);
    await user.click(within(article('Antimass Deflectors')).getByRole('button', { name: 'Mark researched' }));
    result.unmount();
    render(<App />);
    expect(within(article('Antimass Deflectors')).getByText('Already researched.')).toBeInTheDocument();
  });

  it('confirms destructive progress resets', async () => {
    const user = userEvent.setup();
    render(<App />);
    const antimass = article('Antimass Deflectors');
    await user.click(within(antimass).getByRole('button', { name: 'Mark researched' }));
    await user.click(screen.getByRole('button', { name: /Clear researched and planned technologies/ }));
    expect(screen.getByRole('dialog', { name: 'Clear researched and planned technologies?' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Clear progress' }));
    expect(within(antimass).queryByText('Already researched.')).not.toBeInTheDocument();
  });

  it('does not render Suggested Paths', () => {
    render(<App />);
    expect(screen.queryByRole('heading', { name: 'Suggested Paths' })).not.toBeInTheDocument();
  });
});
