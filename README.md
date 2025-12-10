# SolarVerification AI

A Gen-AI powered mobile application for real-time, tamper-proof verification of rooftop solar installations using computer vision, satellite imagery, and blockchain technology.

## Features

- **Computer Vision Verification**: AI-powered analysis of solar panel installations
- **Satellite Imagery Integration**: Real-time verification using up-to-date satellite data
- **Blockchain Security**: Tamper-proof verification records on the blockchain
- **Fast Processing**: Reduces verification time from weeks to hours
- **Subsidy Management**: Transparent and automated subsidy disbursement

## Tech Stack

- **Frontend**: React Native (Cross-platform mobile)
- **Backend**: Node.js with Express
- **AI/ML**: TensorFlow.js for on-device processing
- **Blockchain**: Ethereum/Smart Contracts
- **Database**: MongoDB (for user data) + IPFS (for image storage)
- **Satellite Imagery**: Integration with Google Earth Engine or similar

## Getting Started

### Prerequisites

- Node.js (v16 or later)
- npm or yarn
- React Native development environment
- Python (for ML model training)
- Truffle/Hardhat (for smart contracts)

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   cd client && npm install
   cd ../server && npm install
   cd ../blockchain && npm install
   ```
3. Set up environment variables (see .env.example files in each directory)
4. Start the development servers

## Project Structure

```
solar-verification-ai/
├── client/                 # React Native mobile app
├── server/                 # Node.js backend API
├── blockchain/            # Smart contracts and blockchain integration
├── ml_models/             # Computer vision models
└── docs/                  # Documentation
```

## License

MIT License - see [LICENSE](LICENSE) for details.

## Contributing

Contributions are welcome! Please read our contributing guidelines before submitting pull requests.
