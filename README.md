# Houston control center

This app allows you to reduce your daily routine using kubectl commands. It allows you to change image versions and inspect current image versions of certain services through UI instead of using command lines

## Installation and run

Using a prepared Dockerfile

```bash
1. Clone repository
git clone https://github.com/okornilov-lohika-tix/houston.git
2. Navigate to project directory
3. Edit connection_data.json file with relevant data for ssh connection to Bastion
4. Build an image from Dockerfile: docker  build . --tag houston
5. Run docker container from the image: docker run -d -p 5000:5000 houston
6. Open http://127.0.0.1:5000/
```

## Usage

1. Upload your bastion private key by using "Choose file" button. (You can also provide key password if it applies)
2. With checkboxes select needed services.
   Note that amount of selected services affects overall performance.
3. Press button with needed platform eg. Voyager
4. Wait till spinner dissapear and inspect given table.
5. (optional) Modify relevant service with new image version and press Ignition button
   Note that if you want to refresh your data you can press eiher env name button or Ignition. In case "New Image version" fields are empty Ignition button works as refresh.
