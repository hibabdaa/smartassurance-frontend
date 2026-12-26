import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import axios from 'axios';
import DemandeDetails from './DemandeDetails';

vi.mock('axios');

const demande = {
    id: 7, client: { nom: 'Alami' }, type: 'SANTE', montant: 450, dateDemande: '2026-01-01',
    statut: 'VALIDEE', niveauRisque: 'FAIBLE', scoreFinal: 12,
    description: 'Consultation', avisIA: 'Dossier conforme',
};
const renderPage = () => render(
    <MemoryRouter initialEntries={['/demandes/7']}>
        <Routes>
            <Route path="/demandes/:id" element={<DemandeDetails />} />
            <Route path="/demandes" element="page liste" />
        </Routes>
    </MemoryRouter>
);

describe('DemandeDetails', () => {
    beforeEach(() => vi.resetAllMocks());
    afterEach(() => vi.useRealTimers());

    it('affiche la demande et permet de revenir à la liste', async () => {
        axios.get.mockResolvedValue({ data: demande });
        renderPage();
        expect(await screen.findByText('Détails de la Demande #7')).toBeInTheDocument();
        expect(axios.get).toHaveBeenCalledWith(expect.stringMatching(/\/api\/demandes\/7$/));
        expect(screen.getByText('Alami')).toBeInTheDocument();
        expect(screen.getByText('Consultation')).toBeInTheDocument();
        expect(screen.getByText('Dossier conforme')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: '← Retour' }));
        expect(screen.getByText('page liste')).toBeInTheDocument();
    });

    it.each([
        ['VALIDEE', 'bg-success', 'FAIBLE', 'badge bg-success'],
        ['REJETEE', 'bg-danger', 'ELEVE', 'badge bg-danger'],
        ['EN_ATTENTE', 'bg-warning', 'MOYEN', 'badge bg-warning'],
        ['EN_ATTENTE', 'bg-warning', 'INCONNU', 'badge'],
    ])('colore le statut %s (%s) et le risque %s (%s)', async (statut, classeStatut, niveauRisque, classeRisque) => {
        axios.get.mockResolvedValue({ data: { ...demande, statut, niveauRisque } });
        renderPage();
        expect(await screen.findByText(statut)).toHaveClass(classeStatut);
        expect(screen.getByText(`${niveauRisque} (12/100)`)).toHaveAttribute('class', classeRisque);
    });

    it('affiche des textes par défaut sans client, description ni avis', async () => {
        axios.get.mockResolvedValue({ data: { ...demande, client: null, description: '', avisIA: null } });
        renderPage();
        expect(await screen.findByText('Aucune description fournie.')).toBeInTheDocument();
        expect(screen.getByText('Aucun compte-rendu généré pour le moment.')).toBeInTheDocument();
    });

    it('n\'affiche rien si l\'API répond sans demande', async () => {
        axios.get.mockResolvedValue({ data: null });
        const { container } = renderPage();
        await act(async () => {});
        expect(container).toBeEmptyDOMElement();
    });

    it('revient à la liste après 2 s en cas d\'erreur', async () => {
        vi.useFakeTimers();
        axios.get.mockRejectedValue(new Error('404'));
        renderPage();
        await act(async () => { await vi.advanceTimersByTimeAsync(1999); });
        expect(screen.queryByText('page liste')).not.toBeInTheDocument();
        await act(async () => { await vi.advanceTimersByTimeAsync(1); });
        expect(screen.getByText('page liste')).toBeInTheDocument();
    });
});
