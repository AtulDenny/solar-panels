import os
import argparse
import torch
from torchvision import transforms
from PIL import Image
import numpy as np
import json

from model import SolarPanelDetector

class SolarPanelPredictor:
    def __init__(self, model_path, class_names=None, device=None):
        """
        Initialize the solar panel predictor
        
        Args:
            model_path (str): Path to the trained model checkpoint
            class_names (list, optional): List of class names
            device (str, optional): Device to run inference on ('cuda' or 'cpu')
        """
        self.device = device or ('cuda' if torch.cuda.is_available() else 'cpu')
        self.class_names = class_names or ['no_solar_panel', 'solar_panel']
        
        # Load model
        self.model = SolarPanelDetector(num_classes=len(self.class_names), pretrained=False)
        
        # Load checkpoint
        checkpoint = torch.load(model_path, map_location=self.device)
        self.model.load_state_dict(checkpoint['model_state_dict'])
        self.model = self.model.to(self.device)
        self.model.eval()
        
        # Define transforms
        self.transform = transforms.Compose([
            transforms.Resize((224, 224)),
            transforms.ToTensor(),
            transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
        ])
    
    def predict(self, image_path, threshold=0.5):
        """
        Predict if an image contains solar panels
        
        Args:
            image_path (str): Path to the input image
            threshold (float): Confidence threshold for prediction (default: 0.5)
            
        Returns:
            dict: Prediction results with class, confidence, and probabilities
        """
        # Load and preprocess image
        image = Image.open(image_path).convert('RGB')
        input_tensor = self.transform(image)
        input_batch = input_tensor.unsqueeze(0).to(self.device)
        
        # Make prediction
        with torch.no_grad():
            output = self.model(input_batch)
            probabilities = torch.nn.functional.softmax(output[0], dim=0)
            confidence, predicted_idx = torch.max(probabilities, 0)
            predicted_idx = predicted_idx.item()
            confidence = confidence.item()
        
        # Prepare result
        result = {
            'class': self.class_names[predicted_idx],
            'class_id': predicted_idx,
            'confidence': confidence,
            'probabilities': {
                class_name: float(prob)
                for class_name, prob in zip(self.class_names, probabilities.cpu().numpy())
            }
        }
        
        return result

def main():
    # Parse command line arguments
    parser = argparse.ArgumentParser(description='Predict solar panels in images')
    parser.add_argument('--model', type=str, required=True,
                        help='Path to the trained model checkpoint')
    parser.add_argument('--image', type=str, required=True,
                        help='Path to the input image')
    parser.add_argument('--threshold', type=float, default=0.5,
                        help='Confidence threshold for prediction (default: 0.5)')
    parser.add_argument('--output', type=str, default=None,
                        help='Path to save the prediction results (optional)')
    args = parser.parse_args()
    
    # Initialize predictor
    print("Loading model...")
    predictor = SolarPanelPredictor(args.model)
    
    # Make prediction
    print(f"Predicting on {args.image}...")
    result = predictor.predict(args.image, args.threshold)
    
    # Print results
    print("\nPrediction Results:")
    print(f"Class: {result['class']} (ID: {result['class_id']})")
    print(f"Confidence: {result['confidence']:.4f}")
    print("\nClass Probabilities:")
    for class_name, prob in result['probabilities'].items():
        print(f"  {class_name}: {prob:.4f}")
    
    # Save results if output path is provided
    if args.output:
        with open(args.output, 'w') as f:
            json.dump(result, f, indent=2)
        print(f"\nResults saved to {args.output}")

if __name__ == "__main__":
    main()
