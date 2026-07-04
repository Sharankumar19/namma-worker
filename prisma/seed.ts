import { PrismaClient, UserRole, WorkerCategory, JobStatus, ApplicationStatus } from '../lib/generated/prisma';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

// Locations in Tamil Nadu
const locations = [
  'Madurai',
  'Chennai',
  'Trichy',
  'Coimbatore',
  'Salem',
  'Tirunelveli',
  'Vellore',
  'Dindigul',
  'Thanjavur',
  'Erode',
];

// Worker categories
const categories = Object.values(WorkerCategory);

// Tamil names for vendors
const vendorNames = [
  { name: 'Raj Builders', contact: 'Rajesh Kumar' },
  { name: 'Sri Construction', contact: 'Srinivasan' },
  { name: 'Tamil Builders', contact: 'Tamilarasan' },
  { name: 'Madurai Contractors', contact: 'Murugan' },
  { name: 'South India Projects', contact: 'Karthik' },
];

// Tamil names for workers
const workerNames = [
  { name: 'Kumar', skill: WorkerCategory.MASON },
  { name: 'Velu', skill: WorkerCategory.ELECTRICIAN },
  { name: 'Murugan', skill: WorkerCategory.PLUMBER },
  { name: 'Raja', skill: WorkerCategory.PAINTER },
  { name: 'Muthu', skill: WorkerCategory.BUILDING_HELPER },
  { name: 'Siva', skill: WorkerCategory.CARPENTER },
  { name: 'Anbu', skill: WorkerCategory.WELDER },
  { name: 'Bala', skill: WorkerCategory.CLEANER },
  { name: 'Dass', skill: WorkerCategory.DRIVER },
  { name: 'Selvam', skill: WorkerCategory.MASON },
  { name: 'Pandian', skill: WorkerCategory.ELECTRICIAN },
  { name: 'Vijay', skill: WorkerCategory.PLUMBER },
  { name: 'Prabhu', skill: WorkerCategory.PAINTER },
  { name: 'Guna', skill: WorkerCategory.BUILDING_HELPER },
  { name: 'Mani', skill: WorkerCategory.CARPENTER },
  { name: 'Ram', skill: WorkerCategory.WELDER },
  { name: 'Senthil', skill: WorkerCategory.CLEANER },
  { name: 'Gopi', skill: WorkerCategory.DRIVER },
  { name: 'Kannan', skill: WorkerCategory.MASON },
  { name: 'Arun', skill: WorkerCategory.ELECTRICIAN },
];

// Job titles templates
const jobTemplates = [
  { title: 'Need {count} Building Helpers for Construction', category: WorkerCategory.BUILDING_HELPER, salary: 800 },
  { title: 'Urgent Requirement: {count} Skilled Masons', category: WorkerCategory.MASON, salary: 1200 },
  { title: 'Hiring {count} Experienced Electricians', category: WorkerCategory.ELECTRICIAN, salary: 1800 },
  { title: '{count} Plumbers Required for New Project', category: WorkerCategory.PLUMBER, salary: 1500 },
  { title: 'Painting Work - Need {count} Painters', category: WorkerCategory.PAINTER, salary: 1400 },
  { title: 'Carpentry Work Available - {count} Positions', category: WorkerCategory.CARPENTER, salary: 1600 },
  { title: 'Welding Project - Hiring {count} Welders', category: WorkerCategory.WELDER, salary: 2000 },
  { title: 'Cleaning Staff Required - {count} Workers', category: WorkerCategory.CLEANER, salary: 700 },
  { title: '{count} Drivers Needed for Logistics', category: WorkerCategory.DRIVER, salary: 1200 },
  { title: 'General Construction Work - {count} Helpers', category: WorkerCategory.BUILDING_HELPER, salary: 850 },
  { title: 'Building Foundation Work - {count} Masons', category: WorkerCategory.MASON, salary: 1300 },
  { title: 'Electrical Wiring Project - {count} Electricians', category: WorkerCategory.ELECTRICIAN, salary: 1900 },
  { title: 'Bathroom Fitting - {count} Plumbers', category: WorkerCategory.PLUMBER, salary: 1600 },
  { title: 'Interior Painting - {count} Painters', category: WorkerCategory.PAINTER, salary: 1350 },
  { title: 'Furniture Making - {count} Carpenters', category: WorkerCategory.CARPENTER, salary: 1700 },
  { title: 'Metal Fabrication - {count} Welders', category: WorkerCategory.WELDER, salary: 2100 },
  { title: 'Office Cleaning - {count} Cleaners', category: WorkerCategory.CLEANER, salary: 750 },
  { title: 'Delivery Drivers Required - {count} Positions', category: WorkerCategory.DRIVER, salary: 1100 },
  { title: 'Site preparation - {count} Helpers Urgently', category: WorkerCategory.BUILDING_HELPER, salary: 900 },
  { title: 'Wall Construction - {count} Expert Masons', category: WorkerCategory.MASON, salary: 1250 },
  { title: 'Industrial Electrical Work - {count} Staff', category: WorkerCategory.ELECTRICIAN, salary: 2200 },
  { title: 'Pipeline Installation - {count} Plumbers', category: WorkerCategory.PLUMBER, salary: 1550 },
  { title: 'Exterior Painting Project - {count} Workers', category: WorkerCategory.PAINTER, salary: 1450 },
  { title: 'Door & Window Installation - {count} Carpenters', category: WorkerCategory.CARPENTER, salary: 1650 },
  { title: 'Steel Structure Work - {count} Welders', category: WorkerCategory.WELDER, salary: 2200 },
];

