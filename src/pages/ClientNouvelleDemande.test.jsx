import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import axios from 'axios';
import ClientNouvelleDemande from './ClientNouvelleDemande';
import { champ, connecter, erreurHttp } from '../test/helpers';

vi.mock('axios');

const renderPage = () => render(
    <MemoryRouter initialEntries={['/client/demandes/new']}>
        <Routes>
            <Route path="/client/demandes/new" element={<ClientNouvelleDemande />} />
            <Route path="/client/dashboard" element="page dashboard" />
            <Route path="/login" element="page login" />
        </Routes>
    </MemoryRouter>
);
const saisir = (name, value) => fireEvent.change(champ(name), { target: { name, value } });
const soumettre = async () => {
    saisir('montant', '250');
    await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: 'Soumettre la demande' }));
    });
};

describe('ClientNouvelleDemande', () => {
    beforeEach(() => {
        vi.resetAllMocks();
        vi.useFakeTimers({ now: new Date('2026-03-15T12:00:00Z') });
        localStorage.clear();
    });
    afterEach(() => {
        vi.useRealTimers();
        vi.restoreAllMocks();
    });

    it('redirige vers /login sans session', () => {
        renderPage();
        expect(screen.getByText('page login')).toBeInTheDocument();
    });

    it('soumet la demande puis revient au dashboard', async () => {
        connecter('CLIENT', 'sara');
        axios.post.mockResolvedValue({});
        renderPage();
        saisir('type', 'AUTO');
        saisir('dateSoin', '2026-03-10');
        saisir('description', 'Pare-brise');
        await soumettre();

        expect(axios.post).toHaveBeenCalledWith(expect.stringMatching(/\/api\/demandes\?username=sara$/), {
            montant: '250', type: 'AUTO', dateDemande: '2026-03-15', dateSoin: '2026-03-10', description: 'Pare-brise',
        });
        expect(screen.getByText('Demande soumise avec succès !')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Envoi en cours...' })).toBeDisabled();
        act(() => { vi.advanceTimersByTime(1500); });
        expect(screen.getByText('page dashboard')).toBeInTheDocument();
    });

    it.each([
        ['du serveur', erreurHttp('Montant trop élevé'), 'Montant trop élevé'],
        ['par défaut', new Error('Network Error'), 'Erreur lors de la création de la demande.'],
    ])('affiche l\'erreur %s et permet de réessayer', async (_, erreur, message) => {
        vi.spyOn(console, 'error').mockImplementation(() => {});
        connecter('CLIENT');
        axios.post.mockRejectedValue(erreur);
        renderPage();
        await soumettre();
        expect(screen.getByText(message)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Soumettre la demande' })).toBeEnabled();
        fireEvent.click(screen.getByRole('button', { name: '×' }));
        expect(screen.queryByText(message)).not.toBeInTheDocument();
    });

    it('renvoie vers /login si la session n\'a pas de username', async () => {
        localStorage.setItem('user', JSON.stringify({ role: 'CLIENT' }));
        renderPage();
        await soumettre();
        expect(screen.getByText('page login')).toBeInTheDocument();
        expect(axios.post).not.toHaveBeenCalled();
    });

    it('annule sans rien envoyer', () => {
        connecter('CLIENT');
        renderPage();
        fireEvent.click(screen.getByRole('button', { name: 'Annuler' }));
        expect(screen.getByText('page dashboard')).toBeInTheDocument();
        expect(axios.post).not.toHaveBeenCalled();
    });
});
