import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

toast.configure();

function PodManagement() {
  const [pods, setPods] = useState([]);
  const [namespace, setNamespace] = useState('');
  const [labelSelector, setLabelSelector] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const fetchPods = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get('/api/pods', {
        params: { namespace, labelSelector },
      });
      setPods(response.data);
      toast.success('Pods fetched successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to fetch pods.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPods();
  }, []);

  return (
    <div>
      <h1>Pod Management</h1>
      <div>
        <input
          type="text"
          placeholder="Namespace"
          value={namespace}
          onChange={(e) => setNamespace(e.target.value)}
        />
        <input
          type="text"
          placeholder="Label Selector"
          value={labelSelector}
          onChange={(e) => setLabelSelector(e.target.value)}
        />
        <button onClick={fetchPods} disabled={isLoading}>
          {isLoading ? 'Loading...' : 'Search'}
        </button>
      </div>
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Namespace</th>
            <th>Status</th>
            <th>Node</th>
            <th>Labels</th>
          </tr>
        </thead>
        <tbody>
          {pods.map((pod) => (
            <tr key={pod.name}>
              <td>{pod.name}</td>
              <td>{pod.namespace}</td>
              <td>{pod.status}</td>
              <td>{pod.nodeName}</td>
              <td>{JSON.stringify(pod.labels)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default PodManagement;