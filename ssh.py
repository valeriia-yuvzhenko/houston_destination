import paramiko
import time

class SSHConnection:
    _instance = None
    keypath = None

    def __new__(cls, *args, **kwargs):
        if not cls._instance:
            cls._instance = super(SSHConnection, cls).__new__(cls)
        return cls._instance

    def __init__(self, host, port, username, password=None, private_key_path=None, passphrase=None):
        if not hasattr(self, 'initialized'):
            self.host = host
            self.port = port
            self.username = username
            self.password = password
            self.private_key_path = private_key_path
            self.passphrase = passphrase

            self.client = paramiko.SSHClient()
            self.client.set_missing_host_key_policy(paramiko.AutoAddPolicy())

            if private_key_path:
                key_type = self.detect_key_type(private_key_path, password=passphrase)

                if key_type == 'rsa':
                    private_key = paramiko.RSAKey(filename=private_key_path, password=passphrase)
                elif key_type == 'ed25519':
                    private_key = paramiko.Ed25519Key(filename=private_key_path, password=passphrase)
                else:
                    raise ValueError(f"Unsupported key type in file: {private_key_path}")
                self.client.connect(host, port, username, pkey=private_key)
            else:
                self.client.connect(host, port, username, password)

            self.initialized = True

    def execute_command(self, command):
        self.check_and_reconnect()
        stdin, stdout, stderr = self.client.exec_command(command)
        return stdout.read().decode('utf-8')

    def check_and_reconnect(self):
        transport = self.client.get_transport()
        if not transport.is_active():
            self.client.close()
            self.client.connect(self.host, self.port, self.username, self.password, key_filename=self.private_key_path)

    def close(self):
        self.client.close()

    def detect_key_type(self, private_key_path, password=None):
        try:
            paramiko.Ed25519Key(filename=private_key_path, password=password)
            return "ed25519"
        except paramiko.SSHException:
            try:
                paramiko.RSAKey(filename=private_key_path, password=password)
                return "rsa"
            except paramiko.SSHException:
                return None