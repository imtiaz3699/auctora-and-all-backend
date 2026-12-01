import express from 'express';
import cors from 'cors';
import userRoutes from './routes/user.routes.js'
import dashboardRoutes from './routes/dashboard.routes.js'
import auctionRoutes from './routes/auction.routes.js'
import lotsRoutes from './routes/lots.routes.js'
import cookieParser from 'cookie-parser';
import uploadRoutes from "./routes/upload.routes.js";
const app = express();
app.use(cookieParser());
app.use(cors());
app.use(express.json());


app.use("/api/v1/users", userRoutes);
//auction routes
app.use("/api/v1/auction", auctionRoutes);
app.use("/api/v1/lots", lotsRoutes);
app.use(express.urlencoded({ extended: true }));
app.use("/api/v1/uploads", uploadRoutes);


//Dashboard routes
app.use("/api/v1/dashboard",dashboardRoutes);

export default app;