import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Filter, RefreshCw } from 'lucide-react';
import api from '../../services/api';
import Table from '../Common/Table';
import Modal from '../Common/Modal';
import PaymentForm from './PaymentForm';
import Button from '../Common/Button';
import Input from '../Common/Input';
import Select from '../Common/Select';
import StatusBadge from '../Common/StatusBadge';
import { formatCurrency } from '../../utils/helpers';
import { useNotification } from '../../context/NotificationContext';
import styles from './ChargePaymentList.module.css';

const ChargePaymentList = () => {
    const [payments, setPayments] = useState([]);
    const [filteredPayments, setFilteredPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [typeFilter, setTypeFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingPayment, setEditingPayment] = useState(null);
    const [showFilters, setShowFilters] = useState(false);
    const [deleteConfirm, setDeleteConfirm] = useState(null);
    const { success, error: errorNotif } = useNotification();

    useEffect(() => {
        fetchPayments();
    }, []);

    useEffect(() => {
        filterPayments();
    }, [searchTerm, typeFilter, statusFilter, payments]);

    const fetchPayments = async () => {
        try {
            setLoading(true);
            const response = await api.get('/payments');
            const chargePayments = response.data.filter((p) =>
                p.paymentType === 'Charges fixes' || p.paymentType === 'Charges variables'
            );
            setPayments(chargePayments);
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
            payment.apartmentId?.buildingId?.name?.toLowerCase().includes(searchTerm.toLowerCase())
        );

        if (typeFilter !== 'all') {
            filtered = filtered.filter((p) => p.paymentType === typeFilter);
        }

        if (statusFilter !== 'all') {
            filtered = filtered.filter((p) => p.status === statusFilter);
        }

        setFilteredPayments(filtered);
    };

    const handleAdd = () => {
        setEditingPayment(null);
        setIsModalOpen(true);
    };

    const handleEdit = (payment) => {
        setEditingPayment(payment);
        setIsModalOpen(true);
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

    const handleSave = () => {
        success('Paiement enregistré avec succès');
        fetchPayments();
        setIsModalOpen(false);
    };

    const typeOptions = [
        { value: 'all', label: 'Tous les types' },
        { value: 'Charges fixes', label: 'Charges fixes' },
        { value: 'Charges variables', label: 'Charges variables' }
    ];

    const statusOptions = [
        { value: 'all', label: 'Tous les statuts' },
        { value: 'Payé', label: 'Payé' },
        { value: 'En attente', label: 'En attente' },
        { value: 'En retard', label: 'En retard' },
        { value: 'Partiel', label: 'Partiel' }
    ];

    const columns = [
        { key: 'apartmentId', label: 'Immeuble - Appt', render: (val) => `${val?.buildingId?.name} - ${val?.apartmentNumber}` || '-' },
        { key: 'paymentType', label: 'Type de charge' },
        { key: 'totalDue', label: 'Dû', render: (val) => formatCurrency(val) },
        { key: 'amountPaid', label: 'Payé', render: (val) => formatCurrency(val) },
        { key: 'balance', label: 'Solde', render: (val) => formatCurrency(val) },
        {
            key: 'status',
            label: 'Statut',
            render: (val) => <StatusBadge status={val} />
        },
        { key: 'month', label: 'Mois' }
    ];

    const fixedChargePayments = filteredPayments.filter((p) => p.paymentType === 'Charges fixes');
    const variableChargePayments = filteredPayments.filter((p) => p.paymentType === 'Charges variables');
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
                    <h1>Paiements des charges</h1>
                    <p>Gérez les paiements des charges fixes et variables</p>
                </div>
                <Button icon={<Plus size={20} />} onClick={handleAdd}>
                    Enregistrer un paiement
                </Button>
            </div>

            <div className={styles.filterSection}>
                <div className={styles.searchBar}>
                    <Input
                        placeholder="Rechercher..."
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
                            label="Type de charge"
                            value={typeFilter}
                            onChange={(e) => setTypeFilter(e.target.value)}
                            options={typeOptions}
                        />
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
                                setTypeFilter('all');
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
                    <span>Charges fixes:</span>
                    <strong className={styles.info}>{fixedChargePayments.length}</strong>
                </div>
                <div className={styles.stat}>
                    <span>Charges variables:</span>
                    <strong className={styles.warning}>{variableChargePayments.length}</strong>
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

            <Table
                columns={columns}
                data={filteredPayments}
                loading={loading}
                onEdit={handleEdit}
                onDelete={(id) => setDeleteConfirm(id)}
            />

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingPayment ? 'Modifier le paiement' : 'Enregistrer un paiement'}
                size="md"
            >
                <PaymentForm
                    payment={editingPayment}
                    onSave={handleSave}
                    onCancel={() => setIsModalOpen(false)}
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

export default ChargePaymentList;
