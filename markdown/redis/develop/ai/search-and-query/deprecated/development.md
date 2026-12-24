<!-- 원문: https://redis.io/docs/latest/develop/ai/search-and-query/deprecated/development/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 개발자 노트

RediSearch 디버깅, 테스트, 문서화에 대한 노트

RediSearch 기능을 개발하려면 개발 환경(Linux 기반 또는 macOS 기반)을 설정하고, 모듈을 빌드하고, 테스트와 벤치마크를 실행하고, 모듈과 모듈의 테스트를 모두 디버깅해야 합니다.

## git 리포지토리 복제하기

다음 명령을 실행하여 RediSearch 모듈과 하위 모듈을 복제합니다.

```sh
git clone --recursive https://github.com/RediSearch/RediSearch.git
```

## 격리된 환경에서 작업하기

워크스테이션을 깨끗하게 유지하고 다른 Linux 배포판용으로 개발하는 등 격리된 환경에서 개발하는 데는 여러 이유가 있습니다.
격리된 환경을 위한 가장 일반적인 선택지는 가상 머신입니다. [Vagrant](https://www.vagrantup.com)를 사용하면 매우 쉽게 설정할 수 있습니다.
Docker는 거의 즉각적인 해결책을 제공하므로 훨씬 더 민첩합니다.

```
search=$(docker run -d -it -v $PWD:/build debian:bullseye bash)
docker exec -it $search bash
```

그런 다음 컨테이너 안에서 `cd /build`를 실행하고 평소처럼 진행합니다.

이 모드에서 모든 설치는 Docker 컨테이너 범위 안에 남습니다.
컨테이너를 종료한 후에는 위의 `docker exec`로 다시 호출하거나, 컨테이너의 상태를 이미지로 커밋하고 나중에 다시 호출할 수 있습니다.

```
docker commit $search redisearch1
docker stop $search
search=$(docker run -d -it -v $PWD:/build rediseatch1 bash)
docker exec -it $search bash
```

`debian:bullseye`를 원하는 OS로 바꿀 수 있습니다. 호스트 OS와 같은 것을 선택하면 빌드한 RediSearch 바이너리를 호스트에서 실행할 수 있으므로 가장 좋습니다.

## 필수 구성 요소 설치하기

RediSearch를 빌드하고 테스트하려면 기반 OS에 따라 여러 패키지를 설치해야 합니다. 다음 OS를 지원합니다.

- Ubuntu 18.04
- Ubuntu 20.04
- Ubuntu 22.04
- Debian linux 11
- Rocky linux 8
- Rocky linux 9
- Amazon linux 2
- Mariner 2.0
- MacOS

설정 스크립트를 사용하여 시스템에 필수 구성 요소를 설치하려면 먼저 `RediSearch` 디렉터리로 이동한 다음 다음을 실행합니다.

```
cd ./install
./install_script.sh sudo
./install_boost.sh 1.83.0
```

이렇게 하면 네이티브 패키지 관리자를 사용하여 시스템에 여러 패키지가 설치된다는 점에 유의하세요(Docker 환경에서는 `sudo`가 필요하지 않습니다).

이를 피하고 싶다면 다음과 같이 할 수 있습니다.

- `./install` 디렉터리에 있는 관련 설정 스크립트를 검토하고 패키지를 수동으로 설치합니다.
- 위에서 설명한 대로 격리된 환경을 사용합니다.

## Redis 설치하기

일반적으로 최신 Redis 버전을 실행해야 합니다.

OS에 Redis 7.x 패키지가 있으면 OS 패키지 관리자를 사용하여 설치할 수 있습니다.

그렇지 않으면 [redis GitHub 페이지](https://github.com/redis/redis)에 설명된 대로 소스에서 빌드하여 설치할 수 있습니다.

## 도움말 보기

```make help``` provides a quick summary of the development features. Following is a partial list that contains  the most common and relevant ones:

```
make fetch         # download and prepare dependant modules

make build          # compile and link
  COORD=1             # build coordinator
  DEBUG=1             # build for debugging
  NO_TESTS=1          # disable unit tests
  WHY=1               # explain CMake decisions (in /tmp/cmake-why)
  FORCE=1             # Force CMake rerun (default)
  CMAKE_ARGS=...      # extra arguments to CMake
  VG=1                # build for Valgrind
  SAN=type            # build with LLVM sanitizer (type=address|memory|leak|thread) 
  SLOW=1              # do not parallelize build (for diagnostics)
  GCC=1               # build with GCC (default unless Sanitizer)
  CLANG=1             # build with CLang
  STATIC_LIBSTDCXX=0  # link libstdc++ dynamically (default: 1)
make parsers       # build parsers code (required after chaging files under query_parser dir)
make clean         # remove build artifacts
  ALL=1              # remove entire artifacts directory

make run           # run redis with RediSearch
  COORD=1            # run three local shards with coordinator (assuming the module was built with coordinator support)
  GDB=1              # invoke using gdb

make test          # run all tests
  COORD=1            # test coordinator
  TEST=name          # run specified test
make pytest        # run python tests (tests/pytests)
  COORD=1            # test coordinator 
  TEST=name          # e.g. TEST=test:testSearch
  RLTEST_ARGS=...    # pass args to RLTest
  REJSON=1|0|get     # also load JSON module (default: 1)
  REJSON_PATH=path   # use JSON module at `path`
  EXT=1              # External (existing) environment
  GDB=1              # RLTest interactive debugging
  VG=1               # use Valgrind
  VG_LEAKS=0         # do not search leaks with Valgrind
  SAN=type           # use LLVM sanitizer (type=address|memory|leak|thread) 
make unit-tests    # run unit tests (C and C++)
  TEST=name          # e.g. TEST=FGCTest.testRemoveLastBlock
make c_tests       # run C tests (from tests/ctests)
make cpp_tests     # run C++ tests (from tests/cpptests)

make callgrind     # produce a call graph
  REDIS_ARGS="args"

make sanbox        # create container with CLang Sanitizer
```

## Building from source

Run the following from the project root dir:

```make build``` will build RediSearch.

`make build COORD=1` will build Redis Open Source RediSearch Coordinator.

`make build STATIC=1` will build as a static library.

Notes:

- Binary files are placed under `bin`, according to platform and build variant.
- RediSearch uses [CMake](https://cmake.org) as its build system. ```make build``` will invoke both CMake and the subsequent make command that's required to complete the build.

Use ```make clean``` to remove build artifacts. ```make clean ALL=1``` will remove the entire `bin` subdirectory.

### Diagnosing the build process

`make build` will build in parallel by default.

For the purposes of build diagnosis, `make build SLOW=1 VERBOSE=1` can be used to examine compilation commands.

## Running Redis with RediSearch

The following will run ```redis``` and load the RediSearch module.

```
make run
```

You can open ```redis-cli``` in another terminal to interact with it.

## Running tests

There are several sets of unit tests:

- C tests, located in ```tests/ctests```, run by ```make c-tests```.
- C++ tests (enabled by GTest), located in ```tests/cpptests```, run by ```make cpp-tests```.
- Python tests (enabled by RLTest), located in ```tests/pytests```, run by ```make pytest```.

You can run all tests by invoking ```make test```.

A single test can be run using the ```TEST``` parameter, e.g., ```make test TEST=regex```.

## Debugging

To build for debugging (enabling symbolic information and disabling optimization), run ```make DEBUG=1```.
You can then use ```make run DEBUG=1``` to invoke ```gdb```.
In addition to the usual way to set breakpoints in ```gdb```, it is possible to use the ```BB``` macro to set a breakpoint inside the RediSearch code. It will only have an effect when running under ```gdb```.

Similarly, Python tests in a single-test mode, you can set a breakpoint by using the ```BB()``` function inside a test.
