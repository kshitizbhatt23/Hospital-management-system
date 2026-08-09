const mongoose = require('mongoose');
const uri = 'mongodb+srv://kshitizbhatt23_db_user:Kshitiz123@kshitiz.dza5uy6.mongodb.net/?appName=kshitiz';
mongoose.connect(uri).then(() => { console.log('Connected!'); }).catch(err => { console.log('Error:', err.message); });
