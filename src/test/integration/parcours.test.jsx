import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, within, waitFor, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import axios from 'axios';
import App from '../../App';
import { champ, connecter, erreurHttp } from '../helpers';

vi.mock('axios');

/**
 * Backend en mémoire derrière le mock Axios : les écritures modifient l'état que
 * les lectures renvoient, donc une liste « à jour » prouve que l'UI a rechargé.
 */
const COMPTES = {
    root: 'ADMIN',
    karim: 'GESTIONNAIRE',
    sara: 'CLIENT',
};
const CLIENTS = [{ id: 1, nom: 'Alami', prenom: 'Ahmed' }];
const TRANSITIONS = { emettre: 'EMISE', payer: 'PAYEE', annuler: 'ANNULEE' };
let factures;
let demandes;

const demarrerBackend = () => {
    factures = [];
    demandes = [];
    axios.get.mockImplementation(async (url) => {
        const { pathname } = new URL(url, 'http://localhost');
        if (pathname === '/api/clients') return { data: CLIENTS };
        if (pathname === '/api/factures') return { data: structuredClone(factures) };
        if (pathname === '/api/demandes' || pathname === '/api/demandes/mes-demandes') {
            return { data: structuredClone(demandes) };
        }
        throw new Error(`GET non prévu : ${url}`);
    });
    axios.post.mockImplementation(async (url, body) => {
        const { pathname } = new URL(url, 'http://localhost');
        if (pathname === '/api/auth/login') {
            const role = COMPTES[body.username];
            if (!role || body.password !== 'secret') throw erreurHttp('Mot de passe incorrect');
            return { data: { username: body.username, role } };
        }
        if (pathname === '/api/factures') {
            const montantTtc = body.montantHt * (1 + body.tauxTva / 100);
            factures.push({ ...body, id: factures.length + 1, montantTtc, statut: 'BROUILLON' });
            return { data: {} };
        }
        if (pathname === '/api/demandes') {
            demandes.push({
                ...body, id: demandes.length + 1, statut: 'EN_ATTENTE',
                client: CLIENTS[0], niveauRisque: 'FAIBLE', scoreFinal: 5,
            });
            return { data: {} };
        }
        throw new Error(`POST non prévu : ${url}`);
    });
    axios.patch.mockImplementation(async (url) => {
        const [, id, action] = new URL(url, 'http://localhost').pathname.match(/^\/api\/factures\/(\d+)\/(\w+)$/);
        factures.find((f) => f.id === Number(id)).statut = TRANSITIONS[action];
        return { data: {} };
    });
};

const ouvrir = (url) => render(<MemoryRouter initialEntries={[url]}><App /></MemoryRouter>);
const clic = (name) => userEvent.click(screen.getByRole('button', { name }));

beforeEach(() => {
    vi.resetAllMocks();
    localStorage.clear();
    demarrerBackend();
});
afterEach(() => vi.unstubAllGlobals());

