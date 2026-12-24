<!-- 원문: https://man7.org/linux/man-pages/man7/capabilities.7.html | Linux (man-pages) 5.13 | 라이선스: 문서별 상이 | 번역 상태: 완료 -->

# capabilities(7)

## 이름

capabilities - Linux 기능 권한의 개요

## 설명

권한 검사를 수행할 때 전통적인 UNIX 구현은 프로세스를 두 범주로 구분합니다. *특권* 프로세스(유효 사용자 ID가 0이며 슈퍼유저 또는 root라고 함)와 *비특권* 프로세스(유효 UID가 0이 아님)입니다. 특권 프로세스는 모든 커널 권한 검사를 우회하는 반면, 비특권 프로세스는 프로세스의 자격 증명(보통 유효 UID, 유효 GID, 보조 그룹 목록)에 따른 전체 권한 검사를 받습니다.

커널 2.2부터 Linux는 전통적으로 슈퍼유저와 연관된 특권을 *기능 권한*(capability)이라는 별개의 단위로 나누며, 이들은 독립적으로 활성화하고 비활성화할 수 있습니다. 기능 권한은 스레드별 속성입니다.

### 기능 권한 목록

다음 목록은 Linux에 구현된 기능 권한과 각 기능 권한이 허용하는 작업이나 동작을 보여 줍니다.

-   `CAP_AUDIT_CONTROL`(Linux 2.6.11부터)

    커널 감사를 활성화하고 비활성화합니다. 감사 필터 규칙을 변경합니다. 감사 상태와 필터링 규칙을 가져옵니다.

-   `CAP_AUDIT_READ`(Linux 3.16부터)

    멀티캐스트 netlink 소켓을 통해 감사 로그를 읽을 수 있게 합니다.

-   `CAP_AUDIT_WRITE`(Linux 2.6.11부터)

    커널 감사 로그에 레코드를 씁니다.

-   `CAP_BLOCK_SUSPEND`(Linux 3.5부터)

    시스템 일시 중단을 막을 수 있는 기능을 사용합니다([epoll(7)](epoll.7.md) `EPOLLWAKEUP`, `/proc/sys/wake_lock`).

