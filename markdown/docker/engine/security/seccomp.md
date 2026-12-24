<!-- 원문: https://docs.docker.com/engine/security/seccomp/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker의 seccomp 보안 프로필

보안 컴퓨팅 모드(`seccomp`)는 Linux 커널 기능입니다. 이를 사용해 컨테이너 안에서 사용할 수 있는 동작을 제한할 수 있습니다. `seccomp()` 시스템 호출은 호출하는 프로세스의 seccomp 상태에 작용합니다. 이 기능을 사용해 애플리케이션의 접근을 제한할 수 있습니다.

이 기능은 Docker가 `seccomp`와 함께 빌드되었고 커널이 `CONFIG_SECCOMP`를 활성화해 구성된 경우에만 사용할 수 있습니다. 커널이 `seccomp`를 지원하는지 확인하려면 다음과 같이 합니다.

```console
$ grep CONFIG_SECCOMP= /boot/config-$(uname -r)
CONFIG_SECCOMP=y
```

## 컨테이너에 프로필 전달하기

[기본 `seccomp` 프로필](https://github.com/moby/profiles/blob/main/seccomp/default.json)은 seccomp로 컨테이너를 실행하는 데 합리적인 기본값을 제공하며 300개가 넘는 시스템 호출 가운데 약 44개를 비활성화합니다. 폭넓은 애플리케이션 호환성을 제공하면서 적당한 수준으로 보호합니다.

사실상 이 프로필은 기본적으로 시스템 호출에 대한 접근을 거부한 다음 특정 시스템 호출을 허용하는 허용 목록입니다. 프로필은 `defaultAction`을 `SCMP_ACT_ERRNO`로 정의하고 특정 시스템 호출에 대해서만 그 동작을 재정의하는 방식으로 작동합니다. `SCMP_ACT_ERRNO`의 효과는 `Permission Denied` 오류를 일으키는 것입니다. 다음으로 프로필은 완전히 허용되는 특정 시스템 호출 목록을 정의합니다. 이들의 `action`이 `SCMP_ACT_ALLOW`로 재정의되기 때문입니다. 마지막으로 일부 구체적인 규칙은 `personality` 같은 개별 시스템 호출 등을 위한 것으로, 특정 인수가 있는 시스템 호출의 변형을 허용합니다.

`seccomp`는 최소 권한으로 Docker 컨테이너를 실행하는 데 중요한 역할을 합니다. 기본 `seccomp` 프로필을 변경하는 것은 권장하지 않습니다.

컨테이너를 실행하면 `--security-opt` 옵션으로 재정의하지 않는 한 기본 프로필을 사용합니다. 예를 들어 다음은 정책을 명시적으로 지정합니다.

```console
$ docker run --rm \
             -it \
             --security-opt seccomp=/path/to/seccomp/profile.json \
             hello-world
```

Docker CLI는 `docker`를 호출하는 작업 디렉터리를 기준으로 상대 프로필 경로를 해석합니다. CLI가 프로필을 읽어 그 내용을 데몬에 보내므로, 클라이언트와 데몬이 별도의 호스트에서 실행될 때는 프로필이 클라이언트 호스트에 있어야 합니다.

### 기본 프로필이 차단하는 중요한 시스템 호출

Docker의 기본 seccomp 프로필은 허용되는 호출을 지정하는 허용 목록입니다. 아래 표는 허용 목록에 없어 사실상 차단되는 중요한(전부는 아님) 시스템 호출을 나열합니다. 표에는 각 시스템 호출을 허용하지 않고 차단하는 이유가 포함되어 있습니다.

| 시스템 호출         | 설명 |
| ------------------- | ---- |
| `acct`              | 컨테이너가 자체 자원 제한이나 프로세스 계정 기록을 비활성화하게 할 수 있는 계정 기록 시스템 호출입니다. `CAP_SYS_PACCT`로도 제한됩니다. |
| `add_key`           | 네임스페이스로 분리되지 않은 커널 키링을 컨테이너가 사용하지 못하게 합니다. |
| `bpf`               | 잠재적으로 영구적인 BPF 프로그램을 커널에 로드하는 것을 거부합니다. 이미 `CAP_SYS_ADMIN`으로 제한됩니다. |
| `clock_adjtime`     | 시간/날짜는 네임스페이스로 분리되지 않습니다. `CAP_SYS_TIME`으로도 제한됩니다. |
| `clock_settime`     | 시간/날짜는 네임스페이스로 분리되지 않습니다. `CAP_SYS_TIME`으로도 제한됩니다. |
| `clone`             | 새 네임스페이스 복제를 거부합니다. `CLONE_NEWUSER`를 제외한 CLONE\_\* 플래그는 `CAP_SYS_ADMIN`으로도 제한됩니다. |
| `create_module`     | 커널 모듈에 대한 조작과 함수를 거부합니다. 더 이상 쓰이지 않습니다. `CAP_SYS_MODULE`로도 제한됩니다. |
| `delete_module`     | 커널 모듈에 대한 조작과 함수를 거부합니다. `CAP_SYS_MODULE`로도 제한됩니다. |
| `finit_module`      | 커널 모듈에 대한 조작과 함수를 거부합니다. `CAP_SYS_MODULE`로도 제한됩니다. |
| `get_kernel_syms`   | 내보낸 커널과 모듈 심볼을 가져오는 것을 거부합니다. 더 이상 쓰이지 않습니다. |
| `get_mempolicy`     | 커널 메모리와 NUMA 설정을 수정하는 시스템 호출입니다. 이미 `CAP_SYS_NICE`로 제한됩니다. |
| `init_module`       | 커널 모듈에 대한 조작과 함수를 거부합니다. `CAP_SYS_MODULE`로도 제한됩니다. |
| `ioperm`            | 컨테이너가 커널 I/O 권한 수준을 수정하지 못하게 합니다. 이미 `CAP_SYS_RAWIO`로 제한됩니다. |
| `iopl`              | 컨테이너가 커널 I/O 권한 수준을 수정하지 못하게 합니다. 이미 `CAP_SYS_RAWIO`로 제한됩니다. |
| `io_uring_enter`    | 컨테이너를 탈출하는 데 악용될 수 있는 보안 취약점 때문에 차단됩니다. [moby/moby#46762](https://github.com/moby/moby/pull/46762)를 참고하세요. |
| `io_uring_register` | 컨테이너를 탈출하는 데 악용될 수 있는 보안 취약점 때문에 차단됩니다. [moby/moby#46762](https://github.com/moby/moby/pull/46762)를 참고하세요. |
| `io_uring_setup`    | 컨테이너를 탈출하는 데 악용될 수 있는 보안 취약점 때문에 차단됩니다. [moby/moby#46762](https://github.com/moby/moby/pull/46762)를 참고하세요. |
| `kcmp`              | 프로세스 검사 기능을 제한합니다. `CAP_SYS_PTRACE`를 제거하는 것으로 이미 차단됩니다. |
| `kexec_file_load`   | `kexec_load`의 자매 시스템 호출로 같은 일을 하지만 인수가 약간 다릅니다. `CAP_SYS_BOOT`로도 제한됩니다. |
| `kexec_load`        | 나중에 실행할 새 커널을 로드하는 것을 거부합니다. `CAP_SYS_BOOT`로도 제한됩니다. |
| `keyctl`            | 네임스페이스로 분리되지 않은 커널 키링을 컨테이너가 사용하지 못하게 합니다. |
| `lookup_dcookie`    | 호스트의 많은 정보를 유출할 수 있는 추적/프로파일링 시스템 호출입니다. `CAP_SYS_ADMIN`으로도 제한됩니다. |
| `mbind`             | 커널 메모리와 NUMA 설정을 수정하는 시스템 호출입니다. 이미 `CAP_SYS_NICE`로 제한됩니다. |
| `mount`             | 마운트를 거부합니다. 이미 `CAP_SYS_ADMIN`으로 제한됩니다. |
| `move_pages`        | 커널 메모리와 NUMA 설정을 수정하는 시스템 호출입니다. |
| `nfsservctl`        | 커널 NFS 데몬과의 상호 작용을 거부합니다. Linux 3.1부터 더 이상 쓰이지 않습니다. |
| `open_by_handle_at` | 과거 컨테이너 탈출의 원인입니다. `CAP_DAC_READ_SEARCH`로도 제한됩니다. |
| `perf_event_open`   | 호스트의 많은 정보를 유출할 수 있는 추적/프로파일링 시스템 호출입니다. |
| `personality`       | 컨테이너가 BSD 에뮬레이션을 활성화하지 못하게 합니다. 본질적으로 위험하지는 않지만 테스트가 부족해 커널 취약점이 많을 가능성이 있습니다. |
| `pivot_root`        | `pivot_root`를 거부합니다. 권한이 필요한 작업이어야 합니다. |
| `process_vm_readv`  | 프로세스 검사 기능을 제한합니다. `CAP_SYS_PTRACE`를 제거하는 것으로 이미 차단됩니다. |
| `process_vm_writev` | 프로세스 검사 기능을 제한합니다. `CAP_SYS_PTRACE`를 제거하는 것으로 이미 차단됩니다. |
| `ptrace`            | 추적/프로파일링 시스템 호출입니다. seccomp 우회를 막기 위해 4.8 이전 Linux 커널 버전에서 차단됩니다. 임의의 프로세스를 추적/프로파일링하는 것은 호스트의 많은 정보를 유출할 수 있으므로 `CAP_SYS_PTRACE`를 제거하는 것으로 이미 차단됩니다. |
| `query_module`      | 커널 모듈에 대한 조작과 함수를 거부합니다. 더 이상 쓰이지 않습니다. |
| `quotactl`          | 컨테이너가 자체 자원 제한이나 프로세스 계정 기록을 비활성화하게 할 수 있는 할당량 시스템 호출입니다. `CAP_SYS_ADMIN`으로도 제한됩니다. |
| `reboot`            | 컨테이너가 호스트를 재부팅하지 못하게 합니다. `CAP_SYS_BOOT`로도 제한됩니다. |
| `request_key`       | 네임스페이스로 분리되지 않은 커널 키링을 컨테이너가 사용하지 못하게 합니다. |
| `set_mempolicy`     | 커널 메모리와 NUMA 설정을 수정하는 시스템 호출입니다. 이미 `CAP_SYS_NICE`로 제한됩니다. |
| `setns`             | 스레드를 네임스페이스와 연결하는 것을 거부합니다. `CAP_SYS_ADMIN`으로도 제한됩니다. |
| `settimeofday`      | 시간/날짜는 네임스페이스로 분리되지 않습니다. `CAP_SYS_TIME`으로도 제한됩니다. |
| `stime`             | 시간/날짜는 네임스페이스로 분리되지 않습니다. `CAP_SYS_TIME`으로도 제한됩니다. |
| `socket`            | 커널 암호화 API를 통한 컨테이너 내 권한 상승([CVE-2026-31431](https://nvd.nist.gov/vuln/detail/CVE-2026-31431))을 막기 위해 `AF_ALG`에 대해 차단됩니다. `AF_VSOCK`에 대해서도 차단됩니다. seccomp 인수 필터링은 `socketcall(2)`를 다루지 않습니다. 기본 AppArmor 프로필과 SELinux 정책 모듈은 `socket(2)`와 `socketcall(2)`를 통한 두 주소 패밀리를 모두 거부합니다. [moby/moby#52494](https://github.com/moby/moby/pull/52494)와 [moby/moby#53551](https://github.com/moby/moby/pull/53551)을 참고하세요. |
| `swapon`            | 파일/장치에 대한 스와핑 시작/중지를 거부합니다. `CAP_SYS_ADMIN`으로도 제한됩니다. |
| `swapoff`           | 파일/장치에 대한 스와핑 시작/중지를 거부합니다. `CAP_SYS_ADMIN`으로도 제한됩니다. |
| `sysfs`             | 더 이상 쓰이지 않는 시스템 호출입니다. |
| `_sysctl`           | 더 이상 쓰이지 않으며 /proc/sys로 대체되었습니다. |
| `umount`            | 권한이 필요한 작업이어야 합니다. `CAP_SYS_ADMIN`으로도 제한됩니다. |
| `umount2`           | 권한이 필요한 작업이어야 합니다. `CAP_SYS_ADMIN`으로도 제한됩니다. |
| `unshare`           | 프로세스의 새 네임스페이스 복제를 거부합니다. `unshare --user`를 제외하고 `CAP_SYS_ADMIN`으로도 제한됩니다. |
| `uselib`            | 공유 라이브러리와 관련된 오래된 시스템 호출이며 오랫동안 사용되지 않았습니다. |
| `userfaultfd`       | 사용자 영역 페이지 폴트 처리이며 주로 프로세스 마이그레이션에 필요합니다. |
| `ustat`             | 더 이상 쓰이지 않는 시스템 호출입니다. |
| `vm86`              | 커널 내 x86 리얼 모드 가상 머신입니다. `CAP_SYS_ADMIN`으로도 제한됩니다. |
| `vm86old`           | 커널 내 x86 리얼 모드 가상 머신입니다. `CAP_SYS_ADMIN`으로도 제한됩니다. |

!!! important "Important"

    `AF_VSOCK`을 차단하는 SELinux 규칙에는 SELinux 사용자 영역 3.6 이상, `container-selinux` 정책, Docker 데몬에 대해 활성화된 SELinux가 필요합니다. RHEL 8은 더 오래된 SELinux 사용자 영역을 제공하므로 표준 패키지로는 이 규칙을 적용할 수 없습니다. 영향을 받는 호스트에서는 AppArmor나 `socketcall`을 거부하는 사용자 지정 seccomp 프로필을 사용하세요. `socketcall`을 거부하면 이를 사용하는 32비트 프로그램의 네트워킹이 망가질 수 있습니다.

## 기본 seccomp 프로필 없이 실행하기

기본 seccomp 프로필 없이 컨테이너를 실행하려면 `unconfined`를 전달할 수 있습니다.

```console
$ docker run --rm -it --security-opt seccomp=unconfined debian:latest \
    unshare --map-root-user --user sh -c whoami
```
