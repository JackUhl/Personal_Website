import { render, screen } from '@testing-library/react';
import { describe, expect,it } from 'vitest';

import ErrorComponent from './ErrorComponent';

describe('ErrorComponent', () => {
    it('renders the error dialog', () => {
        render(<ErrorComponent errorText="An error occurred" />);
        expect(screen.getByTestId('error')).toBeInTheDocument();
        expect(screen.getByText('Error')).toBeInTheDocument();
    });

    it('renders the error text', () => {
        render(<ErrorComponent errorText="Something went wrong" />);
        expect(screen.getByText('Something went wrong')).toBeInTheDocument();
    });

    it('includes the HTTP status code in the window title when provided', () => {
        render(<ErrorComponent errorText="Something went wrong" statusCode={404} />);
        expect(screen.getByText('Error Code: 404')).toBeInTheDocument();
    });

    it('does not display an HTTP status code when one is not provided', () => {
        render(<ErrorComponent errorText="Something went wrong" />);
        expect(screen.queryByText(/Error Code:\s*\d+/)).not.toBeInTheDocument();
    });
});
