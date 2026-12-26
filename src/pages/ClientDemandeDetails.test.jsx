import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import axios from 'axios';
import ClientDemandeDetails from './ClientDemandeDetails';
import { connecter } from '../test/helpers';

vi.mock('axios');

const demande = {
    id: 7, type: 'SANTE', montant: 450, dateDemande: '2026-01-01', statut: 'VALIDEE',
    description: 'Consultation', avisIA: 'Dossier conforme',
};
const renderPage = () => render(
    <MemoryRouter initialEntries={['/client/demandes/7']}>
        <Routes>
            <Route path="/client/demandes/:id" element={<ClientDemandeDetails />} />
            <Route path="/client/dashboard" element="page dashboard" />
            <Route path="/login" element="page login" />
        </Routes>
    </MemoryRouter>
);

describe('ClientDemandeDetails', () => {
    beforeEach(() => {
        vi.resetAllMocks();
        localStorage.clear();
    });
    afterEach(() => {
        vi.useRealTimers();
        vi.restoreAllMocks();
    });

    it('redirige vers /login sans session', async () => {
        renderPage();
        expect(await screen.findByText('page login')).toBeInTheDocument();
        expect(axios.get).not.toHaveBeenCalled();
    });

    it('affiche la demande et permet de revenir au dashboard', async () => {
        connecter('CLIENT');
        axios.get.mockResolvedValue({ data: demande });
        renderPage();
        expect(await screen.findByText('Détails de ma demande #7')).toBeInTheDocument();
        expect(axios.get).toHaveBeenCalledWith(expect.stringMatching(/\/api\/demandes\/7$/));
        expect(screen.getByText('Consultation')).toBeInTheDocument();
        expect(screen.getByText('Dossier conforme')).toBeInTheDocument();
        expect(screen.getByText('VALIDEE')).toHaveClass('bg-success');
        expect(screen.queryByText('Votre demande a été rejetée.')).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: '← Retour' }));
        expect(screen.getByText('page dashboard')).toBeInTheDocument();
    });

    it('explique le rejet d\'une demande', async () => {
        connecter('CLIENT');
        axios.get.mockResolvedValue({ data: { ...demande, statut: 'REJETEE' } });
        renderPage();
        expect(await screen.findByText('Votre demande a été rejetée.')).toBeInTheDocument();
        expect(screen.getByText('REJETEE')).toHaveClass('bg-danger');
    });

    it('affiche des textes par défaut sans description ni avis', async () => {
        connecter('CLIENT');
        axios.get.mockResolvedValue({ data: { ...demande, statut: 'EN_ATTENTE', description: '', avisIA: null } });
        renderPage();
        expect(await screen.findByText('Aucune description fournie.')).toBeInTheDocument();
        expect(screen.getByText(/est en cours\.\.\./)).toBeInTheDocument();
        expect(screen.getByText('EN_ATTENTE')).toHaveClass('bg-warning');
    });

    it('n\'affiche rien si l\'API répond sans demande', async () => {
        connecter('CLIENT');
        axios.get.mockResolvedValue({ data: null });
        const { container } = renderPage();
        await act(async () => {});
        expect(container).toBeEmptyDOMElement();
    });

    it('revient au dashboard après 2 s si la demande est introuvable', async () => {
        vi.useFakeTimers();
        vi.spyOn(console, 'error').mockImplementation(() => {});
        connecter('CLIENT');
        axios.get.mockRejectedValue(new Error('404'));
        renderPage();
        await act(async () => { await vi.advanceTimersByTimeAsync(1999); });
        expect(screen.queryByText('page dashboard')).not.toBeInTheDocument();
        await act(async () => { await vi.advanceTimersByTimeAsync(1); });
        expect(screen.getByText('page dashboard')).toBeInTheDocument();
    });
});
