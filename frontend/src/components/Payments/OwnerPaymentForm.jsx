import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { DollarSign, Home, Printer, Download } from 'lucide-react';
import api from '../../services/api';
import Button from '../Common/Button';
import Input from '../Common/Input';
import Select from '../Common/Select';
import { useNotification } from '../../context/NotificationContext';
import { formatCurrency, formatDate } from '../../utils/helpers';
import { printReceipt, downloadReceipt } from '../../utils/receiptGenerator';
import styles from './OwnerPaymentForm.module.css';

const OwnerPaymentForm = ({ onClose, onSuccess }) => {
    const [step, setStep] = useState(1);
    const [owners, setOwners] = useState([]);
    const [selectedOwner, setSelectedOwner] = useState(null);
    const [apartments, setApartments] = useState([]);
    const [selectedApartment, setSelectedApartment] = useState(null);
    const [amountPaid, setAmountPaid] = useState('');
    const [loading, setLoading] = useState(false);
    const [receipt, setReceipt] = useState(null);
    const [errors, setErrors] = useState({});
    const { success, error: errorNotif } = useNotification();

    useEffect(() => {
        fetchOwners();
    }, []);

    const fetchOwners = async () => {
        try {
            const response = await api.get('/owners');
            setOwners(response.data);
        } catch (error) {
            console.error('Erreur:', error);
            errorNotif('Erreur lors du chargement des propriétaires');
        }
    };

    const handleOwnerSelect = async (ownerId) => {
        try {
            const owner = owners.find((o) => o._id === ownerId);
            setSelectedOwner(owner);

            const response = await api.get('/apartments');
            const ownerApartments = response.data.filter((apt) => apt.ownerId._id === ownerId);
            setApartments(ownerApartments);
            setSelectedApartment(null);
            setAmountPaid('');
            setErrors({});
            setStep(2);
        } catch (error) {
            console.error('Erreur:', error);
            errorNotif('Erreur lors du chargement des appartements');
        }
    };

    const handleApartmentSelect = (apartmentId) => {
        const apt = apartments.find((a) => a._id === apartmentId);
        setSelectedApartment(apt);
        setErrors({});
    };

    const validatePayment = () => {
        const newErrors = {};

        if (!selectedApartment) {
            newErrors.apartment = 'Sélectionner un appartement';
        }

        if (!amountPaid || parseFloat(amountPaid) <= 0) {
            newErrors.amount = 'Montant invalide';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmitPayment = async (e) => {
        e.preventDefault();

        if (!validatePayment()) {
            errorNotif('Veuillez corriger les erreurs');
            return;
        }

        setLoading(true);

        try {
            const paymentAmount = parseFloat(amountPaid);

            const paymentData = {
                apartmentId: selectedApartment._id,
                totalDue: selectedApartment.buildingId.monthlyFee,
                amountPaid: paymentAmount,
                paymentMethod: 'Espèces',
                paymentDate: new Date(),
                paymentType: 'Frais mensuels',
                month:
                    new Date()
                        .toLocaleDateString('fr-FR', { month: 'long' })
                        .charAt(0)
                        .toUpperCase() +
                    new Date().toLocaleDateString('fr-FR', { month: 'long' }).slice(1),
                year: new Date().getFullYear()
            };

            await api.post('/payments', paymentData);

            const newBalance = selectedOwner.balance + paymentAmount;
            await api.put(`/owners/${selectedOwner._id}`, { balance: newBalance });

            try {
                await api.put('/caisse', { amount: paymentAmount });
            } catch (caisseError) {
                console.warn('Caisse update warning:', caisseError);
            }

            // Generate receipt data
            const receiptData = {
                receiptNumber: `RCP-${Date.now()}`,
                date: formatDate(new Date()),
                time: new Date().toLocaleTimeString('fr-FR', {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit'
                }),
                paymentMethod: 'Espèces',
                owner: {
                    name: selectedOwner.name,
                    phone: selectedOwner.phone,
                    email: selectedOwner.email
                },
                apartment: {
                    number: selectedApartment.apartmentNumber,
                    building: selectedApartment.buildingId.name,
                    city: selectedApartment.buildingId.city,
                    address: selectedApartment.buildingId.address
                },
                amountFormatted: formatCurrency(paymentAmount)
            };

            setReceipt(receiptData);
            setStep(3);
            success('Paiement enregistré avec succès');
        } catch (err) {
            const errorMsg = err.response?.data?.message || 'Erreur lors de l\'enregistrement';
            errorNotif(errorMsg);
        } finally {
            setLoading(false);
        }
    };

    const handlePrint = () => {
        if (receipt) {
            printReceipt(receipt);
        }
    };

    const handleDownload = () => {
        if (receipt) {
            downloadReceipt(receipt);
        }
    };

    const handleClose = () => {
        if (receipt) {
            onSuccess();
        }
        onClose();
    };

    // Step 1: Select Owner
    if (step === 1) {
        return (
            <motion.div
                className={styles.container}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
            >
                <h3 className={styles.stepTitle}>Étape 1: Sélectionnez le Propriétaire</h3>

                <div className={styles.ownerGrid}>
                    {owners.map((owner) => (
                        <motion.button
                            key={owner._id}
                            className={styles.ownerCard}
                            onClick={() => handleOwnerSelect(owner._id)}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                        >
                            <div className={styles.ownerName}>{owner.name}</div>
                            <div className={styles.ownerPhone}>{owner.phone}</div>
                            <div className={`${styles.ownerBalance} ${owner.balance >= 0 ? styles.positive : styles.negative}`}>
                                Solde: {formatCurrency(owner.balance)}
                            </div>
                        </motion.button>
                    ))}
                </div>

                <div className={styles.formActions}>
                    <Button variant="outline" onClick={onClose}>
                        Annuler
                    </Button>
                </div>
            </motion.div>
        );
    }

    // Step 2: Select Apartment & Enter Amount
    if (step === 2) {
        return (
            <motion.div
                className={styles.container}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
            >
                <h3 className={styles.stepTitle}>Étape 2: Sélectionnez l'Appartement et Montant</h3>

                <div className={styles.ownerSummary}>
                    <div className={styles.summaryItem}>
                        <span>Propriétaire:</span>
                        <strong>{selectedOwner.name}</strong>
                    </div>
                    <div className={styles.summaryItem}>
                        <span>Solde actuel:</span>
                        <strong className={selectedOwner.balance >= 0 ? styles.positive : styles.negative}>
                            {formatCurrency(selectedOwner.balance)}
                        </strong>
                    </div>
                </div>

                <form onSubmit={handleSubmitPayment} className={styles.form}>
                    <div className={styles.formGroup}>
                        <label className={styles.label}>Appartements</label>
                        <div className={styles.apartmentList}>
                            {apartments.length === 0 ? (
                                <p className={styles.noApartments}>Aucun appartement pour ce propriétaire</p>
                            ) : (
                                apartments.map((apt) => (
                                    <motion.div
                                        key={apt._id}
                                        className={`${styles.apartmentItem} ${selectedApartment?._id === apt._id ? styles.selected : ''}`}
                                        onClick={() => handleApartmentSelect(apt._id)}
                                        whileHover={{ x: 5 }}
                                    >
                                        <div className={styles.apartmentInfo}>
                                            <div className={styles.apartmentNumber}>Apt. {apt.apartmentNumber}</div>
                                            <div className={styles.apartmentDetails}>
                                                {apt.buildingId.name} - {apt.type} - {apt.area}m²
                                            </div>
                                        </div>
                                        <div className={styles.apartmentFee}>
                                            {formatCurrency(apt.buildingId.monthlyFee)}/mois
                                        </div>
                                    </motion.div>
                                ))
                            )}
                        </div>
                        {errors.apartment && <span className={styles.error}>{errors.apartment}</span>}
                    </div>

                    <Input
                        label="Montant à payer (TND)"
                        type="number"
                        placeholder="0.00"
                        value={amountPaid}
                        onChange={(e) => {
                            setAmountPaid(e.target.value);
                            if (errors.amount) {
                                setErrors({ ...errors, amount: '' });
                            }
                        }}
                        icon={<DollarSign size={20} />}
                        error={errors.amount}
                        required
                    />

                    {selectedApartment && (
                        <div className={styles.paymentInfo}>
                            <div className={styles.infoRow}>
                                <span>Frais mensuels:</span>
                                <strong>{formatCurrency(selectedApartment.buildingId.monthlyFee)}</strong>
                            </div>
                            <div className={styles.infoRow}>
                                <span>Montant à payer:</span>
                                <strong className={styles.highlight}>{formatCurrency(parseFloat(amountPaid) || 0)}</strong>
                            </div>
                            {amountPaid && (
                                <div className={styles.infoRow}>
                                    <span>Nouveau solde:</span>
                                    <strong
                                        className={`${styles.highlight} ${selectedOwner.balance + parseFloat(amountPaid) >= 0 ? styles.positive : styles.negative
                                            }`}
                                    >
                                        {formatCurrency(selectedOwner.balance + parseFloat(amountPaid))}
                                    </strong>
                                </div>
                            )}
                        </div>
                    )}

                    <div className={styles.formActions}>
                        <Button type="button" variant="outline" onClick={() => setStep(1)}>
                            Retour
                        </Button>
                        <Button
                            type="submit"
                            loading={loading}
                            icon={<DollarSign size={20} />}
                            disabled={!selectedApartment || !amountPaid}
                        >
                            Enregistrer et Générer Reçu
                        </Button>
                    </div>
                </form>
            </motion.div>
        );
    }

    // Step 3: Receipt Display
    if (step === 3 && receipt) {
        return (
            <motion.div
                className={styles.receiptContainer}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
            >
                <div className={styles.receiptHeader}>
                    <h2>Reçu de Paiement</h2>
                    <div className={styles.receiptActions}>
                        <Button
                            icon={<Printer size={20} />}
                            variant="outline"
                            size="sm"
                            onClick={handlePrint}
                        >
                            Imprimer
                        </Button>
                        <Button
                            icon={<Download size={20} />}
                            variant="outline"
                            size="sm"
                            onClick={handleDownload}
                        >
                            Télécharger
                        </Button>
                    </div>
                </div>

                <div className={styles.receiptPreview}>
                    <div className={styles.receiptPreviewContent}>
                        <h3>REÇU DE PAIEMENT</h3>
                        <p className={styles.receiptNumber}>{receipt.receiptNumber}</p>

                        <div className={styles.section}>
                            <div className={styles.sectionTitle}>INFORMATIONS DU PAIEMENT</div>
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
                                <strong>{receipt.paymentMethod}</strong>
                            </div>
                        </div>

                        <div className={styles.section}>
                            <div className={styles.sectionTitle}>PROPRIÉTAIRE</div>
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

                        <div className={styles.section}>
                            <div className={styles.sectionTitle}>APPARTEMENT</div>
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

                        <div className={styles.section}>
                            <div className={styles.sectionTitle}>MONTANTS</div>
                            <div className={styles.row}>
                                <span>Montant payé:</span>
                                <strong className={styles.amount}>{receipt.amountFormatted}</strong>
                            </div>
                        </div>

                        <div className={styles.receiptFooter}>
                            <p>Merci pour votre paiement</p>
                            <p>Conservez ce reçu comme justificatif</p>
                        </div>
                    </div>
                </div>

                <div className={styles.receiptModalActions}>
                    <Button variant="outline" onClick={handleClose}>
                        Fermer
                    </Button>
                    <Button icon={<Download size={20} />} onClick={handleDownload}>
                        Télécharger
                    </Button>
                    <Button icon={<Printer size={20} />} onClick={handlePrint}>
                        Imprimer
                    </Button>
                </div>
            </motion.div>
        );
    }
};

export default OwnerPaymentForm;
