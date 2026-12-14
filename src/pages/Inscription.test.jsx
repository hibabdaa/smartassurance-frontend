import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Inscription from './Inscription';

describe('Inscription', () => {
    it('affiche le titre de la page', () => {
        render(
            <BrowserRouter>
                <Inscription />
            </BrowserRouter>
        );
        expect(screen.getByText(/Créer un compte/i)).toBeInTheDocument();
    });
});