from ultralytics import YOLO

# Load a pre-trained model
model = YOLO('yolov8n.pt')  # 'n' for nano (fastest), you can use 's', 'm', 'l', 'x'

# Train the model
model.train(
    data='datasets/pcb_defect/data.yaml',
    epochs=100,              # number of training cycles
    imgsz=640,               # image size
    batch=16,                # batch size (reduce if low memory)
    name='pcb_defect_model', # experiment name
    device='cpu'             # change to 'cuda' if you have GPU
)