require('dotenv').config();
const connectDB = require('../config/db');
const User = require('../models/User');
const Lead = require('../models/Lead');
const Customer = require('../models/Customer');
const Task = require('../models/Task');
const Activity = require('../models/Activity');

(async () => {
    try {
        await connectDB(process.env.MONGO_URI);

        await Promise.all([
            User.deleteMany({}),
            Lead.deleteMany({}),
            Customer.deleteMany({}),
            Task.deleteMany({}),
            Activity.deleteMany({})
        ]);

        const admin = new User({ name: 'Admin User', email: 'admin@crm.test', password: 'password123', role: 'admin' });
        const agent1 = new User({ name: 'Agent One', email: 'agent1@crm.test', password: 'password123', role: 'agent' });
        const agent2 = new User({ name: 'Agent Two', email: 'agent2@crm.test', password: 'password123', role: 'agent' });
        await admin.save();
        await agent1.save();
        await agent2.save();

        const agents = [agent1, agent2];

        // Create 10 leads
        for (let i = 0; i < 10; i++) {
            await new Lead({
                name: `Lead ${i + 1}`,
                email: `lead${i + 1}@test.com`,
                phone: `900000000${i}`,
                status: ['New', 'In Progress', 'Closed Won', 'Closed Lost'][i % 4],
                source: ['Website', 'Referral', 'Ad'][i % 3],
                assignedAgent: agents[i % 2]._id
            }).save();
        }

        // Create 5 customers
        for (let j = 0; j < 5; j++) {
            await new Customer({
                name: `Customer ${j + 1}`,
                company: `Company ${j + 1}`,
                email: `customer${j + 1}@test.com`,
                phone: `800000000${j}`,
                owner: agents[j % 2]._id,
                tags: ['vip', 'priority'].slice(0, (j % 2) + 1)
            }).save();
        }

        // Create 5 tasks
        for (let k = 0; k < 5; k++) {
            await new Task({
                title: `Task ${k + 1}`,
                dueDate: new Date(Date.now() + k * 86400000),
                priority: ['Low', 'Medium', 'High'][k % 3],
                status: ['Open', 'In Progress', 'Done'][k % 3],
                owner: agents[k % 2]._id
            }).save();
        }

        // Log one activity
        await new Activity({ type: 'system', message: 'Database seeded', user: admin._id }).save();

        console.log('✅ Database seeded successfully');
        process.exit();
    } catch (err) {
        console.error('❌ Seeding error', err);
        process.exit(1);
    }
})();
