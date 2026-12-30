import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Toast from '../components/Toast'; // Import du composant

const DemandeDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [demande, setDemande] = useState(null);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState(null);

    useEffect(() => {
        axios.get(`https://smartassurance-backend-production-6c136e95.up.railway.app/api/demandes/${id}`)
            .then(res => {
                setDemande(res.data);
                setLoading(false);
            })
            .catch(err => {
                setToast({ message: "Erreur lors de la récupération des détails", type: 'error' });
                setTimeout(() => navigate('/demandes'), 2000);
            });
    }, [id, navigate]);

    if (loading) return <div className="container" style={{ textAlign: 'center', padding: '4rem' }}>Chargement...</div>;
    if (!demande) return null;

    const getBadgeClass = (niveau) => {
        if (niveau === 'FAIBLE') return 'badge bg-success';
        if (niveau === 'MOYEN') return 'badge bg-warning';
        if (niveau === 'ELEVE') return 'badge bg-danger';
        return 'badge';
    };

    const getStatutClass = (statut) => {
        if (statut === 'VALIDEE') return 'badge bg-success';
        if (statut === 'REJETEE') return 'badge bg-danger';
        return 'badge bg-warning';
    };

    return (
        <div className="container animate-fade-in" style={{ maxWidth: '900px' }}>
            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

            <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', borderBottom: '1px solid var(--border)', paddingBottom: '1rem' }}>
                    <h2>Détails de la Demande #{demande.id}</h2>
                    <button onClick={() => navigate('/demandes')} className="btn btn-outline">
                        ← Retour
                    </button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
                    <div><strong>Client :</strong> {demande.client?.nom}</div>
                    <div><strong>Montant :</strong> <span style={{ fontSize: '1.2rem', color: 'var(--primary)', fontWeight: 'bold' }}>{demande.montant} DH</span></div>
                    <div><strong>Type :</strong> {demande.type}</div>
                    <div><strong>Date Demande :</strong> {demande.dateDemande}</div>
                    <div>
                        <strong>Statut :</strong> <span className={getStatutClass(demande.statut)} style={{ marginLeft: '0.5rem' }}>{demande.statut}</span>
                    </div>
                    <div>
                        <strong>Niveau de Risque :</strong> <span className={getBadgeClass(demande.niveauRisque)} style={{ marginLeft: '0.5rem' }}>
                            {demande.niveauRisque} ({demande.scoreFinal}/100)
                        </span>
                    </div>
                </div>

                <div style={{ marginBottom: '2rem' }}>
                    <strong>Description du client :</strong>
                    <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem', background: '#f8fafc', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
                        {demande.description || "Aucune description fournie."}
                    </p>
                </div>

                {/* Compte-rendu IA */}
                <div style={{ background: '#eff6ff', padding: '1.5rem', borderLeft: '4px solid var(--accent)', borderRadius: 'var(--radius-md)' }}>
                    <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent)', marginBottom: '1rem' }}>
                        <span style={{ fontSize: '1.5rem' }}>🧠</span> Compte-rendu de l'Agent IA
                    </h4>
                    <p style={{ fontStyle: 'italic', lineHeight: 1.6, whiteSpace: 'pre-wrap', color: 'var(--text-main)' }}>
                        {demande.avisIA || "Aucun compte-rendu généré pour le moment."}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default DemandeDetails;