// Descriptions
const descriptions = [
  'We are a reputed construction company looking for skilled workers. Accommodation and food will be provided. Good working environment with timely salary payment.',
  'Immediate joining required. Workers must have their own tools. Transportation will be arranged from nearest bus stand.',
  'Good salary with overtime pay. Weekly payments available. Experienced workers preferred but freshers also welcome.',
  'Long term project opportunity. Medical insurance covered. Safety equipment provided on site.',
  'Part of a government approved project. ESI and PF benefits available. Must have valid ID proof.',
];

// Work durations
const workDurations = ['15 days', '30 days', '45 days', '2 months', '3 months', '1 week', '10 days'];

// Priority levels
const priorities = ['LOW', 'NORMAL', 'HIGH', 'URGENT'];

async function main() {
  console.log('Starting seed process...');

  // Clear existing data
  await prisma.review.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.message.deleteMany();
  await prisma.conversation.deleteMany();
  await prisma.savedJob.deleteMany();
  await prisma.application.deleteMany();
  await prisma.job.deleteMany();
  await prisma.user.deleteMany();

  console.log('Cleared existing data');

  // Hash password
  const hashedPassword = await bcrypt.hash('password123', 10);

  // Create Vendor Users
  const vendorUsers = [];
  for (let i = 0; i < vendorNames.length; i++) {
    const vendor = vendorNames[i];
    const location = locations[i % locations.length];
    const user = await prisma.user.create({
      data: {
        email: `vendor${i + 1}@nammaworker.com`,
        phone: `98765432${i + 10}`,
        password: hashedPassword,
        name: vendor.name,
        role: UserRole.VENDOR,
        location: location,
        address: `${location} Main Road, ${location} District`,
        isVerified: true,
        rating: 4 + Math.random(),
        totalReviews: Math.floor(Math.random() * 50) + 10,
      },
    });
    vendorUsers.push(user);
    console.log(`Created vendor: ${vendor.name}`);
  }

  // Create Worker Users
  const workerUsers = [];
  for (let i = 0; i < workerNames.length; i++) {
    const worker = workerNames[i];
    const location = locations[i % locations.length];
    const experience = Math.floor(Math.random() * 10) + 1;
    const user = await prisma.user.create({
      data: {
        email: `worker${i + 1}@nammaworker.com`,
        phone: `98765433${i + 10}`,
        password: hashedPassword,
        name: worker.name,
        role: UserRole.WORKER,
        location: location,
        address: `${location} Bus Stand Area, ${location}`,
        category: worker.skill,
        experience: experience,
        skills: JSON.stringify([worker.skill, WorkerCategory.BUILDING_HELPER]),
        isVerified: Math.random() > 0.3,
        rating: 3 + Math.random() * 2,
        totalReviews: Math.floor(Math.random() * 30),
      },
    });
    workerUsers.push(user);
    console.log(`Created worker: ${worker.name}`);
  }

  // Create Jobs
  const createdJobs = [];
  for (let i = 0; i < 50; i++) {
    const template = jobTemplates[i % jobTemplates.length];
    const vendor = vendorUsers[i % vendorUsers.length];
    const location = locations[i % locations.length];
    const workersNeeded = Math.floor(Math.random() * 8) + 1;
    const salaryOffset = Math.floor(Math.random() * 400) - 200;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() + Math.floor(Math.random() * 15));

    const job = await prisma.job.create({
      data: {
        title: template.title.replace('{count}', workersNeeded.toString()),
        category: template.category,
        description: descriptions[i % descriptions.length],
        salary: template.salary + salaryOffset,
        salaryType: 'DAILY',
        location: location,
        address: `Construction Site, ${location} Main Road`,
        phone: vendor.phone,
        workersNeeded: workersNeeded,
        workDuration: workDurations[i % workDurations.length],
        startDate: startDate,
        status: JobStatus.OPEN,
        priority: priorities[i % priorities.length],
        requirements: `Must have experience in ${template.category.toLowerCase()} work. Should be willing to work in shifts.`,
        benefits: 'Accommodation, Food, Transportation',
        vendorId: vendor.id,
      },
    });
    createdJobs.push(job);

    if (i % 10 === 0) {
      console.log(`Created ${i + 1} jobs...`);
    }
  }
  console.log('Created 50 jobs');

  // Create Applications
  let applicationCount = 0;
  for (let i = 0; i < 80; i++) {
    const job = createdJobs[i % createdJobs.length];
    const worker = workerUsers[i % workerUsers.length];

    // Check if application already exists
    const existing = await prisma.application.findUnique({
      where: {
        jobId_workerId: {
          jobId: job.id,
          workerId: worker.id,
        },
      },
    });

    if (!existing) {
      const statusIndex = i % 4;
      const status = [ApplicationStatus.PENDING, ApplicationStatus.ACCEPTED, ApplicationStatus.REJECTED, ApplicationStatus.PENDING][statusIndex];

      await prisma.application.create({
        data: {
          status: status,
          message: `I am interested in this job. I have ${worker.experience || 2} years of experience.`,
          proposedSalary: job.salary + Math.floor(Math.random() * 200),
          experience: `${worker.experience || 2} years in ${job.category.toLowerCase()} work`,
          jobId: job.id,
          workerId: worker.id,
        },
      });
      applicationCount++;
    }
  }
  console.log(`Created ${applicationCount} applications`);

  // Create Saved Jobs
  for (let i = 0; i < 30; i++) {
    const worker = workerUsers[i % workerUsers.length];
    const job = createdJobs[(i + 5) % createdJobs.length];

    try {
      await prisma.savedJob.create({
        data: {
          userId: worker.id,
          jobId: job.id,
        },
      });
    } catch (e) {
      // Ignore duplicate errors
    }
  }
  console.log('Created saved jobs');

  // Create Admin User
  await prisma.user.create({
    data: {
      email: 'admin@nammaworker.com',
      phone: '9876543001',
      password: hashedPassword,
      name: 'Admin',
      role: UserRole.ADMIN,
      location: 'Madurai',
      isVerified: true,
    },
  });
  console.log('Created admin user');

  // Create sample conversations
  for (let i = 0; i < 10; i++) {
    const vendor = vendorUsers[i % vendorUsers.length];
    const worker = workerUsers[i % workerUsers.length];

    const conversation = await prisma.conversation.create({
      data: {
        vendorId: vendor.id,
        workerId: worker.id,
        lastMessage: 'Thank you for your interest in the job.',
        lastMessageAt: new Date(),
      },
    });

    // Create messages for each conversation
    await prisma.message.createMany({
      data: [
        {
          conversationId: conversation.id,
          senderId: worker.id,
          receiverId: vendor.id,
          content: 'Hi, I saw your job posting. Is the position still available?',
          createdAt: new Date(Date.now() - 3600000),
        },
        {
          conversationId: conversation.id,
          senderId: vendor.id,
          receiverId: worker.id,
          content: 'Yes, it is still available. Can you share your experience?',
          createdAt: new Date(Date.now() - 3000000),
        },
        {
          conversationId: conversation.id,
          senderId: worker.id,
          receiverId: vendor.id,
          content: `I have ${worker.experience || 3} years of experience in ${worker.category || 'construction'} work.`,
          createdAt: new Date(Date.now() - 2400000),
        },
        {
          conversationId: conversation.id,
          senderId: vendor.id,
          receiverId: worker.id,
          content: 'Thank you for your interest in the job. Please apply through the app.',
          createdAt: new Date(Date.now() - 1800000),
        },
      ],
    });
  }
  console.log('Created conversations and messages');

  // Create sample notifications
  for (let i = 0; i < 20; i++) {
    const user = i < 10 ? vendorUsers[i % vendorUsers.length] : workerUsers[i % workerUsers.length];
    await prisma.notification.create({
      data: {
        type: ['APPLICATION', 'MESSAGE', 'JOB_UPDATE', 'SYSTEM'][i % 4],
        title: 'New Notification',
        message: 'You have received a new notification regarding your activity.',
        userId: user.id,
        isRead: Math.random() > 0.5,
      },
    });
  }
  console.log('Created notifications');

  console.log('Seed process completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
