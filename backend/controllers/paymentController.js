import Payment from '../models/Payment.js';

export const getPayments = async (req, res) => {
    try {
        const payments = await Payment.find()
            .populate({
                path: 'apartmentId',
                populate: { path: 'buildingId ownerId' }
            })
            .sort({ createdAt: -1 });
        res.json(payments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getPayment = async (req, res) => {
    try {
        const payment = await Payment.findById(req.params.id)
            .populate({
                path: 'apartmentId',
                populate: { path: 'buildingId ownerId' }
            });
        if (!payment) {
            return res.status(404).json({ message: 'Paiement non trouvé' });
        }
        res.json(payment);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const createPayment = async (req, res) => {
    try {
        const { apartmentId, totalDue, amountPaid, paymentMethod, month, year } = req.body;

        const balance = amountPaid - totalDue;
        let status = 'Payé';

        if (amountPaid < totalDue) {
            status = 'Partiel';
        } else if (amountPaid === 0) {
            status = 'En attente';
        }

        const payment = await Payment.create({
            apartmentId,
            totalDue,
            amountPaid,
            balance,
            status,
            paymentMethod,
            paymentDate: new Date(),
            month,
            year
        });

        res.status(201).json(payment);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

export const updatePayment = async (req, res) => {
    try {
        const { totalDue, amountPaid } = req.body;

        if (totalDue !== undefined && amountPaid !== undefined) {
            req.body.balance = amountPaid - totalDue;

            if (amountPaid >= totalDue) {
                req.body.status = 'Payé';
            } else if (amountPaid > 0) {
                req.body.status = 'Partiel';
            } else {
                req.body.status = 'En attente';
            }
        }

        const payment = await Payment.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!payment) {
            return res.status(404).json({ message: 'Paiement non trouvé' });
        }

        res.json(payment);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

export const deletePayment = async (req, res) => {
    try {
        const payment = await Payment.findByIdAndDelete(req.params.id);
        if (!payment) {
            return res.status(404).json({ message: 'Paiement non trouvé' });
        }
        res.json({ message: 'Paiement supprimé' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
