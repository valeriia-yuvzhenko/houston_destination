import json
import traceback
from os import path

from flask import Flask, request, render_template, session, jsonify
from markupsafe import Markup

from page_constructor import construct_env_data_table, construct_services_checkbox_table
from env_info import get_env_info, update_images, get_service_metadata
from ssh import SSHConnection

app = Flask(__name__)
app.secret_key = 'my_secret_key'
env_name = "pioneer"


def modify_env_name(new_name):
    global env_name
    env_name = new_name


def get_checked_services(form: dict):
    metadata = get_service_metadata()
    res = []
    for key in metadata.keys():
        if form.get(key):
            res.append(key)
    return res


@app.route('/', methods=['GET', 'POST'])
def index():
    try:
        if request.method == 'POST':
            with open("connection_data.json", "r") as connection_data_file:
                connection_data = json.loads(connection_data_file.read())
            host = connection_data["host"]
            port = connection_data["port"]
            username = connection_data["user"]
            file = request.files['file']
            checked_services = get_checked_services(request.form)
            private_key_path = path.join("uploads", file.filename)
            passphrase = request.form.get('passphrase')
            if not session.get("selected_file", {}).get("filename"):
                if not file.filename:
                    return render_template('index.html', error="No private key file selected",
                                           enable_button=False,
                                           service_checkbox_table_place=Markup(construct_services_checkbox_table(get_service_metadata(), checked_services)),
                                           selected_button=env_name
                                           )
                session['selected_file'] = {
                    'filename': file.filename,
                    'path': private_key_path
                }
                file.save(private_key_path)

            ssh_client = SSHConnection(host=host, port=port, username=username,
                                           private_key_path=session['selected_file']["path"],
                                           passphrase=passphrase)
            if request.form.get("connectButton"):
                modify_env_name(request.form.get('connectButton'))
                env_data = get_env_info(ssh_client, env_name, checked_services)
                return render_template("index.html",
                                       table_place=Markup(construct_env_data_table(env_data, checked_services)),
                                       enable_button=True,
                                       service_checkbox_table_place=Markup(construct_services_checkbox_table(
                                           get_service_metadata(), checked_services)),
                                       selected_button=env_name
                                       )
            elif request.form.get("start"):
                items_to_update = {k: v for (k, v) in request.form.items() if k.startswith("new") and v}
                if items_to_update:
                    update_images(ssh_client, items_to_update)
                env_data = get_env_info(ssh_client, env_name, checked_services)
                return render_template("index.html",
                                       selected_private_key=session.get('selected_file', {}).get("filename",
                                                                                                 "No private key file selected"),
                                       table_place=Markup(construct_env_data_table(env_data, checked_services)),
                                       enable_button=True,
                                       service_checkbox_table_place=Markup(construct_services_checkbox_table(
                                           get_service_metadata(), checked_services)),
                                       selected_button=env_name
                                       )
    except Exception as e:
        with open("error.log", "a") as errorlog:
            errorlog.write(traceback.format_exc())
        checked_services = get_checked_services(request.form)
        return render_template('index.html',
                               error=e,
                               selected_private_key=session.get('selected_file', {}).get("filename",
                                                                                         "No private key file selected"),
                               enable_button=False,
                               service_checkbox_table_place=Markup(construct_services_checkbox_table(
                                   get_service_metadata(), checked_services)),
                               selected_button=env_name
                               )

    return render_template('index.html',
                           selected_private_key=session.get('selected_file', {}).get("filename", "No private key file selected"),
                           enable_button=False,
                           service_checkbox_table_place=Markup(
                               construct_services_checkbox_table(get_service_metadata())),
                           selected_button=env_name
                           )

if __name__ == '__main__':
    app.run(debug=True)