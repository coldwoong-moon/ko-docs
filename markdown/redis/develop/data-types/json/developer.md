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

```make help```를 실행하면 개발 기능을 간단히 요약해서 보여 줍니다.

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

## 소스에서 빌드하기

```make build```를 실행해 RedisJSON을 빌드합니다.

참고:

- 바이너리 파일은 플랫폼과 빌드 변형에 따라 `target/release/` 아래에 놓입니다.

- RedisJSON은 빌드 시스템으로 [Cargo](https://github.com/rust-lang/cargo)를 사용합니다. ```make build```는 Cargo와, 빌드를 마치는 데 필요한 그다음 `make` 명령을 모두 실행합니다.

빌드된 아티팩트를 제거하려면 ```make clean```을 사용합니다. ```make clean ALL=1```은 bin 하위 디렉터리 전체를 제거합니다.

## 테스트 실행하기

단위 테스트는 여러 묶음으로 되어 있습니다.

- Rust 테스트: 소스 코드에 통합되어 있으며 ```make cargo_test```로 실행합니다.
- Python 테스트(RLTest 사용): ```tests/pytests```에 있으며 ```make pytest```로 실행합니다.

모든 테스트는 ```make test```로 실행할 수 있습니다.
특정 테스트만 실행하려면 ```TEST``` 매개변수를 사용합니다. 예를 들어 ```make test TEST=regex```를 실행합니다.

모듈의 테스트는 일회용 "내장(embedded)" Redis 인스턴스나 직접 제공하는 인스턴스를 대상으로 실행할 수 있습니다.
"내장" 모드를 사용하려면 `PATH`에 `redis-server` 실행 파일이 있어야 합니다.

다음과 같이 `REDIS_PORT` 환경 변수로 Redis 포트를 지정하면 내장 서버를 띄우는 동작을 재정의할 수 있습니다.

```bash
$ # use an existing local Redis instance for testing the module
$ REDIS_PORT=6379 make test
```

## 디버깅

디버깅 정보를 포함하려면 RedisJSON을 컴파일하기 전에 [`DEBUG`](https://redis.io/docs/latest/commands/debug/) 환경 변수를 설정해야 합니다. 예를 들어 `export DEBUG=1`을 실행합니다.

단일 테스트 모드에서 Python 테스트에 중단점을 추가할 수 있습니다. 중단점을 설정하려면 테스트 안에서 ```BB()``` 함수를 호출합니다.