-   `CAP_BPF`(Linux 5.8부터)

    특권이 필요한 BPF 작업을 사용합니다. [bpf(2)](https://man7.org/linux/man-pages/man2/bpf.2.html)와 [bpf-helpers(7)](https://man7.org/linux/man-pages/man7/bpf-helpers.7.html)를 참고하세요.

    이 기능 권한은 과부하된 `CAP_SYS_ADMIN` 기능 권한에서 BPF 기능을 분리하기 위해 Linux 5.8에 추가되었습니다.

-   `CAP_CHECKPOINT_RESTORE`(Linux 5.9부터)

    -   `/proc/sys/kernel/ns_last_pid`를 갱신합니다([pid_namespaces(7)](https://man7.org/linux/man-pages/man7/pid_namespaces.7.html) 참고).

    -   [clone3(2)](clone.2.md)의 `set_tid` 기능을 사용합니다.

    -   다른 프로세스의 `/proc/[pid]/map_files`에 있는 심볼릭 링크의 내용을 읽습니다.

    이 기능 권한은 과부하된 `CAP_SYS_ADMIN` 기능 권한에서 체크포인트/복원 기능을 분리하기 위해 Linux 5.9에 추가되었습니다.

-   `CAP_CHOWN`

    파일의 UID와 GID를 임의로 변경합니다([chown(2)](https://man7.org/linux/man-pages/man2/chown.2.html) 참고).

-   `CAP_DAC_OVERRIDE`

    파일 읽기, 쓰기, 실행 권한 검사를 우회합니다. (DAC는 "discretionary access control(임의 접근 제어)"의 약어입니다.)

-   `CAP_DAC_READ_SEARCH`

    -   파일 읽기 권한 검사와 디렉터리 읽기 및 실행 권한 검사를 우회합니다.

    -   [open_by_handle_at(2)](https://man7.org/linux/man-pages/man2/open_by_handle_at.2.html)을 호출합니다.

    -   [linkat(2)](https://man7.org/linux/man-pages/man2/linkat.2.html) `AT_EMPTY_PATH` 플래그를 사용해 파일 디스크립터가 가리키는 파일에 대한 링크를 만듭니다.

-   `CAP_FOWNER`

    -   일반적으로 프로세스의 파일 시스템 UID가 파일의 UID와 일치해야 하는 작업(예: [chmod(2)](https://man7.org/linux/man-pages/man2/chmod.2.html), [utime(2)](https://man7.org/linux/man-pages/man2/utime.2.html))에서 권한 검사를 우회합니다. 단, `CAP_DAC_OVERRIDE`와 `CAP_DAC_READ_SEARCH`가 다루는 작업은 제외합니다.

    -   임의의 파일에 아이노드 플래그를 설정합니다([ioctl_iflags(2)](https://man7.org/linux/man-pages/man2/ioctl_iflags.2.html) 참고).

    -   임의의 파일에 접근 제어 목록(ACL)을 설정합니다.

    -   파일을 삭제할 때 디렉터리의 스티키 비트를 무시합니다.

    -   임의의 사용자가 소유한 스티키 디렉터리에서 *user* 확장 속성을 수정합니다.

    -   [open(2)](open.2.md)과 [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html)에서 임의의 파일에 `O_NOATIME`을 지정합니다.

-   `CAP_FSETID`

    -   파일이 수정될 때 set-user-ID와 set-group-ID 모드 비트를 지우지 않습니다.

    -   GID가 호출한 프로세스의 파일 시스템 GID나 보조 GID 중 어느 것과도 일치하지 않는 파일에 set-group-ID 비트를 설정합니다.

-   `CAP_IPC_LOCK`

    -   메모리를 잠급니다([mlock(2)](https://man7.org/linux/man-pages/man2/mlock.2.html), [mlockall(2)](https://man7.org/linux/man-pages/man2/mlockall.2.html), [mmap(2)](mmap.2.md), [shmctl(2)](https://man7.org/linux/man-pages/man2/shmctl.2.html)).

    -   거대 페이지를 사용해 메모리를 할당합니다([memfd_create(2)](https://man7.org/linux/man-pages/man2/memfd_create.2.html), [mmap(2)](mmap.2.md), [shmctl(2)](https://man7.org/linux/man-pages/man2/shmctl.2.html)).

-   `CAP_IPC_OWNER`

    System V IPC 객체에 대한 작업에서 권한 검사를 우회합니다.

-   `CAP_KILL`

    시그널을 보낼 때의 권한 검사를 우회합니다([kill(2)](kill.2.md) 참고). 여기에는 [ioctl(2)](https://man7.org/linux/man-pages/man2/ioctl.2.html) `KDSIGACCEPT` 작업의 사용이 포함됩니다.

-   `CAP_LEASE`(Linux 2.4부터)

    임의의 파일에 리스를 설정합니다([fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html) 참고).

-   `CAP_LINUX_IMMUTABLE`

    `FS_APPEND_FL`과 `FS_IMMUTABLE_FL` 아이노드 플래그를 설정합니다([ioctl_iflags(2)](https://man7.org/linux/man-pages/man2/ioctl_iflags.2.html) 참고).

-   `CAP_MAC_ADMIN`(Linux 2.6.25부터)

    MAC 구성이나 상태 변경을 허용합니다. Smack Linux 보안 모듈(LSM)용으로 구현되었습니다.

-   `CAP_MAC_OVERRIDE`(Linux 2.6.25부터)

    강제 접근 제어(MAC, Mandatory Access Control)를 재정의합니다. Smack LSM용으로 구현되었습니다.

-   `CAP_MKNOD`(Linux 2.4부터)

    [mknod(2)](https://man7.org/linux/man-pages/man2/mknod.2.html)를 사용해 특수 파일을 만듭니다.

-   `CAP_NET_ADMIN`

    다음과 같은 여러 네트워크 관련 작업을 수행합니다.

    -   인터페이스 구성

    -   IP 방화벽, 마스커레이딩, 계정 처리 관리

    -   라우팅 테이블 수정

    -   투명 프록시를 위해 임의의 주소에 바인드

    -   서비스 유형(TOS) 설정

    -   드라이버 통계 지우기

    -   무차별 모드 설정

    -   멀티캐스팅 활성화

    -   [setsockopt(2)](https://man7.org/linux/man-pages/man2/setsockopt.2.html)를 사용해 다음 소켓 옵션 설정: `SO_DEBUG`, `SO_MARK`, `SO_PRIORITY`(0에서 6 범위를 벗어난 우선순위의 경우), `SO_RCVBUFFORCE`, `SO_SNDBUFFORCE`

-   `CAP_NET_BIND_SERVICE`

    소켓을 인터넷 도메인 특권 포트(1024 미만의 포트 번호)에 바인드합니다.

-   `CAP_NET_BROADCAST`

    (사용되지 않음) 소켓 브로드캐스트를 하고 멀티캐스트를 수신 대기합니다.

-   `CAP_NET_RAW`

    -   RAW와 PACKET 소켓을 사용합니다.

    -   투명 프록시를 위해 임의의 주소에 바인드합니다.

-   `CAP_PERFMON`(Linux 5.8부터)

    다음을 포함한 여러 성능 모니터링 메커니즘을 사용합니다.

    -   [perf_event_open(2)](https://man7.org/linux/man-pages/man2/perf_event_open.2.html)을 호출합니다.

    -   성능에 영향을 주는 여러 BPF 작업을 사용합니다.

    이 기능 권한은 과부하된 `CAP_SYS_ADMIN` 기능 권한에서 성능 모니터링 기능을 분리하기 위해 Linux 5.8에 추가되었습니다. 커널 소스 파일 `Documentation/admin-guide/perf-security.rst`도 참고하세요.

-   `CAP_SETGID`

    -   프로세스 GID와 보조 GID 목록을 임의로 조작합니다.

    -   UNIX 도메인 소켓을 통해 소켓 자격 증명을 전달할 때 GID를 위조합니다.

    -   사용자 네임스페이스에 그룹 ID 매핑을 씁니다([user_namespaces(7)](https://man7.org/linux/man-pages/man7/user_namespaces.7.html) 참고).

-   `CAP_SETFCAP`(Linux 2.6.24부터)

    파일에 임의의 기능 권한을 설정합니다.

    Linux 5.12부터 이 기능 권한은 새 사용자 네임스페이스에서 사용자 ID 0을 매핑할 때도 필요합니다. 자세한 내용은 [user_namespaces(7)](https://man7.org/linux/man-pages/man7/user_namespaces.7.html)를 참고하세요.

-   `CAP_SETPCAP`

    파일 기능 권한이 지원되는 경우(즉, Linux 2.6.24부터): 호출한 스레드의 경계 집합에 있는 임의의 기능 권한을 상속 가능 집합에 추가합니다. ([prctl(2)](https://man7.org/linux/man-pages/man2/prctl.2.html) `PR_CAPBSET_DROP`을 통해) 경계 집합에서 기능 권한을 제거합니다. *securebits* 플래그를 변경합니다.

    파일 기능 권한이 지원되지 않는 경우(즉, Linux 2.6.24 이전 커널): 호출자의 허용 기능 권한 집합에 있는 임의의 기능 권한을 다른 모든 프로세스에 부여하거나 제거합니다. (커널이 파일 기능 권한을 지원하도록 구성된 경우에는 `CAP_SETPCAP`의 이 속성을 사용할 수 없습니다. 그러한 커널에서는 `CAP_SETPCAP`의 의미가 완전히 다르기 때문입니다.)

-   `CAP_SETUID`

    -   프로세스 UID를 임의로 조작합니다([setuid(2)](https://man7.org/linux/man-pages/man2/setuid.2.html), [setreuid(2)](https://man7.org/linux/man-pages/man2/setreuid.2.html), [setresuid(2)](https://man7.org/linux/man-pages/man2/setresuid.2.html), [setfsuid(2)](https://man7.org/linux/man-pages/man2/setfsuid.2.html)).

    -   UNIX 도메인 소켓을 통해 소켓 자격 증명을 전달할 때 UID를 위조합니다.

    -   사용자 네임스페이스에 사용자 ID 매핑을 씁니다([user_namespaces(7)](https://man7.org/linux/man-pages/man7/user_namespaces.7.html) 참고).

-   `CAP_SYS_ADMIN`

    *참고*: 이 기능 권한은 과부하되어 있습니다. 아래의 *커널 개발자를 위한 참고 사항*을 참고하세요.

    -   [quotactl(2)](https://man7.org/linux/man-pages/man2/quotactl.2.html), [mount(2)](https://man7.org/linux/man-pages/man2/mount.2.html), [umount(2)](https://man7.org/linux/man-pages/man2/umount.2.html), [pivot_root(2)](https://man7.org/linux/man-pages/man2/pivot_root.2.html), [swapon(2)](https://man7.org/linux/man-pages/man2/swapon.2.html), [swapoff(2)](https://man7.org/linux/man-pages/man2/swapoff.2.html), [sethostname(2)](https://man7.org/linux/man-pages/man2/sethostname.2.html), [setdomainname(2)](https://man7.org/linux/man-pages/man2/setdomainname.2.html)을 포함한 여러 시스템 관리 작업을 수행합니다.

    -   특권이 필요한 [syslog(2)](https://man7.org/linux/man-pages/man2/syslog.2.html) 작업을 수행합니다(Linux 2.6.37부터는 이러한 작업을 허용하는 데 `CAP_SYSLOG`를 사용해야 합니다).

    -   `VM86_REQUEST_IRQ` [vm86(2)](https://man7.org/linux/man-pages/man2/vm86.2.html) 명령을 수행합니다.

    -   `CAP_CHECKPOINT_RESTORE`가 관리하는 것과 같은 체크포인트/복원 기능에 접근합니다(하지만 이 기능에 접근하는 데는 더 약한 기능 권한인 후자가 선호됩니다).

    -   `CAP_BPF`가 관리하는 것과 같은 BPF 작업을 수행합니다(하지만 이 기능에 접근하는 데는 더 약한 기능 권한인 후자가 선호됩니다).

    -   `CAP_PERFMON`이 관리하는 것과 같은 성능 모니터링 메커니즘을 사용합니다(하지만 이 기능에 접근하는 데는 더 약한 기능 권한인 후자가 선호됩니다).

    -   임의의 System V IPC 객체에 `IPC_SET`과 `IPC_RMID` 작업을 수행합니다.

    -   `RLIMIT_NPROC` 자원 제한을 무시합니다.

    -   *trusted*와 *security* 확장 속성에 대한 작업을 수행합니다([xattr(7)](https://man7.org/linux/man-pages/man7/xattr.7.html) 참고).

    -   [lookup_dcookie(2)](https://man7.org/linux/man-pages/man2/lookup_dcookie.2.html)를 사용합니다.

    -   [ioprio_set(2)](https://man7.org/linux/man-pages/man2/ioprio_set.2.html)을 사용해 `IOPRIO_CLASS_RT`와 (Linux 2.6.25 이전에는) `IOPRIO_CLASS_IDLE` I/O 스케줄링 클래스를 할당합니다.

    -   UNIX 도메인 소켓을 통해 소켓 자격 증명을 전달할 때 PID를 위조합니다.

    -   파일을 여는 시스템 콜(예: [accept(2)](https://man7.org/linux/man-pages/man2/accept.2.html), [execve(2)](execve.2.md), [open(2)](open.2.md), [pipe(2)](https://man7.org/linux/man-pages/man2/pipe.2.html))에서 열린 파일 수의 시스템 전체 제한인 `/proc/sys/fs/file-max`를 초과합니다.

    -   [clone(2)](clone.2.md)과 [unshare(2)](https://man7.org/linux/man-pages/man2/unshare.2.html)로 새 네임스페이스를 만드는 `CLONE_*` 플래그를 사용합니다(하지만 Linux 3.8부터 사용자 네임스페이스를 만드는 데는 어떤 기능 권한도 필요하지 않습니다).

    -   특권이 필요한 *perf* 이벤트 정보에 접근합니다.

    -   [setns(2)](https://man7.org/linux/man-pages/man2/setns.2.html)를 호출합니다(*대상* 네임스페이스에서 `CAP_SYS_ADMIN`이 필요합니다).

    -   [fanotify_init(2)](https://man7.org/linux/man-pages/man2/fanotify_init.2.html)을 호출합니다.

    -   특권이 필요한 `KEYCTL_CHOWN`과 `KEYCTL_SETPERM` [keyctl(2)](https://man7.org/linux/man-pages/man2/keyctl.2.html) 작업을 수행합니다.

    -   [madvise(2)](https://man7.org/linux/man-pages/man2/madvise.2.html) `MADV_HWPOISON` 작업을 수행합니다.

    -   `TIOCSTI` [ioctl(2)](https://man7.org/linux/man-pages/man2/ioctl.2.html)을 사용해 호출자의 제어 터미널이 아닌 터미널의 입력 큐에 문자를 삽입합니다.

    -   더 이상 사용되지 않는 [nfsservctl(2)](https://man7.org/linux/man-pages/man2/nfsservctl.2.html) 시스템 콜을 사용합니다.

    -   더 이상 사용되지 않는 [bdflush(2)](https://man7.org/linux/man-pages/man2/bdflush.2.html) 시스템 콜을 사용합니다.

    -   특권이 필요한 여러 블록 장치 [ioctl(2)](https://man7.org/linux/man-pages/man2/ioctl.2.html) 작업을 수행합니다.

    -   특권이 필요한 여러 파일 시스템 [ioctl(2)](https://man7.org/linux/man-pages/man2/ioctl.2.html) 작업을 수행합니다.

    -   `/dev/random` 장치에 특권이 필요한 [ioctl(2)](https://man7.org/linux/man-pages/man2/ioctl.2.html) 작업을 수행합니다([random(4)](https://man7.org/linux/man-pages/man4/random.4.html) 참고).

    -   먼저 `no_new_privs` 스레드 속성을 설정하지 않고도 [seccomp(2)](https://man7.org/linux/man-pages/man2/seccomp.2.html) 필터를 설치합니다.

    -   장치 제어 그룹의 허용/거부 규칙을 수정합니다.

    -   [ptrace(2)](https://man7.org/linux/man-pages/man2/ptrace.2.html) `PTRACE_SECCOMP_GET_FILTER` 작업을 사용해 추적 대상의 seccomp 필터를 덤프합니다.

    -   [ptrace(2)](https://man7.org/linux/man-pages/man2/ptrace.2.html) `PTRACE_SETOPTIONS` 작업을 사용해 추적 대상의 seccomp 보호를 일시 중단합니다(즉, `PTRACE_O_SUSPEND_SECCOMP` 플래그).

    -   많은 장치 드라이버에 관리 작업을 수행합니다.

    -   `/proc/[pid]/autogroup`에 써서 자동 그룹의 nice 값을 수정합니다([sched(7)](https://man7.org/linux/man-pages/man7/sched.7.html) 참고).

-   `CAP_SYS_BOOT`

    [reboot(2)](https://man7.org/linux/man-pages/man2/reboot.2.html)과 [kexec_load(2)](https://man7.org/linux/man-pages/man2/kexec_load.2.html)를 사용합니다.

-   `CAP_SYS_CHROOT`

    -   [chroot(2)](https://man7.org/linux/man-pages/man2/chroot.2.html)를 사용합니다.

    -   [setns(2)](https://man7.org/linux/man-pages/man2/setns.2.html)를 사용해 마운트 네임스페이스를 변경합니다.

-   `CAP_SYS_MODULE`

    -   커널 모듈을 로드하고 언로드합니다([init_module(2)](https://man7.org/linux/man-pages/man2/init_module.2.html)과 [delete_module(2)](https://man7.org/linux/man-pages/man2/delete_module.2.html) 참고).

    -   2.6.25 이전 커널에서는 시스템 전체 기능 권한 경계 집합에서 기능 권한을 제거합니다.

-   `CAP_SYS_NICE`

    -   프로세스의 nice 값을 낮추고([nice(2)](https://man7.org/linux/man-pages/man2/nice.2.html), [setpriority(2)](https://man7.org/linux/man-pages/man2/setpriority.2.html)) 임의의 프로세스의 nice 값을 변경합니다.

    -   호출한 프로세스에 실시간 스케줄링 정책을 설정하고, 임의의 프로세스에 스케줄링 정책과 우선순위를 설정합니다([sched_setscheduler(2)](https://man7.org/linux/man-pages/man2/sched_setscheduler.2.html), [sched_setparam(2)](https://man7.org/linux/man-pages/man2/sched_setparam.2.html), [sched_setattr(2)](https://man7.org/linux/man-pages/man2/sched_setattr.2.html)).

    -   임의의 프로세스에 CPU 친화성을 설정합니다([sched_setaffinity(2)](https://man7.org/linux/man-pages/man2/sched_setaffinity.2.html)).

    -   임의의 프로세스에 I/O 스케줄링 클래스와 우선순위를 설정합니다([ioprio_set(2)](https://man7.org/linux/man-pages/man2/ioprio_set.2.html)).

    -   임의의 프로세스에 [migrate_pages(2)](https://man7.org/linux/man-pages/man2/migrate_pages.2.html)를 적용하고, 프로세스가 임의의 노드로 이동될 수 있게 합니다.

    -   임의의 프로세스에 [move_pages(2)](https://man7.org/linux/man-pages/man2/move_pages.2.html)를 적용합니다.

    -   [mbind(2)](https://man7.org/linux/man-pages/man2/mbind.2.html)와 [move_pages(2)](https://man7.org/linux/man-pages/man2/move_pages.2.html)에 `MPOL_MF_MOVE_ALL` 플래그를 사용합니다.

-   `CAP_SYS_PACCT`

    [acct(2)](https://man7.org/linux/man-pages/man2/acct.2.html)를 사용합니다.

-   `CAP_SYS_PTRACE`

    -   [ptrace(2)](https://man7.org/linux/man-pages/man2/ptrace.2.html)를 사용해 임의의 프로세스를 추적합니다.

    -   임의의 프로세스에 [get_robust_list(2)](https://man7.org/linux/man-pages/man2/get_robust_list.2.html)를 적용합니다.

    -   [process_vm_readv(2)](https://man7.org/linux/man-pages/man2/process_vm_readv.2.html)와 [process_vm_writev(2)](https://man7.org/linux/man-pages/man2/process_vm_writev.2.html)를 사용해 임의의 프로세스의 메모리로 데이터를 보내거나 메모리에서 데이터를 가져옵니다.

    -   [kcmp(2)](https://man7.org/linux/man-pages/man2/kcmp.2.html)를 사용해 프로세스를 검사합니다.

-   `CAP_SYS_RAWIO`

    -   I/O 포트 작업을 수행합니다([iopl(2)](https://man7.org/linux/man-pages/man2/iopl.2.html)과 [ioperm(2)](https://man7.org/linux/man-pages/man2/ioperm.2.html)).

    -   `/proc/kcore`에 접근합니다.

    -   `FIBMAP` [ioctl(2)](https://man7.org/linux/man-pages/man2/ioctl.2.html) 작업을 사용합니다.

    -   x86 모델별 레지스터(MSR, [msr(4)](https://man7.org/linux/man-pages/man4/msr.4.html) 참고)에 접근하기 위한 장치를 엽니다.

    -   `/proc/sys/vm/mmap_min_addr`을 갱신합니다.

    -   `/proc/sys/vm/mmap_min_addr`에 지정된 값보다 낮은 주소에 메모리 매핑을 만듭니다.

    -   `/proc/bus/pci`의 파일을 매핑합니다.

    -   `/dev/mem`과 `/dev/kmem`을 엽니다.

    -   여러 SCSI 장치 명령을 수행합니다.

    -   [hpsa(4)](https://man7.org/linux/man-pages/man4/hpsa.4.html)와 [cciss(4)](https://man7.org/linux/man-pages/man4/cciss.4.html) 장치에 특정 작업을 수행합니다.

    -   다른 장치에 여러 장치별 작업을 수행합니다.

-   `CAP_SYS_RESOURCE`

    -   ext2 파일 시스템의 예약된 공간을 사용합니다.

    -   ext3 저널링을 제어하는 [ioctl(2)](https://man7.org/linux/man-pages/man2/ioctl.2.html)을 호출합니다.

    -   디스크 할당량 제한을 무시합니다.

    -   자원 제한을 늘립니다([setrlimit(2)](https://man7.org/linux/man-pages/man2/setrlimit.2.html) 참고).

    -   `RLIMIT_NPROC` 자원 제한을 무시합니다.

    -   콘솔을 할당할 때 최대 콘솔 수를 무시합니다.

    -   최대 키맵 수를 무시합니다.

    -   실시간 시계에서 64hz보다 많은 인터럽트를 허용합니다.

    -   System V 메시지 큐의 `msg_qbytes` 제한을 `/proc/sys/kernel/msgmnb`의 제한보다 높게 올립니다([msgop(2)](https://man7.org/linux/man-pages/man2/msgop.2.html)와 [msgctl(2)](https://man7.org/linux/man-pages/man2/msgctl.2.html) 참고).

    -   UNIX 도메인 소켓을 통해 파일 디스크립터를 다른 프로세스에 전달할 때, "전송 중"인 파일 디스크립터 수에 대한 `RLIMIT_NOFILE` 자원 제한을 우회할 수 있게 합니다([unix(7)](unix.7.md) 참고).

    -   `F_SETPIPE_SZ` [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html) 명령을 사용해 파이프의 용량을 설정할 때 `/proc/sys/fs/pipe-size-max` 제한을 무시합니다.

    -   `F_SETPIPE_SZ`를 사용해 `/proc/sys/fs/pipe-max-size`에 지정된 제한보다 크게 파이프의 용량을 늘립니다.

    -   POSIX 메시지 큐를 만들 때 `/proc/sys/fs/mqueue/queues_max`, `/proc/sys/fs/mqueue/msg_max`, `/proc/sys/fs/mqueue/msgsize_max` 제한을 무시합니다([mq_overview(7)](https://man7.org/linux/man-pages/man7/mq_overview.7.html) 참고).

    -   [prctl(2)](https://man7.org/linux/man-pages/man2/prctl.2.html) `PR_SET_MM` 작업을 사용합니다.

    -   `/proc/[pid]/oom_score_adj`를 `CAP_SYS_RESOURCE`가 있는 프로세스가 마지막으로 설정한 값보다 낮은 값으로 설정합니다.

-   `CAP_SYS_TIME`

    시스템 시계를 설정합니다([settimeofday(2)](https://man7.org/linux/man-pages/man2/settimeofday.2.html), [stime(2)](https://man7.org/linux/man-pages/man2/stime.2.html), [adjtimex(2)](https://man7.org/linux/man-pages/man2/adjtimex.2.html)). 실시간(하드웨어) 시계를 설정합니다.

-   `CAP_SYS_TTY_CONFIG`

    [vhangup(2)](https://man7.org/linux/man-pages/man2/vhangup.2.html)을 사용합니다. 가상 터미널에 특권이 필요한 여러 [ioctl(2)](https://man7.org/linux/man-pages/man2/ioctl.2.html) 작업을 사용합니다.

-   `CAP_SYSLOG`(Linux 2.6.37부터)

    -   특권이 필요한 [syslog(2)](https://man7.org/linux/man-pages/man2/syslog.2.html) 작업을 수행합니다. 어떤 작업에 특권이 필요한지는 [syslog(2)](https://man7.org/linux/man-pages/man2/syslog.2.html)를 참고하세요.

    -   `/proc/sys/kernel/kptr_restrict`의 값이 1일 때 `/proc`과 다른 인터페이스를 통해 노출되는 커널 주소를 봅니다. ([proc(5)](proc.5.md)의 `kptr_restrict` 설명을 참고하세요.)

-   `CAP_WAKE_ALARM`(Linux 3.0부터)

    시스템을 깨우는 무언가를 트리거합니다(`CLOCK_REALTIME_ALARM`과 `CLOCK_BOOTTIME_ALARM` 타이머를 설정합니다).

### 과거와 현재의 구현

기능 권한을 완전히 구현하려면 다음이 필요합니다.

1.  특권이 필요한 모든 작업에 대해, 커널은 스레드의 유효 집합에 필요한 기능 권한이 있는지 검사해야 합니다.

2.  커널은 스레드의 기능 권한 집합을 변경하고 가져올 수 있는 시스템 콜을 제공해야 합니다.

3.  파일 시스템은 실행 파일에 기능 권한을 붙이는 것을 지원하여, 파일이 실행될 때 프로세스가 그 기능 권한을 얻게 해야 합니다.

커널 2.6.24 이전에는 이 요구 사항 중 처음 두 가지만 충족되었습니다. 커널 2.6.24부터는 세 가지 요구 사항이 모두 충족됩니다.

### 커널 개발자를 위한 참고 사항

기능 권한으로 관리해야 하는 새 커널 기능을 추가할 때는 다음 사항을 고려하세요.

-   기능 권한의 목표는 슈퍼유저의 힘을 조각으로 나누어, 하나 이상의 기능 권한이 있는 프로그램이 침해되더라도 시스템에 피해를 줄 수 있는 힘이 같은 프로그램을 root 특권으로 실행할 때보다 작아지게 하는 것입니다.

-   새 기능을 위해 새 기능 권한을 만들거나, 기존 기능 권한 중 하나에 그 기능을 연관시키는 방법 중에서 선택할 수 있습니다. 기능 권한 집합을 관리할 수 있는 크기로 유지하려면, 전자를 택해야 할 강력한 이유가 없는 한 후자가 더 좋습니다. (기술적인 제한도 있습니다. 기능 권한 집합의 크기는 현재 64비트로 제한됩니다.)

-   새 기능과 연관시키기에 가장 좋은 기존 기능 권한을 결정하려면, 위의 기능 권한 목록을 검토하여 새 기능이 가장 잘 맞는 "사일로"를 찾으세요. 한 가지 접근 방법은 항상 새 기능과 함께 사용될, 기능 권한이 필요한 다른 기능이 있는지 확인하는 것입니다. 이러한 다른 기능 없이는 새 기능이 쓸모없다면, 다른 기능과 같은 기능 권한을 사용해야 합니다.

-   피할 수만 있다면 `CAP_SYS_ADMIN`을 선택하지 *마세요*! 기존 기능 권한 검사의 대다수가 이 기능 권한과 연관되어 있습니다(위의 일부 목록 참고). 이것은 "새로운 root"라고 불러도 그럴듯합니다. 한편으로는 광범위한 힘을 부여하고, 다른 한편으로는 넓은 범위 때문에 특권이 필요한 많은 프로그램이 이 기능 권한을 요구하기 때문입니다. 문제를 더 악화시키지 마세요. `CAP_SYS_ADMIN`과 연관되어야 하는 새 기능은 그 사일로의 기존 용도와 *밀접하게* 일치하는 기능뿐입니다.

-   기능을 위해 정말로 새 기능 권한을 만들어야 한다고 판단했다면, "일회용" 기능 권한으로 만들거나 그렇게 이름 짓지 마세요. 예를 들어 매우 특수한 `CAP_SYS_PACCT`를 추가한 것은 아마도 실수였을 것입니다. 대신 새 기능 권한을 관련된 다른 미래의 사용 사례가 들어갈 수 있는 더 넓은 사일로로 파악하고 이름을 지으려고 노력하세요.

### 스레드 기능 권한 집합

각 스레드에는 위의 기능 권한이 0개 이상 들어 있는 다음 기능 권한 집합이 있습니다.

-   *허용(Permitted)*

    스레드가 가질 수 있는 유효 기능 권한을 제한하는 상위 집합입니다. 유효 집합에 `CAP_SETPCAP` 기능 권한이 없는 스레드가 상속 가능 집합에 추가할 수 있는 기능 권한을 제한하는 상위 집합이기도 합니다.

    스레드가 허용 집합에서 기능 권한을 제거하면 그 기능 권한을 다시 얻을 수 없습니다(set-user-ID-root 프로그램이나, 연관된 파일 기능 권한이 그 기능 권한을 부여하는 프로그램을 [execve(2)](execve.2.md)하지 않는 한).

-   *상속 가능(Inheritable)*

    [execve(2)](execve.2.md)를 거쳐도 유지되는 기능 권한의 집합입니다. 상속 가능 기능 권한은 어떤 프로그램을 실행하더라도 상속 가능한 상태로 남으며, 파일 상속 가능 집합에 해당 비트가 설정된 프로그램을 실행하면 허용 집합에 추가됩니다.

    root가 아닌 사용자로 실행할 때 상속 가능 기능 권한은 일반적으로 [execve(2)](execve.2.md)를 거치면서 유지되지 않으므로, 높은 기능 권한으로 보조 프로그램을 실행하려는 애플리케이션은 아래에서 설명하는 앰비언트 기능 권한의 사용을 고려해야 합니다.

-   *유효(Effective)*

    커널이 스레드에 대한 권한 검사를 수행하는 데 사용하는 기능 권한의 집합입니다.

-   *경계(Bounding)*(Linux 2.6.25부터 스레드별)

    기능 권한 경계 집합은 [execve(2)](execve.2.md) 중에 얻는 기능 권한을 제한하는 데 사용할 수 있는 메커니즘입니다.

    Linux 2.6.25부터 이는 스레드별 기능 권한 집합입니다. 이전 커널에서 기능 권한 경계 집합은 시스템의 모든 스레드가 공유하는 시스템 전체 속성이었습니다.

    기능 권한 경계 집합에 대한 자세한 내용은 아래를 참고하세요.

-   *앰비언트(Ambient)*(Linux 4.3부터)

    특권이 없는 프로그램의 [execve(2)](execve.2.md)를 거쳐도 유지되는 기능 권한의 집합입니다. 앰비언트 기능 권한 집합은 허용되면서 상속 가능하지 않은 기능 권한은 결코 앰비언트가 될 수 없다는 불변 조건을 따릅니다.

    앰비언트 기능 권한 집합은 [prctl(2)](https://man7.org/linux/man-pages/man2/prctl.2.html)을 사용해 직접 수정할 수 있습니다. 해당하는 허용 기능 권한이나 상속 가능 기능 권한 중 하나가 낮아지면 앰비언트 기능 권한도 자동으로 낮아집니다.

    set-user-ID나 set-group-ID 비트 때문에 UID나 GID를 변경하는 프로그램을 실행하거나, 파일 기능 권한이 하나라도 설정된 프로그램을 실행하면 앰비언트 집합이 지워집니다. 앰비언트 기능 권한은 [execve(2)](execve.2.md)가 호출될 때 허용 집합에 추가되고 유효 집합에 할당됩니다. [execve(2)](execve.2.md) 중에 앰비언트 기능 권한 때문에 프로세스의 허용 및 유효 기능 권한이 늘어나더라도, [ld.so(8)](https://man7.org/linux/man-pages/man8/ld.so.8.html)에 설명된 보안 실행 모드는 트리거되지 않습니다.

[fork(2)](fork.2.md)로 만들어진 자식은 부모의 기능 권한 집합의 사본을 상속합니다. [execve(2)](execve.2.md) 중의 기능 권한 처리에 대한 설명은 아래를 참고하세요.

스레드는 [capset(2)](https://man7.org/linux/man-pages/man2/capset.2.html)을 사용해 자신의 기능 권한 집합을 조작할 수 있습니다(아래 참고).

Linux 3.2부터 `/proc/sys/kernel/cap_last_cap` 파일은 실행 중인 커널이 지원하는 가장 높은 기능 권한의 숫자 값을 노출합니다. 이를 사용해 기능 권한 집합에 설정할 수 있는 가장 높은 비트를 알아낼 수 있습니다.

### 파일 기능 권한

커널 2.6.24부터 커널은 [setcap(8)](https://man7.org/linux/man-pages/man8/setcap.8.html)을 사용해 기능 권한 집합을 실행 파일과 연관시키는 것을 지원합니다. 파일 기능 권한 집합은 `security.capability`라는 확장 속성([setxattr(2)](https://man7.org/linux/man-pages/man2/setxattr.2.html)과 [xattr(7)](https://man7.org/linux/man-pages/man7/xattr.7.html) 참고)에 저장됩니다. 이 확장 속성에 쓰려면 `CAP_SETFCAP` 기능 권한이 필요합니다. 파일 기능 권한 집합은 스레드의 기능 권한 집합과 함께 [execve(2)](execve.2.md) 이후 스레드의 기능 권한을 결정합니다.

세 가지 파일 기능 권한 집합은 다음과 같습니다.

-   *허용(Permitted)*(이전에는 *강제*(forced)라고 함):

    이 기능 권한은 스레드의 상속 가능 기능 권한과 관계없이 스레드에 자동으로 허용됩니다.

-   *상속 가능(Inheritable)*(이전에는 *허가*(allowed)라고 함):

    이 집합은 스레드의 상속 가능 집합과 AND 연산되어, [execve(2)](execve.2.md) 이후 스레드의 허용 집합에서 어떤 상속 가능 기능 권한이 활성화되는지 결정합니다.

-   *유효(Effective)*:

    이것은 집합이 아니라 단일 비트입니다. 이 비트가 설정되어 있으면 [execve(2)](execve.2.md) 중에 스레드의 새 허용 기능 권한이 모두 유효 집합에서도 올라갑니다. 이 비트가 설정되어 있지 않으면 [execve(2)](execve.2.md) 이후 새 허용 기능 권한은 어느 것도 새 유효 집합에 들어가지 않습니다.

    파일 유효 기능 권한 비트를 활성화한다는 것은, [execve(2)](execve.2.md) 중에 스레드가 해당 허용 기능 권한을 얻게 하는(아래에서 설명하는 변환 규칙 참고) 모든 파일 허용 또는 상속 가능 기능 권한이 유효 집합에서도 그 기능 권한을 얻게 한다는 의미입니다. 따라서 파일에 기능 권한을 할당할 때([setcap(8)](https://man7.org/linux/man-pages/man8/setcap.8.html), [cap_set_file(3)](https://man7.org/linux/man-pages/man3/cap_set_file.3.html), [cap_set_fd(3)](https://man7.org/linux/man-pages/man3/cap_set_fd.3.html)), 어떤 기능 권한에 대해 유효 플래그를 활성화하도록 지정하면, 해당하는 허용 또는 상속 가능 플래그가 활성화된 다른 모든 기능 권한에 대해서도 유효 플래그를 활성화하도록 지정해야 합니다.

### 파일 기능 권한 확장 속성의 버전 관리

확장성을 위해 커널은 파일 기능 권한을 구현하는 데 사용하는 `security.capability` 확장 속성 안에 버전 번호를 인코딩하는 방식을 지원합니다. 이 버전 번호는 구현 내부의 것이며 사용자 공간 애플리케이션에 직접 보이지 않습니다. 지금까지 다음 버전이 지원됩니다.

-   `VFS_CAP_REVISION_1`

    최초의 파일 기능 권한 구현으로, 파일 기능 권한에 32비트 마스크를 지원했습니다.

-   `VFS_CAP_REVISION_2`(Linux 2.6.25부터)

    이 버전은 크기가 64비트인 파일 기능 권한 마스크를 허용하며, 지원되는 기능 권한의 수가 32개를 넘어서면서 필요해졌습니다. 커널은 32비트 버전 1 기능 권한 마스크가 있는 파일의 실행을 투명하게 계속 지원하지만, 이전에 기능 권한이 없던 파일에 기능 권한을 추가하거나 기존 파일의 기능 권한을 수정할 때는 자동으로 버전 2 방식(또는 아래에서 설명하는 것처럼 버전 3 방식)을 사용합니다.

-   `VFS_CAP_REVISION_3`(Linux 4.14부터)

    버전 3 파일 기능 권한은 (아래에서 설명하는) 네임스페이스화된 파일 기능 권한을 지원하기 위해 제공됩니다.

    버전 2 파일 기능 권한과 마찬가지로 버전 3 기능 권한 마스크의 크기는 64비트입니다. 하지만 여기에 더해 네임스페이스의 root 사용자 ID가 `security.capability` 확장 속성에 인코딩됩니다. (네임스페이스의 root 사용자 ID는 그 네임스페이스 안의 사용자 ID 0이 초기 사용자 네임스페이스에서 매핑되는 값입니다.)

    버전 3 파일 기능 권한은 버전 2 기능 권한과 공존하도록 설계되었습니다. 즉, 최신 Linux 시스템에는 버전 2 기능 권한이 있는 파일과 버전 3 기능 권한이 있는 파일이 함께 있을 수 있습니다.

Linux 4.14 이전에는 파일에 붙일 수 있는 파일 기능 권한 확장 속성의 종류가 `VFS_CAP_REVISION_2` 속성뿐이었습니다. Linux 4.14부터 파일에 붙는 `security.capability` 확장 속성의 버전은 속성이 만들어진 상황에 따라 달라집니다.

Linux 4.14부터 다음 두 조건이 모두 참이면 `security.capability` 확장 속성은 자동으로 버전 3(`VFS_CAP_REVISION_3`) 속성으로 만들어지거나 변환됩니다.

1.  속성을 쓰는 스레드가 초기 사용자 네임스페이스가 아닌 사용자 네임스페이스에 있습니다. (더 정확히는, 스레드가 기반 파일 시스템이 마운트된 사용자 네임스페이스와 다른 사용자 네임스페이스에 있습니다.)

2.  스레드가 파일 아이노드에 대해 `CAP_SETFCAP` 기능 권한을 가지고 있습니다. 이는 (a) 스레드가 자신의 사용자 네임스페이스에서 `CAP_SETFCAP` 기능 권한을 가지고 있고, (b) 파일 아이노드의 UID와 GID가 쓰는 쪽의 사용자 네임스페이스에 매핑되어 있다는 의미입니다.

`VFS_CAP_REVISION_3` `security.capability` 확장 속성이 만들어지면, 만드는 스레드의 사용자 네임스페이스의 root 사용자 ID가 확장 속성에 저장됩니다.

반면 기반 파일 시스템이 마운트된 네임스페이스(보통 초기 사용자 네임스페이스를 의미함)에 있는 특권(`CAP_SETFCAP`) 스레드에서 `security.capability` 확장 속성을 만들거나 수정하면, 자동으로 버전 2(`VFS_CAP_REVISION_2`) 속성이 만들어집니다.

버전 3 `security.capability` 확장 속성은 자동으로 만들어진다는 점에 유의하세요. 즉, 사용자 공간 애플리케이션이 버전 2 형식으로 `security.capability` 속성을 쓰면([setxattr(2)](https://man7.org/linux/man-pages/man2/setxattr.2.html)), 속성이 위에서 설명한 상황에서 만들어지는 경우 커널이 자동으로 버전 3 속성을 만듭니다. 마찬가지로 root 사용자 ID가 만든 사용자 네임스페이스(또는 그 사용자 네임스페이스의 자손) 안에 있는 프로세스가 버전 3 `security.capability` 속성을 가져오면([getxattr(2)](https://man7.org/linux/man-pages/man2/getxattr.2.html)), 반환되는 속성은 (자동으로) 버전 2 속성으로 보이도록 단순화됩니다(즉, 반환되는 값은 버전 2 속성의 크기이며 root 사용자 ID를 포함하지 않습니다). 이러한 자동 변환 덕분에, 사용자 공간 도구(예: [setcap(1)](https://man7.org/linux/man-pages/man1/setcap.1.html)과 [getcap(1)](https://man7.org/linux/man-pages/man1/getcap.1.html))를 사용해 버전 3 `security.capability` 속성을 만들고 가져오는 데 도구를 변경할 필요가 없습니다.

파일에는 버전 2나 버전 3 `security.capability` 확장 속성 중 하나가 연관될 수 있지만 둘 다 연관될 수는 없다는 점에 유의하세요. `security.capability` 확장 속성을 만들거나 수정하면, 확장 속성이 만들어지거나 수정되는 상황에 따라 버전이 자동으로 수정됩니다.

### execve() 중의 기능 권한 변환

[execve(2)](execve.2.md) 중에 커널은 다음 알고리즘을 사용해 프로세스의 새 기능 권한을 계산합니다.

```text
P'(ambient)     = (file is privileged) ? 0 : P(ambient)

P'(permitted)   = (P(inheritable) & F(inheritable)) |
                  (F(permitted) & P(bounding)) | P'(ambient)

P'(effective)   = F(effective) ? P'(permitted) : P'(ambient)

P'(inheritable) = P(inheritable)    [i.e., unchanged]

P'(bounding)    = P(bounding)       [i.e., unchanged]
```

각 항목의 의미는 다음과 같습니다.

-   P()

    [execve(2)](execve.2.md) 이전의 스레드 기능 권한 집합 값을 나타냅니다.

-   P'()

    [execve(2)](execve.2.md) 이후의 스레드 기능 권한 집합 값을 나타냅니다.

-   F()

    파일 기능 권한 집합을 나타냅니다.

위의 기능 권한 변환 규칙과 관련하여 다음 세부 사항에 유의하세요.

-   앰비언트 기능 권한 집합은 Linux 4.3부터만 존재합니다. [execve(2)](execve.2.md) 중에 앰비언트 집합의 변환을 결정할 때, 특권 파일은 기능 권한이 있거나 set-user-ID 또는 set-group-ID 비트가 설정된 파일입니다.

-   Linux 2.6.25 이전에 경계 집합은 모든 스레드가 공유하는 시스템 전체 속성이었습니다. 위에서 `P(bounding)`에 대해 보인 것과 같은 방식으로, 그 시스템 전체 값을 사용해 [execve(2)](execve.2.md) 중에 새 허용 집합을 계산했습니다.

*참고*: 위에서 설명한 기능 권한 전환 중에, set-user-ID와 set-group-ID 비트가 무시되는 것과 같은 이유로 파일 기능 권한이 무시(빈 것으로 취급)될 수 있습니다. [execve(2)](execve.2.md)를 참고하세요. 커널이 `no_file_caps` 옵션으로 부팅된 경우에도 마찬가지로 파일 기능 권한이 무시됩니다.

*참고*: 위의 규칙에 따르면, 사용자 ID가 0이 아닌 프로세스가 [execve(2)](execve.2.md)를 수행하면 허용 집합과 유효 집합에 있는 모든 기능 권한이 지워집니다. 사용자 ID가 0인 프로세스가 [execve(2)](execve.2.md)를 수행할 때의 기능 권한 처리는 아래의 *기능 권한과 root의 프로그램 실행*을 참고하세요.

### 기능 권한을 인식하지 못하는 바이너리에 대한 안전 검사

기능 권한을 인식하지 못하는(capability-dumb) 바이너리는 파일 기능 권한을 갖도록 표시되었지만, 기능 권한을 조작하는 데 [libcap(3)](https://man7.org/linux/man-pages/man3/libcap.3.html) API를 사용하도록 변환되지 않은 애플리케이션입니다. (즉, 파일 기능 권한을 사용하도록 전환되었지만 기능 권한을 이해하도록 코드가 수정되지 않은 전통적인 set-user-ID-root 프로그램입니다.) 이러한 애플리케이션의 경우 파일에 유효 기능 권한 비트가 설정되어, 파일을 실행할 때 파일 허용 기능 권한이 프로세스 유효 집합에서 자동으로 활성화됩니다. 커널은 여기서 설명하는 검사를 위해, 유효 기능 권한 비트가 설정된 파일을 기능 권한을 인식하지 못하는 파일로 봅니다.

기능 권한을 인식하지 못하는 바이너리를 실행할 때, 커널은 위에서 설명한 기능 권한 변환이 수행된 후 프로세스가 파일 허용 집합에 지정된 모든 허용 기능 권한을 얻었는지 검사합니다. (이것이 *이루어지지 않을* 수 있는 전형적인 이유는 기능 권한 경계 집합이 파일 허용 집합의 일부 기능 권한을 가렸기 때문입니다.) 프로세스가 파일 허용 기능 권한 전체를 얻지 못했으면 [execve(2)](execve.2.md)는 `EPERM` 오류로 실패합니다. 이는 기능 권한을 인식하지 못하는 애플리케이션이 필요한 것보다 적은 특권으로 실행될 때 생길 수 있는 보안 위험을 막습니다. 정의상 이 애플리케이션은 [libcap(3)](https://man7.org/linux/man-pages/man3/libcap.3.html) API를 사용하지 않으므로 스스로 이 문제를 인식할 수 없다는 점에 유의하세요.

### 기능 권한과 root의 프로그램 실행

전통적인 UNIX 의미를 반영하기 위해, 커널은 UID가 0(root)인 프로세스가 프로그램을 실행할 때와 set-user-ID-root 프로그램이 실행될 때 파일 기능 권한을 특별하게 처리합니다.

바이너리의 set-user-ID 모드 비트가 트리거한 프로세스 유효 ID의 변경(예: set-user-ID-root 프로그램이 실행되어 유효 사용자 ID를 0(root)으로 전환)을 수행한 후, 커널은 파일 기능 권한 집합을 다음과 같이 계산합니다.

1.  프로세스의 실제 또는 유효 사용자 ID가 0(root)이면 파일 상속 가능 집합과 허용 집합은 무시되고, 대신 개념적으로 모두 1인 것(즉, 모든 기능 권한이 활성화된 것)으로 간주됩니다. (이 동작에는 한 가지 예외가 있으며, 아래의 *파일 기능 권한이 있는 set-user-ID-root 프로그램*에서 설명합니다.)

2.  프로세스의 유효 사용자 ID가 0(root)이거나 파일 유효 비트가 실제로 활성화되어 있으면, 파일 유효 비트는 개념적으로 1(활성화됨)로 정의됩니다.

그런 다음 파일의 기능 권한 집합에 대한 이 개념적인 값을 위에서 설명한 대로 사용하여, [execve(2)](execve.2.md) 중의 프로세스 기능 권한 변환을 계산합니다.

따라서 UID가 0이 아닌 프로세스가 기능 권한이 붙어 있지 않은 set-user-ID-root 프로그램을 [execve(2)](execve.2.md)하거나, 실제 및 유효 UID가 0인 프로세스가 프로그램을 [execve(2)](execve.2.md)하면, 프로세스의 새 허용 기능 권한 계산은 다음과 같이 단순해집니다.

```text
P'(permitted)   = P(inheritable) | P(bounding)

P'(effective)   = P'(permitted)
```

결과적으로 프로세스는 기능 권한 경계 집합이 가린 것을 제외한 모든 기능 권한을 허용 및 유효 기능 권한 집합에 얻습니다. (P'(permitted)의 계산에서 P'(ambient) 항은 정의상 P(inheritable)의 진부분집합이므로 단순화하여 없앨 수 있습니다.)

이 하위 절에서 설명한 사용자 ID 0(root)의 특별한 처리는 아래에서 설명하는 securebits 메커니즘을 사용해 비활성화할 수 있습니다.

### 파일 기능 권한이 있는 set-user-ID-root 프로그램

*기능 권한과 root의 프로그램 실행*에서 설명한 동작에는 한 가지 예외가 있습니다. (a) 실행되는 바이너리에 기능 권한이 붙어 있고 (b) 프로세스의 실제 사용자 ID가 0(root)이 *아니며* (c) 프로세스의 유효 사용자 ID가 0(root)*이면*, 파일 기능 권한 비트가 존중됩니다(즉, 개념적으로 모두 1인 것으로 간주되지 않습니다). 이 상황이 발생하는 일반적인 경우는 파일 기능 권한도 있는 set-UID-root 프로그램을 실행할 때입니다. 이러한 프로그램이 실행되면 프로세스는 프로그램이 부여한 기능 권한만 얻습니다(즉, 연관된 파일 기능 권한이 없는 set-user-ID-root 프로그램을 실행할 때처럼 모든 기능 권한을 얻지 않습니다).

프로그램 파일에 빈 기능 권한 집합을 할당할 수 있으므로, 프로그램을 실행하는 프로세스의 유효 및 저장된 set-user-ID를 0으로 변경하지만 그 프로세스에 어떤 기능 권한도 부여하지 않는 set-user-ID-root 프로그램을 만들 수 있다는 점에 유의하세요.

### 기능 권한 경계 집합

기능 권한 경계 집합은 [execve(2)](execve.2.md) 중에 얻을 수 있는 기능 권한을 제한하는 데 사용할 수 있는 보안 메커니즘입니다. 경계 집합은 다음과 같은 방식으로 사용됩니다.

-   [execve(2)](execve.2.md) 중에 기능 권한 경계 집합은 파일 허용 기능 권한 집합과 AND 연산되고, 이 연산의 결과가 스레드의 허용 기능 권한 집합에 할당됩니다. 따라서 기능 권한 경계 집합은 실행 파일이 부여할 수 있는 허용 기능 권한에 제한을 둡니다.

-   (Linux 2.6.25부터) 기능 권한 경계 집합은 스레드가 [capset(2)](https://man7.org/linux/man-pages/man2/capset.2.html)을 사용해 상속 가능 집합에 추가할 수 있는 기능 권한을 제한하는 상위 집합 역할을 합니다. 이는 기능 권한이 경계 집합에 없으면, 허용 기능 권한에 있더라도 스레드가 그 기능 권한을 상속 가능 집합에 추가할 수 없으며, 따라서 상속 가능 집합에 그 기능 권한이 있는 파일을 [execve(2)](execve.2.md)할 때 허용 집합에 그 기능 권한을 유지할 수 없다는 의미입니다.

경계 집합은 파일 허용 기능 권한을 가리지만 상속 가능 기능 권한은 가리지 않는다는 점에 유의하세요. 스레드가 경계 집합에 없는 기능 권한을 상속 가능 집합에 유지하고 있으면, 상속 가능 집합에 그 기능 권한이 있는 파일을 실행하여 여전히 허용 집합에 그 기능 권한을 얻을 수 있습니다.

커널 버전에 따라 기능 권한 경계 집합은 시스템 전체 속성이거나 프로세스별 속성입니다.

**Linux 2.6.25 이후의 기능 권한 경계 집합**

Linux 2.6.25부터 *기능 권한 경계 집합*은 스레드별 속성입니다. (아래에서 설명하는 시스템 전체 기능 권한 경계 집합은 더 이상 존재하지 않습니다.)

경계 집합은 [fork(2)](fork.2.md)할 때 스레드의 부모로부터 상속되며, [execve(2)](execve.2.md)를 거쳐도 유지됩니다.

스레드는 `CAP_SETPCAP` 기능 권한이 있으면 [prctl(2)](https://man7.org/linux/man-pages/man2/prctl.2.html) `PR_CAPBSET_DROP` 작업을 사용해 기능 권한 경계 집합에서 기능 권한을 제거할 수 있습니다. 경계 집합에서 기능 권한을 제거하면 그 집합에 복원할 수 없습니다. 스레드는 [prctl(2)](https://man7.org/linux/man-pages/man2/prctl.2.html) `PR_CAPBSET_READ` 작업을 사용해 기능 권한이 경계 집합에 있는지 알아낼 수 있습니다.

경계 집합에서 기능 권한을 제거하는 것은 파일 기능 권한이 커널에 컴파일되어 있을 때만 지원됩니다. Linux 2.6.33 이전 커널에서 파일 기능 권한은 `CONFIG_SECURITY_FILE_CAPABILITIES` 옵션으로 구성할 수 있는 선택적 기능이었습니다. Linux 2.6.33부터 이 구성 옵션은 제거되었으며 파일 기능 권한은 항상 커널의 일부입니다. 파일 기능 권한이 커널에 컴파일되어 있으면 `init` 프로세스(모든 프로세스의 조상)는 전체 경계 집합으로 시작합니다. 파일 기능 권한이 커널에 컴파일되어 있지 않으면 `init`은 전체 경계 집합에서 `CAP_SETPCAP`을 뺀 집합으로 시작합니다. 파일 기능 권한이 없을 때는 이 기능 권한의 의미가 다르기 때문입니다.

경계 집합에서 기능 권한을 제거해도 스레드의 상속 가능 집합에서는 제거되지 않습니다. 하지만 이후에 그 기능 권한이 스레드의 상속 가능 집합에 다시 추가되는 것을 막습니다.

**Linux 2.6.25 이전의 기능 권한 경계 집합**

2.6.25 이전 커널에서 기능 권한 경계 집합은 시스템의 모든 스레드에 영향을 주는 시스템 전체 속성입니다. 경계 집합은 `/proc/sys/kernel/cap-bound` 파일을 통해 접근할 수 있습니다. (혼란스럽게도 이 비트 마스크 매개변수는 `/proc/sys/kernel/cap-bound`에서 부호 있는 10진수로 표현됩니다.)

`init` 프로세스만 기능 권한 경계 집합에 기능 권한을 설정할 수 있습니다. 그 밖에 슈퍼유저(더 정확히는 `CAP_SYS_MODULE` 기능 권한이 있는 프로세스)는 이 집합에서 기능 권한을 지울 수만 있습니다.

표준 시스템에서 기능 권한 경계 집합은 항상 `CAP_SETPCAP` 기능 권한을 가립니다. 이 제한을 없애려면(위험합니다!) `include/linux/capability.h`에서 `CAP_INIT_EFF_SET`의 정의를 수정하고 커널을 다시 빌드하세요.

시스템 전체 기능 권한 경계 집합 기능은 커널 버전 2.2.11부터 Linux에 추가되었습니다.

### 사용자 ID 변경이 기능 권한에 미치는 영향

0과 0이 아닌 사용자 ID 사이의 전환에 대한 전통적인 의미를 유지하기 위해, 커널은 ([setuid(2)](https://man7.org/linux/man-pages/man2/setuid.2.html), [setresuid(2)](https://man7.org/linux/man-pages/man2/setresuid.2.html) 등을 사용해) 스레드의 실제, 유효, 저장된 set, 파일 시스템 사용자 ID가 변경될 때 스레드의 기능 권한 집합을 다음과 같이 변경합니다.

1.  이전에 실제, 유효, 저장된 set 사용자 ID 중 하나 이상이 0이었고, UID 변경의 결과로 이 ID가 모두 0이 아닌 값을 가지면, 허용, 유효, 앰비언트 기능 권한 집합에서 모든 기능 권한이 지워집니다.

2.  유효 사용자 ID가 0에서 0이 아닌 값으로 변경되면 유효 집합에서 모든 기능 권한이 지워집니다.

3.  유효 사용자 ID가 0이 아닌 값에서 0으로 변경되면 허용 집합이 유효 집합으로 복사됩니다.

4.  파일 시스템 사용자 ID가 0에서 0이 아닌 값으로 변경되면([setfsuid(2)](https://man7.org/linux/man-pages/man2/setfsuid.2.html) 참고), 유효 집합에서 다음 기능 권한이 지워집니다. `CAP_CHOWN`, `CAP_DAC_OVERRIDE`, `CAP_DAC_READ_SEARCH`, `CAP_FOWNER`, `CAP_FSETID`, `CAP_LINUX_IMMUTABLE`(Linux 2.6.30부터), `CAP_MAC_OVERRIDE`, `CAP_MKNOD`(Linux 2.6.30부터). 파일 시스템 UID가 0이 아닌 값에서 0으로 변경되면, 이 기능 권한 중 허용 집합에서 활성화된 것이 유효 집합에서도 활성화됩니다.

사용자 ID 중 하나 이상의 값이 0인 스레드가 모든 사용자 ID를 0이 아닌 값으로 재설정할 때 허용 기능 권한 집합이 지워지지 않게 하려면, 아래에서 설명하는 `SECBIT_KEEP_CAPS` securebits 플래그를 사용하면 됩니다.

### 프로그램으로 기능 권한 집합 조정하기

스레드는 [capget(2)](https://man7.org/linux/man-pages/man2/capget.2.html)과 [capset(2)](https://man7.org/linux/man-pages/man2/capset.2.html) 시스템 콜을 사용해 허용, 유효, 상속 가능 기능 권한 집합을 가져오고 변경할 수 있습니다. 하지만 이 목적에는 *libcap* 패키지에서 제공하는 [cap_get_proc(3)](https://man7.org/linux/man-pages/man3/cap_get_proc.3.html)과 [cap_set_proc(3)](https://man7.org/linux/man-pages/man3/cap_set_proc.3.html)을 사용하는 것이 선호됩니다. 스레드 기능 권한 집합의 변경에는 다음 규칙이 적용됩니다.

1.  호출자에게 `CAP_SETPCAP` 기능 권한이 없으면, 새 상속 가능 집합은 기존 상속 가능 집합과 허용 집합을 합한 집합의 부분 집합이어야 합니다.

2.  (Linux 2.6.25부터) 새 상속 가능 집합은 기존 상속 가능 집합과 기능 권한 경계 집합을 합한 집합의 부분 집합이어야 합니다.

3.  새 허용 집합은 기존 허용 집합의 부분 집합이어야 합니다(즉, 스레드가 현재 가지고 있지 않은 허용 기능 권한은 얻을 수 없습니다).

4.  새 유효 집합은 새 허용 집합의 부분 집합이어야 합니다.

### securebits 플래그: 기능 권한만 사용하는 환경 만들기

커널 2.6.26부터, 파일 기능 권한이 활성화된 커널에서 Linux는 UID 0(`root`)에 대한 기능 권한의 특별한 처리를 비활성화하는 데 사용할 수 있는 스레드별 *securebits* 플래그 집합을 구현합니다. 플래그는 다음과 같습니다.

-   `SECBIT_KEEP_CAPS`

    이 플래그를 설정하면, 하나 이상의 UID가 0인 스레드가 모든 UID를 0이 아닌 값으로 전환할 때 허용 집합의 기능 권한을 유지할 수 있습니다. 이 플래그가 설정되어 있지 않으면 그러한 UID 전환으로 스레드는 모든 허용 기능 권한을 잃습니다. 이 플래그는 [execve(2)](execve.2.md)할 때 항상 지워집니다.

    `SECBIT_KEEP_CAPS` 플래그가 설정되어 있더라도, 스레드가 유효 UID를 0이 아닌 값으로 전환하면 스레드의 유효 기능 권한은 지워진다는 점에 유의하세요. 하지만 스레드가 이 플래그를 설정했고 유효 UID가 이미 0이 아니며, 이후 스레드가 다른 모든 UID를 0이 아닌 값으로 전환하면, 유효 기능 권한은 지워지지 않습니다.

    `SECBIT_NO_SETUID_FIXUP` 플래그가 설정되어 있으면 `SECBIT_KEEP_CAPS` 플래그의 설정은 무시됩니다. (전자의 플래그는 후자의 플래그가 내는 효과를 모두 포함하는 상위 집합을 제공합니다.)

    이 플래그는 이전의 [prctl(2)](https://man7.org/linux/man-pages/man2/prctl.2.html) `PR_SET_KEEPCAPS` 작업과 같은 기능을 제공합니다.

-   `SECBIT_NO_SETUID_FIXUP`

    이 플래그를 설정하면, 스레드의 유효 UID와 파일 시스템 UID가 0과 0이 아닌 값 사이에서 전환될 때 커널이 프로세스의 허용, 유효, 앰비언트 기능 권한 집합을 조정하지 않습니다. (*사용자 ID 변경이 기능 권한에 미치는 영향* 하위 절을 참고하세요.)

-   `SECBIT_NOROOT`

    이 비트가 설정되어 있으면, set-user-ID-root 프로그램이 실행되거나 유효 또는 실제 UID가 0인 프로세스가 [execve(2)](execve.2.md)를 호출할 때 커널이 기능 권한을 부여하지 않습니다. (*기능 권한과 root의 프로그램 실행* 하위 절을 참고하세요.)

-   `SECBIT_NO_CAP_AMBIENT_RAISE`

    이 플래그를 설정하면 [prctl(2)](https://man7.org/linux/man-pages/man2/prctl.2.html) `PR_CAP_AMBIENT_RAISE` 작업으로 앰비언트 기능 권한을 올릴 수 없습니다.

위의 각 "기본" 플래그에는 대응하는 "잠금" 플래그가 있습니다. "잠금" 플래그를 설정하면 되돌릴 수 없으며, 해당 "기본" 플래그를 더 이상 변경하지 못하게 하는 효과가 있습니다. 잠금 플래그는 `SECBIT_KEEP_CAPS_LOCKED`, `SECBIT_NO_SETUID_FIXUP_LOCKED`, `SECBIT_NOROOT_LOCKED`, `SECBIT_NO_CAP_AMBIENT_RAISE_LOCKED`입니다.

*securebits* 플래그는 [prctl(2)](https://man7.org/linux/man-pages/man2/prctl.2.html) `PR_SET_SECUREBITS`와 `PR_GET_SECUREBITS` 작업을 사용해 수정하고 가져올 수 있습니다. 플래그를 수정하려면 `CAP_SETPCAP` 기능 권한이 필요합니다. `SECBIT_*` 상수는 `<linux/securebits.h>` 헤더 파일을 포함한 후에만 사용할 수 있다는 점에 유의하세요.

*securebits* 플래그는 자식 프로세스에 상속됩니다. [execve(2)](execve.2.md) 중에는 항상 지워지는 `SECBIT_KEEP_CAPS`를 제외한 모든 플래그가 유지됩니다.

애플리케이션은 다음 호출을 사용해, 연관된 파일 기능 권한이 있는 프로그램을 실행하는 것이 기능 권한을 얻는 유일한 방법인 환경에 자신과 모든 자손을 가둘 수 있습니다.

```c
prctl(PR_SET_SECUREBITS,
        /* SECBIT_KEEP_CAPS off */
        SECBIT_KEEP_CAPS_LOCKED |
        SECBIT_NO_SETUID_FIXUP |
        SECBIT_NO_SETUID_FIXUP_LOCKED |
        SECBIT_NOROOT |
        SECBIT_NOROOT_LOCKED);
        /* Setting/locking SECBIT_NO_CAP_AMBIENT_RAISE
           is not required */
```

### 사용자 네임스페이스별 "set-user-ID-root" 프로그램

UID가 사용자 네임스페이스를 만든 UID와 일치하는 set-user-ID 프로그램은, 그 네임스페이스나 자손 사용자 네임스페이스 안의 어떤 프로세스가 실행하더라도 프로세스의 허용 집합과 유효 집합에 기능 권한을 부여합니다.

[execve(2)](execve.2.md) 중의 프로세스 기능 권한 변환에 관한 규칙은 *execve() 중의 기능 권한 변환*과 *기능 권한과 root의 프로그램 실행* 하위 절에서 설명한 것과 정확히 같습니다. 차이점은 후자의 하위 절에서 "root"가 사용자 네임스페이스를 만든 쪽의 UID라는 것입니다.

### 네임스페이스화된 파일 기능 권한

전통적인(즉, 버전 2) 파일 기능 권한은 기능 권한 마스크 집합만 바이너리 실행 파일과 연관시킵니다. 프로세스가 이러한 기능 권한이 있는 바이너리를 실행하면, 위의 "execve() 중의 기능 권한 변환"에서 설명한 규칙에 따라 (자신의 사용자 네임스페이스 안에서) 연관된 기능 권한을 얻습니다.

버전 2 파일 기능 권한은 실행하는 프로세스가 어느 사용자 네임스페이스에 있는지와 관계없이 기능 권한을 부여하므로, 특권 프로세스만 기능 권한을 파일과 연관시킬 수 있습니다. 여기서 "특권"은 파일 시스템이 마운트된 사용자 네임스페이스(보통 초기 사용자 네임스페이스)에서 `CAP_SETFCAP` 기능 권한이 있는 프로세스를 의미합니다. 이 제한 때문에 파일 기능 권한은 특정 사용 사례에서 쓸모가 없습니다. 예를 들어 사용자 네임스페이스를 사용하는 컨테이너에서는, 컨테이너 밖에서 실행되는 프로세스가 아니라 그 컨테이너 안에서 실행되는 프로세스에만 기능 권한을 부여하는 바이너리를 만들 수 있는 것이 바람직할 수 있습니다.

Linux 4.14는 이러한 사용 사례를 지원하기 위해 이른바 네임스페이스화된 파일 기능 권한을 추가했습니다. 네임스페이스화된 파일 기능 권한은 버전 3(즉, `VFS_CAP_REVISION_3`) `security.capability` 확장 속성으로 기록됩니다. 이러한 속성은 위의 "파일 기능 권한 확장 속성의 버전 관리"에서 설명한 상황에서 자동으로 만들어집니다. 버전 3 `security.capability` 확장 속성이 만들어질 때 커널은 확장 속성에 기능 권한 마스크뿐 아니라 네임스페이스 root 사용자 ID도 기록합니다.

`VFS_CAP_REVISION_2` 파일 기능 권한이 있는 바이너리와 마찬가지로, `VFS_CAP_REVISION_3` 파일 기능 권한이 있는 바이너리는 `execve()` 중에 프로세스에 기능 권한을 부여합니다. 하지만 UID 0이 확장 속성에 저장된 root 사용자 ID에 매핑되는 사용자 네임스페이스에 있는 프로세스가 바이너리를 실행하거나, 그러한 네임스페이스의 자손에 있는 프로세스가 실행하는 경우에만 기능 권한이 부여됩니다.

### 사용자 네임스페이스와의 상호작용

기능 권한과 사용자 네임스페이스의 상호작용에 대한 자세한 내용은 [user_namespaces(7)](https://man7.org/linux/man-pages/man7/user_namespaces.7.html)를 참고하세요.

## 표준 준수

기능 권한을 관장하는 표준은 없지만, Linux 기능 권한 구현은 철회된 POSIX.1e 초안 표준에 기반합니다. <https://archive.org/details/posix_1003.1e-990310>을 참고하세요.

## 참고 사항

기능 권한이 있는 바이너리(또는 set-user-ID-root 바이너리)를 [strace(1)](https://man7.org/linux/man-pages/man1/strace.1.html)하려고 할 때 `-u <username>` 옵션이 유용할 수 있습니다. 다음과 같이 사용합니다.

```text
$ sudo strace -o trace.log -u ceci ./myprivprog
```

커널 2.5.27부터 커널 2.6.26까지 기능 권한은 선택적 커널 구성 요소였으며, `CONFIG_SECURITY_CAPABILITIES` 커널 구성 옵션으로 활성화하거나 비활성화할 수 있었습니다.

`/proc/[pid]/task/TID/status` 파일을 사용해 스레드의 기능 권한 집합을 볼 수 있습니다. `/proc/[pid]/status` 파일은 프로세스의 주 스레드의 기능 권한 집합을 보여 줍니다. Linux 3.8 이전에는 존재하지 않는 기능 권한이 이 집합에서 활성화된 것(1)으로 표시되었습니다. Linux 3.8부터 (`CAP_LAST_CAP`보다 높은) 존재하지 않는 모든 기능 권한은 비활성화된 것(0)으로 표시됩니다.

*libcap* 패키지는 [capset(2)](https://man7.org/linux/man-pages/man2/capset.2.html)과 [capget(2)](https://man7.org/linux/man-pages/man2/capget.2.html)이 제공하는 인터페이스보다 더 편리하고 변경될 가능성이 더 낮은, 기능 권한을 설정하고 가져오기 위한 루틴 모음을 제공합니다. 이 패키지는 [setcap(8)](https://man7.org/linux/man-pages/man8/setcap.8.html)과 [getcap(8)](https://man7.org/linux/man-pages/man8/getcap.8.html) 프로그램도 제공합니다. 다음에서 찾을 수 있습니다. <br><https://git.kernel.org/pub/scm/libs/libcap/libcap.git/refs/>.

커널 2.6.24 이전, 그리고 파일 기능 권한이 활성화되지 않은 경우 커널 2.6.24부터 커널 2.6.32까지에서, `CAP_SETPCAP` 기능 권한이 있는 스레드는 자신이 아닌 스레드의 기능 권한을 조작할 수 있습니다. 하지만 다음 두 경우 모두 어떤 스레드도 `CAP_SETPCAP`을 가지지 않으므로 이는 이론적으로만 가능합니다.

-   2.6.25 이전 구현에서 시스템 전체 기능 권한 경계 집합 `/proc/sys/kernel/cap-bound`는 항상 `CAP_SETPCAP` 기능 권한을 가리며, 이는 커널 소스를 수정하고 커널을 다시 빌드하지 않으면 변경할 수 없습니다.

-   파일 기능 권한이 비활성화되어 있으면(즉, 커널 `CONFIG_SECURITY_FILE_CAPABILITIES` 옵션이 비활성화되어 있으면) `init`은 프로세스별 경계 집합에서 `CAP_SETPCAP` 기능 권한이 제거된 상태로 시작하며, 그 경계 집합은 시스템에서 만들어진 다른 모든 프로세스에 상속됩니다.

## 함께 보기

[capsh(1)](https://man7.org/linux/man-pages/man1/capsh.1.html), [setpriv(1)](https://man7.org/linux/man-pages/man1/setpriv.1.html), [prctl(2)](https://man7.org/linux/man-pages/man2/prctl.2.html), [setfsuid(2)](https://man7.org/linux/man-pages/man2/setfsuid.2.html), [cap_clear(3)](https://man7.org/linux/man-pages/man3/cap_clear.3.html), [cap_copy_ext(3)](https://man7.org/linux/man-pages/man3/cap_copy_ext.3.html), [cap_from_text(3)](https://man7.org/linux/man-pages/man3/cap_from_text.3.html), [cap_get_file(3)](https://man7.org/linux/man-pages/man3/cap_get_file.3.html), [cap_get_proc(3)](https://man7.org/linux/man-pages/man3/cap_get_proc.3.html), [cap_init(3)](https://man7.org/linux/man-pages/man3/cap_init.3.html), [capgetp(3)](https://man7.org/linux/man-pages/man3/capgetp.3.html), [capsetp(3)](https://man7.org/linux/man-pages/man3/capsetp.3.html), [libcap(3)](https://man7.org/linux/man-pages/man3/libcap.3.html), [proc(5)](proc.5.md), [credentials(7)](credentials.7.md), [pthreads(7)](https://man7.org/linux/man-pages/man7/pthreads.7.html), [user_namespaces(7)](https://man7.org/linux/man-pages/man7/user_namespaces.7.html), [captest(8)](https://man7.org/linux/man-pages/man8/captest.8.html), [filecap(8)](https://man7.org/linux/man-pages/man8/filecap.8.html), [getcap(8)](https://man7.org/linux/man-pages/man8/getcap.8.html), [getpcaps(8)](https://man7.org/linux/man-pages/man8/getpcaps.8.html), [netcap(8)](https://man7.org/linux/man-pages/man8/netcap.8.html), [pscap(8)](https://man7.org/linux/man-pages/man8/pscap.8.html), [setcap(8)](https://man7.org/linux/man-pages/man8/setcap.8.html)

Linux 커널 소스 트리의 `include/linux/capability.h`

## 저작권과 라이선스

이 문서는 Linux *man-pages* 프로젝트 릴리스 5.13에 있는 페이지의 한국어 번역입니다. 다음 블록의 처음 두 줄은 페이지 날짜와 원문 주소이며, 나머지는 원문 페이지 머리에 있는 저작권 고지와 라이선스를 적힌 그대로 옮긴 것입니다.

번역본은 같은 조건으로 배포합니다. 2026-12-24에 번역자(Anthropic이 만든 AI 모델 Claude)가 이 페이지를 변경했습니다. troff를 Markdown으로 변환하고 한국어로 번역했습니다.

```text
capabilities(7) 2021-08-27
https://man7.org/linux/man-pages/man7/capabilities.7.html

Copyright (c) 2002 by Michael Kerrisk <mtk.manpages@gmail.com>

%%%LICENSE_START(VERBATIM)
Permission is granted to make and distribute verbatim copies of this
manual provided the copyright notice and this permission notice are
preserved on all copies.

Permission is granted to copy and distribute modified versions of this
manual under the conditions for verbatim copying, provided that the
entire resulting derived work is distributed under the terms of a
permission notice identical to this one.

Since the Linux kernel and libraries are constantly changing, this
manual page may be incorrect or out-of-date.  The author(s) assume no
responsibility for errors or omissions, or for damages resulting from
the use of the information contained herein.  The author(s) may not
have taken the same level of care in the production of this manual,
which is licensed free of charge, as they might when working
professionally.

Formatted or processed versions of this manual, if unaccompanied by
the source, must acknowledge the copyright and authors of this work.
%%%LICENSE_END

6 Aug 2002 - Initial Creation
Modified 2003-05-23, Michael Kerrisk, <mtk.manpages@gmail.com>
Modified 2004-05-27, Michael Kerrisk, <mtk.manpages@gmail.com>
2004-12-08, mtk Added O_NOATIME for CAP_FOWNER
2005-08-16, mtk, Added CAP_AUDIT_CONTROL and CAP_AUDIT_WRITE
2008-07-15, Serge Hallyn <serue@us.bbm.com>
    Document file capabilities, per-process capability
    bounding set, changed semantics for CAP_SETPCAP,
    and other changes in 2.6.2[45].
    Add CAP_MAC_ADMIN, CAP_MAC_OVERRIDE, CAP_SETFCAP.
2008-07-15, mtk
    Add text describing circumstances in which CAP_SETPCAP
    (theoretically) permits a thread to change the
    capability sets of another thread.
    Add section describing rules for programmatically
    adjusting thread capability sets.
    Describe rationale for capability bounding set.
    Document "securebits" flags.
    Add text noting that if we set the effective flag for one file
    capability, then we must also set the effective flag for all
    other capabilities where the permitted or inheritable bit is set.
2011-09-07, mtk/Serge hallyn: Add CAP_SYSLOG
```
