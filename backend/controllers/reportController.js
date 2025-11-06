import Building from '../models/Building.js';
import Apartment from '../models/Apartment.js';
import Payment from '../models/Payment.js';
import Charge from '../models/Charge.js';

export const getDashboardStats = async (req, res) => {
    try {
        const totalBuildings = await Building.countDocuments();
        const totalApartments = await Apartment.countDocuments();
        const occupiedApartments = await Apartment.countDocuments({ status: 'Occupé' });
        const vacantApartments = await Apartment.countDocuments({ status: 'Vacant' });

        const payments = await Payment.find();
        const totalRevenue = payments.reduce((sum, payment) => sum + payment.amountPaid, 0);
        const pendingPayments = await Payment.countDocuments({ status: { $in: ['En attente', 'Partiel'] } });

        const charges = await Charge.find();
        const totalCharges = charges.reduce((sum, charge) => sum + charge.amount, 0);

        res.json({
            totalBuildings,
            totalApartments,
            occupiedApartments,
            vacantApartments,
            totalRevenue,
            pendingPayments,
            totalCharges
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getPaymentReport = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;

        let query = {};
        if (startDate && endDate) {
            query.createdAt = {
                $gte: new Date(startDate),
                $lte: new Date(endDate)
            };
        }

        const payments = await Payment.find(query)
            .populate({
                path: 'apartmentId',
                populate: { path: 'buildingId ownerId' }
            })
            .sort({ createdAt: -1 });

        const totalPaid = payments.reduce((sum, p) => sum + p.amountPaid, 0);
        const totalDue = payments.reduce((sum, p) => sum + p.totalDue, 0);

        res.json({
            payments,
            summary: {
                totalPaid,
                totalDue,
                balance: totalPaid - totalDue
            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getBuildingReport = async (req, res) => {
    try {
        const buildings = await Building.find();

        const buildingReports = await Promise.all(
            buildings.map(async (building) => {
                const apartments = await Apartment.find({ buildingId: building._id });
                const charges = await Charge.find({ buildingId: building._id });
                const totalCharges = charges.reduce((sum, charge) => sum + charge.amount, 0);

                return {
                    building,
                    apartmentsCount: apartments.length,
                    occupiedCount: apartments.filter(a => a.status === 'Occupé').length,
                    vacantCount: apartments.filter(a => a.status === 'Vacant').length,
                    totalCharges
                };
            })
        );

        res.json(buildingReports);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
