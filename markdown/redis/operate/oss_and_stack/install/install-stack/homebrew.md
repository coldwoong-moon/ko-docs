<!-- 원문: https://redis.io/docs/latest/operate/oss_and_stack/install/install-stack/homebrew/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# macOS에 Redis Open Source 설치하기

Homebrew를 사용하여 macOS에 Redis Open Source를 설치하는 방법

## Homebrew를 사용하여 macOS에 Redis Open Source 설치하기

!!! note "참고"

    Homebrew를 사용한 설치는 macOS에서만 지원됩니다.

!!! note "참고"

    전체 Redis Open Source 배포판이 아니라 Redis CLI(`redis-cli`)만 필요하다면 [redis-cli 설치](install-redis-cli.md)를 참고하세요.

macOS에 Redis Open Source를 설치하려면 `redis`라는 [Homebrew](https://brew.sh/) 포뮬러를 사용하세요.
시작하기 전에 [Homebrew가 설치되어 있는지](https://docs.brew.sh/Installation) 확인하세요.

포뮬러는 macOS에 Redis Open Source를 설치하는 데 권장되는 방법입니다. [Homebrew 캐스크](#alternative-install-using-the-redis-cask)도 사용할 수 있지만, `brew services`와 통합되어 있지 않으며 별도의 탭(tap)이 필요합니다.

## Homebrew를 사용하여 설치하기 {#install-using-homebrew}

`brew install`을 실행하세요.

```bash
brew install redis
```

이 명령은 Redis Search와 JSON, 시계열, 확률적, 벡터 집합 데이터 구조를 포함한 최신 Redis Open Source 릴리스를 설치합니다.

!!! note "참고"

    포뮬러는 항상 최신 Redis Open Source 릴리스를 설치합니다. Redis Search와 추가 데이터 구조에 대한 지원은 Redis Open Source 8.10.1에서 포뮬러에 추가되었으므로, 포뮬러를 통해 설치한 이전 버전에는 포함되어 있지 않습니다. 이전 버전을 설치하려면 다른 [설치 방법](index.md) 중 하나를 사용하세요.

이미 Homebrew를 통해 Redis를 설치했다면 대신 [기존 설치 업그레이드하기](#upgrade-an-existing-installation)를 참고하세요.

## 기존 설치 업그레이드하기 {#upgrade-an-existing-installation}

### 이전 버전의 포뮬러에서 업그레이드하기

이전에 `redis` 포뮬러를 사용하여 Redis를 설치했다면 다음 명령으로 업그레이드하세요.

```bash
brew upgrade redis
```

Homebrew는 사용자가 변경했을 수 있는 구성 파일을 덮어쓰지 않습니다. 기존 `redis.conf`를 그대로 두고 새 기본 구성을 `redis.conf.default`에 기록합니다. 이전 구성 파일에는 `loadmodule` 지시문이 없으므로, 새 기본값을 사용할 때까지 Redis Search와 추가 데이터 구조는 비활성화된 상태로 유지됩니다.

1. 구성 파일을 새 기본값과 비교합니다.

    ```bash
    diff $(brew --prefix)/etc/redis.conf $(brew --prefix)/etc/redis.conf.default
    ```

1. 구성 파일을 백업합니다.

    ```bash
    cp $(brew --prefix)/etc/redis.conf $(brew --prefix)/etc/redis.conf.backup
    ```

1. 구성 파일을 새 기본값으로 교체합니다.

    ```bash
    cp $(brew --prefix)/etc/redis.conf.default $(brew --prefix)/etc/redis.conf
    ```

    사용자 지정한 설정이 있었다면 새 파일에 다시 적용하세요.

1. Redis를 다시 시작한 다음 [모든 모듈이 올바르게 로드되었는지 확인하기](#verify-that-all-modules-are-loaded-correctly)에 설명된 대로 결과를 확인합니다.

### Redis 캐스크에서 마이그레이션하기

이전에 Redis Homebrew 캐스크를 사용하여 Redis Open Source를 설치했다면 포뮬러를 설치하기 전에 제거하세요. 둘 다 같은 위치에 `redis-server`와 `redis-cli` 바이너리를 제공합니다.

1. 캐스크를 제거합니다.

    ```bash
    brew uninstall --cask redis
    ```

1. 탭을 제거합니다.

    ```bash
    brew untap redis/redis
    ```

1. `redis.conf` 파일이 아직 설치되어 있는지 확인합니다.

    ```bash
    ls -l $(brew --prefix)/etc/redis.conf
    ```

    다음과 비슷한 출력이 나오면 파일이 아직 있는 것입니다.

    ```bash
    -rw-r--r--@ 1 user  admin  122821  2 Oct 16:07 /opt/homebrew/etc/redis.conf
    ```

    다음 명령을 실행하여 파일을 제거하세요.

    ```bash
    rm -iv $(brew --prefix)/etc/redis.conf
    ```

    캐스크가 설치한 구성 파일은 캐스크를 제거할 때 함께 제거되는 디렉터리에서 모듈을 로드합니다. 파일을 그대로 두면 `redis-server`가 시작되지 않으며, Homebrew는 이를 교체하지 않습니다.

다음으로 [Homebrew를 사용하여 설치하기](#install-using-homebrew)의 지침을 따르세요.

## Redis 실행하기

시스템에 Redis를 처음 설치한 경우 `PATH` 변수에 Redis 설치 위치가 포함되어 있는지 확인해야 합니다. 이 위치는 Apple silicon Mac의 경우 `/opt/homebrew/bin`이고 Intel 기반 Mac의 경우 `/usr/local/bin`입니다.

이를 확인하려면 다음을 실행하세요.

```bash
echo $PATH
```

다음으로 출력에 `/opt/homebrew/bin`(Apple silicon Mac) 또는 `/usr/local/bin`(Intel Mac)이 포함되어 있는지 확인하세요. 출력에 `/opt/homebrew/bin`과 `/usr/local/bin`이 모두 없다면 추가하세요.

`~/.bashrc` 또는 `~/.zshrc` 파일(사용 중인 셸에 따라 다름)을 열고 다음 줄을 추가하세요.

```bash
export PATH=$(brew --prefix)/bin:$PATH
```

이제 두 가지 방법 중 하나로 Redis를 시작할 수 있습니다.

지금 Redis를 시작하고 로그인할 때 다시 시작하려면 Homebrew 서비스로 실행하세요.

```bash
brew services start redis
```

이 서비스는 `$(brew --prefix)/etc/redis.conf`에 있는 구성 파일로 `redis-server`를 실행합니다.

백그라운드 서비스가 필요하지 않다면 서버를 직접 시작하세요.

```bash
redis-server $(brew --prefix)/etc/redis.conf
```

서버는 백그라운드에서 실행됩니다.

## Redis에 연결하기

Redis가 실행 중이면 `redis-cli`를 실행하여 테스트할 수 있습니다.

```bash
redis-cli
```

`ping` 명령으로 연결을 테스트하세요.

```bash
127.0.0.1:6379> PING
PONG
```

### 모든 모듈이 올바르게 로드되었는지 확인하기

이전 Redis 설치(예: 7.2.x 또는 7.4.x)에서 업그레이드했다면 다음 명령을 실행하여 모든 모듈이 올바르게 로드되었는지 테스트하세요. 출력은 다음과 비슷해야 합니다.

```bash
$ redis-cli MODULE LIST
1) 1) "name"
   2) "timeseries"
   3) "ver"
   4) (integer) 80991
   5) "path"
   6) "/usr/local/lib/redis/modules//redistimeseries.so"
   7) "args"
   8) (empty array)
2) 1) "name"
   2) "search"
   3) "ver"
   4) (integer) 80990
   5) "path"
   6) "/usr/local/lib/redis/modules//redisearch.so"
   7) "args"
   8) (empty array)
3) 1) "name"
   2) "bf"
   3) "ver"
   4) (integer) 80990
   5) "path"
   6) "/usr/local/lib/redis/modules//redisbloom.so"
   7) "args"
   8) (empty array)
4) 1) "name"
   2) "vectorset"
   3) "ver"
   4) (integer) 1
   5) "path"
   6) ""
   7) "args"
   8) (empty array)
5) 1) "name"
   2) "ReJSON"
   3) "ver"
   4) (integer) 80990
   5) "path"
   6) "/usr/local/lib/redis/modules//rejson.so"
   7) "args"
   8) (empty array)
```

목록이 비어 있다면 구성 파일이 모듈을 로드하지 않는 것입니다. [이전 버전의 포뮬러에서 업그레이드하기](#upgrade-from-an-earlier-version-of-the-formula)를 참고하세요.

## Redis 중지하기

Homebrew 서비스로 Redis를 시작했다면 다음을 실행하세요.

```bash
brew services stop redis
```

그렇지 않으면 다음을 실행하세요.

```bash
redis-cli SHUTDOWN
```

## Redis Open Source 제거하기

Homebrew 서비스로 Redis를 시작했다면 먼저 서비스를 중지하세요.

```bash
brew services stop redis
```

Redis를 제거하려면 다음을 실행하세요.

```bash
brew uninstall redis
```

## 대안: Redis 캐스크를 사용하여 설치하기 {#alternative-install-using-the-redis-cask}

!!! note "참고"

    [Homebrew를 사용하여 설치하기](#install-using-homebrew)에 설명된 Homebrew 포뮬러가 macOS에 Redis Open Source를 설치하는 데 권장되는 방법입니다.

Redis는 Homebrew 캐스크도 제공합니다. 먼저 Redis Homebrew 캐스크를 탭하세요.

```bash
brew tap redis/redis
```

Homebrew 6.0 이상에서는 탭을 신뢰하도록 설정해야 합니다. 이전 버전의 Homebrew에서는 이 단계가 필요하지 않습니다.

```bash
brew trust redis/redis
```

다음으로 `brew install`을 실행하세요.

```bash
brew install --cask redis
```

캐스크가 설치하는 구성 파일로 서버를 시작하세요.

```bash
redis-server $(brew --prefix)/etc/redis.conf
```

!!! note "참고"

    Redis는 `brew tap` 명령과 함께 Homebrew 캐스크를 사용하여 설치되므로 `brew services` 명령과 통합되어 있지 않습니다.

캐스크를 제거하려면 다음을 실행하세요.

```bash
brew uninstall --cask redis
brew untap redis/redis
```

## 다음 단계

실행 중인 Redis 인스턴스가 있으면 다음을 해 볼 수 있습니다.

- [Redis CLI 튜토리얼](https://redis.io/docs/latest/develop/tools/cli/) 사용해 보기
- [Redis 클라이언트](../../../../develop/clients/index.md) 중 하나를 사용하여 연결하기
- [Redis Insight](https://redis.io/docs/latest/develop/tools/insight/)를 사용하여 연결하기
