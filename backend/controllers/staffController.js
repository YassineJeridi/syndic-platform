import Staff from '../models/Staff.js';

export const getStaff = async (req, res) => {
    try {
        const staff = await Staff.find().populate('buildingId').sort({ createdAt: -1 });
        res.json(staff);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getStaffMember = async (req, res) => {
    try {
        const staffMember = await Staff.findById(req.params.id).populate('buildingId');
        if (!staffMember) {
            return res.status(404).json({ message: 'Personnel non trouvé' });
        }
        res.json(staffMember);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const createStaffMember = async (req, res) => {
    try {
        const staffMember = await Staff.create(req.body);
        res.status(201).json(staffMember);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

export const updateStaffMember = async (req, res) => {
    try {
        const staffMember = await Staff.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );
        if (!staffMember) {
            return res.status(404).json({ message: 'Personnel non trouvé' });
        }
        res.json(staffMember);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

export const deleteStaffMember = async (req, res) => {
    try {
        const staffMember = await Staff.findByIdAndDelete(req.params.id);
        if (!staffMember) {
            return res.status(404).json({ message: 'Personnel non trouvé' });
        }
        res.json({ message: 'Personnel supprimé' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
