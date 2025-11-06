import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Filter, RefreshCw, Eye, Trash2 } from 'lucide-react';
import api from '../../services/api';
import Modal from '../Common/Modal';
import OwnerPaymentForm from './OwnerPaymentForm';
import Button from '../Common/Button';
import Input from '../Common/Input';
import Select from '../Common/Select';
import StatusBadge from '../Common/StatusBadge';
import { formatCurrency } from '../../utils/helpers';
import { useNotification } from '../../context/NotificationContext';
import styles from './OwnerPaymentList.module.css';

const OwnerPaymentList = () => {
    const [payments, setPayments] = useState([]);
    const [filteredPayments, setFilteredPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [showFilters, setShowFilters] = useState(false);
    const [deleteConfirm, setDeleteConfirm] = useState(null);
    const { success, error: errorNotif } = useNotification();

    useEffect(() => {
        fetchPayments();
    }, []);

    useEffect(() => {
        filterPayments();
    }, [searchTerm, statusFilter, payments]);

    const fetchPayments = async () => {
        try {
            setLoading(true);
            const response = await api.get('/payments');
            const ownerPayments = response.data.filter((p) => p.paymentType === 'Frais mensuels');
            setPayments(ownerPayments);
        } catch (error) {
            console.error('Erreur:', error);
            errorNotif('Erreur lors du chargement des paiements');
        } finally {
            setLoading(false);
        }
    };

    const filterPayments = () => {
        let filtered = payments.filter((payment) =>
            payment.apartmentId?.apartmentNumber?.includes(searchTerm) ||
            payment.apartmentId?.buildingId?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            payment.apartmentId?.ownerId?.name?.toLowerCase().includes(searchTerm.toLowerCase())
        );

        if (statusFilter !== 'all') {
            filtered = filtered.filter((p) => p.status === statusFilter);
        }

        setFilteredPayments(filtered);
    };

    const handleDelete = async (id) => {
        try {
            await api.delete(`/payments/${id}`);
            setDeleteConfirm(null);
            success('Paiement supprimé avec succès');
            fetchPayments();
        } catch (error) {
            console.error('Erreur:', error);
            errorNotif(error.response?.data?.message || 'Erreur lors de la suppression');
        }
    };

    const handlePaymentSuccess = () => {
        fetchPayments();
        setIsModalOpen(false);
    };

    const statusOptions = [
        { value: 'all', label: 'Tous les statuts' },
        { value: 'Payé', label: 'Payé' },
        { value: 'En attente', label: 'En attente' },
        { value: 'En retard', label: 'En retard' },
        { value: 'Partiel', label: 'Partiel' }
    ];

    const totalDue = filteredPayments.reduce((sum, p) => sum + p.totalDue, 0);
    const totalPaid = filteredPayments.reduce((sum, p) => sum + p.amountPaid, 0);

    return (
        <motion.div
            className={styles.container}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
        >
            <div className={styles.header}>
                <div>
                    <h1>Paiements des Propriétaires</h1>
                    <p>Gérez les dépôts de solde des propriétaires</p>
                </div>
                <Button icon={<Plus size={20} />} onClick={() => setIsModalOpen(true)}>
                    Ajouter un Dépôt
                </Button>
            </div>

            <div className={styles.filterSection}>
                <div className={styles.searchBar}>
                    <Input
                        placeholder="Rechercher par propriétaire, immeuble ou appartement..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        icon={<Search size={20} />}
                    />
                </div>

                <Button
                    variant="outline"
                    icon={<Filter size={20} />}
                    onClick={() => setShowFilters(!showFilters)}
                >
                    Filtres
                </Button>

                <Button
                    variant="outline"
                    icon={<RefreshCw size={20} />}
                    onClick={fetchPayments}
                >
                    Actualiser
                </Button>
            </div>

            {showFilters && (
                <motion.div
                    className={styles.filtersPanel}
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                >
                    <div className={styles.filterGroup}>
                        <Select
                            label="Statut"
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            options={statusOptions}
                        />
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                                setStatusFilter('all');
                                setSearchTerm('');
                            }}
                        >
                            Réinitialiser
                        </Button>
                    </div>
                </motion.div>
            )}

            <div className={styles.statsSection}>
                <div className={styles.stat}>
                    <span>Total paiements:</span>
                    <strong>{filteredPayments.length}</strong>
                </div>
                <div className={styles.stat}>
                    <span>Total payé:</span>
                    <strong className={styles.success}>{formatCurrency(totalPaid)}</strong>
                </div>
                <div className={styles.stat}>
                    <span>Total dû:</span>
                    <strong>{formatCurrency(totalDue)}</strong>
                </div>
            </div>

            <div className={styles.tableWrapper}>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>Propriétaire</th>
                            <th>Immeuble - Apt</th>
                            <th>Dû</th>
                            <th>Payé</th>
                            <th>Solde</th>
                            <th>Statut</th>
                            <th>Mois</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredPayments.map((payment) => (
                            <motion.tr key={payment._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                                <td>{payment.apartmentId?.ownerId?.name || '-'}</td>
                                <td>{payment.apartmentId?.buildingId?.name} - {payment.apartmentId?.apartmentNumber}</td>
                                <td>{formatCurrency(payment.totalDue)}</td>
                                <td className={styles.paid}>{formatCurrency(payment.amountPaid)}</td>
                                <td className={payment.balance >= 0 ? styles.positive : styles.negative}>
                                    {formatCurrency(payment.balance)}
                                </td>
                                <td>
                                    <StatusBadge status={payment.status} />
                                </td>
                                <td>{payment.month}</td>
                                <td className={styles.actions}>
                                    <button
                                        className={`${styles.actionBtn} ${styles.delete}`}
                                        onClick={() => setDeleteConfirm(payment._id)}
                                        title="Supprimer"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </td>
                            </motion.tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Ajouter un Dépôt de Solde"
                size="lg"
            >
                <OwnerPaymentForm
                    onClose={() => setIsModalOpen(false)}
                    onSuccess={handlePaymentSuccess}
                />
            </Modal>

            <Modal
                isOpen={deleteConfirm !== null}
                onClose={() => setDeleteConfirm(null)}
                title="Confirmer la suppression"
                size="sm"
                actions={
                    <div className={styles.modalActions}>
                        <Button variant="outline" onClick={() => setDeleteConfirm(null)}>
                            Annuler
                        </Button>
                        <Button
                            variant="danger"
                            onClick={() => handleDelete(deleteConfirm)}
                            loading={loading}
                        >
                            Supprimer
                        </Button>
                    </div>
                }
            >
                <p>Êtes-vous sûr de vouloir supprimer ce paiement?</p>
            </Modal>
        </motion.div>
    );
};

export default OwnerPaymentList;
