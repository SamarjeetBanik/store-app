const mongoose = require('mongoose');

// This defines what a "Product" document looks like in MongoDB.
// Each product has a name and a price.
const productSchema = new mongoose.Schema({
  name:  { type: String, required: true },
  price: { type: Number, required: true }
});

module.exports = mongoose.model('Product', productSchema);
