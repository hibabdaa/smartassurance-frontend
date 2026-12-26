import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import { connecter } from '../test/helpers';

const renderRoute = (allowedRoles) => render(
    <MemoryRouter initialEntries={['/secret']}>
        <Routes>
            <Route path="/secret" element={<ProtectedRoute allowedRoles={allowedRoles}>contenu secret</ProtectedRoute>} />
            <Route path="/" element="page accueil" />
            <Route path="/login" element="page login" />
            <Route path="/admin/dashboard" element="page admin" />
            <Route path="/gestionnaire/dashboard" element="page gestionnaire" />
            <Route path="/client/dashboard" element="page client" />
        </Routes>
    </MemoryRouter>
);

describe('ProtectedRoute', () => {
    beforeEach(() => localStorage.clear());

    it('redirige vers /login sans session', async () => {
        renderRoute(['ADMIN']);
        expect(await screen.findByText('page login')).toBeInTheDocument();
        expect(screen.queryByText('contenu secret')).not.toBeInTheDocument();
    });

    it('affiche le contenu si le rôle est autorisé', async () => {
        connecter('ADMIN');
        renderRoute(['ADMIN']);
        expect(await screen.findByText('contenu secret')).toBeInTheDocument();
    });

    it('affiche le contenu à tout utilisateur connecté sans allowedRoles', async () => {
        connecter('CLIENT');
        renderRoute(undefined);
        expect(await screen.findByText('contenu secret')).toBeInTheDocument();
    });

    it.each([
        ['ADMIN', 'page admin'],
        ['GESTIONNAIRE', 'page gestionnaire'],
        ['CLIENT', 'page client'],
        ['INCONNU', 'page accueil'],
    ])('renvoie le rôle non autorisé %s vers son espace', async (role, page) => {
        connecter(role);
        renderRoute(['AUTRE']);
        expect(await screen.findByText(page)).toBeInTheDocument();
        expect(screen.queryByText('contenu secret')).not.toBeInTheDocument();
    });
});
