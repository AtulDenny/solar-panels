import torch
import torch.nn as nn
import torch.nn.functional as F
from torchvision import models

class SolarPanelDetector(nn.Module):
    def __init__(self, num_classes=2, pretrained=True):
        """
        Solar Panel Detection Model using ResNet50 as backbone
        
        Args:
            num_classes (int): Number of output classes (default: 2 for panel/no_panel)
            pretrained (bool): Whether to use pretrained weights (default: True)
        """
        super(SolarPanelDetector, self).__init__()
        
        # Load pretrained ResNet50
        self.backbone = models.resnet50(pretrained=pretrained)
        
        # Replace the final fully connected layer
        in_features = self.backbone.fc.in_features
        self.backbone.fc = nn.Sequential(
            nn.Dropout(0.5),
            nn.Linear(in_features, 512),
            nn.ReLU(),
            nn.Dropout(0.3),
            nn.Linear(512, num_classes)
        )
        
        # Initialize weights for the new layers
        self._initialize_weights()
    
    def _initialize_weights(self):
        """Initialize weights for the new layers"""
        for m in self.backbone.fc.modules():
            if isinstance(m, nn.Linear):
                nn.init.xavier_uniform_(m.weight)
                if m.bias is not None:
                    nn.init.constant_(m.bias, 0)
    
    def forward(self, x):
        return self.backbone(x)


def create_model(device='cuda' if torch.cuda.is_available() else 'cpu', **kwargs):
    """
    Create and initialize the solar panel detection model
    
    Args:
        device (str): Device to load the model on ('cuda' or 'cpu')
        **kwargs: Additional arguments to pass to the model
        
    Returns:
        model: Initialized solar panel detection model
    """
    model = SolarPanelDetector(**kwargs)
    return model.to(device)


if __name__ == "__main__":
    # Test the model
    model = create_model(pretrained=True)
    print("Model architecture:")
    print(model)
    
    # Test forward pass
    test_input = torch.randn(1, 3, 224, 224)  # Batch of 1, 3 channels, 224x224 image
    output = model(test_input)
    print(f"\nInput shape: {test_input.shape}")
    print(f"Output shape: {output.shape}")
    print(f"Output values: {output}")
