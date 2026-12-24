<!-- 원문: https://redis.io/docs/latest/operate/oss_and_stack/install/archive/install-redis/install-redis-on-mac-os/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# macOS에 Redis 설치하기

Homebrew를 사용하여 macOS에 Redis를 설치하고 시작합니다.

이 안내서는 Homebrew를 사용하여 macOS에 Redis를 설치하는 방법을 보여 줍니다. Homebrew는 macOS에 Redis를 설치하는 가장 쉬운 방법입니다. macOS에서 소스 파일로 Redis를 빌드하려면 [소스에서 Redis 설치하기](install-redis-from-source.md)를 참고하세요.

!!! note "참고"

    Redis Open Source의 Homebrew 배포판은 macOS에서만 지원됩니다.

## 사전 요구 사항

먼저 Homebrew가 설치되어 있는지 확인합니다. 터미널에서 다음을 실행합니다.

```bash
brew --version
```

이 명령이 실패하면 [Homebrew 설치 지침을 따라야](https://brew.sh/) 합니다.

## 설치

터미널에서 다음을 실행합니다.

```bash
brew install redis
```

이렇게 하면 시스템에 Redis가 설치됩니다.

## 포그라운드에서 Redis 시작하고 중지하기

Redis 설치를 테스트하려면 명령줄에서 `redis-server` 실행 파일을 실행합니다.

```bash
redis-server
```

성공하면 Redis의 시작 로그가 표시되고 Redis가 포그라운드에서 실행됩니다.

Redis를 중지하려면 `Ctrl-C`를 입력합니다.

### launchd를 사용하여 Redis 시작하고 중지하기

Redis를 포그라운드에서 실행하는 대신 `launchd`를 사용하여 프로세스를 백그라운드에서 시작할 수도 있습니다.

```bash
brew services start redis
```

이 명령은 Redis를 시작하고 로그인할 때 다시 시작합니다. 다음을 실행하여 `launchd`가 관리하는 Redis의 상태를 확인할 수 있습니다.

```bash
brew services info redis
```

서비스가 실행 중이면 다음과 같은 출력이 표시됩니다.

```bash
redis (homebrew.mxcl.redis)
Running: ✔
Loaded: ✔
User: miranda
PID: 67975
```

서비스를 중지하려면 다음을 실행합니다.

```bash
brew services stop redis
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
- 프로덕션 용도로 [Redis를 "제대로" 설치하기](index.md#install-redis-properly)
