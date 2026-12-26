import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import axios from 'axios';
import Demandes from './Demandes';

vi.mock('axios');

const base = { client: { nom: 'Alami' }, dateDemande: '2026-01-01', montant: 100, type: 'SANTE', scoreFinal: 10 };
const demandes = [
    { ...base, id: 1, statut: 'EN_ATTENTE', niveauRisque: 'MOYEN' },
    { ...base, id: 2, statut: 'VALIDEE', niveauRisque: 'FAIBLE' },
    { ...base, id: 3, statut: 'REJETEE', niveauRisque: 'ELEVE' },
    { ...base, id: 4, statut: 'VALIDEE', niveauRisque: null, client: null },
];
const renderPage = () => render(
    <MemoryRouter initialEntries={['/demandes']}>
        <Routes>
            <Route path="/demandes" element={<Demandes />} />
            <Route path="/demandes/2" element="page détails 2" />
        </Routes>
    </MemoryRouter>
);
const clic = (name) => userEvent.click(screen.getByRole('button', { name }));
const ligne = async (id) => within((await screen.findByText(`#${id}`)).closest('tr'));

describe('Demandes', () => {
    beforeEach(() => {
        vi.resetAllMocks();
        axios.get.mockResolvedValue({ data: demandes });
    });
    afterEach(() => vi.restoreAllMocks());

    it('affiche statuts et risques ; seules les demandes en attente sont actionnables', async () => {
        renderPage();
        expect(screen.getByText('Chargement des demandes...')).toBeInTheDocument();
        const attente = await ligne(1);
        expect(attente.getByText('EN_ATTENTE')).toHaveClass('bg-warning');
        expect(attente.getByText('MOYEN (10)')).toHaveClass('bg-warning');
        const validee = await ligne(2);
        expect(validee.getByText('VALIDEE')).toHaveClass('bg-success');
        expect(validee.getByText('FAIBLE (10)')).toHaveClass('bg-success');
        const rejetee = await ligne(3);
        expect(rejetee.getByText('REJETEE')).toHaveClass('bg-danger');
        expect(rejetee.getByText('ELEVE (10)')).toHaveClass('bg-danger');
        expect(screen.getAllByRole('button', { name: 'Valider' })).toHaveLength(1);
        expect(screen.getAllByRole('button', { name: 'Rejeter' })).toHaveLength(1);
    });

    it('signale une liste vide', async () => {
        axios.get.mockResolvedValue({ data: [] });
        renderPage();
        expect(await screen.findByText('Aucune demande trouvée.')).toBeInTheDocument();
    });

    it('signale une erreur de chargement, toast refermable', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {});
        axios.get.mockRejectedValue(new Error('500'));
        renderPage();
        expect(await screen.findByText('Erreur lors du chargement des demandes')).toBeInTheDocument();
        await clic('×');
        expect(screen.queryByText('Erreur lors du chargement des demandes')).not.toBeInTheDocument();
    });

    it('ouvre les détails', async () => {
        renderPage();
        await userEvent.click((await ligne(2)).getByRole('button', { name: 'Détails' }));
        expect(screen.getByText('page détails 2')).toBeInTheDocument();
    });

    it.each([
        ['Valider', 'valider', 'Demande validée avec succès'],
        ['Rejeter', 'rejeter', 'Demande rejetée avec succès'],
    ])('%s après confirmation et recharge la liste', async (bouton, action, message) => {
        axios.put.mockResolvedValue({});
        renderPage();
        await screen.findByText('#1');
        await clic(bouton);
        expect(screen.getByText(`Voulez-vous vraiment ${action} cette demande ?`)).toBeInTheDocument();
        expect(axios.put).not.toHaveBeenCalled();
        await clic('Oui, confirmer');
        expect(await screen.findByText(message)).toBeInTheDocument();
        expect(axios.put).toHaveBeenCalledWith(expect.stringMatching(new RegExp(`/api/demandes/1/${action}$`)));
        expect(axios.get).toHaveBeenCalledTimes(2);
    });

    it('n\'envoie rien si on annule la confirmation', async () => {
        renderPage();
        await screen.findByText('#1');
        await clic('Rejeter');
        await clic('Annuler');
        expect(screen.queryByText('Confirmation')).not.toBeInTheDocument();
        expect(axios.put).not.toHaveBeenCalled();
    });

    it('signale l\'échec d\'une action', async () => {
        axios.put.mockRejectedValue(new Error('500'));
        renderPage();
        await screen.findByText('#1');
        await clic('Valider');
        await clic('Oui, confirmer');
        expect(await screen.findByText("Erreur lors de l'action")).toBeInTheDocument();
    });
});
