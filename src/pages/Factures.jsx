import React, { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import * as XLSX from 'xlsx';
import Toast from '../components/Toast';
import ConfirmModal from '../components/ConfirmModal';

const API_URL = 'https://smartassurance-backend-production-6c136e95.up.railway.app/api/factures';
const CLIENTS_URL = 'https://smartassurance-backend-production-6c136e95.up.railway.app/api/clients';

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

const FORM_INITIAL = {
    reference: '',
    montantHt: '',
    tauxTva: '20',
    clientId: '',
};

const Factures = () => {
    const [factures, setFactures] = useState([]);
    const [clients, setClients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState(null);
    const [factureAAnnuler, setFactureAAnnuler] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState(FORM_INITIAL);
    const [submitting, setSubmitting] = useState(false);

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

    const fetchClients = useCallback(() => axios.get(CLIENTS_URL)
        .then((response) => {
            setClients(Array.isArray(response.data) ? response.data : []);
        })
        .catch(() => {
            setToast({ message: 'Erreur lors du chargement des clients', type: 'error' });
        }), []);

    useEffect(() => {
        void fetchFactures();
        void fetchClients();
    }, [fetchFactures, fetchClients]);

    const clientLabel = useCallback((c) => {
        if (!c) return '';
        const prenom = c.prenom || c.firstName || '';
        const nom = c.nom || c.lastName || '';
        const full = `${prenom} ${nom}`.trim();
        return full || c.email || `Client #${c.id}`;
    }, []);

    const clientsById = useMemo(() => {
        const map = {};
        clients.forEach((c) => { map[c.id] = c; });
        return map;
    }, [clients]);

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

    const handleFormChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const payload = {
                reference: form.reference.trim(),
                montantHt: Number(form.montantHt),
                tauxTva: Number(form.tauxTva),
                clientId: Number(form.clientId),
            };
            await axios.post(API_URL, payload);
            setToast({ message: 'Facture créée avec succès', type: 'success' });
            setForm(FORM_INITIAL);
            setShowForm(false);
            await fetchFactures();
        } catch (err) {
            const msg = err?.response?.data?.message
                || 'Erreur lors de la création de la facture';
            setToast({ message: msg, type: 'error' });
        } finally {
            setSubmitting(false);
        }
    };

    const handleExportExcel = () => {
        if (factures.length === 0) {
            setToast({ message: 'Aucune facture à exporter', type: 'error' });
            return;
        }
        const rows = factures.map((f) => ({
            'Référence': f.reference,
            'Client': clientLabel(clientsById[f.clientId]) || `Client #${f.clientId}`,
            'Montant HT (DH)': f.montantHt,
            'Taux TVA (%)': f.tauxTva,
            'Montant TTC (DH)': f.montantTtc,
            'Statut': f.statut,
            'Date création': f.dateCreation || '',
            'Date émission': f.dateEmission || '',
            'Date paiement': f.datePaiement || '',
        }));
        const worksheet = XLSX.utils.json_to_sheet(rows);
        worksheet['!cols'] = [
            { wch: 18 }, { wch: 24 }, { wch: 16 }, { wch: 14 },
            { wch: 16 }, { wch: 14 }, { wch: 22 }, { wch: 22 }, { wch: 22 },
        ];
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Factures');
        const today = new Date().toISOString().slice(0, 10);
        XLSX.writeFile(workbook, `factures-${today}.xlsx`);
        setToast({ message: 'Export Excel généré', type: 'success' });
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

            <div style={{
                marginBottom: '2rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '1rem',
            }}>
                <div>
                    <h1 style={{ color: 'var(--primary)' }}>Gestion des Factures</h1>
                    <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                        Émettez, encaissez ou annulez les factures.
                    </p>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <button
                        className="btn btn-outline"
                        onClick={handleExportExcel}
                        disabled={factures.length === 0}
                    >
                        Exporter Excel
                    </button>
                    <button
                        className="btn btn-primary"
                        onClick={() => setShowForm((v) => !v)}
                    >
                        {showForm ? 'Fermer' : '+ Nouvelle facture'}
                    </button>
                </div>
            </div>

            {showForm && (
                <form
                    onSubmit={handleCreate}
                    style={{
                        backgroundColor: 'var(--bg-card)',
                        border: '1px solid var(--border)',
                        borderRadius: '12px',
                        padding: '1.75rem',
                        marginBottom: '2rem',
                        boxShadow: 'var(--shadow-sm)',
                    }}
                >
                    <h3 style={{ marginBottom: '1.25rem', color: 'var(--primary)' }}>
                        Nouvelle facture
                    </h3>
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                        gap: '1.25rem',
                    }}>
                        <div>
                            <label htmlFor="reference" style={{ display: 'block', marginBottom: '0.35rem', fontWeight: 500 }}>
                                Référence
                            </label>
                            <input
                                id="reference"
                                name="reference"
                                type="text"
                                className="input"
                                style={{ width: '100%' }}
                                value={form.reference}
                                onChange={handleFormChange}
                                placeholder="FAC-2026-001"
                                required
                            />
                        </div>
                        <div>
                            <label htmlFor="clientId" style={{ display: 'block', marginBottom: '0.35rem', fontWeight: 500 }}>
                                Client
                            </label>
                            <select
                                id="clientId"
                                name="clientId"
                                className="input"
                                style={{ width: '100%' }}
                                value={form.clientId}
                                onChange={handleFormChange}
                                required
                            >
                                <option value="">— Sélectionner un client —</option>
                                {clients.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {clientLabel(c)}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label htmlFor="montantHt" style={{ display: 'block', marginBottom: '0.35rem', fontWeight: 500 }}>
                                Montant HT (DH)
                            </label>
                            <input
                                id="montantHt"
                                name="montantHt"
                                type="number"
                                min="0"
                                step="0.01"
                                className="input"
                                style={{ width: '100%' }}
                                value={form.montantHt}
                                onChange={handleFormChange}
                                placeholder="1000"
                                required
                            />
                        </div>
                        <div>
                            <label htmlFor="tauxTva" style={{ display: 'block', marginBottom: '0.35rem', fontWeight: 500 }}>
                                Taux TVA (%)
                            </label>
                            <input
                                id="tauxTva"
                                name="tauxTva"
                                type="number"
                                min="0"
                                step="0.01"
                                className="input"
                                style={{ width: '100%' }}
                                value={form.tauxTva}
                                onChange={handleFormChange}
                                required
                            />
                        </div>
                    </div>
                    <div style={{ marginTop: '1.5rem', display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                        <button
                            type="button"
                            className="btn btn-outline"
                            onClick={() => { setShowForm(false); setForm(FORM_INITIAL); }}
                            disabled={submitting}
                        >
                            Annuler
                        </button>
                        <button type="submit" className="btn btn-primary" disabled={submitting}>
                            {submitting ? 'Création...' : 'Créer la facture'}
                        </button>
                    </div>
                </form>
            )}

            <div className="table-container">
                <table className="table">
                    <thead>
                    <tr>
                        <th>Référence</th>
                        <th>Client</th>
                        <th>Montant HT</th>
                        <th>Montant TTC</th>
                        <th>Statut</th>
                        <th>Actions</th>
                    </tr>
                    </thead>
                    <tbody>
                    {loading ? (
                        <tr><td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}>Chargement des factures...</td></tr>
                    ) : factures.length === 0 ? (
                        <tr><td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}>Aucune facture trouvée.</td></tr>
                    ) : (
                        factures.map((f) => (
                            <tr key={f.id}>
                                <td style={{ fontWeight: 600, color: 'var(--primary)' }}>{f.reference}</td>
                                <td>{clientLabel(clientsById[f.clientId]) || `Client #${f.clientId}`}</td>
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