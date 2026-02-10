const k8s = require('@kubernetes/client-node');

const kc = new k8s.KubeConfig();
kc.loadFromDefault();
const k8sApi = kc.makeApiClient(k8s.CoreV1Api);

/**
 * Service to fetch Kubernetes pod details.
 * @param {string} [namespace] - Namespace to filter pods (optional).
 * @param {string} [labelSelector] - Label selector to filter pods (optional).
 * @returns {Promise<Object>} - List of pods.
 */
const fetchPods = async (namespace, labelSelector) => {
  try {
    const response = namespace
      ? await k8sApi.listNamespacedPod(namespace, undefined, undefined, undefined, undefined, labelSelector)
      : await k8sApi.listPodForAllNamespaces(undefined, undefined, undefined, labelSelector);

    return response.body.items.map((pod) => ({
      name: pod.metadata.name,
      namespace: pod.metadata.namespace,
      status: pod.status.phase,
      nodeName: pod.spec.nodeName,
      labels: pod.metadata.labels,
    }));
  } catch (error) {
    throw new Error(`Error fetching pods: ${error.message}`);
  }
};

module.exports = {
  fetchPods,
};