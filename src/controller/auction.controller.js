import { Auction } from "../models/auction.model.js";
import { getBucket } from "../config/gridfs.js";
import { Readable } from "node:stream";
import mongoose from "mongoose";

export const createAuction = async (req, res) => {
    if (!req.body) {
        return res.status(409).json({
            success: false,
            message: "Request body is undefined"
        })
    }
    try {
        const { title, description, auctionNumber, startDate, endDate, lots } = req.body;
        const error = {};
        if (!title) {
            error.title = "Title is required."
        }

        if (!description) {
            error.description = "Desccription is required."
        }
        if (!auctionNumber) {
            error.auctionNumber = "Auction number is required."
        }
        if (!startDate || isNaN(Date.parse(startDate))) {
            error.startDate = "Start Date is required."
        }
        if (!endDate || isNaN(Date.parse(endDate))) {
            error.endDate = "End date is required."
        }
        if (startDate && endDate && new Date(endDate) <= new Date(startDate)) {
            error.endDate = "End date must be after start date."
        }
        if (Object.keys(error).length > 0) {
            return res.status(400).json({
                success: false,
                error
            })
        }
        const auctionExists = await Auction.findOne({
            $or: [
                { title },
                { auctionNumber }
            ]
        })
        if (auctionExists) {
            res.status(409).json({
                success: false,
                message: "Auction already exists."
            })
        }
        let thumbnailId = null;
        if (req.file) {
            const bucket = getBucket();
            const uploadStream = bucket.openUploadStream(
                req.file.originalname,
                {
                    contentType: req.file.mimeType
                }
            );
            await new Promise((resolve, reject) => {
                Readable.from(req.file.buffer)
                    .pipe(uploadStream)
                    .on("error", reject);
                uploadStream.on("finish", resolve);
            })
            thumbnailId = uploadStream.id;
        }
        const auction = await Auction.create({
            title,
            description,
            auctionNumber,
            startDate,
            endDate,
            createdBy: req.user.id,
            thumbnail: thumbnailId,
            lots: lots,
        })
        return res.status(200).json({
            success: true,
            message: "Auction created successfully.",
            auction,
        })
    } catch (e) {
        console.log(e);
        return res.status(500).json({
            success: false,
            message: e.message || "Server error."
        })
    }
}


export const updateAuction = async (req, res) => {
    const { id } = req.params;

    let newThumbnailId = null;
    try {
        const existingAuction = await Auction.findByIdAndUpdate(id);

        if (!existingAuction) {
            return res.status(404).json({
                success: false,
                message: "Auction does not exist."
            });
        }   
        console.log(req?.body?.title ?? existingAuction?.title,'fasdlfjkshaldkfjhasldjh')

        // Merge existing values with incoming values
        const title = req?.body?.title || existingAuction?.title;
        const description = req?.body?.description || existingAuction?.description;
        const auctionNumber = req?.body?.auctionNumber || existingAuction?.auctionNumber;
        const startDate = req?.body?.startDate || existingAuction?.startDate;
        const endDate = req?.body?.endDate || existingAuction?.endDate;
        const categoryId = req?.body?.categoryId || existingAuction?.categoryId;

        // Validation
        const error = {};

        if (!title) {
            error.title = "Title is required.";
        }

        if (!description) {
            error.description = "Description is required.";
        }

        if (!auctionNumber) {
            error.auctionNumber = "Auction number is required.";
        }

        if (!startDate || isNaN(Date.parse(startDate))) {
            error.startDate = "Start date is required.";
        }

        if (!endDate || isNaN(Date.parse(endDate))) {
            error.endDate = "End date is required.";
        }

        if (
            startDate &&
            endDate &&
            new Date(endDate) <= new Date(startDate)
        ) {
            error.endDate = "End date must be after start date.";
        }

        if (Object.keys(error).length > 0) {
            return res.status(400).json({
                success: false,
                error
            });
        }

        // Check duplicate title or auction number
        console.log(req.file)
        // Upload new thumbnail if provided
        if (req.file) {
            const bucket = getBucket();

            const uploadStream = bucket.openUploadStream(
                req.file.originalname,
                {
                    contentType: req.file.mimetype
                }
            );

            await new Promise((resolve, reject) => {
                const readable = Readable.from(req.file.buffer);

                readable.on("error", reject);
                uploadStream.on("error", reject);
                uploadStream.on("finish", resolve);

                readable.pipe(uploadStream);
            });

            newThumbnailId = uploadStream.id;
        }

        // Update auction
        const updatedAuction = await Auction.findByIdAndUpdate(
            id,
            {
                $set: {
                    title,
                    description,
                    auctionNumber,
                    startDate,
                    endDate,
                    categoryId,
                    ...(newThumbnailId && {
                        thumbnail: newThumbnailId
                    })
                }
            },
            {
                new: true,
                runValidators: true
            }
        );

        // Delete previous thumbnail after successful update
        if (newThumbnailId && existingAuction.thumbnail) {
            try {
                const bucket = getBucket();
                await bucket.delete(existingAuction.thumbnail);
            } catch (error) {
                console.log("Old thumbnail deletion failed:", error);
            }
        }

        return res.status(200).json({
            success: true,
            message: "Auction updated successfully.",
            auction: updatedAuction
        });

    } catch (e) {
        console.log(e);

        return res.status(e.statusCode || 500).json({
            success: false,
            message: e.message || "Server error."
        });
    }
};


