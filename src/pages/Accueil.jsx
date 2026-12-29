import React from 'react';
import { Link } from 'react-router-dom';

const Accueil = () => {
    const userStr = localStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : null;

    let lienDestination = '/login';
    let texteBouton = 'Se connecter';

    if (user) {
        if (user.role === 'ADMIN') {
            lienDestination = '/admin/dashboard';
            texteBouton = 'Accéder à mon espace Admin';
        } else if (user.role === 'GESTIONNAIRE') {
            lienDestination = '/gestionnaire/dashboard';
            texteBouton = 'Accéder à mon espace Gestion';
        } else if (user.role === 'CLIENT') {
            lienDestination = '/client/dashboard';
            texteBouton = 'Accéder à mon espace Client';
        }
    }

    return (
        <div className="animate-fade-in">
            <div style={{
                background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.9) 0%, rgba(30, 58, 138, 0.8) 100%)',
                backdropFilter: 'blur(10px)',
                color: 'white',
                padding: 'clamp(60px, 12vw, 120px) 20px',
                textAlign: 'center',
                borderRadius: '0 0 50px 50px',
                boxShadow: 'var(--shadow-lg)',
                borderBottom: '1px solid var(--border)'
            }}>
                <div style={{ marginBottom: '2rem' }}>
                    <img
                        src="/images/SmartAssurance Logo long.png"
                        alt="SmartAssurance"
                        style={{ height: 'clamp(70px, 15vw, 120px)', width: 'auto', maxWidth: '90%', filter: 'brightness(0) invert(1)' }}
                    />
                </div>
                <h1 style={{ fontSize: 'clamp(1.8rem, 6vw, 3.5rem)', marginBottom: '1.5rem', color: 'white', lineHeight: 1.2 }}>
                    L'assurance intelligente,<br />
                    <span style={{ color: 'var(--accent)' }}>au service de votre sérénité.</span>
                </h1>
                <p style={{ fontSize: 'clamp(1rem, 3vw, 1.2rem)', marginBottom: '2.5rem', maxWidth: '600px', margin: '0 auto', color: '#cbd5e1' }}>
                    La plateforme intelligente de gestion des demandes de remboursement avec détection automatique de fraude.
                </p>

                <Link to={lienDestination} className="btn btn-primary" style={{ padding: '1rem 2.5rem', fontSize: 'clamp(1rem, 3vw, 1.1rem)', maxWidth: '100%' }}>
                    {texteBouton}
                </Link>
            </div>

            <div className="container" style={{ padding: 'clamp(40px, 8vw, 80px) 20px' }}>
                <h2 style={{ textAlign: 'center', marginBottom: '3rem', fontSize: 'clamp(1.5rem, 4vw, 2rem)', color: 'var(--text-main)' }}>
                    Pourquoi choisir SmartAssurance ?
                </h2>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '2rem' }}>
                    <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
                        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⚡</div>
                        <h3 style={{ marginBottom: '0.75rem', fontSize: '1.25rem' }}>Traitement Rapide</h3>
                        <p style={{ color: 'var(--text-muted)', lineHeight: 1.6 }}>
                            Soumettez vos demandes de remboursement en quelques clics et suivez leur statut en temps réel.
                        </p>
                    </div>

                    <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
                        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🧠</div>
                        <h3 style={{ marginBottom: '0.75rem', fontSize: '1.25rem' }}>Analyse Intelligente</h3>
                        <p style={{ color: 'var(--text-muted)', lineHeight: 1.6 }}>
                            Notre moteur de règles et notre agent IA analysent chaque dossier pour détecter les anomalies.
                        </p>
                    </div>

                    <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
                        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔒</div>
                        <h3 style={{ marginBottom: '0.75rem', fontSize: '1.25rem' }}>Sécurité Maximale</h3>
                        <p style={{ color: 'var(--text-muted)', lineHeight: 1.6 }}>
                            Vos données sont protégées et traitées en toute confidentialité par nos gestionnaires experts.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Accueil;