# Advanced Query Examples for TopBalance Entity

## 1. Time-based Filtering with Custom Parameters

```graphql
# Get whale holders that were updated in the last 24 hours
{
  topBalances(
    where: {
      and: [
        { category: "whale" }
        { lastUpdated_gte: "1640995200" } # Unix timestamp for last 24h
      ]
    }
    orderBy: lastUpdated
    orderDirection: desc
  ) {
    id
    address
    balance
    category
    lastUpdated
    blockNumber
  }
}
```

## 2. Token-specific Filtering

```graphql
# Get top holders for a specific token with custom filters
{
  topBalances(
    where: {
      and: [
        { tokenAddress: "0xa0b86a33e6441e0d7e0d1eb5ad8f6e1a2a0f2d9a" }
        { minBalance_gte: "1000000000000000000" } # >= 1 token
        { category_in: ["whale", "large", "medium"] }
      ]
    }
    orderBy: rank
    orderDirection: asc
    first: 100
  ) {
    id
    address
    balance
    tokenSymbol
    rank
    percentage
    category
    isVerified
    tags
  }
}
```

## 3. Pagination with Custom Parameters

```graphql
# Paginated query for verified large holders
{
  topBalances(
    where: { and: [{ isVerified: true }, { category: "large" }] }
    orderBy: balance
    orderDirection: desc
    first: 20
    skip: 40 # Skip first 40 results (page 3)
  ) {
    id
    address
    balance
    percentage
    category
    tags
  }
}
```

## 4. Statistical Queries

```graphql
# Get distribution of holder categories
{
  whales: topBalances(where: { category: "whale" }, first: 1000) {
    id
    balance
  }

  large: topBalances(where: { category: "large" }, first: 1000) {
    id
    balance
  }

  medium: topBalances(where: { category: "medium" }, first: 1000) {
    id
    balance
  }

  small: topBalances(where: { category: "small" }, first: 1000) {
    id
    balance
  }
}
```

## 5. Multi-token Analysis

```graphql
# Compare top holders across multiple tokens
{
  token1Holders: topBalances(
    where: {
      tokenAddress: "0xa0b86a33e6441e0d7e0d1eb5ad8f6e1a2a0f2d9a"
      minBalance_gte: "1000000000000000000000"
    }
    orderBy: balance
    orderDirection: desc
    first: 10
  ) {
    address
    balance
    tokenSymbol
    category
  }

  token2Holders: topBalances(
    where: {
      tokenAddress: "0xb0c87a44e6441e0d7e0d1eb5ad8f6e1a2a0f2d9b"
      minBalance_gte: "1000000000000000000000"
    }
    orderBy: balance
    orderDirection: desc
    first: 10
  ) {
    address
    balance
    tokenSymbol
    category
  }
}
```

## 6. Risk Analysis Queries

```graphql
# Identify potential risk addresses (large unverified holders)
{
  topBalances(
    where: {
      and: [
        { isVerified: false }
        { minBalance_gte: "100000000000000000000" } # >= 100 tokens
        { category_in: ["whale", "large"] }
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
    category
    isVerified
    tags
    lastUpdated
  }
}
```

## 7. Performance Monitoring

```graphql
# Track recent balance changes for large holders
{
  balanceUpdates(
    where: {
      and: [
        { timestamp_gte: "1640995200" } # Last 24 hours
        { balanceDelta_gte: "10000000000000000000" } # >= 10 token change
      ]
    }
    orderBy: timestamp
    orderDirection: desc
    first: 100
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

## 8. Holder Segmentation

```graphql
# Get holders by different verification and category combinations
{
  verifiedWhales: topBalances(
    where: { and: [{ category: "whale" }, { isVerified: true }] }
    first: 1000
  ) {
    id
    address
    balance
  }

  unverifiedWhales: topBalances(
    where: { and: [{ category: "whale" }, { isVerified: false }] }
    first: 1000
  ) {
    id
    address
    balance
  }
}
```

## 9. Tag-based Filtering

```graphql
# Get holders with specific tags
{
  highValueHolders: topBalances(
    where: { tags_contains: ["high-value"] }
    orderBy: balance
    orderDirection: desc
    first: 50
  ) {
    address
    balance
    tags
    category
  }

  whaleTagged: topBalances(
    where: { tags_contains: ["whale"] }
    orderBy: balance
    orderDirection: desc
    first: 50
  ) {
    address
    balance
    tags
    category
  }
}
```

## 10. Combined Entity Queries

```graphql
# Get comprehensive data including token info and stats
{
  topBalances(
    where: { minBalance_gte: "1000000000000000000000" }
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
  }

  tokenInfos {
    id
    symbol
    name
    totalSupply
    holdersCount
  }

  globalStats {
    id
    totalTokens
    totalHolders
    totalTransfers
    lastUpdated
  }
}
```
