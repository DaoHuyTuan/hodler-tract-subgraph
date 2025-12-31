const fs = require("fs");
const path = require("path");

// Configuration
const SEPOLIA_API_URL = "https://api-sepolia.etherscan.io/api";
const CONTRACT_ADDRESS = "0x922b4a6aDBeD55234400847600aD843ebd707020"; // Your Sepolia contract
const API_KEY = "YourApiKeyToken"; // Replace with your Etherscan API key

async function fetchContractABI(contractAddress) {
  try {
    const url = `${SEPOLIA_API_URL}?module=contract&action=getabi&address=${contractAddress}&apikey=${API_KEY}`;

    console.log(`🔄 Fetching ABI for contract: ${contractAddress}`);
    console.log(`📡 API URL: ${url}`);

    const response = await fetch(url);
    const data = await response.json();

    if (data.status === "1" && data.result) {
      console.log("✅ ABI fetched successfully!");

      // Parse the ABI string to JSON object
      const abi = JSON.parse(data.result);

      // Pretty print the ABI
      const prettyABI = JSON.stringify(abi, null, 2);

      // Create abis directory if it doesn't exist
      const abisDir = path.join(__dirname, "..", "abis");
      if (!fs.existsSync(abisDir)) {
        fs.mkdirSync(abisDir, { recursive: true });
      }

      // Save the ABI to file
      const fileName = "HodlerTrackFactory.json";
      const filePath = path.join(abisDir, fileName);
      fs.writeFileSync(filePath, prettyABI);

      console.log(`💾 ABI saved to: ${filePath}`);

      // Also create a backup with original filename
      fs.writeFileSync(path.join(abisDir, "ERC20.json"), prettyABI);
      console.log(`💾 Backup saved to: ${path.join(abisDir, "ERC20.json")}`);

      // Display some info about the contract
      console.log("\n📋 Contract Information:");
      console.log(
        `- Functions: ${abi.filter((item) => item.type === "function").length}`
      );
      console.log(
        `- Events: ${abi.filter((item) => item.type === "event").length}`
      );
      console.log(
        `- Constructor: ${abi.filter((item) => item.type === "constructor").length > 0 ? "Yes" : "No"}`
      );

      // List all function names
      const functions = abi
        .filter((item) => item.type === "function")
        .map((item) => item.name);
      console.log("\n🔧 Available Functions:");
      functions.forEach((fn) => console.log(`  - ${fn}`));

      // List all events
      const events = abi
        .filter((item) => item.type === "event")
        .map((item) => item.name);
      if (events.length > 0) {
        console.log("\n📢 Available Events:");
        events.forEach((event) => console.log(`  - ${event}`));
      }

      return abi;
    } else if (data.status === "0") {
      console.error("❌ Error fetching ABI:", data.result);
      console.log("\n💡 Possible solutions:");
      console.log(
        "  1. Make sure the contract is verified on Sepolia Etherscan"
      );
      console.log("  2. Check if the contract address is correct");
      console.log("  3. Verify your API key is valid");
      console.log(
        `  4. Visit: https://sepolia.etherscan.io/address/${contractAddress}`
      );
      return null;
    } else {
      console.error("❌ Unexpected response:", data);
      return null;
    }
  } catch (error) {
    console.error("❌ Error:", error.message);
    console.log(
      "\n💡 Make sure you have internet connection and the API endpoint is accessible"
    );
    return null;
  }
}

async function fetchSourceCode(contractAddress) {
  try {
    const url = `${SEPOLIA_API_URL}?module=contract&action=getsourcecode&address=${contractAddress}&apikey=${API_KEY}`;

    console.log(`\n🔄 Fetching source code for additional info...`);

    const response = await fetch(url);
    const data = await response.json();

    if (data.status === "1" && data.result && data.result[0]) {
      const contractInfo = data.result[0];
      console.log("\n📄 Contract Details:");
      console.log(`  - Name: ${contractInfo.ContractName}`);
      console.log(`  - Compiler: ${contractInfo.CompilerVersion}`);
      console.log(
        `  - Optimization: ${contractInfo.OptimizationUsed === "1" ? "Enabled" : "Disabled"}`
      );
      console.log(`  - License: ${contractInfo.LicenseType || "None"}`);

      return contractInfo;
    }
  } catch (error) {
    console.log("⚠️  Could not fetch source code details");
  }

  return null;
}

async function main() {
  console.log("🚀 Hodler Tract ABI Fetcher\n");

  // Validate API key
  if (API_KEY === "YourApiKeyToken") {
    console.log("⚠️  Please set your Etherscan API key in the script");
    console.log("Get your API key at: https://etherscan.io/apis");
    console.log('Then replace "YourApiKeyToken" with your actual key\n');
  }

  // Fetch ABI
  const abi = await fetchContractABI(CONTRACT_ADDRESS);

  if (abi) {
    // Fetch additional contract info
    await fetchSourceCode(CONTRACT_ADDRESS);

    console.log("\n✅ Success! ABI has been fetched and saved.");
    console.log("\nNext steps:");
    console.log("1. Update your API key if needed");
    console.log("2. Run: npm run codegen");
    console.log("3. Run: npm run build");
  } else {
    console.log(
      "\n❌ Failed to fetch ABI. Please check the error messages above."
    );
  }
}

// Run the script
main().catch(console.error);
