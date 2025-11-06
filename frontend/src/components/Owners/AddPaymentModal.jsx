import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Printer, DollarSign } from 'lucide-react';
import api from '../../services/api';
import Input from '../Common/Input';
import Button from '../Common/Button';
import { useNotification } from '../../context/NotificationContext';
import { formatCurrency, formatDate } from '../../utils/helpers';
import styles from './AddPaymentModal.module.css';

const AddPaymentModal = ({ owner, apartment, onClose, onSuccess }) => {
    const [formData, setFormData] = useState({
        amountPaid: '',
        paymentMethod: 'Espèces'
    });
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [receipt, setReceipt] = useState(null);
    const { success, error: errorNotif } = useNotification();

    const validateForm = () => {
        const newErrors = {};

        if (!formData.amountPaid || formData.amountPaid <= 0) {
            newErrors.amountPaid = 'Montant invalide';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
        if (errors[name]) {
            setErrors((prev) => ({ ...prev, [name]: '' }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            errorNotif('Veuillez corriger les erreurs du formulaire');
            return;
        }

        setLoading(true);

        try {
            // Create payment
            const paymentData = {
                apartmentId: apartment._id,
                totalDue: apartment.buildingId.monthlyFee,
                amountPaid: parseFloat(formData.amountPaid),
                paymentMethod: formData.paymentMethod,
                paymentDate: new Date(),
                paymentType: 'Frais mensuels',
                month: new Date().toLocaleDateString('fr-FR', { month: 'long' }).charAt(0).toUpperCase() +
                    new Date().toLocaleDateString('fr-FR', { month: 'long' }).slice(1),
                year: new Date().getFullYear()
            };

            const paymentRes = await api.post('/payments', paymentData);

            // Update owner balance
            const newBalance = owner.balance + parseFloat(formData.amountPaid);
            await api.put(`/owners/${owner._id}`, { balance: newBalance });

            // Generate receipt
            const receiptData = {
                receiptNumber: `RCP-${Date.now()}`,
                date: formatDate(new Date()),
                time: new Date().toLocaleTimeString('fr-FR', {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit'
                }),
                owner: {
                    name: owner.name,
                    phone: owner.phone,
                    email: owner.email
                },
                apartment: {
                    number: apartment.apartmentNumber,
                    building: apartment.buildingId.name,
                    city: apartment.buildingId.city,
                    address: apartment.buildingId.address
                },
                payment: {
                    amount: parseFloat(formData.amountPaid),
                    method: formData.paymentMethod,
                    description: 'Paiement des frais mensuels de syndic'
                },
                previousBalance: owner.balance,
                newBalance: newBalance
            };

            setReceipt(receiptData);
            success('Paiement enregistré avec succès');
        } catch (err) {
            const errorMsg = err.response?.data?.message || 'Erreur lors de l\'enregistrement du paiement';
            errorNotif(errorMsg);
        } finally {
            setLoading(false);
        }
    };

    const handlePrint = () => {
        window.print();
    };

    const handleClose = () => {
        if (receipt) {
            onSuccess();
        }
        onClose();
    };

    if (receipt) {
        return (
            <motion.div
                className={styles.receiptContainer}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
            >
                <div className={styles.receiptHeader}>
                    <h2>Reçu de Paiement</h2>
                    <Button
                        icon={<Printer size={20} />}
                        variant="outline"
                        size="sm"
                        onClick={handlePrint}
                    >
                        Imprimer
                    </Button>
                </div>

                <div className={styles.receipt}>
                    {/* Receipt Header */}
                    <div className={styles.receiptTitle}>
                        <h3>REÇU DE PAIEMENT - SYNDIC</h3>
                        <p className={styles.receiptNumber}>{receipt.receiptNumber}</p>
                    </div>

                    {/* Receipt Details */}
                    <div className={styles.receiptSection}>
                        <div className={styles.sectionTitle}>Informations du Paiement</div>
                        <div className={styles.row}>
                            <span>Date:</span>
                            <strong>{receipt.date}</strong>
                        </div>
                        <div className={styles.row}>
                            <span>Heure:</span>
                            <strong>{receipt.time}</strong>
                        </div>
                        <div className={styles.row}>
                            <span>Méthode:</span>
                            <strong>{receipt.payment.method}</strong>
                        </div>
                    </div>

                    {/* Owner Details */}
                    <div className={styles.receiptSection}>
                        <div className={styles.sectionTitle}>Propriétaire</div>
                        <div className={styles.row}>
                            <span>Nom:</span>
                            <strong>{receipt.owner.name}</strong>
                        </div>
                        <div className={styles.row}>
                            <span>Téléphone:</span>
                            <strong>{receipt.owner.phone}</strong>
                        </div>
                        <div className={styles.row}>
                            <span>Email:</span>
                            <strong>{receipt.owner.email || '-'}</strong>
                        </div>
                    </div>

                    {/* Apartment Details */}
                    <div className={styles.receiptSection}>
                        <div className={styles.sectionTitle}>Appartement</div>
                        <div className={styles.row}>
                            <span>Immeuble:</span>
                            <strong>{receipt.apartment.building}</strong>
                        </div>
                        <div className={styles.row}>
                            <span>Adresse:</span>
                            <strong>{receipt.apartment.address}</strong>
                        </div>
                        <div className={styles.row}>
                            <span>Ville:</span>
                            <strong>{receipt.apartment.city}</strong>
                        </div>
                        <div className={styles.row}>
                            <span>N° Appartement:</span>
                            <strong>{receipt.apartment.number}</strong>
                        </div>
                    </div>

                    {/* Payment Amount */}
                    <div className={styles.receiptSection}>
                        <div className={styles.sectionTitle}>Montants</div>
                        <div className={styles.row}>
                            <span>Montant payé:</span>
                            <strong className={styles.amount}>
                                {formatCurrency(receipt.payment.amount)}
                            </strong>
                        </div>
                        <div className={styles.row}>
                            <span>Ancien solde:</span>
                            <strong className={receipt.previousBalance >= 0 ? styles.positive : styles.negative}>
                                {formatCurrency(receipt.previousBalance)}
                            </strong>
                        </div>
                        <div className={`${styles.row} ${styles.highlightedRow}`}>
                            <span>Nouveau solde:</span>
                            <strong className={receipt.newBalance >= 0 ? styles.positive : styles.negative}>
                                {formatCurrency(receipt.newBalance)}
                            </strong>
                        </div>
                    </div>

                    {/* Description */}
                    <div className={styles.receiptSection}>
                        <div className={styles.row}>
                            <span>Description:</span>
                            <strong>{receipt.payment.description}</strong>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className={styles.receiptFooter}>
                        <p>Merci pour votre paiement!</p>
                        <p>Conservez ce reçu comme justificatif de paiement</p>
                    </div>
                </div>

                <div className={styles.receiptActions}>
                    <Button
                        variant="outline"
                        onClick={handleClose}
                    >
                        Fermer
                    </Button>
                    <Button
                        icon={<Printer size={20} />}
                        onClick={handlePrint}
                    >
                        Imprimer le reçu
                    </Button>
                </div>
            </motion.div>
        );
    }

    return (
        <motion.div
            className={styles.formContainer}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
        >
            <div className={styles.ownerInfo}>
                <div className={styles.infoItem}>
                    <span>Propriétaire:</span>
                    <strong>{owner.name}</strong>
                </div>
                <div className={styles.infoItem}>
                    <span>Solde actuel:</span>
                    <strong className={owner.balance >= 0 ? styles.positive : styles.negative}>
                        {formatCurrency(owner.balance)}
                    </strong>
                </div>
            </div>

            <div className={styles.apartmentInfo}>
                <div className={styles.infoItem}>
                    <span>Immeuble:</span>
                    <strong>{apartment.buildingId.name}</strong>
                </div>
                <div className={styles.infoItem}>
                    <span>Appartement:</span>
                    <strong>{apartment.apartmentNumber}</strong>
                </div>
                <div className={styles.infoItem}>
                    <span>Frais mensuels:</span>
                    <strong>{formatCurrency(apartment.buildingId.monthlyFee)}</strong>
                </div>
            </div>

            <form onSubmit={handleSubmit} className={styles.form}>
                <Input
                    label="Montant payé (TND)"
                    name="amountPaid"
                    type="number"
                    placeholder="0.00"
                    value={formData.amountPaid}
                    onChange={handleChange}
                    error={errors.amountPaid}
                    icon={<DollarSign size={20} />}
                    required
                />

                <div className={styles.paymentMethodGroup}>
                    <label>Méthode de paiement</label>
                    <select
                        name="paymentMethod"
                        value={formData.paymentMethod}
                        onChange={handleChange}
                        className={styles.select}
                    >
                        <option value="Espèces">Espèces</option>
                        <option value="Virement">Virement</option>
                        <option value="Chèque">Chèque</option>
                        <option value="Carte bancaire">Carte bancaire</option>
                    </select>
                </div>

                <div className={styles.formActions}>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onClose}
                    >
                        Annuler
                    </Button>
                    <Button
                        type="submit"
                        loading={loading}
                        icon={<DollarSign size={20} />}
                    >
                        Enregistrer et Générer Reçu
                    </Button>
                </div>
            </form>
        </motion.div>
    );
};

export default AddPaymentModal;
