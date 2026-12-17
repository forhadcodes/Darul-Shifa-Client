import { hashPassword } from 'better-auth/crypto';
import mongoose from 'mongoose';
import { connectDB, disconnectDB } from './config/db.js';
import { Appointment } from './models/Appointment.js';
import { Clinic } from './models/Clinic.js';
import { Department } from './models/Department.js';
import { Review } from './models/Review.js';
import { Slot } from './models/Slot.js';
import { User } from './models/User.js';

type SeedUser = {
  name: string;
  email: string;
  password: string;
  role: 'admin' | 'operator' | 'user';
  phone: string;
  bio: string;
  department?: string;
  specialtyTags?: string[];
  city?: string;
  consultationFee?: number;
  clinicAffiliation?: string;
  registrationNumber?: string;
  licenseDocUrl?: string;
  rating?: number;
};

const dateAfter = (days: number): string => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};

const avatar = (n: number): string => `https://i.pravatar.cc/150?img=${n}`;
const license = (reg: string): string => `https://res.cloudinary.com/darul-shifa/image/upload/licenses/${reg}.pdf`;

const departmentSeed = [
  { name: 'Cardiology', description: 'Heart and cardiovascular care', icon: 'HeartPulse' },
  { name: 'Neurology', description: 'Brain and nervous system care', icon: 'Brain' },
  { name: 'Pediatrics', description: 'Child health and development', icon: 'Baby' },
  { name: 'Dermatology', description: 'Skin, hair and nail care', icon: 'Sparkles' },
  { name: 'Orthopedics', description: 'Bones, joints and spine', icon: 'Bone' },
  { name: 'General Medicine', description: 'Primary care and diagnosis', icon: 'Stethoscope' },
];

const clinics = [
  { name: 'Square Hospital', address: '18/F, Bir Sreshtha Shaheed Sepoy Mohammad Mostofe Kamal Street, Dhaka 1206', city: 'Dhaka', phone: '+8802 5566 0000', diagnosticServices: ['Cardiology', 'Radiology', 'Pathology'] },
  { name: 'Apollo Hospital Dhaka', address: 'Plot 81, Road 9, Banani, Dhaka 1213', city: 'Dhaka', phone: '+8802 9899 0000', diagnosticServices: ['Neurology', 'MRI', 'CT Scan'] },
  { name: 'Labaid Specialized Hospital', address: 'House 1, Road 4, Dhanmondi, Dhaka 1205', city: 'Dhaka', phone: '+8802 9678 0000', diagnosticServices: ['Orthopedics', 'Cardiology', 'Ultrasound'] },
  { name: 'United Hospital', address: 'Plot 15, Road 71, Gulshan I, Dhaka 1212', city: 'Dhaka', phone: '+8802 9888 0000', diagnosticServices: ['Pediatrics', 'Dermatology', 'Pathology'] },
  { name: 'Popular Diagnostic Center', address: 'House 16, Road 12, Dhanmondi, Dhaka 1209', city: 'Dhaka', phone: '+8802 9666 0000', diagnosticServices: ['General Medicine', 'X-Ray', 'Blood Test'] },
];

const admin: SeedUser = {
  name: 'Darul Shifa Admin',
  email: 'admin@darulshifa.com',
  password: 'Admin@1234',
  role: 'admin',
  phone: '+8801700000001',
  bio: 'Platform administrator for Darul Shifa Doctor Portal.',
};

const testOperator: SeedUser = {
  name: 'Dr. Ayesha Rahman',
  email: 'doctor@darulshifa.com',
  password: 'Doctor@1234',
  role: 'operator',
  phone: '+8801700000002',
  bio: 'Senior cardiologist with 12 years of experience in Dhaka.',
  department: 'Cardiology',
  specialtyTags: ['Cardiology', 'Hypertension', 'ECG'],
  city: 'Dhaka',
  consultationFee: 1200,
  clinicAffiliation: 'Square Hospital',
  registrationNumber: 'BMDC-A-12485',
  licenseDocUrl: license('BMDC-A-12485'),
  rating: 4.9,
};

