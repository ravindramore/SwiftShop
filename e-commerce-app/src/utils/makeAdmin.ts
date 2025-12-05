import UserModel from '../models/UserModel';
import sequelize from '../config/database';

async function makeAdmin(email: string) {
    try {
        await sequelize.sync();
        
        const user = await UserModel.findOne({ where: { email } });
        
        if (!user) {
            console.error(`❌ User with email '${email}' not found.`);
            console.log('\nAvailable users:');
            const allUsers = await UserModel.findAll({
                attributes: ['email', 'firstName', 'lastName', 'isAdmin']
            });
            allUsers.forEach(u => {
                console.log(`  - ${u.email} (${u.firstName} ${u.lastName}) [Admin: ${u.isAdmin}]`);
            });
            process.exit(1);
        }

        if (user.isAdmin) {
            console.log(`ℹ️  User '${email}' is already an admin.`);
        } else {
            user.isAdmin = true;
            await user.save();
            console.log(`✅ Success! User '${email}' (${user.firstName} ${user.lastName}) is now an admin.`);
        }
        
        process.exit(0);
    } catch (error) {
        console.error('❌ Error making user admin:', error);
        process.exit(1);
    }
}

// Get email from command line arguments
const email = process.argv[2];

if (!email) {
    console.error('❌ Please provide an email address');
    console.log('\nUsage: npm run make-admin <email>');
    console.log('Example: npm run make-admin admin@example.com');
    process.exit(1);
}

makeAdmin(email);
