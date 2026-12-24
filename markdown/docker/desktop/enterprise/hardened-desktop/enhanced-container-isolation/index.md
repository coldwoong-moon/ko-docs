<!-- 원문: https://docs.docker.com/desktop/enterprise/hardened-desktop/enhanced-container-isolation/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Enhanced Container Isolation

**구독:** Business<br>
**대상:** 관리자

Enhanced Container Isolation(ECI)은 악성 컨테이너가 Docker Desktop이나 호스트 시스템을 침해하는 것을 방지합니다. 개발자의 생산성과 워크플로 호환성을 온전히 유지하면서 고급 보안 기술을 자동으로 적용합니다.

- ECI는 컨테이너 격리를 강화하고, [Registry Access Management 정책](../registry-access-management.md)과 [Settings Management](../settings-management/index.md) 제어처럼 관리자가 만든 보안 구성을 고정합니다.
- ECI는 축소된 Linux 기능(capability), seccomp, AppArmor 등 다른 Docker 보안 기능과 함께 작동합니다.

WSL2 백엔드를 사용하는 경우 Enhanced Container Isolation에는 WSL 2.6 이상 버전이 필요합니다(Docker Desktop 자체는 WSL 2.1.5 이상에서 작동함). ECI가 6.3.0 이상의 Linux 커널 버전에 의존하고, WSL 2.6 이상에 커널 6.6 버전이 포함되어 있기 때문입니다. WSL 2.1.5~2.5 사용자는 Docker Desktop을 사용할 수 있지만 ECI를 활성화할 수는 없습니다.

## Enhanced Container Isolation을 사용해야 하는 경우

ECI는 다음과 같은 대상을 위해 설계되었습니다.

- 컨테이너 기반 공격을 방지하고 개발자 환경의 보안 취약점을 줄이려는 조직
- 개발자 워크플로에 영향을 주지 않으면서 더 강력한 컨테이너 격리가 필요한 보안 팀
- 신뢰할 수 없거나 서드파티에서 제공한 컨테이너 이미지를 실행할 때 추가 보호가 필요한 기업

## Enhanced Container Isolation의 작동 방식

