import Apartment from '../models/Apartment.js';
import Building from '../models/Building.js';

export const getApartments = async (req, res) => {
    try {
        const apartments = await Apartment.find()
            .populate('buildingId', 'name address city postalCode monthlyFee totalApartments')
            .populate('ownerId', 'name phone email balance')
            .sort({ createdAt: -1 });
        res.json(apartments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getApartment = async (req, res) => {
    try {
        const apartment = await Apartment.findById(req.params.id)
            .populate('buildingId', 'name address city postalCode monthlyFee totalApartments')
            .populate('ownerId', 'name phone email balance');
        if (!apartment) {
            return res.status(404).json({ message: 'Appartement non trouvé' });
        }
        res.json(apartment);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const createApartment = async (req, res) => {
    try {
        const { buildingId, apartmentNumber } = req.body;

        // Check if building exists
        const building = await Building.findById(buildingId);
        if (!building) {
            return res.status(404).json({ message: 'Immeuble non trouvé' });
        }

        // Check if apartment number already exists for this building
        const existingApartment = await Apartment.findOne({
            buildingId,
            apartmentNumber
        });

        if (existingApartment) {
            return res.status(400).json({
                message: `L'appartement ${apartmentNumber} existe déjà dans cet immeuble`
            });
        }

        // Count existing apartments in the building
        const apartmentCount = await Apartment.countDocuments({ buildingId });

        if (apartmentCount >= building.totalApartments) {
            return res.status(400).json({
                message: `Limite d'appartements atteinte pour cet immeuble (${building.totalApartments})`
            });
        }

        const apartment = await Apartment.create(req.body);
        const populatedApartment = await apartment.populate('buildingId', 'name address city postalCode monthlyFee totalApartments');
        await populatedApartment.populate('ownerId', 'name phone email balance');
        res.status(201).json(populatedApartment);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

export const updateApartment = async (req, res) => {
    try {
        const apartment = await Apartment.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        )
            .populate('buildingId', 'name address city postalCode monthlyFee totalApartments')
            .populate('ownerId', 'name phone email balance');
        if (!apartment) {
            return res.status(404).json({ message: 'Appartement non trouvé' });
        }
        res.json(apartment);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

export const deleteApartment = async (req, res) => {
    try {
        const apartment = await Apartment.findByIdAndDelete(req.params.id);
        if (!apartment) {
            return res.status(404).json({ message: 'Appartement non trouvé' });
        }
        res.json({ message: 'Appartement supprimé' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
