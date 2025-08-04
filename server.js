const path = require('path');
const express = require('express');
const dotenv = require('dotenv');
const morgan = require('morgan');
const fileupload = require('express-fileupload');
const cookieParser = require('cookie-parser');
const mongoSanitize = require('express-mongo-sanitize');
const helmet = require("helmet");
// const xss = require('xss-clean');
const rateLimit = require('express-rate-limit');
const hpp = require('hpp');
const cors = require('cors');
const errorHandler = require('./middleware/error');
const connectDB = require('./config/db');
// const schedulerTask = require('./utils/scheduler');


//Load env vars
dotenv.config({ path: './config/config.env' });


//connect to Database
connectDB();


//Routes
const mcqs = require('./routes/mcqs');
const subjects = require('./routes/subjects');
const units = require('./routes/units');
const subunit = require('./routes/subunit');
const tests = require('./routes/tests');
const auth = require('./routes/auth');
const users = require('./routes/users');
const notes = require('./routes/notes');
const students = require('./routes/students');
const subscriptions = require('./routes/subscriptions');
const testhistory = require('./routes/testHistory');


const app = express();

//Body parser
app.use(express.json({ limit: '50mb' }));

//cookie parser
app.use(cookieParser());

//Dev logging middleware
if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
}

app.use(fileupload());

//Sanitize Route & To remove data, use:
app.use(mongoSanitize());

//Set security headers
app.use(helmet());

//Provent XSS attackts ie., polluting the req.body vaules with html tags
// app.use(xss());

//Rate limiting
const limiter = rateLimit({
    windowMs: 10 * 60 * 1000, // 10 mintues
    max: 100
});

app.use(limiter);

//Prevent HTTP params pollute
app.use(hpp());

//Enable cors 
app.use(cors());

app.use(function (req, res, next) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,X-Requested-With');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,HEAD,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Credentials', true);
    next();
});
app.use(express.static(path.join(__dirname, 'public')));

//Mount Routes
app.use('/api/v1/mcqs', mcqs);
app.use('/api/v1/subjects', subjects);
app.use('/api/v1/units', units);
app.use('/api/v1/subunit', subunit); 
app.use('/api/v1/tests', tests);
app.use('/api/v1/auth', auth);
app.use('/api/v1/users', users);
app.use('/api/v1/notes', notes);
app.use('/api/v1/students', students);
app.use('/api/v1/subscriptions', subscriptions);
app.use('/api/v1/testhistory', testhistory);

app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}!`);
});

// //Run scheduler task jobs
// schedulerTask.start();

//Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
    console.log(`Error: ${err.message}`);
    //close the server
    server.close(() => process.exit(1));
});