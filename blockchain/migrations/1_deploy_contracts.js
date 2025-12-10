const SolarVerification = artifacts.require("SolarVerification");

module.exports = function(deployer) {
  // Deploy the SolarVerification contract
  deployer.deploy(SolarVerification);
};

// This script deploys the SolarVerification contract to the blockchain.
// It uses the deployer object to handle deployment tasks.
