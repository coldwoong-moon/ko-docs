<!-- 원문: https://redis.io/docs/latest/develop/data-types/json/developer/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 개발자 노트

JSON 디버깅, 테스트, 문서화에 대한 노트입니다.

Redis JSON 개발에는 개발 환경 설정(Linux 기반 또는 macOS 기반), RedisJSON(JSON을 제공하는 Redis 모듈) 빌드, 테스트와 벤치마크 실행, JSON 모듈과 테스트의 디버깅이 포함됩니다.

## git 저장소 복제하기

RedisJSON 모듈과 서브모듈을 복제하려면 다음을 실행합니다.

```sh
git clone --recursive https://github.com/RedisJSON/RedisJSON.git
```

## 격리된 환경에서 작업하기

워크스테이션을 깨끗하게 유지하거나 다른 Linux 배포판용으로 개발하는 등 격리된 개발 환경을 사용할 이유는 여러 가지가 있습니다.

가상 머신을 격리된 개발 환경으로 사용할 수 있습니다. 설정에는 [Vagrant](https://www.vagrantup.com)나 Docker를 사용할 수 있습니다.

Docker로 가상 머신을 설정하는 방법은 다음과 같습니다.

```
rejson=$(docker run -d -it -v $PWD:/build debian:bullseye bash)
docker exec -it $rejson bash
```

그런 다음 컨테이너 안에서 ```cd /build```를 실행합니다.

이 모드에서는 모든 설치가 Docker 컨테이너 범위 안에 머뭅니다. 컨테이너를 종료한 뒤에는 앞의 ```docker exec``` 명령으로 다시 시작하거나, 컨테이너의 상태를 이미지로 저장해 두었다가 나중에 재개할 수 있습니다.

```
docker commit $rejson redisjson1
docker stop $rejson
rejson=$(docker run -d -it -v $PWD:/build redisjson1 bash)
docker exec -it $rejson bash
```

`debian:bullseye`를 원하는 OS로 바꿀 수 있습니다. 호스트 머신과 같은 OS를 사용하면 빌드한 RedisJSON 바이너리를 호스트에서 실행할 수 있습니다.

## 사전 요구 사항 설치하기

RedisJSON을 빌드하고 테스트하려면 사용하는 OS에 따라 여러 패키지를 설치해야 합니다. 현재 Ubuntu/Debian, CentOS, Fedora, macOS를 지원합니다.

`RedisJSON` 디렉터리로 들어가 다음을 실행합니다.

```sh
$ ./sbin/setup
```

이 명령은 네이티브 패키지 관리자와 pip를 사용하여 **시스템에 여러 패키지를 설치합니다**. 스스로 `sudo`를 호출하여 권한을 요청합니다.

이를 피하고 싶다면 다음과 같이 할 수 있습니다.

- `system-setup.py`를 검토하고 패키지를 수동으로 설치합니다.
- `system-setup.py --nop`를 사용하여 설치 명령을 실행하지 않고 표시만 합니다.
- 위에서 설명한 것과 같은 격리된 환경을 사용합니다.
- Python 설치는 격리하지 않고 사용하면 민감한 것으로 알려져 있으므로 Python 가상 환경을 사용합니다: `python -m virtualenv venv; . ./venv/bin/activate`

## Redis 설치하기

일반적으로 최신 Redis 버전을 실행하는 것이 가장 좋습니다.

OS에 Redis 6.x 패키지가 있으면 OS 패키지 관리자로 설치할 수 있습니다.

그렇지 않으면 다음을 호출할 수 있습니다.

```sh
$ ./deps/readies/bin/getredis
```

## 도움말 얻기

```make help``` provides a quick summary of the development features:

```
make setup         # install prerequisites

make build
  DEBUG=1          # build debug variant
  SAN=type         # build with LLVM sanitizer (type=address|memory|leak|thread)
  VALGRIND|VG=1    # build for testing with Valgrind
make clean         # remove binary files
  ALL=1            # remove binary directories

make all           # build all libraries and packages

make test          # run both cargo and python tests
make cargo_test    # run inbuilt rust unit tests
make pytest        # run flow tests using RLTest
  TEST=file:name     # run test matching `name` from `file`
  TEST_ARGS="..."    # RLTest arguments
  QUICK=1            # run only general tests
  GEN=1              # run general tests on a standalone Redis topology
  AOF=1              # run AOF persistency tests on a standalone Redis topology
  SLAVES=1           # run replication tests on standalone Redis topology
  CLUSTER=1          # run general tests on a Redis Open Source Cluster topology
  VALGRIND|VG=1      # run specified tests with Valgrind
  VERBOSE=1          # display more RLTest-related information

make pack          # build package (RAMP file)
make upload-artifacts   # copy snapshot packages to S3
  OSNICK=nick             # copy snapshots for specific OSNICK
make upload-release     # copy release packages to S3

common options for upload operations:
  STAGING=1             # copy to staging lab area (for validation)
  FORCE=1               # allow operation outside CI environment
  VERBOSE=1             # show more details
  NOP=1                 # do not copy, just print commands

make coverage      # perform coverage analysis
make show-cov      # show coverage analysis results (implies COV=1)
make upload-cov    # upload coverage analysis results to codecov.io (implies COV=1)

make docker        # build for specific Linux distribution
  OSNICK=nick        # Linux distribution to build for
  REDIS_VER=ver      # use Redis version `ver`
  TEST=1             # test after build
  PACK=1             # create packages
  ARTIFACTS=1        # copy artifacts from docker image
  PUBLISH=1          # publish (i.e. docker push) after build

make sanbox        # create container for CLang Sanitizer tests
```

## Building from source

Run ```make build``` to build RedisJSON.

Notes:

- Binary files are placed under `target/release/`, according to platform and build variant.

- RedisJSON uses [Cargo](https://github.com/rust-lang/cargo) as its build system. ```make build``` will invoke both Cargo and the subsequent `make` command that's required to complete the build.

Use ```make clean``` to remove built artifacts. ```make clean ALL=1``` will remove the entire bin subdirectory.

## Running tests

There are several sets of unit tests:

- Rust tests, integrated in the source code, run by ```make cargo_test```.
- Python tests (enabled by RLTest), located in ```tests/pytests```, run by ```make pytest```.

You can run all tests with ```make test```.
To run only specific tests, use the ```TEST``` parameter. For example, run ```make test TEST=regex```.

You can run the module's tests against an "embedded" disposable Redis instance or against an instance
you provide. To use the "embedded" mode, you must include the `redis-server` executable in your `PATH`.

You can override the spawning of the embedded server by specifying a Redis port via the `REDIS_PORT`
environment variable, e.g.:

```bash
$ # use an existing local Redis instance for testing the module
$ REDIS_PORT=6379 make test
```

## 디버깅

디버깅 정보를 포함하려면 RedisJSON을 컴파일하기 전에 [`DEBUG`](https://redis.io/docs/latest/commands/debug/) 환경 변수를 설정해야 합니다. 예를 들어 `export DEBUG=1`을 실행합니다.

단일 테스트 모드에서 Python 테스트에 중단점을 추가할 수 있습니다. 중단점을 설정하려면 테스트 안에서 ```BB()``` 함수를 호출합니다.
