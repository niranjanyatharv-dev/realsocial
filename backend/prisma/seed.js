const { PrismaClient } = require('@prisma/client');
const { faker } = require('@faker-js/faker');
const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Database with Realistic Demo Data...');

  // 1. Create 50 Users (Buyers/Brokers)
  const users = [];
  for (let i = 0; i < 50; i++) {
    const isBuyer = faker.datatype.boolean({ probability: 0.8 });
    const user = await prisma.user.create({
      data: {
        role: isBuyer ? 'buyer' : 'broker',
        email: `demo.user${i}@demo.example.com`,
        passwordHash: 'dummyhash',
        phone: faker.phone.number({ style: 'national' }),
        profile: {
          create: {
            firstName: faker.person.firstName(),
            lastName: faker.person.lastName(),
            avatarUrl: faker.image.avatar(),
            bio: 'Demo Account for prototyping',
            location: faker.location.city(),
          }
        }
      }
    });
    users.push(user);
  }
  console.log(`Created ${users.length} Users`);

  // 2. Create 10 Builders
  const builders = [];
  for (let i = 0; i < 10; i++) {
    const builderUser = await prisma.user.create({
      data: {
        role: 'builder',
        email: `demo.builder${i}@demo.example.com`,
        passwordHash: 'dummyhash',
        phone: faker.phone.number({ style: 'national' }),
        profile: {
          create: {
            firstName: faker.person.firstName(),
            lastName: faker.person.lastName(),
            avatarUrl: faker.image.avatar(),
          }
        },
        builder: {
          create: {
            companyName: `${faker.company.name()} Properties (Demo)`,
            establishedYear: faker.number.int({ min: 1980, max: 2022 }),
            reraRegistrationNo: `DEMO-RERA-${faker.string.alphanumeric(6).toUpperCase()}`,
            website: faker.internet.url(),
            verificationStatus: 'verified'
          }
        }
      },
      include: { builder: true }
    });
    builders.push(builderUser);
  }
  console.log(`Created ${builders.length} Builders`);

  // 3. Create 30 Projects
  const projects = [];
  for (let i = 0; i < 30; i++) {
    const randomBuilder = faker.helpers.arrayElement(builders);
    const project = await prisma.project.create({
      data: {
        builderId: randomBuilder.builder.id,
        name: `${faker.word.adjective()} ${faker.helpers.arrayElement(['Heights', 'Residences', 'Valley', 'Greens'])} (Demo Project)`,
        description: faker.lorem.paragraph(),
        address: faker.location.streetAddress(),
        city: faker.location.city(),
        state: faker.location.state(),
        reraId: `PRJ-DEMO-${faker.string.alphanumeric(6).toUpperCase()}`,
        status: faker.helpers.arrayElement(['under_construction', 'ready_to_move', 'new_launch']),
        verificationStatus: 'verified',
        launchDate: faker.date.past(),
        possessionDate: faker.date.future()
      }
    });
    projects.push(project);
  }
  console.log(`Created ${projects.length} Projects`);

  // 4. Create 100 Properties
  const properties = [];
  for (let i = 0; i < 100; i++) {
    const randomProject = faker.helpers.arrayElement(projects);
    const randomBuilder = builders.find(b => b.builder.id === randomProject.builderId);
    
    const property = await prisma.property.create({
      data: {
        projectId: randomProject.id,
        ownerId: randomBuilder.id, // Builder owns the property listing
        title: `${faker.number.int({ min: 1, max: 4 })} BHK Premium Apartment in ${randomProject.name}`,
        description: faker.lorem.sentences(2),
        propertyType: 'apartment',
        status: 'available',
        price: faker.number.int({ min: 4000000, max: 25000000 }), // 40L to 2.5Cr
        areaSqft: faker.number.int({ min: 600, max: 2500 }),
        bedrooms: faker.number.int({ min: 1, max: 4 }),
        bathrooms: faker.number.int({ min: 1, max: 4 }),
        verificationStatus: 'verified'
      }
    });
    properties.push(property);
  }
  console.log(`Created ${properties.length} Properties`);

  // 5. Create 100+ Posts
  const posts = [];
  for (let i = 0; i < 110; i++) {
    const isBuilderPost = faker.datatype.boolean();
    const randomAuthor = faker.helpers.arrayElement(isBuilderPost ? builders : users);
    
    let content = isBuilderPost 
      ? `Check out our new demo project launch! ${faker.lorem.sentence()}`
      : `Just visited a property. ${faker.lorem.sentence()}`;
    
    const post = await prisma.post.create({
      data: {
        authorId: randomAuthor.id,
        content: content,
        postType: isBuilderPost ? 'project_launch' : 'update',
        relatedProjectId: isBuilderPost ? faker.helpers.arrayElement(projects).id : null
      }
    });
    posts.push(post);
  }
  console.log(`Created ${posts.length} Posts`);

  // 6. Create Leads & Site Visits
  for (let i = 0; i < 40; i++) {
    const randomBuyer = faker.helpers.arrayElement(users);
    const randomProject = faker.helpers.arrayElement(projects);
    const builderUser = builders.find(b => b.builder.id === randomProject.builderId);
    
    await prisma.lead.create({
      data: {
        buyerId: randomBuyer.id,
        assignedTo: builderUser.id,
        projectId: randomProject.id,
        status: faker.helpers.arrayElement(['new', 'contacted', 'site_visited', 'negotiation']),
        aiScore: String(faker.number.int({ min: 50, max: 99 })),
        siteVisits: {
          create: [
            {
              scheduledAt: faker.date.soon(),
              status: faker.helpers.arrayElement(['pending', 'completed'])
            }
          ]
        }
      }
    });
  }
  console.log('Created Leads and Site Visits');

  // 7. Create Comments/Reviews
  for (let i = 0; i < 60; i++) {
    const randomPost = faker.helpers.arrayElement(posts);
    const randomUser = faker.helpers.arrayElement(users);
    
    await prisma.comment.create({
      data: {
        userId: randomUser.id,
        entityType: 'post',
        entityId: randomPost.id,
        content: faker.lorem.sentence()
      }
    });
  }
  console.log('Created Comments/Reviews');

  console.log('✅ Demo Seed Data successfully inserted!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
