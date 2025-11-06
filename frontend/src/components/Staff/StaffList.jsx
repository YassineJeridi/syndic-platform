import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Trash2, Edit2, RefreshCw } from 'lucide-react';
import api from '../../services/api';
import Table from '../Common/Table';
import Modal from '../Common/Modal';
import StaffForm from './StaffForm';
import Button from '../Common/Button';
import Input from '../Common/Input';
import styles from './StaffList.module.css';

const StaffList = () => {
    const [staff, setStaff] = useState([]);
    const [filteredStaff, setFilteredStaff] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingStaff, setEditingStaff] = useState(null);
    const [deleteConfirm, setDeleteConfirm] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchStaff();
    }, []);

    useEffect(() => {
        filterStaff();
    }, [searchTerm, staff]);

    const fetchStaff = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await api.get('/staff');
            setStaff(response.data);
        } catch (error) {
            console.error('Erreur:', error);
            setError('Erreur lors du chargement du personnel');
        } finally {
            setLoading(false);
        }
    };

    const filterStaff = () => {
        const filtered = staff.filter((s) =>
            s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            s.phone.includes(searchTerm) ||
            s.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            s.role.toLowerCase().includes(searchTerm.toLowerCase())
        );
        setFilteredStaff(filtered);
    };

    const handleAdd = () => {
        setEditingStaff(null);
        setIsModalOpen(true);
    };

    const handleEdit = (s) => {
        setEditingStaff(s);
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        try {
            await api.delete(`/staff/${id}`);
            setDeleteConfirm(null);
            fetchStaff();
        } catch (error) {
            console.error('Erreur:', error);
            setError('Erreur lors de la suppression');
        }
    };

    const handleSave = async () => {
        fetchStaff();
        setIsModalOpen(false);
    };

    const columns = [
        { key: 'name', label: 'Nom' },
        { key: 'phone', label: 'Téléphone' },
        { key: 'email', label: 'Email' },
        { key: 'role', label: 'Rôle' }
    ];

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    return (
        <motion.div
            className={styles.container}
            variants={containerVariants}
            initial="hidden"
            animate="visible"
        >
            {/* Error Alert */}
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

            {/* Header Section */}
            <motion.div
                className={styles.header}
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
            >
                <div className={styles.headerContent}>
                    <h1>Personnel</h1>
                    <p>Gérez votre personnel et vos contacts</p>
                </div>
                <div className={styles.headerActions}>
                    <Button
                        icon={<RefreshCw size={20} />}
                        variant="outline"
                        onClick={fetchStaff}
                        title="Actualiser"
                    >
                        Actualiser
                    </Button>
                    <Button icon={<Plus size={20} />} onClick={handleAdd}>
                        Ajouter un personnel
                    </Button>
                </div>
            </motion.div>

            {/* Search Section */}
            <motion.div
                className={styles.searchSection}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.1 }}
            >
                <Input
                    placeholder="Rechercher par nom, téléphone, email ou rôle..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    icon={<Search size={20} />}
                />
            </motion.div>

            {/* Stats Section */}
            <motion.div
                className={styles.statsSection}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3, delay: 0.2 }}
            >
                <div className={styles.stat}>
                    <span>Total:</span>
                    <strong>{staff.length}</strong>
                </div>
                <div className={styles.stat}>
                    <span>Résultats:</span>
                    <strong>{filteredStaff.length}</strong>
                </div>
            </motion.div>

            {/* Table Section */}
            <motion.div
                className={styles.tableSection}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.3 }}
            >
                <Table
                    columns={columns}
                    data={filteredStaff}
                    loading={loading}
                    onEdit={handleEdit}
                    onDelete={(id) => setDeleteConfirm(id)}
                />
            </motion.div>

            {/* Add/Edit Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingStaff ? 'Modifier le personnel' : 'Ajouter un personnel'}
                size="md"
                actions={null}
            >
                <StaffForm
                    staff={editingStaff}
                    onSave={handleSave}
                    onCancel={() => setIsModalOpen(false)}
                />
            </Modal>

            {/* Delete Confirmation Modal */}
            <Modal
                isOpen={deleteConfirm !== null}
                onClose={() => setDeleteConfirm(null)}
                title="Confirmer la suppression"
                size="sm"
                actions={
                    <div className={styles.modalActions}>
                        <Button
                            variant="outline"
                            onClick={() => setDeleteConfirm(null)}
                        >
                            Annuler
                        </Button>
                        <Button
                            variant="danger"
                            onClick={() => handleDelete(deleteConfirm)}
                            loading={loading}
                        >
                            <Trash2 size={18} />
                            Supprimer
                        </Button>
                    </div>
                }
            >
                <div className={styles.confirmContent}>
                    <p>
                        Êtes-vous sûr de vouloir supprimer ce personnel? Cette action est irréversible.
                    </p>
                </div>
            </Modal>
        </motion.div>
    );
};

export default StaffList;
