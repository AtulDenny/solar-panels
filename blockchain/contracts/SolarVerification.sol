// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

/**
 * @title SolarVerification
 * @dev Smart contract for managing solar panel verification records on the blockchain
 */
contract SolarVerification {
    // Struct to store verification details
    struct Verification {
        uint256 id;
        address verifier;
        string documentHash;  // IPFS hash of the verification document
        string location;      // GPS coordinates or address
        uint256 capacity;     // Solar panel capacity in watts
        uint256 timestamp;
        bool isVerified;
        string notes;         // Additional notes or comments
    }

    // Mapping from verification ID to Verification
    mapping(uint256 => Verification) public verifications;
    
    // Counter for verification IDs
    uint256 public verificationCount;
    
    // Events
    event VerificationAdded(
        uint256 indexed id,
        address indexed verifier,
        string documentHash,
        uint256 timestamp
    );
    
    event VerificationUpdated(
        uint256 indexed id,
        bool isVerified,
        string notes,
        uint256 timestamp
    );

    /**
     * @dev Add a new verification record
     * @param _documentHash IPFS hash of the verification document
     * @param _location Location of the solar panel installation
     * @param _capacity Capacity of the solar panel in watts
     * @param _notes Additional notes or comments
     */
    function addVerification(
        string memory _documentHash,
        string memory _location,
        uint256 _capacity,
        string memory _notes
    ) public {
        verificationCount++;
        
        verifications[verificationCount] = Verification({
            id: verificationCount,
            verifier: msg.sender,
            documentHash: _documentHash,
            location: _location,
            capacity: _capacity,
            timestamp: block.timestamp,
            isVerified: false,
            notes: _notes
        });
        
        emit VerificationAdded(
            verificationCount,
            msg.sender,
            _documentHash,
            block.timestamp
        );
    }

    /**
     * @dev Update verification status
     * @param _id Verification ID
     * @param _isVerified Whether the verification is approved
     * @param _notes Additional notes or comments
     */
    function updateVerification(
        uint256 _id,
        bool _isVerified,
        string memory _notes
    ) public {
        require(_id > 0 && _id <= verificationCount, "Invalid verification ID");
        
        Verification storage verification = verifications[_id];
        verification.isVerified = _isVerified;
        verification.notes = _notes;
        
        emit VerificationUpdated(
            _id,
            _isVerified,
            _notes,
            block.timestamp
        );
    }

    /**
     * @dev Get verification details by ID
     * @param _id Verification ID
     * @return id Verification ID
     * @return verifierAddress Address of the verifier
     * @return documentHash IPFS hash of the verification document
     * @return location Location of the solar panel
     * @return capacity Capacity in watts
     * @return timestamp When the verification was created
     * @return isVerified Whether the verification is approved
     * @return notes Additional notes
     */
    function getVerification(uint256 _id) public view returns (
        uint256 id,
        address verifierAddress,
        string memory documentHash,
        string memory location,
        uint256 capacity,
        uint256 timestamp,
        bool isVerified,
        string memory notes
    ) {
        require(_id > 0 && _id <= verificationCount, "Invalid verification ID");
        
        Verification memory v = verifications[_id];
        return (
            v.id,
            v.verifier,
            v.documentHash,
            v.location,
            v.capacity,
            v.timestamp,
            v.isVerified,
            v.notes
        );
    }

    /**
     * @dev Get total number of verifications
     * @return count Total number of verifications
     */
    function getVerificationCount() public view returns (uint256 count) {
        return verificationCount;
    }

    /**
     * @dev Check if a verification exists and is verified
     * @param _id Verification ID
     * @return verified Whether the verification exists and is verified
     */
    function isVerified(uint256 _id) public view returns (bool verified) {
        require(_id > 0 && _id <= verificationCount, "Invalid verification ID");
        return verifications[_id].isVerified;
    }
}