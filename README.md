from flask import Flask, request, jsonify, render_template
import json
import paramiko
import os

app = Flask(__name__)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/upload_key', methods=['POST'])
def upload_key():
    if 'file' not in request.files:
        return jsonify({'error': 'No file part'}), 400
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400
    key_path = os.path.join('keys', file.filename)
    file.save(key_path)
    return jsonify({'message': 'Key uploaded successfully', 'key_path': key_path})

@app.route('/services', methods=['POST'])
def services():
    data = request.json
    selected_services = data.get('services', [])
    platform = data.get('platform', '')
    # Simulate processing services
    response_data = {
        'platform': platform,
        'services': selected_services,
        'status': 'Processed'
    }
    return jsonify(response_data)

@app.route('/update_service', methods=['POST'])
def update_service():
    data = request.json
    service_name = data.get('service_name', '')
    new_image_version = data.get('new_image_version', '')
    # Simulate updating service
    response_data = {
        'service_name': service_name,
        'new_image_version': new_image_version,
        'status': 'Updated'
    }
    return jsonify(response_data)

if __name__ == '__main__':
    app.run(debug=True)