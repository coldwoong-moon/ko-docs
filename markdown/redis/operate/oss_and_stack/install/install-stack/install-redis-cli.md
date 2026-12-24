<!-- 원문: https://redis.io/docs/latest/operate/oss_and_stack/install/install-stack/install-redis-cli/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# redis-cli 설치

Redis 전체를 설치하지 않고 Redis CLI(redis-cli)만 설치하는 방법

원격 Redis 서버에 연결하기 위해 [Redis CLI](https://redis.io/docs/latest/develop/tools/cli/)(`redis-cli`)만 필요하다면, 전체 Redis Open Source 배포판을 설치하거나 소스에서 빌드하지 않고 단독으로 설치할 수 있습니다.

설치 프로그램은 정적으로 링크된 단일 `redis-cli` 바이너리를 다운로드하므로 최소 이미지(예: Amazon Linux, openSUSE 또는 distroless)에서도 동작합니다. `curl` 또는 `wget`만 있으면 됩니다.

!!! note "참고"

    이 설치 방법은 `x86_64`/`amd64` 및 `arm64`/`aarch64` 프로세서의 **Linux**와 **macOS**에서만 지원됩니다. 네이티브 Windows에서는 실행되지 않습니다. 두 가지 선택지가 있습니다.

    1. [Linux용 Windows 하위 시스템(WSL)](https://learn.microsoft.com/windows/wsl/)에서 실행할 수 있습니다.
    1. Docker와 함께 사용할 수 있습니다. 자세한 내용은 [Docker에서 Redis Open Source 실행하기](docker.md)를 참고하세요.

## redis-cli 설치하기

다음 명령을 실행하세요.

```bash
curl -fsSL https://packages.redis.io/redis-cli/install.sh | sh
```

이 스크립트는 운영 체제와 아키텍처를 감지하고, 일치하는 `redis-cli` 바이너리를 다운로드하고, SHA-256 체크섬을 확인한 다음 `/usr/local/bin`에 설치합니다(필요한 경우 `sudo` 사용). `/usr/local/bin`에 쓸 수 없으면 대신 `~/.local/bin`에 설치합니다.

!!! note "참고"

    모든 `curl ... | sh` 명령과 마찬가지로, 정확히 무엇을 하는지 확인하려면 실행하기 전에 [설치 스크립트](https://packages.redis.io/redis-cli/install.sh)를 검토하세요.

### 특정 버전 설치하기

기본적으로 스크립트는 최신 안정 릴리스를 설치합니다. 특정 버전을 설치하려면 `REDIS_CLI_VERSION` 환경 변수를 설정하세요.

```bash
curl -fsSL https://packages.redis.io/redis-cli/install.sh | REDIS_CLI_VERSION=8.8.0 sh
```

### 설치 디렉터리 선택하기

원하는 위치에 `redis-cli`를 설치하려면 `REDIS_CLI_INSTALL_DIR` 환경 변수를 설정하세요.

```bash
curl -fsSL https://packages.redis.io/redis-cli/install.sh | REDIS_CLI_INSTALL_DIR="$HOME/bin" sh
```

설치 디렉터리가 `PATH`에 없으면 스크립트가 이를 추가하도록 알려 주는 메시지를 출력합니다.

## Redis에 연결하기

`redis-cli`가 설치되면 이를 사용하여 모든 Redis 인스턴스에 연결할 수 있습니다. 예를 들어 기본 포트로 `localhost`에서 실행 중인 서버에 연결하려면 다음과 같이 합니다.

```bash
redis-cli
```

원격 서버에 연결하려면 호스트와 포트를 지정하세요.

```bash
redis-cli -h <host> -p <port>
```

`ping` 명령으로 연결을 테스트하세요.

```bash
127.0.0.1:6379> PING
PONG
```

## 다음 단계

- [Redis CLI 튜토리얼](https://redis.io/docs/latest/develop/tools/cli/)을 사용해 보세요.
- 전체 Redis 설치가 필요하다면 다른 [설치 안내서](index.md)를 참고하세요.
