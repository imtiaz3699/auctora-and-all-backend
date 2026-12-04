import swaggerAutogen from "swagger-autogen";
import path from "node:path";

const swagger = swaggerAutogen({ openapi: "3.0.0" });

const projectRoot = process.cwd();
const outputFile = path.join(projectRoot, "swagger-output.json");

// Point at the file that mounts all routes, so the /api/v1/... prefixes are included
const endpointsFiles = [path.join(projectRoot, "src/app.js")];

const doc = {
    info: {
        title: "Auction API",
        description: "Auction Backend API Documentation",
        version: "1.0.0",
    },
    servers: [{ url: "http://localhost:5000" }],
    tags: [
        { name: "Users", description: "User authentication and management APIs" },
        { name: "Auctions", description: "Auction management APIs" },
        { name: "Lots", description: "Lot management APIs" },
        { name: "Uploads", description: "File and image upload APIs" },
        { name: "Dashboard", description: "Dashboard APIs" },
    ],
};

export const generateSwagger = async () => {
    try {
        await swagger(outputFile, endpointsFiles, doc);
        console.log("Swagger documentation generated:", outputFile);
    } catch (error) {
        console.error("Swagger generation failed:", error);
        throw error;
    }
};