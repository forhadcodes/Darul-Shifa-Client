import type { Mode } from '@darul-shifa/shared';
import { hashPassword } from 'better-auth/crypto';
import { ObjectId } from 'mongodb';
import { connectDB, disconnectDB } from './config/db.ts';
import { collections } from './db/collections.ts';
import type { AppointmentDoc, ReviewDoc, SlotDoc } from './types/index.ts';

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

type DoctorInfo = {
  id: ObjectId;
  name: string;
  clinicAffiliation: string;
  consultationFee: number;
  department: string;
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

async function createCredentialUser(seed: SeedUser, index: number, now: Date): Promise<ObjectId> {
  const _id = new ObjectId();

  await collections.users().insertOne({
    _id,
    name: seed.name,
    email: seed.email,
    emailVerified: true,
    image: avatar(index),
    role: seed.role,
    phone: seed.phone,
    bio: seed.bio,
    isVerified: seed.role === 'operator',
    isSuspended: false,
    wishlist: [],
    department: seed.department,
    specialtyTags: seed.specialtyTags ?? [],
    city: seed.city,
    consultationFee: seed.consultationFee ?? 0,
    clinicAffiliation: seed.clinicAffiliation,
    registrationNumber: seed.registrationNumber,
    licenseDocUrl: seed.licenseDocUrl,
    rating: seed.rating ?? 5,
    createdAt: now,
    updatedAt: now,
  });

  // Better Auth `account` collection: credential provider with a valid password hash.
  await collections.accounts().insertOne({
    accountId: String(_id),
    providerId: 'credential',
    userId: _id,
    password: await hashPassword(seed.password),
    createdAt: now,
    updatedAt: now,
  });

  return _id;
}

async function seedDatabase(): Promise<void> {
  await connectDB();
  const now = new Date();

  await Promise.all([
    collections.users().deleteMany({}),
    collections.appointments().deleteMany({}),
    collections.reviews().deleteMany({}),
    collections.slots().deleteMany({}),
    collections.departments().deleteMany({}),
    collections.clinics().deleteMany({}),
    collections.accounts().deleteMany({}),
    collections.sessions().deleteMany({}),
  ]);

  await collections.departments().insertMany(
    departmentSeed.map((d) => ({ ...d, isActive: true, createdAt: now, updatedAt: now })),
  );
  await collections.clinics().insertMany(
    clinics.map((c) => ({ ...c, isPartner: true, createdAt: now, updatedAt: now })),
  );

  await createCredentialUser(admin, 1, now);
  const patientId = await createCredentialUser(patient, 2, now);
  const operatorId = await createCredentialUser(testOperator, 3, now);

  const doctorUsers: DoctorInfo[] = [
    {
      id: operatorId,
      name: testOperator.name,
      clinicAffiliation: testOperator.clinicAffiliation ?? 'Square Hospital',
      consultationFee: testOperator.consultationFee ?? 0,
      department: testOperator.department ?? 'Cardiology',
    },
  ];
  for (let i = 0; i < doctors.length; i += 1) {
    const doctor = doctors[i];
    doctorUsers.push({
      id: await createCredentialUser(doctor, i + 4, now),
      name: doctor.name,
      clinicAffiliation: doctor.clinicAffiliation ?? 'Square Hospital',
      consultationFee: doctor.consultationFee ?? 0,
      department: doctor.department ?? 'General Medicine',
    });
  }

  const slotDocs: SlotDoc[] = [];
  for (const doctor of doctorUsers) {
    for (let day = 1; day <= 3; day += 1) {
      for (const [startTime, endTime] of [['09:00', '09:30'], ['11:00', '11:30'], ['16:00', '16:30']]) {
        slotDocs.push({
          _id: new ObjectId(),
          doctorId: doctor.id,
          doctorName: doctor.name,
          clinicAffiliation: doctor.clinicAffiliation,
          date: dateAfter(day),
          startTime,
          endTime,
          fee: doctor.consultationFee,
          mode: (day === 2 ? 'Online' : 'In-Person') as Mode,
          status: 'available',
          createdAt: now,
          updatedAt: now,
        });
      }
    }
  }
  await collections.slots().insertMany(slotDocs);

  let reviewCount = 0;
  for (let i = 0; i < doctorUsers.length; i += 1) {
    const doctor = doctorUsers[i];
    const slot = slotDocs[i * 3];
    const appointmentId = new ObjectId();

    const appointment: AppointmentDoc = {
      _id: appointmentId,
      patientId,
      doctorId: doctor.id,
      slotId: slot._id as ObjectId,
      date: slot.date,
      timeSlot: `${slot.startTime} - ${slot.endTime}`,
      fee: doctor.consultationFee,
      mode: slot.mode,
      symptoms: 'Follow-up consultation',
      status: 'Completed',
      attendance: 'Present',
      paymentStatus: 'Paid',
      createdAt: now,
      updatedAt: now,
    };
    await collections.appointments().insertOne(appointment);

    const review: ReviewDoc = {
      patientId,
      doctorId: doctor.id,
      appointmentId,
      rating: i % 2 === 0 ? 5 : 4,
      comment: testimonials[i % testimonials.length],
      createdAt: now,
      updatedAt: now,
    };
    await collections.reviews().insertOne(review);
    reviewCount += 1;
  }

  console.log('Seed complete:');
  console.log(`  users=${await collections.users().countDocuments()}`);
  console.log(`  departments=${departmentSeed.length}`);
  console.log(`  clinics=${await collections.clinics().countDocuments()}`);
  console.log(`  doctors=${doctorUsers.length}`);
  console.log(`  slots=${slotDocs.length}`);
  console.log(`  appointments/reviews=${reviewCount}`);
  console.log('  credentials: admin@darulshifa.com/Admin@1234, doctor@darulshifa.com/Doctor@1234, patient@darulshifa.com/Patient@1234');
}

seedDatabase()
  .catch((err: unknown) => {
    console.error('Seed failed:', err);
    process.exitCode = 1;
  })
  .finally(() => disconnectDB());
