import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const GestionnaireDashboard = () => {
    const [demandes, setDemandes] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        axios.get('https://smartassurance-backend-production-6c136e95.up.railway.app/api/demandes')
            .then(res => {
                setDemandes(res.data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    const enAttente = demandes.filter(d => d.statut === 'EN_ATTENTE').length;
    const validees = demandes.filter(d => d.statut === 'VALIDEE').length;
    const rejetees = demandes.filter(d => d.statut === 'REJETEE').length;

    return (
        <div className="container animate-fade-in">
            {/* Bannière de bienvenue (Dégradé Bleu Doux) */}
            <div style={{
                background: 'linear-gradient(135deg, #e0f2fe 0%, #bae6fd 100%)',
                border: '1px solid #7dd3fc',
                padding: '3rem',
                borderRadius: 'var(--radius-lg)',
                marginBottom: '2rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                boxShadow: 'var(--shadow-sm)'
            }}>
                <div>
                    <h1 style={{ marginBottom: '0.5rem', color: '#0369a1', fontSize: '2rem' }}>Espace Gestionnaire 📊</h1>
                    <p style={{ color: '#0c4a6e', fontSize: '1.1rem' }}>Traitez les demandes de remboursement et prenez les décisions.</p>
                </div>
                <Link to="/demandes/new" className="btn btn-primary" style={{ fontWeight: 'bold' }}>
                    + Ajouter une demande
                </Link>
            </div>

            {/* Statistiques rapides */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                <div className="card" style={{ borderTop: '4px solid var(--warning)', textAlign: 'center', padding: '1.5rem' }}>
                    <h2 style={{ color: 'var(--warning)', fontSize: '2.5rem', marginBottom: '0.5rem' }}>{enAttente}</h2>
                    <p style={{ color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>En attente</p>
                </div>
                <div className="card" style={{ borderTop: '4px solid var(--success)', textAlign: 'center', padding: '1.5rem' }}>
                    <h2 style={{ color: 'var(--success)', fontSize: '2.5rem', marginBottom: '0.5rem' }}>{validees}</h2>
                    <p style={{ color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Validées</p>
                </div>
                <div className="card" style={{ borderTop: '4px solid var(--danger)', textAlign: 'center', padding: '1.5rem' }}>
                    <h2 style={{ color: 'var(--danger)', fontSize: '2.5rem', marginBottom: '0.5rem' }}>{rejetees}</h2>
                    <p style={{ color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Rejetées</p>
                </div>
            </div>

            {/* Bouton d'action */}
            <div style={{ textAlign: 'right' }}>
                <Link to="/demandes" className="btn btn-primary" style={{ padding: '0.8rem 2rem' }}>
                    Voir toutes les demandes →
                </Link>
            </div>
        </div>
    );
};

export default GestionnaireDashboard;