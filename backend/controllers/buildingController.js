import Building from '../models/Building.js';
import Guardian from '../models/Guardian.js';

export const getBuildings = async (req, res) => {
    try {
        const buildings = await Building.find().sort({ createdAt: -1 });
        res.json(buildings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getBuilding = async (req, res) => {
    try {
        const building = await Building.findById(req.params.id);
        if (!building) {
            return res.status(404).json({ message: 'Immeuble non trouvé' });
        }
        res.json(building);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const createBuilding = async (req, res) => {
    try {
        const building = await Building.create(req.body);
        res.status(201).json(building);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

export const updateBuilding = async (req, res) => {
    try {
        const building = await Building.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );
        if (!building) {
            return res.status(404).json({ message: 'Immeuble non trouvé' });
        }
        res.json(building);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

export const deleteBuilding = async (req, res) => {
    try {
        const building = await Building.findByIdAndDelete(req.params.id);
        if (!building) {
            return res.status(404).json({ message: 'Immeuble non trouvé' });
        }
        res.json({ message: 'Immeuble supprimé' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
