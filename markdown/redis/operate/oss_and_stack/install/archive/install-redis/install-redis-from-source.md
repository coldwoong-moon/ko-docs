<!-- 원문: https://redis.io/docs/latest/operate/oss_and_stack/install/archive/install-redis/install-redis-from-source/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 소스에서 Redis 설치하기

소스에서 Redis를 컴파일하고 설치합니다.

Linux와 macOS를 포함한 다양한 플랫폼과 운영 체제에서 소스로부터 Redis를 컴파일하고 설치할 수 있습니다. Redis에는 C 컴파일러와 `libc` 외에 다른 의존성이 없습니다.

## 소스 파일 내려받기

Redis 소스 파일은 [Download](https://redis.io/downloads) 페이지에서 받을 수 있습니다. [redis-hashes git 저장소](https://github.com/redis/redis-hashes)의 다이제스트와 비교하여 내려받은 파일의 무결성을 확인할 수 있습니다.

Redis 다운로드 사이트에서 최신 안정 버전의 Redis 소스 파일을 가져오려면 다음을 실행합니다.

```bash
wget https://download.redis.io/redis-stable.tar.gz
```

## Redis 컴파일하기

Redis를 컴파일하려면 먼저 tarball의 압축을 풀고 루트 디렉터리로 이동한 다음 `make`를 실행합니다.

```bash
tar -xzvf redis-stable.tar.gz
cd redis-stable
make
```

TLS 지원을 포함하여 빌드하려면 OpenSSL 개발 라이브러리(예: Debian/Ubuntu의 libssl-dev)를 설치한 다음 다음을 실행해야 합니다.

```bash
make BUILD_TLS=yes
```

컴파일에 성공하면 `src` 디렉터리에 다음을 포함한 여러 Redis 바이너리가 있습니다.

- **redis-server**: Redis 서버 자체
- **redis-cli**: Redis와 통신하는 명령줄 인터페이스 유틸리티

이 바이너리를 `/usr/local/bin`에 설치하려면 다음을 실행합니다.

```bash
sudo make install
```

### 포그라운드에서 Redis 시작하고 중지하기

설치한 후 다음을 실행하여 Redis를 시작할 수 있습니다.

```bash
redis-server
```

성공하면 Redis의 시작 로그가 표시되고 Redis가 포그라운드에서 실행됩니다.

Redis를 중지하려면 `Ctrl-C`를 입력합니다.

더 완전한 설치를 하려면 [이 지침](index.md#install-redis-properly)을 계속 따르세요.
