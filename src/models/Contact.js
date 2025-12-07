// const mongoose = require('mongoose');

// const contactSchema = new mongoose.Schema({
//     userId: {
//         type: mongoose.Schema.Types.ObjectId,
//         ref: 'User',
//         required: true
//     },

//     firstName: {
//         type:String,
//         required: true
//     },
//     lastName: { type: String, required: true },
  
//     primaryPhone: { type: String },
//     secondaryPhone: { type: String },
//     workPhone: { type: String },
//     mobilePhone: { type: String },
  
//     primaryEmail: { type: String },
//     secondaryEmail: { type: String },
//     workEmail: { type: String },
  
//     homeAddress: { type: String },
//     workAddress: { type: String },
//     otherAddress: { type: String },
  
//     company: { type: String },
//     jobTitle: { type: String },
  
//     notes: { type: String },
//     avatarUrl: { type: String },
//     tags: [{ type: String }],
  
//     isDeleted: { type: Boolean, default: false },
// }, { timestamps: true });

// // Index for search
// contactSchema.index({ firstName: 'text', lastName: 'text', company: 'text' });

// module.exports = mongoose.model('Contact', contactSchema);