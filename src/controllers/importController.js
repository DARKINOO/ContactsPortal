const { prisma } = require('../config/database');
const fs = require('fs');
const { parseCSV } = require('../utils/csvParser');
const { raw } = require('@prisma/client/runtime/library');

//Import Contacts from CSV
exports.importContacts = async (req, res) => {
    let filePath = null;
    
    try {
        // Check if file was uploaded
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No file uploaded'
            });
        }
        
        filePath = req.file.path;
        
        // Parse CSV file
        const rows = await parseCSV(filePath);
        
        if (rows.length === 0) {
            // Delete uploaded file
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
            return res.status(400).json({
                success: false,
                message: 'CSV file is empty'
            });
        }
        
        const results = {
            total: rows.length,
            successful: 0,
            failed: 0,
            errors: []
        };
        
        // Process each row
        for (let i = 0; i < rows.length; i++) {
            const rawData = rows[i];
            
            try {
                // Create contact using Prisma directly
                await prisma.contact.create({
                    data: {
                        userId: req.user.id,
                firstName: rawData.firstName || null,
                lastName: rawData.lastName || null,
                primaryPhone: rawData.primaryPhone || null,
                secondaryPhone: rawData.secondaryPhone || null,
                workPhone: rawData.workPhone || null,
                mobilePhone: rawData.mobilePhone || null,
                primaryEmail: rawData.primaryEmail || null,
                secondaryEmail: rawData.secondaryEmail || null,
                workEmail: rawData.workEmail || null,
                homeAddress: rawData.homeAddress || null,
                workAddress: rawData.workAddress || null,
                otherAddress: rawData.otherAddress || null,
                company: rawData.company || null,
                jobTitle: rawData.jobTitle || null,
                notes: rawData.notes || null,
                avatarUrl: rawData.avatarUrl || null,
                tags: rawData.tags || null,
                isDeleted: false
                    }
                });
                
                results.successful++;
                
            } catch (error) {
                results.failed++;
                results.errors.push({
                    row: i + 2,
                    data: rawData,
                    errors: [error.message]
                });
            }
        }
        
        // Delete uploaded file after processing
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }
        
        // Send response only once
        return res.json({
            success: true,
            message: 'Import completed',
            data: results
        });
        
    } catch (error) {
        console.error('Import error:', error);
        
        // Clean up file if error occurs
        if (filePath && fs.existsSync(filePath)) {
            try {
                fs.unlinkSync(filePath);
            } catch (unlinkError) {
                console.error('Error deleting file:', unlinkError);
            }
        }
        
        // Send error response only once
        return res.status(500).json({
            success: false,
            message: error.message || 'Import failed'
        });
    }
}; 

// Download sample CSV template
exports.downloadTemplate = (req,res)=>{
    const csvContent = `firstName,lastName,primaryEmail,primaryPhone,secondaryPhone,workPhone,mobilePhone,company,jobTitle,homeAddress,workAddress,notes
John,Doe,john.doe@email.com,1234567890,,,9876543210,Tech Corp,Software Engineer,123 Main St,456 Office Rd,Sample contact
Jane,Smith,jane.smith@email.com,0987654321,,,8765432109,Design Inc,UX Designer,789 Elm St,321 Work Ave,Another sample
Bob,Johnson,bob.j@email.com,1122334455,,,5544332211,Marketing Ltd,Marketing Manager,456 Oak Dr,654 Business Blvd,Test contact`;

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="sample_template.csv"');
    res.send(csvContent);
};
