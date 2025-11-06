import Caisse from '../models/Caisse.js';

export const getCaisse = async (req, res) => {
    try {
        let caisse = await Caisse.findOne();
        if (!caisse) {
            caisse = await Caisse.create({ totalAmount: 0 });
        }
        res.json(caisse);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateCaisse = async (req, res) => {
    try {
        const { amount } = req.body;
        let caisse = await Caisse.findOne();

        if (!caisse) {
            caisse = await Caisse.create({ totalAmount: amount });
        } else {
            caisse.totalAmount += amount;
            caisse.lastUpdated = new Date();
            await caisse.save();
        }

        res.json(caisse);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};
