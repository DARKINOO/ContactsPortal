const { prisma } = require('../config/database');
const bcrypt = require('bcryptjs');

// get admin dahdboard data
exports.getDashboardData = async(req, res) => {
    try{
        const totalUsers = await prisma.user.count();
        const activeUsers = await prisma.user.count({
            where: { isActive: true }
        });
        const totalContacts =  await prisma.contact.count({
            where: { isDeleted: false }
        });
        
        //recent signups
        const recentSignups = await prisma.user.findMany({
            orderBy: { createdAt: 'desc' },
            take: 5,
            select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                createdAt: true
            }
        });

        const adminCount = await prisma.user.count({
            where: { role: 'admin' }
        });
        const regularUserCount = totalUsers - adminCount;

        const topUsers = await prisma.contact.groupBy({
            by: ['userId'],
            where: { isDeleted: false },
            _count: {id: true},
            orderBy: {
                _count: {
                    id: 'desc'
                }
            },
            take: 5
        });

        const topUserDetails = await Promise.all(
            topUsers.map(async (item) => {
                const user = await prisma.user.findUnique({
                    where: { id: item.userId },
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        email: true
                    }
                });
                return {
                    user,
                    contactCount: item._count.id
                };
            })
        );
        res.status(200).json({
            data: {
                users: {
                   total: totalUsers,
                   active: activeUsers,
                   inactive: totalUsers - activeUsers,
                   newSignups: recentSignups,
                   adminCount: adminCount,
                   regularUserCount: regularUserCount
                },
                contacts: {
                    total: totalContacts
                },
                topUsers: {
                    users: topUserDetails
                }    
            }
        });
    }
    catch (error) {
        console.error('Error fetching dashboard data:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}

// get all users
exports.getallUsers = async(req, res)=>{
    try{
        const users = await prisma.user.findMany({
            select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                isActive: true,
                role: true,
                createdAt: true,
                _count: {
                    select: { contacts: true }
                }
            }
        });
        res.status(200).json({ data: users });
    }
    catch(error){
        console.error('Error fetching users:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}

// get single user details
exports.getUserDetails = async(req,res)=>{
    try{
        const { id } = req.params;
        const user = await prisma.user.findUnique({
            where: { id: parseInt(id) },
            select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                isActive: true,
                role: true,
                _count: { select:{contacts: true } },
                createdAt: true,
                updatedAt: true
            }
        });

        if(!user){
            return res.status(404).json({ message: 'User not found' });
        }
        //get top contacts
        const recentContacts = await prisma.contact.findMany({
            where: { userId: parseInt(id), isDeleted: false },
            orderBy: { createdAt: 'desc' },
            take: 5,
            select: {
                id: true,
                firstName: true,
                lastName: true,
                primaryEmail: true,
                company: true,
                createdAt: true
            }
        });

        res.status(200).json({ data: { user, recentContacts } });
    } 
    catch(error){
        console.error('Error fetching user details:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}

// create new user
exports.createUser = async(req,res)=>{
    try{
        const { firstName, lastName, email, password, role = 'user', isActive } = req.body;

        if(!firstName || !lastName || !email || !password){
            return res.status(400).json({ message: 'All fields are required' });
        }

        const existingUser = await prisma.user.findUnique({
            where: { email: email.toLowerCase() }
        });
        if(existingUser){
            return res.status(409).json({ message: 'User with this email already exists' });
        }
        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await prisma.user.create({
            data: {
                firstName,
                lastName,
                email: email.toLowerCase(),
                password: hashedPassword,
                role,
                isActive: true
            },
            select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                role: true,
                isActive: true,
                createdAt: true
            }
        });
        res.status(201).json({ message: 'User created successfully', data: user });
    }
    catch(error){
        console.error('Error creating user:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}

// update user details
exports.updateUser = async(req,res)=>{
    try{
        const { id } = req.params;
        const { firstName, lastName, email, password, role, isActive } = req.body;

        const existingUser = await prisma.user.findUnique({
            where: { id: parseInt(id) }
        });
        if(!existingUser){
            return res.status(404).json({ message: 'User not found' });
        }

        if(email && email.toLowerCase() !== existingUser.email){
            const emailTaken = await prisma.user.findUnique({
                where: { email: email.toLowerCase() }
            });
            if(emailTaken){
                return res.status(409).json({ message: 'Email is already taken' });
            }
        }
        const updatedUser = await prisma.user.update({
            where: { id: parseInt(id)},
            data: {
                firstName: firstName || existingUser.firstName,
                lastName: lastName || existingUser.lastName,
                email: email ? email.toLowerCase() : existingUser.email,
                password: password ? await bcrypt.hash(password, 10) : existingUser.password,
                role: role || existingUser.role,
                isActive: isActive !== undefined ? isActive : existingUser.isActive
            },
            select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                role: true,
                isActive: true,
                createdAt: true,
                updatedAt: true
            }
        })
        res.status(200).json({ message: 'User updated successfully', data: updatedUser });
    }
    catch(error){
        console.error('Error updating user:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}

// suspend or deactivate user
exports.suspendUser = async(req,res)=>{
    try{
        const { id } = req.params;
        if(req.user.id === parseInt(id)){
            return res.status(400).json({ message: 'You cannot suspend your own account' });
        }
        const existingUser = await prisma.user.findUnique({
            where: { id: parseInt(id) }
        });
        if(!existingUser){
            return res.status(404).json({ message: 'User not found' });
        }
        const suspendedUser = await prisma.user.update({
            where: { id: parseInt(id) },
            data: { isActive: false },
            select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                role: true,
                isActive: true,
                createdAt: true,
                updatedAt: true
            }
        });
        res.status(200).json({ message: 'User suspended successfully', data: suspendedUser });
    }
    catch(error){ 
        console.error('Error suspending user:', error);
        res.status(500).json({ message: 'Internal server error' });
    }    
}

// activate user
exports.activateUser = async(req,res)=>{
    try{
        const { id } = req.params;
        const existingUser = await prisma.user.findUnique({
            where: { id: parseInt(id) }
        });
        if(!existingUser){
            return res.status(404).json({ message: 'User not found' });
        }
        const activatedUser = await prisma.user.update({
            where: { id: parseInt(id) },
            data: { isActive: true },
            select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                role: true,
                isActive: true,
                createdAt: true,
                updatedAt: true
            }
        });
        res.status(200).json({ message: 'User activated successfully', data: activatedUser });
    }
    catch(error){ 
        console.error('Error activating user:', error);
        res.status(500).json({ message: 'Internal server error' });
    }    
}

// delete user
exports.deleteUser = async(req,res)=>{
    try{
        const { id } = req.params;
        if(req.user.id === parseInt(id)){
            return res.status(400).json({ message: 'You cannot delete your own account' });
        }
        const existingUser = await prisma.user.findUnique({
            where: { id: parseInt(id) }
        });
        if(!existingUser){
            return res.status(404).json({ message: 'User not found' });
        }
        const deletedUser = await prisma.user.delete({
            where: { id: parseInt(id) },
            select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                role: true,
                isActive: true,
                createdAt: true,
                updatedAt: true
            }
        });
        res.status(200).json({ message: 'User deleted successfully', data: deletedUser });
    }
    catch(error){ 
        console.error('Error deleting user:', error);
        res.status(500).json({ message: 'Internal server error' });
    }    
}

// get user activity logs
exports.getUserActivity = async(req,res)=>{
    try{
        const { id } = req.params;
        const user = await prisma.user.findUnique({
            where: { id: parseInt(id) },
            select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                lastLogin: true,
                createdAt: true,
                updatedAt: true,
                _count: { 
                   select:{ contacts: true }
                }
            }
        });
        if(!user){
            return res.status(404).json({ message: 'User not found' });
        }
        //recent activity
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const recentActivity = await prisma.contact.groupBy({
            by: ['createdAt'],
            where: {
                userId: parseInt(id),
                createdAt: { gte: sevenDaysAgo }
            },
            _count: { id: true },
            orderBy: { createdAt: 'desc' }
            });

        return res.status(200).json({ message: 'User activity retrieved successfully', data: user, recentActivity });
    }
    catch(error){
        console.error('Error retrieving user activity:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}