export const getAllAuctions = async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const skip = (page - 1) * limit;
    const { title, auctionNumber, date, status } = req.query;
    let filters = {}
    if (title) {
        filters.title = { $regex: title, $options: "i" };
    }
    if (auctionNumber) {
        filters.auctionNumber = { $regex: auctionNumber, $options: "i" }
    }
    if (status) {
        filters.status = status
    }
    console.log(filters)
    try {
        const allAuctions = await Auction.find(filters)
            .select("title description auctionNumber thumbnail categoryId startDate endDate status currency createdBy createdAt")
            .populate("createdBy", "fullName email")
            .populate("categoryId", "name")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean();
        const auctionsWithThumbnail = allAuctions.map(auction => ({
            ...auction,
            thumbnailUrl: auction.thumbnail
                ? `${process.env.BACKEND_URL}/api/v1/auction/thumbnail/${auction.thumbnail}`
                : null
        }));

        const totalAuctions = await Auction.countDocuments(filters);
        return res.status(200).json({
            success: true,
            data: auctionsWithThumbnail,
            pagination: {
                totalAuctions,
                currentPage: page,
                totalPages: Math.ceil(totalAuctions / limit),
                limit,
            }
        })
    } catch (e) {
        console.log(e);
        return res.status(500).json({
            success: false,
            message: "Auction data fetched successfully."
        })
    }
}

export const getSingleAuction = async (req, res) => {
    const id = req.params.id;
    try {
        const singleAuction = await Auction.findById(id);
        return res.status(200).json({
            success: true,
            message: "Auction feched successfully",
            auction: singleAuction
        })
    } catch (e) {
        return res.status(500).json({
            success: false,
            message: "Server error."
        })
    }
}

export const deleteAuction = async (req, res) => {
    const id = req.params.id;
    try {
        const deleteAuction = await Auction.findByIdAndDelete(id);
        if (!deleteAuction) {
            return res.status(409).json({
                success: false,
                message: "Auction does not exists."
            })
        }
        return res.status(200).json({
            success: true,
            message: "Auction has been deleted successfully"
        })
    } catch (e) {
        console.log(e);
        return res.status(500).json({
            success: false,
            message: "Server error."
        })
    }
}


