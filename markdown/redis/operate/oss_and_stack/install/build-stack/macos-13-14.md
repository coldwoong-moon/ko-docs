<!-- 원문: https://redis.io/docs/latest/operate/oss_and_stack/install/build-stack/macos-13-14/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# macOS 14(Sonoma), 15(Sequoia), 26(Tahoe)에서 Redis Open Source 빌드하고 실행하기

macOS 14(Sonoma), macOS 15(Sequoia) 또는 macOS 26(Tahoe)을 실행하는 시스템에서 모든 데이터 구조를 포함한 Redis Open Source를 소스 코드로 빌드하고 실행하려면 아래 단계를 따르세요. 이 지침은 Intel Mac과 Apple Silicon(ARM) Mac 모두에 적용됩니다.

!!! note "참고"

    macOS에는 세 가지 RediSearch 관련 빌드 제약이 적용되며, 아래 단계에서 이를 처리합니다.

    - RediSearch가 기본적으로 활성화하는 언어 간 LTO에는 Linux가 필요합니다. macOS에서는 빌드 스크립트가 `Error: LTO is only supported on Linux`와 함께 중단됩니다. 5단계에서는 `LTO=0`을 설정하여 이를 비활성화합니다.
    - RediSearch의 Rust 워크스페이스는 2024 에디션과 Rust 1.94에서 안정화된 기능을 사용하므로, 3단계의 Rust 도구 체인은 `1.94.0`으로 고정됩니다. 이전 버전의 Rust는 `feature edition2024 is required`와 함께 실패합니다.
    - RediSearch의 CMake 빌드는 `libtool -static`(BSD libtool 구문)을 호출합니다. 6단계의 `PATH`는 `$HOMEBREW_PREFIX/opt/libtool/libexec/gnubin`을 앞에 추가하므로, 해당 단계에서는 macOS의 `/usr/bin/libtool` 대신 Homebrew의 GNU `libtool`이 사용됩니다.

## 1. homebrew 설치하기

Homebrew가 아직 설치되어 있지 않다면 [Homebrew 홈페이지](https://brew.sh)의 설치 지침을 따르세요.

## 2. 필요한 패키지 설치하기

```bash
export HOMEBREW_NO_AUTO_UPDATE=1
brew update
brew install coreutils
brew install make
brew install openssl
brew install llvm@18
brew install cmake
brew install gnu-sed
brew install automake
brew install libtool
brew install wget
```

## 3. Rust 설치하기

JSON 패키지를 빌드하려면 Rust가 필요합니다.

```bash
RUST_INSTALLER=rust-1.94.0-$(if [ "$(uname -m)" = "arm64" ]; then echo "aarch64"; else echo "x86_64"; fi)-apple-darwin
wget --quiet -O ${RUST_INSTALLER}.tar.xz https://static.rust-lang.org/dist/${RUST_INSTALLER}.tar.xz
tar -xf ${RUST_INSTALLER}.tar.xz
(cd ${RUST_INSTALLER} && sudo ./install.sh)
```

## 4. Redis 소스 다운로드하고 압축 풀기

Redis 소스 코드는 [Redis GitHub 사이트](https://github.com/redis/redis/releases)에서 구할 수 있습니다. 빌드할 릴리스를 선택한 다음 **Assets** 드롭다운 메뉴에서 .tar.gz 파일을 선택하세요. [redis-hashes GitHub 저장소](https://github.com/redis/redis-hashes)의 다이제스트와 대조하여 이러한 다운로드의 무결성을 확인할 수 있습니다.

소스를 위한 디렉터리(예: `~/src`)를 만드세요.

```bash
mkdir ~/src
```

tar(1) 파일을 `~/src`로 복사하세요.

또는 아래와 같이 `wget` 명령을 사용하여 파일을 직접 다운로드할 수 있습니다.

```bash
cd ~/src
wget -O redis-<version>.tar.gz https://github.com/redis/redis/archive/refs/tags/<version>.tar.gz
```

`<version>`을 세 자리 Redis 릴리스 번호(예: `8.0.0`)로 바꾸세요.

소스의 압축을 푸세요.

```bash
cd ~/src
tar xvf redis-<version>.tar.gz
rm redis-<version>.tar.gz
```

## 5. Redis 빌드하기

```bash
cd ~/src/redis-<version>
export HOMEBREW_PREFIX="$(brew --prefix)"
export BUILD_WITH_MODULES=yes
export BUILD_TLS=yes
export LTO=0
PATH="$HOMEBREW_PREFIX/opt/libtool/libexec/gnubin:$HOMEBREW_PREFIX/opt/llvm@18/bin:$HOMEBREW_PREFIX/opt/make/libexec/gnubin:$HOMEBREW_PREFIX/opt/gnu-sed/libexec/gnubin:$HOMEBREW_PREFIX/opt/coreutils/libexec/gnubin:$PATH"
export LDFLAGS="-L$HOMEBREW_PREFIX/opt/llvm@18/lib"
export CPPFLAGS="-I$HOMEBREW_PREFIX/opt/llvm@18/include"
mkdir -p build_dir/etc
make -C redis-8.0 -j "$(nproc)" all OS=macos
make -C redis-8.0 install PREFIX=$(pwd)/build_dir OS=macos
```

## 6. (선택 사항) 설치 확인하기

설치된 Redis 서버와 CLI의 버전을 확인하세요.

```bash
cd ~/src/redis-<version>
build_dir/bin/redis-server --version
build_dir/bin/redis-cli --version
```

## 7. Redis 시작하기

Redis를 시작하려면 다음 명령을 사용하세요.

```bash
cd ~/src/redis-<version>
export LC_ALL=en_US.UTF-8
export LANG=en_US.UTF-8
build_dir/bin/redis-server redis.conf
```

!!! note "참고"

    Redis 8.10 이전에는 `redis.conf` 대신 `redis-full.conf`를 지정하세요.

사용 가능한 모듈이 설치되었는지 확인하려면 [`INFO`](https://redis.io/docs/latest/commands/info/) 명령을 실행하고 다음과 비슷한 줄을 찾으세요.

```bash
build_dir/bin/redis-cli INFO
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
