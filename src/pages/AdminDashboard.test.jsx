import { it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import AdminDashboard from './AdminDashboard';

it('AdminDashboard affiche l\'espace admin et le lien vers les utilisateurs', () => {
    render(<MemoryRouter><AdminDashboard /></MemoryRouter>);
    expect(screen.getByRole('heading', { name: /Espace Administrateur/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Gestion des Utilisateurs/ }))
        .toHaveAttribute('href', '/admin/utilisateurs');
});
