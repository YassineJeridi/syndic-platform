import { getStatusColor } from '../../utils/statusColors';
import styles from './StatusBadge.module.css';

const StatusBadge = ({ status }) => {
    const colors = getStatusColor(status);

    return (
        <span
            className={styles.badge}
            style={{
                backgroundColor: colors.bg,
                borderColor: colors.border,
                color: colors.text
            }}
        >
            {status}
        </span>
    );
};

export default StatusBadge;
