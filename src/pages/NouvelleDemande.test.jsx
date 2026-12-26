import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import axios from 'axios';
import NouvelleDemande from './NouvelleDemande';
import { champ, connecter, erreurHttp } from '../test/helpers';

vi.mock('axios');

const renderPage = async () => {
    render(
        <MemoryRouter initialEntries={['/demandes/new']}>
            <Routes>
                <Route path="/demandes/new" element={<NouvelleDemande />} />
                <Route path="/demandes" element="page liste" />
            </Routes>
        </MemoryRouter>
    );
    await act(async () => {});
};
const saisir = (name, value) => fireEvent.change(champ(name), { target: { name, value } });
const soumettre = async () => {
    saisir('clientId', '3');
    saisir('montant', '250');
    await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: 'Créer la demande' }));
    });
};

describe('NouvelleDemande', () => {
    beforeEach(() => {
        vi.resetAllMocks();
        vi.useFakeTimers({ now: new Date('2026-03-15T12:00:00Z') });
        localStorage.clear();
        connecter('GESTIONNAIRE', 'karim');
        axios.get.mockResolvedValue({ data: [{ id: 3, nom: 'Alami' }] });
    });
    afterEach(() => {
        vi.useRealTimers();
        vi.restoreAllMocks();
    });

    it('crée la demande pour le client choisi puis revient à la liste', async () => {
        axios.post.mockResolvedValue({});
        await renderPage();
        expect(screen.getByRole('option', { name: 'Alami (ID: 3)' })).toBeInTheDocument();
        await soumettre();

        expect(axios.post).toHaveBeenCalledWith(expect.stringMatching(/\/api\/demandes\?username=karim$/), {
            clientId: 3, montant: '250', type: 'SANTE', dateDemande: '2026-03-15', dateSoin: '', description: '',
        });
        expect(screen.getByText('Demande créée avec succès !')).toBeInTheDocument();
        act(() => { vi.advanceTimersByTime(1500); });
        expect(screen.getByText('page liste')).toBeInTheDocument();
    });

    it('signale une erreur de chargement des clients', async () => {
        axios.get.mockRejectedValue(new Error('500'));
        await renderPage();
        expect(screen.getByText('Erreur chargement clients')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: '×' }));
        expect(screen.queryByText('Erreur chargement clients')).not.toBeInTheDocument();
    });

    it.each([
        ['du serveur', erreurHttp('Montant invalide'), 'Montant invalide'],
        ['par défaut', new Error('Network Error'), 'Erreur lors de la création.'],
    ])('affiche l\'erreur %s et permet de réessayer', async (_, erreur, message) => {
        vi.spyOn(console, 'error').mockImplementation(() => {});
        axios.post.mockRejectedValue(erreur);
        await renderPage();
        await soumettre();
        expect(screen.getByText(message)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Créer la demande' })).toBeEnabled();
    });

    it('n\'envoie rien sans session', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {});
        localStorage.clear();
        await renderPage();
        await soumettre();
        expect(axios.post).not.toHaveBeenCalled();
        expect(screen.getByText('Erreur lors de la création.')).toBeInTheDocument();
    });

    it('annule sans rien envoyer', async () => {
        await renderPage();
        fireEvent.click(screen.getByRole('button', { name: 'Annuler' }));
        expect(screen.getByText('page liste')).toBeInTheDocument();
        expect(axios.post).not.toHaveBeenCalled();
    });
});
