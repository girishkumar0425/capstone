using loyalty as db from '../db/schema';

@path: '/odata/v4/loyalty'
service LoyaltyService {

  entity Customers
    as projection on db.Customers;

  @readonly
  entity Transactions
    as projection on db.Transactions;

  @readonly
  entity Redemptions
    as projection on db.Redemptions;

  entity RewardPolicies
    as projection on db.RewardPolicies;

  action recordPurchase(
    customerID : UUID,
    channel    : String,
    amount     : Decimal(10,2)
  ) returns Transactions;

  action redeemPoints(
    customerID : UUID,
    pointsUsed : Integer,
    remarks    : String
  ) returns Redemptions;
}