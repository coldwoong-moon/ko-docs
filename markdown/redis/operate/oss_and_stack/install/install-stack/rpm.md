<!-- 원문: https://redis.io/docs/latest/operate/oss_and_stack/install/install-stack/rpm/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Linux에 Redis Open Source 설치하기

RPM을 사용하여 Redis Open Source를 설치하는 방법

## RPM을 사용하여 Rocky Linux 8 및 9 또는 AlmaLinux 8 및 9에 Redis Open Source 설치하기

!!! note "참고"

    전체 Redis Open Source 배포판이 아니라 Redis CLI(`redis-cli`)만 필요하다면 [redis-cli 설치](install-redis-cli.md)를 참고하세요.

### packages.redis.io 저장소에서 설치하기

1. 지문이 `5DAA5A7FCE7450B903D32E3729433865E9392AB4`인지 확인한 후 저장소 서명 키를 가져옵니다.

```bash
curl -fsSL https://packages.redis.io/keys/rpm -o /tmp/redis-rpm.asc
gpg --show-keys /tmp/redis-rpm.asc
sudo rpm --import /tmp/redis-rpm.asc
```

2. 저장소를 추가합니다. 시스템에 맞게 `rockylinux8`, `rockylinux9` 또는 `rockylinux10`을 사용하세요.

```bash
sudo tee /etc/yum.repos.d/redis.repo <<'EOF'
[Redis]
name=Redis
baseurl=https://packages.redis.io/rpm/rockylinux9
enabled=1
gpgcheck=1
gpgkey=https://packages.redis.io/keys/rpm
EOF
```

3. Redis를 설치합니다.

```bash
sudo dnf install -y redis
```

Redis는 자동으로 시작되지 않으며 부팅할 때도 시작되지 않습니다. 이렇게 하려면 다음 명령을 실행하세요.

```bash
sudo systemctl enable redis
sudo systemctl start redis
```

### 서명 키 변경

packages.redis.io의 패키지에 서명하는 데 사용하던 키가 **유출되어 폐기되었습니다**.

| | |
|---|---|
| 지문 | `5431 8FA4 052D 1E61 A6B6  F7BB 5F43 49D6 BF53 AA0C` |
| 키 ID | `5F4349D6BF53AA0C`, rpm에서는 `gpg-pubkey-bf53aa0c`로 설치됨 |
| 다운로드한 위치 | `https://packages.redis.io/gpg` |

2026년 12월 16일부터 https://packages.redis.io/rpm 의 rpm 저장소는 새 키로 서명되며, 기존의 모든 패키지 버전도 새 키로 다시 서명되었습니다. 이전 키를 가져왔다면 제거하세요. 이렇게 해도 설치된 패키지가 제거되거나 중지되지는 않습니다.

```bash
sudo rpm -e gpg-pubkey-bf53aa0c
sudo rm -f /etc/pki/rpm-gpg/redis-archive-keyring.gpg   # if you saved the key there
```

rpm이 `package gpg-pubkey-bf53aa0c is not installed`라고 응답하면 이 시스템에서는 해당 키를 가져온 적이 없는 것입니다.

그런 다음 위의 [저장소에서 설치하기](#from-the-packagesredisio-repository)를 진행하세요.
1단계와 2단계에서 새 키를 가져오고 이전 저장소 파일을 교체합니다.

#### 이전 키가 아직 구성되어 있을 때의 일반적인 오류

```text
warning: /var/cache/dnf/.../redis-8.12.2-1.x86_64.rpm: Header V4 RSA/SHA512 Signature, key ID e9392ab4: NOKEY
Public key for redis-8.12.2-1.x86_64.rpm is not installed
Error: GPG check FAILED
```

새 키를 가져오지 않았습니다.

```text
The GPG keys listed for the "Redis" repository are already installed but they are not correct for this package.
Check that the correct key URLs are configured for this repository.
```

저장소 파일의 `gpgkey=`가 여전히 이전 키를 가리킵니다.

두 경우 모두 이전 키를 제거하고 위에서 설명한 대로 설치하세요.
