import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Eye, Filter, RefreshCw, Trash2, Edit2, CreditCard } from 'lucide-react';
import api from '../../services/api';
import Table from '../Common/Table';
import Modal from '../Common/Modal';
import OwnerForm from './OwnerForm';
import OwnerPaymentHistory from './OwnerPaymentHistory';
import AddPaymentModal from './AddPaymentModal';
import Button from '../Common/Button';
import Input from '../Common/Input';
import Select from '../Common/Select';
import StatusBadge from '../Common/StatusBadge';
import { formatCurrency } from '../../utils/helpers';
import { useNotification } from '../../context/NotificationContext';
import styles from './OwnerList.module.css';

const OwnerList = () => {
    const [owners, setOwners] = useState([]);
    const [filteredOwners, setFilteredOwners] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingOwner, setEditingOwner] = useState(null);
    const [viewingOwner, setViewingOwner] = useState(null);
    const [paymentOwner, setPaymentOwner] = useState(null);
    const [paymentApartment, setPaymentApartment] = useState(null);
    const [showFilters, setShowFilters] = useState(false);
    const [deleteConfirm, setDeleteConfirm] = useState(null);
    const [ownerPayments, setOwnerPayments] = useState({});
    const [ownerApartments, setOwnerApartments] = useState({});
    const { success, error: errorNotif } = useNotification();

    useEffect(() => {
        fetchOwners();
        fetchApartments();
    }, []);

    useEffect(() => {
        filterOwners();
    }, [searchTerm, owners]);

    const fetchOwners = async () => {
        try {
            setLoading(true);
            const response = await api.get('/owners');
            setOwners(response.data);

            // Fetch payments for each owner
            const paymentsMap = {};
            for (const owner of response.data) {
                try {
                    const paymentRes = await api.get(`/payments?ownerId=${owner._id}`);
                    const currentMonthPayment = paymentRes.data.find(p =>
                        p.month === new Date().toLocaleDateString('fr-FR', { month: 'long' }).charAt(0).toUpperCase() +
                        new Date().toLocaleDateString('fr-FR', { month: 'long' }).slice(1)
                    );
                    paymentsMap[owner._id] = currentMonthPayment || null;
                } catch (error) {
                    paymentsMap[owner._id] = null;
                }
            }
            setOwnerPayments(paymentsMap);
        } catch (error) {
            console.error('Erreur:', error);
            errorNotif('Erreur lors du chargement des propriétaires');
        } finally {
            setLoading(false);
        }
    };

    const fetchApartments = async () => {
        try {
            const response = await api.get('/apartments');
            const apartmentsMap = {};
            response.data.forEach((apt) => {
                if (apt.ownerId) {
                    if (!apartmentsMap[apt.ownerId._id]) {
                        apartmentsMap[apt.ownerId._id] = [];
                    }
                    apartmentsMap[apt.ownerId._id].push(apt);
                }
            });
            setOwnerApartments(apartmentsMap);
        } catch (error) {
            console.error('Erreur:', error);
        }
    };

    const filterOwners = () => {
        const filtered = owners.filter((owner) =>
            owner.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            owner.phone.includes(searchTerm) ||
            owner.email.toLowerCase().includes(searchTerm.toLowerCase())
        );
        setFilteredOwners(filtered);
    };

    const handleAdd = () => {
        setEditingOwner(null);
        setIsModalOpen(true);
    };

    const handleEdit = (owner) => {
        setEditingOwner(owner);
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        try {
            await api.delete(`/owners/${id}`);
            setDeleteConfirm(null);
            success('Propriétaire supprimé avec succès');
            fetchOwners();
        } catch (error) {
            console.error('Erreur:', error);
            errorNotif(error.response?.data?.message || 'Erreur lors de la suppression');
        }
    };

    const handleSave = () => {
        success('Propriétaire enregistré avec succès');
        fetchOwners();
        setIsModalOpen(false);
    };

    const handleAddPayment = (owner) => {
        const apartments = ownerApartments[owner._id];
        if (!apartments || apartments.length === 0) {
            errorNotif('Aucun appartement assigné à ce propriétaire');
            return;
        }
        setPaymentOwner(owner);
        setPaymentApartment(apartments[0]);
    };

    const handlePaymentSuccess = () => {
        fetchOwners();
        fetchApartments();
        setPaymentOwner(null);
        setPaymentApartment(null);
    };

    const columns = [
        { key: 'name', label: 'Nom' },
        { key: 'phone', label: 'Téléphone' },
        { key: 'email', label: 'Email' },
        {
            key: 'balance',
            label: 'Solde',
            render: (val) => {
                const isPositive = val >= 0;
                return (
                    <span
                        style={{
                            color: isPositive ? 'var(--success)' : 'var(--danger)',
                            fontWeight: '600',
                            fontSize: '15px'
                        }}
                    >
                        {formatCurrency(val)}
                    </span>
                );
            }
        },
        {
            key: 'paymentStatus',
            label: 'Statut paiement mois',
            render: (val, row) => {
                const payment = ownerPayments[row._id];
                return payment ? (
                    <StatusBadge status={payment.status} />
                ) : (
                    <span style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>-</span>
                );
            }
        }
    ];

    return (
        <motion.div
            className={styles.container}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
        >
            <div className={styles.header}>
                <div>
                    <h1>Propriétaires</h1>
                    <p>Gérez vos propriétaires, soldes et paiements</p>
                </div>
                <Button icon={<Plus size={20} />} onClick={handleAdd}>
                    Ajouter un propriétaire
                </Button>
            </div>

            <div className={styles.filterSection}>
                <div className={styles.searchBar}>
                    <Input
                        placeholder="Rechercher un propriétaire..."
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
                    onClick={fetchOwners}
                >
                    Actualiser
                </Button>
            </div>

            <div className={styles.statsSection}>
                <div className={styles.stat}>
                    <span>Total propriétaires:</span>
                    <strong>{filteredOwners.length}</strong>
                </div>
                <div className={styles.stat}>
                    <span>Solde total:</span>
                    <strong
                        className={
                            filteredOwners.reduce((sum, o) => sum + o.balance, 0) >= 0
                                ? styles.success
                                : styles.danger
                        }
                    >
                        {formatCurrency(filteredOwners.reduce((sum, o) => sum + o.balance, 0))}
                    </strong>
                </div>
                <div className={styles.stat}>
                    <span>En crédit:</span>
                    <strong className={styles.success}>
                        {filteredOwners.filter((o) => o.balance > 0).length}
                    </strong>
                </div>
                <div className={styles.stat}>
                    <span>En retard:</span>
                    <strong className={styles.danger}>
                        {filteredOwners.filter((o) => o.balance < 0).length}
                    </strong>
                </div>
            </div>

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
                        {filteredOwners.map((owner) => (
                            <motion.tr key={owner._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                                {columns.map((col) => (
                                    <td key={`${owner._id}-${col.key}`}>
                                        {col.render ? col.render(owner[col.key], owner) : owner[col.key]}
                                    </td>
                                ))}
                                <td className={styles.actions}>
                                    <button
                                        className={`${styles.actionBtn} ${styles.payment}`}
                                        onClick={() => handleAddPayment(owner)}
                                        title="Ajouter un paiement"
                                    >
                                        <CreditCard size={18} />
                                    </button>
                                    <button
                                        className={`${styles.actionBtn} ${styles.view}`}
                                        onClick={() => setViewingOwner(owner)}
                                        title="Voir l'historique"
                                    >
                                        <Eye size={18} />
                                    </button>
                                    <button
                                        className={`${styles.actionBtn} ${styles.edit}`}
                                        onClick={() => handleEdit(owner)}
                                        title="Modifier"
                                    >
                                        <Edit2 size={18} />
                                    </button>
                                    <button
                                        className={`${styles.actionBtn} ${styles.delete}`}
                                        onClick={() => setDeleteConfirm(owner._id)}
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
                title={editingOwner ? 'Modifier le propriétaire' : 'Ajouter un propriétaire'}
                size="md"
            >
                <OwnerForm
                    owner={editingOwner}
                    onSave={handleSave}
                    onCancel={() => setIsModalOpen(false)}
                />
            </Modal>

            <Modal
                isOpen={viewingOwner !== null}
                onClose={() => setViewingOwner(null)}
                title={`Historique des paiements - ${viewingOwner?.name}`}
                size="lg"
            >
                {viewingOwner && <OwnerPaymentHistory ownerId={viewingOwner._id} />}
            </Modal>

            <Modal
                isOpen={paymentOwner !== null}
                onClose={() => {
                    setPaymentOwner(null);
                    setPaymentApartment(null);
                }}
                title={`Ajouter un paiement - ${paymentOwner?.name}`}
                size="md"
            >
                {paymentOwner && paymentApartment && (
                    <AddPaymentModal
                        owner={paymentOwner}
                        apartment={paymentApartment}
                        onClose={() => {
                            setPaymentOwner(null);
                            setPaymentApartment(null);
                        }}
                        onSuccess={handlePaymentSuccess}
                    />
                )}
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
                <p>Êtes-vous sûr de vouloir supprimer ce propriétaire?</p>
            </Modal>
        </motion.div>
    );
};

export default OwnerList;