Docker는 표준 OCI runc 런타임의 보안 강화 포크인 [Sysbox 컨테이너 런타임](https://github.com/nestybox/sysbox)을 사용하여 ECI를 구현합니다. ECI가 켜져 있으면 `docker run`이나 `docker create`로 생성한 컨테이너는 개발자 워크플로를 변경할 필요 없이 자동으로 runc 대신 Sysbox를 사용합니다. Docker의 기본 런타임은 여전히 runc이지만, 모든 사용자 컨테이너는 암묵적으로 Sysbox로 실행됩니다.

ECI가 켜져 있으면 Docker CLI의 `--runtime` 플래그는 무시됩니다. `--privileged` 플래그를 사용하는 컨테이너도 ECI에서 안전하게 실행되므로, Docker Desktop 가상 머신이나 다른 컨테이너를 침해할 수 없습니다.

## 주요 보안 기능

### Linux 사용자 네임스페이스 격리

Enhanced Container Isolation을 사용하면 모든 컨테이너가 더 강력한 격리를 위해 Linux 사용자 네임스페이스를 활용합니다. 컨테이너 루트 사용자는 Docker Desktop VM에서 권한이 없는 사용자에 매핑됩니다.

```console
$ docker run -it --rm --name=first alpine
/ # cat /proc/self/uid_map
         0     100000      65536
```

이 출력은 컨테이너 루트(0)가 VM에서 권한이 없는 사용자 100000에 매핑되며, 64K 범위의 사용자 ID를 가진다는 것을 보여 줍니다. 각 컨테이너는 전용 매핑을 받습니다.

```console
$ docker run -it --rm --name=second alpine
/ # cat /proc/self/uid_map
         0     165536      65536
```

Enhanced Container Isolation이 없으면 컨테이너는 실제 루트로 실행됩니다.

```console
$ docker run -it --rm alpine
/ # cat /proc/self/uid_map
         0       0     4294967295
```

ECI는 Linux 사용자 네임스페이스를 사용하여 컨테이너 프로세스가 Linux VM에서 유효한 사용자 ID로 실행되지 않도록 보장하고, 프로세스의 기능을 컨테이너 내부의 리소스로만 제한합니다.

### 안전한 특권 컨테이너

특권 컨테이너(`docker run --privileged`)는 Linux 커널에 대한 무제한 접근을 제공하므로 일반적으로 심각한 보안 위험을 초래합니다. ECI가 없으면 특권 컨테이너는 다음을 수행할 수 있습니다.

- 모든 기능을 가진 실제 루트로 실행
- seccomp 및 AppArmor 제한 우회
- 모든 하드웨어 디바이스에 접근
- 전역 커널 설정 수정

특권 컨테이너는 Docker Desktop VM의 제어권을 얻어 Registry Access Management나 네트워크 프록시와 같은 보안 설정을 변경할 수 있으므로, 개발자 환경을 보호하려는 조직에 어려움을 줍니다.

Enhanced Container Isolation은 특권 컨테이너가 자신의 컨테이너 경계 안에 있는 리소스에만 접근하도록 보장하여 특권 컨테이너의 성격을 바꿉니다. 예를 들어 특권 컨테이너는 Docker Desktop의 네트워크 구성에 접근할 수 없습니다.

```console
$ docker run --privileged djs55/bpftool map show
Error: can't get next map: Operation not permitted
```

ECI가 없으면 특권 컨테이너가 이러한 설정에 쉽게 접근하고 수정할 수 있습니다.

```console
$ docker run --privileged djs55/bpftool map show
17: ringbuf  name blocked_packets  flags 0x0
        key 0B  value 0B  max_entries 16777216  memlock 0B
18: hash  name allowed_map  flags 0x0
        key 4B  value 4B  max_entries 10000  memlock 81920B
```

Docker-in-Docker, Kubernetes-in-Docker와 같은 고급 컨테이너 워크로드는 ECI에서도 여전히 작동하지만 훨씬 더 안전하게 실행됩니다.

!!! note "Note"

    ECI는 사용자가 특권 컨테이너를 실행하는 것을 막지 않지만, 접근 범위를 제한하여 안전하게 만듭니다. 전역 커널 설정을 수정하는(커널 모듈 로드, Berkeley Packet Filter 설정 변경 등) 특권 워크로드에는 "permission denied" 오류가 발생합니다.

### 네임스페이스 격리 강제

Enhanced Container Isolation은 컨테이너가 Docker Desktop VM과 Linux 네임스페이스를 공유하지 못하게 하여 격리 경계를 유지합니다.

**PID 네임스페이스 공유 차단:**

```console
$ docker run -it --rm --pid=host alpine
docker: Error response from daemon: failed to create shim task: OCI runtime create failed: error in the container spec: invalid or unsupported container spec: sysbox containers can't share namespaces [pid] with the host (because they use the linux user-namespace for isolation): unknown.
```

**네트워크 네임스페이스 공유 차단:**

```console
$ docker run -it --rm --network=host alpine
docker: Error response from daemon: failed to create shim task: OCI runtime create failed: error in the container spec: invalid or unsupported container spec: sysbox containers can't share a network namespace with the host (because they use the linux user-namespace for isolation): unknown.
```

**사용자 네임스페이스 재정의 무시:**

```console
$ docker run -it --rm --userns=host alpine
/ # cat /proc/self/uid_map
         0     100000      65536
```

`--network-host`를 사용하는 Docker 빌드 작업과 Docker Buildx 권한(entitlement)(`network.host`, `security.insecure`)도 차단됩니다.

### 보호되는 바인드 마운트

Enhanced Container Isolation은 표준 파일 공유를 계속 지원하면서 민감한 VM 디렉터리에 대한 접근을 방지합니다.

호스트 디렉터리 마운트는 계속 작동합니다.

```console
$ docker run -it --rm -v $HOME:/mnt alpine
/ # ls /mnt
# Successfully lists home directory contents
```

VM 구성 마운트는 차단됩니다.

```console
$ docker run -it --rm -v /etc/docker/daemon.json:/mnt/daemon.json alpine
docker: Error response from daemon: failed to create shim task: OCI runtime create failed: error in the container spec: can't mount /etc/docker/daemon.json because it's configured as a restricted host mount: unknown
```

이렇게 하면 컨테이너가 Docker Engine 구성, Registry Access Management 설정, 프록시 구성 및 기타 보안 관련 VM 파일을 읽거나 수정하지 못합니다.

!!! note "Note"

    기본적으로 ECI는 Docker Engine 소켓(/var/run/docker.sock)의 바인드 마운트를 차단합니다. 이를 허용하면 컨테이너가 Docker Engine을 제어할 수 있게 되기 때문입니다. 관리자는 신뢰할 수 있는 컨테이너 이미지에 대해 예외를 만들 수 있습니다.

### 고급 시스템 호출 보호

Enhanced Container Isolation은 민감한 시스템 호출을 가로채어 컨테이너가 정당한 기능을 악의적으로 사용하지 못하게 합니다.

```console
$ docker run -it --rm --cap-add SYS_ADMIN -v $HOME:/mnt:ro alpine
/ # mount -o remount,rw /mnt /mnt
mount: permission denied (are you root?)
```

`CAP_SYS_ADMIN` 기능이 있어도 컨테이너는 읽기 전용 바인드 마운트를 읽기-쓰기로 변경할 수 없으므로 컨테이너 경계를 침해할 수 없습니다.

컨테이너는 여전히 자신의 파일 시스템 안에 내부 마운트를 만들 수 있습니다.

```console
/ # mkdir /root/tmpfs
/ # mount -t tmpfs tmpfs /root/tmpfs
/ # mount -o remount,ro /root/tmpfs /root/tmpfs
/ # findmnt | grep tmpfs
├─/root/tmpfs    tmpfs      tmpfs    ro,relatime,uid=100000,gid=100000
```

ECI는 (드물게 사용되는) 제어 경로 시스템 호출만 가로채고 데이터 경로 시스템 호출에는 영향을 주지 않아 시스템 호출 필터링을 효율적으로 수행하고 컨테이너 성능을 유지합니다.

### 자동 파일 시스템 사용자 ID 매핑

Enhanced Container Isolation은 자동 파일 시스템 매핑을 통해 사용자 ID 범위가 서로 다른 컨테이너 간의 파일 공유 문제를 해결합니다.

각 컨테이너는 전용 사용자 ID 매핑을 받지만, Sysbox는 Linux 커널의 ID 매핑 마운트(2021년에 추가됨) 또는 대안인 shiftsfs 모듈을 통해 파일 시스템 사용자 ID를 다시 매핑합니다. 이렇게 하면 컨테이너의 실제 사용자 ID에서 이루어지는 파일 시스템 접근이 표준 범위로 매핑되어 다음이 가능해집니다.

- 사용자 ID 범위가 서로 다른 컨테이너 간의 볼륨 공유
- 컨테이너 사용자 ID 매핑과 관계없이 일관된 파일 소유권
- 사용자 개입이 필요 없는 투명한 파일 접근

### 파일 시스템 에뮬레이션을 통한 정보 숨김

ECI는 컨테이너 안에서 `/proc`와 `/sys` 파일 시스템의 일부를 에뮬레이션하여 민감한 호스트 정보를 숨기고 커널 리소스에 대한 컨테이너별 뷰를 제공합니다.

```console
$ docker run -it --rm alpine
/ # cat /proc/uptime
5.86 5.86
```

이는 Docker Desktop VM의 가동 시간 대신 컨테이너의 가동 시간을 표시하여 시스템 정보가 컨테이너로 유출되는 것을 방지합니다.

Linux 커널이 네임스페이스로 분리하지 않는 여러 `/proc/sys` 리소스는 컨테이너별로 에뮬레이션되며, Sysbox가 커널 설정을 프로그래밍할 때 값을 조정합니다. 이를 통해 일반적으로 특권 접근이 필요한 컨테이너 워크로드를 안전하게 실행할 수 있습니다.

## 성능 및 호환성

Enhanced Container Isolation은 최적화된 성능과 완전한 호환성을 유지합니다.

- 성능 영향 없음: 시스템 호출 필터링은 제어 경로 호출만 대상으로 하므로 데이터 경로 작업은 영향을 받지 않습니다.
- 완전한 워크플로 호환성: 기존 개발 프로세스, 도구, 컨테이너 이미지가 변경 없이 작동합니다.
- 고급 워크로드 지원: Docker-in-Docker, Kubernetes-in-Docker 및 기타 복잡한 시나리오가 안전하게 작동합니다.
- 자동 관리: 사용자 ID 매핑, 파일 시스템 접근, 보안 정책이 자동으로 처리됩니다.
- 표준 이미지 지원: 특별한 컨테이너 이미지나 수정이 필요하지 않습니다.

!!! important "Important"

    ECI 보호는 Docker Desktop 버전에 따라 다르며 아직 확장 컨테이너를 보호하지 않습니다. Docker Desktop의 Docker 빌드와 Kubernetes는 버전에 따라 보호 수준이 다릅니다. 자세한 내용은 [Enhanced Container Isolation 제한 사항](limitations.md)을 참고하세요.
