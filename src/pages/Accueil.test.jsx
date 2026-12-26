import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Accueil from './Accueil';
import { connecter } from '../test/helpers';

describe('Accueil', () => {
    beforeEach(() => localStorage.clear());

    it.each([
        [null, 'Se connecter', '/login'],
        ['ADMIN', 'Accéder à mon espace Admin', '/admin/dashboard'],
        ['GESTIONNAIRE', 'Accéder à mon espace Gestion', '/gestionnaire/dashboard'],
        ['CLIENT', 'Accéder à mon espace Client', '/client/dashboard'],
        ['INCONNU', 'Se connecter', '/login'],
    ])('adapte le bouton principal au rôle %s', (role, texte, href) => {
        if (role) connecter(role);
        render(<MemoryRouter><Accueil /></MemoryRouter>);
        expect(screen.getByRole('link', { name: texte })).toHaveAttribute('href', href);
    });
});
