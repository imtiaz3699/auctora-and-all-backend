import mongoose from 'mongoose';
import { GridFSBucket } from 'mongodb';

let bucket;

mongoose.connection.once("open", () => {
    bucket = new GridFSBucket(mongoose.connection.db, {
        bucketName: "auctionImages"
    })
})

export const getBucket = () => {
    if (!bucket) {
        throw new Error("GridFS is not initialized.");
    }
    return bucket;
}

