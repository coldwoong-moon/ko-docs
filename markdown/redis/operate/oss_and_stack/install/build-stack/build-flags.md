<!-- 원문: https://redis.io/docs/latest/operate/oss_and_stack/install/build-stack/build-flags/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 빌드 플래그와 일반 참고 사항

이 절의 페이지들은 소스에서 Redis Open Source를 빌드하고 실행하기 위한 플랫폼별 지침을 제공합니다. 이 페이지에서는 모든 플랫폼에 적용되는 빌드 플래그와 일반 참고 사항을 설명합니다. 사용 중인 운영 체제의 사전 요구 사항과 단계별 지침은 뒤에 나오는 플랫폼 페이지를 참고하세요.

## 지원되는 플랫폼

Redis는 Linux, OSX, OpenBSD, NetBSD, FreeBSD에서 컴파일하고 사용할 수 있습니다. 빅 엔디언과 리틀 엔디언 아키텍처, 그리고 32비트와 64비트 시스템을 모두 지원합니다.

Solaris에서 파생된 시스템(예: SmartOS)에서도 컴파일될 수 있지만 이 플랫폼에 대한 지원은 *최선 노력(best effort)* 수준이며, Redis가 Linux, OSX, \*BSD에서만큼 잘 동작한다고 보장하지 않습니다.

## 빌드 플래그

### 모든 데이터 구조를 포함하여 빌드하기

모든 데이터 구조(JSON, 시계열, 블룸 필터, 쿠쿠 필터, count-min sketch, top-k, t-digest 포함)와 Redis Query Engine을 포함하여 Redis를 빌드하려면 먼저 모든 사전 요구 사항이 설치되어 있는지 확인하세요(사용 중인 운영 체제의 빌드 지침 참고). 그런 다음 `make` 명령에 다음 플래그를 사용하세요.

```sh
make BUILD_WITH_MODULES=yes
```

!!! note "참고"

    `BUILD_WITH_MODULES=yes`는 32비트 시스템에서 지원되지 않습니다.

### 핵심 데이터 구조만으로 빌드하기

핵심 데이터 구조만으로 Redis를 빌드하려면 다음을 사용하세요.

```sh
make
```

### TLS를 지원하도록 빌드하기

TLS를 지원하도록 빌드하려면 OpenSSL 개발 라이브러리(예: Debian/Ubuntu의 `libssl-dev`)와 `make` 명령에 다음 플래그가 필요합니다.

```sh
make BUILD_TLS=yes
```

### systemd를 지원하도록 빌드하기

systemd를 지원하도록 빌드하려면 systemd 개발 라이브러리(예: Debian/Ubuntu의 `libsystemd-dev` 또는 CentOS의 `systemd-devel`)와 다음 플래그가 필요합니다.

```sh
make USE_SYSTEMD=yes
```

### Redis 프로그램 이름에 접미사 붙이기

Redis 프로그램 이름에 접미사를 붙이려면 다음 플래그를 추가하세요.

```sh
make PROG_SUFFIX="-alt"
```

### 32비트 바이너리 빌드하기

다음을 사용하여 32비트 Redis 바이너리를 빌드할 수 있습니다.

```sh
make 32bit
```

### 테스트 실행하기

Redis를 빌드한 후에는 다음을 사용하여 테스트하는 것이 좋습니다.

```sh
make test
```

TLS를 빌드했다면 TLS를 활성화하여 테스트를 실행할 수 있습니다(`tcl-tls`가 설치되어 있어야 합니다).

```sh
./utils/gen-test-certs.sh
./runtest --tls
```

## 의존성 또는 캐시된 빌드 옵션으로 인한 빌드 문제 해결하기

Redis에는 `deps` 디렉터리에 포함된 몇 가지 의존성이 있습니다. 의존성의 소스 코드에서 무언가가 변경되더라도 `make`는 의존성을 자동으로 다시 빌드하지 않습니다.

`git pull`로 소스 코드를 업데이트하거나 의존성 트리 안의 코드가 다른 방식으로 수정된 경우, 모든 것을 확실히 정리하고 처음부터 다시 빌드하려면 반드시 다음 명령을 사용하세요.

```sh
make distclean
```

이 명령은 jemalloc, lua, hiredis, linenoise 및 기타 의존성을 정리합니다.

또한 32비트 대상, C 컴파일러 최적화 비활성화(디버깅 목적) 및 기타 유사한 빌드 시 옵션을 강제로 지정하면, `make distclean` 명령을 실행할 때까지 해당 옵션이 무기한 캐시됩니다.

