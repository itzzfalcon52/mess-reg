import express from 'express';
import morgan from 'morgan';
import { router as userRouter } from './routes/userRoutes';
import {router as messRouter} from './routes/messRoutes';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import cors from "cors"
import cookieParser from "cookie-parser";



const app = express();

//# Global Middlewares

app.use(cors({
  origin: "http://localhost:5173",
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

// 2. IMMEDIATE PREFLIGHT BYPASS (Add this right here!)
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', 'http://localhost:5173'); 
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }

  next();
});



app.use(helmet())
app.set('trust proxy', 1); //we add this as this will set the ip as fixed and not change on reload.This is important for rate limiting on cloud hosting platforms

app.use(express.json({limit:"10kb"}));
app.use(cookieParser());



if(process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}
app.use(express.static('public'));

const limiter=rateLimit({
  max:100, //stored in RAM
  windowMs:60*60*1000,
  message:"Too many requests on this IP.Please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
})

//app.use("/api",limiter);

//#ROUTES
app.use('/api/v1/auth', userRouter);
app.use('/api/v1/mess', messRouter);

export {app};