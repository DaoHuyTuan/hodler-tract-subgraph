import {
  BigInt,
  BigDecimal,
  Address,
  Bytes,
  log,
} from "@graphprotocol/graph-ts";
import { Transfer } from "../generated/ERC20Token/ERC20";
import { ERC20 } from "../generated/ERC20Token/ERC20";
import {
  TopBalance,
  BalanceUpdate,
  TokenInfo,
  GlobalStats,
} from "../generated/schema";

const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000";
const TOP_HOLDERS_LIMIT = 1000;

export function handleTransfer(event: Transfer): void {
  let tokenAddress = event.address;
  let fromAddress = event.params.from;
  let toAddress = event.params.to;
  let value = event.params.value;

  // Update token info
  updateTokenInfo(tokenAddress, event.block.timestamp);

  // Update global stats
  updateGlobalStats(event.block.timestamp);

  // Skip if it's a mint (from zero address)
  if (fromAddress.toHexString() != ZERO_ADDRESS) {
    updateTopBalance(fromAddress, tokenAddress, event, false);
    createBalanceUpdate(fromAddress, tokenAddress, event, false);
  }

  // Skip if it's a burn (to zero address)
  if (toAddress.toHexString() != ZERO_ADDRESS) {
    updateTopBalance(toAddress, tokenAddress, event, true);
    createBalanceUpdate(toAddress, tokenAddress, event, true);
  }

  // Recalculate rankings and percentages
  recalculateRankings(tokenAddress);
}

function updateTopBalance(
  address: Address,
  tokenAddress: Address,
  event: Transfer,
  isReceiver: boolean
): void {
  let topBalanceId = address.toHexString() + "-" + tokenAddress.toHexString();
  let topBalance = TopBalance.load(topBalanceId);

  if (topBalance == null) {
    topBalance = new TopBalance(topBalanceId);
    topBalance.address = address;
    topBalance.tokenAddress = tokenAddress;
    topBalance.balance = BigInt.fromI32(0);
    topBalance.rank = BigInt.fromI32(0);
    topBalance.percentage = BigDecimal.fromString("0");
    topBalance.minBalance = BigInt.fromI32(0);
    topBalance.category = "standard";
    topBalance.isVerified = false;
    topBalance.tags = [];
  }

  // Get current balance from contract
  let contract = ERC20.bind(tokenAddress);
  let balanceResult = contract.try_balanceOf(address);

  if (!balanceResult.reverted) {
    let oldBalance = topBalance.balance;
    topBalance.balance = balanceResult.value;

    // Update token metadata
    let symbolResult = contract.try_symbol();
    let nameResult = contract.try_name();

    if (!symbolResult.reverted) {
      topBalance.tokenSymbol = symbolResult.value;
    }
    if (!nameResult.reverted) {
      topBalance.tokenName = nameResult.value;
    }

    // Set custom parameters based on balance size
    if (topBalance.balance.gt(BigInt.fromString("1000000000000000000000"))) {
      // > 1000 tokens
      topBalance.category = "whale";
      topBalance.isVerified = true;
      topBalance.tags = ["high-value", "whale"];
    } else if (
      topBalance.balance.gt(BigInt.fromString("100000000000000000000"))
    ) {
      // > 100 tokens
      topBalance.category = "large";
      topBalance.tags = ["large-holder"];
    } else if (
      topBalance.balance.gt(BigInt.fromString("10000000000000000000"))
    ) {
      // > 10 tokens
      topBalance.category = "medium";
      topBalance.tags = ["medium-holder"];
    } else {
      topBalance.category = "small";
      topBalance.tags = ["small-holder"];
    }

    topBalance.minBalance = topBalance.balance;
    topBalance.lastUpdated = event.block.timestamp;
    topBalance.blockNumber = event.block.number;
    topBalance.transactionHash = event.transaction.hash;

    topBalance.save();
  }
}

function createBalanceUpdate(
  address: Address,
  tokenAddress: Address,
  event: Transfer,
  isReceiver: boolean
): void {
  let updateId =
    event.transaction.hash.toHexString() +
    "-" +
    event.logIndex.toString() +
    "-" +
    address.toHexString();
  let balanceUpdate = new BalanceUpdate(updateId);

  balanceUpdate.address = address;
  balanceUpdate.tokenAddress = tokenAddress;
  balanceUpdate.timestamp = event.block.timestamp;
  balanceUpdate.blockNumber = event.block.number;
  balanceUpdate.transactionHash = event.transaction.hash;
  balanceUpdate.gasPrice = event.transaction.gasPrice;

  // Get current balance
  let contract = ERC20.bind(tokenAddress);
  let currentBalanceResult = contract.try_balanceOf(address);

  if (!currentBalanceResult.reverted) {
    balanceUpdate.newBalance = currentBalanceResult.value;

    // Calculate old balance based on transfer direction
    if (isReceiver) {
      balanceUpdate.oldBalance = currentBalanceResult.value.minus(
        event.params.value
      );
      balanceUpdate.balanceDelta = event.params.value;
    } else {
      balanceUpdate.oldBalance = currentBalanceResult.value.plus(
        event.params.value
      );
      balanceUpdate.balanceDelta = event.params.value.times(BigInt.fromI32(-1));
    }

    balanceUpdate.save();
  }
}

function updateTokenInfo(tokenAddress: Address, timestamp: BigInt): void {
  let tokenInfo = TokenInfo.load(tokenAddress.toHexString());

  if (tokenInfo == null) {
    tokenInfo = new TokenInfo(tokenAddress.toHexString());
    tokenInfo.address = tokenAddress;
    tokenInfo.holdersCount = BigInt.fromI32(0);
    tokenInfo.topHoldersCount = BigInt.fromI32(0);
  }

  let contract = ERC20.bind(tokenAddress);

  let symbolResult = contract.try_symbol();
  let nameResult = contract.try_name();
  let decimalsResult = contract.try_decimals();
  let totalSupplyResult = contract.try_totalSupply();

  if (!symbolResult.reverted) {
    tokenInfo.symbol = symbolResult.value;
  }
  if (!nameResult.reverted) {
    tokenInfo.name = nameResult.value;
  }
  if (!decimalsResult.reverted) {
    tokenInfo.decimals = BigInt.fromI32(decimalsResult.value);
  }
  if (!totalSupplyResult.reverted) {
    tokenInfo.totalSupply = totalSupplyResult.value;
  }

  tokenInfo.lastUpdated = timestamp;
  tokenInfo.save();
}

function updateGlobalStats(timestamp: BigInt): void {
  let stats = GlobalStats.load("global");

  if (stats == null) {
    stats = new GlobalStats("global");
    stats.totalTokens = BigInt.fromI32(0);
    stats.totalHolders = BigInt.fromI32(0);
    stats.totalTransfers = BigInt.fromI32(0);
  }

  stats.totalTransfers = stats.totalTransfers.plus(BigInt.fromI32(1));
  stats.lastUpdated = timestamp;
  stats.save();
}

function recalculateRankings(tokenAddress: Address): void {
  // Note: This is a simplified version. In production, you'd want to
  // implement more efficient ranking calculation
  log.info("Recalculating rankings for token: {}", [
    tokenAddress.toHexString(),
  ]);

  // This would involve loading all TopBalance entities for this token,
  // sorting by balance, and updating ranks and percentages
  // For brevity, we're not implementing the full logic here
}
