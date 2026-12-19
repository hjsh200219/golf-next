/**
 * SearchBar component tests
 *
 * Verifies date tab rendering, default selection, and search button presence.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import SearchBar from '@/components/search/SearchBar';
import { getNextNDays } from '@/lib/utils/date';

// ── next/navigation mock ──────────────────────────────────────────────────────
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));

// ── tests ─────────────────────────────────────────────────────────────────────

describe('SearchBar compact (map sheet header)', () => {
  it('keeps date tabs and an icon-only 조회 button on one row', () => {
    const onSearch = vi.fn();
    render(<SearchBar compact onSearch={onSearch} />);
    const btn = screen.getByRole('button', { name: '조회' });
    expect(btn).not.toHaveTextContent('조회');
    expect(btn.parentElement?.className).toContain('flex-row');
    fireEvent.click(btn);
    expect(onSearch).toHaveBeenCalled();
  });

  it('uses short dates (M.D 요일) so the tabs fit a 360px sheet', () => {
    render(<SearchBar compact />);
    const tab = screen.getByRole('button', { name: /내일/ });
    expect(tab.textContent).toMatch(/^내일\d{1,2}\.\d{1,2} \([일월화수목금토]\)$/);
    expect(tab).not.toHaveTextContent('월 ');
  });
});

describe('SearchBar', () => {
  it('limits the date picker to D+30 from KST today at the year boundary', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    try {
      vi.setSystemTime(new Date('2026-12-31T15:00:00Z'));
      const { container } = render(<SearchBar />);
      fireEvent.click(screen.getByTitle('날짜 직접 선택'));
      expect(container.querySelector('input[type="date"]')).toHaveAttribute('max', '2027-01-31');
    } finally {
      vi.useRealTimers();
    }
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the three date tabs with Korean labels', () => {
    render(<SearchBar />);

    expect(screen.getByText('내일')).toBeInTheDocument();
    expect(screen.getByText('모레')).toBeInTheDocument();
    expect(screen.getByText('글피')).toBeInTheDocument();
  });

  it('renders exactly three date tab buttons', () => {
    render(<SearchBar />);

    // The date buttons have aria-pressed attribute
    const dateTabs = screen.getAllByRole('button', { name: /내일|모레|글피/i });
    // Each button contains both the label and a date sub-span
    // We look for all buttons with aria-pressed
    const pressedButtons = screen
      .getAllByRole('button')
      .filter((btn) => btn.hasAttribute('aria-pressed'));

    expect(pressedButtons).toHaveLength(3);
  });

  it('defaults to tomorrow (second tab) when no date param is in the URL', () => {
    render(<SearchBar />);

    const pressedButtons = screen
      .getAllByRole('button')
      .filter((btn) => btn.getAttribute('aria-pressed') === 'true');

    expect(pressedButtons).toHaveLength(1);
    expect(pressedButtons[0]).toHaveTextContent('내일');
  });

  it('the non-selected tabs have aria-pressed set to false', () => {
    render(<SearchBar />);

    const unpressedButtons = screen
      .getAllByRole('button')
      .filter((btn) => btn.getAttribute('aria-pressed') === 'false');

    expect(unpressedButtons).toHaveLength(2);

    const labels = unpressedButtons.map((btn) => btn.textContent);
    expect(labels.join('')).toContain('모레');
    expect(labels.join('')).toContain('글피');
  });

  it('renders the search (조회) button', () => {
    render(<SearchBar />);

    expect(screen.getByText('조회')).toBeInTheDocument();
  });

  it('displays formatted date sub-text for each tab', () => {
    render(<SearchBar />);

    // The date utility getNextNDays produces YYYY-MM-DD strings.
    // formatDateKorean converts them to "M월 D일 (요일)" format.
    // We verify that at least one date sub-text is rendered by checking
    // for the Korean month character pattern.
    const allText = document.body.textContent ?? '';
    expect(allText).toMatch(/\d+월 \d+일/);
  });

  it('today tab is the first in DOM order', () => {
    render(<SearchBar />);

    const pressedButtons = screen
      .getAllByRole('button')
      .filter((btn) => btn.hasAttribute('aria-pressed'));

    expect(pressedButtons[0]).toHaveTextContent('내일');
    expect(pressedButtons[1]).toHaveTextContent('모레');
    expect(pressedButtons[2]).toHaveTextContent('글피');
  });

  it('keeps each tab date on one line (no wrap at phone width)', () => {
    render(<SearchBar />);

    const pressedButtons = screen
      .getAllByRole('button')
      .filter((btn) => btn.hasAttribute('aria-pressed'));

    for (const btn of pressedButtons) {
      const dateSpan = btn.querySelectorAll('span')[1];
      expect(dateSpan.className).toContain('whitespace-nowrap');
    }
  });
});
