<!-- 원문: https://redis.io/docs/latest/operate/oss_and_stack/install/archive/install-stack/binaries/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 바이너리로 Redis Stack 설치하기

tarball을 사용하여 Redis Stack을 설치하는 방법

## Redis Stack Server 시작하기

플랫폼에 맞는 openssl 라이브러리를 설치합니다. 예를 들어 Debian 또는 Ubuntu 인스턴스에서는 다음을 실행합니다.

```bash
sudo apt install libssl-dev
```

내려받은 redis-stack-server의 압축을 푼 후 다음과 같이 Redis Stack Server를 시작할 수 있습니다.

```bash
/path/to/redis-stack-server/bin/redis-stack-server
```

### PATH에 바이너리 추가하기

다음과 같이 redis-stack-server 바이너리를 `$PATH`에 추가할 수 있습니다.

`~/.bashrc` 또는 `~/zshrc` 파일(셸에 따라 다름)을 열고 다음 줄을 추가합니다.

```bash
export PATH=/path/to/redis-stack-server/bin:$PATH
```

시스템에 기존 Redis 설치가 있으면 앞에서와 같이 해당 PATH 변수를 재정의하거나, 다음과 같이 redis-stack-server 바이너리만 추가할 수 있습니다.

```bash
export PATH=/path/to/redis-stack-server/bin/redis-stack-server:$PATH
```

Mac에서 redis-stack-server를 실행한다면 [homebrew](https://brew.sh/)를 통해 openssl이 설치되어 있는지 확인하세요.

이제 다음과 같이 Redis Stack Server를 시작할 수 있습니다.

```bash
redis-stack-server
```
