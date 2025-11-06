import Charge from '../models/Charge.js';

export const getCharges = async (req, res) => {
    try {
        const charges = await Charge.find().populate('buildingId').sort({ createdAt: -1 });
        res.json(charges);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getCharge = async (req, res) => {
    try {
        const charge = await Charge.findById(req.params.id).populate('buildingId');
        if (!charge) {
            return res.status(404).json({ message: 'Charge non trouvée' });
        }
        res.json(charge);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const createCharge = async (req, res) => {
    try {
        const charge = await Charge.create(req.body);
        res.status(201).json(charge);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

export const updateCharge = async (req, res) => {
    try {
        const charge = await Charge.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );
        if (!charge) {
            return res.status(404).json({ message: 'Charge non trouvée' });
        }
        res.json(charge);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

export const deleteCharge = async (req, res) => {
    try {
        const charge = await Charge.findByIdAndDelete(req.params.id);
        if (!charge) {
            return res.status(404).json({ message: 'Charge non trouvée' });
        }
        res.json({ message: 'Charge supprimée' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
