<!-- 원문: https://redis.io/docs/latest/operate/oss_and_stack/install/build-stack/ubuntu-resolute/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Ubuntu 26.04(Resolute)에서 Redis Open Source 빌드하고 실행하기

Ubuntu 26.04(Resolute)를 실행하는 시스템에서 모든 데이터 구조를 포함한 Redis Open Source를 소스 코드로 빌드하고 실행하려면 아래 단계를 따르세요.

!!! note "참고"

    이 빌드 안내를 작성하는 데 사용한 Docker 이미지는 다음과 같습니다.

    - ubuntu:26.04

    Ubuntu 26.04는 기본 저장소에서 CMake 4.x와 clang/LLVM 21을 제공합니다. Redis 모듈 빌드에는 CMake 3.31.6 이하가 필요하고 `-fuse-ld=lld`를 명시적으로 전달하므로, 지원되는 CMake를 `pip3`로 고정하고 `lld`, `llvm`, `libcrypt-dev`를 설치해야 합니다. (`libcrypt-dev`는 `redisearch` 모듈을 `libcrypt`에 링크하는 데 필요합니다.)

## 1. 필요한 의존성 설치하기

패키지 목록을 업데이트하고 필요한 개발 도구와 라이브러리를 설치하세요. 모듈 빌드가 `-fuse-ld=lld`로 clang을 호출하고 `llvm-ar`를 사용하므로 `lld`와 `llvm`이 필요하며, `redisearch.so`를 링크하려면 `libcrypt-dev`가 필요합니다.

```bash
apt-get update
apt-get install -y sudo
sudo apt-get install -y --no-install-recommends \
    ca-certificates \
    wget \
    dpkg-dev \
    gcc \
    g++ \
    libc6-dev \
    libssl-dev \
    libcrypt-dev \
    make \
    git \
    python3 \
    python3-pip \
    python3-venv \
    python3-dev \
    unzip \
    rsync \
    clang \
    lld \
    llvm \
    automake \
    autoconf \
    libtool
```

## 2. CMake 설치하기

가상 환경 안에서 `pip3`를 사용하여 지원되는 버전의 CMake를 설치하고(Ubuntu는 [PEP 668](https://peps.python.org/pep-0668/)을 강제합니다) 시스템 전체에서 접근할 수 있도록 링크하세요.

!!! warning "경고"

    CMake 버전 3.31.6이 지원되는 최신 버전입니다. 더 새로운 버전은 사용할 수 없습니다.

```bash
python3 -m venv /opt/cmake-venv
/opt/cmake-venv/bin/pip install cmake==3.31.6
sudo ln -sf /opt/cmake-venv/bin/cmake /usr/local/bin/cmake
cmake --version
```

## 3. Redis 소스 다운로드하고 압축 풀기

Redis 소스 코드는 [Redis GitHub 사이트](https://github.com/redis/redis/releases)에서 구할 수 있습니다. 빌드할 릴리스를 선택한 다음 **Assets** 드롭다운 메뉴에서 .tar.gz 파일을 선택하세요. [redis-hashes GitHub 저장소](https://github.com/redis/redis-hashes)의 다이제스트와 대조하여 이러한 다운로드의 무결성을 확인할 수 있습니다.

tar(1) 파일을 `/usr/src`로 복사하세요.

또는 아래와 같이 `wget` 명령을 사용하여 파일을 직접 다운로드할 수 있습니다.

```bash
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

## 4. Redis 빌드하기

필요한 환경 변수를 설정하고 TLS와 모듈을 지원하는 Redis를 빌드하세요.

```bash
cd /usr/src/redis-<version>
export BUILD_TLS=yes
export BUILD_WITH_MODULES=yes
export INSTALL_RUST_TOOLCHAIN=yes
make -j "$(nproc)" all
```

## 5. (선택 사항) 설치 확인하기

빌드된 Redis 서버와 CLI의 버전을 확인하세요.

```bash
cd /usr/src/redis-<version>
./src/redis-server --version
./src/redis-cli --version
```

## 6. Redis 시작하기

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

## 7. (선택 사항) Redis를 기본 위치에 설치하기

```bash
cd /usr/src/redis-<version>
sudo make install
```
