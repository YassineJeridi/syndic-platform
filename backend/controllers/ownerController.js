import Owner from '../models/Owner.js';

export const getOwners = async (req, res) => {
    try {
        const owners = await Owner.find().sort({ createdAt: -1 });
        res.json(owners);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getOwner = async (req, res) => {
    try {
        const owner = await Owner.findById(req.params.id);
        if (!owner) {
            return res.status(404).json({ message: 'Propriétaire non trouvé' });
        }
        res.json(owner);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const createOwner = async (req, res) => {
    try {
        const owner = await Owner.create(req.body);
        res.status(201).json(owner);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

export const updateOwner = async (req, res) => {
    try {
        const owner = await Owner.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );
        if (!owner) {
            return res.status(404).json({ message: 'Propriétaire non trouvé' });
        }
        res.json(owner);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

export const deleteOwner = async (req, res) => {
    try {
        const owner = await Owner.findByIdAndDelete(req.params.id);
        if (!owner) {
            return res.status(404).json({ message: 'Propriétaire non trouvé' });
        }
        res.json({ message: 'Propriétaire supprimé' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
