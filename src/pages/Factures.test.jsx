import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Factures from './Factures';
import axios from 'axios';

vi.mock('axios');

const mockFactures = [
    {
        id: 1,
        reference: 'FAC-2026-001',
        montantHt: 1000,
        tauxTva: 20,
        montantTtc: 1200,
        statut: 'BROUILLON',
        clientId: 1,
    },
];

const mockClients = [
    { id: 1, nom: 'Dupont', prenom: 'Jean' },
];

describe('Factures', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        axios.get.mockImplementation((url) => {
            if (url.includes('/clients')) {
                return Promise.resolve({ data: mockClients });
            }
            return Promise.resolve({ data: mockFactures });
        });
    });

    it('affiche la liste des factures', async () => {
        render(<Factures />);
        await waitFor(() => {
            expect(screen.getByText('FAC-2026-001')).toBeInTheDocument();
        });
    });

    it('affiche le nom du client dans le tableau', async () => {
        render(<Factures />);
        await waitFor(() => {
            expect(screen.getByText('Jean Dupont')).toBeInTheDocument();
        });
    });

    it('appelle PATCH /emettre quand on clique sur Émettre', async () => {
        axios.patch.mockResolvedValue({ data: {} });
        render(<Factures />);

        await waitFor(() => {
            expect(screen.getByText('FAC-2026-001')).toBeInTheDocument();
        });

        const emettreBtn = screen.getByRole('button', { name: /Émettre/i });
        await userEvent.click(emettreBtn);

        await waitFor(() => {
            expect(axios.patch).toHaveBeenCalledWith(
                expect.stringContaining('/api/factures/1/emettre')
            );
        });
    });

    it('ouvre la ConfirmModal avant annulation', async () => {
        render(<Factures />);

        await waitFor(() => {
            expect(screen.getByText('FAC-2026-001')).toBeInTheDocument();
        });

        const annulerBtn = screen.getByRole('button', { name: /Annuler/i });
        await userEvent.click(annulerBtn);

        expect(screen.getByText(/Voulez-vous vraiment annuler/i)).toBeInTheDocument();
    });
});