<!-- 원문: https://redis.io/docs/latest/operate/oss_and_stack/install/build-stack/alpine/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Alpine 3.23 이상에서 Redis Open Source 빌드하고 실행하기

Alpine 3.23 이상을 실행하는 시스템에서 모든 데이터 구조를 포함한 Redis Open Source를 소스 코드로 빌드하고 실행하려면 아래 단계를 따르세요.

!!! note "참고"

    이 빌드 안내를 작성하는 데 사용한 Docker 이미지는 다음과 같습니다.

    - alpine:3.23

    아래 단계는 테스트한 컨테이너 이미지에서와 같이 `root`로 실행한다고 가정합니다.

## 1. 필요한 의존성 설치하기

패키지 목록을 업데이트하고 필요한 개발 도구와 라이브러리를 설치하세요.

```bash
apk update
apk add --no-cache \
    build-base coreutils linux-headers bsd-compat-headers \
    openssl openssl-dev cmake bash git wget curl xz unzip tar rsync which \
    libtool automake autoconf libffi-dev libgcc ncurses-dev xsimd \
    cargo clang21 clang21-static clang21-libclang llvm21-dev lld21 \
    python3 py3-pip python3-dev
```

`RedisJSON` 모듈 빌드에 필요한 Python 패키지를 설치하세요.

```bash
export PIP_BREAK_SYSTEM_PACKAGES=1
pip install --upgrade setuptools pip
pip install addict toml jinja2 ramp-packer
```

## 2. Redis 소스 다운로드하고 압축 풀기

Redis 소스 코드는 [Redis GitHub 사이트](https://github.com/redis/redis/releases)에서 구할 수 있습니다. 빌드할 릴리스를 선택한 다음 **Assets** 드롭다운 메뉴에서 .tar.gz 파일을 선택하세요. [redis-hashes GitHub 저장소](https://github.com/redis/redis-hashes)의 다이제스트와 대조하여 이러한 다운로드의 무결성을 확인할 수 있습니다.

tar(1) 파일을 `/usr/src`로 복사하세요.

또는 아래와 같이 `wget` 명령을 사용하여 파일을 직접 다운로드할 수 있습니다.

```bash
mkdir -p /usr/src
cd /usr/src
wget -O redis-<version>.tar.gz https://github.com/redis/redis/archive/refs/tags/<version>.tar.gz
```

`<version>`을 세 자리 Redis 릴리스 번호(예: `8.0.0`)로 바꾸세요.

소스의 압축을 푸세요.

```bash
cd /usr/src
tar xvf redis-<version>.tar.gz
rm redis-<version>.tar.gz
```

## 3. Redis 빌드하기

필요한 환경 변수를 설정하고, `RedisJSON` Rust 플래그 패치를 적용한 다음, TLS와 모듈을 지원하는 Redis를 빌드하세요.

```bash
cd /usr/src/redis-<version>

export BUILD_TLS=yes
export BUILD_WITH_MODULES=yes
export INSTALL_RUST_TOOLCHAIN=yes
export LTO=1
export RUST_DYN_CRT=1
export PATH="/usr/lib/llvm21/bin:$PATH"

# RedisJSON's bindgen must dlopen libclang.so; drop crt-static from its Rust flags.
make -C modules/redisjson get_source
sed -i 's/^RUST_FLAGS=$/RUST_FLAGS += -C target-feature=-crt-static/' modules/redisjson/src/Makefile

make -j "$(nproc)" all
```

## 4. (선택 사항) 빌드 확인하기

빌드된 Redis 서버와 CLI의 버전을 확인하세요.

```bash
cd /usr/src/redis-<version>
./src/redis-server --version
./src/redis-cli --version
```

## 5. Redis 시작하기

Redis를 시작하려면 다음 명령을 사용하세요.

```bash
cd /usr/src/redis-<version>
./src/redis-server redis.conf
```

!!! note "참고"

    Redis 8.10 이전에는 `redis.conf` 대신 `redis-full.conf`를 지정하세요.

사용 가능한 모듈이 설치되었는지 확인하려면 [`INFO`](https://redis.io/docs/latest/commands/info/) 명령을 실행하고 다음과 비슷한 줄을 찾으세요.

```bash
cd /usr/src/redis-<version>
./src/redis-cli INFO
...
# Modules
module:name=ReJSON,ver=20803,api=1,filters=0,usedby=[search],using=[],options=[handle-io-errors]
module:name=search,ver=21005,api=1,filters=0,usedby=[],using=[ReJSON],options=[handle-io-errors]
module:name=bf,ver=20802,api=1,filters=0,usedby=[],using=[],options=[]
module:name=timeseries,ver=11202,api=1,filters=0,usedby=[],using=[],options=[handle-io-errors]
module:name=RedisCompat,ver=1,api=1,filters=0,usedby=[],using=[],options=[]
module:name=vectorset,ver=1,api=1,filters=0,usedby=[],using=[],options=[]
...
```

## 6. (선택 사항) Redis를 기본 위치에 설치하기

```bash
cd /usr/src/redis-<version>
make install
```
