import { motion } from 'framer-motion';
import { Edit2, Trash2, Eye } from 'lucide-react';
import styles from './Table.module.css';

const Table = ({
    columns,
    data,
    onEdit,
    onDelete,
    onView,
    loading = false
}) => {
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.05
            }
        }
    };

    const rowVariants = {
        hidden: { opacity: 0, y: 10 },
        visible: { opacity: 1, y: 0 }
    };

    if (loading) {
        return <div className={styles.loading}>Chargement...</div>;
    }

    if (data.length === 0) {
        return (
            <div className={styles.empty}>
                <p>Aucune donnée disponible</p>
            </div>
        );
    }

    return (
        <motion.div
            className={styles.tableContainer}
            variants={containerVariants}
            initial="hidden"
            animate="visible"
        >
            <table className={styles.table}>
                <thead>
                    <tr>
                        {columns.map((column) => (
                            <th key={column.key}>{column.label}</th>
                        ))}
                        {(onEdit || onDelete || onView) && <th>Actions</th>}
                    </tr>
                </thead>
                <tbody>
                    {data.map((row, index) => (
                        <motion.tr key={row._id} variants={rowVariants}>
                            {columns.map((column) => (
                                <td key={`${row._id}-${column.key}`}>
                                    {column.render
                                        ? column.render(row[column.key], row)
                                        : row[column.key]}
                                </td>
                            ))}
                            {(onEdit || onDelete || onView) && (
                                <td className={styles.actions}>
                                    {onView && (
                                        <button
                                            className={`${styles.actionBtn} ${styles.view}`}
                                            onClick={() => onView(row)}
                                            title="Voir"
                                        >
                                            <Eye size={18} />
                                        </button>
                                    )}
                                    {onEdit && (
                                        <button
                                            className={`${styles.actionBtn} ${styles.edit}`}
                                            onClick={() => onEdit(row)}
                                            title="Modifier"
                                        >
                                            <Edit2 size={18} />
                                        </button>
                                    )}
                                    {onDelete && (
                                        <button
                                            className={`${styles.actionBtn} ${styles.delete}`}
                                            onClick={() => onDelete(row._id)}
                                            title="Supprimer"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    )}
                                </td>
                            )}
                        </motion.tr>
                    ))}
                </tbody>
            </table>
        </motion.div>
    );
};

export default Table;
