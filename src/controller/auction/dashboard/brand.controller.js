import Brand from '../../../models/auction/brand.model.js'

export const createBrand = async (req, res) => {
    const { title, description } = req.body;
    try {
        const brandExists = await Brand.findOne({ title: title })
        if (brandExists) {
            return res.status(400).json({
                success: true,
                message: "Brand exists already."
            })
        }
        const brand = await Brand.create({ title, description });
        return res.status(200).json({
            success: true,
            message: "Brand created successfully.",
            brand: brand,
        })
    } catch (e) {
        console.log(e);
        return res.status(e.statusCode || 500).json({
            success: false,
            message: e.message || "Server error"
        })
    }
}
// export const updateBrand = async (req, res) => {
//     const { id } = req.params.id;
//     try {
//         const res = await 
//     } catch (e) {
//         console.log(e);
//         return res.status(e.statusCode || 500).json({
//             success: false,
//             message: e.message || "server error "
//         })
//     }
// }