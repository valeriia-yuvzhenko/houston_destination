const k8s = require('@kubernetes/client-node');

const kc = new k8s.KubeConfig();
kc.loadFromDefault();
const k8sAppsApi = kc.makeApiClient(k8s.AppsV1Api);

/**
 * Service to fetch service image details from Kubernetes deployments.
 * @param {string} [namespace] - Namespace to filter deployments (optional).
 * @returns {Promise<Object[]>} - List of service image details.
 */
const fetchServiceImages = async (namespace) => {
  try {
    const response = namespace
      ? await k8sAppsApi.listNamespacedDeployment(namespace)
      : await k8sAppsApi.listDeploymentForAllNamespaces();

    return response.body.items.map((deployment) => ({
      serviceName: deployment.metadata.name,
      namespace: deployment.metadata.namespace,
      image: deployment.spec.template.spec.containers[0].image,
    }));
  } catch (error) {
    throw new Error(`Error fetching service images: ${error.message}`);
  }
};

/**
 * Service to update the image version of a Kubernetes deployment.
 * @param {string} namespace - Namespace of the deployment.
 * @param {string} serviceName - Name of the deployment.
 * @param {string} newImage - New image version to set.
 * @returns {Promise<Object>} - Result of the update operation.
 */
const updateServiceImage = async (namespace, serviceName, newImage) => {
  try {
    const patch = [
      {
        op: 'replace',
        path: '/spec/template/spec/containers/0/image',
        value: newImage,
      },
    ];

    const options = { headers: { 'Content-Type': 'application/json-patch+json' } };
    const response = await k8sAppsApi.patchNamespacedDeployment(
      serviceName,
      namespace,
      patch,
      undefined,
      undefined,
      undefined,
      undefined,
      options
    );

    return response.body;
  } catch (error) {
    throw new Error(`Error updating service image: ${error.message}`);
  }
};

module.exports = {
  fetchServiceImages,
  updateServiceImage,
};