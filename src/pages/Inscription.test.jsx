import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import axios from 'axios';
import Inscription from './Inscription';
import { champ, erreurHttp } from '../test/helpers';

vi.mock('axios');

const soumettre = async () => {
    await userEvent.type(champ('username'), 'sara');
    await userEvent.type(champ('password'), 'secret');
    await userEvent.type(champ('nom'), 'SARL Tech');
    await userEvent.type(champ('email'), 'sara@test.ma');
    await userEvent.click(screen.getByRole('button', { name: "S'inscrire" }));
};

describe('Inscription', () => {
    beforeEach(() => {
        vi.resetAllMocks();
        // jsdom n'implémente pas alert(), encore appelé par la page
        vi.stubGlobal('alert', vi.fn());
        render(
            <MemoryRouter initialEntries={['/register']}>
                <Routes>
                    <Route path="/register" element={<Inscription />} />
                    <Route path="/login" element="page login" />
                </Routes>
            </MemoryRouter>
        );
    });
    afterEach(() => vi.unstubAllGlobals());

    it('affiche le titre de la page', () => {
        expect(screen.getByText(/Créer un compte/i)).toBeInTheDocument();
    });

    it('crée un compte société puis redirige vers /login', async () => {
        axios.post.mockResolvedValue({ data: {} });
        expect(screen.getByText('Nom complet *')).toBeInTheDocument();
        await userEvent.selectOptions(champ('type'), 'SOCIETE');
        expect(screen.getByText('Raison sociale *')).toBeInTheDocument();
        await soumettre();

        expect(await screen.findByText('page login')).toBeInTheDocument();
        expect(axios.post).toHaveBeenCalledWith(expect.stringContaining('/api/auth/register'), {
            username: 'sara', password: 'secret', nom: 'SARL Tech',
            email: 'sara@test.ma', telephone: '', type: 'SOCIETE',
        });
    });

    it.each([
        ['le message du serveur', erreurHttp('Username déjà pris'), 'Username déjà pris'],
        ['un message par défaut', new Error('Network Error'), "Erreur lors de l'inscription."],
    ])('affiche %s en cas d\'échec', async (_, erreur, message) => {
        axios.post.mockRejectedValue(erreur);
        await soumettre();
        expect(await screen.findByText(message)).toBeInTheDocument();
        expect(screen.queryByText('page login')).not.toBeInTheDocument();
    });

    it('anime le bouton au survol', () => {
        const bouton = screen.getByRole('button', { name: "S'inscrire" });
        fireEvent.mouseOver(bouton);
        expect(bouton.style.transform).toBe('translateY(-2px)');
        fireEvent.mouseOut(bouton);
        expect(bouton.style.transform).toMatch(/^translateY\(0(px)?\)$/);
    });
});
