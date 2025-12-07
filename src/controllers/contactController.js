const { prisma } = require('../config/database');

//create contact
exports.createContact = async(req,res)=>{
    try{
        const contact = await prisma.contact.create({
            data:{
                userId: req.user.id,
                firstName: req.body.firstName,
                lastName: req.body.lastName,
                primaryPhone: req.body.primaryPhone,
                secondaryPhone: req.body.secondaryPhone,
                workPhone: req.body.workPhone,
                mobilePhone: req.body.mobilePhone,
                primaryEmail: req.body.primaryEmail,
                secondaryEmail: req.body.secondaryEmail,
                workEmail: req.body.workEmail,
                homeAddress: req.body.homeAddress,
                workAddress: req.body.workAddress,
                otherAddress: req.body.otherAddress,
                company: req.body.company,
                jobTitle: req.body.jobTitle,
                notes: req.body.notes,
                avatarUrl: req.body.avatarUrl,
                tags: Array.isArray(req.body.tags)
                ? req.body.tags.join(",")
                : req.body.tags || null,
            },
        });

        return res.status(201).json({
            message: 'Contact created successfully',
            data: contact
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Failed to create contact',
            error: error.message
        });
    }
};

//get contact with pagination and search
exports.getContacts = async(req,res)=>{
    try{
        const { page = 1, limit = 10, search = ''} = req.query;
        const skip = (page - 1) * limit;
        const searchFilter = search 
            ? {
               OR: [
                { firstName: { contains: search, mode: "insensitive" } },
                { lastName: { contains: search, mode: "insensitive" } },
                { primaryEmail: { contains: search, mode: "insensitive" } },
                { primaryPhone: { contains: search, mode: "insensitive" } },
                { company: { contains: search, mode: "insensitive" } },
               ],
            }
            : {};

            const where = {
                userId: req.user.id,
                isDeleted: false,
                ...searchFilter
            };

            const [contacts, count] = await Promise.all([
                prisma.contact.findMany({
                    where,
                    skip,
                    take: Number(limit),
                    orderBy: { createdAt: 'desc' },
                }),
                prisma.contact.count({ where }),
            ]);
        return res.status(200).json({
            data: contacts,
            pagination:{
                total: count,
                page: Number(page),
                pages: Math.ceil(count / Number(limit)),
            }
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Failed to get contacts',
            error: error.message
        });
    }
}

//get single contact
exports.getContact = async(req,res)=>{
    try{
        const contact = await prisma.contact.findFirst({
            where:{
                id: Number(req.params.id),
                userId: req.user.id,
                isDeleted: false
            }
        });
        if(!contact){
            return res.status(404).json({
                message: 'Contact not found'
            });
        }
        return res.status(200).json({
            data: contact
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Failed to get contact',
            error: error.message
        });
    }
}

//update contact
exports.updateContact = async (req, res) => {
    try {
        console.log('Update request body:', req.body); // Debugging line    
        const body = req.body;
        // Fix tags value before updating
        if (Array.isArray(req.body.tags)) {
           req.body.tags = req.body.tags.length > 0 ? req.body.tags.join(",") : null;
        }
        const contact = await prisma.contact.update({
            where: { id: Number(req.params.id) },
            data: req.body
        });
        console.log('Updated contact:', contact); // Debugging line

        return res.status(200).json({
            success: true,
            message: "Contact updated successfully",
            data: contact
        });

    } catch (error) {
        console.error('Error updating contact:', error); // Debugging line
        return res.status(500).json({
            success: false,
            message: "Failed to update contact",
            error: error.message
        });
    }
};

//delete contact
exports.deleteContact = async(req,res)=>{
    try{
        const deletedContact = await prisma.contact.updateMany({
            where:{
                id: Number(req.params.id),
                userId: req.user.id,
                isDeleted: false
            },
            data: { isDeleted: true }
        });

        if(deletedContact.count === 0){
            return res.status(404).json({
                message: 'Contact not found'
            });
        }

        return res.status(200).json({
            message: 'Contact deleted successfully'
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Failed to delete contact',
            error: error.message
        });
    }
}

//search contacts
exports.searchContacts = async(req,res)=>{
    try{
        const { query } = req.query;
        if(!query){
            return res.status(400).json({
                message: 'Query parameter is required'
            });
        }

        const contacts = await prisma.contact.findMany({
            where:{
                userId: req.user.id,
                isDeleted: false,
                OR: [
                    { firstName: { contains: query } },
                    { lastName: { contains: query } },
                    { company: { contains: query } },
                    { primaryEmail: { contains: query } },
                    { primaryPhone: { contains: query } },
                ],
            },
            take: 20,
            orderBy: { createdAt: 'desc' },
        });
        return res.status(200).json({
            data: contacts
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Failed to search contacts',
            error: error.message
        });
    }
}

//export contacts to csv
exports.exportContacts = async(req,res)=>{
    try{
        const contacts = await prisma.contact.findMany({
            where:{
                userId: req.user.id,
                isDeleted: false
            }
        });

        const csvHeader = 'First Name,Last Name,Primary Email,Primary Phone,Secondary Phone, Secondary Email,Company,Job Title, Home Address, Work Address, Other Address, Notes, Avatar URL, Tags\n';

        const csvRows = contacts.map(
            (c) => `${c.firstName},${c.lastName},${c.primaryEmail},${c.primaryPhone},${c.secondaryPhone || ''},${c.secondaryEmail || ''},${c.company || ''},${c.jobTitle || ''},${c.homeAddress || ''},${c.workAddress || ''},${c.otherAddress || ''},${c.notes || ''},${c.avatarUrl || ''},${c.tags || ''}`
        )
        .join('\n');

        res.setHeader('Content-Type','text/csv');
        res.setHeader('Content-Disposition','attachment; filename=contacts.csv');
        res.send(csvHeader + csvRows);
    } catch (error) {
        return res.status(500).json({
            message: 'Failed to export contacts',
            error: error.message
        });
    }
}
