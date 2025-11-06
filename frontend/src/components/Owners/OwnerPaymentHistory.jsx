import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw, AlertCircle } from 'lucide-react';
import api from '../../services/api';
import Button from '../Common/Button';
import StatusBadge from '../Common/StatusBadge';
import { formatCurrency } from '../../utils/helpers';
import { useNotification } from '../../context/NotificationContext';
import styles from './OwnerPaymentHistory.module.css';

const OwnerPaymentHistory = ({ ownerId }) => {
    const [payments, setPayments] = useState([]);
    const [filteredPayments, setFilteredPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('all');
    const [error, setError] = useState(null);
    const { error: errorNotif } = useNotification();

    useEffect(() => {
        fetchPaymentHistory();
    }, [ownerId]);

    useEffect(() => {
        filterPayments();
    }, [statusFilter, payments]);

    const fetchPaymentHistory = async () => {
        try {
            setLoading(true);
            setError(null);

            // Step 1: Get all apartments for this owner
            const apartmentsRes = await api.get('/apartments');
            const ownerApartments = apartmentsRes.data.filter(
                (apt) => apt.ownerId && apt.ownerId._id === ownerId
            );

            if (ownerApartments.length === 0) {
                setPayments([]);
                setFilteredPayments([]);
                return;
            }

            const apartmentIds = ownerApartments.map((apt) => apt._id);

            // Step 2: Get all payments
            const paymentsRes = await api.get('/payments');

            // Step 3: Filter payments for this owner's apartments
            const ownerPayments = paymentsRes.data
                .filter((p) => {
                    // Check if payment's apartmentId is in owner's apartments
                    return apartmentIds.includes(p.apartmentId._id);
                })
                .map((payment) => {
                    // Find the apartment for this payment
                    const apartment = ownerApartments.find(
                        (apt) => apt._id === payment.apartmentId._id
                    );
                    return {
                        ...payment,
                        apartment: apartment
                    };
                })
                .sort(
                    (a, b) =>
                        new Date(b.paymentDate || 0) - new Date(a.paymentDate || 0)
                );

            setPayments(ownerPayments);
        } catch (err) {
            console.error('Erreur lors du chargement:', err);
            setError('Erreur lors du chargement de l\'historique des paiements');
            errorNotif('Erreur lors du chargement de l\'historique');
        } finally {
            setLoading(false);
        }
    };

    const filterPayments = () => {
        let filtered = payments;

        if (statusFilter !== 'all') {
            filtered = filtered.filter((p) => p.status === statusFilter);
        }

        setFilteredPayments(filtered);
    };

    const calculateBalanceAfterPayment = (index) => {
        // Calculate cumulative balance after this payment
        let cumulativeBalance = 0;
        for (let i = 0; i <= index; i++) {
            cumulativeBalance += filteredPayments[i].amountPaid;
        }
        return cumulativeBalance;
    };

    const formatDateTime = (date) => {
        if (!date) return '-';
        try {
            const dateObj = new Date(date);
            return dateObj.toLocaleDateString('fr-FR', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
            });
        } catch (e) {
            return '-';
        }
    };

    if (error) {
        return (
            <motion.div
                className={styles.errorContainer}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
            >
                <div className={styles.errorMessage}>
                    <AlertCircle size={24} />
                    <div>
                        <h3>Erreur lors du chargement</h3>
                        <p>{error}</p>
                    </div>
                </div>
                <Button onClick={fetchPaymentHistory}>Réessayer</Button>
            </motion.div>
        );
    }

    return (
        <motion.div
            className={styles.container}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
        >
            <div className={styles.header}>
                <div className={styles.filterGroup}>
                    <label className={styles.filterLabel}>Filtre Statut:</label>
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className={styles.filterSelect}
                    >
                        <option value="all">Tous les statuts</option>
                        <option value="Payé">Payé</option>
                        <option value="En retard">En retard</option>
                    </select>
                </div>

                <Button
                    variant="outline"
                    icon={<RefreshCw size={20} />}
                    onClick={fetchPaymentHistory}
                    size="sm"
                >
                    Actualiser
                </Button>
            </div>

            {loading ? (
                <div className={styles.loading}>
                    <div className={styles.spinner}></div>
                    <p>Chargement...</p>
                </div>
            ) : filteredPayments.length === 0 ? (
                <div className={styles.empty}>
                    <p>Aucun paiement trouvé</p>
                </div>
            ) : (
                <div className={styles.tableWrapper}>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>Appartement</th>
                                <th>Montant Payé</th>
                                <th>Solde après Paiement</th>
                                <th>Date & Heure</th>
                                <th>Statut</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredPayments.map((payment, index) => (
                                <motion.tr
                                    key={payment._id}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: index * 0.05 }}
                                >
                                    <td className={styles.apartment}>
                                        {payment.apartment?.apartmentNumber || '-'}
                                        <span className={styles.building}>
                                            {payment.apartment?.buildingId?.name || '-'}
                                        </span>
                                    </td>
                                    <td className={styles.amount}>
                                        {formatCurrency(payment.amountPaid)}
                                    </td>
                                    <td>
                                        <span className={styles.balance}>
                                            {formatCurrency(calculateBalanceAfterPayment(index))}
                                        </span>
                                    </td>
                                    <td className={styles.dateTime}>
                                        {formatDateTime(payment.paymentDate)}
                                    </td>
                                    <td className={styles.status}>
                                        <StatusBadge status={payment.status} />
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <div className={styles.summary}>
                <div className={styles.summaryItem}>
                    <span>Total paiements:</span>
                    <strong>{filteredPayments.length}</strong>
                </div>
                <div className={styles.summaryItem}>
                    <span>Total payé:</span>
                    <strong className={styles.summaryAmount}>
                        {formatCurrency(
                            filteredPayments.reduce((sum, p) => sum + p.amountPaid, 0)
                        )}
                    </strong>
                </div>
                <div className={styles.summaryItem}>
                    <span>Payés:</span>
                    <strong className={styles.paid}>
                        {filteredPayments.filter((p) => p.status === 'Payé').length}
                    </strong>
                </div>
                <div className={styles.summaryItem}>
                    <span>En retard:</span>
                    <strong className={styles.late}>
                        {filteredPayments.filter((p) => p.status === 'En retard').length}
                    </strong>
                </div>
            </div>
        </motion.div>
    );
};

export default OwnerPaymentHistory;