const patient: SeedUser = {
  name: 'Rahim Uddin',
  email: 'patient@darulshifa.com',
  password: 'Patient@1234',
  role: 'user',
  phone: '+8801700000003',
  bio: 'Verified patient account for testing the booking flow.',
};

const doctors: SeedUser[] = [
  { name: 'Dr. Kamal Hossain', email: 'kamal.hossain@darulshifa.com', password: 'Doctor@1234', role: 'operator', phone: '+8801710000001', bio: 'Interventional cardiologist trained at Dhaka Medical College.', department: 'Cardiology', specialtyTags: ['Cardiology', 'Angioplasty'], city: 'Dhaka', consultationFee: 1500, clinicAffiliation: 'Labaid Specialized Hospital', registrationNumber: 'BMDC-A-13502', licenseDocUrl: license('BMDC-A-13502'), rating: 4.8 },
  { name: 'Dr. Farhana Islam', email: 'farhana.islam@darulshifa.com', password: 'Doctor@1234', role: 'operator', phone: '+8801710000002', bio: 'Neurologist focused on stroke rehabilitation and epilepsy.', department: 'Neurology', specialtyTags: ['Neurology', 'Epilepsy'], city: 'Dhaka', consultationFee: 1800, clinicAffiliation: 'Apollo Hospital Dhaka', registrationNumber: 'BMDC-A-14760', licenseDocUrl: license('BMDC-A-14760'), rating: 4.9 },
  { name: 'Dr. Rafiqul Islam', email: 'rafiqul.islam@darulshifa.com', password: 'Doctor@1234', role: 'operator', phone: '+8801710000003', bio: 'Consultant neurologist with a special interest in headaches.', department: 'Neurology', specialtyTags: ['Neurology', 'Headache'], city: 'Dhaka', consultationFee: 1400, clinicAffiliation: 'United Hospital', registrationNumber: 'BMDC-A-11890', licenseDocUrl: license('BMDC-A-11890'), rating: 4.7 },
  { name: 'Dr. Nasreen Akter', email: 'nasreen.akter@darulshifa.com', password: 'Doctor@1234', role: 'operator', phone: '+8801710000004', bio: 'Pediatrician dedicated to child nutrition and vaccination.', department: 'Pediatrics', specialtyTags: ['Pediatrics', 'Vaccination'], city: 'Dhaka', consultationFee: 800, clinicAffiliation: 'Dhaka Medical College Hospital', registrationNumber: 'BMDC-A-15234', licenseDocUrl: license('BMDC-A-15234'), rating: 4.8 },
  { name: 'Dr. Jahangir Alam', email: 'jahangir.alam@darulshifa.com', password: 'Doctor@1234', role: 'operator', phone: '+8801710000005', bio: 'General pediatrician treating respiratory and allergy cases.', department: 'Pediatrics', specialtyTags: ['Pediatrics', 'Asthma'], city: 'Dhaka', consultationFee: 900, clinicAffiliation: 'Popular Diagnostic Center', registrationNumber: 'BMDC-A-12945', licenseDocUrl: license('BMDC-A-12945'), rating: 4.6 },
  { name: 'Dr. Sabina Yeasmin', email: 'sabina.yeasmin@darulshifa.com', password: 'Doctor@1234', role: 'operator', phone: '+8801710000006', bio: 'Dermatologist specializing in acne and chronic skin conditions.', department: 'Dermatology', specialtyTags: ['Dermatology', 'Acne'], city: 'Dhaka', consultationFee: 1000, clinicAffiliation: 'Square Hospital', registrationNumber: 'BMDC-A-16012', licenseDocUrl: license('BMDC-A-16012'), rating: 4.7 },
  { name: 'Dr. Tanvir Ahmed', email: 'tanvir.ahmed@darulshifa.com', password: 'Doctor@1234', role: 'operator', phone: '+8801710000007', bio: 'Consultant dermatologist with laser therapy experience.', department: 'Dermatology', specialtyTags: ['Dermatology', 'Laser'], city: 'Dhaka', consultationFee: 1100, clinicAffiliation: 'Ibn Sina Diagnostic Center', registrationNumber: 'BMDC-A-13876', licenseDocUrl: license('BMDC-A-13876'), rating: 4.5 },
  { name: 'Dr. Mahmudul Hasan', email: 'mahmudul.hasan@darulshifa.com', password: 'Doctor@1234', role: 'operator', phone: '+8801710000008', bio: 'Orthopedic surgeon specializing in sports injuries.', department: 'Orthopedics', specialtyTags: ['Orthopedics', 'Sports Injury'], city: 'Dhaka', consultationFee: 1300, clinicAffiliation: 'Labaid Specialized Hospital', registrationNumber: 'BMDC-A-14567', licenseDocUrl: license('BMDC-A-14567'), rating: 4.8 },
  { name: 'Dr. Sharifuzzaman', email: 'sharifuzzaman@darulshifa.com', password: 'Doctor@1234', role: 'operator', phone: '+8801710000009', bio: 'Spine specialist with 15 years of surgical experience.', department: 'Orthopedics', specialtyTags: ['Orthopedics', 'Spine'], city: 'Dhaka', consultationFee: 1200, clinicAffiliation: 'United Hospital', registrationNumber: 'BMDC-A-11234', licenseDocUrl: license('BMDC-A-11234'), rating: 4.6 },
  { name: 'Dr. Rehana Parvin', email: 'rehana.parvin@darulshifa.com', password: 'Doctor@1234', role: 'operator', phone: '+8801710000010', bio: 'Internal medicine physician focused on diabetes care.', department: 'General Medicine', specialtyTags: ['General Medicine', 'Diabetes'], city: 'Dhaka', consultationFee: 700, clinicAffiliation: 'Dhaka Medical College Hospital', registrationNumber: 'BMDC-A-15678', licenseDocUrl: license('BMDC-A-15678'), rating: 4.7 },
  { name: 'Dr. Imran Hossain', email: 'imran.hossain@darulshifa.com', password: 'Doctor@1234', role: 'operator', phone: '+8801710000011', bio: 'Family physician providing preventive health checkups.', department: 'General Medicine', specialtyTags: ['General Medicine', 'Checkup'], city: 'Dhaka', consultationFee: 750, clinicAffiliation: 'Popular Diagnostic Center', registrationNumber: 'BMDC-A-14321', licenseDocUrl: license('BMDC-A-14321'), rating: 4.5 },
  { name: 'Dr. Salma Chowdhury', email: 'salma.chowdhury@darulshifa.com', password: 'Doctor@1234', role: 'operator', phone: '+8801710000012', bio: 'Cardiologist with expertise in heart failure management.', department: 'Cardiology', specialtyTags: ['Cardiology', 'Heart Failure'], city: 'Dhaka', consultationFee: 1350, clinicAffiliation: 'Apollo Hospital Dhaka', registrationNumber: 'BMDC-A-15091', licenseDocUrl: license('BMDC-A-15091'), rating: 4.8 },
];

