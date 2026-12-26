import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Factures from './Factures';
import axios from 'axios';
import * as XLSX from 'xlsx';
import { erreurHttp } from '../test/helpers';

vi.mock('axios');
vi.mock('xlsx', async (importOriginal) => ({ ...(await importOriginal()), writeFile: vi.fn() }));

const mockFactures = [
    {
        id: 1,
        reference: 'FAC-2026-001',
        montantHt: 1000,
        tauxTva: 20,
        montantTtc: 1200,
        statut: 'BROUILLON',
        clientId: 1,
    },
];

const mockClients = [
    { id: 1, nom: 'Dupont', prenom: 'Jean' },
];

const servir = (factures, clients = mockClients) => {
    axios.get.mockImplementation((url) => Promise.resolve({ data: url.includes('/clients') ? clients : factures }));
};
const clic = (name) => userEvent.click(screen.getByRole('button', { name }));
const remplirFormulaire = async () => {
    await screen.findByText('FAC-2026-001');
    await clic('+ Nouvelle facture');
    await userEvent.type(screen.getByLabelText('Référence'), ' FAC-2 ');
    await userEvent.selectOptions(screen.getByLabelText('Client'), '1');
    await userEvent.type(screen.getByLabelText('Montant HT (DH)'), '500.5');
};

