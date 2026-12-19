import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import axios from 'axios';
import Factures from './Factures';

vi.mock('axios');

const API_URL = 'http://localhost:8080/api/factures';

const factures = [
    { id: 1, reference: 'FAC-001', montantHt: 1000, montantTtc: 1200, statut: 'BROUILLON' },
    { id: 2, reference: 'FAC-002', montantHt: 500, montantTtc: 600, statut: 'EMISE' },
    { id: 3, reference: 'FAC-003', montantHt: 200, montantTtc: 240, statut: 'PAYEE' },
];

const getRow = (reference) => screen.getByText(reference).closest('tr');

describe('Factures', () => {
    beforeEach(() => {
        vi.resetAllMocks();
        axios.get.mockResolvedValue({ data: factures });
        axios.patch.mockResolvedValue({ data: {} });
    });

    it('affiche le tableau des factures après chargement', async () => {
        render(<Factures />);

        expect(screen.getByText('Chargement des factures...')).toBeInTheDocument();
        expect(await screen.findByText('FAC-001')).toBeInTheDocument();

        expect(axios.get).toHaveBeenCalledWith(API_URL);
        expect(screen.getByText('FAC-002')).toBeInTheDocument();
        expect(screen.getByText('FAC-003')).toBeInTheDocument();
        expect(screen.getByText('1000 DH')).toBeInTheDocument();
        expect(screen.getByText('1200 DH')).toBeInTheDocument();

        const brouillon = within(getRow('FAC-001'));
        expect(brouillon.getByRole('button', { name: 'Émettre' })).toBeInTheDocument();
        expect(brouillon.getByRole('button', { name: 'Annuler' })).toBeInTheDocument();
        expect(brouillon.queryByRole('button', { name: 'Payer' })).not.toBeInTheDocument();

        const emise = within(getRow('FAC-002'));
        expect(emise.getByRole('button', { name: 'Payer' })).toBeInTheDocument();
        expect(emise.getByRole('button', { name: 'Annuler' })).toBeInTheDocument();
        expect(emise.queryByRole('button', { name: 'Émettre' })).not.toBeInTheDocument();

        expect(within(getRow('FAC-003')).queryAllByRole('button')).toHaveLength(0);
    });

    it('le clic sur "Émettre" appelle le PATCH emettre', async () => {
        render(<Factures />);
        await screen.findByText('FAC-001');

        fireEvent.click(within(getRow('FAC-001')).getByRole('button', { name: 'Émettre' }));

        await waitFor(() => {
            expect(axios.patch).toHaveBeenCalledWith(`${API_URL}/1/emettre`);
        });
        expect(await screen.findByText('Facture émise avec succès')).toBeInTheDocument();
    });

    it('le clic sur "Annuler" ouvre ConfirmModal puis appelle le PATCH annuler', async () => {
        render(<Factures />);
        await screen.findByText('FAC-002');

        fireEvent.click(within(getRow('FAC-002')).getByRole('button', { name: 'Annuler' }));

        expect(screen.getByText('Voulez-vous vraiment annuler la facture FAC-002 ?')).toBeInTheDocument();
        expect(axios.patch).not.toHaveBeenCalled();

        fireEvent.click(screen.getByRole('button', { name: 'Oui, confirmer' }));

        await waitFor(() => {
            expect(axios.patch).toHaveBeenCalledWith(`${API_URL}/2/annuler`);
        });
        expect(screen.queryByText('Voulez-vous vraiment annuler la facture FAC-002 ?')).not.toBeInTheDocument();
    });

    it('affiche un Toast d\'erreur si le chargement échoue', async () => {
        axios.get.mockRejectedValue(new Error('Network Error'));

        render(<Factures />);

        expect(await screen.findByText('Erreur lors du chargement des factures')).toBeInTheDocument();
        expect(screen.getByText('Aucune facture trouvée.')).toBeInTheDocument();
    });

    it('affiche un Toast d\'erreur si une action échoue', async () => {
        axios.patch.mockRejectedValue(new Error('Erreur serveur'));

        render(<Factures />);
        await screen.findByText('FAC-002');

        fireEvent.click(within(getRow('FAC-002')).getByRole('button', { name: 'Payer' }));

        expect(await screen.findByText("Erreur lors de l'action sur la facture")).toBeInTheDocument();
        expect(axios.patch).toHaveBeenCalledWith(`${API_URL}/2/payer`);
    });
});
