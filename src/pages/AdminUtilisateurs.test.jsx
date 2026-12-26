import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axios from 'axios';
import AdminUtilisateurs from './AdminUtilisateurs';
import { erreurHttp } from '../test/helpers';

vi.mock('axios');

const utilisateurs = [
    { id: 1, username: 'karim', email: 'karim@test.ma', role: 'GESTIONNAIRE', actif: true },
    { id: 2, username: 'lina', email: null, role: 'CLIENT', actif: false },
];
const clic = (name) => userEvent.click(screen.getByRole('button', { name }));
const ligne = async (texte) => within((await screen.findByText(texte)).closest('tr'));
const ouvrirCreation = async () => {
    await screen.findByText('karim');
    await clic('+ Nouvel Utilisateur');
    await userEvent.type(screen.getByPlaceholderText('ex: gestionnaire2'), 'nadia');
    await userEvent.type(screen.getByPlaceholderText('••••••••'), 'secret');
};

describe('AdminUtilisateurs', () => {
    beforeEach(() => {
        vi.resetAllMocks();
        vi.stubGlobal('scrollTo', vi.fn());
        axios.get.mockResolvedValue({ data: utilisateurs });
    });
    afterEach(() => {
        vi.unstubAllGlobals();
        vi.restoreAllMocks();
    });

    it('liste les utilisateurs avec leur statut', async () => {
        render(<AdminUtilisateurs />);
        expect(screen.getByText('Chargement...')).toBeInTheDocument();
        const actif = await ligne('karim');
        expect(actif.getByText('Actif')).toBeInTheDocument();
        expect(actif.getByRole('button', { name: 'Désactiver' })).toBeInTheDocument();
        const inactif = await ligne('lina');
        expect(inactif.getByText('Désactivé')).toBeInTheDocument();
        expect(inactif.getByText('-')).toBeInTheDocument();
        expect(inactif.queryByRole('button', { name: 'Désactiver' })).not.toBeInTheDocument();
    });

    it('signale une liste vide', async () => {
        axios.get.mockResolvedValue({ data: [] });
        render(<AdminUtilisateurs />);
        expect(await screen.findByText('Aucun utilisateur trouvé.')).toBeInTheDocument();
    });

    it('signale une erreur de chargement, toast refermable', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {});
        axios.get.mockRejectedValue(new Error('500'));
        render(<AdminUtilisateurs />);
        expect(await screen.findByText('Erreur lors du chargement des utilisateurs')).toBeInTheDocument();
        await clic('×');
        expect(screen.queryByText('Erreur lors du chargement des utilisateurs')).not.toBeInTheDocument();
    });

    it('crée un gestionnaire sans envoyer de nom', async () => {
        axios.post.mockResolvedValue({});
        render(<AdminUtilisateurs />);
        await ouvrirCreation();
        await userEvent.type(screen.getByPlaceholderText('email@exemple.com'), 'nadia@test.ma');
        await clic('Créer le compte');

        expect(await screen.findByText('Utilisateur créé avec succès !')).toBeInTheDocument();
        expect(axios.post).toHaveBeenCalledWith(expect.stringContaining('/api/auth/utilisateurs'), {
            username: 'nadia', email: 'nadia@test.ma', role: 'GESTIONNAIRE', password: 'secret',
        });
        expect(axios.get).toHaveBeenCalledTimes(2);
        expect(screen.queryByRole('button', { name: 'Créer le compte' })).not.toBeInTheDocument();
    });

    it('crée un client avec son nom', async () => {
        axios.post.mockResolvedValue({});
        render(<AdminUtilisateurs />);
        await ouvrirCreation();
        await userEvent.selectOptions(screen.getByRole('combobox'), 'CLIENT');
        await userEvent.type(screen.getByPlaceholderText('ex: SARL Tech'), 'Nadia B');
        await clic('Créer le compte');
        await waitFor(() => expect(axios.post).toHaveBeenCalledWith(
            expect.any(String), expect.objectContaining({ role: 'CLIENT', nom: 'Nadia B' })
        ));
    });

    it('modifie un utilisateur sans envoyer de mot de passe vide', async () => {
        axios.put.mockResolvedValue({});
        render(<AdminUtilisateurs />);
        await userEvent.click((await ligne('lina')).getByRole('button', { name: 'Modifier' }));
        const username = screen.getByPlaceholderText('ex: gestionnaire2');
        expect(username).toHaveValue('lina');
        await userEvent.clear(username);
        await userEvent.type(username, 'lina2');
        await clic('Enregistrer les modifications');

        expect(await screen.findByText('Utilisateur modifié avec succès !')).toBeInTheDocument();
        expect(axios.put).toHaveBeenCalledWith(
            expect.stringMatching(/\/utilisateurs\/2$/), { username: 'lina2', email: '', role: 'CLIENT' }
        );
        expect(axios.post).not.toHaveBeenCalled();
    });

    it('referme le formulaire avec Annuler', async () => {
        render(<AdminUtilisateurs />);
        await ouvrirCreation();
        await clic('Annuler');
        expect(screen.queryByRole('button', { name: 'Créer le compte' })).not.toBeInTheDocument();
    });

    it.each([
        ['texte brut', erreurHttp('Username pris'), 'Username pris'],
        ['objet avec message', erreurHttp({ message: 'Email invalide' }), 'Email invalide'],
        ['erreur réseau', new Error('Network Error'), 'Network Error'],
        ['erreur inconnue', {}, 'Erreur inconnue'],
    ])('affiche l\'erreur de création : %s', async (_, erreur, message) => {
        axios.post.mockRejectedValue(erreur);
        render(<AdminUtilisateurs />);
        await ouvrirCreation();
        await clic('Créer le compte');
        expect(await screen.findByText(message)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Créer le compte' })).toBeInTheDocument();
    });

    it('ne désactive rien si on annule la confirmation', async () => {
        render(<AdminUtilisateurs />);
        await userEvent.click((await ligne('karim')).getByRole('button', { name: 'Désactiver' }));
        await clic('Annuler');
        expect(screen.queryByText('Confirmation')).not.toBeInTheDocument();
        expect(axios.delete).not.toHaveBeenCalled();
    });

    it.each([
        ['succès', () => axios.delete.mockResolvedValue({}), 'Utilisateur désactivé avec succès.'],
        ['échec', () => axios.delete.mockRejectedValue(new Error('500')), 'Erreur lors de la désactivation.'],
    ])('désactive après confirmation : %s', async (_, preparer, message) => {
        preparer();
        render(<AdminUtilisateurs />);
        await userEvent.click((await ligne('karim')).getByRole('button', { name: 'Désactiver' }));
        await clic('Oui, confirmer');
        expect(await screen.findByText(message)).toBeInTheDocument();
        expect(axios.delete).toHaveBeenCalledWith(expect.stringMatching(/\/utilisateurs\/1$/));
    });
});
