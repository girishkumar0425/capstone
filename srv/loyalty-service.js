const cds = require('@sap/cds');

module.exports = cds.service.impl(function () {

    const {
        Customers,
        Transactions,
        Redemptions
    } = cds.entities('loyalty');


    // --------------------------------------------------
    // Calculate points
    // Online  -> 10 points for every ₹100
    // Store   -> 5 points for every ₹100
    // --------------------------------------------------
    function calculatePoints(channel, amount) {

        const value = Number(amount);

        if (channel === 'Online') {
            return Math.floor(value * 0.10);
        }

        if (channel === 'Store') {
            return Math.floor(value * 0.05);
        }

        return 0;
    }


    // --------------------------------------------------
    // Calculate customer tier
    // Bronze -> below 500
    // Silver -> 500 to 999
    // Gold   -> 1000+
    // --------------------------------------------------
    function calculateTier(points) {

        const value = Number(points);

        if (value >= 1000) {
            return 'Gold';
        }

        if (value >= 500) {
            return 'Silver';
        }

        return 'Bronze';
    }


    // --------------------------------------------------
    // Before creating a transaction
    // Automatically calculate points
    // --------------------------------------------------
    this.before('CREATE', 'Transactions', async (req) => {

        if (!req.data.customer_ID) {
            return req.error(
                400,
                'Customer is required'
            );
        }

        if (!req.data.channel) {
            return req.error(
                400,
                'Channel is required'
            );
        }

        if (req.data.amount == null) {
            return req.error(
                400,
                'Amount is required'
            );
        }

        if (Number(req.data.amount) <= 0) {
            return req.error(
                400,
                'Amount must be greater than zero'
            );
        }

        if (
            req.data.channel !== 'Online' &&
            req.data.channel !== 'Store'
        ) {
            return req.error(
                400,
                'Channel must be Online or Store'
            );
        }


        req.data.pointsEarned =
            calculatePoints(
                req.data.channel,
                req.data.amount
            );


        if (!req.data.txnDate) {
            req.data.txnDate =
                new Date().toISOString();
        }
    });


    // --------------------------------------------------
    // After creating transaction
    // Update customer's points and tier
    // --------------------------------------------------
    this.after('CREATE', 'Transactions', async (transaction) => {

        if (!transaction.customer_ID) {
            return;
        }


        const customer =
            await SELECT.one
                .from(Customers)
                .where({
                    ID: transaction.customer_ID
                });


        if (!customer) {
            return;
        }


        const oldPoints =
            Number(customer.totalPoints || 0);

        const earnedPoints =
            Number(transaction.pointsEarned || 0);

        const newPoints =
            oldPoints + earnedPoints;


        const newTier =
            calculateTier(newPoints);


        await UPDATE(Customers)
            .set({
                totalPoints: newPoints,
                tier: newTier
            })
            .where({
                ID: transaction.customer_ID
            });
    });


    // --------------------------------------------------
    // Before creating redemption
    // Validate available points
    // --------------------------------------------------
    this.before('CREATE', 'Redemptions', async (req) => {

        if (!req.data.customer_ID) {
            return req.error(
                400,
                'Customer is required'
            );
        }


        if (req.data.pointsUsed == null) {
            return req.error(
                400,
                'Points are required'
            );
        }


        const pointsUsed =
            Number(req.data.pointsUsed);


        if (pointsUsed <= 0) {
            return req.error(
                400,
                'Points used must be greater than zero'
            );
        }


        const customer =
            await SELECT.one
                .from(Customers)
                .where({
                    ID: req.data.customer_ID
                });


        if (!customer) {
            return req.error(
                404,
                'Customer not found'
            );
        }


        const availablePoints =
            Number(customer.totalPoints || 0);


        if (pointsUsed > availablePoints) {

            return req.error(
                400,
                `Insufficient points. Available points: ${availablePoints}`
            );
        }


        if (!req.data.redeemDate) {
            req.data.redeemDate =
                new Date().toISOString();
        }


        if (!req.data.remarks) {
            req.data.remarks =
                'Reward Redemption';
        }
    });


    // --------------------------------------------------
    // After redemption
    // Deduct points from customer
    // --------------------------------------------------
    this.after('CREATE', 'Redemptions', async (redemption) => {

        if (!redemption.customer_ID) {
            return;
        }


        const customer =
            await SELECT.one
                .from(Customers)
                .where({
                    ID: redemption.customer_ID
                });


        if (!customer) {
            return;
        }


        const oldPoints =
            Number(customer.totalPoints || 0);

        const usedPoints =
            Number(redemption.pointsUsed || 0);


        const newPoints =
            oldPoints - usedPoints;


        // Extra safety check
        if (newPoints < 0) {
            return;
        }


        const newTier =
            calculateTier(newPoints);


        await UPDATE(Customers)
            .set({
                totalPoints: newPoints,
                tier: newTier
            })
            .where({
                ID: redemption.customer_ID
            });
    });


    // ==================================================
    // ACTION: Record Purchase
    // ==================================================

    this.on(
        'recordPurchase',
        async (req) => {

            const {
                customerID,
                channel,
                amount
            } = req.data;


            // -------------------------------
            // Validation
            // -------------------------------

            if (!customerID) {
                return req.error(
                    400,
                    'Customer is required'
                );
            }


            if (!channel) {
                return req.error(
                    400,
                    'Channel is required'
                );
            }


            if (amount == null) {
                return req.error(
                    400,
                    'Amount is required'
                );
            }


            if (
                channel !== 'Online' &&
                channel !== 'Store'
            ) {
                return req.error(
                    400,
                    'Channel must be Online or Store'
                );
            }


            if (Number(amount) <= 0) {
                return req.error(
                    400,
                    'Amount must be greater than zero'
                );
            }


            // -------------------------------
            // Find customer
            // -------------------------------

            const customer =
                await SELECT.one
                    .from(Customers)
                    .where({
                        ID: customerID
                    });


            if (!customer) {
                return req.error(
                    404,
                    'Customer not found'
                );
            }


            // -------------------------------
            // Calculate points
            // -------------------------------

            const pointsEarned =
                calculatePoints(
                    channel,
                    amount
                );


            // -------------------------------
            // Create transaction
            // -------------------------------

            const transaction = {

                ID: cds.utils.uuid(),

                customer_ID: customerID,

                channel: channel,

                amount: amount,

                txnDate:
                    new Date().toISOString(),

                pointsEarned:
                    pointsEarned
            };


            await INSERT
                .into(Transactions)
                .entries(transaction);


            // -------------------------------
            // Update customer points
            // -------------------------------

            const oldPoints =
                Number(customer.totalPoints || 0);


            const newPoints =
                oldPoints + pointsEarned;


            const newTier =
                calculateTier(newPoints);


            await UPDATE(Customers)
                .set({

                    totalPoints:
                        newPoints,

                    tier:
                        newTier

                })
                .where({

                    ID:
                        customerID

                });


            // -------------------------------
            // Return transaction
            // -------------------------------

            return transaction;
        }
    );


    // ==================================================
    // ACTION: Redeem Points
    // ==================================================

    this.on(
        'redeemPoints',
        async (req) => {

            const {
                customerID,
                pointsUsed,
                remarks
            } = req.data;


            // -------------------------------
            // Validation
            // -------------------------------

            if (!customerID) {

                return req.error(
                    400,
                    'Customer is required'
                );
            }


            if (pointsUsed == null) {

                return req.error(
                    400,
                    'Points are required'
                );
            }


            const used =
                Number(pointsUsed);


            if (
                !Number.isInteger(used) ||
                used <= 0
            ) {

                return req.error(
                    400,
                    'Points used must be a positive whole number'
                );
            }


            // -------------------------------
            // Find customer
            // -------------------------------

            const customer =
                await SELECT.one
                    .from(Customers)
                    .where({
                        ID: customerID
                    });


            if (!customer) {

                return req.error(
                    404,
                    'Customer not found'
                );
            }


            // -------------------------------
            // Check available points
            // -------------------------------

            const availablePoints =
                Number(
                    customer.totalPoints || 0
                );


            if (used > availablePoints) {

                return req.error(
                    400,
                    `Insufficient points. Available points: ${availablePoints}`
                );
            }


            // -------------------------------
            // Create redemption
            // -------------------------------

            const redemption = {

                ID: cds.utils.uuid(),

                customer_ID:
                    customerID,

                pointsUsed:
                    used,

                redeemDate:
                    new Date().toISOString(),

                remarks:
                    remarks ||
                    'Reward Redemption'
            };


            await INSERT
                .into(Redemptions)
                .entries(redemption);


            // -------------------------------
            // Deduct points
            // -------------------------------

            const newPoints =
                availablePoints - used;


            const newTier =
                calculateTier(newPoints);


            await UPDATE(Customers)
                .set({

                    totalPoints:
                        newPoints,

                    tier:
                        newTier

                })
                .where({

                    ID:
                        customerID

                });


            // -------------------------------
            // Return redemption
            // -------------------------------

            return redemption;
        }
    );

});