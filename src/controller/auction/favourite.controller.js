import Favourite from "../../models/auction/favourites.model.js";

export const addOrRemoveFavourite = async (req, res) => {
    if (!req.body) {
        return res.status(400).json({
            success: false,
            message: "Request body cannot be empty."
        })
    }
    const { userId, lotId } = req.body;
    try {
        const isFavouriteExists = await Favourite.findOneAndDelete({ userId, lotId });
        if (isFavouriteExists) {
            return res.status(200).json({
                success: true,
                message: "Removed from favourites"
            })
        }
        const favourite = await Favourite.create({ userId, lotId })
        return res.status(200).json({
            success: true,
            message: "Favourites Added",
            data: favourite,
        })
    } catch (e) {
        console.log(e)
        return res.status(e.statusCode || 500).json({
            success: false,
            message: e?.message || "Server error.",
        })
    }
}

export const getMyFavourites = async (req, res) => {
    const page = parseInt(req.query.page || 1);
    const limit = parseInt(req.query.limit || 1);
    const skip = (page - 1) * limit;
    const userId = req.user.id
    try {
        const favourites = await Favourite.find({ userId })
            .populate("lotId")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
        const totalFavourites = await Favourite.countDocuments();
        return res.status(200).json({
            success: false,
            message: "Favourite does not exists.",
            data: favourites,
            pagination: {
                limit: limit,
                currentPage: page,
                total: totalFavourites,
                totalPages: Math.ceil(totalFavourites / Number(limit))
            }
        })
    } catch (e) {
        console.log(e);
        return res.status(e.statusCode || 500).json({
            success: false,
            message: e.message || "server error"
        })
    }
}