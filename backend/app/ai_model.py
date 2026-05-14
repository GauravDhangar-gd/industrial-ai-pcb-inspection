import cv2
import os
import numpy as np
from ultralytics import YOLO
from .config import settings
from .pcb_classifier import pcb_classifier

# Load the trained model
try:
    model = YOLO("models/best.pt")
    print("✅ Model loaded successfully")
except Exception as e:
    print(f"⚠️ Warning: Could not load model: {e}")
    model = None

# Map model's class names to your frontend expected names
DEFECT_MAPPING = {
    "missing_hole": "missing_track",
    "mouse_bite": "missing_track",
    "open_circuit": "missing_track",
    "short": "short_circuit",
    "spur": "short_circuit",
    "spurious_copper": "short_circuit"
}

def map_defect_class(original_class):
    """Map model's defect classes to frontend expected names"""
    if original_class in DEFECT_MAPPING:
        return DEFECT_MAPPING[original_class]
    elif original_class == "good":
        return "good"
    else:
        return original_class

def draw_rejection_image(image_path):
    """Create an image with 'Not a PCB' message"""
    img = cv2.imread(image_path)
    if img is None:
        return None
    
    height, width = img.shape[:2]
    
    # Add a red overlay
    overlay = img.copy()
    cv2.rectangle(overlay, (0, 0), (width, height), (0, 0, 255), -1)
    img = cv2.addWeighted(overlay, 0.3, img, 0.7, 0)
    
    # Add text
    cv2.putText(img, "NOT A PCB IMAGE", (width//6, height//2), 
                cv2.FONT_HERSHEY_SIMPLEX, 1.5, (0, 0, 255), 3)
    cv2.putText(img, "Please upload a valid PCB image", (width//6, height//2 + 50), 
                cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 0, 255), 2)
    
    base, ext = os.path.splitext(os.path.basename(image_path))
    annotated_filename = f"{base}_rejected{ext}"
    annotated_path = os.path.join(settings.UPLOAD_DIR, annotated_filename)
    cv2.imwrite(annotated_path, img)
    return annotated_filename

def draw_boxes(image_path, detections):
    """Draw bounding boxes for all detections on the image."""
    img = cv2.imread(image_path)
    for (x1, y1, x2, y2, class_id, conf) in detections:
        x1, y1, x2, y2 = int(x1), int(y1), int(x2), int(y2)
        class_name = model.names[int(class_id)]
        mapped_name = map_defect_class(class_name)
        label = f"{mapped_name} {conf:.2f}"
        cv2.rectangle(img, (x1, y1), (x2, y2), (0, 0, 255), 3)
        cv2.putText(img, label, (x1, y1-10), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 0, 255), 2)
    
    base, ext = os.path.splitext(os.path.basename(image_path))
    annotated_filename = f"{base}_annotated{ext}"
    annotated_path = os.path.join(settings.UPLOAD_DIR, annotated_filename)
    cv2.imwrite(annotated_path, img)
    return annotated_filename

def detect_defects(image_path):
    """
    Run YOLOv8 inference on the image.
    First checks if the image is a PCB, then runs detection.
    """
    print(f"\n{'='*50}")
    print(f"🔍 Analyzing image: {os.path.basename(image_path)}")
    print(f"{'='*50}")
    
    # Step 1: Strict PCB validation
    print("Step 1: Checking if image is a PCB...")
    if not pcb_classifier.is_pcb(image_path):
        print("❌ REJECTED: Image is not a PCB")
        annotated_filename = draw_rejection_image(image_path)
        return "invalid_image", 0.0, annotated_filename
    
    print("✅ Image confirmed as PCB")
    
    if model is None:
        print("❌ Model not loaded!")
        return "error", 0.0, None
    
    # Step 2: Run defect detection
    print("Step 2: Running defect detection...")
    results = model(image_path)[0]
    
    boxes = results.boxes.xyxy.cpu().numpy()
    confidences = results.boxes.conf.cpu().numpy()
    class_ids = results.boxes.cls.cpu().numpy()
    
    detections = []
    for i in range(len(class_ids)):
        # Keep detections above 25% confidence
        if confidences[i] < 0.25:
            continue
        detections.append((
            boxes[i][0], boxes[i][1], boxes[i][2], boxes[i][3],
            class_ids[i], confidences[i]
        ))
    
    if len(detections) == 0:
        primary_class = "good"
        primary_conf = 1.0
        print("✅ No defects detected - Good PCB")
    else:
        max_idx = confidences.argmax()
        original_class = model.names[int(class_ids[max_idx])]
        primary_class = map_defect_class(original_class)
        primary_conf = float(confidences[max_idx])
        print(f"🔴 Defect detected: {original_class} -> {primary_class} with {primary_conf:.2f} confidence")
        print(f"   Total detections: {len(detections)}")
    
    annotated_filename = draw_boxes(image_path, detections)
    print(f"📁 Annotated image saved: {annotated_filename}")
    print(f"{'='*50}\n")
    
    return primary_class, primary_conf, annotated_filename