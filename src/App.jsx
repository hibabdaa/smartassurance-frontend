import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import Login from './pages/Login';
import Accueil from './pages/Accueil';
import Inscription from './pages/Inscription';

import AdminDashboard from './pages/AdminDashboard';
import AdminUtilisateurs from './pages/AdminUtilisateurs';

import GestionnaireDashboard from './pages/GestionnaireDashboard';
import Demandes from './pages/Demandes';
import NouvelleDemande from './pages/NouvelleDemande';
import DemandeDetails from './pages/DemandeDetails';
import Factures from './pages/Factures';

import ClientDashboard from './pages/ClientDashboard';
import ClientNouvelleDemande from './pages/ClientNouvelleDemande';
import ClientDemandeDetails from './pages/ClientDemandeDetails';

import ProtectedRoute from './components/ProtectedRoute';

import './index.css';

function App() {
    const navigate = useNavigate();
    const userStr = localStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : null;

    const isAdmin = user && user.role === 'ADMIN';
    const isGestionnaire = user && user.role === 'GESTIONNAIRE';
    const isClient = user && user.role === 'CLIENT';

    const handleLogout = () => {
        localStorage.removeItem('user');
        void navigate('/');
        window.location.reload();
    };

    return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>

            {/* Navbar Claire */}
            <nav style={{
                backgroundColor: 'var(--bg-card)', // Fond blanc
                boxShadow: 'var(--shadow-sm)',
                borderBottom: '1px solid var(--border)',
                padding: '1rem 2rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                position: 'sticky',
                top: 0,
                zIndex: 1000
            }}>
                <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', textDecoration: 'none', color: 'var(--primary)', fontSize: '1.4rem', fontWeight: 'bold' }}>
                    <img src="/images/SmartAssurance Logo icone.png" alt="Logo SmartAssurance" style={{ height: '40px', width: 'auto' }} />
                    SmartAssurance
                </Link>

                <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
                    <Link to="/" style={{ textDecoration: 'none', color: 'var(--text-main)', fontWeight: 500 }}>Accueil</Link>

                    {!user ? (
                        <>
                            <Link to="/login" className="btn btn-outline">Se connecter</Link>
                            <Link to="/register" className="btn btn-primary">S'inscrire</Link>
                        </>
                    ) : (
                        <>
                            {isAdmin && (
                                <>
                                    <Link to="/admin/dashboard" style={{ textDecoration: 'none', color: 'var(--text-main)', fontWeight: 500 }}>Espace Admin</Link>
                                    <Link to="/admin/utilisateurs" style={{ textDecoration: 'none', color: 'var(--text-main)', fontWeight: 500 }}>Utilisateurs</Link>
                                    <Link to="/factures" style={{ textDecoration: 'none', color: 'var(--text-main)', fontWeight: 500 }}>Factures</Link>
                                </>
                            )}

                            {isGestionnaire && (
                                <>
                                    <Link to="/gestionnaire/dashboard" style={{ textDecoration: 'none', color: 'var(--text-main)', fontWeight: 500 }}>Espace Gestion</Link>
                                    <Link to="/demandes" style={{ textDecoration: 'none', color: 'var(--text-main)', fontWeight: 500 }}>Demandes</Link>
                                    <Link to="/factures" style={{ textDecoration: 'none', color: 'var(--text-main)', fontWeight: 500 }}>Factures</Link>
                                </>
                            )}

                            {isClient && (
                                <Link to="/client/dashboard" style={{ textDecoration: 'none', color: 'var(--text-main)', fontWeight: 500 }}>Mon Espace</Link>
                            )}

                            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', borderLeft: '1px solid var(--border)', paddingLeft: '2rem' }}>
                                <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                                    Bonjour, <strong style={{ color: 'var(--primary)' }}>{user.username}</strong>
                                </span>
                                <button onClick={handleLogout} className="btn btn-danger" style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }}>
                                    Déconnexion
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </nav>

            <main style={{ flex: 1 }}>
                <Routes>
                    <Route path="/" element={<Accueil />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Inscription />} />

                    {/* Routes Admin protégées */}
                    <Route path="/admin/dashboard" element={
                        <ProtectedRoute allowedRoles={['ADMIN']}>
                            <AdminDashboard />
                        </ProtectedRoute>
                    } />
                    <Route path="/admin/utilisateurs" element={
                        <ProtectedRoute allowedRoles={['ADMIN']}>
                            <AdminUtilisateurs />
                        </ProtectedRoute>
                    } />

                    {/* Routes Gestionnaire protégées */}
                    <Route path="/gestionnaire/dashboard" element={
                        <ProtectedRoute allowedRoles={['GESTIONNAIRE']}>
                            <GestionnaireDashboard />
                        </ProtectedRoute>
                    } />
                    <Route path="/demandes" element={
                        <ProtectedRoute allowedRoles={['GESTIONNAIRE', 'ADMIN']}>
                            <Demandes />
                        </ProtectedRoute>
                    } />
                    <Route path="/demandes/new" element={
                        <ProtectedRoute allowedRoles={['GESTIONNAIRE', 'ADMIN']}>
                            <NouvelleDemande />
                        </ProtectedRoute>
                    } />
                    <Route path="/demandes/:id" element={
                        <ProtectedRoute allowedRoles={['GESTIONNAIRE', 'ADMIN']}>
                            <DemandeDetails />
                        </ProtectedRoute>
                    } />

                    <Route path="/factures" element={
                        <ProtectedRoute allowedRoles={['GESTIONNAIRE', 'ADMIN']}>
                            <Factures />
                        </ProtectedRoute>
                    } />

                    {/* Routes Client protégées */}
                    <Route path="/client/dashboard" element={
                        <ProtectedRoute allowedRoles={['CLIENT']}>
                            <ClientDashboard />
                        </ProtectedRoute>
                    } />
                    <Route path="/client/demandes/new" element={
                        <ProtectedRoute allowedRoles={['CLIENT']}>
                            <ClientNouvelleDemande />
                        </ProtectedRoute>
                    } />
                    <Route path="/client/demandes/:id" element={
                        <ProtectedRoute allowedRoles={['CLIENT']}>
                            <ClientDemandeDetails />
                        </ProtectedRoute>
                    } />
                </Routes>
            </main>

            {/* Footer Clair */}
            <footer style={{
                backgroundColor: 'var(--bg-card)',
                borderTop: '1px solid var(--border)',
                color: 'var(--text-muted)',
                textAlign: 'center',
                padding: '2rem',
                marginTop: 'auto'
            }}>
                <p>&copy; 2026 SmartAssurance - Projet PFA EMSI. Tous droits réservés.</p>
            </footer>
        </div>
    );
}

export default App;