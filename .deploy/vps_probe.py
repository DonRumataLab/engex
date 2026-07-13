import os
import sys

import paramiko


def main():
    host = os.environ["VPS_HOST"]
    user = os.environ.get("VPS_USER", "root")
    password = os.environ["VPS_PASSWORD"]
    command = os.environ["VPS_COMMAND"]

    client = paramiko.SSHClient()
    client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    client.connect(hostname=host, username=user, password=password, timeout=20)

    stdin, stdout, stderr = client.exec_command(command, timeout=60)
    out = stdout.read().decode("utf-8", errors="replace")
    err = stderr.read().decode("utf-8", errors="replace")
    code = stdout.channel.recv_exit_status()

    if out:
        print(out)
    if err:
        print(err, file=sys.stderr)

    client.close()
    raise SystemExit(code)


if __name__ == "__main__":
    main()
