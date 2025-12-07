const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const connectDb = async()=>{
    try {
        await prisma.$connect();
        console.log('Connected to SQL Server database successfully');
    } catch (error) {
        console.error('Error connecting to SQL Server database:', error.message);
        process.exit(1);
    }
}

module.exports = {prisma, connectDb};