import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import axios from 'axios';
import Login from './Login';
import { erreurHttp } from '../test/helpers';

vi.mock('axios');

const soumettre = async () => {
    await userEvent.type(screen.getByPlaceholderText('ex: admin'), 'sara');
    await userEvent.type(screen.getByPlaceholderText('••••••••'), 'secret');
    await userEvent.click(screen.getByRole('button', { name: 'Se connecter' }));
};

describe('Login', () => {
    beforeEach(() => {
        vi.resetAllMocks();
        localStorage.clear();
        vi.stubGlobal('location', { href: 'http://localhost/login', origin: 'http://localhost' });
        render(<MemoryRouter><Login /></MemoryRouter>);
    });
    afterEach(() => vi.unstubAllGlobals());

    it('affiche le titre Connexion', () => {
        expect(screen.getByText('Connexion')).toBeInTheDocument();
    });

    it.each([
        ['ADMIN', '/admin/dashboard'],
        ['GESTIONNAIRE', '/gestionnaire/dashboard'],
        ['CLIENT', '/client/dashboard'],
    ])('connecte un %s et le redirige vers %s', async (role, url) => {
        axios.post.mockResolvedValue({ data: { username: 'sara', role, password: 'hash' } });
        await soumettre();

        await waitFor(() => expect(window.location.href).toBe(url));
        expect(axios.post).toHaveBeenCalledWith(
            expect.stringContaining('/api/auth/login'), { username: 'sara', password: 'secret' }
        );
        expect(JSON.parse(localStorage.getItem('user'))).toEqual({ username: 'sara', role });
    });

    it.each([
        ['le message du serveur', erreurHttp('Compte désactivé'), 'Compte désactivé'],
        ['un message par défaut', new Error('Network Error'), 'Identifiants invalides.'],
    ])('affiche %s en cas d\'échec', async (_, erreur, message) => {
        axios.post.mockRejectedValue(erreur);
        await soumettre();
        expect(await screen.findByText(message)).toBeInTheDocument();
        expect(localStorage.getItem('user')).toBeNull();
        expect(window.location.href).toBe('http://localhost/login');
    });

    it('anime le bouton au survol', () => {
        const bouton = screen.getByRole('button', { name: 'Se connecter' });
        fireEvent.mouseOver(bouton);
        expect(bouton.style.transform).toBe('translateY(-2px)');
        fireEvent.mouseOut(bouton);
        expect(bouton.style.transform).toMatch(/^translateY\(0(px)?\)$/);
    });
});
