import { render, screen } from '@testing-library/react';
import HomePage from '../src/static/template/lvl1/homepage';

test('renders learn react link', () => {
  render(<HomePage />);
  const linkElement = screen.getByText(/learn react/i);
  expect(linkElement).toBeInTheDocument();
});