describe('Factures', () => {
    beforeEach(() => {
        vi.resetAllMocks();
        axios.get.mockImplementation((url) => {
            if (url.includes('/clients')) {
                return Promise.resolve({ data: mockClients });
            }
            return Promise.resolve({ data: mockFactures });
        });
    });

    it('affiche la liste des factures', async () => {
        render(<Factures />);
        await waitFor(() => {
            expect(screen.getByText('FAC-2026-001')).toBeInTheDocument();
        });
    });

    it('affiche le nom du client dans le tableau', async () => {
        render(<Factures />);
        await waitFor(() => {
            expect(screen.getByText('Jean Dupont')).toBeInTheDocument();
        });
    });

    it('appelle PATCH /emettre quand on clique sur Émettre', async () => {
        axios.patch.mockResolvedValue({ data: {} });
        render(<Factures />);

        await waitFor(() => {
            expect(screen.getByText('FAC-2026-001')).toBeInTheDocument();
        });

        const emettreBtn = screen.getByRole('button', { name: /Émettre/i });
        await userEvent.click(emettreBtn);

        await waitFor(() => {
            expect(axios.patch).toHaveBeenCalledWith(
                expect.stringContaining('/api/factures/1/emettre')
            );
        });
    });

    it('ouvre la ConfirmModal avant annulation', async () => {
        render(<Factures />);

        await waitFor(() => {
            expect(screen.getByText('FAC-2026-001')).toBeInTheDocument();
        });

        const annulerBtn = screen.getByRole('button', { name: /Annuler/i });
        await userEvent.click(annulerBtn);

        expect(screen.getByText(/Voulez-vous vraiment annuler/i)).toBeInTheDocument();
    });

    it('affiche le badge et les actions de chaque statut', async () => {
        servir(['PAYEE', 'ANNULEE', 'EMISE', 'AUTRE'].map((statut, id) => ({
            id, reference: `F-${id}`, statut, clientId: 99, montantHt: null, montantTtc: 10,
        })));
        render(<Factures />);
        expect(await screen.findByText('PAYEE')).toHaveClass('bg-success');
        expect(screen.getByText('ANNULEE')).toHaveClass('bg-danger');
        expect(screen.getByText('EMISE')).toHaveClass('bg-warning');
        expect(screen.getByText('AUTRE')).toHaveAttribute('class', 'badge');
        expect(screen.getAllByText('Client #99')).toHaveLength(4);
        expect(screen.getAllByText('-')).toHaveLength(4);
        expect(screen.getAllByRole('button', { name: 'Payer' })).toHaveLength(1);
        expect(screen.getAllByRole('button', { name: 'Annuler' })).toHaveLength(1);
        expect(screen.queryByRole('button', { name: 'Émettre' })).not.toBeInTheDocument();
    });

    it('choisit le meilleur libellé disponible pour un client', async () => {
        servir([], [
            { id: 1, firstName: 'Ada', lastName: 'Byron' },
            { id: 2, email: 'x@test.ma' },
            { id: 3 },
        ]);
        render(<Factures />);
        await clic('+ Nouvelle facture');
        expect(await screen.findByRole('option', { name: 'Ada Byron' })).toBeInTheDocument();
        expect(screen.getByRole('option', { name: 'x@test.ma' })).toBeInTheDocument();
        expect(screen.getByRole('option', { name: 'Client #3' })).toBeInTheDocument();
    });

    it('tolère une réponse API qui n\'est pas une liste', async () => {
        servir({ erreur: true }, null);
        render(<Factures />);
        expect(await screen.findByText('Aucune facture trouvée.')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Exporter Excel' })).toBeDisabled();
    });

    it.each([
        ['/factures', 'Erreur lors du chargement des factures'],
        ['/clients', 'Erreur lors du chargement des clients'],
    ])('signale une erreur de chargement de %s, toast refermable', async (chemin, message) => {
        axios.get.mockImplementation((url) => (
            url.includes(chemin) ? Promise.reject(new Error('500')) : Promise.resolve({ data: [] })
        ));
        render(<Factures />);
        expect(await screen.findByText(message)).toBeInTheDocument();
        await clic('×');
        expect(screen.queryByText(message)).not.toBeInTheDocument();
    });

    it('signale l\'échec d\'une action', async () => {
        axios.patch.mockRejectedValue(new Error('500'));
        render(<Factures />);
        await screen.findByText('FAC-2026-001');
        await clic('Émettre');
        expect(await screen.findByText("Erreur lors de l'action sur la facture")).toBeInTheDocument();
    });

    it('n\'annule pas la facture si on refuse la confirmation', async () => {
        render(<Factures />);
        await screen.findByText('FAC-2026-001');
        await clic('Annuler');
        // Le bouton de la modale est rendu avant celui du tableau
        await userEvent.click(screen.getAllByRole('button', { name: 'Annuler' })[0]);
        expect(screen.queryByText('Confirmation')).not.toBeInTheDocument();
        expect(axios.patch).not.toHaveBeenCalled();
    });

    it('envoie une facture avec des valeurs numériques et une référence nettoyée', async () => {
        axios.post.mockResolvedValue({});
        render(<Factures />);
        await remplirFormulaire();
        await clic('Créer la facture');
        expect(await screen.findByText('Facture créée avec succès')).toBeInTheDocument();
        expect(axios.post).toHaveBeenCalledWith(expect.stringMatching(/\/api\/factures$/), {
            reference: 'FAC-2', montantHt: 500.5, tauxTva: 20, clientId: 1,
        });
        expect(screen.queryByLabelText('Référence')).not.toBeInTheDocument();
    });

    it.each([
        ['du serveur', erreurHttp({ message: 'Référence déjà utilisée' }), 'Référence déjà utilisée'],
        ['par défaut', new Error('Network Error'), 'Erreur lors de la création de la facture'],
    ])('affiche l\'erreur %s et conserve la saisie', async (_, erreur, message) => {
        axios.post.mockRejectedValue(erreur);
        render(<Factures />);
        await remplirFormulaire();
        await clic('Créer la facture');
        expect(await screen.findByText(message)).toBeInTheDocument();
        expect(screen.getByLabelText('Montant HT (DH)')).toHaveValue(500.5);
        expect(screen.getByRole('button', { name: 'Créer la facture' })).toBeEnabled();
    });

    it('vide le formulaire quand on l\'annule', async () => {
        servir([]);
        render(<Factures />);
        await clic('+ Nouvelle facture');
        await userEvent.type(screen.getByLabelText('Référence'), 'X');
        await clic('Annuler');
        expect(screen.queryByLabelText('Référence')).not.toBeInTheDocument();
        await clic('+ Nouvelle facture');
        expect(screen.getByLabelText('Référence')).toHaveValue('');
    });

    it('exporte les factures affichées vers Excel', async () => {
        servir([mockFactures[0], {
            ...mockFactures[0], id: 2, reference: 'FAC-2026-002', clientId: 99,
            dateCreation: '2026-01-01', dateEmission: '2026-01-02', datePaiement: '2026-01-03',
        }]);
        render(<Factures />);
        await screen.findByText('Jean Dupont');
        await clic('Exporter Excel');

        expect(await screen.findByText('Export Excel généré')).toBeInTheDocument();
        const [classeur, fichier] = XLSX.writeFile.mock.calls[0];
        expect(fichier).toMatch(/^factures-\d{4}-\d{2}-\d{2}\.xlsx$/);
        const lignes = XLSX.utils.sheet_to_json(classeur.Sheets.Factures);
        expect(lignes).toHaveLength(2);
        expect(lignes[0]).toMatchObject({ 'Référence': 'FAC-2026-001', Client: 'Jean Dupont', 'Montant TTC (DH)': 1200 });
        expect(lignes[1]).toMatchObject({ Client: 'Client #99', 'Date paiement': '2026-01-03' });
    });
});
