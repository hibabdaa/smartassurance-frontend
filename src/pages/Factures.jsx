import React, { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import Toast from '../components/Toast';
import ConfirmModal from '../components/ConfirmModal';

const API_URL = 'http://localhost:8080/api/factures';

const ACTION_LABELS = {
    emettre: 'émise',
    payer: 'payée',
    annuler: 'annulée',
};

const getStatutClass = (statut) => {
    if (statut === 'PAYEE') return 'badge bg-success';
    if (statut === 'ANNULEE') return 'badge bg-danger';
    if (statut === 'EMISE') return 'badge bg-warning';
    return 'badge';
};

const formatMontant = (montant) => (montant == null ? '-' : `${montant} DH`);

const buttonStyle = { padding: '0.4rem 0.8rem', fontSize: '0.8rem' };

const Factures = () => {
    const [factures, setFactures] = useState([]);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState(null);
    const [factureAAnnuler, setFactureAAnnuler] = useState(null);

    const fetchFactures = useCallback(() => axios.get(API_URL)
        .then((response) => {
            setFactures(Array.isArray(response.data) ? response.data : []);
        })
        .catch(() => {
            setToast({ message: 'Erreur lors du chargement des factures', type: 'error' });
        })
        .finally(() => {
            setLoading(false);
        }), []);

    useEffect(() => {
        fetchFactures();
    }, [fetchFactures]);

    const executerAction = async (id, action) => {
        try {
            await axios.patch(`${API_URL}/${id}/${action}`);
            setToast({ message: `Facture ${ACTION_LABELS[action]} avec succès`, type: 'success' });
            await fetchFactures();
        } catch {
            setToast({ message: "Erreur lors de l'action sur la facture", type: 'error' });
        }
    };

    const handleConfirmAnnulation = async () => {
        if (!factureAAnnuler) return;
        const { id } = factureAAnnuler;
        setFactureAAnnuler(null);
        await executerAction(id, 'annuler');
    };

    const closeToast = useCallback(() => setToast(null), []);

    return (
        <div className="container animate-fade-in">
            {toast && <Toast message={toast.message} type={toast.type} onClose={closeToast} />}
            {factureAAnnuler && (
                <ConfirmModal
                    message={`Voulez-vous vraiment annuler la facture ${factureAAnnuler.reference} ?`}
                    onConfirm={handleConfirmAnnulation}
                    onCancel={() => setFactureAAnnuler(null)}
                />
            )}

            <div style={{ marginBottom: '2rem' }}>
                <h1 style={{ color: 'var(--primary)' }}>Gestion des Factures</h1>
                <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                    Émettez, encaissez ou annulez les factures.
                </p>
            </div>

            <div className="table-container">
                <table className="table">
                    <thead>
                    <tr>
                        <th>Référence</th>
                        <th>Montant HT</th>
                        <th>Montant TTC</th>
                        <th>Statut</th>
                        <th>Actions</th>
                    </tr>
                    </thead>
                    <tbody>
                    {loading ? (
                        <tr><td colSpan="5" style={{ textAlign: 'center', padding: '2rem' }}>Chargement des factures...</td></tr>
                    ) : factures.length === 0 ? (
                        <tr><td colSpan="5" style={{ textAlign: 'center', padding: '2rem' }}>Aucune facture trouvée.</td></tr>
                    ) : (
                        factures.map((f) => (
                            <tr key={f.id}>
                                <td style={{ fontWeight: 600, color: 'var(--primary)' }}>{f.reference}</td>
                                <td>{formatMontant(f.montantHt)}</td>
                                <td style={{ fontWeight: 500 }}>{formatMontant(f.montantTtc)}</td>
                                <td><span className={getStatutClass(f.statut)}>{f.statut}</span></td>
                                <td>
                                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                        {f.statut === 'BROUILLON' && (
                                            <button
                                                onClick={() => executerAction(f.id, 'emettre')}
                                                className="btn btn-primary"
                                                style={buttonStyle}
                                            >
                                                Émettre
                                            </button>
                                        )}
                                        {f.statut === 'EMISE' && (
                                            <button
                                                onClick={() => executerAction(f.id, 'payer')}
                                                className="btn btn-success"
                                                style={buttonStyle}
                                            >
                                                Payer
                                            </button>
                                        )}
                                        {(f.statut === 'BROUILLON' || f.statut === 'EMISE') && (
                                            <button
                                                onClick={() => setFactureAAnnuler(f)}
                                                className="btn btn-danger"
                                                style={buttonStyle}
                                            >
                                                Annuler
                                            </button>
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

export default Factures;
