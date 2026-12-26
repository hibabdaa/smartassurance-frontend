import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import axios from 'axios';
import ClientDashboard from './ClientDashboard';
import { connecter } from '../test/helpers';

vi.mock('axios');

const renderPage = () => render(
    <MemoryRouter initialEntries={['/client/dashboard']}>
        <Routes>
            <Route path="/client/dashboard" element={<ClientDashboard />} />
            <Route path="/login" element="page login" />
        </Routes>
    </MemoryRouter>
);

describe('ClientDashboard', () => {
    beforeEach(() => {
        vi.resetAllMocks();
        localStorage.clear();
    });
    afterEach(() => vi.restoreAllMocks());

    it('redirige vers /login sans session', async () => {
        renderPage();
        expect(await screen.findByText('page login')).toBeInTheDocument();
        expect(axios.get).not.toHaveBeenCalled();
    });

    it('affiche les demandes du client connecté', async () => {
        connecter('CLIENT', 'sara b&c');
        axios.get.mockResolvedValue({
            data: [
                { id: 1, statut: 'VALIDEE', type: 'SANTE', montant: 100, dateDemande: '2026-01-01' },
                { id: 2, statut: 'REJETEE', type: 'AUTO', montant: 200, dateDemande: '2026-01-02' },
                { id: 3, statut: 'EN_ATTENTE', type: 'VOYAGE', montant: 300, dateDemande: '2026-01-03' },
            ],
        });
        renderPage();
        expect(await screen.findByText('VALIDEE')).toHaveClass('bg-success');
        expect(screen.getByText('REJETEE')).toHaveClass('bg-danger');
        expect(screen.getByText('EN_ATTENTE')).toHaveClass('bg-warning');
        expect(screen.getAllByRole('link', { name: 'Voir les détails' })[1])
            .toHaveAttribute('href', '/client/demandes/2');
        expect(axios.get).toHaveBeenCalledWith(expect.stringMatching(/\?username=sara%20b%26c$/));
    });

    it('signale l\'absence de demande', async () => {
        connecter('CLIENT');
        axios.get.mockResolvedValue({ data: [] });
        renderPage();
        expect(screen.getByText('Chargement de vos demandes...')).toBeInTheDocument();
        expect(await screen.findByText("Vous n'avez aucune demande en cours.")).toBeInTheDocument();
    });

    it('quitte l\'état de chargement si l\'API échoue', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {});
        connecter('CLIENT');
        axios.get.mockRejectedValue(new Error('500'));
        renderPage();
        expect(await screen.findByText("Vous n'avez aucune demande en cours.")).toBeInTheDocument();
    });
});
