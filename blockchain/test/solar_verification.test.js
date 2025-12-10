const SolarVerification = artifacts.require("SolarVerification");

contract("SolarVerification", (accounts) => {
  let solarVerification;
  const owner = accounts[0];
  const verifier = accounts[1];
  
  const testDocumentHash = "QmXoypizjW3WknFiJnKLwHCnL72vedxjQkDDP1mXWo6uco";
  const testLocation = "40.7128,-74.0060";
  const testCapacity = 5000; // 5kW
  const testNotes = "Test verification";
  
  before(async () => {
    solarVerification = await SolarVerification.new({ from: owner });
  });

  it("should deploy the contract", async () => {
    assert.ok(solarVerification.address);
  });

  it("should allow adding a verification", async () => {
    const tx = await solarVerification.addVerification(
      testDocumentHash,
      testLocation,
      testCapacity,
      testNotes,
      { from: verifier }
    );

    // Check if the event was emitted
    assert.equal(tx.logs[0].event, "VerificationAdded");
    assert.equal(tx.logs[0].args.id.toNumber(), 1);
    assert.equal(tx.logs[0].args.verifier, verifier);
    assert.equal(tx.logs[0].args.documentHash, testDocumentHash);

    // Check the verification count
    const count = await solarVerification.getVerificationCount();
    assert.equal(count.toNumber(), 1, "Verification count should be 1");
  });

  it("should retrieve verification details", async () => {
    const [
      id,
      verifierAddr,
      documentHash,
      location,
      capacity,
      timestamp,
      isVerified,
      notes
    ] = await solarVerification.getVerification(1);

    assert.equal(id.toNumber(), 1, "ID should match");
    assert.equal(verifierAddr, verifier, "Verifier address should match");
    assert.equal(documentHash, testDocumentHash, "Document hash should match");
    assert.equal(location, testLocation, "Location should match");
    assert.equal(capacity.toNumber(), testCapacity, "Capacity should match");
    assert.isFalse(isVerified, "Should not be verified by default");
    assert.equal(notes, testNotes, "Notes should match");
  });

  it("should update verification status", async () => {
    const newNotes = "Updated verification notes";
    const tx = await solarVerification.updateVerification(
      1,
      true,
      newNotes,
      { from: owner }
    );

    // Check if the event was emitted
    assert.equal(tx.logs[0].event, "VerificationUpdated");
    assert.equal(tx.logs[0].args.id.toNumber(), 1);
    assert.isTrue(tx.logs[0].args.isVerified);
    assert.equal(tx.logs[0].args.notes, newNotes);

    // Check if the verification status was updated
    const isVerified = await solarVerification.isVerified(1);
    assert.isTrue(isVerified, "Verification status should be true");
  });

  it("should not allow updating non-existent verification", async () => {
    try {
      await solarVerification.updateVerification(
        999, // Non-existent ID
        true,
        "Test",
        { from: owner }
      );
      assert.fail("Should have thrown an error");
    } catch (error) {
      assert.include(
        error.message,
        "Invalid verification ID",
        "Should throw for non-existent ID"
      );
    }
  });
});
