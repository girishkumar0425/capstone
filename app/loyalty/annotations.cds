using LoyaltyService as service from '../../srv/loyalty-service';

annotate service.Customers with @(
    UI.HeaderInfo : {
        TypeName : 'Customer',
        TypeNamePlural : 'Customers',
        Title : {
            $Type : 'UI.DataField',
            Value : name
        },
        Description : {
            $Type : 'UI.DataField',
            Value : email
        }
    },

    UI.FieldGroup #CustomerInformation : {
        $Type : 'UI.FieldGroupType',
        Data : [
            {
                $Type : 'UI.DataField',
                Label : 'Name',
                Value : name
            },
            {
                $Type : 'UI.DataField',
                Label : 'Email',
                Value : email
            },
            {
                $Type : 'UI.DataField',
                Label : 'Total Points',
                Value : totalPoints
            },
            {
                $Type : 'UI.DataField',
                Label : 'Tier',
                Value : tier
            }
        ]
    },

    UI.Facets : [
        {
            $Type : 'UI.ReferenceFacet',
            ID : 'CustomerInformationFacet',
            Label : 'Customer Information',
            Target : '@UI.FieldGroup#CustomerInformation'
        },
        {
            $Type : 'UI.ReferenceFacet',
            ID : 'TransactionHistoryFacet',
            Label : 'Transaction History',
            Target : 'transactions/@UI.LineItem'
        },
        {
            $Type : 'UI.ReferenceFacet',
            ID : 'RedemptionHistoryFacet',
            Label : 'Redemption History',
            Target : 'redemptions/@UI.LineItem'
        }
    ],

    UI.LineItem : [
        {
            $Type : 'UI.DataField',
            Label : 'Name',
            Value : name
        },
        {
            $Type : 'UI.DataField',
            Label : 'Email',
            Value : email
        },
        {
            $Type : 'UI.DataField',
            Label : 'Total Points',
            Value : totalPoints
        },
        {
            $Type : 'UI.DataField',
            Label : 'Tier',
            Value : tier
        }
    ]
);


annotate service.Transactions with @(
    UI.HeaderInfo : {
        TypeName : 'Transaction',
        TypeNamePlural : 'Transactions',
        Title : {
            $Type : 'UI.DataField',
            Value : channel
        },
        Description : {
            $Type : 'UI.DataField',
            Value : txnDate
        }
    },

    UI.FieldGroup #TransactionInformation : {
        $Type : 'UI.FieldGroupType',
        Data : [
            {
                $Type : 'UI.DataField',
                Label : 'Channel',
                Value : channel
            },
            {
                $Type : 'UI.DataField',
                Label : 'Amount',
                Value : amount
            },
            {
                $Type : 'UI.DataField',
                Label : 'Transaction Date',
                Value : txnDate
            },
            {
                $Type : 'UI.DataField',
                Label : 'Points Earned',
                Value : pointsEarned
            }
        ]
    },

    UI.Facets : [
        {
            $Type : 'UI.ReferenceFacet',
            ID : 'TransactionInformationFacet',
            Label : 'Transaction Information',
            Target : '@UI.FieldGroup#TransactionInformation'
        }
    ],

    UI.LineItem : [
        {
            $Type : 'UI.DataField',
            Label : 'Channel',
            Value : channel
        },
        {
            $Type : 'UI.DataField',
            Label : 'Amount',
            Value : amount
        },
        {
            $Type : 'UI.DataField',
            Label : 'Transaction Date',
            Value : txnDate
        },
        {
            $Type : 'UI.DataField',
            Label : 'Points Earned',
            Value : pointsEarned
        }
    ]
);


annotate service.Redemptions with @(
    UI.HeaderInfo : {
        TypeName : 'Redemption',
        TypeNamePlural : 'Redemptions',
        Title : {
            $Type : 'UI.DataField',
            Value : remarks
        },
        Description : {
            $Type : 'UI.DataField',
            Value : redeemDate
        }
    },

    UI.FieldGroup #RedemptionInformation : {
        $Type : 'UI.FieldGroupType',
        Data : [
            {
                $Type : 'UI.DataField',
                Label : 'Points Used',
                Value : pointsUsed
            },
            {
                $Type : 'UI.DataField',
                Label : 'Redeem Date',
                Value : redeemDate
            },
            {
                $Type : 'UI.DataField',
                Label : 'Remarks',
                Value : remarks
            }
        ]
    },

    UI.Facets : [
        {
            $Type : 'UI.ReferenceFacet',
            ID : 'RedemptionInformationFacet',
            Label : 'Redemption Information',
            Target : '@UI.FieldGroup#RedemptionInformation'
        }
    ],

    UI.LineItem : [
        {
            $Type : 'UI.DataField',
            Label : 'Points Used',
            Value : pointsUsed
        },
        {
            $Type : 'UI.DataField',
            Label : 'Redeem Date',
            Value : redeemDate
        },
        {
            $Type : 'UI.DataField',
            Label : 'Remarks',
            Value : remarks
        }
    ]
);