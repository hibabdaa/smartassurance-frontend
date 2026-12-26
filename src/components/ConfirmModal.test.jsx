import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ConfirmModal from './ConfirmModal';

describe('ConfirmModal', () => {
    it('affiche le message et relaie chaque choix au bon callback', () => {
        const onConfirm = vi.fn();
        const onCancel = vi.fn();
        render(<ConfirmModal message="Continuer ?" onConfirm={onConfirm} onCancel={onCancel} />);
        expect(screen.getByText('Continuer ?')).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: 'Oui, confirmer' }));
        expect(onConfirm).toHaveBeenCalledTimes(1);
        expect(onCancel).not.toHaveBeenCalled();

        fireEvent.click(screen.getByRole('button', { name: 'Annuler' }));
        expect(onCancel).toHaveBeenCalledTimes(1);
        expect(onConfirm).toHaveBeenCalledTimes(1);
    });
});