export const getAuctionThumbnail = async (req, res) => {
    try {
        const { thumbnailId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(thumbnailId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid thumbnail ID."
            })
        }
        const bucket = getBucket();

        const files = await bucket.find({
            _id: new mongoose.Types.ObjectId(thumbnailId)
        }).toArray();
        if (!files.length) {
            return res.status(404).json({
                success: false,
                message: "Thumbnail not found."
            })
        }
        res.set("Content-Type", files[0].contentType);
        const downloadStream = bucket.openDownloadStream(
            new mongoose.Types.ObjectId(thumbnailId)
        )
        downloadStream.on("error", (error) => {
            console.log(error);
            if (!res.headersSent) {
                res.status(500).end();
            }
        })
        downloadStream.pipe(res);
    } catch (e) {
        console.log(e);
        return res.status(500).json({
            success: false,
            message: "Server error."
        })
    }
}
export const updateAuctionStatus = async (req, res) => {
    const id = req.params.id;
    const { status } = req.body;

    try {
        const allowedStatuses = [
            "DRAFT",
            "UPCOMING",
            "LIVE",
            "COMPLETED",
            "CANCELLED"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid auction status."
            });
        }

        const auction = await Auction.findByIdAndUpdate(
            id,
            {
                $set: { status }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!auction) {
            return res.status(404).json({
                success: false,
                message: "Auction does not exist."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Status updated successfully.",
            data: auction
        });

    } catch (e) {
        console.log(e);

        return res.status(e.statusCode || 500).json({
            success: false,
            message: e?.message || "Server error."
        });
    }
};


//front-end side auction api's
export const toggleFeaturedAuction = async (req, res) => {
    const auctionId = req.params.id;
    const auctionTime = req.params.time;
    try {
        const isAuctionExists = await Auction.findById(auctionId);
        if (!isAuctionExists) {
            return res.status(400).json({
                success: false,
                message: "Auction does not exists."
            }
            )
        }
        if (isAuctionExists.featuredAuctions) {
            isAuctionExists.featuredAuctions = false;
            isAuctionExists.featuredAt = null;
            await isAuctionExists.save();
            return res.status(200).json({
                success: false,
                message: "Auction has been added to featured auction."
            })
        }
        const featuredAuctions = await Auction.find({ featuredAuctions: true }).sort({ featuredAt: 1 });

        if (featuredAuctions?.length >= 5) {
            const oldestAuction = featuredAuctions[0];

            oldestAuction.featuredAuctions = false;
            oldestAuction.featuredAt = null;
            await oldestAuction.save();
        }
        isAuctionExists.featuredAuctions = true;
        isAuctionExists.featuredAt = auctionTime;
        await isAuctionExists.save();
        return res.status(200).json({
            success: false,
            message: "Auction featured successfully.",
            data: isAuctionExists
        })
    } catch (e) {
        console.log(e);
        return res.status(e.statusCode || 500).json({
            success: false,
            message: e.message || "server error.",
        })
    }
}

//public
export const getFeaturedAuctions = async (req, res) => {
    try {
        const getAuctions = await Auction.find({ featuredAuctions: true })
            .sort({ featuredAt: -1, _id: -1 })
            .lean();

        const auctionsWithThumbnail = getAuctions.map(auction => ({
            ...auction,
            thumbnailUrl: auction.thumbnail
                ? `${process.env.BACKEND_URL}/api/v1/auction/thumbnail/${auction.thumbnail}`
                : null
        }));

        return res.status(200).json({
            success: true,
            message: "Auctions fetched successfully.",
            data: auctionsWithThumbnail
        });
    } catch (e) {
        return res.status(e.statusCode || 500).json({
            success: false,
            message: e.message || "Server error"
        });
    }
};

export const getAllAuctionsPublic = async (req, res) => {
    try {
        const auctions = await Auction.find({
            status: {
                $in: ["CURRENT", "UPCOMING", "COMPLETED"]
            }
        })
        let data = {};
        const current = auctions.filter((auc) => auc.status === "CURRENT")
        const upcomming = auctions.filter((auc) => auc.status === "UPCOMING")
        const completed = auctions.filter((auc) => auc.status === "COMPLETED")

        return res.status(200).json({
            success: true,
            message: "Auction fetched successfully.",
            current: current,
            upcomming: upcomming,
            completed,
        })
    } catch (e) {
        return res.status(e.statusCode || 500).json({
            success: false,
            message: e.message || "Server error"
        })
    }
}