from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
from PIL import Image
import io
import torch
from torchvision import transforms
import numpy as np
import os
import json
from datetime import datetime
from typing import List, Dict, Any
import logging
from pathlib import Path

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Import your model
MODEL_DIR = Path(__file__).parent.parent / "solar_panel_detection"
sys.path.append(str(MODEL_DIR))

try:
    from model import SolarPanelDetector
except ImportError:
    logger.error("Could not import SolarPanelDetector. Make sure the model is in the correct directory.")
    raise

app = FastAPI(
    title="Solar Verification AI API",
    description="API for solar panel detection and verification",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, replace with your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load environment variables
MODEL_PATH = os.getenv("MODEL_PATH", str(MODEL_DIR / "checkpoints" / "best_model.pth"))
PORT = int(os.getenv("PORT", "8000"))
DEBUG = os.getenv("DEBUG", "False").lower() == "true"

# Initialize model
DEVICE = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
model = None

# Image transformations
transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
])

# Class names
CLASS_NAMES = ['no_solar_panel', 'solar_panel']

def load_model():
    """Load the pre-trained model"""
    global model
    try:
        model = SolarPanelDetector(num_classes=len(CLASS_NAMES), pretrained=False).to(DEVICE)
        
        # Check if model file exists
        if not os.path.exists(MODEL_PATH):
            logger.error(f"Model file not found at {MODEL_PATH}")
            return False
            
        # Load model weights
        checkpoint = torch.load(MODEL_PATH, map_location=DEVICE)
        model.load_state_dict(checkpoint['model_state_dict'])
        model.eval()
        logger.info(f"Model loaded successfully from {MODEL_PATH}")
        return True
    except Exception as e:
        logger.error(f"Error loading model: {str(e)}")
        return False

def preprocess_image(image: Image.Image) -> torch.Tensor:
    """Preprocess image for model inference"""
    return transform(image).unsqueeze(0).to(DEVICE)

def predict(image: Image.Image) -> Dict[str, Any]:
    """Make prediction on a single image"""
    if model is None:
        raise RuntimeError("Model not loaded")
        
    try:
        # Preprocess
        input_tensor = preprocess_image(image)
        
        # Predict
        with torch.no_grad():
            output = model(input_tensor)
            probabilities = torch.nn.functional.softmax(output[0], dim=0)
            confidence, predicted_idx = torch.max(probabilities, 0)
        
        # Prepare result
        return {
            'class': CLASS_NAMES[predicted_idx.item()],
            'class_id': int(predicted_idx.item()),
            'confidence': float(confidence.item()),
            'probabilities': {
                class_name: float(prob)
                for class_name, prob in zip(CLASS_NAMES, probabilities.cpu().numpy())
            },
            'timestamp': datetime.utcnow().isoformat()
        }
    except Exception as e:
        logger.error(f"Prediction error: {str(e)}")
        raise

@app.on_event("startup")
async def startup_event():
    """Initialize services when the application starts"""
    logger.info("Starting up Solar Verification API...")
    if not load_model():
        logger.error("Failed to load model. API may not function correctly.")

@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "status": "active" if model is not None else "error",
        "model": "solar_panel_detector",
        "device": str(DEVICE),
        "model_loaded": model is not None,
        "api_version": "1.0.0"
    }

@app.post("/predict")
async def predict_image(file: UploadFile = File(...)):
    """
    Predict solar panel in uploaded image
    
    Args:
        file: Image file to predict on (JPEG, PNG, etc.)
        
    Returns:
        JSON with prediction results
    """
    if model is None:
        raise HTTPException(status_code=503, detail="Model not loaded")
        
    try:
        # Validate file type
        content_type = file.content_type
        if content_type not in ["image/jpeg", "image/png", "image/jpg"]:
            raise HTTPException(status_code=400, detail="Invalid file type. Please upload a JPEG or PNG image.")
        
        # Read image
        image_data = await file.read()
        image = Image.open(io.BytesIO(image_data)).convert('RGB')
        
        # Make prediction
        result = predict(image)
        
        return {
            "success": True,
            "prediction": result,
            "filename": file.filename,
            "content_type": content_type,
            "file_size": len(image_data)
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Prediction failed: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")

@app.post("/batch_predict")
async def batch_predict(files: List[UploadFile] = File(...)):
    """
    Batch predict multiple images
    
    Args:
        files: List of image files to predict on
        
    Returns:
        JSON with prediction results for each file
    """
    if model is None:
        raise HTTPException(status_code=503, detail="Model not loaded")
        
    try:
        results = []
        for file in files:
            try:
                # Validate file type
                content_type = file.content_type
                if content_type not in ["image/jpeg", "image/png", "image/jpg"]:
                    results.append({
                        "filename": file.filename,
                        "success": False,
                        "error": "Invalid file type. Please upload a JPEG or PNG image."
                    })
                    continue
                
                # Read image
                image_data = await file.read()
                image = Image.open(io.BytesIO(image_data)).convert('RGB')
                
                # Make prediction
                prediction = predict(image)
                
                results.append({
                    "filename": file.filename,
                    "success": True,
                    "content_type": content_type,
                    "file_size": len(image_data),
                    "prediction": prediction
                })
                
            except Exception as e:
                logger.error(f"Error processing {file.filename}: {str(e)}")
                results.append({
                    "filename": file.filename,
                    "success": False,
                    "error": str(e)
                })
        
        return {
            "success": True,
            "results": results,
            "total": len(results),
            "successful": sum(1 for r in results if r.get("success", False)),
            "failed": sum(1 for r in results if not r.get("success", True))
        }
        
    except Exception as e:
        logger.error(f"Batch prediction failed: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Batch prediction failed: {str(e)}")

if __name__ == "__main__":
    import sys
    import argparse
    
    # Parse command line arguments
    parser = argparse.ArgumentParser(description="Solar Verification AI API")
    parser.add_argument("--host", type=str, default="0.0.0.0", help="Host to run the server on")
    parser.add_argument("--port", type=int, default=PORT, help="Port to run the server on")
    parser.add_argument("--reload", action="store_true", help="Enable auto-reload")
    args = parser.parse_args()
    
    # Start the server
    uvicorn.run(
        "app:app",
        host=args.host,
        port=args.port,
        reload=args.reload,
        log_level="info" if DEBUG else "warning"
    )