## 32비트 바이너리 빌드 문제 해결하기

32비트 대상으로 Redis를 빌드한 후 64비트 대상으로 다시 빌드해야 하거나 그 반대인 경우, Redis 배포판의 루트 디렉터리에서 `make distclean`을 수행해야 합니다.

Redis의 32비트 바이너리를 빌드하려고 할 때 빌드 오류가 발생하면 다음 단계를 시도하세요.

- `libc6-dev-i386` 패키지를 설치합니다(`g++-multilib`도 시도해 보세요).
- `make 32bit` 대신 다음 명령줄을 사용해 봅니다.

    ```sh
    make CFLAGS="-m32 -march=native" LDFLAGS="-m32"
    ```

## 할당자

Redis를 빌드할 때 기본값이 아닌 메모리 할당자를 선택하려면 `MALLOC` 환경 변수를 설정하면 됩니다. Redis는 기본적으로 libc malloc에 대해 컴파일되고 링크되지만, Linux 시스템에서는 jemalloc이 기본값입니다. jemalloc이 libc malloc보다 단편화 문제가 적은 것으로 입증되었기 때문에 이 기본값이 선택되었습니다.

libc malloc에 대해 강제로 컴파일하려면 다음을 사용하세요.

```sh
make MALLOC=libc
```

Mac OS X 시스템에서 jemalloc에 대해 컴파일하려면 다음을 사용하세요.

```sh
make MALLOC=jemalloc
```

## 단조 시계

기본적으로 Redis는 POSIX `clock_gettime` 함수를 단조 시계(monotonic clock) 소스로 사용하여 빌드됩니다. 대부분의 최신 시스템에서는 내부 프로세서 시계를 사용하여 성능을 향상시킬 수 있습니다. 주의 사항은 여기에서 확인할 수 있습니다. [http://oliveryang.net/2015/09/pitfalls-of-TSC-usage/](http://oliveryang.net/2015/09/pitfalls-of-TSC-usage/)

ARM aarch64 시스템에서는 ARM Generic Timer가 모든 ARMv8-A 프로세서에서 사용 가능하고 단조적임이 아키텍처 수준에서 보장되므로 하드웨어 시계가 기본적으로 활성화됩니다(*Arm Architecture Reference Manual for Armv8-A*의 *"The Generic Timer in AArch64 state"* 절 참고).

다른 아키텍처에서 프로세서의 내부 명령어 시계를 지원하도록 빌드하려면 다음을 사용하세요.

```sh
make CFLAGS="-DUSE_PROCESSOR_CLOCK"
```

## 상세 빌드

Redis는 기본적으로 사용자 친화적인 색상 출력으로 빌드됩니다. 더 상세한 출력을 보려면 다음을 사용하세요.

```sh
make V=1
```

## TLS로 Redis 실행하기

Redis에서 TLS를 사용하는 방법에 대한 자세한 내용은 Redis 소스 배포판의 [TLS.md](https://github.com/redis/redis/blob/unstable/TLS.md) 파일을 참고하세요.

## Redis Search와 선택적 독점 Intel SVS-VAMANA 최적화를 사용하여 Redis 실행하기

!!! note "참고"

    **라이선스 고지**

    AGPLv3 또는 SSPLv1에 따라 Redis Open Source를 사용하는 경우 Intel 최적화(LeanVec 및 LVQ 바이너리)와 함께 사용할 수 없습니다. Intel SVS 라이선스가 이러한 라이선스와 호환되지 않기 때문입니다.

    LeanVec 및 LVQ 기법은 비공개 소스이며 RSALv2 라이선스에 따라 배포되는 Redis Open Source에서만 사용할 수 있습니다. 자세한 내용은 Intel이 [여기](https://github.com/intel/ScalableVectorSearch)에 제공하는 정보를 참고하세요.

기본적으로 Redis Search가 포함된 Redis는 전역 8비트 양자화를 사용하는 SVS-VAMANA 인덱스를 지원합니다. Intel SVS-VAMANA 최적화인 LeanVec과 LVQ를 포함하여 Redis를 컴파일하려면 다음을 사용하세요.

```sh
make BUILD_INTEL_SVS_OPT=yes
```

또는 사용 중인 플랫폼의 빌드 단계를 실행하기 전에 변수를 내보낼 수 있습니다.

```sh
export BUILD_INTEL_SVS_OPT=yes
make
```
