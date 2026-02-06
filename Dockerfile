FROM ubuntu

RUN apt-get update
RUN apt-get install python3-pip -y

COPY requirements.txt requirements.txt
RUN pip3 install --no-cache-dir -r requirements.txt
COPY . .

EXPOSE 5000
CMD ["flask", "run", "-h", "0.0.0.0", "-p", "5000"]