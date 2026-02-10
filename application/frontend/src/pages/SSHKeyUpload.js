import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

toast.configure();

function SSHKeyUpload() {
  const [file, setFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleUpload = async () => {
    if (!file) {
      toast.error('Please select a file to upload.');
      return;
    }

    const allowedExtensions = ['.pem', '.pub'];
    const fileExtension = file.name.split('.').pop();

    if (!allowedExtensions.includes(`.${fileExtension}`)) {
      toast.error('Invalid file type. Only .pem and .pub files are allowed.');
      return;
    }

    const formData = new FormData();
    formData.append('sshKey', file);

    setIsLoading(true);
    try {
      const response = await axios.post('/api/ssh/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      toast.success(response.data.message);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to upload SSH key.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <h1>Upload SSH Key</h1>
      <input type="file" onChange={handleFileChange} />
      <button onClick={handleUpload} disabled={isLoading}>
        {isLoading ? 'Uploading...' : 'Upload'}
      </button>
    </div>
  );
}

export default SSHKeyUpload;