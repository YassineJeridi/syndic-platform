import mongoose from 'mongoose';
import { fakerFR } from '@faker-js/faker';
import dotenv from 'dotenv';

import User from './models/User.js';
import Building from './models/Building.js';
import Guardian from './models/Guardian.js';
import Owner from './models/Owner.js';
import Apartment from './models/Apartment.js';
import Charge from './models/Charge.js';
import Payment from './models/Payment.js';
import Staff from './models/Staff.js';

dotenv.config();

const faker = fakerFR;

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ MongoDB connecté avec succès');
    } catch (error) {
        console.error('❌ Erreur de connexion MongoDB:', error.message);
        process.exit(1);
    }
};

const clearCollections = async () => {
    try {
        console.log('\n🔄 Suppression des données existantes...');
        await User.deleteMany({});
        await Building.deleteMany({});
        await Guardian.deleteMany({});
        await Owner.deleteMany({});
        await Apartment.deleteMany({});
        await Charge.deleteMany({});
        await Payment.deleteMany({});
        await Staff.deleteMany({});
        console.log('✅ Collections vidées');
    } catch (error) {
        console.error('❌ Erreur lors de la suppression:', error.message);
    }
};

const seedUsers = async () => {
    try {
        console.log('\n👤 Création des utilisateurs...');
        const adminUser = new User({
            name: 'Administrateur Syndic Manouba',
            email: 'admin@syndic.tn',
            password: 'Admin@123',
            role: 'admin'
        });
        await adminUser.save();
        console.log('✅ Utilisateur admin créé');
        return [adminUser];
    } catch (error) {
        console.error('❌ Erreur lors de la création des utilisateurs:', error.message);
    }
};

const seedBuildings = async () => {
    try {
        console.log('\n🏢 Création des immeubles de Manouba...');
        const buildingsData = [
            {
                name: 'Immeuble Hassan Khaled',
                address: '123 Avenue de la République',
                postal: '2033',
                totalApartments: 16,
                monthlyFee: 180
            },
            {
                name: 'Résidence Al-Khaleej',
                address: '45 Rue Ali Belhouane',
                postal: '2033',
                totalApartments: 20,
                monthlyFee: 200
            },
            {
                name: 'Immeuble Carthage',
                address: '78 Rue du 1er Novembre',
                postal: '2033',
                totalApartments: 12,
                monthlyFee: 160
            },
            {
                name: 'Résidence Manouba',
                address: '92 Boulevard de la Paix',
                postal: '2033',
                totalApartments: 18,
                monthlyFee: 190
            },
            {
                name: 'Immeuble Sidi Aïch',
                address: '15 Rue Habib Bourguiba',
                postal: '2033',
                totalApartments: 14,
                monthlyFee: 170
            }
        ];

        const buildings = [];
        for (const buildingData of buildingsData) {
            const building = new Building({
                name: buildingData.name,
                totalApartments: buildingData.totalApartments,
                monthlyFee: buildingData.monthlyFee,
                address: buildingData.address,
                city: 'Manouba',
                postalCode: buildingData.postal
            });
            await building.save();
            buildings.push(building);
        }
        console.log(`✅ ${buildings.length} immeubles créés`);
        return buildings;
    } catch (error) {
        console.error('❌ Erreur lors de la création des immeubles:', error.message);
    }
};

const seedGuardians = async (buildings) => {
    try {
        console.log('\n🛡️ Création des gardiens assignés...');
        const guardianNames = [
            'Mohamed Saïdi',
            'Ahmed Gharbi',
            'Khalil Ben Salah',
            'Ibrahim Miled',
            'Hamid Chaker'
        ];

        const guardianPhones = [
            '+216 98 765 432',
            '+216 93 456 789',
            '+216 97 654 321',
            '+216 99 876 543',
            '+216 94 567 890'
        ];

        const guardians = [];
        for (let i = 0; i < buildings.length; i++) {
            const guardian = new Guardian({
                name: guardianNames[i],
                phone: guardianPhones[i],
                email: `gardien${i + 1}@manouba-syndic.tn`,
                buildingId: buildings[i]._id
            });
            await guardian.save();
            guardians.push(guardian);
        }
        console.log(`✅ ${guardians.length} gardiens créés (1 par immeuble)`);
        return guardians;
    } catch (error) {
        console.error('❌ Erreur lors de la création des gardiens:', error.message);
    }
};

