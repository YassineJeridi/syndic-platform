import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Trash2, Edit2, RefreshCw, Filter, Eye } from 'lucide-react';
import api from '../../services/api';
import Table from '../Common/Table';
import Modal from '../Common/Modal';
import GuardianForm from './GuardianForm';
import Button from '../Common/Button';
import Input from '../Common/Input';
import { useNotification } from '../../context/NotificationContext';
import styles from './GuardianList.module.css';

const GuardianList = () => {
    const [guardians, setGuardians] = useState([]);
    const [filteredGuardians, setFilteredGuardians] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingGuardian, setEditingGuardian] = useState(null);
    const [viewingGuardian, setViewingGuardian] = useState(null);
    const [deleteConfirm, setDeleteConfirm] = useState(null);
    const [deleteInput, setDeleteInput] = useState('');
    const [error, setError] = useState(null);
    const { success, error: errorNotif } = useNotification();

    useEffect(() => {
        fetchGuardians();
    }, []);

    useEffect(() => {
        filterGuardians();
    }, [searchTerm, guardians]);

    const fetchGuardians = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await api.get('/guardians');
            setGuardians(response.data);
        } catch (error) {
            console.error('Erreur:', error);
            setError('Erreur lors du chargement des gardiens');
            errorNotif('Erreur lors du chargement des gardiens');
        } finally {
            setLoading(false);
        }
    };

    const filterGuardians = () => {
        const filtered = guardians.filter((g) =>
            g.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            g.phone.includes(searchTerm) ||
            g.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            g.buildingId?.name?.toLowerCase().includes(searchTerm.toLowerCase())
        );
        setFilteredGuardians(filtered);
    };

    const handleAdd = () => {
        setEditingGuardian(null);
        setIsModalOpen(true);
    };

    const handleEdit = (g) => {
        setEditingGuardian(g);
        setIsModalOpen(true);
    };

    const handleDelete = async () => {
        const guardian = guardians.find((g) => g._id === deleteConfirm);

        if (deleteInput !== guardian.name) {
            errorNotif('Le nom du gardien ne correspond pas');
            return;
        }

        try {
            await api.delete(`/guardians/${deleteConfirm}`);

            // Show notification about building without guard
            let notificationMessage = 'Gardien supprimé avec succès';
            if (guardian.buildingId?.name) {
                notificationMessage = `${guardian.buildingId.name} n'a plus de gardien assigné`;
            }

            setDeleteConfirm(null);
            setDeleteInput('');
            success(notificationMessage);
            fetchGuardians();
        } catch (error) {
            console.error('Erreur:', error);
            errorNotif('Erreur lors de la suppression');
        }
    };

    const handleSave = async () => {
        success('Gardien enregistré avec succès');
        fetchGuardians();
        setIsModalOpen(false);
    };

    const columns = [
        { key: 'name', label: 'Nom' },
        { key: 'phone', label: 'Téléphone' },
        { key: 'email', label: 'Email' },
        {
            key: 'buildingId',
            label: 'Immeuble assigné',
            render: (val) => val?.name || '-'
        }
    ];

    return (
        <motion.div
            className={styles.container}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
        >
            {error && (
                <motion.div
                    className={styles.errorAlert}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                >
                    <span>{error}</span>
                    <button onClick={() => setError(null)}>✕</button>
                </motion.div>
            )}

            <motion.div
                className={styles.header}
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
            >
                <div className={styles.headerContent}>
                    <h1>Gardiens</h1>
                    <p>Gérez vos gardiens et leurs immeubles assignés</p>
                </div>
                <div className={styles.headerActions}>
                    <Button
                        icon={<RefreshCw size={20} />}
                        variant="outline"
                        onClick={fetchGuardians}
                        title="Actualiser"
                    >
                        Actualiser
                    </Button>
                    <Button icon={<Plus size={20} />} onClick={handleAdd}>
                        Ajouter un gardien
                    </Button>
                </div>
            </motion.div>

            <motion.div
                className={styles.searchSection}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.1 }}
            >
                <Input
                    placeholder="Rechercher par nom, téléphone, email ou immeuble..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    icon={<Search size={20} />}
                />
            </motion.div>

            <motion.div
                className={styles.statsSection}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3, delay: 0.2 }}
            >
                <div className={styles.stat}>
                    <span>Total gardiens:</span>
                    <strong>{filteredGuardians.length}</strong>
                </div>
                <div className={styles.stat}>
                    <span>Gardiens assignés:</span>
                    <strong className={styles.success}>
                        {filteredGuardians.filter((g) => g.buildingId).length}
                    </strong>
                </div>
                <div className={styles.stat}>
                    <span>Gardiens non assignés:</span>
                    <strong className={styles.warning}>
                        {filteredGuardians.filter((g) => !g.buildingId).length}
                    </strong>
                </div>
            </motion.div>

            <motion.div
                className={styles.tableSection}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.3 }}
            >
                <div className={styles.tableWrapper}>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                {columns.map((col) => (
                                    <th key={col.key}>{col.label}</th>
                                ))}
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan={columns.length + 1} className={styles.loading}>
                                        Chargement...
                                    </td>
                                </tr>
                            ) : filteredGuardians.length === 0 ? (
                                <tr>
                                    <td colSpan={columns.length + 1} className={styles.empty}>
                                        Aucun gardien trouvé
                                    </td>
                                </tr>
                            ) : (
                                filteredGuardians.map((guardian) => (
                                    <motion.tr
                                        key={guardian._id}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                    >
                                        {columns.map((col) => (
                                            <td key={`${guardian._id}-${col.key}`}>
                                                {col.render ? col.render(guardian[col.key]) : guardian[col.key]}
                                            </td>
                                        ))}
                                        <td className={styles.actions}>
                                            <button
                                                className={`${styles.actionBtn} ${styles.view}`}
                                                onClick={() => setViewingGuardian(guardian)}
                                                title="Voir les détails"
                                            >
                                                <Eye size={18} />
                                            </button>
                                            <button
                                                className={`${styles.actionBtn} ${styles.edit}`}
                                                onClick={() => handleEdit(guardian)}
                                                title="Modifier"
                                            >
                                                <Edit2 size={18} />
                                            </button>
                                            <button
                                                className={`${styles.actionBtn} ${styles.delete}`}
                                                onClick={() => setDeleteConfirm(guardian._id)}
                                                title="Supprimer"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </td>
                                    </motion.tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </motion.div>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingGuardian ? 'Modifier le gardien' : 'Ajouter un gardien'}
                size="md"
            >
                <GuardianForm
                    guardian={editingGuardian}
                    onSave={handleSave}
                    onCancel={() => setIsModalOpen(false)}
                />
            </Modal>

            <Modal
                isOpen={viewingGuardian !== null}
                onClose={() => setViewingGuardian(null)}
                title="Détails du gardien"
                size="sm"
            >
                {viewingGuardian && (
                    <div className={styles.detailsView}>
                        <div className={styles.detailsItem}>
                            <span>Nom:</span>
                            <strong>{viewingGuardian.name}</strong>
                        </div>
                        <div className={styles.detailsItem}>
                            <span>Téléphone:</span>
                            <strong>{viewingGuardian.phone}</strong>
                        </div>
                        <div className={styles.detailsItem}>
                            <span>Email:</span>
                            <strong>{viewingGuardian.email || '-'}</strong>
                        </div>
                        <div className={`${styles.detailsItem} ${styles.highlighted}`}>
                            <span>Immeuble assigné:</span>
                            <strong>{viewingGuardian.buildingId?.name || '-'}</strong>
                        </div>
                        {viewingGuardian.buildingId && (
                            <>
                                <div className={styles.detailsItem}>
                                    <span>Adresse immeuble:</span>
                                    <strong>{viewingGuardian.buildingId.address}</strong>
                                </div>
                                <div className={styles.detailsItem}>
                                    <span>Ville:</span>
                                    <strong>{viewingGuardian.buildingId.city}</strong>
                                </div>
                            </>
                        )}
                    </div>
                )}
            </Modal>

            <Modal
                isOpen={deleteConfirm !== null}
                onClose={() => {
                    setDeleteConfirm(null);
                    setDeleteInput('');
                }}
                title="Confirmer la suppression"
                size="sm"
            >
                <div className={styles.deleteConfirmContent}>
                    {(() => {
                        const guardian = guardians.find((g) => g._id === deleteConfirm);
                        return (
                            <>
                                <p className={styles.deleteWarning}>
                                    ⚠️ Cette action est irréversible. Pour confirmer la suppression, veuillez taper le nom du gardien :
                                </p>
                                {guardian?.buildingId && (
                                    <p className={styles.buildingWarning}>
                                        ⚠️ <strong>{guardian.buildingId.name}</strong> n'aura plus de gardien assigné
                                    </p>
                                )}
                                <p className={styles.guardianNameToDelete}>
                                    <strong>{guardian?.name}</strong>
                                </p>
                                <Input
                                    placeholder="Nom du gardien"
                                    value={deleteInput}
                                    onChange={(e) => setDeleteInput(e.target.value)}
                                />
                                <div className={styles.modalActions}>
                                    <Button
                                        variant="outline"
                                        onClick={() => {
                                            setDeleteConfirm(null);
                                            setDeleteInput('');
                                        }}
                                    >
                                        Annuler
                                    </Button>
                                    <Button
                                        variant="danger"
                                        onClick={handleDelete}
                                        disabled={deleteInput !== guardians.find((g) => g._id === deleteConfirm)?.name}
                                    >
                                        Supprimer
                                    </Button>
                                </div>
                            </>
                        );
                    })()}
                </div>
            </Modal>
        </motion.div>
    );
};

export default GuardianList;
