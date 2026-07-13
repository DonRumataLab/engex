import os

import paramiko


REMOTE_ENV = "/home/user/engex/.env"


def parse_env(text):
    values = {}
    order = []
    for line in text.splitlines():
        if not line.strip() or line.lstrip().startswith("#") or "=" not in line:
            order.append((line, None))
            continue
        key, value = line.split("=", 1)
        key = key.strip()
        values[key] = value
        order.append((key, key))
    return values, order


def render_env(values, order):
    seen = set()
    lines = []
    for original, key in order:
        if key is None:
            lines.append(original)
            continue
        if key in values:
            lines.append(f"{key}={values[key]}")
            seen.add(key)

    for key in sorted(set(values) - seen):
        lines.append(f"{key}={values[key]}")

    return "\n".join(lines).rstrip() + "\n"


def main():
    host = os.environ["VPS_HOST"]
    user = os.environ.get("VPS_USER", "user")
    password = os.environ["VPS_PASSWORD"]

    updates = {
        "AI_PROVIDER": "gigachat",
        "GIGACHAT_AUTH_KEY": os.environ["GIGACHAT_AUTH_KEY"],
        "GIGACHAT_SCOPE": os.environ.get("GIGACHAT_SCOPE", "GIGACHAT_API_PERS"),
        "GIGACHAT_MODEL": os.environ.get("GIGACHAT_MODEL", "GigaChat-2"),
        "GIGACHAT_VERIFY_SSL": os.environ.get("GIGACHAT_VERIFY_SSL", "true"),
    }

    client = paramiko.SSHClient()
    client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    client.connect(hostname=host, username=user, password=password, timeout=20)
    sftp = client.open_sftp()

    with sftp.open(REMOTE_ENV, "r") as remote_file:
      current = remote_file.read().decode("utf-8")

    values, order = parse_env(current)
    values.update(updates)
    rendered = render_env(values, order)

    with sftp.open(REMOTE_ENV, "w") as remote_file:
      remote_file.write(rendered)

    sftp.chmod(REMOTE_ENV, 0o600)
    sftp.close()
    client.close()
    print("Remote .env updated")


if __name__ == "__main__":
    main()
