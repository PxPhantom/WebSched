import { render, screen } from '@testing-library/react';
import HomePage from '../src/static/pages/lvl1/homepage';

test('renders home_page', () => {
  render(<HomePage />);
  const linkElement = screen.getByText(/Schedule Your Future/i);
  expect(linkElement).toBeInTheDocument();
});
