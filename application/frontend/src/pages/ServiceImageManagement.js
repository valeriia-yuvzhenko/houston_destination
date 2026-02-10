import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

toast.configure();

function ServiceImageManagement() {
  const [services, setServices] = useState([]);
  const [namespace, setNamespace] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [editService, setEditService] = useState(null);
  const [newImage, setNewImage] = useState('');

  const fetchServiceImages = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get('/api/images', {
        params: { namespace },
      });
      setServices(response.data);
      toast.success('Service images fetched successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to fetch service images.');
    } finally {
      setIsLoading(false);
    }
  };

  const updateServiceImage = async () => {
    if (!editService || !newImage) {
      toast.error('Please select a service and provide a new image.');
      return;
    }

    try {
      await axios.patch('/api/images', {
        namespace: editService.namespace,
        serviceName: editService.serviceName,
        newImage,
      });
      toast.success('Service image updated successfully!');
      setEditService(null);
      setNewImage('');
      fetchServiceImages();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update service image.');
    }
  };

  useEffect(() => {
    fetchServiceImages();
  }, []);

  return (
    <div>
      <h1>Service Image Management</h1>
      <div>
        <input
          type="text"
          placeholder="Namespace"
          value={namespace}
          onChange={(e) => setNamespace(e.target.value)}
        />
        <button onClick={fetchServiceImages} disabled={isLoading}>
          {isLoading ? 'Loading...' : 'Search'}
        </button>
      </div>
      <table>
        <thead>
          <tr>
            <th>Service Name</th>
            <th>Namespace</th>
            <th>Image</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {services.map((service) => (
            <tr key={service.serviceName}>
              <td>{service.serviceName}</td>
              <td>{service.namespace}</td>
              <td>{service.image}</td>
              <td>
                <button onClick={() => setEditService(service)}>Edit</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {editService && (
        <div>
          <h2>Edit Service Image</h2>
          <p>
            Service: {editService.serviceName} (Namespace: {editService.namespace})
          </p>
          <input
            type="text"
            placeholder="New Image"
            value={newImage}
            onChange={(e) => setNewImage(e.target.value)}
          />
          <button onClick={updateServiceImage}>Update</button>
          <button onClick={() => setEditService(null)}>Cancel</button>
        </div>
      )}
    </div>
  );
}

export default ServiceImageManagement;