import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../../services/api';
import Input from '../Common/Input';
import Select from '../Common/Select';
import Button from '../Common/Button';
import Modal from '../Common/Modal';
import { useNotification } from '../../context/NotificationContext';
import styles from './ApartmentForm.module.css';

const ApartmentForm = ({ apartment, owners = [], onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        buildingId: '',
        apartmentNumber: '',
        floor: '',
        type: '',
        area: '',
        status: 'Vacant',
        ownerId: ''
    });
    const [buildings, setBuildings] = useState([]);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [confirmInput, setConfirmInput] = useState('');
    const { success, error: errorNotif } = useNotification();

    useEffect(() => {
        fetchBuildings();
        if (apartment) {
            setFormData({
                buildingId: apartment.buildingId?._id || '',
                apartmentNumber: apartment.apartmentNumber || '',
                floor: apartment.floor || '',
                type: apartment.type || '',
                area: apartment.area || '',
                status: apartment.status || 'Vacant',
                ownerId: apartment.ownerId?._id || ''
            });
        }
    }, [apartment]);

    const fetchBuildings = async () => {
        try {
            const response = await api.get('/buildings');
            setBuildings(response.data);
        } catch (error) {
            console.error('Erreur:', error);
            errorNotif('Erreur lors du chargement des immeubles');
        }
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.buildingId) {
            newErrors.buildingId = 'Immeuble requis';
        }
        if (!formData.apartmentNumber) {
            newErrors.apartmentNumber = 'Numéro d\'appartement requis';
        }
        if (formData.floor === '') {
            newErrors.floor = 'Étage requis';
        }
        if (!formData.type) {
            newErrors.type = 'Type requis';
        }
        if (formData.area === '' || formData.area < 0) {
            newErrors.area = 'Surface invalide';
        }

        // Validate owner based on status
        if (formData.status === 'Occupé' && !formData.ownerId) {
            newErrors.ownerId = 'Propriétaire requis pour un appartement occupé';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => {
            const updated = { ...prev, [name]: value };

            // Auto-remove owner when changing to Vacant or En rénovation
            if (name === 'status' && (value === 'Vacant' || value === 'En rénovation')) {
                updated.ownerId = '';
            }

            return updated;
        });

        if (errors[name]) {
            setErrors((prev) => ({ ...prev, [name]: '' }));
        }
    };

    const handleSubmitClick = (e) => {
        e.preventDefault();

        if (!validateForm()) {
            errorNotif('Veuillez corriger les erreurs du formulaire');
            return;
        }

        // If this is an edit (apartment exists), show confirmation modal
        if (apartment?._id) {
            setShowConfirmModal(true);
            setConfirmInput('');
        } else {
            // For new apartments, submit directly
            handleConfirmSubmit();
        }
    };

    const handleConfirmSubmit = async () => {
        setLoading(true);

        try {
            const submitData = {
                buildingId: formData.buildingId,
                apartmentNumber: formData.apartmentNumber,
                floor: parseInt(formData.floor),
                type: formData.type,
                area: parseFloat(formData.area),
                status: formData.status,
                ownerId: formData.ownerId || null
            };

            if (apartment?._id) {
                await api.put(`/apartments/${apartment._id}`, submitData);
                success('Appartement modifié avec succès');
            } else {
                await api.post('/apartments', submitData);
                success('Appartement créé avec succès');
            }
            onSave();
        } catch (err) {
            const errorMsg = err.response?.data?.message || 'Erreur lors de la sauvegarde';
            errorNotif(errorMsg);
        } finally {
            setLoading(false);
        }
    };

    const handleConfirmClick = () => {
        if (confirmInput !== apartment.apartmentNumber) {
            errorNotif('Le numéro d\'appartement ne correspond pas');
            return;
        }

        setShowConfirmModal(false);
        setConfirmInput('');
        handleConfirmSubmit();
    };

    const getStatusChangeInfo = () => {
        if (!apartment) return null;

        const changes = [];

        // Check if status is changing
        if (apartment.status !== formData.status) {
            changes.push(`Statut: ${apartment.status} → ${formData.status}`);

            // Check if owner is being removed
            if (apartment.ownerId && (formData.status === 'Vacant' || formData.status === 'En rénovation')) {
                changes.push(`Propriétaire: ${apartment.ownerId.name} → Supprimé`);
            }
        }

        // Check if owner is changing
        if (apartment.status === 'Occupé' && formData.status === 'Occupé' && formData.ownerId !== apartment.ownerId?._id) {
            const oldOwnerName = apartment.ownerId?.name || 'Aucun';
            const newOwnerName = owners.find((o) => o._id === formData.ownerId)?.name || 'Aucun';
            changes.push(`Propriétaire: ${oldOwnerName} → ${newOwnerName}`);
        }

        return changes;
    };

    const statusChanges = getStatusChangeInfo();

    return (
        <>
            <motion.form
                onSubmit={handleSubmitClick}
                className={styles.form}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
            >
                <div className={styles.formGroup}>
                    <label className={styles.label}>Immeuble *</label>
                    <select
                        name="buildingId"
                        value={formData.buildingId}
                        onChange={handleChange}
                        className={styles.select}
                        disabled={apartment?._id}
                    >
                        <option value="">-- Sélectionner un immeuble --</option>
                        {buildings.map((building) => (
                            <option key={building._id} value={building._id}>
                                {building.name}
                            </option>
                        ))}
                    </select>
                    {errors.buildingId && <span className={styles.error}>{errors.buildingId}</span>}
                </div>

                <div className={styles.formGroup}>
                    <label className={styles.label}>Numéro d'appartement *</label>
                    <Input
                        name="apartmentNumber"
                        placeholder="Ex: 0101"
                        value={formData.apartmentNumber}
                        onChange={handleChange}
                        error={errors.apartmentNumber}
                        disabled={apartment?._id}
                        required
                    />
                </div>

                <div className={styles.formRow}>
                    <div className={styles.formGroup}>
                        <label className={styles.label}>Étage *</label>
                        <Input
                            name="floor"
                            type="number"
                            placeholder="0"
                            value={formData.floor}
                            onChange={handleChange}
                            error={errors.floor}
                            required
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label className={styles.label}>Type *</label>
                        <select
                            name="type"
                            value={formData.type}
                            onChange={handleChange}
                            className={styles.select}
                        >
                            <option value="">-- Sélectionner --</option>
                            <option value="Studio">Studio</option>
                            <option value="S+1">S+1</option>
                            <option value="S+2">S+2</option>
                            <option value="S+3">S+3</option>
                        </select>
                        {errors.type && <span className={styles.error}>{errors.type}</span>}
                    </div>
                </div>

                <div className={styles.formGroup}>
                    <label className={styles.label}>Surface (m²) *</label>
                    <Input
                        name="area"
                        type="number"
                        placeholder="0"
                        value={formData.area}
                        onChange={handleChange}
                        error={errors.area}
                        required
                    />
                </div>

                <div className={styles.formGroup}>
                    <label className={styles.label}>Statut *</label>
                    <select
                        name="status"
                        value={formData.status}
                        onChange={handleChange}
                        className={styles.select}
                    >
                        <option value="Occupé">Occupé</option>
                        <option value="Vacant">Vacant</option>
                        <option value="En rénovation">En rénovation</option>
                    </select>
                </div>

                {formData.status === 'Occupé' && (
                    <div className={styles.formGroup}>
                        <label className={styles.label}>Propriétaire *</label>
                        <select
                            name="ownerId"
                            value={formData.ownerId}
                            onChange={handleChange}
                            className={styles.select}
                        >
                            <option value="">-- Sélectionner un propriétaire --</option>
                            {owners.map((owner) => (
                                <option key={owner._id} value={owner._id}>
                                    {owner.name} ({owner.phone})
                                </option>
                            ))}
                        </select>
                        {errors.ownerId && <span className={styles.error}>{errors.ownerId}</span>}
                    </div>
                )}

                {/* Show summary of changes if editing */}
                {apartment && statusChanges && statusChanges.length > 0 && (
                    <motion.div
                        className={styles.changesSummary}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <div className={styles.changesTitle}>📝 Modifications détectées:</div>
                        {statusChanges.map((change, idx) => (
                            <div key={idx} className={styles.changeItem}>
                                {change}
                            </div>
                        ))}
                    </motion.div>
                )}

                <div className={styles.actions}>
                    <Button type="submit" loading={loading}>
                        {apartment ? 'Mettre à jour' : 'Ajouter'}
                    </Button>
                    <Button type="button" variant="outline" onClick={onCancel}>
                        Annuler
                    </Button>
                </div>
            </motion.form>

            <Modal
                isOpen={showConfirmModal}
                onClose={() => {
                    setShowConfirmModal(false);
                    setConfirmInput('');
                }}
                title="Confirmer la modification"
                size="sm"
            >
                <div className={styles.confirmContent}>
                    <p className={styles.confirmTitle}>
                        ⚠️ Veuillez confirmer la modification de cet appartement
                    </p>

                    {statusChanges && statusChanges.length > 0 && (
                        <div className={styles.changesList}>
                            <div className={styles.changesLabel}>Modifications:</div>
                            {statusChanges.map((change, idx) => (
                                <div key={idx} className={styles.changeRow}>
                                    • {change}
                                </div>
                            ))}
                        </div>
                    )}

                    <p className={styles.confirmInstruction}>
                        Pour confirmer, veuillez taper le numéro d'appartement:
                    </p>
                    <p className={styles.apartmentNumber}>
                        <strong>{apartment?.apartmentNumber}</strong>
                    </p>

                    <Input
                        placeholder="Numéro d'appartement"
                        value={confirmInput}
                        onChange={(e) => setConfirmInput(e.target.value)}
                    />

                    <div className={styles.modalActions}>
                        <Button
                            variant="outline"
                            onClick={() => {
                                setShowConfirmModal(false);
                                setConfirmInput('');
                            }}
                        >
                            Annuler
                        </Button>
                        <Button
                            onClick={handleConfirmClick}
                            loading={loading}
                            disabled={confirmInput !== apartment?.apartmentNumber}
                        >
                            Confirmer
                        </Button>
                    </div>
                </div>
            </Modal>
        </>
    );
};

export default ApartmentForm;
