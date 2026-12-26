import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import axios from 'axios';
import App from './App';
import { connecter } from './test/helpers';

vi.mock('axios');

const renderApp = (url = '/') => render(
    <MemoryRouter initialEntries={[url]}><App /></MemoryRouter>
);
const liensNav = () => within(screen.getByRole('navigation')).getAllByRole('link')
    .map((l) => l.getAttribute('href'));

describe('App', () => {
    beforeEach(() => {
        vi.resetAllMocks();
        localStorage.clear();
        axios.get.mockResolvedValue({ data: [] });
    });
    afterEach(() => vi.unstubAllGlobals());

    it.each([
        [null, ['/', '/', '/login', '/register']],
        ['ADMIN', ['/', '/', '/admin/dashboard', '/admin/utilisateurs', '/factures']],
        ['GESTIONNAIRE', ['/', '/', '/gestionnaire/dashboard', '/demandes', '/factures']],
        ['CLIENT', ['/', '/', '/client/dashboard']],
    ])('affiche la navigation du rôle %s', (role, attendus) => {
        if (role) connecter(role);
        renderApp();
        expect(liensNav()).toEqual(attendus);
    });

    it('déconnecte l\'utilisateur', async () => {
        const reload = vi.fn();
        vi.stubGlobal('location', { href: 'http://localhost/', origin: 'http://localhost', reload });
        connecter('ADMIN', 'root');
        renderApp('/admin/dashboard');
        expect(screen.getByText('root')).toBeInTheDocument();

        await userEvent.click(screen.getByRole('button', { name: 'Déconnexion' }));

        expect(localStorage.getItem('user')).toBeNull();
        expect(reload).toHaveBeenCalledTimes(1);
        expect(screen.getByText(/L'assurance intelligente/)).toBeInTheDocument();
    });

    it.each([
        '/admin/dashboard', '/admin/utilisateurs', '/gestionnaire/dashboard', '/demandes', '/demandes/new',
        '/demandes/1', '/factures', '/client/dashboard', '/client/demandes/new', '/client/demandes/1',
    ])('protège %s sans session', async (url) => {
        renderApp(url);
        expect(await screen.findByRole('heading', { name: 'Connexion' })).toBeInTheDocument();
        expect(axios.get).not.toHaveBeenCalled();
    });

    it('interdit l\'espace admin à un client', async () => {
        connecter('CLIENT');
        renderApp('/admin/utilisateurs');
        expect(await screen.findByRole('heading', { name: 'Mes Demandes' })).toBeInTheDocument();
        expect(axios.get).not.toHaveBeenCalledWith(expect.stringContaining('/utilisateurs'));
    });
});
