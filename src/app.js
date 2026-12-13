import express from 'express';
import swaggerUi from 'swagger-ui-express';
import fs from 'node:fs';
import path from 'node:path';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import apiRoutes from './routes/index.js';

const app = express();

const swaggerDocument = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), 'swagger-output.json'), 'utf8')
);

app.use(cookieParser());
app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({
    extended: true,
    limit: "10mb"
}));

// Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// All API routes (prefixes like /api/v1/users are defined in routes/index.js)
app.use(apiRoutes);

export default app;