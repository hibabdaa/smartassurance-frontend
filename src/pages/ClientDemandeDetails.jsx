import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Toast from '../components/Toast';

const ClientDemandeDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [demande, setDemande] = useState(null);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState(null);

    useEffect(() => {
        const userStr = localStorage.getItem('user');
        if (!userStr) {
            void navigate('/login');
            return;
        }

        axios.get(`https://smartassurance-backend-production-6c136e95.up.railway.app/api/demandes/${id}`)
            .then(res => {
                setDemande(res.data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setToast({ message: "Demande introuvable", type: 'error' });
                setTimeout(() => navigate('/client/dashboard'), 2000);
            });
    }, [id, navigate]);

    if (loading) return <div className="container" style={{ textAlign: 'center', padding: '4rem' }}>Chargement...</div>;
    if (!demande) return null;

    const getStatutClass = (statut) => {
        if (statut === 'VALIDEE') return 'badge bg-success';
        if (statut === 'REJETEE') return 'badge bg-danger';
        return 'badge bg-warning';
    };

    return (
        <div className="container animate-fade-in" style={{ maxWidth: '800px' }}>
            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

            <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', borderBottom: '1px solid var(--border)', paddingBottom: '1rem' }}>
                    <h2>Détails de ma demande #{demande.id}</h2>
                    <button onClick={() => navigate('/client/dashboard')} className="btn btn-outline">
                        ← Retour
                    </button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
                    <div><strong>Type de remboursement :</strong> {demande.type}</div>
                    <div><strong>Montant demandé :</strong> <span style={{ fontSize: '1.2rem', color: 'var(--primary)', fontWeight: 'bold' }}>{demande.montant} DH</span></div>
                    <div><strong>Date de la demande :</strong> {demande.dateDemande}</div>
                    <div>
                        <strong>Statut actuel :</strong>
                        <span className={getStatutClass(demande.statut)} style={{ marginLeft: '0.5rem' }}>{demande.statut}</span>
                    </div>
                </div>

                <div style={{ marginBottom: '2rem' }}>
                    <strong>Ma description :</strong>
                    <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem', background: '#f8fafc', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
                        {demande.description || "Aucune description fournie."}
                    </p>
                </div>

                <div style={{ background: '#eff6ff', padding: '1.5rem', borderLeft: '4px solid var(--accent)', borderRadius: 'var(--radius-md)' }}>
                    <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent)', marginBottom: '1rem' }}>
                        <span style={{ fontSize: '1.5rem' }}>💡</span> Retour de l'assurance
                    </h4>
                    <p style={{ fontStyle: 'italic', lineHeight: 1.6, whiteSpace: 'pre-wrap', color: 'var(--text-main)' }}>
                        {demande.avisIA || "L'analyse de votre dossier est en cours..."}
                    </p>
                </div>

                {demande.statut === 'REJETEE' && (
                    <div className="badge bg-danger" style={{ display: 'block', width: '100%', marginTop: '1.5rem', padding: '1rem', fontSize: '0.9rem', textTransform: 'none' }}>
                        <strong>Votre demande a été rejetée.</strong> Veuillez contacter votre gestionnaire pour plus d'informations.
                    </div>
                )}
            </div>
        </div>
    );
};

export default ClientDemandeDetails;