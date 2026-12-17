import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Starting seed...')
  
  // 1. Create 10 Builders
  const builders = []
  for (let i = 1; i <= 10; i++) {
    const user = await prisma.user.create({
      data: {
        role: 'builder',
        email: `builder${i}@example.com`,
        passwordHash: 'hashedpassword',
        builder: {
          create: {
            companyName: `Builder Company ${i}`,
            establishedYear: 2000 + i,
            verificationStatus: 'verified',
          }
        },
        profile: {
          create: {
            firstName: `Builder ${i}`,
            lastName: 'Admin'
          }
        }
      },
      include: { builder: true }
    })
    builders.push(user.builder)
  }
  
  // 2. Create 50 Users (Buyers, Brokers, Service Providers)
  const users = []
  for (let i = 1; i <= 50; i++) {
    const role = i <= 30 ? 'buyer' : i <= 40 ? 'broker' : 'service_provider';
    const user = await prisma.user.create({
      data: {
        role,
        email: `user${i}@example.com`,
        passwordHash: 'hashedpassword',
        profile: {
          create: {
            firstName: `User ${i}`,
            lastName: 'Demo'
          }
        }
      }
    })
    users.push(user)
  }
  
  // 3. Create 30 Projects
  const projects = []
  for (let i = 1; i <= 30; i++) {
    const builder = builders[Math.floor(Math.random() * builders.length)]
    const project = await prisma.project.create({
      data: {
        name: `Luxury Heights ${i}`,
        description: 'A premium residential complex with state of the art amenities.',
        builderId: builder.id,
        city: 'Pune',
        state: 'Maharashtra',
        status: 'under_construction',
      }
    })
    projects.push(project)
  }
  
  // 4. Create 100 Properties
  const properties = []
  for (let i = 1; i <= 100; i++) {
    const project = projects[Math.floor(Math.random() * projects.length)]
    const property = await prisma.property.create({
      data: {
        title: `Premium Apartment ${i}`,
        description: 'Spacious and well-ventilated apartment.',
        projectId: project.id,
        ownerId: project.builder.userId,
        price: 15000000 + (Math.random() * 5000000),
        propertyType: 'apartment',
        bedrooms: Math.floor(Math.random() * 3) + 2,
        bathrooms: Math.floor(Math.random() * 2) + 2,
      }
    })
    properties.push(property)
  }
  
  // 5. Create Leads & Site Visits
  for (let i = 1; i <= 40; i++) {
    const buyer = users[Math.floor(Math.random() * 30)] // Pick a buyer
    const project = projects[Math.floor(Math.random() * projects.length)]
    const lead = await prisma.lead.create({
      data: {
        buyerId: buyer.id,
        assignedTo: project.builder.userId,
        projectId: project.id,
        status: 'new',
        aiScore: 'HOT',
        notes: {
          create: {
            authorId: project.builder.userId,
            content: 'High intent lead from organic search.'
          }
        },
        siteVisits: {
          create: {
            scheduledAt: new Date(Date.now() + 86400000 * 2), // 2 days from now
            status: 'confirmed'
          }
        }
      }
    })
  }

  // 6. Create 100+ Posts
  for (let i = 1; i <= 120; i++) {
    const author = users[Math.floor(Math.random() * users.length)]
    await prisma.post.create({
      data: {
        authorId: author.id,
        content: `This is a demo post ${i} about real estate trends!`,
        postType: 'update',
      }
    })
  }

  console.log('Seeding finished successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
