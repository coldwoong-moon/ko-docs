<!-- 원문: https://redis.io/docs/latest/operate/oss_and_stack/install/archive/install-stack/mac-os/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# macOS에 Redis Stack 설치하기

macOS에 Redis Stack을 설치하는 방법

macOS에 Redis Stack을 설치하려면 [Homebrew](https://brew.sh/)를 사용하세요. 아래 설치 지침을 시작하기 전에 [Homebrew가 설치되어](https://docs.brew.sh/Installation) 있는지 확인하세요.

세 가지 brew cask를 사용할 수 있습니다.

- `redis-stack`에는 `redis-stack-server` cask와 `redis-stack-redisinsight` cask가 모두 들어 있습니다.
- `redis-stack-server`는 Redis Stack 서버만 제공합니다.
- `redis-stack-redisinsight`에는 Redis Insight가 들어 있습니다.

## Homebrew를 사용하여 설치하기

먼저 Redis Stack Homebrew tap을 추가합니다.

```bash
brew tap redis-stack/redis-stack
```

그런 다음 `brew install`을 실행합니다.

```bash
brew install redis-stack
```

`redis-stack-server` cask는 모든 Redis 및 Redis Stack 바이너리를 설치합니다. 이 바이너리를 실행하는 방법은 시스템에 이미 Redis가 설치되어 있는지에 따라 다릅니다.

### Redis를 처음 설치하는 경우

시스템에 Redis를 처음 설치하는 경우 `PATH` 변수에 Redis Stack 설치 위치가 포함되어 있는지 확인해야 합니다. 이 위치는 Apple 실리콘 Mac에서는 `/opt/homebrew/bin`, Intel 기반 Mac에서는 `/usr/local/bin`입니다.

이를 확인하려면 다음을 실행합니다.

```bash
echo $PATH
```

그런 다음 출력에 `/opt/homebrew/bin`(Apple 실리콘 Mac) 또는 `/usr/local/bin`(Intel Mac)이 있는지 확인합니다. 출력에 이러한 디렉터리가 없으면 아래의 "기존 Redis 설치가 있는 경우" 지침을 참고하세요.

!!! note "참고"

    Redis Stack은 `brew tap` 명령을 통해 brew cask로 설치되므로 `brew services` 명령과 통합되지 않습니다.

### 기존 Redis 설치가 있는 경우

시스템에 기존 Redis 설치가 있으면 최신 Redis Stack 바이너리를 사용하도록 `$PATH`를 수정할 수 있습니다.

`~/.bashrc` 또는 `~/zshrc` 파일(셸에 따라 다름)을 열고 다음 줄을 추가합니다.

Intel 기반 Mac에서는 다음과 같습니다.

```bash
export PATH=/usr/local/Caskroom/redis-stack-server/<VERSION>/bin:$PATH
```

Apple 실리콘 Mac에서는 다음과 같습니다.

```bash
export PATH=/opt/homebrew/Caskroom/redis-stack-server/<VERSION>/bin:$PATH
```

두 경우 모두 `<VERSION>`을 사용하는 Redis Stack 버전으로 바꿉니다. 예를 들어 버전 6.2.0에서 경로는 다음과 같습니다.

```bash
export PATH=/opt/homebrew/Caskroom/redis-stack-server/6.2.0/bin:$PATH
```

### Redis Stack Server 시작하기

이제 다음과 같이 Redis Stack Server를 시작할 수 있습니다.

```bash
redis-stack-server
```

## Redis Stack을 설치한 후 Redis 설치하기

이미 Homebrew로 Redis Stack을 설치한 다음 `brew install redis`로 Redis를 설치하려고 하면 다음과 같은 오류가 발생할 수 있습니다.

```bash
Error: The brew link step did not complete successfully
The formula built, but is not symlinked into /usr/local
Could not symlink bin/redis-benchmark
Target /usr/local/bin/redis-benchmark
already exists. You may want to remove it:
rm '/usr/local/bin/redis-benchmark'

To force the link and overwrite all conflicting files:
brew link --overwrite redis

To list all files that would be deleted:
brew link --overwrite --dry-run redis
```

이 경우 다음을 실행하여 Redis Stack이 설치한 Redis 바이너리를 덮어쓸 수 있습니다.

```bash
brew link --overwrite redis
```

하지만 Redis Stack Server는 여전히 설치된 상태로 남습니다. Redis Stack Server를 제거하려면 아래를 참고하세요.

## Redis Stack 제거하기

Redis Stack을 제거하려면 다음을 실행합니다.

```bash
brew uninstall redis-stack-redisinsight redis-stack-server redis-stack
brew untap redis-stack/redis-stack
```

## Redis에 연결하기

Redis가 실행되면 `redis-cli`를 실행하여 테스트할 수 있습니다.

```bash
redis-cli
```

`ping` 명령으로 연결을 테스트합니다.

```bash
127.0.0.1:6379> ping
PONG
```

[Redis Insight](https://redis.io/docs/latest/develop/tools/insight/)를 사용하여 Redis 서버가 실행 중인지 테스트할 수도 있습니다.

## 다음 단계

실행 중인 Redis 인스턴스가 있으면 다음을 해 볼 수 있습니다.

- [Redis CLI 튜토리얼](https://redis.io/docs/latest/develop/tools/cli/) 따라 하기
- [Redis 클라이언트](../../../../../develop/clients/index.md) 중 하나를 사용하여 연결하기
- 프로덕션 용도로 [Redis를 "제대로" 설치하기](../install-redis/index.md#install-redis-properly)
