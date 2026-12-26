import { it, expect } from 'vitest';
import { act, screen } from '@testing-library/react';

it('monte l\'application dans #root', async () => {
    localStorage.clear();
    document.body.innerHTML = '<div id="root"></div>';
    await act(async () => {
        await import('./main.jsx');
    });
    expect(document.getElementById('root')).toContainElement(
        screen.getByText(/L'assurance intelligente/)
    );
});
