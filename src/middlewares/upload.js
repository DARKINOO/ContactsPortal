const multer = require('multer');
const path = require('path');
const fs = require('fs');

// ensure upload directory exists
const uploadDir = './public/uploads';
if(!fs.existsSync(uploadDir)){
    fs.mkdirSync(uploadDir, { recursive: true }); //recursive true means it will create nested directories if they don't exist
}

//configure storage
const storage = multer.diskStorage({
    destination: function(req, file, cb) { //cb- callback function
        cb(null, uploadDir); //set destination folder
    },
    filename: function(req, file, cb){
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random()* 1E9); //generate unique suffix
        cb(null, uniqueSuffix + path.extname(file.originalname)); //set filename with original extension
    }
});

//File filter - only csv
const fileFilter = (req, file, cb)=>{
    const ext = path.extname(file.originalname).toLowerCase();
    if(ext === '.csv'){
        cb(null, true); //accept file
    } else {
        cb(new Error('Only CSV files are allowed'), false); //reject file
    }
};

//Configure multer
const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024 * 2 //default 10MB
    }
});

module.exports = upload;