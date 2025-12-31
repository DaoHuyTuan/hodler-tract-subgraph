# Hodler Tract Subgraph

A subgraph for tracking top token balances with support for custom parameters and filtering.

## Features

- Track top token holders for ERC20 tokens
- Query with custom parameters for advanced filtering
- Real-time balance updates
- Token metadata and statistics
- Ranking and percentage calculations

## Entity: TopBalance

The main entity that tracks token balances with custom parameters:

```graphql
type TopBalance @entity {
  id: ID!
  address: Bytes!
  balance: BigInt!
  tokenAddress: Bytes!
  tokenSymbol: String
  tokenName: String
  rank: BigInt!
  percentage: BigDecimal!
  lastUpdated: BigInt!
  blockNumber: BigInt!
  transactionHash: Bytes!
  # Custom parameters for filtering
  minBalance: BigInt
  category: String
  isVerified: Boolean
  tags: [String!]
}
```

## Query Examples

### 1. Get Top Balances with Minimum Balance Filter

```graphql
{
  topBalances(
    where: {
      minBalance_gte: "1000000000000000000000" # >= 1000 tokens
    }
    orderBy: balance
    orderDirection: desc
    first: 10
  ) {
    id
    address
    balance
    tokenSymbol
    category
    isVerified
    tags
    rank
    percentage
  }
}
```

### 2. Filter by Category (Custom Parameter)

```graphql
{
  topBalances(
    where: { category: "whale" }
    orderBy: balance
    orderDirection: desc
  ) {
    id
    address
    balance
    tokenSymbol
    category
    isVerified
    tags
  }
}
```

### 3. Filter by Verified Status

```graphql
{
  topBalances(
    where: { isVerified: true }
    orderBy: rank
    orderDirection: asc
    first: 20
  ) {
    id
    address
    balance
    tokenSymbol
    rank
    percentage
    category
  }
}
```

### 4. Filter by Tags (Contains specific tag)

```graphql
{
  topBalances(
    where: { tags_contains: ["whale"] }
    orderBy: balance
    orderDirection: desc
  ) {
    id
    address
    balance
    tags
    category
  }
}
```

### 5. Complex Query with Multiple Custom Parameters

```graphql
{
  topBalances(
    where: {
      and: [
        { minBalance_gte: "100000000000000000000" } # >= 100 tokens
        { category_in: ["whale", "large"] }
        { isVerified: true }
        { tags_contains: ["high-value"] }
      ]
    }
    orderBy: balance
    orderDirection: desc
    first: 50
  ) {
    id
    address
    balance
    tokenSymbol
    tokenName
    category
    isVerified
    tags
    rank
    percentage
    lastUpdated
  }
}
```

### 6. Get Balance Updates for Specific Address

```graphql
{
  balanceUpdates(
    where: { address: "0x1234567890123456789012345678901234567890" }
    orderBy: timestamp
    orderDirection: desc
    first: 10
  ) {
    id
    address
    tokenAddress
    oldBalance
    newBalance
    balanceDelta
    timestamp
    transactionHash
  }
}
```

## Custom Parameter Categories

The subgraph automatically categorizes holders based on their balance:

- **whale**: > 1000 tokens (isVerified: true, tags: ["high-value", "whale"])
- **large**: > 100 tokens (tags: ["large-holder"])
- **medium**: > 10 tokens (tags: ["medium-holder"])
- **small**: <= 10 tokens (tags: ["small-holder"])

## Setup and Deployment

1. Install dependencies:

```bash
npm install
```

2. Generate code:

```bash
npm run codegen
```

3. Build the subgraph:

```bash
npm run build
```

4. Deploy to local node:

```bash
npm run create-local
npm run deploy-local
```

## Configuration

Update the `subgraph.yaml` file to configure:

- Token contract address
- Start block
- Network (mainnet, polygon, etc.)

## GraphQL Endpoint

After deployment, your subgraph will be available at:

- Local: `http://localhost:8000/subgraphs/name/hodler-tract-subgraph`
- The Graph Studio: Based on your deployment

## License

MIT
