import os
from pathlib import Path

import paramiko


EXCLUDE_DIRS = {".git", "node_modules", ".cache"}
EXCLUDE_FILES = {".env"}


def should_skip(path: Path) -> bool:
    return any(part in EXCLUDE_DIRS for part in path.parts) or path.name in EXCLUDE_FILES


def ensure_dir(sftp, remote_path: str):
    parts = [part for part in remote_path.split("/") if part]
    current = ""
    for part in parts:
        current += "/" + part
        try:
            sftp.stat(current)
        except FileNotFoundError:
            sftp.mkdir(current)


def main():
    host = os.environ["VPS_HOST"]
    user = os.environ.get("VPS_USER", "user")
    password = os.environ["VPS_PASSWORD"]
    local_root = Path(os.environ.get("LOCAL_ROOT", ".")).resolve()
    remote_root = os.environ["REMOTE_ROOT"].rstrip("/")

    client = paramiko.SSHClient()
    client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    client.connect(hostname=host, username=user, password=password, timeout=20)
    sftp = client.open_sftp()

    ensure_dir(sftp, remote_root)

    uploaded = 0
    for path in local_root.rglob("*"):
        relative = path.relative_to(local_root)
        if should_skip(relative):
            continue

        remote_path = f"{remote_root}/{relative.as_posix()}"
        if path.is_dir():
            ensure_dir(sftp, remote_path)
            continue

        ensure_dir(sftp, str(Path(remote_path).parent).replace("\\", "/"))
        sftp.put(str(path), remote_path)
        uploaded += 1

    sftp.close()
    client.close()
    print(f"Uploaded {uploaded} files to {remote_root}")


if __name__ == "__main__":
    main()
