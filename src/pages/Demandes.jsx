import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import Toast from '../components/Toast';
import ConfirmModal from '../components/ConfirmModal';

const Demandes = () => {
    const [demandes, setDemandes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState(null);
    const [confirmData, setConfirmData] = useState(null); // Pour gérer la modale
    const navigate = useNavigate();

    const fetchDemandes = async () => {
        try {
            const response = await axios.get('https://smartassurance-backend-production-6c136e95.up.railway.app/api/demandes');
            setDemandes(response.data);
        } catch (err) {
            console.error(err);
            setToast({ message: "Erreur lors du chargement des demandes", type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        void fetchDemandes();
    }, []);

    const handleActionClick = (id, action) => {
        // On ouvre la modale au lieu du window.confirm
        setConfirmData({
            id,
            action,
            message: `Voulez-vous vraiment ${action === 'valider' ? 'valider' : 'rejeter'} cette demande ?`
        });
    };

    const handleConfirm = async () => {
        if (!confirmData) return;

        const { id, action } = confirmData;
        setConfirmData(null); // On ferme la modale

        try {
            await axios.put(`https://smartassurance-backend-production-6c136e95.up.railway.app/api/demandes/${id}/${action}`);
            setToast({ message: `Demande ${action === 'valider' ? 'validée' : 'rejetée'} avec succès`, type: 'success' });
            await fetchDemandes();
        } catch (err) {
            setToast({ message: "Erreur lors de l'action", type: 'error' });
        }
    };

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
        <div className="container animate-fade-in">
            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
            {confirmData && (
                <ConfirmModal
                    message={confirmData.message}
                    onConfirm={handleConfirm}
                    onCancel={() => setConfirmData(null)}
                />
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ color: 'var(--primary)' }}>Gestion des Demandes</h1>
                    <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>Consultez, validez ou rejetez les demandes de remboursement.</p>
                </div>
                <Link to="/demandes/new" className="btn btn-primary">
                    + Nouvelle Demande
                </Link>
            </div>

            <div className="table-container">
                <table className="table">
                    <thead>
                    <tr>
                        <th>ID</th>
                        <th>Client</th>
                        <th>Date</th>
                        <th>Montant</th>
                        <th>Type</th>
                        <th>Statut</th>
                        <th>Niveau Risque</th>
                        <th>Actions</th>
                    </tr>
                    </thead>
                    <tbody>
                    {loading ? (
                        <tr><td colSpan="8" style={{ textAlign: 'center', padding: '2rem' }}>Chargement des demandes...</td></tr>
                    ) : demandes.length === 0 ? (
                        <tr><td colSpan="8" style={{ textAlign: 'center', padding: '2rem' }}>Aucune demande trouvée.</td></tr>
                    ) : (
                        demandes.map((d) => (
                            <tr key={d.id}>
                                <td style={{ fontWeight: 600, color: 'var(--primary)' }}>#{d.id}</td>
                                <td>{d.client?.nom}</td>
                                <td>{d.dateDemande}</td>
                                <td style={{ fontWeight: 500 }}>{d.montant} DH</td>
                                <td>{d.type}</td>
                                <td>
                                    <span className={getStatutClass(d.statut)}>{d.statut}</span>
                                </td>
                                <td>
                                    <span className={getBadgeClass(d.niveauRisque)}>
                                        {d.niveauRisque} ({d.scoreFinal})
                                    </span>
                                </td>
                                <td>
                                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                        <button
                                            onClick={() => navigate(`/demandes/${d.id}`)}
                                            className="btn btn-outline"
                                            style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                                        >
                                            Détails
                                        </button>

                                        {d.statut === 'EN_ATTENTE' && (
                                            <>
                                                <button
                                                    onClick={() => handleActionClick(d.id, 'valider')}
                                                    className="btn btn-success"
                                                    style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                                                >
                                                    Valider
                                                </button>
                                                <button
                                                    onClick={() => handleActionClick(d.id, 'rejeter')}
                                                    className="btn btn-danger"
                                                    style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                                                >
                                                    Rejeter
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))
                    )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Demandes;