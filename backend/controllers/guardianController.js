import Guardian from '../models/Guardian.js';

export const getGuardians = async (req, res) => {
    try {
        const guardians = await Guardian.find()
            .populate('buildingId', 'name address city postalCode monthlyFee totalApartments')
            .sort({ createdAt: -1 });
        res.json(guardians);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getGuardian = async (req, res) => {
    try {
        const guardian = await Guardian.findById(req.params.id)
            .populate('buildingId', 'name address city postalCode monthlyFee totalApartments');
        if (!guardian) {
            return res.status(404).json({ message: 'Gardien non trouvé' });
        }
        res.json(guardian);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const createGuardian = async (req, res) => {
    try {
        const guardian = await Guardian.create(req.body);
        const populatedGuardian = await guardian.populate('buildingId', 'name address city postalCode monthlyFee totalApartments');
        res.status(201).json(populatedGuardian);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

export const updateGuardian = async (req, res) => {
    try {
        const guardian = await Guardian.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        ).populate('buildingId', 'name address city postalCode monthlyFee totalApartments');
        if (!guardian) {
            return res.status(404).json({ message: 'Gardien non trouvé' });
        }
        res.json(guardian);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

export const deleteGuardian = async (req, res) => {
    try {
        const guardian = await Guardian.findByIdAndDelete(req.params.id);
        if (!guardian) {
            return res.status(404).json({ message: 'Gardien non trouvé' });
        }
        res.json({ message: 'Gardien supprimé' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
