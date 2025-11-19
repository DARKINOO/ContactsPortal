const Contact = require('../models/Contact');

// create contact
exports.createContact = async(req,res,next)=>{
    try{
        const contactData = {
            ...req.body,
            userId: req.user._id
        };

        const contact = await Contact.create(contactData);

        res.status(201).json({
            message: 'Contact created successfully',
            data: contact
        });
    } catch(error){
        res.status(500).json({
            message: 'Failed to create contact',
            error: error.message
        });
    }
};

// get all contact with pagination and search
exports.getContacts = async(req, res)=>{
    try{
        const { page = 1, limit = 10, search = ''} = req.query;

        const query = {
            userId: req.user._id,
            isDeleted: false
        };

        if(search){
            query.$or = [
                { firstName: { $regex: search, $options: 'i' } },
                { lastName: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { phone: { $regex: search, $options: 'i' } }
            ];
        }
        const contacts = await Contact.find(query)
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .sort({ createdAt: -1 });

        const count = await Contact.countDocuments(query);

        res.json({
            success: true,
            data: contacts,
            pagination: {
                total: count,
                page: parseInt(page),
                pages: Math.ceil(count / limit)
            }
        });
    } catch(error){
        res.status(500).json({
            message: 'Failed to fetch contacts',
            error: error.message
        });
  }
};

// get single contact
exports.getContact = async(req,res)=>{
    try{
        const contact = await Contact.findOne({
            _id: req.params.id,
            userId: req.user._id,
            isDeleted: false
        });
        if(!contact){
            return res.status(404).json({
                message: 'Contact not found'
            });
        }
        res.json({
            success: true,
            data: contact
        });
    } catch(error){
        res.status(500).json({
            message: 'Failed to fetch contact',
            error: error.message
        });
    }
};

// Update contact
exports.updateContact = async (req,res)=>{
    try{
        const contact = await Contact.findOneAndUpdate(
            {
                _id: req.params.id,
                userId: req.user._id,
                isDeleted: false
            },
            req.body,
            { new: true , runValidators: true} // new: return the modified document rather than the original. runValidators: to run schema validators
        );

        if(!contact){
            return res.status(404).json({
                success:false,
                message: 'Contact not found'
            });
        }
        res.json({
            success: true,
            data: contact
        });
    } catch(error){
        res.status(500).json({
            message: 'Failed to update contact',
            error: error.message
        });
    }
};

// Delete contact soft delete
exports.deleteContact = async(req,res)=>{
    try{
        const contact = await Contact.findByIdAndUpdate(
            {
                _id: req.params.id,
                userId: req.user._id,
                isDeleted: false
            },
            { isDeleted: true },
            { new: true }
        );
        if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Contact deleted successfully'
    });
   } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
 }
}

// search contacts
exports.searchContacts = async (req,res)=>{
    try{
        const {query} = req.query;
        if(!query){
            return res.status(400).json({
                message: 'Query parameter is required'
            });
        }
        const contacts = await Contact.find({
            userId: req.user._id,
            isDeleted: false,
            $text: { $search: query}
        }).limit(20);

        res.json({
            success: true,
            data: contacts
        });
    } catch(error){
        res.status(500).json({
            message: 'Failed to search contacts',
            error: error.message
        });
    }
};

// Contacts to csv
exports.exportContacts = async (req,res)=>{
    try{
        const contacts = await Contact.find({
            userId: req.user._id,
            isDeleted: false
        });

        const csvHeader = 'First Name,Last Name,Primary Email,Primary Phone,Company,Job Title\n';
        const csvRows = contacts.map(contact =>`${contact.firstName},${contact.lastName},${contact.primaryEmail},${contact.primaryPhone},${contact.company || ''},${contact.jobTitle || ''}`).join('\n');

        const csvContent = csvHeader + csvRows;

        res.setHeader('Content-Type','text/csv');
        res.setHeader('Content-Disposition','attachment; filename=contacts.csv');
        res.send(csvContent);
    } catch(error){
        res.status(500).json({
            message: 'Failed to export contacts',
            error: error.message
        });
    }
}