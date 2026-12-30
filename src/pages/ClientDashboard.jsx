import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';

const ClientDashboard = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [mesDemandes, setMesDemandes] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            setUser(JSON.parse(userStr));
        } else {
            void navigate('/login');
        }
    }, [navigate]);

    useEffect(() => {
        if (user && user.username) {
            axios.get(`https://smartassurance-backend-production-6c136e95.up.railway.app/api/demandes/mes-demandes?username=${encodeURIComponent(user.username)}`)
                .then((res) => {
                    setMesDemandes(res.data);
                    setLoading(false);
                })
                .catch(err => {
                    console.error(err);
                    setLoading(false);
                });
        }
    }, [user]);

    const getBadgeClass = (status) => {
        if (status === 'VALIDEE') return 'badge bg-success';
        if (status === 'REJETEE') return 'badge bg-danger';
        return 'badge bg-warning';
    };

    if (!user) return <div className="container" style={{ textAlign: 'center', padding: '4rem' }}>Chargement...</div>;

    return (
        <div className="container animate-fade-in">
            {/* Bannière */}
            <div style={{
                background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-light) 100%)',
                color: 'white',
                padding: '3rem',
                borderRadius: 'var(--radius-lg)',
                marginBottom: '2rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                boxShadow: 'var(--shadow-lg)'
            }}>
                <div>
                    <h1 style={{ marginBottom: '0.5rem', color: 'white', fontSize: '2rem' }}>Bonjour, {user.username} 👋</h1>
                    <p style={{ color: '#cbd5e1', fontSize: '1.1rem' }}>Bienvenue dans votre espace personnel. Suivez l'état de vos demandes.</p>
                </div>
                <Link to="/client/demandes/new" className="btn" style={{ backgroundColor: 'white', color: 'var(--primary)', fontWeight: 'bold' }}>
                    + Nouvelle Demande
                </Link>
            </div>

            <h2 style={{ marginBottom: '1.5rem', fontSize: '1.5rem' }}>Mes Demandes</h2>

            {loading ? (
                <p style={{ textAlign: 'center', padding: '2rem' }}>Chargement de vos demandes...</p>
            ) : mesDemandes.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '4rem' }}>
                    <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Vous n'avez aucune demande en cours.</p>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
                    {mesDemandes.map(d => (
                        <div key={d.id} className="card" style={{ padding: '1.5rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '1rem' }}>
                                <h3 style={{ fontSize: '1.2rem' }}>Demande #{d.id}</h3>
                                <span className={getBadgeClass(d.statut)}>{d.statut}</span>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', color: 'var(--text-main)' }}>
                                <p><strong>Type :</strong> {d.type}</p>
                                <p><strong>Montant :</strong> {d.montant} DH</p>
                                <p><strong>Date :</strong> {d.dateDemande}</p>
                            </div>
                            <Link to={`/client/demandes/${d.id}`} className="btn btn-outline" style={{ width: '100%', marginTop: '1.5rem' }}>
                                Voir les détails
                            </Link>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ClientDashboard;