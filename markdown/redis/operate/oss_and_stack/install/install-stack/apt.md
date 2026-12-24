<!-- 원문: https://redis.io/docs/latest/operate/oss_and_stack/install/install-stack/apt/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Linux에 Redis Open Source 설치하기

APT를 사용하여 Redis Open Source를 설치하는 방법

## APT를 사용하여 Ubuntu 또는 Debian Linux에 Redis Open Source 설치하기

!!! note "참고"

    전체 Redis Open Source 배포판이 아니라 Redis CLI(`redis-cli`)만 필요하다면 [redis-cli 설치](https://redis.io/docs/latest/operate/oss_and_stack/install/install-stack/install-redis-cli/)를 참고하세요.

APT 인덱스에 저장소를 추가하고, 업데이트한 다음 Redis Open Source를 설치하세요.

```bash
sudo apt-get install lsb-release curl gpg
curl -fsSL https://packages.redis.io/keys/deb | sudo gpg --dearmor --yes -o /usr/share/keyrings/redis-archive-keyring.gpg
sudo chmod 644 /usr/share/keyrings/redis-archive-keyring.gpg
echo "deb [signed-by=/usr/share/keyrings/redis-archive-keyring.gpg] https://packages.redis.io/deb $(lsb_release -cs) main" | sudo tee /etc/apt/sources.list.d/redis.list
sudo apt-get update
sudo apt-get install redis
```

저장소 서명 키의 지문은 `7D18B3118601AE8E7164060C1DAFBC586C45B649`입니다. 이를 확인하려면 다음을 실행하세요.

`gpg --show-keys /usr/share/keyrings/redis-archive-keyring.gpg`.

최신 버전의 Redis Open Source가 redis-tools 패키지(redis-cli 등)와 함께 설치됩니다.
이전 버전을 설치해야 하는 경우 다음 명령을 실행하여 사용 가능한 버전을 나열하세요.

```bash
apt policy redis

redis:
  Installed: (none)
  Candidate: 6:8.6.1-1rl1~noble1
  Version table:
     6:8.6.1-1rl1~noble1 500
        500 https://packages.redis.io/deb noble/main amd64 Packages
        500 https://packages.redis.io/deb noble/main all Packages
     6:8.6.0-1rl1~noble1 500
        500 https://packages.redis.io/deb noble/main amd64 Packages
        500 https://packages.redis.io/deb noble/main all Packages
     ...
     6:8.0.0-1rl1~noble1 500
        500 https://packages.redis.io/deb noble/main amd64 Packages
        500 https://packages.redis.io/deb noble/main all Packages
     6:7.4.8-1rl1~noble1 500
        500 https://packages.redis.io/deb noble/main amd64 Packages
        500 https://packages.redis.io/deb noble/main all Packages
```

예를 들어 Ubuntu LTS 24.04(Noble Numbat)에 Redis Open Source v7.4.8을 설치하려면 다음 명령을 실행하세요.

```bash
sudo apt-get install \
redis=6:7.4.8-1rl1~noble1 \
redis-server=6:7.4.8-1rl1~noble1 \
redis-sentinel=6:7.4.8-1rl1~noble1 \
redis-tools=6:7.4.8-1rl1~noble1
```

또는 특정 릴리스를 고정하기 위해 기본 설정 파일을 설정할 수도 있습니다.

```bash
Package: redis redis-server redis-sentinel redis-tools
Pin: version 6:7.4.*
Pin-Priority: 1001
```

`Pin-Priority`에 대한 자세한 내용은 [이 문서](https://manpages.debian.org/buster/apt/apt_preferences.5.en.html#How_APT_Interprets_Priorities)를 참고하세요.

위의 예제 기본 설정 파일을 사용하면 `6:7.4.8-1rl1~noble1`이 고정된 버전과 일치하는 최신 버전이며, 다음 명령을 실행하면 이 버전이 설치됩니다.

```bash
sudo apt-get install redis-server redis-sentinel redis-tools
```

Redis는 초기 설치 후 자동으로 시작되고 부팅할 때도 시작되어야 합니다.
시스템에서 그렇지 않은 경우 다음 명령을 실행하세요.

```bash
sudo systemctl enable redis-server
sudo systemctl start redis-server
```

## 서명 키 변경

packages.redis.io의 패키지에 서명하는 데 사용하던 키가 **유출되어 폐기되었습니다**.

| | |
|---|---|
| 지문 | `5431 8FA4 052D 1E61 A6B6  F7BB 5F43 49D6 BF53 AA0C` |
| 키 ID | `5F4349D6BF53AA0C` |
| 다운로드한 위치 | `https://packages.redis.io/gpg` |

2026년 12월 16일부터 https://packages.redis.io/deb 저장소는 새 키로 서명되며, 기존의 모든 패키지 버전도 새 키로 다시 서명되었습니다. 이전 키를 설치했다면 제거하세요. 이렇게 해도 설치된 패키지가 제거되거나 중지되지는 않습니다.

이전 키가 들어 있는 모든 파일을 찾으세요.

```sh
for f in /usr/share/keyrings/* /etc/apt/keyrings/* /etc/apt/trusted.gpg /etc/apt/trusted.gpg.d/*; do
  gpg --show-keys "$f" 2>/dev/null | grep -q 54318FA4052D1E61A6B6F7BB5F4349D6BF53AA0C && echo "$f"
done
```

출력되는 각 파일을 제거하세요. 단, `/etc/apt/trusted.gpg`의 경우에는 `sudo apt-key del 5F4349D6BF53AA0C`를 실행하세요.

그런 다음 위의 [설치](#install-redis-open-source-on-linux)를 진행하세요. 그러면 새 키가 설치되고 이전 소스 파일이 대체됩니다. Dockerfile과 스크립트에서는 `https://packages.redis.io/gpg`를 `https://packages.redis.io/keys/deb`로 바꾸세요.

### 이전 키가 아직 구성되어 있을 때의 일반적인 오류

gpgv를 사용하는 경우(Ubuntu, Debian 12 이하):

```text
W: GPG error: https://packages.redis.io/deb jammy InRelease: The following signatures couldn't be verified because the public key is not available: NO_PUBKEY 1DAFBC586C45B649
E: The repository 'https://packages.redis.io/deb jammy InRelease' is not signed.
```

sqv를 사용하는 경우(Debian 13 이상):

```text
W: OpenPGP signature verification failed: https://packages.redis.io/deb trixie InRelease: Sub-process /usr/bin/sqv returned an error code (1), error message is: Missing key 7D18B3118601AE8E7164060C1DAFBC586C45B649, which is needed to verify signature.
E: The repository 'https://packages.redis.io/deb trixie InRelease' is not signed.
```

두 경우 모두 새 키가 설치되지 않았다는 의미입니다. 이전 키를 제거하고 위에서 설명한 대로 설치하세요.
