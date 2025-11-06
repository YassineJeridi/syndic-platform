import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Eye, Filter, RefreshCw, Trash2, Edit2 } from 'lucide-react';
import api from '../../services/api';
import Table from '../Common/Table';
import Modal from '../Common/Modal';
import ApartmentForm from './ApartmentForm';
import Button from '../Common/Button';
import Input from '../Common/Input';
import Select from '../Common/Select';
import StatusBadge from '../Common/StatusBadge';
import { useNotification } from '../../context/NotificationContext';
import styles from './ApartmentList.module.css';

const ApartmentList = () => {
    const [apartments, setApartments] = useState([]);
    const [filteredApartments, setFilteredApartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [buildingFilter, setBuildingFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingApartment, setEditingApartment] = useState(null);
    const [viewingOwner, setViewingOwner] = useState(null);
    const [showFilters, setShowFilters] = useState(false);
    const [buildings, setBuildings] = useState([]);
    const [owners, setOwners] = useState([]);
    const [deleteConfirm, setDeleteConfirm] = useState(null);
    const { success, error: errorNotif } = useNotification();

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        filterApartments();
    }, [searchTerm, buildingFilter, statusFilter, apartments]);

    const fetchData = async () => {
        try {
            setLoading(true);

            const [apartmentRes, buildingRes, ownerRes] = await Promise.all([
                api.get('/apartments'),
                api.get('/buildings'),
                api.get('/owners')
            ]);

            setApartments(apartmentRes.data);
            setBuildings(buildingRes.data);
            setOwners(ownerRes.data);
        } catch (error) {
            console.error('Erreur:', error);
            errorNotif('Erreur lors du chargement des données');
        } finally {
            setLoading(false);
        }
    };

    const filterApartments = () => {
        let filtered = apartments.filter((apt) =>
            apt.apartmentNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            apt.buildingId?.name?.toLowerCase().includes(searchTerm.toLowerCase())
        );

        if (buildingFilter !== 'all') {
            filtered = filtered.filter((a) => a.buildingId._id === buildingFilter);
        }

        if (statusFilter !== 'all') {
            filtered = filtered.filter((a) => a.status === statusFilter);
        }

        setFilteredApartments(filtered);
    };

    const handleAdd = () => {
        setEditingApartment(null);
        setIsModalOpen(true);
    };

    const handleEdit = (apt) => {
        setEditingApartment(apt);
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        try {
            await api.delete(`/apartments/${id}`);
            setDeleteConfirm(null);
            success('Appartement supprimé avec succès');
            fetchData();
        } catch (error) {
            console.error('Erreur:', error);
            errorNotif(error.response?.data?.message || 'Erreur lors de la suppression');
        }
    };

    const handleSave = () => {
        success('Appartement enregistré avec succès');
        fetchData();
        setIsModalOpen(false);
    };

    const statusOptions = [
        { value: 'all', label: 'Tous les statuts' },
        { value: 'Occupé', label: 'Occupé' },
        { value: 'Vacant', label: 'Vacant' },
        { value: 'En rénovation', label: 'En rénovation' }
    ];

    const columns = [
        { key: 'buildingId', label: 'Immeuble', render: (val) => val?.name || '-' },
        { key: 'apartmentNumber', label: 'N°' },
        { key: 'floor', label: 'Étage' },
        { key: 'type', label: 'Type' },
        { key: 'area', label: 'Surface (m²)' },
        {
            key: 'status',
            label: 'Statut',
            render: (val) => <StatusBadge status={val} />
        }
    ];

    const occupiedCount = filteredApartments.filter((a) => a.status === 'Occupé').length;
    const vacantCount = filteredApartments.filter((a) => a.status === 'Vacant').length;
    const renovationCount = filteredApartments.filter((a) => a.status === 'En rénovation').length;

    return (
        <motion.div
            className={styles.container}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
        >
            <div className={styles.header}>
                <div>
                    <h1>Appartements</h1>
                    <p>Gérez vos appartements</p>
                </div>
                <Button icon={<Plus size={20} />} onClick={handleAdd}>
                    Ajouter un appartement
                </Button>
            </div>

            <div className={styles.filterSection}>
                <div className={styles.searchBar}>
                    <Input
                        placeholder="Rechercher un appartement..."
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
                    onClick={fetchData}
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
                            label="Immeuble"
                            value={buildingFilter}
                            onChange={(e) => setBuildingFilter(e.target.value)}
                            options={[
                                { value: 'all', label: 'Tous les immeubles' },
                                ...buildings.map((b) => ({ value: b._id, label: b.name }))
                            ]}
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
                                setBuildingFilter('all');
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
                    <span>Total:</span>
                    <strong>{filteredApartments.length}</strong>
                </div>
                <div className={styles.stat}>
                    <span>Occupés:</span>
                    <strong className={styles.success}>{occupiedCount}</strong>
                </div>
                <div className={styles.stat}>
                    <span>Vacants:</span>
                    <strong className={styles.warning}>{vacantCount}</strong>
                </div>
                <div className={styles.stat}>
                    <span>En rénovation:</span>
                    <strong className={styles.info}>{renovationCount}</strong>
                </div>
            </div>

            <div className={styles.tableWrapper}>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            {columns.map((col) => (
                                <th key={col.key}>{col.label}</th>
                            ))}
                            <th>Propriétaire</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredApartments.map((apt) => (
                            <motion.tr key={apt._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                                {columns.map((col) => (
                                    <td key={`${apt._id}-${col.key}`}>
                                        {col.render ? col.render(apt[col.key], apt) : apt[col.key]}
                                    </td>
                                ))}
                                <td>{apt.ownerId?.name || '-'}</td>
                                <td className={styles.actions}>
                                    {apt.ownerId && (
                                        <button
                                            className={`${styles.actionBtn} ${styles.view}`}
                                            onClick={() => setViewingOwner(apt.ownerId)}
                                            title="Voir le propriétaire"
                                        >
                                            <Eye size={18} />
                                        </button>
                                    )}
                                    <button
                                        className={`${styles.actionBtn} ${styles.edit}`}
                                        onClick={() => handleEdit(apt)}
                                        title="Modifier"
                                    >
                                        <Edit2 size={18} />
                                    </button>
                                    <button
                                        className={`${styles.actionBtn} ${styles.delete}`}
                                        onClick={() => setDeleteConfirm(apt._id)}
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
                title={editingApartment ? 'Modifier l\'appartement' : 'Ajouter un appartement'}
                size="md"
            >
                <ApartmentForm
                    apartment={editingApartment}
                    owners={owners}
                    onSave={handleSave}
                    onCancel={() => setIsModalOpen(false)}
                />
            </Modal>

            <Modal
                isOpen={viewingOwner !== null}
                onClose={() => setViewingOwner(null)}
                title="Informations du propriétaire"
                size="sm"
            >
                {viewingOwner && (
                    <div className={styles.ownerInfo}>
                        <div className={styles.infoItem}>
                            <span>Nom:</span>
                            <strong>{viewingOwner.name}</strong>
                        </div>
                        <div className={styles.infoItem}>
                            <span>Téléphone:</span>
                            <strong>{viewingOwner.phone}</strong>
                        </div>
                    </div>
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
                <p>Êtes-vous sûr de vouloir supprimer cet appartement?</p>
            </Modal>
        </motion.div>
    );
};

export default ApartmentList;
