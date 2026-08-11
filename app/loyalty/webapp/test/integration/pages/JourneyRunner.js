sap.ui.define([
    "sap/fe/test/JourneyRunner",
	"loyalty/test/integration/pages/CustomersList.gen",
	"loyalty/test/integration/pages/CustomersObjectPage.gen",
	"loyalty/test/integration/pages/TransactionsObjectPage.gen"
], function (JourneyRunner, CustomersListGenerated, CustomersObjectPageGenerated, TransactionsObjectPageGenerated) {
    'use strict';

    const runner = new JourneyRunner({
        launchUrl: sap.ui.require.toUrl('loyalty') + '/test/flp.html#app-preview',
        pages: {
			onTheCustomersListGenerated: CustomersListGenerated,
			onTheCustomersObjectPageGenerated: CustomersObjectPageGenerated,
			onTheTransactionsObjectPageGenerated: TransactionsObjectPageGenerated
        },
        async: true
    });

    return runner;
});

