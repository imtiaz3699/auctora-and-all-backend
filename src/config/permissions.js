
const auctionDashboardPermissions = {
    bids: {
        label: "Bid Management",
        permissions: [
            {
                label: "Create Bid",
                value: "bids.create"
            },
            {
                label: "Read Bid",
                value: "bids.read"
            },
            {
                label: "Update Bid",
                value: "bids.update"
            },
            {
                label: "Delete Bid",
                value: "bids.delete"
            }
        ]
    },
    users: {
        label: "User Management",
        permissions: [
            {
                label: "Create Users",
                value: "users.create"
            },
            {
                label: "View Users",
                value: "users.read"
            },
            {
                label: "Update Users",
                value: "users.update"
            },
            {
                label: "Delete Users",
                value: "users.delete"
            }
        ]
    },

    auctions: {
        label: "Auction Management",
        permissions: [
            {
                label: "Create Auctions",
                value: "auctions.create"
            },
            {
                label: "View Auctions",
                value: "auctions.read"
            },
            {
                label: "Update Auctions",
                value: "auctions.update"
            },
            {
                label: "Delete Auctions",
                value: "auctions.delete"
            }
        ]
    },

    lots: {
        label: "Lot Management",
        permissions: [
            {
                label: "Create Lots",
                value: "lots.create"
            },
            {
                label: "View Lots",
                value: "lots.read"
            },
            {
                label: "Update Lots",
                value: "lots.update"
            },
            {
                label: "Delete Lots",
                value: "lots.delete"
            }
        ]
    },
    lots: {
        label: "Category Management",
        permissions: [
            {
                label: "Create Category",
                value: "category.create"
            },
            {
                label: "View Category",
                value: "category.read"
            },
            {
                label: "Update Category",
                value: "category.update"
            },
            {
                label: "Delete Category",
                value: "category.delete"
            }
        ]
    },
    all: {
        label: "All Permissions",
        permissions: [
            {
                label: "All Permissions",
                value: "all"
            }
        ]
    }
};

export const permission = {
    auctionDashboard: auctionDashboardPermissions,
    // auction: auctionPermissions,
    // erp: erpPermissions
}

export default auctionDashboardPermissions;
