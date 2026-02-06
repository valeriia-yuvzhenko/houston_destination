from typing import List, Dict

env_table_template = """
<h2>{env_name}</h2>
<table>
    <thead>
    <tr>
        <th>Service</th>
        <th>Pod Name And Logs</th>
        <th>Image Version</th>
        <th>Status</th>
        <th>Age</th>
        <th>New Image Version</th>
        <th>Corda Image Version</th>
        <th>Corda Status</th>
        <th>Corda Age</th>
        <th>New Corda Image Version</th>
    </tr>
    </thead>
    <tbody>
    {table_body}
    </tbody>
</table>
"""
table_row_template = """
    <tr>
        <td>{service_name}</td>
        <td><a href={log_address} target="_blank">{pod_name}</a></td>
        <td>{image_version}</td>
        <td>{pod_status}</td>
        <td>{pod_age}</td>
        <td><input type="text" name="newImageVer_{env_name}_{service_name}" {disabled}></td>
        <td>{corda_image_version}</td>
        <td>{corda_pod_status}</td>
        <td>{corda_pod_age}</td>
        <td><input type="text" name="newCordaImageVer_{env_name}_{service_name}" {corda_disabled}></td>
    </tr>
"""


def construct_env_data_table(env_data: Dict[str, Dict[str, Dict[str, str]]], checked_services: List[str]) -> str:
    env_table = ""
    for env_name in env_data:
        table_body = ""
        for service in env_data[env_name]:
            if service not in checked_services:
                continue
            corda_pod_status = corda_pod_age = "N/A"
            if env_data[env_name][service]["corda_image_version"]:
                corda_pod_status = env_data[env_name]["corda"].get("status")
                corda_pod_age = env_data[env_name]["corda"].get("age")
            log_address = f"https://overwatch-ibmboadev.marcopolonetwork.com/grafana/explore?orgId=1&left=%7B%22datasource%22:%22f7c86f0f-9dda-47b0-8987-29aac12a5ef5%22,%22queries%22:%5B%7B%22refId%22:%22A%22,%22expr%22:%22%7Bnamespace%3D%5C%22{env_name}%5C%22,%20pod%3D%5C%22{env_data[env_name][service]['pod_name']}%5C%22%7D%22,%22queryType%22:%22range%22,%22datasource%22:%7B%22type%22:%22loki%22,%22uid%22:%22f7c86f0f-9dda-47b0-8987-29aac12a5ef5%22%7D,%22editorMode%22:%22builder%22%7D%5D,%22range%22:%7B%22from%22:%22now-1h%22,%22to%22:%22now%22%7D%7D"
            table_body += table_row_template.format(
                log_address=log_address,
                service_name=service,
                pod_name=env_data[env_name][service]["pod_name"],
                image_version=env_data[env_name][service].get("image_version") if env_data[env_name][service].get(
                    "image_version") else "N/A",
                pod_status=env_data[env_name][service].get("status") if env_data[env_name][service].get("status",
                                                                                                        "N/A") else "N/A",
                pod_age=env_data[env_name][service].get("age") if env_data[env_name][service].get("age") else "N/A",
                corda_image_version=env_data[env_name][service].get("corda_image_version") if env_data[env_name][
                    service].get("corda_image_version") else "N/A",
                corda_pod_status=corda_pod_status,
                corda_pod_age=corda_pod_age,
                corda_disabled="disabled" if (
                        not env_data[env_name][service].get("corda_image_version") or service == "corda") else "",
                env_name=env_name,
                disabled="disabled" if service == "corda" else ""
            )
        env_table += env_table_template.format(env_name=env_name, table_body=table_body)
    return env_table


service_table_checkboxes_template = """ 
<td><label for="{service}">{service}</label><input type="checkbox" name="{service}" {checked}/></td>\n"""

service_table_template = """
<table>
<tbody>
{checkboxes}
</tbody>
</table>
"""


def construct_services_checkbox_table(metadata: Dict[str, Dict], checked_services: List[str] = None) -> str:
    checkboxes = ""
    for key in metadata.keys():
        checked = ""
        if checked_services and key in checked_services:
            checked = "checked"
        checkboxes += service_table_checkboxes_template.format(service=key, checked=checked)
    return service_table_template.format(checkboxes=checkboxes)