import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import Toast from './Toast';

describe('Toast', () => {
    afterEach(() => {
        vi.useRealTimers();
    });

    it.each([
        [undefined, '✅'],
        ['success', '✅'],
        ['error', '❌'],
        ['info', 'ℹ️'],
    ])('affiche le message et l\'icône du type %s', (type, icone) => {
        render(<Toast message="Bonjour" type={type} onClose={() => {}} />);
        expect(screen.getByText('Bonjour')).toBeInTheDocument();
        expect(screen.getByText(icone)).toBeInTheDocument();
    });

    it('se ferme au clic', () => {
        const onClose = vi.fn();
        render(<Toast message="Bonjour" onClose={onClose} />);
        fireEvent.click(screen.getByRole('button', { name: '×' }));
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('se ferme automatiquement après 4 secondes, pas avant', () => {
        vi.useFakeTimers();
        const onClose = vi.fn();
        render(<Toast message="Bonjour" onClose={onClose} />);
        vi.advanceTimersByTime(3999);
        expect(onClose).not.toHaveBeenCalled();
        vi.advanceTimersByTime(1);
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('annule le minuteur au démontage', () => {
        vi.useFakeTimers();
        const onClose = vi.fn();
        const { unmount } = render(<Toast message="Bonjour" onClose={onClose} />);
        unmount();
        vi.advanceTimersByTime(5000);
        expect(onClose).not.toHaveBeenCalled();
    });
});