const seedOwners = async () => {
    try {
        console.log('\n👨‍💼 Création des propriétaires...');
        const ownerFirstNames = [
            'Ahmed', 'Mohamed', 'Ali', 'Karim', 'Hassan', 'Fatima', 'Aïcha',
            'Nour', 'Sara', 'Leïla', 'Zainab', 'Yasmine', 'Ibrahim', 'Khalil',
            'Samir', 'Tariq', 'Walid', 'Adel', 'Riadh', 'Sami', 'Jamal',
            'Nasser', 'Majid', 'Rashid', 'Saïd', 'Jamila', 'Malika', 'Souad',
            'Dina', 'Layla', 'Hana', 'Mona', 'Noura', 'Rania', 'Salma',
            'Fathi', 'Hani', 'Kais', 'Lassad', 'Mesaoud', 'Naïm', 'Ounais',
            'Rachid', 'Sébastien', 'Tunis', 'Unai', 'Vanessa', 'Wallia', 'Youssef',
            'Zahra', 'Abdel', 'Brahim', 'Chokri', 'Damien', 'Elias', 'Farida',
            'Ghazi', 'Hichem', 'Ismail', 'Jalel'
        ];

        const ownerLastNames = [
            'Ben Ali', 'Miled', 'Gharbi', 'Chaker', 'Salah', 'Belhouane',
            'Hamza', 'Zouaoui', 'Mansour', 'Jaballah', 'Rejeb', 'Khouja',
            'Tribia', 'Seffar', 'Bourguiba', 'Nessik'
        ];

        const owners = [];
        // Create exactly 80 owners (matching 80 apartments)
        for (let i = 0; i < 80; i++) {
            const firstName = ownerFirstNames[i % ownerFirstNames.length];
            const lastName = ownerLastNames[i % ownerLastNames.length];

            const initialBalance = faker.number.int({ min: -300, max: 500 });

            const owner = new Owner({
                name: `${firstName} ${lastName}`,
                phone: '+216 ' + faker.number.int({ min: 20000000, max: 99999999 }),
                email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@email.tn`,
                address: `${faker.number.int({ min: 1, max: 200 })} Rue ${faker.word.noun()}, Manouba`,
                balance: initialBalance
            });
            await owner.save();
            owners.push(owner);
        }
        console.log(`✅ ${owners.length} propriétaires créés`);
        return owners;
    } catch (error) {
        console.error('❌ Erreur lors de la création des propriétaires:', error.message);
    }
};

const seedApartments = async (buildings, owners) => {
    try {
        console.log('\n🏠 Création des appartements (ALL ASSIGNED TO OWNERS)...');
        const types = ['Studio', 'S+1', 'S+2', 'S+3'];
        const apartments = [];
        let ownerIndex = 0;

        for (const building of buildings) {
            for (let i = 0; i < building.totalApartments; i++) {
                const floor = Math.floor(i / 4);
                const unitInFloor = (i % 4) + 1;
                const apartmentNumber = `${floor}${String(unitInFloor).padStart(2, '0')}`;

                // ALL APARTMENTS ARE OCCUPÉ AND HAVE OWNERS
                const assignedOwner = owners[ownerIndex]._id;
                ownerIndex++;

                const apartment = new Apartment({
                    buildingId: building._id,
                    apartmentNumber,
                    floor,
                    type: types[Math.floor(Math.random() * types.length)],
                    area: faker.number.int({ min: 50, max: 180 }),
                    status: 'Occupé',
                    ownerId: assignedOwner
                });

                await apartment.save();
                apartments.push(apartment);
            }
        }

        console.log(`✅ ${apartments.length} appartements créés (TOUS OCCUPÉS)`);
        console.log(`   ✓ Tous les propriétaires sont assignés`);
        return apartments;
    } catch (error) {
        console.error('❌ Erreur lors de la création des appartements:', error.message);
    }
};

const seedCharges = async (buildings) => {
    try {
        console.log('\n💳 Création des charges...');
        const chargesData = [
            { name: 'Eau', type: 'Fixe', category: 'Services', amount: 25, day: 5 },
            { name: 'Électricité', type: 'Fixe', category: 'Services', amount: 40, day: 5 },
            { name: 'Gaz', type: 'Fixe', category: 'Services', amount: 15, day: 5 },
            { name: 'Nettoyage', type: 'Fixe', category: 'Entretien', amount: 35, day: 10 },
            { name: 'Ascenseur', type: 'Fixe', category: 'Entretien', amount: 20, day: 10 },
            { name: 'Éclairage commun', type: 'Fixe', category: 'Services', amount: 12, day: 10 },
            { name: 'Maintenance', type: 'Variable', category: 'Réparation', amount: 50 },
            { name: 'Réparations', type: 'Variable', category: 'Réparation', amount: 100 },
            { name: 'Vidéosurveillance', type: 'Variable', category: 'Services', amount: 30 },
            { name: 'Jardinage', type: 'Variable', category: 'Entretien', amount: 40 }
        ];

        const charges = [];
        for (const building of buildings) {
            for (const chargeData of chargesData) {
                const charge = new Charge({
                    buildingId: building._id,
                    name: chargeData.name,
                    description: `Charge ${chargeData.type === 'Fixe' ? 'fixe' : 'variable'} - ${chargeData.name}`,
                    amount: chargeData.amount,
                    type: chargeData.type,
                    category: chargeData.category,
                    fixedDate: chargeData.type === 'Fixe' ? new Date(2025, 0, chargeData.day) : null
                });
                await charge.save();
                charges.push(charge);
            }
        }
        console.log(`✅ ${charges.length} charges créées`);
        return charges;
    } catch (error) {
        console.error('❌ Erreur lors de la création des charges:', error.message);
    }
};

const seedPayments = async (apartments, buildings) => {
    try {
        console.log('\n💰 Création des paiements 2025...');
        const paymentMethods = ['Espèces', 'Virement', 'Chèque', 'Carte bancaire'];
        const months = [
            'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
            'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
        ];

        const payments = [];

        for (const apartment of apartments) {
            // All apartments have owners now
            const building = buildings.find((b) => b._id.toString() === apartment.buildingId._id.toString());
            const syndicFee = building.monthlyFee;

            for (let monthIndex = 0; monthIndex < 11; monthIndex++) {
                const month = months[monthIndex];
                let amountPaid = syndicFee;
                let status = 'Payé';

                if (monthIndex >= 9) {
                    if (Math.random() > 0.6) {
                        amountPaid = 0;
                        status = 'En attente';
                    } else if (Math.random() > 0.7) {
                        amountPaid = syndicFee * 0.5;
                        status = 'Partiel';
                    }
                } else if (monthIndex < 10 && Math.random() > 0.85) {
                    amountPaid = syndicFee * 0.8;
                    status = 'En retard';
                }

                const payment = new Payment({
                    apartmentId: apartment._id,
                    totalDue: syndicFee,
                    amountPaid,
                    balance: amountPaid - syndicFee,
                    status,
                    paymentMethod: paymentMethods[Math.floor(Math.random() * paymentMethods.length)],
                    paymentDate: amountPaid > 0 ? new Date(2025, monthIndex, Math.floor(Math.random() * 28) + 1) : null,
                    paymentType: 'Frais mensuels',
                    month,
                    year: 2025
                });
                await payment.save();
                payments.push(payment);
            }
        }

        console.log(`✅ ${payments.length} paiements créés`);
        return payments;
    } catch (error) {
        console.error('❌ Erreur lors de la création des paiements:', error.message);
    }
};

const seedStaff = async (buildings) => {
    try {
        console.log('\n👨‍🔧 Création du personnel...');
        const staffRoles = [
            { name: 'Mohamed Trabelsi', role: 'Électricien' },
            { name: 'Ali Ben Hmida', role: 'Plombier' },
            { name: 'Fatima Saïdi', role: 'Femme de ménage' },
            { name: 'Ibrahim Khouja', role: 'Gardien' },
            { name: 'Karim Ben Salah', role: 'Électricien' },
            { name: 'Hamid Miled', role: 'Plombier' },
            { name: 'Souad Gharbi', role: 'Femme de ménage' },
            { name: 'Rashid Mansour', role: 'Autres' },
            { name: 'Amira Zouaoui', role: 'Femme de ménage' },
            { name: 'Sami Rejeb', role: 'Électricien' }
        ];

        const staffList = [];
        for (let i = 0; i < 15; i++) {
            const staffData = staffRoles[i % staffRoles.length];
            const building = buildings[Math.floor(Math.random() * buildings.length)];
            const phone = '+216 ' + faker.number.int({ min: 20000000, max: 99999999 });

            const staff = new Staff({
                name: staffData.name,
                phone,
                email: `${staffData.name.toLowerCase().replace(/ /g, '.')}@manouba-syndic.tn`,
                role: staffData.role,
                buildingId: building._id
            });
            await staff.save();
            staffList.push(staff);
        }
        console.log(`✅ ${staffList.length} personnels créés`);
        return staffList;
    } catch (error) {
        console.error('❌ Erreur lors de la création du personnel:', error.message);
    }
};

const seedDatabase = async () => {
    try {
        console.log('\n╔═══════════════════════════════════════════════╗');
        console.log('║   🌱 SEEDING DATABASE - SYNDIC MANOUBA 2025   ║');
        console.log('║       (ALL OWNERS ASSIGNED TO APARTMENTS)     ║');
        console.log('╚═══════════════════════════════════════════════╝\n');

        await connectDB();
        await clearCollections();

        const users = await seedUsers();
        const buildings = await seedBuildings();
        const guardians = await seedGuardians(buildings);
        const owners = await seedOwners();
        const apartments = await seedApartments(buildings, owners);
        const charges = await seedCharges(buildings);
        const payments = await seedPayments(apartments, buildings);
        const staff = await seedStaff(buildings);

        console.log('\n╔═══════════════════════════════════════════════╗');
        console.log('║      ✅ SEEDING TERMINÉ AVEC SUCCÈS           ║');
        console.log('╚═══════════════════════════════════════════════╝\n');

        console.log('📊 Résumé des données créées:');
        console.log(`   • ${users.length} utilisateur`);
        console.log(`   • ${buildings.length} immeubles`);
        console.log(`   • ${guardians.length} gardiens (1 par immeuble)`);
        console.log(`   • ${owners.length} propriétaires`);
        console.log(`   • ${apartments.length} appartements`);
        console.log(`   • ${charges.length} charges`);
        console.log(`   • ${payments.length} paiements`);
        console.log(`   • ${staff.length} personnels\n`);

        console.log('✅ VÉRIFICATION IMPORTANTE:');
        console.log(`   ✓ Tous les ${apartments.length} appartements sont Occupés`);
        console.log(`   ✓ Tous les propriétaires sont assignés à un appartement`);
        console.log(`   ✓ Tous les gardiens sont assignés à un immeuble\n`);

        console.log('💰 Statistiques financières:');
        const totalBalance = owners.reduce((sum, o) => sum + o.balance, 0);
        const positiveBalance = owners.filter((o) => o.balance > 0).length;
        const negativeBalance = owners.filter((o) => o.balance < 0).length;
        console.log(`   • Solde total: ${totalBalance} TND`);
        console.log(`   • En crédit: ${positiveBalance}`);
        console.log(`   • En retard: ${negativeBalance}\n`);

        console.log('🔐 Identifiants de connexion:');
        console.log('   Email: admin@syndic.tn');
        console.log('   Mot de passe: Admin@123\n');

        await mongoose.connection.close();
        console.log('✅ Connexion fermée\n');
    } catch (error) {
        console.error('❌ Erreur lors du seeding:', error);
        process.exit(1);
    }
};

seedDatabase();