const testimonials = [
  'Very attentive doctor and the booking process was smooth.',
  'Got my prescription online within minutes. Highly recommended.',
  'The slot system saved me a long wait at the clinic.',
  'Professional guidance and clear explanation of my symptoms.',
];

async function createCredentialUser(seed: SeedUser, index: number) {
  const user = await User.create({
    ...seed,
    emailVerified: true,
    image: avatar(index),
    isVerified: seed.role === 'operator' ? true : false,
    isSuspended: false,
  });

  // Better Auth `account` collection: credential provider with a valid password hash.
  await mongoose.connection.collection('account').insertOne({
    accountId: String(user._id),
    providerId: 'credential',
    userId: user._id,
    password: await hashPassword(seed.password),
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  return user;
}

async function seedDatabase(): Promise<void> {
  await connectDB();
  const db = mongoose.connection;

  await Promise.all([
    User.deleteMany({}),
    Appointment.deleteMany({}),
    Review.deleteMany({}),
    Slot.deleteMany({}),
    Department.deleteMany({}),
    Clinic.deleteMany({}),
    db.collection('account').deleteMany({}),
    db.collection('session').deleteMany({}),
  ]);

  const adminUser = await createCredentialUser(admin, 1);
  const patientUser = await createCredentialUser(patient, 2);
  const operatorUser = await createCredentialUser(testOperator, 3);

  await Department.create(departmentSeed);
  await Clinic.create(clinics);

  const doctorUsers: mongoose.Document[] = [operatorUser];
  for (let i = 0; i < doctors.length; i += 1) {
    doctorUsers.push(await createCredentialUser(doctors[i], i + 4));
  }

  const slots = [];
  const doctorDocs = doctorUsers.slice(0, 13);
  for (const doctor of doctorDocs) {
    const d = doctor as unknown as { name: string; clinicAffiliation: string; consultationFee: number; department: string };
    for (let day = 1; day <= 3; day += 1) {
      for (const [startTime, endTime] of [['09:00', '09:30'], ['11:00', '11:30'], ['16:00', '16:30']]) {
        slots.push({
          doctorId: doctor._id,
          doctorName: d.name,
          clinicAffiliation: d.clinicAffiliation,
          date: dateAfter(day),
          startTime,
          endTime,
          fee: d.consultationFee,
          mode: day === 2 ? 'Online' : 'In-Person',
          status: 'available',
        });
      }
    }
  }
  const createdSlots = await Slot.create(slots);

  let reviewCount = 0;
  for (let i = 0; i < doctorDocs.length; i += 1) {
    const doctor = doctorDocs[i];
    const d = doctor as unknown as { consultationFee: number; name: string };
    const slot = createdSlots[i * 3];
    const appointment = await Appointment.create({
      patientId: patientUser._id,
      doctorId: doctor._id,
      slotId: slot._id,
      date: (slot as unknown as { date: string }).date,
      timeSlot: `${(slot as unknown as { startTime: string }).startTime} - ${(slot as unknown as { endTime: string }).endTime}`,
      fee: d.consultationFee,
      mode: (slot as unknown as { mode: string }).mode,
      symptoms: 'Follow-up consultation',
      status: 'Completed',
      attendance: 'Present',
      paymentStatus: 'Paid',
    });
    await Review.create({
      patientId: patientUser._id,
      doctorId: doctor._id,
      appointmentId: appointment._id,
      rating: (i % 2 === 0 ? 5 : 4),
      comment: testimonials[i % testimonials.length],
    });
    reviewCount += 1;
  }

  console.log('Seed complete:');
  console.log(`  admins=${adminUser.role} operator=${operatorUser.role} patient=${patientUser.role}`);
  console.log(`  users=${await User.countDocuments()}`);
  console.log(`  departments=${departmentSeed.length}`);
  console.log(`  clinics=${await Clinic.countDocuments()}`);
  console.log(`  doctors=${doctorDocs.length}`);
  console.log(`  slots=${createdSlots.length}`);
  console.log(`  appointments/reviews=${reviewCount}`);
  console.log('  credentials: admin@darulshifa.com/Admin@1234, doctor@darulshifa.com/Doctor@1234, patient@darulshifa.com/Patient@1234');
}

seedDatabase()
  .catch((err: unknown) => {
    console.error('Seed failed:', err);
    process.exitCode = 1;
  })
  .finally(() => disconnectDB());
