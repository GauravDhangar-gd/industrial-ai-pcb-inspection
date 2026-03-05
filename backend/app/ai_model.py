import cv2
import os
from ultralytics import YOLO
from .config import settings
try:
    model = YOLO("models/best.pt")
    print("✅ Model loaded successfully")
except Exception as e:
    print(f"⚠️ Warning: Could not load model: {e}")
    model = None
# Load the trained model


def draw_boxes(image_path, detections):
    """
    Draw bounding boxes for all detections on the image.
    detections: list of (x1, y1, x2, y2, class_id, confidence)
    """
    img = cv2.imread(image_path)
    for (x1, y1, x2, y2, class_id, conf) in detections:
        x1, y1, x2, y2 = int(x1), int(y1), int(x2), int(y2)
        class_name = model.names[int(class_id)]
        label = f"{class_name} {conf:.2f}"
        cv2.rectangle(img, (x1, y1), (x2, y2), (0, 0, 255), 2)
        cv2.putText(img, label, (x1, y1-10), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0,0,255), 2)
    
    base, ext = os.path.splitext(os.path.basename(image_path))
    annotated_filename = f"{base}_annotated{ext}"
    annotated_path = os.path.join(settings.UPLOAD_DIR, annotated_filename)
    cv2.imwrite(annotated_path, img)
    return annotated_filename

def detect_defects(image_path):
    """
    Run YOLOv8 inference on the image.
    Returns primary defect class, confidence, and annotated image filename.
    """
    results = model(image_path)[0]
    
    boxes = results.boxes.xyxy.cpu().numpy()
    confidences = results.boxes.conf.cpu().numpy()
    class_ids = results.boxes.cls.cpu().numpy()
    
    detections = []
    for i in range(len(class_ids)):
        detections.append((
            boxes[i][0], boxes[i][1], boxes[i][2], boxes[i][3],
            class_ids[i], confidences[i]
        ))
    
    if len(detections) == 0:
        primary_class = "good"
        primary_conf = 1.0
    else:
        max_idx = confidences.argmax()
        primary_class = model.names[int(class_ids[max_idx])]
        primary_conf = float(confidences[max_idx])
    
    annotated_filename = draw_boxes(image_path, detections)
    return primary_class, primary_conf, annotated_filename