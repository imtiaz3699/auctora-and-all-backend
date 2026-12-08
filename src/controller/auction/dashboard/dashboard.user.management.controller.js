import {User,UserApp} from '../../../models/user.model.js'

export const createDashboardUser = async (req,res) => {
    const {fullName,email,password,appName,roleId} = req.body;
    try {
        const userExists = await UserApp.find({email,appName});

    }catch (e) {
        console.log(e);
    }

}

