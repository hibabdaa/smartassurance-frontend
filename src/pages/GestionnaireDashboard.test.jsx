import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import axios from 'axios';
import GestionnaireDashboard from './GestionnaireDashboard';

vi.mock('axios');

const compteur = (libelle) => screen.getByText(libelle).previousElementSibling;

describe('GestionnaireDashboard', () => {
    beforeEach(() => vi.resetAllMocks());
    afterEach(() => vi.restoreAllMocks());

    it('compte les demandes par statut', async () => {
        const statuts = ['EN_ATTENTE', 'EN_ATTENTE', 'EN_ATTENTE', 'VALIDEE', 'VALIDEE', 'REJETEE'];
        axios.get.mockResolvedValue({ data: statuts.map((statut, id) => ({ id, statut })) });
        render(<MemoryRouter><GestionnaireDashboard /></MemoryRouter>);
        await waitFor(() => expect(compteur('En attente')).toHaveTextContent('3'));
        expect(compteur('Validées')).toHaveTextContent('2');
        expect(compteur('Rejetées')).toHaveTextContent('1');
    });

    it('reste affiché avec des compteurs à zéro si l\'API échoue', async () => {
        const log = vi.spyOn(console, 'error').mockImplementation(() => {});
        axios.get.mockRejectedValue(new Error('500'));
        render(<MemoryRouter><GestionnaireDashboard /></MemoryRouter>);
        await waitFor(() => expect(log).toHaveBeenCalled());
        expect(compteur('En attente')).toHaveTextContent('0');
    });
});
