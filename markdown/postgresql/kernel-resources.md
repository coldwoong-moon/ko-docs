<!-- 원문: https://www.postgresql.org/docs/19/kernel-resources.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 18.4. 커널 리소스 관리 {#KERNEL-RESOURCES}

PostgreSQL은 때때로 여러 운영 체제 리소스 제한을 소진할 수 있습니다. 같은 시스템에서 여러 서버를 실행하거나 매우 큰 규모로 설치한 경우에 특히 그렇습니다. 이 절에서는 PostgreSQL이 사용하는 커널 리소스와, 커널 리소스 소비와 관련된 문제를 해결하기 위해 취할 수 있는 단계를 설명합니다.

## 18.4.1. 공유 메모리와 세마포어 {#SYSVIPC}

PostgreSQL은 운영 체제가 프로세스 간 통신(IPC) 기능, 구체적으로 공유 메모리와 세마포어를 제공할 것을 요구합니다. Unix 파생 시스템은 일반적으로 "System V" IPC나 "POSIX" IPC, 또는 둘 다를 제공합니다. Windows에는 이 기능들의 자체 구현이 있으며 여기서는 다루지 않습니다.

기본적으로 PostgreSQL은 아주 적은 양의 System V 공유 메모리와 훨씬 많은 양의 익명 `mmap` 공유 메모리를 할당합니다. 대신 하나의 큰 System V 공유 메모리 영역을 사용할 수도 있습니다([shared_memory_type](runtime-config-resource.md#GUC-SHARED-MEMORY-TYPE) 참고). 또한 서버가 시작할 때 System V 방식이나 POSIX 방식의 세마포어가 상당수 만들어집니다. 현재 Linux와 FreeBSD 시스템에서는 POSIX 세마포어를 사용하고, 다른 플랫폼에서는 System V 세마포어를 사용합니다.

System V IPC 기능은 일반적으로 시스템 전체 할당 제한의 제약을 받습니다. PostgreSQL이 이런 제한 중 하나를 초과하면 서버는 시작을 거부하며, 문제와 그 해결 방법을 설명하는 오류 메시지를 남깁니다. ([18.3.1절](server-start.md#SERVER-START-FAILURES)도 참고하세요.) 관련 커널 매개변수의 이름은 여러 시스템에서 일관되며, [표 18.1](#SYSVIPC-PARAMETERS)에 개요가 있습니다. 하지만 이를 설정하는 방법은 다양합니다. 일부 플랫폼에 대한 제안은 아래에 있습니다.

<a id="SYSVIPC-PARAMETERS"></a>**표 18.1. System V IPC 매개변수**

| 이름 | 설명 | PostgreSQL 인스턴스 하나를 실행하는 데 필요한 값 |
| --- | --- | --- |
| `SHMMAX` | 공유 메모리 세그먼트의 최대 크기(바이트) | 최소 1kB이지만, 기본값은 보통 훨씬 큽니다 |
| `SHMMIN` | 공유 메모리 세그먼트의 최소 크기(바이트) | 1 |
| `SHMALL` | 사용 가능한 공유 메모리의 총량(바이트 또는 페이지) | 바이트이면 `SHMMAX`와 같고, 페이지이면 `ceil(SHMMAX/PAGE_SIZE)`이며, 여기에 다른 애플리케이션을 위한 여유를 더합니다 |
| `SHMSEG` | 프로세스당 공유 메모리 세그먼트의 최대 수 | 세그먼트 1개만 필요하지만, 기본값은 훨씬 큽니다 |
| `SHMMNI` | 시스템 전체 공유 메모리 세그먼트의 최대 수 | `SHMSEG`와 같고, 여기에 다른 애플리케이션을 위한 여유를 더합니다 |
| `SEMMNI` | 세마포어 식별자(즉, 집합)의 최대 수 | 최소 `ceil(num_os_semaphores / 16)`이며, 여기에 다른 애플리케이션을 위한 여유를 더합니다 |
| `SEMMNS` | 시스템 전체 세마포어의 최대 수 | `ceil(num_os_semaphores / 16) * 17`이며, 여기에 다른 애플리케이션을 위한 여유를 더합니다 |
| `SEMMSL` | 집합당 세마포어의 최대 수 | 최소 17 |
| `SEMMAP` | 세마포어 맵의 항목 수 | 본문 참고 |
| `SEMVMX` | 세마포어의 최댓값 | 최소 1000(기본값은 흔히 32767이며, 필요하지 않다면 변경하지 마세요) |

PostgreSQL은 서버마다 몇 바이트의 System V 공유 메모리(64비트 플랫폼에서는 일반적으로 48바이트)를 필요로 합니다. 대부분의 최신 운영 체제에서 이 정도 양은 쉽게 할당할 수 있습니다. 하지만 서버를 여러 개 실행하거나, 많은 양의 System V 공유 메모리를 사용하도록 서버를 명시적으로 구성했다면([shared_memory_type](runtime-config-resource.md#GUC-SHARED-MEMORY-TYPE)과 [dynamic_shared_memory_type](runtime-config-resource.md#GUC-DYNAMIC-SHARED-MEMORY-TYPE) 참고), 시스템 전체 System V 공유 메모리의 총량인 `SHMALL`을 늘려야 할 수도 있습니다. 많은 시스템에서 `SHMALL`은 바이트가 아니라 페이지 단위로 측정된다는 점에 유의하세요.

문제를 일으킬 가능성이 더 적은 것은 공유 메모리 세그먼트의 최소 크기(`SHMMIN`)로, PostgreSQL에서는 많아야 약 32바이트여야 합니다(보통은 1입니다). 시스템 전체(`SHMMNI`) 또는 프로세스당(`SHMSEG`) 최대 세그먼트 수는 시스템에서 0으로 설정되어 있지 않은 한 문제를 일으킬 가능성이 낮습니다.

System V 세마포어를 사용할 때 PostgreSQL은 허용되는 연결([max_connections](runtime-config-connection.md#GUC-MAX-CONNECTIONS)), 허용되는 autovacuum 워커 프로세스([autovacuum_worker_slots](runtime-config-vacuum.md#GUC-AUTOVACUUM-WORKER-SLOTS)), 허용되는 WAL 송신 프로세스([max_wal_senders](runtime-config-replication.md#GUC-MAX-WAL-SENDERS)), 허용되는 백그라운드 프로세스([max_worker_processes](runtime-config-resource.md#GUC-MAX-WORKER-PROCESSES)) 등마다 세마포어 하나를 사용하며, 16개씩 집합으로 묶습니다. 런타임에 계산되는 매개변수 [num_os_semaphores](runtime-config-preset.md#GUC-NUM-OS-SEMAPHORES)는 필요한 세마포어 수를 보고합니다. 이 매개변수는 서버를 시작하기 전에 다음과 같은 `postgres` 명령으로 확인할 수 있습니다.

```bash
$ postgres -D $PGDATA -C num_os_semaphores
```

16개 세마포어의 각 집합에는 다른 애플리케이션이 사용하는 세마포어 집합과의 충돌을 감지하기 위한 "매직 넘버"가 담긴 17번째 세마포어도 들어 있습니다. 시스템의 최대 세마포어 수는 `SEMMNS`로 설정하며, 따라서 이 값은 최소한 `num_os_semaphores`에 필요한 세마포어 16개 집합마다 하나씩을 더한 값이어야 합니다([표 18.1](#SYSVIPC-PARAMETERS)의 공식 참고). `SEMMNI` 매개변수는 시스템에 한 번에 존재할 수 있는 세마포어 집합 수의 제한을 결정합니다. 따라서 이 매개변수는 최소 `ceil(num_os_semaphores / 16)`이어야 합니다. 허용되는 연결 수를 줄이는 것은 `semget` 함수에서 발생하는 실패에 대한 임시 해결 방법입니다. 이 실패는 보통 "No space left on device"라는 혼란스러운 문구로 나타납니다.

경우에 따라 `SEMMAP`을 최소한 `SEMMNS` 정도의 크기로 늘려야 할 수도 있습니다. 시스템에 이 매개변수가 있다면(없는 시스템도 많습니다), 이는 세마포어 리소스 맵의 크기를 정의합니다. 이 맵에는 사용 가능한 세마포어의 연속된 블록마다 항목이 하나씩 필요합니다. 세마포어 집합이 해제되면 해제된 블록에 인접한 기존 항목에 추가되거나 새 맵 항목으로 등록됩니다. 맵이 가득 차면 해제된 세마포어는 (재부팅할 때까지) 사라집니다. 세마포어 공간의 단편화로 인해 시간이 지나면서 사용 가능한 세마포어가 있어야 할 것보다 적어질 수 있습니다.

`SEMMNU`와 `SEMUME`처럼 "세마포어 되돌리기(semaphore undo)"와 관련된 여러 다른 설정은 PostgreSQL에 영향을 주지 않습니다.

POSIX 세마포어를 사용할 때 필요한 세마포어 수는 System V와 같습니다. 즉 허용되는 연결([max_connections](runtime-config-connection.md#GUC-MAX-CONNECTIONS)), 허용되는 autovacuum 워커 프로세스([autovacuum_worker_slots](runtime-config-vacuum.md#GUC-AUTOVACUUM-WORKER-SLOTS)), 허용되는 WAL 송신 프로세스([max_wal_senders](runtime-config-replication.md#GUC-MAX-WAL-SENDERS)), 허용되는 백그라운드 프로세스([max_worker_processes](runtime-config-resource.md#GUC-MAX-WORKER-PROCESSES)) 등마다 세마포어 하나입니다. 이 옵션을 우선 사용하는 플랫폼에서는 POSIX 세마포어 수에 대한 특정한 커널 제한이 없습니다.

AIX
:   `SHMMAX` 같은 매개변수를 위해 특별히 구성할 필요는 없습니다. 모든 메모리를 공유 메모리로 사용할 수 있도록 구성되어 있는 것으로 보이기 때문입니다. 이는 DB/2 같은 다른 데이터베이스에 흔히 사용하는 구성입니다.

    하지만 파일 크기(`fsize`)와 파일 수(`nofiles`)의 기본 하드 제한이 너무 낮을 수 있으므로, `/etc/security/limits`의 전역 `ulimit` 정보를 수정해야 할 수도 있습니다.

FreeBSD
:   `shared_memory_type`을 `sysv`로 설정하지 않았다면 기본 공유 메모리 설정으로 보통 충분합니다. 이 플랫폼에서는 System V 세마포어를 사용하지 않습니다.

    기본 IPC 설정은 `sysctl` 또는 `loader` 인터페이스로 변경할 수 있습니다. 다음 매개변수는 `sysctl`로 설정할 수 있습니다.

    ```bash
    # sysctl kern.ipc.shmall=32768
    # sysctl kern.ipc.shmmax=134217728
    ```

    이 설정을 재부팅 후에도 유지하려면 `/etc/sysctl.conf`를 수정하세요.

    `shared_memory_type`을 `sysv`로 설정했다면, System V 공유 메모리를 RAM에 고정하여 스왑으로 페이지 아웃되지 않도록 커널을 구성하고 싶을 수도 있습니다. `sysctl` 설정 `kern.ipc.shm_use_phys`를 사용하여 이렇게 할 수 있습니다.

    FreeBSD jail에서 실행한다면, 자체적인 별도의 System V 공유 메모리 네임스페이스를 갖도록 jail의 `sysvshm` 매개변수를 `new`로 설정해야 합니다. (FreeBSD 11.0 이전에는 jail에서 호스트의 IPC 네임스페이스에 대한 공유 접근을 활성화하고 충돌을 피하기 위한 조치를 취해야 했습니다.)

NetBSD
:   `shared_memory_type`을 `sysv`로 설정하지 않았다면 기본 공유 메모리 설정으로 보통 충분합니다. 하지만 `kern.ipc.semmni`와 `kern.ipc.semmns`는 NetBSD의 기본 설정이 사용할 수 없을 정도로 작으므로 늘려야 합니다.

    IPC 매개변수는 `sysctl`로 조정할 수 있습니다. 예를 들면 다음과 같습니다.

    ```bash
    # sysctl -w kern.ipc.semmni=100
    ```

    이 설정을 재부팅 후에도 유지하려면 `/etc/sysctl.conf`를 수정하세요.

    `shared_memory_type`을 `sysv`로 설정했다면, System V 공유 메모리를 RAM에 고정하여 스왑으로 페이지 아웃되지 않도록 커널을 구성하고 싶을 수도 있습니다. `sysctl` 설정 `kern.ipc.shm_use_phys`를 사용하여 이렇게 할 수 있습니다.

OpenBSD
:   `shared_memory_type`을 `sysv`로 설정하지 않았다면 기본 공유 메모리 설정으로 보통 충분합니다. 하지만 `kern.seminfo.semmni`와 `kern.seminfo.semmns`는 OpenBSD의 기본 설정이 사용할 수 없을 정도로 작으므로 늘려야 합니다.

    IPC 매개변수는 `sysctl`로 조정할 수 있습니다. 예를 들면 다음과 같습니다.

    ```bash
    # sysctl kern.seminfo.semmni=100
    ```

    이 설정을 재부팅 후에도 유지하려면 `/etc/sysctl.conf`를 수정하세요.

Linux
:   `shared_memory_type`을 `sysv`로 설정하지 않았다면 기본 공유 메모리 설정으로 보통 충분하며, 설정했더라도 기본값이 낮게 배포된 오래된 커널 버전에서만 문제가 됩니다. 이 플랫폼에서는 System V 세마포어를 사용하지 않습니다.

    공유 메모리 크기 설정은 `sysctl` 인터페이스로 변경할 수 있습니다. 예를 들어 16GB를 허용하려면 다음과 같이 합니다.

    ```bash
    $ sysctl -w kernel.shmmax=17179869184
    $ sysctl -w kernel.shmall=4194304
    ```

    이 설정을 재부팅 후에도 유지하려면 `/etc/sysctl.conf`를 참고하세요.

macOS
:   `shared_memory_type`을 `sysv`로 설정하지 않았다면 기본 공유 메모리와 세마포어 설정으로 보통 충분합니다.

    macOS에서 공유 메모리를 구성하는 권장 방법은 다음과 같은 변수 할당이 들어 있는 `/etc/sysctl.conf` 파일을 만드는 것입니다.

    ```text
    kern.sysv.shmmax=4194304
    kern.sysv.shmmin=1
    kern.sysv.shmmni=32
    kern.sysv.shmseg=8
    kern.sysv.shmall=1024
    ```

    일부 macOS 버전에서는 *다섯 개의* 공유 메모리 매개변수를 `/etc/sysctl.conf`에 모두 설정하지 않으면 값이 무시된다는 점에 유의하세요.

    `SHMMAX`는 4096의 배수로만 설정할 수 있습니다.

    이 플랫폼에서 `SHMALL`은 4kB 페이지 단위로 측정됩니다.

    `SHMMNI`를 제외한 모든 것은 sysctl을 사용하여 실행 중에 바로 변경할 수 있습니다. 하지만 재부팅 후에도 값이 유지되도록 `/etc/sysctl.conf`로 원하는 값을 설정하는 것이 여전히 가장 좋습니다.

Solaris
illumos
:   대부분의 PostgreSQL 애플리케이션에는 기본 공유 메모리와 세마포어 설정으로 보통 충분합니다. Solaris의 `SHMMAX` 기본값은 시스템 RAM의 4분의 1입니다. 이 설정을 더 조정하려면 `postgres` 사용자와 연결된 프로젝트 설정을 사용하세요. 예를 들어 `root`로 다음을 실행합니다.

    ```text
    projadd -c "PostgreSQL DB User" -K "project.max-shm-memory=(privileged,8GB,deny)" -U postgres -G postgres user.postgres
    ```

    이 명령은 `user.postgres` 프로젝트를 추가하고 `postgres` 사용자의 공유 메모리 최댓값을 8GB로 설정하며, 그 사용자가 다음에 로그인할 때 또는 PostgreSQL을 다시 시작할 때(다시 로드할 때가 아님) 적용됩니다. 위의 내용은 PostgreSQL이 `postgres` 그룹의 `postgres` 사용자로 실행된다고 가정합니다. 서버를 재부팅할 필요는 없습니다.

    매우 큰 서버를 실행하거나 여러 서버를 동시에 실행하려면 `project.max-shm-ids`도 늘려야 할 수 있습니다.

    또한 zone 안에서 PostgreSQL을 실행한다면 zone의 리소스 사용 제한도 늘려야 할 수 있습니다. `projects`와 `prctl`에 대한 자세한 내용은 *System Administrator's Guide*의 "Chapter2: Projects and Tasks"를 참고하세요.

## 18.4.2. systemd RemoveIPC {#SYSTEMD-REMOVEIPC}

systemd를 사용하는 경우, 운영 체제가 IPC 리소스(공유 메모리 포함)를 너무 일찍 제거하지 않도록 주의해야 합니다. 소스에서 PostgreSQL을 설치할 때 특히 문제가 됩니다. PostgreSQL 배포판 패키지를 사용하는 경우에는 보통 `postgres` 사용자가 시스템 사용자로 만들어지므로 영향을 받을 가능성이 낮습니다.

`logind.conf`의 `RemoveIPC` 설정은 사용자가 완전히 로그아웃할 때 IPC 객체를 제거할지 제어합니다. 시스템 사용자는 예외입니다. 이 설정은 기본 systemd에서는 켜져 있지만, 일부 운영 체제 배포판에서는 기본적으로 꺼져 있습니다.

이 설정이 켜져 있을 때 흔히 관찰되는 현상은, 병렬 쿼리 실행에 사용되는 공유 메모리 객체가 겉보기에 무작위인 시점에 제거되어 이를 열거나 제거하려고 할 때 다음과 같은 오류와 경고가 발생하는 것입니다.

```text
WARNING:  could not remove shared memory segment "/PostgreSQL.1450751626": No such file or directory
```

서로 다른 타입의 IPC 객체(공유 메모리와 세마포어, System V와 POSIX)를 systemd가 조금씩 다르게 취급하므로, 일부 IPC 리소스가 다른 리소스와 같은 방식으로 제거되지 않는 것을 볼 수 있습니다. 하지만 이런 미묘한 차이에 의존하는 것은 바람직하지 않습니다.

"사용자 로그아웃"은 유지 관리 작업의 일부로 일어날 수도 있고, 관리자가 `postgres` 사용자 등으로 로그인할 때 수동으로 일어날 수도 있으므로 일반적으로 막기 어렵습니다.

무엇이 "시스템 사용자"인지는 systemd를 컴파일할 때 `/etc/login.defs`의 `SYS_UID_MAX` 설정으로 결정됩니다.

패키징 및 배포 스크립트는 `useradd -r`, `adduser --system` 또는 이에 해당하는 방법으로 `postgres` 사용자를 시스템 사용자로 만들도록 주의해야 합니다.

또는 사용자 계정이 잘못 만들어졌거나 변경할 수 없다면, 다음을 설정하는 것을 권장합니다.

```text
RemoveIPC=no
```

이 설정은 `/etc/systemd/logind.conf` 또는 다른 적절한 구성 파일에 넣습니다.

!!! caution "Caution"

    이 두 가지 중 적어도 하나는 보장되어야 하며, 그렇지 않으면 PostgreSQL 서버를 매우 신뢰할 수 없게 됩니다.

## 18.4.3. 리소스 제한 {#KERNEL-RESOURCES-LIMITS}

Unix 계열 운영 체제는 PostgreSQL 서버의 작동을 방해할 수 있는 여러 종류의 리소스 제한을 적용합니다. 특히 중요한 것은 사용자당 프로세스 수, 프로세스당 열린 파일 수, 각 프로세스가 사용할 수 있는 메모리 양에 대한 제한입니다. 각각에는 "하드" 제한과 "소프트" 제한이 있습니다. 실제로 적용되는 것은 소프트 제한이지만, 사용자는 하드 제한까지 이를 변경할 수 있습니다. 하드 제한은 root 사용자만 변경할 수 있습니다. 이 매개변수를 설정하는 것은 시스템 호출 `setrlimit`입니다. 명령줄에서 리소스 제한을 제어하려면 셸의 내장 명령 `ulimit`(Bourne 셸) 또는 `limit`(csh)를 사용합니다. BSD 파생 시스템에서는 `/etc/login.conf` 파일이 로그인할 때 설정되는 여러 리소스 제한을 제어합니다. 자세한 내용은 운영 체제 문서를 참고하세요. 관련 매개변수는 `maxproc`, `openfiles`, `datasize`입니다. 예를 들면 다음과 같습니다.

```text
default:\
...
        :datasize-cur=256M:\
        :maxproc-cur=256:\
        :openfiles-cur=256:\
...
```

(`-cur`는 소프트 제한입니다. 하드 제한을 설정하려면 `-max`를 붙이세요.)

커널에는 일부 리소스에 대한 시스템 전체 제한도 있을 수 있습니다.

-   Linux에서는 커널 매개변수 `fs.file-max`가 커널이 지원하는 열린 파일의 최대 수를 결정합니다. `sysctl -w fs.file-max=N`으로 변경할 수 있습니다. 재부팅 후에도 설정을 유지하려면 `/etc/sysctl.conf`에 할당을 추가하세요. 프로세스당 파일의 최대 제한은 커널을 컴파일할 때 고정됩니다. 자세한 내용은 `/usr/src/linux/Documentation/proc.txt`를 참고하세요.

PostgreSQL 서버는 연결마다 프로세스 하나를 사용하므로, 시스템의 나머지 부분에 필요한 것 외에 최소한 허용되는 연결 수만큼의 프로세스를 확보해야 합니다. 보통은 문제가 되지 않지만, 한 머신에서 여러 서버를 실행하면 빠듯해질 수 있습니다.

열린 파일 수의 출고 시 기본 제한은 많은 사용자가 시스템 리소스를 지나치게 차지하지 않으면서 한 머신에서 공존할 수 있도록 "사회적으로 우호적인" 값으로 설정된 경우가 많습니다. 한 머신에서 많은 서버를 실행한다면 이것이 원하는 바일 수 있지만, 전용 서버에서는 이 제한을 높이고 싶을 수 있습니다.

반대로 일부 시스템은 개별 프로세스가 많은 수의 파일을 여는 것을 허용합니다. 몇 개 이상의 프로세스가 그렇게 하면 시스템 전체 제한을 쉽게 초과할 수 있습니다. 이런 일이 발생하는데 시스템 전체 제한을 변경하고 싶지 않다면, PostgreSQL의 [max_files_per_process](runtime-config-resource.md#GUC-MAX-FILES-PER-PROCESS) 구성 매개변수를 설정하여 열린 파일의 소비를 제한할 수 있습니다.

많은 수의 클라이언트 연결을 지원할 때 문제가 될 수 있는 또 다른 커널 제한은 소켓 연결 큐의 최대 길이입니다. 매우 짧은 시간에 이보다 많은 연결 요청이 도착하면 PostgreSQL 서버가 요청을 처리하기 전에 일부가 거부될 수 있으며, 해당 클라이언트는 "Resource temporarily unavailable"이나 "Connection refused" 같은 도움이 되지 않는 연결 실패 오류를 받습니다. 많은 플랫폼에서 기본 큐 길이 제한은 128입니다. 이를 높이려면 sysctl로 적절한 커널 매개변수를 조정한 다음 PostgreSQL 서버를 다시 시작하세요. 매개변수의 이름은 Linux에서는 `net.core.somaxconn`, 최신 FreeBSD에서는 `kern.ipc.soacceptqueue`, macOS와 다른 BSD 변형에서는 `kern.ipc.somaxconn`으로 서로 다릅니다.

## 18.4.4. Linux 메모리 오버커밋 {#LINUX-MEMORY-OVERCOMMIT}

Linux의 기본 가상 메모리 동작은 PostgreSQL에 최적이 아닙니다. 커널이 메모리 오버커밋을 구현하는 방식 때문에, PostgreSQL이나 다른 프로세스의 메모리 요구로 시스템의 가상 메모리가 부족해지면 커널이 postmaster(감독 서버 프로세스)를 포함한 PostgreSQL 서버 프로세스를 종료할 수 있습니다.

이런 일이 발생하면 다음과 같은 커널 메시지가 나타납니다(이런 메시지를 어디서 찾아야 하는지는 시스템 문서와 구성을 참고하세요).

```text
Out of Memory: Killed process 12345 (postgres).
```

이는 메모리 압박 때문에 `postgres` 프로세스가 종료되었음을 나타냅니다. postmaster가 종료되면 결국 모든 연결이 종료됩니다. 복구하려면 PostgreSQL을 다시 시작해야 합니다. 자식 프로세스가 종료되면 PostgreSQL은 일반적으로 남은 모든 연결을 종료한 다음, [`restart_after_crash`](runtime-config-error-handling.md#GUC-RESTART-AFTER-CRASH)가 활성화되어 있으면 자동으로 복구하고 그렇지 않으면 종료합니다. PostgreSQL이 종료되면 복구하기 위해 다시 시작해야 합니다.

이 문제를 피하는 한 가지 방법은 다른 프로세스가 머신의 메모리를 소진하지 않는다고 확신할 수 있는 머신에서 PostgreSQL을 실행하는 것입니다. 메모리가 빠듯하다면 운영 체제의 스왑 공간을 늘리는 것이 문제를 피하는 데 도움이 될 수 있습니다. OOM(out-of-memory) 킬러는 물리 메모리와 스왑 공간이 모두 소진되었을 때만 호출되기 때문입니다.

PostgreSQL 자체가 시스템 메모리 부족의 원인이라면 구성을 변경하여 문제를 피할 수 있습니다. 어떤 경우에는 메모리 관련 구성 매개변수, 특히 [`shared_buffers`](runtime-config-resource.md#GUC-SHARED-BUFFERS), [`work_mem`](runtime-config-resource.md#GUC-WORK-MEM), [`hash_mem_multiplier`](runtime-config-resource.md#GUC-HASH-MEM-MULTIPLIER)를 낮추는 것이 도움이 될 수 있습니다. 다른 경우에는 데이터베이스 서버 자체에 너무 많은 연결을 허용하는 것이 문제의 원인일 수 있습니다. 많은 경우 [`max_connections`](runtime-config-connection.md#GUC-MAX-CONNECTIONS)를 줄이고 대신 외부 연결 풀링 소프트웨어를 사용하는 것이 더 나을 수 있습니다.

메모리를 "오버커밋"하지 않도록 커널의 동작을 수정할 수 있습니다. 이 설정이 [OOM 킬러](https://lwn.net/Articles/104179/)의 호출을 완전히 막지는 못하지만, 가능성을 크게 낮추므로 시스템이 더 견고하게 동작합니다. `sysctl`로 엄격한 오버커밋 모드를 선택하여 이렇게 할 수 있습니다.

```text
sysctl -w vm.overcommit_memory=2
```

또는 `/etc/sysctl.conf`에 이에 해당하는 항목을 넣어도 됩니다. 관련 설정인 `vm.overcommit_ratio`도 수정하고 싶을 수 있습니다. 자세한 내용은 커널 문서 파일 [https://www.kernel.org/doc/Documentation/vm/overcommit-accounting](https://www.kernel.org/doc/Documentation/vm/overcommit-accounting)을 참고하세요.

`vm.overcommit_memory`를 변경하든 하지 않든 사용할 수 있는 또 다른 방법은 postmaster 프로세스의 프로세스별 *OOM 점수 조정* 값을 `-1000`으로 설정하여 OOM 킬러의 대상이 되지 않도록 보장하는 것입니다. 가장 간단한 방법은 `postgres`를 호출하기 직전에 PostgreSQL 시작 스크립트에서 다음을 실행하는 것입니다.

```text
echo -1000 > /proc/self/oom_score_adj
```

이 작업은 root로 해야 하며 그렇지 않으면 아무 효과가 없다는 점에 유의하세요. 따라서 root가 소유한 시작 스크립트에서 하는 것이 가장 쉽습니다. 이렇게 한다면 `postgres`를 호출하기 전에 시작 스크립트에서 다음 환경 변수도 설정해야 합니다.

```text
export PG_OOM_ADJUST_FILE=/proc/self/oom_score_adj
export PG_OOM_ADJUST_VALUE=0
```

이 설정을 사용하면 postmaster의 자식 프로세스가 일반적인 OOM 점수 조정 값인 0으로 실행되므로, OOM 킬러가 필요할 때 여전히 이들을 대상으로 삼을 수 있습니다. 자식 프로세스를 다른 OOM 점수 조정 값으로 실행하려면 `PG_OOM_ADJUST_VALUE`에 다른 값을 사용할 수 있습니다. (`PG_OOM_ADJUST_VALUE`는 생략할 수도 있으며, 그러면 기본값은 0입니다.) `PG_OOM_ADJUST_FILE`을 설정하지 않으면 자식 프로세스가 postmaster와 같은 OOM 점수 조정 값으로 실행되는데, 이 설정의 핵심이 postmaster를 우대하는 것이므로 이는 현명하지 않습니다.

## 18.4.5. Linux 대형 페이지 {#LINUX-HUGE-PAGES}

대형 페이지를 사용하면 PostgreSQL처럼 연속된 큰 메모리 덩어리를 사용할 때, 특히 [shared_buffers](runtime-config-resource.md#GUC-SHARED-BUFFERS)에 큰 값을 사용할 때 오버헤드가 줄어듭니다. PostgreSQL에서 이 기능을 사용하려면 `CONFIG_HUGETLBFS=y`와 `CONFIG_HUGETLB_PAGE=y`로 설정된 커널이 필요합니다. 또한 원하는 크기의 대형 페이지를 충분히 제공하도록 운영 체제를 구성해야 합니다. 런타임에 계산되는 매개변수 [shared_memory_size_in_huge_pages](runtime-config-preset.md#GUC-SHARED-MEMORY-SIZE-IN-HUGE-PAGES)는 필요한 대형 페이지 수를 보고합니다. 이 매개변수는 서버를 시작하기 전에 다음과 같은 `postgres` 명령으로 확인할 수 있습니다.

```bash
$ postgres -D $PGDATA -C shared_memory_size_in_huge_pages
3170
$ grep ^Hugepagesize /proc/meminfo
Hugepagesize:       2048 kB
$ ls /sys/kernel/mm/hugepages
hugepages-1048576kB  hugepages-2048kB
```

이 예제에서 기본값은 2MB이지만, [huge_page_size](runtime-config-resource.md#GUC-HUGE-PAGE-SIZE)로 2MB나 1GB를 명시적으로 요청하여 `shared_memory_size_in_huge_pages`가 계산하는 페이지 수를 조정할 수도 있습니다. 이 예제에서는 최소 `3170`개의 대형 페이지가 필요하지만, 머신의 다른 프로그램도 대형 페이지를 필요로 한다면 더 큰 설정이 적절할 것입니다. 다음과 같이 설정할 수 있습니다.

```bash
# sysctl -w vm.nr_hugepages=3170
```

재부팅 후에 다시 적용되도록 이 설정을 `/etc/sysctl.conf`에 추가하는 것을 잊지 마세요. 기본값이 아닌 대형 페이지 크기에는 대신 다음을 사용할 수 있습니다.

```bash
# echo 3170 > /sys/kernel/mm/hugepages/hugepages-2048kB/nr_hugepages
```

`hugepagesz=2M hugepages=3170` 같은 커널 매개변수를 사용하여 부팅할 때 이 설정을 제공할 수도 있습니다.

때로는 단편화 때문에 커널이 원하는 수의 대형 페이지를 즉시 할당하지 못하므로, 명령을 반복하거나 재부팅해야 할 수도 있습니다. (재부팅 직후에는 머신의 메모리 대부분을 대형 페이지로 변환할 수 있습니다.) 주어진 크기의 대형 페이지 할당 상황을 확인하려면 다음을 사용합니다.

```bash
$ cat /sys/kernel/mm/hugepages/hugepages-2048kB/nr_hugepages
```

sysctl로 `vm.hugetlb_shm_group`을 설정하여 데이터베이스 서버의 운영 체제 사용자에게 대형 페이지 사용 권한을 주거나, `ulimit -l`로 메모리를 잠글 권한을 주어야 할 수도 있습니다.

PostgreSQL에서 대형 페이지의 기본 동작은 가능하면 시스템의 기본 대형 페이지 크기로 대형 페이지를 사용하고, 실패하면 일반 페이지로 대체하는 것입니다. 대형 페이지 사용을 강제하려면 `postgresql.conf`에서 [huge_pages](runtime-config-resource.md#GUC-HUGE-PAGES)를 `on`으로 설정할 수 있습니다. 이렇게 설정하면 사용 가능한 대형 페이지가 충분하지 않을 때 PostgreSQL이 시작에 실패한다는 점에 유의하세요.

Linux 대형 페이지 기능에 대한 자세한 설명은 [https://www.kernel.org/doc/Documentation/vm/hugetlbpage.txt](https://www.kernel.org/doc/Documentation/vm/hugetlbpage.txt)를 살펴보세요.
