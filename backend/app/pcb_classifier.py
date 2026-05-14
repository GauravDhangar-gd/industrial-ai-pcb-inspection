import cv2
import numpy as np
import os

class PCBClassifier:
    def __init__(self):
        # Define PCB-specific features
        self.pcb_patterns = {
            'green_range': ([35, 40, 40], [85, 255, 255]),
            'blue_range': ([100, 40, 40], [130, 255, 255]),
            'dark_range': ([0, 0, 0], [180, 50, 50]),
            'copper_range': ([0, 50, 50], [20, 255, 200]),
            'solder_mask_range': ([30, 30, 30], [90, 255, 255])
        }
    
    def is_pcb(self, image_path):
        """
        Determines if an image is a PCB using multiple features.
        Returns True only for PCB images.
        """
        img = cv2.imread(image_path)
        if img is None:
            print("❌ Could not read image")
            return False
        
        height, width = img.shape[:2]
        
        # Minimum size requirement
        if height < 200 or width < 200:
            print(f"❌ Image too small: {width}x{height}")
            return False
        
        # Convert to HSV for color analysis
        hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
        
        # Check for PCB typical colors
        green_pixels = self._count_color_range(hsv, *self.pcb_patterns['green_range'])
        blue_pixels = self._count_color_range(hsv, *self.pcb_patterns['blue_range'])
        dark_pixels = self._count_color_range(hsv, *self.pcb_patterns['dark_range'])
        copper_pixels = self._count_color_range(hsv, *self.pcb_patterns['copper_range'])
        
        total_pixels = height * width
        
        green_ratio = green_pixels / total_pixels
        blue_ratio = blue_pixels / total_pixels
        dark_ratio = dark_pixels / total_pixels
        copper_ratio = copper_pixels / total_pixels
        
        pcb_color_ratio = green_ratio + blue_ratio + dark_ratio + copper_ratio
        
        print(f"Color analysis - Green: {green_ratio:.3f}, Blue: {blue_ratio:.3f}, Dark: {dark_ratio:.3f}, Copper: {copper_ratio:.3f}")
        print(f"Total PCB color ratio: {pcb_color_ratio:.3f}")
        
        # PCB should have significant PCB-like colors
        if pcb_color_ratio < 0.15:
            print("❌ Not enough PCB-like colors")
            return False
        
        # Check for edges and straight lines (PCBs have many)
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        
        # Apply edge detection
        edges = cv2.Canny(gray, 50, 150)
        edge_count = np.sum(edges > 0)
        edge_density = edge_count / total_pixels
        
        print(f"Edge density: {edge_density:.3f}")
        
        # PCBs typically have 5-30% edge density
        if edge_density < 0.03 or edge_density > 0.45:
            print("❌ Edge density out of PCB range")
            return False
        
        # Check for straight lines using Hough Transform
        lines = cv2.HoughLinesP(edges, 1, np.pi/180, threshold=80, minLineLength=30, maxLineGap=10)
        
        if lines is None or len(lines) < 3:
            print(f"❌ Too few straight lines: {0 if lines is None else len(lines)}")
            return False
        
        print(f"Found {len(lines)} straight lines")
        
        # Check for corners (pads, vias)
        corners = cv2.goodFeaturesToTrack(gray, maxCorners=50, qualityLevel=0.01, minDistance=10)
        
        if corners is None or len(corners) < 10:
            print(f"❌ Too few corner features: {0 if corners is None else len(corners)}")
            return False
        
        print(f"Found {len(corners)} corner features")
        
        # All checks passed
        print("✅ Image classified as PCB")
        return True
    
    def _count_color_range(self, hsv_image, lower, upper):
        """Count pixels within a color range"""
        lower = np.array(lower)
        upper = np.array(upper)
        mask = cv2.inRange(hsv_image, lower, upper)
        return np.sum(mask > 0)

# Create a global instance
pcb_classifier = PCBClassifier()