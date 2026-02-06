import json
import re

from helpers import convert_kube_time_to_seconds
from ssh import SSHConnection


def get_service_metadata():
    with open("metadata/service_metadata.json", "r") as file:
        return json.loads(file.read())


def get_service_info(service_name, pods_data):
    service_str = ""
    found_entries = re.findall(f'\n{re.escape(service_name)}-[a-fA-F0-9]{{6,10}}-[a-zA-Z0-9]{{5}}.*', pods_data)
    if len(found_entries) >= 1:
        service_str = found_entries[0]
        min_age = convert_kube_time_to_seconds(service_str.split()[4].strip().replace("(", ""))
        for entry in found_entries:
            age = convert_kube_time_to_seconds(entry.split()[4].strip().replace("(", ""))
            if age < min_age:
                min_age = age
                service_str = entry

    res = {
        "pod_name": None,
        "status": None,
        "age": None,
        "image_version": None,
        "corda_image_version": None
    }
    if service_str:
        res["pod_name"] = service_str.split()[0].strip()
        res["status"] = service_str.split()[2].strip()
        res["age"] = service_str.split()[4].strip().replace("(", "")
    return res


def get_env_info(ssh_client: SSHConnection, env_name: str, service_list: list):
    env_name = env_name.lower()
    with open("metadata/env_metadata.json", "r") as file:
        env_metadata = json.loads(file.read()).get(env_name)
    service_metadata = get_service_metadata()
    res = {}
    for env_number in range(env_metadata["count"]):
        platform_name = f"{env_name}-{env_number + 1}"
        pods_data = ssh_client.execute_command(f"kubectl get pods -n {platform_name}")
        corda_images = ssh_client.execute_command(f"kubectl  get deploy corda -n {platform_name} -o yaml| grep image:")
        res[platform_name] = {}
        for service in service_metadata:
            if service not in service_list and service != "corda":
                continue
            res[platform_name][service] = get_service_info(service, pods_data)
            if service_metadata[service]["corda_image_name"]:
                res[platform_name][service]["corda_image_version"] = corda_images[
                                                                     corda_images.find(
                                                                         service_metadata[service]["corda_image_name"]):
                                                                     corda_images.find("\n", corda_images.find(
                                                                         service_metadata[service][
                                                                             "corda_image_name"]))].split(":")[1]
            if service == "corda":
                continue
            res[platform_name][service]["image_version"] = ssh_client.execute_command(
                f"kubectl get pod/{res[platform_name][service]['pod_name']} -n {platform_name} -o jsonpath='{{{{.spec.containers[0].image}}}}'").split(
                ":")[1]

    return res


def update_images(ssh_client: SSHConnection, web_items_to_update: dict):
    for key, value in web_items_to_update.items():
        platform = key.split("_")[1]
        service = key.split("_")[2]
        version = value
        project_name = get_service_metadata()[service]["project_name"]
        corda_image_name = get_service_metadata()[service]["corda_image_name"]
        if key.startswith("newImageVer"):
            command = f'kubectl set image deployment/{service} {service}="tixartifactory-docker.jfrog.io/tradeix/distroless/{project_name}:{version}" -n {platform}'
            ssh_client.execute_command(command)
        elif key.startswith("newCordaImageVer"):
            command = f'kubectl get deploy corda -o yaml -n {platform} | sed "s/{corda_image_name}:.*/{corda_image_name}:{version}/g" | kubectl replace -f - -n {platform}'
            ssh_client.execute_command(command)