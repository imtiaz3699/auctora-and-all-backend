import {Bid} from '../../../models/auction/bid.management.model.js'
import mongoose from "mongoose";
export const getAllBids = async (req, res) => {
    const page = parseInt(req.query.page || 1);
    const limit = parseInt(req.query.limit || 10);

    const pageSize = Math.max(1, Number(limit));
    const currentPage = Math.max(1, Number(page));
    const skip = (currentPage - 1) * pageSize;
    const { userName, userId, userEmail, auctionId, lotId } = req.query;

    try {
        const match = {
            ...(userId && { userId: new mongoose.Types.ObjectId(userId) }),
            ...(auctionId && { auctionId: new mongoose.Types.ObjectId(auctionId) }),
            ...(lotId && { lotId: new mongoose.Types.ObjectId(lotId) })
        }
        const bids = await Bid.aggregate([
            {
                $match: match,
            },
            {
                $lookup: {
                    from: "users",
                    localField: "userId",
                    foreignField: "_id",
                    as: "user"
                }
            },
            {
                $unwind: "$user"
            },
            {
                $lookup: {
                    from: "auctions",
                    localField: "auctionId",
                    foreignField: "_id",
                    as: "auction"
                }
            },
            {
                $unwind: "$auction"
            },
            {
                $lookup: {
                    from: "lots",
                    localField: "lotId",
                    foreignField: "_id",
                    as: "lot"
                }
            },
            {
                $unwind: "$lot"
            },
            {
                $project: {
                    "user.fullName": 1,
                    "user.email": 1,
                    bidAmount: 1,
                    auctionId: 1,
                    lotId: 1,
                    auction: 1,
                    lot: 1
                },

            },
            ...(userName ? [{
                $match: {
                    "user.fullName": {
                        $regex: userName,
                        $options: "i"
                    }
                }
            }] : []),
            ...(
                userEmail ? [{
                    $match: {
                        "user.email": {
                            $regex: userEmail,
                            $options: "i"
                        }
                    }
                }] : []
            ),
            {
                $facet: {
                    data: [
                        { $sort: { createdAt: -1 } },
                        { $skip: skip },
                        { $limit: pageSize }
                    ],
                    totalCount: [
                        { $count: "total" }
                    ]
                }
            }
        ]);
        const bidss = bids[0].data;
        const total = bids[0].totalCount[0]?.total || 0;
        return res.status(200).json({
            success: true,
            message: "Bids retrieved successfully.",
            data: bidss,
            pagination: {
                total,
                currentPage,
                pageSize,
                totalPages: Math.ceil(total / pageSize),
            }
        });
    } catch (e) {
        console.log(e);
        return res.status(e.statusCode || 500).json({
            success: false,
            message: e?.message || "Something went wrong."
        })
    }
}