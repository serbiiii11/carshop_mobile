const mongoose = require('mongoose');

const connectDatabase = () => {
   
    mongoose.connect(process.env.DB_URI).then(con => {
        console.log(`MongoDB Database connected with HOST: ${con.connection.host}`)
    }).catch(err => {
        console.log(`Database connection error: ${err.message}`);
        console.log("This will cause API calls to fail with 500 errors");
    })
}

module.exports = connectDatabase