describe('Parcours login → dashboard', () => {
    const seConnecter = async (username, password) => {
        await userEvent.type(screen.getByPlaceholderText('ex: admin'), username);
        await userEvent.type(screen.getByPlaceholderText('••••••••'), password);
        await clic('Se connecter');
    };

    beforeEach(() => {
        vi.stubGlobal('location', { href: '/login', origin: 'http://localhost' });
    });

    it.each([
        ['root', '/admin/dashboard', /Espace Administrateur/],
        ['karim', '/gestionnaire/dashboard', /Espace Gestionnaire/],
        ['sara', '/client/dashboard', /Bonjour, sara/],
    ])('%s arrive sur %s', async (username, url, titre) => {
        ouvrir('/login');
        await seConnecter(username, 'secret');
        await waitFor(() => expect(window.location.href).toBe(url));

        // Login recharge la page (window.location.href) : on remonte l'app à l'URL demandée
        cleanup();
        ouvrir(window.location.href);
        expect(await screen.findByRole('heading', { name: titre })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Déconnexion' })).toBeInTheDocument();
    });

    it('reste sur le login avec un mauvais mot de passe', async () => {
        ouvrir('/login');
        await seConnecter('sara', 'faux');
        expect(await screen.findByText('Mot de passe incorrect')).toBeInTheDocument();
        expect(window.location.href).toBe('/login');
        expect(localStorage.getItem('user')).toBeNull();
    });
});

describe('Parcours factures', () => {
    const ligne = () => within(screen.getByText('FAC-1').closest('tr'));

    it('crée une facture qui apparaît dans la liste', async () => {
        connecter('GESTIONNAIRE', 'karim');
        ouvrir('/gestionnaire/dashboard');
        await userEvent.click(await screen.findByRole('link', { name: 'Factures' }));
        expect(await screen.findByText('Aucune facture trouvée.')).toBeInTheDocument();

        await clic('+ Nouvelle facture');
        await userEvent.type(screen.getByLabelText('Référence'), 'FAC-1');
        await userEvent.selectOptions(screen.getByLabelText('Client'), 'Ahmed Alami');
        await userEvent.type(screen.getByLabelText('Montant HT (DH)'), '1000');
        await clic('Créer la facture');

        expect(await screen.findByText('FAC-1')).toBeInTheDocument();
        expect(ligne().getByText('Ahmed Alami')).toBeInTheDocument();
        expect(ligne().getByText('1200 DH')).toBeInTheDocument();
        expect(ligne().getByText('BROUILLON')).toBeInTheDocument();
        expect(screen.getByText('Facture créée avec succès')).toBeInTheDocument();
    });

    describe('cycle de vie', () => {
        beforeEach(async () => {
            factures = [{ id: 1, reference: 'FAC-1', clientId: 1, montantHt: 100, tauxTva: 20, montantTtc: 120, statut: 'BROUILLON' }];
            connecter('GESTIONNAIRE', 'karim');
            ouvrir('/factures');
            await screen.findByText('FAC-1');
        });

        it('émet puis encaisse une facture', async () => {
            await clic('Émettre');
            expect(await ligne().findByText('EMISE')).toBeInTheDocument();
            expect(screen.getByText('Facture émise avec succès')).toBeInTheDocument();
            expect(screen.queryByRole('button', { name: 'Émettre' })).not.toBeInTheDocument();

            await clic('Payer');
            expect(await ligne().findByText('PAYEE')).toBeInTheDocument();
            expect(screen.getByText('Facture payée avec succès')).toBeInTheDocument();
            expect(ligne().queryAllByRole('button')).toHaveLength(0);
        });

        it('annule une facture après confirmation', async () => {
            await clic('Annuler');
            expect(axios.patch).not.toHaveBeenCalled();
            await clic('Oui, confirmer');
            expect(await ligne().findByText('ANNULEE')).toBeInTheDocument();
            expect(screen.getByText('Facture annulée avec succès')).toBeInTheDocument();
            expect(ligne().queryAllByRole('button')).toHaveLength(0);
        });
    });
});

describe('Parcours création demande → liste mise à jour', () => {
    // Les pages redirigent 1,5 s après le succès
    const APRES_REDIRECTION = { timeout: 4000 };

    it('côté gestionnaire', async () => {
        connecter('GESTIONNAIRE', 'karim');
        ouvrir('/demandes');
        expect(await screen.findByText('Aucune demande trouvée.')).toBeInTheDocument();
        await userEvent.click(screen.getByRole('link', { name: '+ Nouvelle Demande' }));

        await screen.findByRole('option', { name: 'Alami (ID: 1)' });
        await userEvent.selectOptions(champ('clientId'), '1');
        await userEvent.type(champ('montant'), '750');
        await clic('Créer la demande');

        const ligne = within((await screen.findByText('#1', {}, APRES_REDIRECTION)).closest('tr'));
        expect(ligne.getByText('Alami')).toBeInTheDocument();
        expect(ligne.getByText('750 DH')).toBeInTheDocument();
        expect(ligne.getByText('EN_ATTENTE')).toBeInTheDocument();
    });

    it('côté client', async () => {
        connecter('CLIENT', 'sara');
        ouvrir('/client/dashboard');
        expect(await screen.findByText("Vous n'avez aucune demande en cours.")).toBeInTheDocument();
        await userEvent.click(screen.getByRole('link', { name: '+ Nouvelle Demande' }));

        await screen.findByRole('heading', { name: 'Soumettre une Demande' });
        await userEvent.selectOptions(champ('type'), 'AUTO');
        await userEvent.type(champ('montant'), '320');
        await clic('Soumettre la demande');

        expect(await screen.findByRole('heading', { name: 'Demande #1' }, APRES_REDIRECTION)).toBeInTheDocument();
        expect(screen.getByText('320 DH')).toBeInTheDocument();
        expect(screen.getByText('AUTO')).toBeInTheDocument();
    });
});
