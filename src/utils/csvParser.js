const csv = require('csv-parser');
const fs = require('fs');

//Parse csv file
exports.parseCSV = (filePath) =>{
    return new Promise((resolve, reject)=>{
        const results = [];
        fs.createReadStream(filePath) //read file as stream
        .pipe(csv()) //pipe fxn is used to connect streams
        .on('data', (data)=> results.push(data)) //on data event, push data to results array
        .on('end', ()=> resolve(results)) //on end event, resolve promise with results
        .on('error', (error) => reject(error));
    });
};

//validation code



//normalization code