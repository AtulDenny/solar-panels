# Solar Verification AI - ML Models

This directory contains machine learning models for the Solar Verification AI project, including solar panel detection and document analysis.

## Directory Structure

```
ml_models/
├── solar_panel_detection/    # Solar panel detection models
│   ├── model.py            # Model architecture
│   ├── train.py            # Training script
│   └── predict.py          # Inference script
├── document_analysis/       # Document analysis models (to be implemented)
└── utils/                   # Utility functions
```

## Setup

1. Create a Python virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

## Solar Panel Detection

### Training

1. Prepare your dataset with the following structure:
   ```
   data/
   ├── train/
   │   ├── solar_panel/
   │   └── no_solar_panel/
   └── val/
       ├── solar_panel/
       └── no_solar_panel/
   ```

2. Train the model:
   ```bash
   python solar_panel_detection/train.py --data_dir /path/to/data --output_dir ./output
   ```

### Inference

To make predictions on new images:

```bash
python solar_panel_detection/predict.py --model /path/to/model.pth --image /path/to/image.jpg
```

## Document Analysis

Document analysis models will be implemented here for processing and analyzing documents related to solar panel installations.

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](../LICENSE) file for details.
