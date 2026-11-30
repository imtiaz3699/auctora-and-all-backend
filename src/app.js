import express from 'express';
import cors from 'cors';
import userRoutes from './routes/user.routes.js'
import cookieParser from 'cookie-parser';
const app = express();
app.use(cookieParser());
app.use(cors());
app.use(express.json());
app.use("/api/v1/users",userRoutes);

app.use(express.urlencoded({extended:true}));

export default app;