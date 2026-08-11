namespace loyalty;

using { cuid, managed } from '@sap/cds/common';

entity Customers : cuid, managed {
    name        : String(100) not null;
    email       : String(150) not null;
    totalPoints : Integer default 0;
    tier        : String(20) default 'Bronze';

    transactions : Composition of many Transactions
        on transactions.customer = $self;

    redemptions : Composition of many Redemptions
        on redemptions.customer = $self;
}

entity Transactions : cuid, managed {
    customer     : Association to Customers not null;
    channel      : String(20) not null;
    amount       : Decimal(10,2) not null;
    txnDate      : DateTime not null;
    pointsEarned : Integer default 0;
}

entity Redemptions : cuid, managed {
    customer   : Association to Customers not null;
    pointsUsed : Integer not null;
    redeemDate : DateTime not null;
    remarks    : String(255);
}

entity RewardPolicies : cuid, managed {
    name           : String(100) not null;
    channel        : String(20) not null;
    rupeePerPoint  : Decimal(10,2) default 1;
    pointsPerRupee : Decimal(10,2) default 0.05;
    active         : Boolean default true;
}