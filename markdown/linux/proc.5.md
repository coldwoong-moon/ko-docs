<!-- 원문: https://man7.org/linux/man-pages/man5/proc.5.html | Linux (man-pages) 5.13 | 라이선스: 문서별 상이 | 번역 상태: 완료 -->

# proc(5)

## 이름

proc - 프로세스 정보 의사 파일 시스템

## 설명

`proc` 파일 시스템은 커널 데이터 구조에 대한 인터페이스를 제공하는 의사 파일 시스템입니다. 보통 `/proc`에 마운트됩니다. 일반적으로 시스템이 자동으로 마운트하지만, 다음과 같은 명령을 사용해 수동으로 마운트할 수도 있습니다.

```text
mount -t proc proc /proc
```

`proc` 파일 시스템의 파일은 대부분 읽기 전용이지만, 일부 파일은 쓸 수 있어 커널 변수를 변경할 수 있습니다.

### 마운트 옵션

`proc` 파일 시스템은 다음 마운트 옵션을 지원합니다.

-   `hidepid`=*n*(Linux 3.3부터)

    이 옵션은 `/proc/[pid]` 디렉터리의 정보에 누가 접근할 수 있는지 제어합니다. 인수 *n*은 다음 값 중 하나입니다.

    -   0

        누구나 모든 `/proc/[pid]` 디렉터리에 접근할 수 있습니다. 이는 전통적인 동작이며, 이 마운트 옵션을 지정하지 않았을 때의 기본값입니다.

    -   1

        사용자는 자신의 디렉터리를 제외한 `/proc/[pid]` 디렉터리 안의 파일과 하위 디렉터리에 접근할 수 없습니다(`/proc/[pid]` 디렉터리 자체는 계속 보입니다). `/proc/[pid]/cmdline`과 `/proc/[pid]/status` 같은 민감한 파일은 이제 다른 사용자로부터 보호됩니다. 이렇게 하면 어떤 사용자가 특정 프로그램을 실행하고 있는지 알 수 없습니다(프로그램이 동작으로 스스로를 드러내지 않는 한).

    -   2

        모드 1과 같지만, 여기에 더해 다른 사용자에게 속한 `/proc/[pid]` 디렉터리가 보이지 않게 됩니다. 이는 `/proc/[pid]` 항목을 더 이상 시스템의 PID를 알아내는 데 사용할 수 없다는 의미입니다. 이는 특정 PID 값의 프로세스가 존재한다는 사실을 숨기지는 않지만(예를 들어 "kill -0 $PID" 같은 다른 방법으로 알 수 있습니다), 그렇지 않으면 `/proc/[pid]` 디렉터리에 [stat(2)](https://man7.org/linux/man-pages/man2/stat.2.html)을 사용해 알 수 있었을 프로세스의 UID와 GID를 숨깁니다. 이로써 공격자가 실행 중인 프로세스에 대한 정보를 수집하는 일(예: 어떤 데몬이 높은 특권으로 실행 중인지, 다른 사용자가 민감한 프로그램을 실행 중인지, 다른 사용자가 프로그램을 실행하고 있기는 한지 등을 알아내는 일)이 크게 어려워집니다.

-   `gid`=`gid`(Linux 3.3부터)

    `hidepid`로 금지된 프로세스 정보를 알 수 있도록 허가된 멤버가 속한 그룹의 ID를 지정합니다(즉, 이 그룹의 사용자는 `/proc`이 `hidepid=0`으로 마운트된 것처럼 동작합니다). root가 아닌 사용자를 [sudoers(5)](https://man7.org/linux/man-pages/man5/sudoers.5.html) 파일에 넣는 것 같은 방법 대신 이 그룹을 사용해야 합니다.

### 개요

`/proc` 아래에는 일반적으로 다음과 같은 파일과 하위 디렉터리 그룹이 있습니다.

-   `/proc/[pid]` 하위 디렉터리

    이 하위 디렉터리에는 각각 해당 프로세스 ID를 가진 프로세스의 정보를 노출하는 파일과 하위 디렉터리가 들어 있습니다.

    각 `/proc/[pid]` 디렉터리 아래의 *task* 하위 디렉터리에는 `task/[tid]` 형태의 하위 디렉터리가 있으며, 여기에는 프로세스에 있는 각 스레드에 대한 해당 정보가 들어 있습니다. 여기서 `tid`는 스레드의 커널 스레드 ID입니다.

    `/proc/[pid]` 하위 디렉터리는 [getdents(2)](https://man7.org/linux/man-pages/man2/getdents.2.html)로 `/proc`을 순회할 때 보입니다(따라서 [ls(1)](https://man7.org/linux/man-pages/man1/ls.1.html)를 사용해 `/proc`의 내용을 볼 때도 보입니다).

-   `/proc/[tid]` 하위 디렉터리

    이 하위 디렉터리에는 각각 해당 스레드 ID를 가진 스레드의 정보를 노출하는 파일과 하위 디렉터리가 들어 있습니다. 이 디렉터리의 내용은 해당 `/proc/[pid]/task/[tid]` 디렉터리와 같습니다.

    `/proc/[tid]` 하위 디렉터리는 [getdents(2)](https://man7.org/linux/man-pages/man2/getdents.2.html)로 `/proc`을 순회할 때 보이지 *않습니다*(따라서 [ls(1)](https://man7.org/linux/man-pages/man1/ls.1.html)를 사용해 `/proc`의 내용을 볼 때도 보이지 *않습니다*).

-   `/proc/self`

    프로세스가 이 매직 심볼릭 링크에 접근하면 프로세스 자신의 `/proc/[pid]` 디렉터리로 해석됩니다.

-   `/proc/thread-self`

    스레드가 이 매직 심볼릭 링크에 접근하면 프로세스 자신의 `/proc/self/task/[tid]` 디렉터리로 해석됩니다.

-   `/proc/[a-z]*`

    `/proc` 아래의 다른 여러 파일과 하위 디렉터리는 시스템 전체 정보를 노출합니다.

위의 모든 항목은 아래에서 더 자세히 설명합니다.

### 파일과 디렉터리

다음 목록은 `/proc` 계층 구조 아래에 있는 많은 파일과 디렉터리의 세부 정보를 제공합니다.

-   `/proc/[pid]`

    실행 중인 프로세스마다 숫자로 된 하위 디렉터리가 있으며, 하위 디렉터리의 이름은 프로세스 ID입니다. 각 `/proc/[pid]` 하위 디렉터리에는 아래에서 설명하는 의사 파일과 디렉터리가 들어 있습니다.

    각 `/proc/[pid]` 디렉터리 안의 파일은 보통 프로세스의 유효 사용자 ID와 유효 그룹 ID가 소유합니다. 하지만 보안 조치로, 프로세스의 "dumpable" 속성이 1이 아닌 값으로 설정되어 있으면 소유권은 *root:root*가 됩니다.

    Linux 4.11 이전에 *root:root*는 "전역" root 사용자 ID와 그룹 ID(즉, 초기 사용자 네임스페이스의 UID 0과 GID 0)를 의미했습니다. Linux 4.11부터는 프로세스가 초기 사용자 네임스페이스가 아닌 사용자 네임스페이스에 있고 그 네임스페이스 안의 사용자(그룹) ID 0에 대한 유효한 매핑이 있으면, `/proc/[pid]` 아래 파일의 사용자(그룹) 소유권은 대신 네임스페이스의 root 사용자(그룹) ID와 같게 됩니다. 이는 컨테이너 안에서 컨테이너 "root" 사용자에게 예상대로 동작한다는 의미입니다.

    프로세스의 "dumpable" 속성은 다음과 같은 이유로 변경될 수 있습니다.

    -   속성이 [prctl(2)](https://man7.org/linux/man-pages/man2/prctl.2.html) `PR_SET_DUMPABLE` 작업을 통해 명시적으로 설정되었습니다.

    -   [prctl(2)](https://man7.org/linux/man-pages/man2/prctl.2.html)에 설명된 이유로 속성이 `/proc/sys/fs/suid_dumpable` 파일(아래에서 설명)의 값으로 재설정되었습니다.

    "dumpable" 속성을 1로 재설정하면 `/proc/[pid]/*` 파일의 소유권이 프로세스의 유효 UID와 GID로 되돌아갑니다. 하지만 이후에 유효 UID나 GID가 수정되면 [prctl(2)](https://man7.org/linux/man-pages/man2/prctl.2.html)에 설명된 대로 "dumpable" 속성이 재설정될 수 있다는 점에 유의하세요. 따라서 프로세스의 유효 UID나 GID에 원하는 변경을 한 *후에* "dumpable" 속성을 재설정하는 것이 바람직할 수 있습니다.

-   `/proc/[pid]/attr`

    이 디렉터리의 파일은 보안 모듈을 위한 API를 제공합니다. 이 디렉터리의 내용은 보안 관련 속성을 설정하기 위해 읽고 쓸 수 있는 파일입니다. 이 디렉터리는 SELinux를 지원하기 위해 추가되었지만, API가 다른 보안 모듈을 지원할 만큼 충분히 일반적이어야 한다는 의도였습니다. 설명을 위해 SELinux가 이 파일을 사용하는 방법의 예를 아래에 제공합니다.

    이 디렉터리는 커널이 `CONFIG_SECURITY`로 구성된 경우에만 있습니다.

-   `/proc/[pid]/attr/current`(Linux 2.6.0부터)

    이 파일의 내용은 프로세스의 현재 보안 속성을 나타냅니다.

    SELinux에서 이 파일은 프로세스의 보안 컨텍스트를 가져오는 데 사용됩니다. Linux 2.6.11 이전에는 이 파일을 사용해 보안 컨텍스트를 설정할 수 없었습니다(쓰기는 항상 거부되었습니다). SELinux가 프로세스 보안 전환을 [execve(2)](execve.2.md)로 제한했기 때문입니다(아래의 `/proc/[pid]/attr/exec` 설명 참고). Linux 2.6.11부터 SELinux는 이 제한을 없애고, 정책에서 허가된 경우 이 노드에 대한 쓰기를 통한 "설정" 작업을 지원하기 시작했습니다. 하지만 이 작업은 이전 보안 컨텍스트와 새 보안 컨텍스트 사이에 원하는 분리를 유지할 것으로 신뢰할 수 있는 애플리케이션에만 적합합니다.

    Linux 2.6.28 이전에 SELinux는 다중 스레드 프로세스 안의 스레드가 이 노드를 통해 보안 컨텍스트를 설정하는 것을 허용하지 않았습니다. 같은 메모리 공간을 공유하는 스레드의 보안 컨텍스트 사이에 불일치가 생기기 때문이었습니다. Linux 2.6.28부터 SELinux는 이 제한을 없애고, 새 보안 컨텍스트가 이전 보안 컨텍스트의 경계 안에 있는 경우 다중 스레드 프로세스 안의 스레드에 대한 "설정" 작업을 지원하기 시작했습니다. 이 경계 관계는 정책에 정의되며, 새 보안 컨텍스트가 이전 보안 컨텍스트 권한의 부분 집합을 가지도록 보장합니다.

    다른 보안 모듈은 이 노드에 대한 쓰기를 통한 "설정" 작업을 지원하도록 선택할 수 있습니다.

-   `/proc/[pid]/attr/exec`(Linux 2.6.0부터)

    이 파일은 이후 [execve(2)](execve.2.md)할 때 프로세스에 할당할 속성을 나타냅니다.

    SELinux에서 이는 역할/도메인 전환을 지원하는 데 필요하며, [execve(2)](execve.2.md)는 새 보안 레이블에서 프로세스의 초기화와 상태 상속을 더 잘 제어할 수 있으므로 그러한 전환을 하기에 선호되는 지점입니다. SELinux에서 이 속성은 [execve(2)](execve.2.md)할 때 재설정되므로, 새 프로그램은 자신이 하는 [execve(2)](execve.2.md) 호출에 대해 기본 동작으로 되돌아갑니다. SELinux에서 프로세스는 자신의 `/proc/[pid]/attr/exec` 속성만 설정할 수 있습니다.

-   `/proc/[pid]/attr/fscreate`(Linux 2.6.0부터)

    이 파일은 이후의 [open(2)](open.2.md), [mkdir(2)](https://man7.org/linux/man-pages/man2/mkdir.2.html), [symlink(2)](https://man7.org/linux/man-pages/man2/symlink.2.html), [mknod(2)](https://man7.org/linux/man-pages/man2/mknod.2.html) 호출로 만들어지는 파일에 할당할 속성을 나타냅니다.

    SELinux는 이 파일을 사용해 (앞에서 언급한 시스템 콜을 사용한) 안전한 상태의 파일 생성을 지원하므로, 생성 시점과 속성이 설정되는 시점 사이에 부적절한 접근이 이루어질 위험이 없습니다. SELinux에서 이 속성은 [execve(2)](execve.2.md)할 때 재설정되므로 새 프로그램은 자신이 하는 파일 생성 호출에 대해 기본 동작으로 되돌아가지만, 명시적으로 재설정하지 않는 한 한 프로그램 안의 여러 파일 생성 호출에 걸쳐 속성이 유지됩니다. SELinux에서 프로세스는 자신의 `/proc/[pid]/attr/fscreate` 속성만 설정할 수 있습니다.

-   `/proc/[pid]/attr/keycreate`(Linux 2.6.18부터)

    프로세스가 이 파일에 보안 컨텍스트를 쓰면, 이후 만들어지는 모든 키([add_key(2)](https://man7.org/linux/man-pages/man2/add_key.2.html))에 이 컨텍스트로 레이블이 지정됩니다. 자세한 내용은 커널 소스 파일 `Documentation/security/keys/core.rst`(Linux 3.0에서 4.13 사이에서는 `Documentation/security/keys.txt`, Linux 3.0 이전에서는 `Documentation/keys.txt`)를 참고하세요.

-   `/proc/[pid]/attr/prev`(Linux 2.6.0부터)

    이 파일에는 마지막 [execve(2)](execve.2.md) 이전의 프로세스 보안 컨텍스트, 즉 `/proc/[pid]/attr/current`의 이전 값이 들어 있습니다.

-   `/proc/[pid]/attr/socketcreate`(Linux 2.6.18부터)

    프로세스가 이 파일에 보안 컨텍스트를 쓰면, 이후 만들어지는 모든 소켓에 이 컨텍스트로 레이블이 지정됩니다.

-   `/proc/[pid]/autogroup`(Linux 2.6.38부터)

    [sched(7)](https://man7.org/linux/man-pages/man7/sched.7.html)를 참고하세요.

-   `/proc/[pid]/auxv`(Linux 2.6.0부터)

    exec 시점에 프로세스에 전달된 ELF 인터프리터 정보의 내용이 들어 있습니다. 형식은 항목마다 *unsigned long* ID 하나와 *unsigned long* 값 하나입니다. 마지막 항목에는 0이 두 개 들어 있습니다. [getauxval(3)](https://man7.org/linux/man-pages/man3/getauxval.3.html)도 참고하세요.

    이 파일에 접근하는 권한은 ptrace 접근 모드 `PTRACE_MODE_READ_FSCREDS` 검사로 관리됩니다. [ptrace(2)](https://man7.org/linux/man-pages/man2/ptrace.2.html)를 참고하세요.

-   `/proc/[pid]/cgroup`(Linux 2.6.24부터)

    [cgroups(7)](cgroups.7.md)를 참고하세요.

-   `/proc/[pid]/clear_refs`(Linux 2.6.22부터)

    이 파일은 쓰기 전용 파일이며, 프로세스의 소유자만 쓸 수 있습니다.

    파일에 다음 값을 쓸 수 있습니다.

    -   1(Linux 2.6.22부터)

        프로세스와 연관된 모든 페이지의 PG_Referenced와 ACCESSED/YOUNG 비트를 재설정합니다. (커널 2.6.32 이전에는 이 파일에 0이 아닌 어떤 값을 써도 이 효과가 있었습니다.)

    -   2(Linux 2.6.32부터)

        프로세스와 연관된 모든 익명 페이지의 PG_Referenced와 ACCESSED/YOUNG 비트를 재설정합니다.

    -   3(Linux 2.6.32부터)

        프로세스와 연관된 모든 파일 매핑 페이지의 PG_Referenced와 ACCESSED/YOUNG 비트를 재설정합니다.

    PG_Referenced와 ACCESSED/YOUNG 비트를 지우면 프로세스가 메모리를 얼마나 사용하는지 대략 측정할 수 있습니다. 먼저 `/proc/[pid]/smaps`에 표시된 VMA의 "Referenced" 필드 값을 살펴보아 프로세스의 메모리 사용 규모를 파악합니다. 그런 다음 PG_Referenced와 ACCESSED/YOUNG 비트를 지우고, 일정한 측정 간격이 지난 후 "Referenced" 필드의 값을 다시 살펴보아 측정 간격 동안 프로세스의 메모리 사용 규모가 어떻게 바뀌었는지 파악합니다. 선택한 매핑 유형만 살펴보는 데 관심이 있으면 1 대신 값 2나 3을 사용할 수 있습니다.

    다른 속성에 영향을 주기 위해 추가 값을 쓸 수 있습니다.

    -   4(Linux 3.11부터)

        프로세스와 연관된 모든 페이지의 소프트 더티 비트를 지웁니다. 이는 체크포인트 복원 시스템이 (`/proc/[pid]/pagemap`과 함께) 사용하여, `/proc/[pid]/clear_refs` 파일에 쓴 이후 프로세스의 어떤 페이지가 더티 상태가 되었는지 알아냅니다.

    -   5(Linux 4.0부터)

        최대 상주 집합 크기("최고 수위")를 프로세스의 현재 상주 집합 크기 값으로 재설정합니다.

    위에 나열된 것이 아닌 값을 `/proc/[pid]/clear_refs`에 쓰면 아무 효과가 없습니다.

    `/proc/[pid]/clear_refs` 파일은 `CONFIG_PROC_PAGE_MONITOR` 커널 구성 옵션이 활성화된 경우에만 있습니다.

-   `/proc/[pid]/cmdline`

    이 읽기 전용 파일에는 프로세스가 좀비가 아닌 한 프로세스의 전체 명령줄이 들어 있습니다. 좀비인 경우에는 이 파일에 아무것도 없습니다. 즉, 이 파일을 읽으면 0개의 문자가 반환됩니다. 명령줄 인수는 이 파일에 널 바이트('\\0')로 구분된 문자열의 집합으로 나타나며, 마지막 문자열 뒤에 널 바이트가 하나 더 있습니다.

    [execve(2)](execve.2.md) 이후 프로세스가 `argv` 문자열을 수정하면 그 변경 사항이 여기에 나타납니다. 이는 `argv` 배열을 수정하는 것과 같지 않습니다.

    또한 프로세스는 `PR_SET_MM_ARG_START` 같은 [prctl(2)](https://man7.org/linux/man-pages/man2/prctl.2.html) 작업을 통해 이 파일이 가리키는 메모리 위치를 변경할 수 있습니다.

    이 파일은 프로세스가 여러분에게 보여 주고 싶어 하는 명령줄이라고 생각하세요.

-   `/proc/[pid]/comm`(Linux 2.6.33부터)

    이 파일은 프로세스의 *comm* 값, 즉 프로세스와 연관된 명령 이름을 노출합니다. 같은 프로세스의 서로 다른 스레드는 서로 다른 *comm* 값을 가질 수 있으며, 이는 `/proc/[pid]/task/[tid]/comm`으로 접근할 수 있습니다. 스레드는 `/proc/self/task/[tid]/comm` 파일에 써서 자신의 *comm* 값이나 같은 스레드 그룹에 있는 다른 스레드([clone(2)](clone.2.md)의 `CLONE_THREAD` 설명 참고)의 값을 수정할 수 있습니다. (종료 널 바이트를 포함하여) `TASK_COMM_LEN`(16)자보다 긴 문자열은 조용히 잘립니다.

    이 파일은 [prctl(2)](https://man7.org/linux/man-pages/man2/prctl.2.html) `PR_SET_NAME`과 `PR_GET_NAME` 작업의 상위 집합을 제공하며, 호출자가 아닌 스레드의 이름을 바꾸는 데 사용할 때 [pthread_setname_np(3)](https://man7.org/linux/man-pages/man3/pthread_setname_np.3.html)이 이 파일을 사용합니다. 이 파일의 값은 `/proc/sys/kernel/core_pattern`의 *%e* 지정자에 사용됩니다. [core(5)](https://man7.org/linux/man-pages/man5/core.5.html)를 참고하세요.

-   `/proc/[pid]/coredump_filter`(Linux 2.6.23부터)

    [core(5)](https://man7.org/linux/man-pages/man5/core.5.html)를 참고하세요.

-   `/proc/[pid]/cpuset`(Linux 2.6.12부터)

    [cpuset(7)](https://man7.org/linux/man-pages/man7/cpuset.7.html)를 참고하세요.

-   `/proc/[pid]/cwd`

    프로세스의 현재 작업 디렉터리에 대한 심볼릭 링크입니다. 예를 들어 프로세스 20의 현재 작업 디렉터리를 알아내려면 다음과 같이 할 수 있습니다.

    ```text
    $ cd /proc/20/cwd; pwd -P
    ```

    다중 스레드 프로세스에서 주 스레드가 이미 종료되었으면(보통 [pthread_exit(3)](https://man7.org/linux/man-pages/man3/pthread_exit.3.html)을 호출하여) 이 심볼릭 링크의 내용을 사용할 수 없습니다.

    이 심볼릭 링크를 역참조하거나 읽는([readlink(2)](https://man7.org/linux/man-pages/man2/readlink.2.html)) 권한은 ptrace 접근 모드 `PTRACE_MODE_READ_FSCREDS` 검사로 관리됩니다. [ptrace(2)](https://man7.org/linux/man-pages/man2/ptrace.2.html)를 참고하세요.

-   `/proc/[pid]/environ`

    이 파일에는 현재 실행 중인 프로그램이 [execve(2)](execve.2.md)로 시작될 때 설정된 초기 환경이 들어 있습니다. 항목은 널 바이트('\\0')로 구분되며, 끝에 널 바이트가 있을 수 있습니다. 따라서 프로세스 1의 환경을 출력하려면 다음과 같이 합니다.

    ```text
    $ cat /proc/1/environ | tr '\000' '\n'
    ```

    [execve(2)](execve.2.md) 이후 프로세스가 (예를 들어 [putenv(3)](https://man7.org/linux/man-pages/man3/putenv.3.html) 같은 함수를 호출하거나 [environ(7)](environ.7.md) 변수를 직접 수정하여) 환경을 수정해도, 이 파일은 그 변경 사항을 반영하지 *않습니다*.

    또한 프로세스는 `PR_SET_MM_ENV_START` 같은 [prctl(2)](https://man7.org/linux/man-pages/man2/prctl.2.html) 작업을 통해 이 파일이 가리키는 메모리 위치를 변경할 수 있습니다.

    이 파일에 접근하는 권한은 ptrace 접근 모드 `PTRACE_MODE_READ_FSCREDS` 검사로 관리됩니다. [ptrace(2)](https://man7.org/linux/man-pages/man2/ptrace.2.html)를 참고하세요.

-   `/proc/[pid]/exe`

    Linux 2.2 이상에서 이 파일은 실행된 명령의 실제 경로 이름이 들어 있는 심볼릭 링크입니다. 이 심볼릭 링크는 일반적인 방법으로 역참조할 수 있으며, 열려고 하면 실행 파일이 열립니다. 심지어 `/proc/[pid]/exe`를 입력하여 프로세스 \[pid\]가 실행 중인 것과 같은 실행 파일의 다른 사본을 실행할 수도 있습니다. 경로 이름의 링크가 해제되었으면 심볼릭 링크에는 원래 경로 이름 뒤에 문자열 '(deleted)'가 덧붙습니다. 다중 스레드 프로세스에서 주 스레드가 이미 종료되었으면(보통 [pthread_exit(3)](https://man7.org/linux/man-pages/man3/pthread_exit.3.html)을 호출하여) 이 심볼릭 링크의 내용을 사용할 수 없습니다.

    이 심볼릭 링크를 역참조하거나 읽는([readlink(2)](https://man7.org/linux/man-pages/man2/readlink.2.html)) 권한은 ptrace 접근 모드 `PTRACE_MODE_READ_FSCREDS` 검사로 관리됩니다. [ptrace(2)](https://man7.org/linux/man-pages/man2/ptrace.2.html)를 참고하세요.

    Linux 2.0 이하에서 `/proc/[pid]/exe`는 실행된 바이너리에 대한 포인터이며 심볼릭 링크로 나타납니다. Linux 2.0에서 이 파일에 [readlink(2)](https://man7.org/linux/man-pages/man2/readlink.2.html)를 호출하면 다음 형식의 문자열이 반환됩니다.

    ```text
    [device]:inode
    ```

    예를 들어 \[0301\]:1502는 장치 주 번호 03(IDE, MFM 등의 드라이브), 부 번호 01(첫 번째 드라이브의 첫 번째 파티션)에 있는 아이노드 1502입니다.

    [find(1)](https://man7.org/linux/man-pages/man1/find.1.html)에 `-inum` 옵션을 사용해 파일의 위치를 찾을 수 있습니다.

-   `/proc/[pid]/fd/`

    프로세스가 연 파일마다 항목이 하나씩 들어 있는 하위 디렉터리입니다. 항목의 이름은 파일 디스크립터이며, 각 항목은 실제 파일에 대한 심볼릭 링크입니다. 따라서 0은 표준 입력, 1은 표준 출력, 2는 표준 오류 등입니다.

    파이프와 소켓의 파일 디스크립터의 경우, 항목은 아이노드가 있는 파일 유형을 내용으로 하는 심볼릭 링크입니다. 이 파일에 [readlink(2)](https://man7.org/linux/man-pages/man2/readlink.2.html)를 호출하면 다음 형식의 문자열이 반환됩니다.

    ```text
    type:[inode]
    ```

    예를 들어 `socket:[2248868]`은 소켓이며 그 아이노드는 2248868입니다. 소켓의 경우 이 아이노드를 사용해 `/proc/net/` 아래의 파일 중 하나에서 더 많은 정보를 찾을 수 있습니다.

    해당하는 아이노드가 없는 파일 디스크립터(예: [bpf(2)](https://man7.org/linux/man-pages/man2/bpf.2.html), [epoll_create(2)](https://man7.org/linux/man-pages/man2/epoll_create.2.html), [eventfd(2)](https://man7.org/linux/man-pages/man2/eventfd.2.html), [inotify_init(2)](https://man7.org/linux/man-pages/man2/inotify_init.2.html), [perf_event_open(2)](https://man7.org/linux/man-pages/man2/perf_event_open.2.html), [signalfd(2)](https://man7.org/linux/man-pages/man2/signalfd.2.html), [timerfd_create(2)](https://man7.org/linux/man-pages/man2/timerfd_create.2.html), [userfaultfd(2)](https://man7.org/linux/man-pages/man2/userfaultfd.2.html)가 만든 파일 디스크립터)의 경우, 항목은 다음 형태의 내용을 가진 심볼릭 링크입니다.

    ```text
    anon_inode:<file-type>
    ```

    (전부는 아니지만) 많은 경우 `file-type`은 대괄호로 둘러싸입니다.

    예를 들어 epoll 파일 디스크립터는 내용이 문자열 `anon_inode:[eventpoll]`인 심볼릭 링크를 가집니다.

    다중 스레드 프로세스에서 주 스레드가 이미 종료되었으면(보통 [pthread_exit(3)](https://man7.org/linux/man-pages/man3/pthread_exit.3.html)을 호출하여) 이 디렉터리의 내용을 사용할 수 없습니다.

    파일 이름을 명령줄 인수로 받지만 인수를 제공하지 않으면 표준 입력에서 입력을 받지 않는 프로그램과, 명령줄 인수로 지정한 파일에 쓰지만 인수를 제공하지 않으면 출력을 표준 출력으로 보내지 않는 프로그램도, `/proc/[pid]/fd` 파일을 명령줄 인수로 사용하면 표준 입력이나 표준 출력을 사용하게 만들 수 있습니다. 예를 들어 `-i`가 입력 파일을 지정하는 플래그이고 `-o`가 출력 파일을 지정하는 플래그라고 가정하면 다음과 같습니다.

    ```text
    $ foobar -i /proc/self/fd/0 -o /proc/self/fd/1 ...
    ```

    이렇게 하면 동작하는 필터가 됩니다.

    `/proc/self/fd/N`은 일부 UNIX 및 유닉스 계열 시스템의 `/dev/fd/N`과 거의 같습니다. 사실 대부분의 Linux MAKEDEV 스크립트는 `/dev/fd`를 `/proc/self/fd`에 심볼릭 링크합니다.

    대부분의 시스템은 심볼릭 링크 `/dev/stdin`, `/dev/stdout`, `/dev/stderr`를 제공하며, 이들은 각각 `/proc/self/fd`에 있는 파일 `0`, `1`, `2`에 연결됩니다. 따라서 위의 예제 명령은 다음과 같이 쓸 수 있습니다.

    ```text
    $ foobar -i /dev/stdin -o /dev/stdout ...
    ```

    이 디렉터리에 있는 심볼릭 링크를 역참조하거나 읽는([readlink(2)](https://man7.org/linux/man-pages/man2/readlink.2.html)) 권한은 ptrace 접근 모드 `PTRACE_MODE_READ_FSCREDS` 검사로 관리됩니다. [ptrace(2)](https://man7.org/linux/man-pages/man2/ptrace.2.html)를 참고하세요.

    아이노드를 가리키는 파일 디스크립터(파이프와 소켓, 위 참고)의 경우, 그 아이노드는 여전히 `/proc/[pid]/fd` 항목의 것과 별개인 권한 비트와 소유권 정보를 가지며, 소유자가 프로세스의 사용자 ID 및 그룹 ID와 다를 수 있다는 점에 유의하세요. 다음 예제처럼 특권이 없는 프로세스는 이를 열 권한이 없을 수 있습니다.

    ```text
    $ echo test | sudo -u nobody cat
    test
    $ echo test | sudo -u nobody cat /proc/self/fd/0
    cat: /proc/self/fd/0: Permission denied
    ```

    파일 디스크립터 0은 셸이 만들고 그 셸의 사용자가 소유한 파이프를 가리키며, 그 사용자는 *nobody*가 아닙니다. 따라서 `cat`은 기존 파일 디스크립터 0에서 여전히 읽을 수 있더라도, 그 아이노드에서 읽기 위한 새 파일 디스크립터를 만들 권한은 없습니다.

-   `/proc/[pid]/fdinfo/`(Linux 2.6.22부터)

    프로세스가 연 파일마다 항목이 하나씩 들어 있는 하위 디렉터리이며, 항목의 이름은 파일 디스크립터입니다. 이 디렉터리의 파일은 프로세스의 소유자만 읽을 수 있습니다. 각 파일의 내용을 읽어 해당 파일 디스크립터에 대한 정보를 얻을 수 있습니다. 내용은 해당 파일 디스크립터가 가리키는 파일의 유형에 따라 다릅니다.

    일반 파일과 디렉터리의 경우 다음과 같이 표시됩니다.

    ```text
    $ cat /proc/12015/fdinfo/4
    pos:    1000
    flags:  01002002
    mnt_id: 21
    ```

    필드는 다음과 같습니다.

    -   *pos*

        파일 오프셋을 보여 주는 10진수입니다.

    -   *flags*

        파일 접근 모드와 파일 상태 플래그([open(2)](open.2.md) 참고)를 표시하는 8진수입니다. close-on-exec 파일 디스크립터 플래그가 설정되어 있으면 *flags*에는 `O_CLOEXEC` 값도 포함됩니다.

        Linux 3.1 이전에 이 필드는 close-on-exec 플래그의 현재 설정이 아니라 파일을 열 때의 `O_CLOEXEC` 설정을 잘못 표시했습니다.

    -   &nbsp;

        `mnt_id` 이 필드는 Linux 3.15부터 있으며, 이 파일이 들어 있는 마운트의 ID입니다. `/proc/[pid]/mountinfo`의 설명을 참고하세요.

    eventfd 파일 디스크립터([eventfd(2)](https://man7.org/linux/man-pages/man2/eventfd.2.html) 참고)의 경우 (Linux 3.8부터) 다음 필드가 표시됩니다.

    ```text
    pos:	0
    flags:	02
    mnt_id:	10
    eventfd-count:               40
    ```

    `eventfd-count`는 eventfd 카운터의 현재 값이며 16진수입니다.

    epoll 파일 디스크립터([epoll(7)](epoll.7.md) 참고)의 경우 (Linux 3.8부터) 다음 필드가 표시됩니다.

    ```text
    pos:	0
    flags:	02
    mnt_id:	10
    tfd:        9 events:       19 data: 74253d2500000009
    tfd:        7 events:       19 data: 74253d2500000007
    ```

    *tfd*로 시작하는 각 줄은 epoll 파일 디스크립터를 통해 모니터링되는 파일 디스크립터 중 하나를 설명합니다(세부 사항은 [epoll_ctl(2)](https://man7.org/linux/man-pages/man2/epoll_ctl.2.html) 참고). *tfd* 필드는 파일 디스크립터의 번호입니다. *events* 필드는 이 파일 디스크립터에 대해 모니터링되는 이벤트의 16진수 마스크입니다. *data* 필드는 이 파일 디스크립터와 연관된 데이터 값입니다.

    signalfd 파일 디스크립터([signalfd(2)](https://man7.org/linux/man-pages/man2/signalfd.2.html) 참고)의 경우 (Linux 3.8부터) 다음 필드가 표시됩니다.

    ```text
    pos:	0
    flags:	02
    mnt_id:	10
    sigmask:	0000000000000006
    ```

    *sigmask*는 이 signalfd 파일 디스크립터를 통해 받아들이는 시그널의 16진수 마스크입니다. (이 예제에서는 비트 2와 3이 설정되어 있으며, 시그널 `SIGINT`와 `SIGQUIT`에 해당합니다. [signal(7)](signal.7.md)을 참고하세요.)

    inotify 파일 디스크립터([inotify(7)](inotify.7.md) 참고)의 경우 (Linux 3.8부터) 다음 필드가 표시됩니다.

    ```text
    pos:	0
    flags:	00
    mnt_id:	11
    inotify wd:2 ino:7ef82a sdev:800001 mask:800afff ignored_mask:0 fhandle-bytes:8 fhandle-type:1 f_handle:2af87e00220ffd73
    inotify wd:1 ino:192627 sdev:800001 mask:800afff ignored_mask:0 fhandle-bytes:8 fhandle-type:1 f_handle:27261900802dfd73
    ```

    "inotify"로 시작하는 각 줄은 모니터링되는 파일이나 디렉터리 하나에 대한 정보를 표시합니다. 이 줄의 필드는 다음과 같습니다.

    -   *wd*

        감시 디스크립터 번호(10진수)입니다.

    -   *ino*

        대상 파일의 아이노드 번호(16진수)입니다.

    -   *sdev*

        대상 파일이 있는 장치의 ID(16진수)입니다.

    -   *mask*

        대상 파일에 대해 모니터링되는 이벤트의 마스크(16진수)입니다.

    커널이 exportfs 지원으로 빌드되었으면, 대상 파일의 경로가 `fhandle-bytes`, `fhandle-type`, `f_handle`이라는 세 개의 16진수 필드를 통해 파일 핸들로 노출됩니다.

    fanotify 파일 디스크립터([fanotify(7)](https://man7.org/linux/man-pages/man7/fanotify.7.html) 참고)의 경우 (Linux 3.8부터) 다음 필드가 표시됩니다.

    ```text
    pos:	0
    flags:	02
    mnt_id:	11
    fanotify flags:0 event-flags:88002
    fanotify ino:19264f sdev:800001 mflags:0 mask:1 ignored_mask:0 fhandle-bytes:8 fhandle-type:1 f_handle:4f261900a82dfd73
    ```

    네 번째 줄은 [fanotify_init(2)](https://man7.org/linux/man-pages/man2/fanotify_init.2.html)을 통해 fanotify 그룹을 만들 때 정의된 정보를 표시합니다.

    -   *flags*

        [fanotify_init(2)](https://man7.org/linux/man-pages/man2/fanotify_init.2.html)에 주어진 *flags* 인수(16진수로 표현)입니다.

    -   `event-flags`

        [fanotify_init(2)](https://man7.org/linux/man-pages/man2/fanotify_init.2.html)에 주어진 `event_f_flags` 인수(16진수로 표현)입니다.

    파일에 표시되는 추가 줄에는 각각 fanotify 그룹에 있는 마크 중 하나에 대한 정보가 들어 있습니다. 이 필드는 대부분 inotify와 같지만 다음은 예외입니다.

    -   *mflags*

        마크와 연관된 플래그(16진수로 표현)입니다.

    -   *mask*

        이 마크의 이벤트 마스크(16진수로 표현)입니다.

    -   `ignored_mask`

        이 마크에서 무시되는 이벤트의 마스크(16진수로 표현)입니다.

    이 필드에 대한 자세한 내용은 [fanotify_mark(2)](https://man7.org/linux/man-pages/man2/fanotify_mark.2.html)를 참고하세요.

    timerfd 파일 디스크립터([timerfd(2)](https://man7.org/linux/man-pages/man2/timerfd.2.html) 참고)의 경우 (Linux 3.17부터) 다음 필드가 표시됩니다.

    ```text
    pos:    0
    flags:  02004002
    mnt_id: 13
    clockid: 0
    ticks: 0
    settime flags: 03
    it_value: (7695568592, 640020877)
    it_interval: (0, 0)
    ```

    -   *clockid*

        타이머의 진행을 표시하는 데 사용되는 시계 ID의 숫자 값(`<time.h>`로 정의된 `CLOCK_*` 상수 중 하나에 해당)입니다(이 예제에서 0은 `CLOCK_REALTIME`입니다).

    -   *ticks*

        발생한 타이머 만료의 횟수입니다(즉, 여기에 [read(2)](read.2.md)를 호출하면 반환될 값입니다).

    -   *settime flags*

        이 필드는 timerfd가 마지막으로 설정될 때([timerfd_settime(2)](https://man7.org/linux/man-pages/man2/timerfd_settime.2.html) 참고)의 플래그를 8진수로 나열합니다(이 예제에서는 `TFD_TIMER_ABSTIME`과 `TFD_TIMER_CANCEL_ON_SET`이 모두 설정되어 있습니다).

    -   `it_value`

        이 필드에는 타이머가 다음에 만료될 때까지의 시간이 초와 나노초로 표현되어 들어 있습니다. 타이머를 `TFD_TIMER_ABSTIME` 플래그로 만들었는지와 관계없이 항상 상대 값으로 표현됩니다.

    -   `it_interval`

        이 필드에는 타이머의 간격이 초와 나노초로 들어 있습니다. (`it_value`와 `it_interval` 필드에는 이 파일 디스크립터에 [timerfd_gettime(2)](https://man7.org/linux/man-pages/man2/timerfd_gettime.2.html)을 호출하면 반환될 값이 들어 있습니다.)

-   `/proc/[pid]/gid_map`(Linux 3.5부터)

    [user_namespaces(7)](https://man7.org/linux/man-pages/man7/user_namespaces.7.html)를 참고하세요.

-   `/proc/[pid]/io`(Linux 2.6.20부터)

    이 파일에는 프로세스의 I/O 통계가 들어 있습니다. 예를 들면 다음과 같습니다.

    ```text
    # cat /proc/3828/io
    rchar: 323934931
    wchar: 323929600
    syscr: 632687
    syscw: 632675
    read_bytes: 0
    write_bytes: 323932160
    cancelled_write_bytes: 0
    ```

    필드는 다음과 같습니다.

    -   *rchar*: 읽은 문자

        이 태스크가 스토리지에서 읽게 한 바이트 수입니다. 이는 단순히 이 프로세스가 [read(2)](read.2.md)와 비슷한 시스템 콜에 전달한 바이트의 합입니다. 터미널 I/O 같은 것을 포함하며, 실제 물리적 디스크 I/O가 필요했는지 여부에는 영향을 받지 않습니다(읽기가 페이지 캐시에서 충족되었을 수 있습니다).

    -   *wchar*: 쓴 문자

        이 태스크가 디스크에 쓰게 했거나 쓰게 할 바이트 수입니다. *rchar*와 비슷한 주의 사항이 여기에도 적용됩니다.

    -   *syscr*: 읽기 시스템 콜

        읽기 I/O 작업, 즉 [read(2)](read.2.md)와 [pread(2)](https://man7.org/linux/man-pages/man2/pread.2.html) 같은 시스템 콜의 수를 세려고 합니다.

    -   *syscw*: 쓰기 시스템 콜

        쓰기 I/O 작업, 즉 [write(2)](write.2.md)와 [pwrite(2)](https://man7.org/linux/man-pages/man2/pwrite.2.html) 같은 시스템 콜의 수를 세려고 합니다.

    -   `read_bytes`: 읽은 바이트

        이 프로세스가 실제로 스토리지 계층에서 가져오게 한 바이트 수를 세려고 합니다. 블록 기반 파일 시스템에서는 정확합니다.

    -   `write_bytes`: 쓴 바이트

        이 프로세스가 스토리지 계층으로 보내게 한 바이트 수를 세려고 합니다.

    -   `cancelled_write_bytes`:

        여기서 크게 부정확한 부분은 자르기(truncate)입니다. 프로세스가 파일에 1MB를 쓴 다음 그 파일을 삭제하면 실제로는 쓰기를 수행하지 않습니다. 하지만 1MB의 쓰기를 일으킨 것으로 집계됩니다. 달리 말하면, 이 필드는 이 프로세스가 페이지 캐시를 잘라 내어 일어나지 않게 한 바이트 수를 나타냅니다. 태스크는 "음수" I/O를 일으킬 수도 있습니다. 이 태스크가 일부 더티 페이지 캐시를 잘라 내면, 다른 태스크가 (자신의 `write_bytes`에) 집계한 일부 I/O가 일어나지 않게 됩니다.

    *참고*: 현재 구현에서는 32비트 시스템에서 다소 경쟁 상태가 있습니다. 프로세스 B가 이 64비트 카운터 중 하나를 갱신하는 동안 프로세스 A가 프로세스 B의 `/proc/[pid]/io`를 읽으면, 프로세스 A는 중간 결과를 볼 수 있습니다.

    이 파일에 접근하는 권한은 ptrace 접근 모드 `PTRACE_MODE_READ_FSCREDS` 검사로 관리됩니다. [ptrace(2)](https://man7.org/linux/man-pages/man2/ptrace.2.html)를 참고하세요.

-   `/proc/[pid]/limits`(Linux 2.6.24부터)

    이 파일은 프로세스의 각 자원 제한([getrlimit(2)](https://man7.org/linux/man-pages/man2/getrlimit.2.html) 참고)에 대한 소프트 제한, 하드 제한, 측정 단위를 표시합니다. Linux 2.6.35까지(2.6.35 포함) 이 파일은 프로세스의 실제 UID만 읽을 수 있도록 보호됩니다. Linux 2.6.36부터 이 파일은 시스템의 모든 사용자가 읽을 수 있습니다.

-   `/proc/[pid]/map_files/`(Linux 3.3부터)

    이 하위 디렉터리에는 메모리에 매핑된 파일([mmap(2)](mmap.2.md) 참고)에 해당하는 항목이 들어 있습니다. 항목의 이름은 메모리 영역의 시작 주소와 끝 주소 쌍(16진수로 표현)이며, 각 항목은 매핑된 파일 자체에 대한 심볼릭 링크입니다. 다음은 80열 화면에 맞도록 출력의 줄을 바꾸고 서식을 다시 지정한 예입니다.

    ```text
    # ls -l /proc/self/map_files/
    lr--------. 1 root root 64 Apr 16 21:31
                3252e00000-3252e20000 -> /usr/lib64/ld-2.15.so
    ...
    ```

    이 항목들은 `MAP_FILE` 플래그로 매핑된 메모리 영역에 대해 있지만, Linux에서 익명 공유 메모리(`MAP_ANON | MAP_SHARED` 플래그로 만든 영역)가 구현된 방식 때문에 그러한 영역도 이 디렉터리에 나타납니다. 다음은 대상 파일이 삭제된 `/dev/zero`인 예입니다.

    ```text
    lrw-------. 1 root root 64 Apr 16 21:33
                7fc075d2f000-7fc075e6f000 -> /dev/zero (deleted)
    ```

    이 파일에 접근하는 권한은 ptrace 접근 모드 `PTRACE_MODE_READ_FSCREDS` 검사로 관리됩니다. [ptrace(2)](https://man7.org/linux/man-pages/man2/ptrace.2.html)를 참고하세요.

    커널 버전 4.3까지 이 디렉터리는 `CONFIG_CHECKPOINT_RESTORE` 커널 구성 옵션이 활성화된 경우에만 나타났습니다.

    이 디렉터리에 있는 심볼릭 링크의 내용을 읽으려면 기능 권한이 필요합니다. Linux 5.9 이전에는 읽는 프로세스에 초기 사용자 네임스페이스의 `CAP_SYS_ADMIN`이 필요합니다. Linux 5.9부터는 읽는 프로세스가 자신이 있는 사용자 네임스페이스에서 `CAP_SYS_ADMIN`이나 `CAP_CHECKPOINT_RESTORE`를 가지고 있어야 합니다.

-   `/proc/[pid]/maps`

    현재 매핑된 메모리 영역과 그 접근 권한이 들어 있는 파일입니다. 메모리 매핑에 대한 추가 정보는 [mmap(2)](mmap.2.md)을 참고하세요.

    이 파일에 접근하는 권한은 ptrace 접근 모드 `PTRACE_MODE_READ_FSCREDS` 검사로 관리됩니다. [ptrace(2)](https://man7.org/linux/man-pages/man2/ptrace.2.html)를 참고하세요.

    파일의 형식은 다음과 같습니다.

    ```text
    address           perms offset  dev   inode       pathname
    00400000-00452000 r-xp 00000000 08:02 173521      /usr/bin/dbus-daemon
    00651000-00652000 r--p 00051000 08:02 173521      /usr/bin/dbus-daemon
    00652000-00655000 rw-p 00052000 08:02 173521      /usr/bin/dbus-daemon
    00e03000-00e24000 rw-p 00000000 00:00 0           [heap]
    00e24000-011f7000 rw-p 00000000 00:00 0           [heap]
    ...
    35b1800000-35b1820000 r-xp 00000000 08:02 135522  /usr/lib64/ld-2.15.so
    35b1a1f000-35b1a20000 r--p 0001f000 08:02 135522  /usr/lib64/ld-2.15.so
    35b1a20000-35b1a21000 rw-p 00020000 08:02 135522  /usr/lib64/ld-2.15.so
    35b1a21000-35b1a22000 rw-p 00000000 00:00 0
    35b1c00000-35b1dac000 r-xp 00000000 08:02 135870  /usr/lib64/libc-2.15.so
    35b1dac000-35b1fac000 ---p 001ac000 08:02 135870  /usr/lib64/libc-2.15.so
    35b1fac000-35b1fb0000 r--p 001ac000 08:02 135870  /usr/lib64/libc-2.15.so
    35b1fb0000-35b1fb2000 rw-p 001b0000 08:02 135870  /usr/lib64/libc-2.15.so
    ...
    f2c6ff8c000-7f2c7078c000 rw-p 00000000 00:00 0    [stack:986]
    ...
    7fffb2c0d000-7fffb2c2e000 rw-p 00000000 00:00 0   [stack]
    7fffb2d48000-7fffb2d49000 r-xp 00000000 00:00 0   [vdso]
    ```

    *address* 필드는 매핑이 차지하는 프로세스의 주소 공간입니다. *perms* 필드는 권한의 집합입니다.

    ```text
    r = read
    w = write
    x = execute
    s = shared
    p = private (copy on write)
    ```

    *offset* 필드는 파일 등에서의 오프셋입니다. *dev*는 장치(주:부)이고, *inode*는 그 장치의 아이노드입니다. 0은 BSS(초기화되지 않은 데이터)의 경우처럼 메모리 영역과 연관된 아이노드가 없음을 나타냅니다.

    *pathname* 필드는 보통 매핑의 기반이 되는 파일입니다. ELF 파일의 경우 ELF 프로그램 헤더(`readelf -l`)의 Offset 필드를 보고 *offset* 필드와 쉽게 대조할 수 있습니다.

    유용한 의사 경로가 더 있습니다.

    -   `[stack]`

        초기 프로세스(주 스레드라고도 함)의 스택입니다.

    -   `[stack:<tid>]`(Linux 3.4부터 4.4까지)

        스레드의 스택입니다(여기서 `<tid>`는 스레드 ID입니다). `/proc/[pid]/task/[tid]/` 경로에 해당합니다. 스레드 수가 많은 프로세스에서 이 정보를 제공하는 비용이 크기 때문에 이 필드는 Linux 4.5에서 제거되었습니다.

    -   `[vdso]`

        가상 동적 링크 공유 객체입니다. [vdso(7)](https://man7.org/linux/man-pages/man7/vdso.7.html)를 참고하세요.

    -   `[heap]`

        프로세스의 힙입니다.

    *pathname* 필드가 비어 있으면 [mmap(2)](mmap.2.md)으로 얻은 익명 매핑입니다. [gdb(1)](https://man7.org/linux/man-pages/man1/gdb.1.html), [strace(1)](https://man7.org/linux/man-pages/man1/strace.1.html) 등으로 실행하는 것 외에는 이를 프로세스의 소스와 대조하는 쉬운 방법이 없습니다.

    *pathname*은 8진 이스케이프 시퀀스로 바뀌는 줄바꿈 문자를 제외하고 이스케이프하지 않은 채로 표시됩니다. 그 결과 원래 경로 이름에 줄바꿈 문자가 있었는지, 문자 그대로의 `\012` 문자 시퀀스가 있었는지 구별할 수 없습니다.

    매핑이 파일 기반이고 파일이 삭제되었으면, 경로 이름에 문자열 " (deleted)"가 덧붙습니다. 이 역시 모호하다는 점에 유의하세요.

    Linux 2.0에는 경로 이름을 제공하는 필드가 없습니다.

-   `/proc/[pid]/mem`

    이 파일을 사용하면 [open(2)](open.2.md), [read(2)](read.2.md), [lseek(2)](https://man7.org/linux/man-pages/man2/lseek.2.html)를 통해 프로세스 메모리의 페이지에 접근할 수 있습니다.

    이 파일에 접근하는 권한은 ptrace 접근 모드 `PTRACE_MODE_ATTACH_FSCREDS` 검사로 관리됩니다. [ptrace(2)](https://man7.org/linux/man-pages/man2/ptrace.2.html)를 참고하세요.

-   `/proc/[pid]/mountinfo`(Linux 2.6.26부터)

    이 파일에는 프로세스의 마운트 네임스페이스에 있는 마운트에 대한 정보가 들어 있습니다([mount_namespaces(7)](https://man7.org/linux/man-pages/man7/mount_namespaces.7.html) 참고). (더 오래된) `/proc/[pid]/mounts` 파일에 없는 여러 정보(예: 전파 상태, 바인드 마운트의 마운트 루트, 각 마운트와 그 부모의 식별자)를 제공하고, 그 파일의 다른 여러 문제(예: 확장할 수 없음, 마운트별 옵션과 슈퍼블록별 옵션을 구분하지 못함)를 해결합니다.

    파일에는 다음 형태의 줄이 들어 있습니다.

    ```text
    36 35 98:0 /mnt1 /mnt2 rw,noatime master:1 - ext3 /dev/root rw,errors=continue
    (1)(2)(3)   (4)   (5)      (6)      (7)   (8) (9)   (10)         (11)
    ```

    괄호 안의 숫자는 아래 설명에 대한 레이블입니다.

    1.  마운트 ID: 마운트의 고유 ID입니다([umount(2)](https://man7.org/linux/man-pages/man2/umount.2.html) 이후 재사용될 수 있습니다).

    2.  부모 ID: 부모 마운트의 ID입니다(이 마운트 네임스페이스의 마운트 트리 루트인 경우 자기 자신의 ID).

        경로 이름 P에 있는 이전의 기존 마운트 위에 새 마운트가 쌓이면(그래서 기존 마운트를 숨기면), 새 마운트의 부모는 그 위치의 이전 마운트입니다. 따라서 특정 위치에 쌓인 모든 마운트를 살펴볼 때, 맨 위의 마운트는 같은 위치에 있는 다른 어떤 마운트의 부모도 아닌 것입니다. (하지만 이 맨 위의 마운트는 마운트 지점인 P의 가장 긴 경로 앞부분이 쌓인 마운트로 숨겨지지 않은 경우에만 접근할 수 있다는 점에 유의하세요.)

        부모 마운트가 프로세스의 루트 디렉터리([chroot(2)](https://man7.org/linux/man-pages/man2/chroot.2.html) 참고) 밖에 있으면, 여기에 표시되는 ID에 대해 마운트 ID(필드 1)가 이 부모 마운트 ID와 일치하는 레코드가 *mountinfo*에 없습니다(프로세스의 루트 디렉터리 밖에 있는 마운트는 *mountinfo*에 표시되지 않기 때문입니다). 이 점의 특별한 경우로, 프로세스의 루트 마운트는 프로세스의 루트 디렉터리 밖에 있는 (initramfs 파일 시스템용) 부모 마운트를 가질 수 있으며, 그 마운트의 항목은 *mountinfo*에 나타나지 않습니다.

    3.  주:부: 이 파일 시스템에 있는 파일의 `st_dev` 값입니다([stat(2)](https://man7.org/linux/man-pages/man2/stat.2.html) 참고).

    4.  루트: 이 마운트의 루트를 이루는 파일 시스템 안 디렉터리의 경로 이름입니다.

    5.  마운트 지점: 프로세스의 루트 디렉터리에 상대적인 마운트 지점의 경로 이름입니다.

    6.  마운트 옵션: 마운트별 옵션입니다([mount(2)](https://man7.org/linux/man-pages/man2/mount.2.html) 참고).

    7.  선택적 필드: "tag\[:value\]" 형태의 필드가 0개 이상 있습니다. 아래를 참고하세요.

    8.  구분자: 선택적 필드의 끝은 단일 하이픈으로 표시됩니다.

    9.  파일 시스템 유형: "type\[.subtype\]" 형태의 파일 시스템 유형입니다.

    마운트 소스: 파일 시스템별 정보 또는 "none"입니다.

    슈퍼 옵션: 슈퍼블록별 옵션입니다([mount(2)](https://man7.org/linux/man-pages/man2/mount.2.html) 참고).

    현재 가능한 선택적 필드는 *shared*, *master*, `propagate_from`, *unbindable*입니다. 이 필드의 설명은 [mount_namespaces(7)](https://man7.org/linux/man-pages/man7/mount_namespaces.7.html)를 참고하세요. 파서는 인식하지 못하는 모든 선택적 필드를 무시해야 합니다.

    마운트 전파에 대한 자세한 내용은 Linux 커널 소스 트리의 `Documentation/filesystems/sharedsubtree.txt`를 참고하세요.

-   `/proc/[pid]/mounts`(Linux 2.4.19부터)

    이 파일은 프로세스의 마운트 네임스페이스([mount_namespaces(7)](https://man7.org/linux/man-pages/man7/mount_namespaces.7.html) 참고)에 현재 마운트된 모든 파일 시스템을 나열합니다. 이 파일의 형식은 [fstab(5)](https://man7.org/linux/man-pages/man5/fstab.5.html)에 문서화되어 있습니다.

    커널 버전 2.6.15부터 이 파일은 폴링할 수 있습니다. 파일을 읽기용으로 연 후 이 파일이 변경되면(즉, 파일 시스템이 마운트되거나 마운트 해제되면), [select(2)](select.2.md)는 파일 디스크립터에 예외 상태가 있다고 표시하고, [poll(2)](poll.2.md)과 [epoll_wait(2)](https://man7.org/linux/man-pages/man2/epoll_wait.2.html)는 파일에 우선순위 이벤트(`POLLPRI`)가 있다고 표시합니다. (Linux 2.6.30 이전에는 이 파일의 변경이 [select(2)](select.2.md)에서는 파일 디스크립터를 읽을 수 있는 것으로, [poll(2)](poll.2.md)과 [epoll_wait(2)](https://man7.org/linux/man-pages/man2/epoll_wait.2.html)에서는 오류 상태가 있는 것으로 표시되었습니다.)

-   `/proc/[pid]/mountstats`(Linux 2.6.17부터)

    이 파일은 프로세스의 마운트 네임스페이스([mount_namespaces(7)](https://man7.org/linux/man-pages/man7/mount_namespaces.7.html) 참고)에 있는 마운트에 대한 정보(통계, 구성 정보)를 내보냅니다. 이 파일의 줄은 다음과 같은 형태입니다.

    ```text
    device /dev/sda7 mounted on /home with fstype ext3 [stats]
    (       1      )            ( 2 )             (3 ) (  4  )
    ```

    각 줄의 필드는 다음과 같습니다.

    1.  마운트된 장치의 이름입니다(해당하는 장치가 없으면 "nodevice").

    2.  파일 시스템 트리 안의 마운트 지점입니다.

    3.  파일 시스템 유형입니다.

    4.  선택적인 통계와 구성 정보입니다. 현재(Linux 2.6.26 기준) NFS 파일 시스템만 이 필드로 정보를 내보냅니다.

    이 파일은 프로세스의 소유자만 읽을 수 있습니다.

-   `/proc/[pid]/net`(Linux 2.6.25부터)

    `/proc/net`의 설명을 참고하세요.

-   `/proc/[pid]/ns/`(Linux 3.0부터)

    [setns(2)](https://man7.org/linux/man-pages/man2/setns.2.html)로 조작할 수 있는 네임스페이스마다 항목이 하나씩 들어 있는 하위 디렉터리입니다. 자세한 내용은 [namespaces(7)](namespaces.7.md)를 참고하세요.

-   `/proc/[pid]/numa_maps`(Linux 2.6.14부터)

    [numa(7)](https://man7.org/linux/man-pages/man7/numa.7.html)를 참고하세요.

-   `/proc/[pid]/oom_adj`(Linux 2.6.11부터)

    이 파일을 사용해 메모리 부족(OOM) 상황에서 어떤 프로세스를 종료할지 선택하는 데 사용되는 점수를 조정할 수 있습니다. 커널은 이 값을 프로세스의 `oom_score` 값에 대한 비트 시프트 연산에 사용합니다. 유효한 값은 -16에서 +15 범위이며, 여기에 이 프로세스에 대한 OOM 종료를 완전히 비활성화하는 특별한 값 -17이 있습니다. 양수 점수는 이 프로세스가 OOM 킬러에 의해 종료될 가능성을 높이고, 음수 점수는 가능성을 낮춥니다.

    이 파일의 기본값은 0입니다. 새 프로세스는 부모의 `oom_adj` 설정을 상속합니다. 이 파일을 갱신하려면 프로세스에 특권(`CAP_SYS_RESOURCE`)이 있어야 합니다.

    Linux 2.6.36부터 이 파일의 사용은 권장되지 않으며, 대신 `/proc/[pid]/oom_score_adj`를 사용합니다.

-   `/proc/[pid]/oom_score`(Linux 2.6.11부터)

    이 파일은 OOM 킬러가 종료할 프로세스를 선택하기 위해 커널이 이 프로세스에 부여하는 현재 점수를 표시합니다. 점수가 높을수록 OOM 킬러가 그 프로세스를 선택할 가능성이 높습니다. 이 점수의 기반은 프로세스가 사용하는 메모리 양이며, 다음을 포함한 요인에 따라 증가(+)하거나 감소(-)합니다.

    -   프로세스에 특권이 있는지 여부(-)

    커널 2.6.36 이전에는 oom_score 계산에 다음 요인도 사용되었습니다.

    -   프로세스가 [fork(2)](fork.2.md)를 사용해 많은 자식을 만드는지 여부(+)

    -   프로세스가 오랫동안 실행되었거나 CPU 시간을 많이 사용했는지 여부(-)

    -   프로세스의 nice 값이 낮은지(즉, \> 0) 여부(+)

    -   프로세스가 하드웨어에 직접 접근하는지 여부(-)

    `oom_score`는 프로세스의 `oom_score_adj`나 `oom_adj` 설정으로 지정한 조정도 반영합니다.

-   `/proc/[pid]/oom_score_adj`(Linux 2.6.36부터)

    이 파일을 사용해 메모리 부족 상태에서 어떤 프로세스를 종료할지 선택하는 데 사용되는 badness 휴리스틱을 조정할 수 있습니다.

    badness 휴리스틱은 어떤 프로세스를 대상으로 할지 결정하기 위해 각 후보 태스크에 0(절대 종료하지 않음)에서 1000(항상 종료)까지의 값을 할당합니다. 단위는 대략, 현재 메모리와 스왑 사용량의 추정에 기반하여 프로세스가 할당받을 수 있는 허용 메모리 범위에서 차지하는 비율입니다. 예를 들어 태스크가 허용된 메모리를 모두 사용하고 있으면 badness 점수는 1000입니다. 허용된 메모리의 절반을 사용하고 있으면 점수는 500입니다.

    badness 점수에는 추가 요인이 하나 포함됩니다. root 프로세스에는 다른 태스크보다 3% 많은 메모리가 주어집니다.

    "허용된" 메모리의 양은 OOM 킬러가 호출된 상황에 따라 다릅니다. 할당하는 태스크의 cpuset에 할당된 메모리가 소진되었기 때문이면, 허용된 메모리는 그 cpuset에 할당된 mems의 집합을 나타냅니다([cpuset(7)](https://man7.org/linux/man-pages/man7/cpuset.7.html) 참고). mempolicy의 노드가 소진되었기 때문이면, 허용된 메모리는 mempolicy 노드의 집합을 나타냅니다. 메모리 제한(또는 스왑 제한)에 도달했기 때문이면, 허용된 메모리는 구성된 그 제한입니다. 마지막으로 전체 시스템의 메모리가 부족하기 때문이면, 허용된 메모리는 할당할 수 있는 모든 자원을 나타냅니다.

    `oom_score_adj`의 값은 어떤 태스크를 종료할지 결정하는 데 사용되기 전에 badness 점수에 더해집니다. 허용되는 값의 범위는 -1000(OOM_SCORE_ADJ_MIN)에서 +1000(OOM_SCORE_ADJ_MAX)까지입니다. 이를 통해 사용자 공간은 특정 태스크를 항상 선호하는 것부터 OOM 종료를 완전히 비활성화하는 것까지 OOM 종료의 선호도를 제어할 수 있습니다. 가능한 가장 낮은 값 -1000은 항상 badness 점수 0을 보고하게 되므로, 그 태스크에 대한 OOM 종료를 완전히 비활성화하는 것과 동등합니다.

    결과적으로 사용자 공간은 각 태스크에 대해 고려할 메모리 양을 매우 간단하게 정의할 수 있습니다. 예를 들어 `oom_score_adj` 값을 +500으로 설정하는 것은, 같은 시스템, cpuset, mempolicy 또는 메모리 컨트롤러 자원을 공유하는 나머지 태스크가 적어도 50% 더 많은 메모리를 사용하도록 허용하는 것과 대략 동등합니다. 반면 값 -500은 태스크에 허용된 메모리의 50%를 그 태스크의 점수에 불리하게 고려되지 않도록 할인하는 것과 대략 동등합니다.

    이전 커널과의 하위 호환성을 위해 `/proc/[pid]/oom_adj`를 여전히 사용해 badness 점수를 조정할 수 있습니다. 그 값은 `oom_score_adj`에 선형으로 비례하여 조정됩니다.

    `/proc/[pid]/oom_score_adj`나 `/proc/[pid]/oom_adj`에 쓰면 다른 쪽도 비례하여 조정된 값으로 변경됩니다.

    [choom(1)](https://man7.org/linux/man-pages/man1/choom.1.html) 프로그램은 실행 중인 프로세스나 새로 실행하는 명령의 `oom_score_adj` 값을 조정하는 명령줄 인터페이스를 제공합니다.

-   `/proc/[pid]/pagemap`(Linux 2.6.25부터)

    이 파일은 프로세스의 각 가상 페이지가 물리 페이지 프레임이나 스왑 영역으로 매핑되는 것을 보여 줍니다. 가상 페이지마다 64비트 값이 하나씩 들어 있으며, 비트는 다음과 같이 설정됩니다.

    -   63

        설정되어 있으면 페이지가 RAM에 있습니다.

    -   62

        설정되어 있으면 페이지가 스왑 공간에 있습니다.

    -   61(Linux 3.5부터)

        페이지는 파일 매핑 페이지이거나 공유 익명 페이지입니다.

    -   60–57(Linux 3.11부터)

        0입니다.

    -   56(Linux 4.2부터)

        페이지가 배타적으로 매핑되어 있습니다.

    -   55(Linux 3.11부터)

        PTE가 소프트 더티 상태입니다(커널 소스 파일 `Documentation/admin-guide/mm/soft-dirty.rst` 참고).

    -   54–0

        페이지가 RAM에 있으면(비트 63), 이 비트들은 페이지 프레임 번호를 제공하며, 이를 사용해 `/proc/kpageflags`와 `/proc/kpagecount`를 인덱싱할 수 있습니다. 페이지가 스왑에 있으면(비트 62), 비트 4–0은 스왑 유형을 나타내고 비트 54–5는 스왑 오프셋을 인코딩합니다.

    Linux 3.11 이전에는 비트 60–55가 페이지 크기의 밑이 2인 로그를 인코딩하는 데 사용되었습니다.

    `/proc/[pid]/pagemap`을 효율적으로 사용하려면, `/proc/[pid]/maps`를 사용해 실제로 매핑된 메모리 영역을 확인하고 탐색(seek)으로 매핑되지 않은 영역을 건너뛰세요.

    `/proc/[pid]/pagemap` 파일은 `CONFIG_PROC_PAGE_MONITOR` 커널 구성 옵션이 활성화된 경우에만 있습니다.

    이 파일에 접근하는 권한은 ptrace 접근 모드 `PTRACE_MODE_READ_FSCREDS` 검사로 관리됩니다. [ptrace(2)](https://man7.org/linux/man-pages/man2/ptrace.2.html)를 참고하세요.

-   `/proc/[pid]/personality`(Linux 2.6.28부터)

    이 읽기 전용 파일은 [personality(2)](https://man7.org/linux/man-pages/man2/personality.2.html)로 설정한 프로세스의 실행 도메인을 노출합니다. 값은 16진 표기로 표시됩니다.

    이 파일에 접근하는 권한은 ptrace 접근 모드 `PTRACE_MODE_ATTACH_FSCREDS` 검사로 관리됩니다. [ptrace(2)](https://man7.org/linux/man-pages/man2/ptrace.2.html)를 참고하세요.

-   `/proc/[pid]/root`

    UNIX와 Linux는 [chroot(2)](https://man7.org/linux/man-pages/man2/chroot.2.html) 시스템 콜로 설정하는 프로세스별 파일 시스템 루트라는 개념을 지원합니다. 이 파일은 프로세스의 루트 디렉터리를 가리키는 심볼릭 링크이며, *exe*, `fd/*`와 같은 방식으로 동작합니다.

    하지만 이 파일이 단순한 심볼릭 링크는 아니라는 점에 유의하세요. 이 파일은 프로세스 자신과 같은 파일 시스템 뷰(네임스페이스와 프로세스별 마운트 집합 포함)를 제공합니다. 예제로 이 점을 보여 드리겠습니다. 한 터미널에서 새 사용자 네임스페이스와 마운트 네임스페이스에 셸을 시작하고, 그 셸에서 새 마운트를 몇 개 만듭니다.

    ```text
    $ PS1='sh1# ' unshare -Urnm
    sh1# mount -t tmpfs tmpfs /etc  # Mount empty tmpfs at /etc
    sh1# mount --bind /usr /dev     # Mount /usr at /dev
    sh1# echo $$
    27123
    ```

    두 번째 터미널 창에서는 초기 마운트 네임스페이스에서 초기 네임스페이스와 새 네임스페이스에 있는 해당 마운트의 내용을 살펴봅니다.

    ```text
    $ PS1='sh2# ' sudo sh
    sh2# ls /etc | wc -l                  # In initial NS
    309
    sh2# ls /proc/27123/root/etc | wc -l  # /etc in other NS
    0                                     # The empty tmpfs dir
    sh2# ls /dev | wc -l                  # In initial NS
    205
    sh2# ls /proc/27123/root/dev | wc -l  # /dev in other NS
    11                                    # Actually bind
                                          # mounted to /usr
    sh2# ls /usr | wc -l                  # /usr in initial NS
    11
    ```

    다중 스레드 프로세스에서 주 스레드가 이미 종료되었으면(보통 [pthread_exit(3)](https://man7.org/linux/man-pages/man3/pthread_exit.3.html)을 호출하여) `/proc/[pid]/root` 심볼릭 링크의 내용을 사용할 수 없습니다.

    이 심볼릭 링크를 역참조하거나 읽는([readlink(2)](https://man7.org/linux/man-pages/man2/readlink.2.html)) 권한은 ptrace 접근 모드 `PTRACE_MODE_READ_FSCREDS` 검사로 관리됩니다. [ptrace(2)](https://man7.org/linux/man-pages/man2/ptrace.2.html)를 참고하세요.

-   `/proc/[pid]/projid_map`(Linux 3.7부터)

    [user_namespaces(7)](https://man7.org/linux/man-pages/man7/user_namespaces.7.html)를 참고하세요.

-   `/proc/[pid]/seccomp`(Linux 2.6.12부터 2.6.22까지)

    이 파일을 사용해 프로세스의 보안 컴퓨팅(seccomp) 모드 설정을 읽고 변경할 수 있습니다. 프로세스가 seccomp 모드가 아니면 값 0이, 엄격한 seccomp 모드이면([seccomp(2)](https://man7.org/linux/man-pages/man2/seccomp.2.html) 참고) 값 1이 들어 있습니다. 이 파일에 1을 쓰면 프로세스가 되돌릴 수 없이 엄격한 seccomp 모드가 됩니다. (이후 파일에 쓰려는 시도는 `EPERM` 오류로 실패합니다.)

    Linux 2.6.23에서 이 파일은 사라졌으며, [prctl(2)](https://man7.org/linux/man-pages/man2/prctl.2.html) `PR_GET_SECCOMP`와 `PR_SET_SECCOMP` 작업으로(나중에는 [seccomp(2)](https://man7.org/linux/man-pages/man2/seccomp.2.html)와 `/proc/[pid]/status`의 *Seccomp* 필드로) 대체되었습니다.

-   `/proc/[pid]/setgroups`(Linux 3.19부터)

    [user_namespaces(7)](https://man7.org/linux/man-pages/man7/user_namespaces.7.html)를 참고하세요.

-   `/proc/[pid]/smaps`(Linux 2.6.14부터)

    이 파일은 프로세스의 각 매핑에 대한 메모리 소비를 보여 줍니다. ([pmap(1)](https://man7.org/linux/man-pages/man1/pmap.1.html) 명령은 비슷한 정보를 파싱하기 더 쉬울 수 있는 형태로 표시합니다.) 각 매핑에는 다음과 같은 일련의 줄이 있습니다.

    ```text
    00400000-0048a000 r-xp 00000000 fd:03 960637       /bin/bash
    Size:                552 kB
    Rss:                 460 kB
    Pss:                 100 kB
    Shared_Clean:        452 kB
    Shared_Dirty:          0 kB
    Private_Clean:         8 kB
    Private_Dirty:         0 kB
    Referenced:          460 kB
    Anonymous:             0 kB
    AnonHugePages:         0 kB
    ShmemHugePages:        0 kB
    ShmemPmdMapped:        0 kB
    Swap:                  0 kB
    KernelPageSize:        4 kB
    MMUPageSize:           4 kB
    KernelPageSize:        4 kB
    MMUPageSize:           4 kB
    Locked:                0 kB
    ProtectionKey:         0
    VmFlags: rd ex mr mw me dw
    ```

    이 줄 가운데 첫 번째 줄은 `/proc/[pid]/maps`에서 매핑에 대해 표시되는 것과 같은 정보를 보여 줍니다. 그다음 줄들은 매핑의 크기, 매핑 중 현재 RAM에 상주하는 양("Rss"), 이 매핑에서 프로세스의 비례 몫("Pss"), 매핑에 있는 클린 공유 페이지와 더티 공유 페이지의 수, 매핑에 있는 클린 전용 페이지와 더티 전용 페이지의 수를 보여 줍니다. "Referenced"는 현재 참조되었거나 접근된 것으로 표시된 메모리의 양을 나타냅니다. "Anonymous"는 어떤 파일에도 속하지 않는 메모리의 양을 보여 줍니다. "Swap"은 익명이 될 메모리 중 사용되고 있지만 스왑으로 나가 있는 양을 보여 줍니다.

    "KernelPageSize" 줄(Linux 2.6.29부터 사용 가능)은 커널이 가상 메모리 영역의 기반으로 사용하는 페이지 크기입니다. 이는 대부분의 경우 MMU가 사용하는 크기와 일치합니다. 하지만 PPC64 커널에서는 한 가지 반례가 있습니다. 기본 페이지 크기로 64kB를 사용하는 커널이 오래된 프로세서의 MMU에는 여전히 4kB 페이지를 사용할 수 있습니다. 두 속성을 구분하기 위해 "MMUPageSize" 줄(역시 Linux 2.6.29부터 사용 가능)은 MMU가 사용하는 페이지 크기를 보고합니다.

    "Locked"는 매핑이 메모리에 잠겨 있는지 여부를 나타냅니다.

    "ProtectionKey" 줄(Linux 4.9부터 사용 가능, x86만 해당)에는 가상 메모리 영역과 연관된 메모리 보호 키([pkeys(7)](https://man7.org/linux/man-pages/man7/pkeys.7.html) 참고)가 들어 있습니다. 이 항목은 커널이 `CONFIG_X86_INTEL_MEMORY_PROTECTION_KEYS` 구성 옵션(Linux 4.6부터)으로 빌드된 경우에만 있습니다.

    "VmFlags" 줄(Linux 3.8부터 사용 가능)은 가상 메모리 영역과 연관된 커널 플래그를 나타내며, 다음 두 글자 코드를 사용해 인코딩됩니다.

    ```text
    rd  - readable
    wr  - writable
    ex  - executable
    sh  - shared
    mr  - may read
    mw  - may write
    me  - may execute
    ms  - may share
    gd  - stack segment grows down
    pf  - pure PFN range
    dw  - disabled write to the mapped file
    lo  - pages are locked in memory
    io  - memory mapped I/O area
    sr  - sequential read advise provided
    rr  - random read advise provided
    dc  - do not copy area on fork
    de  - do not expand area on remapping
    ac  - area is accountable
    nr  - swap space is not reserved for the area
    ht  - area uses huge tlb pages
    sf  - perform synchronous page faults (since Linux 4.15)
    nl  - non-linear mapping (removed in Linux 4.0)
    ar  - architecture specific flag
    wf  - wipe on fork (since Linux 4.14)
    dd  - do not include area into core dump
    sd  - soft-dirty flag (since Linux 3.13)
    mm  - mixed map area
    hg  - huge page advise flag
    nh  - no-huge page advise flag
    mg  - mergeable advise flag
    um  - userfaultfd missing pages tracking (since Linux 4.3)
    uw  - userfaultfd wprotect pages tracking (since Linux 4.3)
    ```

    `/proc/[pid]/smaps` 파일은 `CONFIG_PROC_PAGE_MONITOR` 커널 구성 옵션이 활성화된 경우에만 있습니다.

-   `/proc/[pid]/stack`(Linux 2.6.29부터)

    이 파일은 이 프로세스의 커널 스택에 있는 함수 호출의 심볼릭 추적을 제공합니다. 이 파일은 커널이 `CONFIG_STACKTRACE` 구성 옵션으로 빌드된 경우에만 제공됩니다.

    이 파일에 접근하는 권한은 ptrace 접근 모드 `PTRACE_MODE_ATTACH_FSCREDS` 검사로 관리됩니다. [ptrace(2)](https://man7.org/linux/man-pages/man2/ptrace.2.html)를 참고하세요.

-   `/proc/[pid]/stat`

    프로세스에 대한 상태 정보입니다. [ps(1)](https://man7.org/linux/man-pages/man1/ps.1.html)가 사용합니다. 커널 소스 파일 `fs/proc/array.c`에 정의되어 있습니다.

    필드를 순서대로, 알맞은 [scanf(3)](https://man7.org/linux/man-pages/man3/scanf.3.html) 형식 지정자와 함께 아래에 나열합니다. 이 필드 중 일부가 유효한 정보를 표시하는지는 ptrace 접근 모드 `PTRACE_MODE_READ_FSCREDS` \| `PTRACE_MODE_NOAUDIT` 검사로 관리됩니다([ptrace(2)](https://man7.org/linux/man-pages/man2/ptrace.2.html) 참고). 검사에서 접근이 거부되면 필드 값은 0으로 표시됩니다. 영향을 받는 필드는 \[PT\] 표시로 나타냅니다.

    -   (1) `pid` %d

        프로세스 ID입니다.

    -   (2) *comm* %s

        괄호로 묶인 실행 파일의 파일 이름입니다. (종료 널 바이트를 포함하여) `TASK_COMM_LEN`(16)자보다 긴 문자열은 조용히 잘립니다. 실행 파일이 스왑 아웃되었는지와 관계없이 보입니다.

    -   (3) *state* %c

        프로세스 상태를 나타내는 다음 문자 중 하나입니다.

        -   R

            실행 중

        -   S

            중단 가능한 대기 상태로 잠들어 있음

        -   D

            중단할 수 없는 디스크 대기 상태

        -   Z

            좀비

        -   T

            (시그널로) 정지됨 또는 (Linux 2.6.33 이전) 추적 정지됨

        -   t

            추적 정지(Linux 2.6.33 이후)

        -   W

            페이징 중(Linux 2.6.0 이전만 해당)

        -   X

            종료됨(Linux 2.6.0 이후)

        -   x

            종료됨(Linux 2.6.33부터 3.13까지만)

        -   K

            Wakekill(Linux 2.6.33부터 3.13까지만)

        -   W

            깨어나는 중(Linux 2.6.33부터 3.13까지만)

        -   P

            파킹됨(Linux 3.9부터 3.13까지만)

    -   (4) *ppid* %d

        이 프로세스의 부모의 PID입니다.

    -   (5) *pgrp* %d

        프로세스의 프로세스 그룹 ID입니다.

    -   (6) *session* %d

        프로세스의 세션 ID입니다.

    -   (7) `tty_nr` %d

        프로세스의 제어 터미널입니다. (장치 부 번호는 비트 31–20과 7–0의 조합에 들어 있고, 장치 주 번호는 비트 15–8에 있습니다.)

    -   (8) *tpgid* %d

        프로세스의 제어 터미널의 포그라운드 프로세스 그룹 ID입니다.

    -   (9) *flags* %u

        프로세스의 커널 플래그 워드입니다. 비트의 의미는 Linux 커널 소스 파일 `include/linux/sched.h`의 PF\_\* 정의를 참고하세요. 세부 사항은 커널 버전에 따라 다릅니다.

        Linux 2.6 이전에 이 필드의 형식은 %lu였습니다.

    -   (10) *minflt* %lu

        프로세스가 일으킨, 디스크에서 메모리 페이지를 로드할 필요가 없었던 마이너 폴트의 수입니다.

    -   (11) *cminflt* %lu

        프로세스가 기다린 자식들이 일으킨 마이너 폴트의 수입니다.

    -   (12) *majflt* %lu

        프로세스가 일으킨, 디스크에서 메모리 페이지를 로드해야 했던 메이저 폴트의 수입니다.

    -   (13) *cmajflt* %lu

        프로세스가 기다린 자식들이 일으킨 메이저 폴트의 수입니다.

    -   (14) *utime* %lu

        이 프로세스가 사용자 모드에서 스케줄링된 시간이며, 클록 틱 단위로 측정됩니다(`sysconf(_SC_CLK_TCK)`로 나누세요). 게스트 시간 필드를 모르는 애플리케이션이 계산에서 그 시간을 빠뜨리지 않도록 게스트 시간 `guest_time`(가상 CPU를 실행하는 데 쓴 시간, 아래 참고)을 포함합니다.

    -   (15) *stime* %lu

        이 프로세스가 커널 모드에서 스케줄링된 시간이며, 클록 틱 단위로 측정됩니다(`sysconf(_SC_CLK_TCK)`로 나누세요).

    -   (16) *cutime* %ld

        이 프로세스가 기다린 자식들이 사용자 모드에서 스케줄링된 시간이며, 클록 틱 단위로 측정됩니다(`sysconf(_SC_CLK_TCK)`로 나누세요). ([times(2)](https://man7.org/linux/man-pages/man2/times.2.html)도 참고하세요.) 게스트 시간 `cguest_time`(가상 CPU를 실행하는 데 쓴 시간, 아래 참고)을 포함합니다.

    -   (17) *cstime* %ld

        이 프로세스가 기다린 자식들이 커널 모드에서 스케줄링된 시간이며, 클록 틱 단위로 측정됩니다(`sysconf(_SC_CLK_TCK)`로 나누세요).

    -   (18) *priority* %ld

        (Linux 2.6에 대한 설명) 실시간 스케줄링 정책(아래의 *policy*, [sched_setscheduler(2)](https://man7.org/linux/man-pages/man2/sched_setscheduler.2.html) 참고)으로 실행되는 프로세스의 경우, 스케줄링 우선순위의 부호를 바꾸고 1을 뺀 값입니다. 즉, 실시간 우선순위 1에서 99에 해당하는 -2에서 -100 범위의 숫자입니다. 실시간이 아닌 스케줄링 정책으로 실행되는 프로세스의 경우, 커널에 표현된 원시 nice 값([setpriority(2)](https://man7.org/linux/man-pages/man2/setpriority.2.html))입니다. 커널은 nice 값을 0(높음)에서 39(낮음) 범위의 숫자로 저장하며, 이는 사용자에게 보이는 nice 범위 -20에서 19에 해당합니다.

        Linux 2.6 이전에 이 값은 이 프로세스에 부여된 스케줄러 가중치에 기반하여 조정된 값이었습니다.

    -   (19) *nice* %ld

        nice 값([setpriority(2)](https://man7.org/linux/man-pages/man2/setpriority.2.html) 참고)이며, 19(낮은 우선순위)에서 -20(높은 우선순위) 범위의 값입니다.

    -   (20) `num_threads` %ld

        이 프로세스의 스레드 수입니다(Linux 2.6부터). 커널 2.6 이전에 이 필드는 이전에 제거된 필드의 자리 표시자로 0이 하드코딩되어 있었습니다.

    -   (21) *itrealvalue* %ld

        간격 타이머로 인해 다음 `SIGALRM`이 프로세스에 전송되기까지의 시간이며 jiffy 단위입니다. 커널 2.6.17부터 이 필드는 더 이상 유지되지 않으며 0이 하드코딩되어 있습니다.

    -   (22) *starttime* %llu

        시스템 부팅 후 프로세스가 시작된 시간입니다. Linux 2.6 이전 커널에서 이 값은 jiffy로 표현되었습니다. Linux 2.6부터 값은 클록 틱으로 표현됩니다(`sysconf(_SC_CLK_TCK)`로 나누세요).

        Linux 2.6 이전에 이 필드의 형식은 %lu였습니다.

    -   (23) *vsize* %lu

        가상 메모리 크기(바이트)입니다.

    -   (24) *rss* %ld

        상주 집합 크기(Resident Set Size): 프로세스가 실제 메모리에 가지고 있는 페이지 수입니다. 이는 텍스트, 데이터, 스택 공간으로 집계되는 페이지일 뿐입니다. 요구에 따라 아직 로드되지 않은 페이지나 스왑 아웃된 페이지는 포함하지 않습니다. 이 값은 정확하지 않습니다. 아래의 `/proc/[pid]/statm`을 참고하세요.

    -   (25) *rsslim* %lu

        프로세스의 rss에 대한 현재 소프트 제한(바이트)입니다. [getrlimit(2)](https://man7.org/linux/man-pages/man2/getrlimit.2.html)의 `RLIMIT_RSS` 설명을 참고하세요.

    -   (26) *startcode* %lu \[PT\]

        프로그램 텍스트가 실행될 수 있는 영역의 시작 주소입니다(이 주소 위에서 실행될 수 있습니다).

    -   (27) *endcode* %lu \[PT\]

        프로그램 텍스트가 실행될 수 있는 영역의 끝 주소입니다(이 주소 아래에서 실행될 수 있습니다).

    -   (28) *startstack* %lu \[PT\]

        스택의 시작(즉, 바닥) 주소입니다.

    -   (29) *kstkesp* %lu \[PT\]

        프로세스의 커널 스택 페이지에서 찾은 ESP(스택 포인터)의 현재 값입니다.

    -   (30) *kstkeip* %lu \[PT\]

        현재 EIP(명령어 포인터)입니다.

    -   (31) *signal* %lu

        보류 중인 시그널의 비트맵이며 10진수로 표시됩니다. 실시간 시그널에 대한 정보를 제공하지 않으므로 더 이상 사용되지 않습니다. 대신 `/proc/[pid]/status`를 사용하세요.

    -   (32) *blocked* %lu

        차단된 시그널의 비트맵이며 10진수로 표시됩니다. 실시간 시그널에 대한 정보를 제공하지 않으므로 더 이상 사용되지 않습니다. 대신 `/proc/[pid]/status`를 사용하세요.

    -   (33) *sigignore* %lu

        무시되는 시그널의 비트맵이며 10진수로 표시됩니다. 실시간 시그널에 대한 정보를 제공하지 않으므로 더 이상 사용되지 않습니다. 대신 `/proc/[pid]/status`를 사용하세요.

    -   (34) *sigcatch* %lu

        잡힌 시그널의 비트맵이며 10진수로 표시됩니다. 실시간 시그널에 대한 정보를 제공하지 않으므로 더 이상 사용되지 않습니다. 대신 `/proc/[pid]/status`를 사용하세요.

    -   (35) *wchan* %lu \[PT\]

        프로세스가 기다리고 있는 "채널"입니다. 프로세스가 잠들어 있는 커널 안 위치의 주소입니다. 해당하는 심볼 이름은 `/proc/[pid]/wchan`에서 찾을 수 있습니다.

    -   (36) *nswap* %lu

        스왑된 페이지 수입니다(유지되지 않음).

    -   (37) *cnswap* %lu

        자식 프로세스의 누적 *nswap*입니다(유지되지 않음).

    -   (38) `exit_signal` %d(Linux 2.1.22부터)

        프로세스가 종료될 때 부모에게 보낼 시그널입니다.

    -   (39) *processor* %d(Linux 2.2.8부터)

        마지막으로 실행된 CPU 번호입니다.

    -   (40) `rt_priority` %u(Linux 2.5.19부터)

        실시간 스케줄링 우선순위입니다. 실시간 정책으로 스케줄링되는 프로세스의 경우 1에서 99 범위의 숫자이고, 실시간이 아닌 프로세스의 경우 0입니다([sched_setscheduler(2)](https://man7.org/linux/man-pages/man2/sched_setscheduler.2.html) 참고).

    -   (41) *policy* %u(Linux 2.5.19부터)

        스케줄링 정책입니다([sched_setscheduler(2)](https://man7.org/linux/man-pages/man2/sched_setscheduler.2.html) 참고). `linux/sched.h`의 SCHED\_\* 상수를 사용해 해석하세요.

        Linux 2.6.22 이전에 이 필드의 형식은 %lu였습니다.

    -   (42) `delayacct_blkio_ticks` %llu(Linux 2.6.18부터)

        집계된 블록 I/O 지연이며, 클록 틱(센티초) 단위로 측정됩니다.

    -   (43) `guest_time` %lu(Linux 2.6.24부터)

        프로세스의 게스트 시간(게스트 운영 체제를 위해 가상 CPU를 실행하는 데 쓴 시간)이며, 클록 틱 단위로 측정됩니다(`sysconf(_SC_CLK_TCK)`로 나누세요).

    -   (44) `cguest_time` %ld(Linux 2.6.24부터)

        프로세스의 자식들의 게스트 시간이며, 클록 틱 단위로 측정됩니다(`sysconf(_SC_CLK_TCK)`로 나누세요).

    -   (45) `start_data` %lu(Linux 3.3부터) \[PT\]

        프로그램의 초기화된 데이터와 초기화되지 않은(BSS) 데이터가 배치되는 영역의 시작 주소입니다(이 주소 위에 배치됩니다).

    -   (46) `end_data` %lu(Linux 3.3부터) \[PT\]

        프로그램의 초기화된 데이터와 초기화되지 않은(BSS) 데이터가 배치되는 영역의 끝 주소입니다(이 주소 아래에 배치됩니다).

    -   (47) `start_brk` %lu(Linux 3.3부터) \[PT\]

        [brk(2)](https://man7.org/linux/man-pages/man2/brk.2.html)로 프로그램 힙을 확장할 수 있는 영역의 시작 주소입니다(이 주소 위로 확장할 수 있습니다).

    -   (48) `arg_start` %lu(Linux 3.5부터) \[PT\]

        프로그램 명령줄 인수(`argv`)가 배치되는 영역의 시작 주소입니다(이 주소 위에 배치됩니다).

    -   (49) `arg_end` %lu(Linux 3.5부터) \[PT\]

        프로그램 명령줄 인수(`argv`)가 배치되는 영역의 끝 주소입니다(이 주소 아래에 배치됩니다).

    -   (50) `env_start` %lu(Linux 3.5부터) \[PT\]

        프로그램 환경이 배치되는 영역의 시작 주소입니다(이 주소 위에 배치됩니다).

    -   (51) `env_end` %lu(Linux 3.5부터) \[PT\]

        프로그램 환경이 배치되는 영역의 끝 주소입니다(이 주소 아래에 배치됩니다).

    -   (52) `exit_code` %d(Linux 3.5부터) \[PT\]

        [waitpid(2)](wait.2.md)가 보고하는 형태의 스레드 종료 상태입니다.

-   `/proc/[pid]/statm`

    메모리 사용량에 대한 정보를 페이지 단위로 제공합니다. 열은 다음과 같습니다.

    ```text
    size       (1) total program size
               (same as VmSize in /proc/[pid]/status)
    resident   (2) resident set size
               (inaccurate; same as VmRSS in /proc/[pid]/status)
    shared     (3) number of resident shared pages
               (i.e., backed by a file)
               (inaccurate; same as RssFile+RssShmem in
               /proc/[pid]/status)
    text       (4) text (code)
    lib        (5) library (unused since Linux 2.6; always 0)
    data       (6) data + stack
    dt         (7) dirty pages (unused since Linux 2.6; always 0)
    ```

    커널 내부의 확장성 최적화 때문에 이 값 중 일부는 정확하지 않습니다. 정확한 값이 필요하면 대신 `/proc/[pid]/smaps`나 `/proc/[pid]/smaps_rollup`을 사용하세요. 훨씬 느리지만 정확하고 상세한 정보를 제공합니다.

-   `/proc/[pid]/status`

    `/proc/[pid]/stat`과 `/proc/[pid]/statm`에 있는 정보의 상당 부분을 사람이 파싱하기 더 쉬운 형식으로 제공합니다. 다음은 예입니다.

    ```text
    $ cat /proc/$$/status
    Name:   bash
    Umask:  0022
    State:  S (sleeping)
    Tgid:   17248
    Ngid:   0
    Pid:    17248
    PPid:   17200
    TracerPid:      0
    Uid:    1000    1000    1000    1000
    Gid:    100     100     100     100
    FDSize: 256
    Groups: 16 33 100
    NStgid: 17248
    NSpid:  17248
    NSpgid: 17248
    NSsid:  17200
    VmPeak:	  131168 kB
    VmSize:	  131168 kB
    VmLck:	       0 kB
    VmPin:	       0 kB
    VmHWM:	   13484 kB
    VmRSS:	   13484 kB
    RssAnon:	   10264 kB
    RssFile:	    3220 kB
    RssShmem:	       0 kB
    VmData:	   10332 kB
    VmStk:	     136 kB
    VmExe:	     992 kB
    VmLib:	    2104 kB
    VmPTE:	      76 kB
    VmPMD:	      12 kB
    VmSwap:	       0 kB
    HugetlbPages:          0 kB		# 4.4
    CoreDumping:	0                       # 4.15
    Threads:        1
    SigQ:   0/3067
    SigPnd: 0000000000000000
    ShdPnd: 0000000000000000
    SigBlk: 0000000000010000
    SigIgn: 0000000000384004
    SigCgt: 000000004b813efb
    CapInh: 0000000000000000
    CapPrm: 0000000000000000
    CapEff: 0000000000000000
    CapBnd: ffffffffffffffff
    CapAmb:	0000000000000000
    NoNewPrivs:     0
    Seccomp:        0
    Speculation_Store_Bypass:       vulnerable
    Cpus_allowed:   00000001
    Cpus_allowed_list:      0
    Mems_allowed:   1
    Mems_allowed_list:      0
    voluntary_ctxt_switches:        150
    nonvoluntary_ctxt_switches:     545
    ```

    필드는 다음과 같습니다.

    -   *Name*

        이 프로세스가 실행한 명령입니다. (종료 널 바이트를 포함하여) `TASK_COMM_LEN`(16)자보다 긴 문자열은 조용히 잘립니다.

    -   *Umask*

        앞에 0이 붙은 8진수로 표현된 프로세스 umask입니다. [umask(2)](https://man7.org/linux/man-pages/man2/umask.2.html)를 참고하세요. (Linux 4.7부터.)

    -   *State*

        프로세스의 현재 상태입니다. "R (running)", "S (sleeping)", "D (disk sleep)", "T (stopped)", "t (tracing stop)", "Z (zombie)", "X (dead)" 중 하나입니다.

    -   *Tgid*

        스레드 그룹 ID(즉, 프로세스 ID)입니다.

    -   *Ngid*

        NUMA 그룹 ID입니다(없으면 0, Linux 3.13부터).

    -   *Pid*

        스레드 ID입니다([gettid(2)](https://man7.org/linux/man-pages/man2/gettid.2.html) 참고).

    -   *PPid*

        부모 프로세스의 PID입니다.

    -   `TracerPid`

        이 프로세스를 추적하는 프로세스의 PID입니다(추적되고 있지 않으면 0).

    -   *Uid*, *Gid*

        실제, 유효, 저장된 set, 파일 시스템 UID(GID)입니다.

    -   *FDSize*

        현재 할당된 파일 디스크립터 슬롯의 수입니다.

    -   *Groups*

        보조 그룹 목록입니다.

    -   *NStgid*

        `[pid]`가 속한 각 PID 네임스페이스에서의 스레드 그룹 ID(즉, PID)입니다. 맨 왼쪽 항목은 이 procfs를 마운트한 프로세스의 PID 네임스페이스(커널이 마운트했으면 루트 네임스페이스)에 대한 값을 보여 주며, 그 뒤로 차례로 중첩된 내부 네임스페이스에서의 값이 이어집니다. (Linux 4.1부터.)

    -   *NSpid*

        `[pid]`가 속한 각 PID 네임스페이스에서의 스레드 ID입니다. 필드의 순서는 *NStgid*와 같습니다. (Linux 4.1부터.)

    -   *NSpgid*

        `[pid]`가 속한 각 PID 네임스페이스에서의 프로세스 그룹 ID입니다. 필드의 순서는 *NStgid*와 같습니다. (Linux 4.1부터.)

    -   *NSsid*

        자손 네임스페이스 세션 ID 계층 구조. `[pid]`가 속한 각 PID 네임스페이스에서의 세션 ID입니다. 필드의 순서는 *NStgid*와 같습니다. (Linux 4.1부터.)

    -   `VmPeak`

        최대 가상 메모리 크기입니다.

    -   `VmSize`

        가상 메모리 크기입니다.

    -   `VmLck`

        잠긴 메모리 크기입니다([mlock(2)](https://man7.org/linux/man-pages/man2/mlock.2.html) 참고).

    -   `VmPin`

        고정된 메모리 크기입니다(Linux 3.2부터). 무언가가 물리 메모리에 직접 접근해야 하므로 이동할 수 없는 페이지입니다.

    -   `VmHWM`

        최대 상주 집합 크기("최고 수위")입니다. 이 값은 정확하지 않습니다. 위의 `/proc/[pid]/statm`을 참고하세요.

    -   `VmRSS`

        상주 집합 크기입니다. 여기의 값은 `RssAnon`, `RssFile`, `RssShmem`의 합이라는 점에 유의하세요. 이 값은 정확하지 않습니다. 위의 `/proc/[pid]/statm`을 참고하세요.

    -   `RssAnon`

        상주하는 익명 메모리의 크기입니다(Linux 4.5부터). 이 값은 정확하지 않습니다. 위의 `/proc/[pid]/statm`을 참고하세요.

    -   `RssFile`

        상주하는 파일 매핑의 크기입니다(Linux 4.5부터). 이 값은 정확하지 않습니다. 위의 `/proc/[pid]/statm`을 참고하세요.

    -   `RssShmem`

        상주하는 공유 메모리의 크기입니다(System V 공유 메모리, [tmpfs(5)](https://man7.org/linux/man-pages/man5/tmpfs.5.html)의 매핑, 공유 익명 매핑을 포함, Linux 4.5부터).

    -   `VmData`, `VmStk`, `VmExe`

        데이터, 스택, 텍스트 세그먼트의 크기입니다. 이 값은 정확하지 않습니다. 위의 `/proc/[pid]/statm`을 참고하세요.

    -   `VmLib`

        공유 라이브러리 코드 크기입니다.

    -   `VmPTE`

        페이지 테이블 엔트리 크기입니다(Linux 2.6.10부터).

    -   `VmPMD`

        2단계 페이지 테이블의 크기입니다(Linux 4.0에서 추가되고 Linux 4.15에서 제거됨).

    -   `VmSwap`

        익명 전용 페이지가 스왑 아웃된 가상 메모리 크기입니다. shmem 스왑 사용량은 포함하지 않습니다(Linux 2.6.34부터). 이 값은 정확하지 않습니다. 위의 `/proc/[pid]/statm`을 참고하세요.

    -   `HugetlbPages`

        hugetlb 메모리 부분의 크기입니다(Linux 4.4부터).

    -   `CoreDumping`

        프로세스가 현재 코어를 덤프하고 있으면 값 1이, 그렇지 않으면 0이 들어 있습니다(Linux 4.15부터). 모니터링 프로세스는 이 정보를 사용해, 현재 코어를 덤프하고 있는 프로세스를 종료하여 코어 덤프 파일이 손상되는 일을 피할 수 있습니다.

    -   *Threads*

        이 스레드가 들어 있는 프로세스의 스레드 수입니다.

    -   `SigQ`

        이 필드에는 이 프로세스의 실제 사용자 ID에 대해 큐에 있는 시그널과 관련된, 슬래시로 구분된 두 숫자가 들어 있습니다. 첫 번째 숫자는 이 실제 사용자 ID에 대해 현재 큐에 있는 시그널의 수이고, 두 번째 숫자는 이 프로세스의 큐에 있는 시그널 수에 대한 자원 제한입니다([getrlimit(2)](https://man7.org/linux/man-pages/man2/getrlimit.2.html)의 `RLIMIT_SIGPENDING` 설명 참고).

    -   `SigPnd`, `ShdPnd`

        스레드와 프로세스 전체에 대해 보류 중인 시그널의 마스크(16진수로 표현)입니다([pthreads(7)](https://man7.org/linux/man-pages/man7/pthreads.7.html)와 [signal(7)](signal.7.md) 참고).

    -   `SigBlk`, `SigIgn`, `SigCgt`

        차단된 시그널, 무시되는 시그널, 잡힌 시그널을 나타내는 마스크(16진수로 표현)입니다([signal(7)](signal.7.md) 참고).

    -   `CapInh`, `CapPrm`, `CapEff`

        상속 가능 집합, 허용 집합, 유효 집합에서 활성화된 기능 권한의 마스크(16진수로 표현)입니다([capabilities(7)](capabilities.7.md) 참고).

    -   `CapBnd`

        기능 권한 경계 집합이며 16진수로 표현됩니다(Linux 2.6.26부터, [capabilities(7)](capabilities.7.md) 참고).

    -   `CapAmb`

        앰비언트 기능 권한 집합이며 16진수로 표현됩니다(Linux 4.3부터, [capabilities(7)](capabilities.7.md) 참고).

    -   `NoNewPrivs`

        `no_new_privs` 비트의 값입니다(Linux 4.10부터, [prctl(2)](https://man7.org/linux/man-pages/man2/prctl.2.html) 참고).

    -   *Seccomp*

        프로세스의 seccomp 모드입니다(Linux 3.8부터, [seccomp(2)](https://man7.org/linux/man-pages/man2/seccomp.2.html) 참고). 0은 `SECCOMP_MODE_DISABLED`, 1은 `SECCOMP_MODE_STRICT`, 2는 `SECCOMP_MODE_FILTER`를 의미합니다. 이 필드는 커널이 `CONFIG_SECCOMP` 커널 구성 옵션을 활성화하여 빌드된 경우에만 제공됩니다.

    -   `Speculation_Store_Bypass`

        투기적 실행 결함 완화 상태입니다(Linux 4.17부터, [prctl(2)](https://man7.org/linux/man-pages/man2/prctl.2.html) 참고).

    -   `Cpus_allowed`

        이 프로세스가 실행될 수 있는 CPU의 16진수 마스크입니다(Linux 2.6.24부터, [cpuset(7)](https://man7.org/linux/man-pages/man7/cpuset.7.html) 참고).

    -   `Cpus_allowed_list`

        앞의 항목과 같지만 "목록 형식"입니다(Linux 2.6.26부터, [cpuset(7)](https://man7.org/linux/man-pages/man7/cpuset.7.html) 참고).

    -   `Mems_allowed`

        이 프로세스에 허용된 메모리 노드의 마스크입니다(Linux 2.6.24부터, [cpuset(7)](https://man7.org/linux/man-pages/man7/cpuset.7.html) 참고).

    -   `Mems_allowed_list`

        앞의 항목과 같지만 "목록 형식"입니다(Linux 2.6.26부터, [cpuset(7)](https://man7.org/linux/man-pages/man7/cpuset.7.html) 참고).

    -   `voluntary_ctxt_switches`, `nonvoluntary_ctxt_switches`

        자발적 컨텍스트 전환과 비자발적 컨텍스트 전환의 수입니다(Linux 2.6.23부터).

-   `/proc/[pid]/syscall`(Linux 2.6.27부터)

    이 파일은 프로세스가 현재 실행 중인 시스템 콜의 시스템 콜 번호와 인수 레지스터를 노출하며, 그 뒤에 스택 포인터와 프로그램 카운터 레지스터의 값이 이어집니다. 대부분의 시스템 콜은 더 적은 레지스터를 사용하지만, 여섯 개 인수 레지스터의 값이 모두 노출됩니다.

    프로세스가 차단되어 있지만 시스템 콜 안에 있지 않으면, 파일은 시스템 콜 번호 대신 -1을 표시하고 그 뒤에 스택 포인터와 프로그램 카운터의 값만 표시합니다. 프로세스가 차단되어 있지 않으면 파일에는 문자열 "running"만 들어 있습니다.

    이 파일은 커널이 `CONFIG_HAVE_ARCH_TRACEHOOK`으로 구성된 경우에만 있습니다.

    이 파일에 접근하는 권한은 ptrace 접근 모드 `PTRACE_MODE_ATTACH_FSCREDS` 검사로 관리됩니다. [ptrace(2)](https://man7.org/linux/man-pages/man2/ptrace.2.html)를 참고하세요.

-   `/proc/[pid]/task`(Linux 2.6.0부터)

    프로세스의 스레드마다 하위 디렉터리가 하나씩 들어 있는 디렉터리입니다. 각 하위 디렉터리의 이름은 스레드의 숫자 스레드 ID(`[tid]`)입니다([gettid(2)](https://man7.org/linux/man-pages/man2/gettid.2.html) 참고).

    이 하위 디렉터리에는 각각 `/proc/[pid]` 디렉터리 아래와 이름과 내용이 같은 파일 집합이 있습니다. 모든 스레드가 공유하는 속성의 경우, `task/[tid]` 하위 디렉터리에 있는 각 파일의 내용은 부모 `/proc/[pid]` 디렉터리의 해당 파일과 같습니다(예를 들어 다중 스레드 프로세스에서 모든 `task/[tid]/cwd` 파일은 부모 디렉터리의 `/proc/[pid]/cwd` 파일과 값이 같습니다. 프로세스의 모든 스레드가 작업 디렉터리를 공유하기 때문입니다). 스레드마다 다른 속성의 경우, `task/[tid]` 아래의 해당 파일은 값이 다를 수 있거나(예를 들어 각 `task/[tid]/status` 파일의 여러 필드는 스레드마다 다를 수 있습니다), `/proc/[pid]`에 아예 존재하지 않을 수도 있습니다.

    다중 스레드 프로세스에서 주 스레드가 이미 종료되었으면(보통 [pthread_exit(3)](https://man7.org/linux/man-pages/man3/pthread_exit.3.html)을 호출하여) `/proc/[pid]/task` 디렉터리의 내용을 사용할 수 없습니다.

-   `/proc/[pid]/task/[tid]/children`(Linux 3.5부터)

    이 태스크의 자식 태스크를 공백으로 구분한 목록입니다. 각 자식 태스크는 TID로 표현됩니다.

    이 옵션은 체크포인트 복원(CRIU) 시스템에서 사용하기 위한 것이며, 모든 자식 프로세스가 정지되거나 동결된 경우에만 자식 목록을 신뢰할 수 있게 제공합니다. 파일을 읽는 동안 대상 태스크의 자식이 종료되면 제대로 동작하지 않습니다! 종료되는 자식 때문에 종료되지 않는 자식이 목록에서 누락될 수 있습니다. 이 때문에 검사 대상 태스크와 그 자식이 동결되어 있지 않으면 이 인터페이스는 고전적인 PID 기반 접근 방법보다도 더 신뢰할 수 없으며, 대부분의 코드는 아마 이 인터페이스를 사용하지 않아야 할 것입니다.

    Linux 4.2까지 이 파일의 존재 여부는 `CONFIG_CHECKPOINT_RESTORE` 커널 구성 옵션으로 관리되었습니다. Linux 4.2부터는 `CONFIG_PROC_CHILDREN` 옵션으로 관리됩니다.

-   `/proc/[pid]/timers`(Linux 3.10부터)

    이 프로세스의 POSIX 타이머 목록입니다. 각 타이머는 문자열 "ID:"로 시작하는 줄로 나열됩니다. 예를 들면 다음과 같습니다.

    ```text
    ID: 1
    signal: 60/00007fff86e452a8
    notify: signal/pid.2634
    ClockID: 0
    ID: 0
    signal: 60/00007fff86e452a8
    notify: signal/pid.2634
    ClockID: 1
    ```

    각 타이머에 대해 표시되는 줄의 의미는 다음과 같습니다.

    -   `ID`

        이 타이머의 ID입니다. 이는 [timer_create(2)](https://man7.org/linux/man-pages/man2/timer_create.2.html)가 반환하는 타이머 ID와 같지 않습니다. `siginfo_t` 구조체의 `si_timerid` 필드를 통해 얻을 수 있는 것과 같은 커널 내부 ID입니다([sigaction(2)](https://man7.org/linux/man-pages/man2/sigaction.2.html) 참고).

    -   *signal*

        이 타이머가 알림을 전달하는 데 사용하는 시그널 번호이며, 그 뒤에 슬래시와 시그널 핸들러에 제공되는 `sigev_value` 값이 이어집니다. 시그널로 알리는 타이머에만 유효합니다.

    -   *notify*

        슬래시 앞부분은 이 타이머가 알림을 전달하는 데 사용하는 메커니즘을 지정하며, "thread", "signal", "none" 중 하나입니다. 슬래시 바로 뒤에는 `SIGEV_THREAD_ID` 알림을 사용하는 타이머의 경우 문자열 "tid"가, 다른 메커니즘으로 알리는 타이머의 경우 "pid"가 옵니다. "." 뒤에는 타이머가 시그널로 알림을 전달하는 경우 시그널을 전달받을 프로세스의 PID(또는 스레드의 커널 스레드 ID)가 옵니다.

    -   `ClockID`

        이 필드는 타이머가 시간을 측정하는 데 사용하는 시계를 식별합니다. 대부분의 시계에서 이는 `<time.h>`로 노출되는 사용자 공간 `CLOCK_*` 상수 중 하나와 일치하는 숫자입니다. `CLOCK_PROCESS_CPUTIME_ID` 타이머는 이 필드에 값 -6으로 표시됩니다. `CLOCK_THREAD_CPUTIME_ID` 타이머는 이 필드에 값 -2로 표시됩니다.

    이 파일은 커널이 `CONFIG_CHECKPOINT_RESTORE`로 구성된 경우에만 사용할 수 있습니다.

-   `/proc/[pid]/timerslack_ns`(Linux 4.6부터)

    이 파일은 나노초로 표현된 프로세스의 "현재" 타이머 여유 값을 노출합니다. 이 파일은 쓸 수 있으므로 프로세스의 타이머 여유 값을 변경할 수 있습니다. 이 파일에 0을 쓰면 "현재" 타이머 여유가 "기본" 타이머 여유 값으로 재설정됩니다. 자세한 내용은 [prctl(2)](https://man7.org/linux/man-pages/man2/prctl.2.html)의 `PR_SET_TIMERSLACK` 설명을 참고하세요.

    처음에 이 파일에 접근하는 권한은 ptrace 접근 모드 `PTRACE_MODE_ATTACH_FSCREDS` 검사([ptrace(2)](https://man7.org/linux/man-pages/man2/ptrace.2.html) 참고)로 관리되었습니다. 하지만 이는 나중에 너무 엄격한 요구 사항으로 판단되었습니다(그리고 프로세스에 `CAP_SYS_PTRACE` 기능 권한을 요구하면 그 프로세스가 임의의 프로세스의 메모리를 보고 변경할 수도 있게 되는 부작용이 있었습니다). 따라서 Linux 4.9부터 이 파일에 접근하는 데는 (더 약한) `CAP_SYS_NICE` 기능 권한만 필요합니다.

-   `/proc/[pid]/uid_map`(Linux 3.5부터)

    [user_namespaces(7)](https://man7.org/linux/man-pages/man7/user_namespaces.7.html)를 참고하세요.

-   `/proc/[pid]/wchan`(Linux 2.6.0부터)

    프로세스가 잠들어 있는 커널 안 위치에 해당하는 심볼 이름입니다.

    이 파일에 접근하는 권한은 ptrace 접근 모드 `PTRACE_MODE_READ_FSCREDS` 검사로 관리됩니다. [ptrace(2)](https://man7.org/linux/man-pages/man2/ptrace.2.html)를 참고하세요.

-   `/proc/[tid]`

    스레드 그룹 리더가 아닌(즉, 스레드 ID가 프로세스 ID와 같지 않은) 실행 중인 스레드마다 숫자로 된 하위 디렉터리가 있으며, 하위 디렉터리의 이름은 스레드 ID입니다. 이 하위 디렉터리에는 각각 스레드 ID가 `tid`인 스레드의 정보를 노출하는 파일과 하위 디렉터리가 들어 있습니다. 이 디렉터리의 내용은 해당 `/proc/[pid]/task/[tid]` 디렉터리와 같습니다.

    `/proc/[tid]` 하위 디렉터리는 [getdents(2)](https://man7.org/linux/man-pages/man2/getdents.2.html)로 `/proc`을 순회할 때 보이지 *않습니다*(따라서 [ls(1)](https://man7.org/linux/man-pages/man1/ls.1.html)를 사용해 `/proc`의 내용을 볼 때도 보이지 *않습니다*). 하지만 이 디렉터리의 경로 이름은 경로 이름에 작용하는 시스템 콜에는 보입니다(즉, 인수로 사용할 수 있습니다).

-   `/proc/apm`

    커널을 컴파일할 때 `CONFIG_APM`이 정의된 경우의 고급 전원 관리 버전과 배터리 정보입니다.

-   `/proc/buddyinfo`

    이 파일에는 메모리 단편화 문제를 진단하는 데 사용되는 정보가 들어 있습니다. 각 줄은 노드의 식별자와 존의 이름으로 시작하며, 이 둘이 함께 메모리 영역을 식별합니다. 그 뒤에는 이 존이 나뉜 특정 차수의 사용 가능한 청크 수가 이어집니다. 특정 차수의 크기(바이트)는 다음 공식으로 구합니다.

    ```text
    (2^order) * PAGE_SIZE
    ```

    커널 안의 이진 버디 할당자 알고리즘은 할당 요청을 충족하고 메모리 단편화에 대응하기 위해, 하나의 청크를 더 낮은 차수의(따라서 크기가 절반인) 청크 두 개로 나누거나, 연속된 두 청크를 더 높은 차수의(따라서 크기가 두 배인) 더 큰 청크 하나로 합칩니다. 차수는 0부터 세기 시작할 때의 열 번호와 일치합니다.

    예를 들어 x86-64 시스템에서는 다음과 같습니다.

    ```text
    Node 0, zone     DMA     1    1    1    0    2    1    1    0    1    1    3
    Node 0, zone   DMA32    65   47    4   81   52   28   13   10    5    1  404
    Node 0, zone  Normal   216   55  189  101   84   38   37   27    5    3  587
    ```

    이 예제에는 존 세 개가 들어 있는 노드가 하나 있으며, 서로 다른 청크 크기가 11가지 있습니다. 페이지 크기가 4킬로바이트이면, `DMA`라는 첫 번째 존(x86에서 메모리의 처음 16메가바이트)에는 사용할 수 있는 4킬로바이트(차수 0) 청크가 1개, 4메가바이트(차수 10) 청크가 3개 있습니다.

    메모리가 심하게 단편화되어 있으면 높은 차수 청크의 카운터가 0이 되고, 큰 연속 영역의 할당이 실패합니다.

    존에 대한 자세한 정보는 `/proc/zoneinfo`에서 찾을 수 있습니다.

-   `/proc/bus`

    설치된 버스의 하위 디렉터리가 들어 있습니다.

-   `/proc/bus/pccard`

    커널을 컴파일할 때 `CONFIG_PCMCIA`가 설정된 경우의 PCMCIA 장치 하위 디렉터리입니다.

-   `/proc/bus/pccard/drivers`, `/proc/bus/pci`

    여러 버스 하위 디렉터리와 PCI 버스, 설치된 장치, 장치 드라이버에 대한 정보가 들어 있는 의사 파일이 있습니다. 이 파일 중 일부는 ASCII가 아닙니다.

-   `/proc/bus/pci/devices`

    PCI 장치에 대한 정보입니다. [lspci(8)](https://man7.org/linux/man-pages/man8/lspci.8.html)와 [setpci(8)](https://man7.org/linux/man-pages/man8/setpci.8.html)를 통해 접근할 수 있습니다.

-   `/proc/cgroups`(Linux 2.6.24부터)

    [cgroups(7)](cgroups.7.md)를 참고하세요.

-   `/proc/cmdline`

    부팅 시 Linux 커널에 전달된 인수입니다. 흔히 [lilo(8)](https://man7.org/linux/man-pages/man8/lilo.8.html)나 [grub(8)](https://man7.org/linux/man-pages/man8/grub.8.html) 같은 부트 관리자를 통해 전달됩니다.

-   `/proc/config.gz`(Linux 2.6부터)

    이 파일은 현재 실행 중인 커널을 빌드하는 데 사용된 구성 옵션을, (*make xconfig*, *make config* 등을 사용해) 커널을 구성할 때 만들어진 `.config` 파일에 표시되는 것과 같은 형식으로 노출합니다. 파일 내용은 압축되어 있습니다. [zcat(1)](https://man7.org/linux/man-pages/man1/zcat.1.html)과 [zgrep(1)](https://man7.org/linux/man-pages/man1/zgrep.1.html)을 사용해 보거나 검색하세요. 다음 파일이 변경되지 않은 한, `/proc/config.gz`의 내용은 다음 명령이 제공하는 것과 같습니다.

    ```text
    cat /lib/modules/$(uname -r)/build/.config
    ```

    `/proc/config.gz`는 커널이 `CONFIG_IKCONFIG_PROC`로 구성된 경우에만 제공됩니다.

-   `/proc/crypto`

    커널 crypto API가 제공하는 암호의 목록입니다. 자세한 내용은 커널 소스 디렉터리 `Documentation/crypto/`(4.10 이전에는 `Documentation/DocBook`)에서 볼 수 있는 커널 *Linux Kernel Crypto API* 문서를 참고하세요. 이 문서는 커널 소스 트리의 루트 디렉터리에서 *make htmldocs* 같은 명령을 사용해 빌드할 수 있습니다.

-   `/proc/cpuinfo`

    CPU와 시스템 아키텍처에 의존하는 항목의 모음이며, 지원하는 아키텍처마다 목록이 다릅니다. 두 가지 공통 항목은 CPU 번호를 제공하는 *processor*와, 커널 초기화 중에 계산되는 시스템 상수인 *bogomips*입니다. SMP 시스템에는 CPU마다 정보가 있습니다. [lscpu(1)](https://man7.org/linux/man-pages/man1/lscpu.1.html) 명령은 이 파일에서 정보를 수집합니다.

-   `/proc/devices`

    주 번호와 장치 그룹의 텍스트 목록입니다. MAKEDEV 스크립트가 커널과의 일관성을 위해 사용할 수 있습니다.

-   `/proc/diskstats`(Linux 2.5.69부터)

    이 파일에는 각 디스크 장치의 디스크 I/O 통계가 들어 있습니다. 자세한 내용은 Linux 커널 소스 파일 `Documentation/iostats.txt`를 참고하세요.

-   `/proc/dma`

    사용 중인 등록된 `ISA` DMA(직접 메모리 접근) 채널의 목록입니다.

-   `/proc/driver`

    빈 하위 디렉터리입니다.

-   `/proc/execdomains`

    실행 도메인(ABI personality)의 목록입니다.

-   `/proc/fb`

    커널을 컴파일하는 동안 `CONFIG_FB`가 정의된 경우의 프레임 버퍼 정보입니다.

-   `/proc/filesystems`

    커널이 지원하는 파일 시스템, 즉 커널에 컴파일되었거나 커널 모듈이 현재 로드된 파일 시스템의 텍스트 목록입니다. ([filesystems(5)](https://man7.org/linux/man-pages/man5/filesystems.5.html)도 참고하세요.) 파일 시스템에 "nodev"가 표시되어 있으면, 마운트할 블록 장치가 필요하지 않다는 의미입니다(예: 가상 파일 시스템, 네트워크 파일 시스템).

    참고로 [mount(8)](https://man7.org/linux/man-pages/man8/mount.8.html)는 파일 시스템이 지정되지 않았고 파일 시스템 유형을 알아내지 못했을 때 이 파일을 사용할 수 있습니다. 그러면 이 파일에 들어 있는 파일 시스템을 시도합니다("nodev"로 표시된 것은 제외).

-   `/proc/fs`

    마운트된 (특정) 파일 시스템에 대한 정보 파일이 들어 있는 하위 디렉터리들이 있습니다.

-   `/proc/ide`

    이 디렉터리는 IDE 버스가 있는 시스템에 존재합니다. 각 IDE 채널과 연결된 장치마다 디렉터리가 있습니다. 다음과 같은 파일이 있습니다.

    ```text
    cache              buffer size in KB
    capacity           number of sectors
    driver             driver version
    geometry           physical and logical geometry
    identify           in hexadecimal
    media              media type
    model              manufacturer's model number
    settings           drive settings
    smart_thresholds   IDE disk management thresholds (in hex)
    smart_values       IDE disk management values (in hex)
    ```

    [hdparm(8)](https://man7.org/linux/man-pages/man8/hdparm.8.html) 유틸리티를 사용하면 이 정보에 친숙한 형식으로 접근할 수 있습니다.

-   `/proc/interrupts`

    I/O 장치별, CPU별 인터럽트 수를 기록하는 데 사용됩니다. Linux 2.6.24부터, 적어도 i386과 x86-64 아키텍처에서는 NMI(마스크할 수 없는 인터럽트), LOC(로컬 타이머 인터럽트), 그리고 SMP 시스템의 TLB(TLB 플러시 인터럽트), RES(재스케줄링 인터럽트), CAL(원격 함수 호출 인터럽트) 등 시스템 내부의(즉, 장치 자체와 연관되지 않은) 인터럽트도 포함합니다. 서식은 매우 읽기 쉬우며 ASCII로 되어 있습니다.

-   `/proc/iomem`

    Linux 2.4의 I/O 메모리 맵입니다.

-   `/proc/ioports`

    현재 등록되어 사용 중인 입출력 포트 영역의 목록입니다.

-   `/proc/kallsyms`(Linux 2.5.71부터)

    `modules`(X) 도구가 로드 가능한 모듈을 동적으로 링크하고 바인딩하는 데 사용하는, 커널이 내보낸 심볼 정의가 들어 있습니다. Linux 2.5.47 이하에서는 구문이 약간 다른 비슷한 파일의 이름이 *ksyms*였습니다.

-   `/proc/kcore`

    이 파일은 시스템의 물리 메모리를 나타내며 ELF 코어 파일 형식으로 저장됩니다. 이 의사 파일과 스트립하지 않은 커널(`/usr/src/linux/vmlinux`) 바이너리가 있으면, GDB를 사용해 모든 커널 데이터 구조의 현재 상태를 검사할 수 있습니다.

    파일의 전체 길이는 물리 메모리(RAM)의 크기에 4KiB를 더한 것입니다.

-   `/proc/keys`(Linux 2.6.10부터)

    [keyrings(7)](https://man7.org/linux/man-pages/man7/keyrings.7.html)를 참고하세요.

-   `/proc/key-users`(Linux 2.6.10부터)

    [keyrings(7)](https://man7.org/linux/man-pages/man7/keyrings.7.html)를 참고하세요.

-   `/proc/kmsg`

    커널 메시지를 읽을 때 [syslog(2)](https://man7.org/linux/man-pages/man2/syslog.2.html) 시스템 콜 대신 이 파일을 사용할 수 있습니다. 이 파일을 읽으려면 프로세스에 슈퍼유저 특권이 있어야 하며, 한 프로세스만 이 파일을 읽어야 합니다. [syslog(2)](https://man7.org/linux/man-pages/man2/syslog.2.html) 시스템 콜 기능을 사용해 커널 메시지를 기록하는 syslog 프로세스가 실행 중이면 이 파일을 읽지 않아야 합니다.

    이 파일의 정보는 [dmesg(1)](https://man7.org/linux/man-pages/man1/dmesg.1.html) 프로그램으로 가져옵니다.

-   `/proc/kpagecgroup`(Linux 4.3부터)

    이 파일에는 각 페이지가 청구되는 메모리 cgroup의 64비트 아이노드 번호가 들어 있으며, 페이지 프레임 번호로 인덱싱됩니다(`/proc/[pid]/pagemap` 설명 참고).

    `/proc/kpagecgroup` 파일은 `CONFIG_MEMCG` 커널 구성 옵션이 활성화된 경우에만 있습니다.

-   `/proc/kpagecount`(Linux 2.6.25부터)

    이 파일에는 각 물리 페이지 프레임이 매핑된 횟수의 64비트 카운트가 들어 있으며, 페이지 프레임 번호로 인덱싱됩니다(`/proc/[pid]/pagemap` 설명 참고).

    `/proc/kpagecount` 파일은 `CONFIG_PROC_PAGE_MONITOR` 커널 구성 옵션이 활성화된 경우에만 있습니다.

-   `/proc/kpageflags`(Linux 2.6.25부터)

    이 파일에는 각 물리 페이지 프레임에 해당하는 64비트 마스크가 들어 있으며, 페이지 프레임 번호로 인덱싱됩니다(`/proc/[pid]/pagemap` 설명 참고). 비트는 다음과 같습니다.

    ```text
     0 - KPF_LOCKED
     1 - KPF_ERROR
     2 - KPF_REFERENCED
     3 - KPF_UPTODATE
     4 - KPF_DIRTY
     5 - KPF_LRU
     6 - KPF_ACTIVE
     7 - KPF_SLAB
     8 - KPF_WRITEBACK
     9 - KPF_RECLAIM
    10 - KPF_BUDDY
    11 - KPF_MMAP           (since Linux 2.6.31)
    12 - KPF_ANON           (since Linux 2.6.31)
    13 - KPF_SWAPCACHE      (since Linux 2.6.31)
    14 - KPF_SWAPBACKED     (since Linux 2.6.31)
    15 - KPF_COMPOUND_HEAD  (since Linux 2.6.31)
    16 - KPF_COMPOUND_TAIL  (since Linux 2.6.31)
    17 - KPF_HUGE           (since Linux 2.6.31)
    18 - KPF_UNEVICTABLE    (since Linux 2.6.31)
    19 - KPF_HWPOISON       (since Linux 2.6.31)
    20 - KPF_NOPAGE         (since Linux 2.6.31)
    21 - KPF_KSM            (since Linux 2.6.32)
    22 - KPF_THP            (since Linux 3.4)
    23 - KPF_BALLOON        (since Linux 3.18)
    ```

    ```text
    24 - KPF_ZERO_PAGE      (since Linux 4.0)
    ```

    ```text
    25 - KPF_IDLE           (since Linux 4.3)
    ```

    이 비트의 의미에 대한 자세한 내용은 커널 소스 파일 `Documentation/admin-guide/mm/pagemap.rst`를 참고하세요. 커널 2.6.29 이전에는 `KPF_WRITEBACK`, `KPF_RECLAIM`, `KPF_BUDDY`, `KPF_LOCKED`가 올바르게 보고되지 않았습니다.

    `/proc/kpageflags` 파일은 `CONFIG_PROC_PAGE_MONITOR` 커널 구성 옵션이 활성화된 경우에만 있습니다.

-   `/proc/ksyms`(Linux 1.1.23–2.5.47)

    `/proc/kallsyms`를 참고하세요.

-   `/proc/loadavg`

    이 파일의 처음 세 필드는 실행 큐에 있거나(상태 R) 디스크 I/O를 기다리는(상태 D) 작업의 수를 1분, 5분, 15분에 걸쳐 평균한 부하 평균 수치입니다. [uptime(1)](https://man7.org/linux/man-pages/man1/uptime.1.html)과 다른 프로그램이 제공하는 부하 평균 수치와 같습니다. 네 번째 필드는 슬래시(/)로 구분된 두 숫자로 이루어집니다. 첫 번째 숫자는 현재 실행 가능한 커널 스케줄링 엔터티(프로세스, 스레드)의 수입니다. 슬래시 뒤의 값은 현재 시스템에 존재하는 커널 스케줄링 엔터티의 수입니다. 다섯 번째 필드는 시스템에서 가장 최근에 만들어진 프로세스의 PID입니다.

-   `/proc/locks`

    이 파일은 현재 파일 잠금([flock(2)](https://man7.org/linux/man-pages/man2/flock.2.html)과 [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html))과 리스([fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html))를 보여 줍니다.

    이 파일에 표시되는 내용의 예는 다음과 같습니다.

    ```text
    1: POSIX  ADVISORY  READ  5433 08:01:7864448 128 128
    2: FLOCK  ADVISORY  WRITE 2001 08:01:7864554 0 EOF
    3: FLOCK  ADVISORY  WRITE 1568 00:2f:32388 0 EOF
    4: POSIX  ADVISORY  WRITE 699 00:16:28457 0 EOF
    5: POSIX  ADVISORY  WRITE 764 00:16:21448 0 0
    6: POSIX  ADVISORY  READ  3548 08:01:7867240 1 1
    7: POSIX  ADVISORY  READ  3548 08:01:7865567 1826 2335
    8: OFDLCK ADVISORY  WRITE -1 08:01:8713209 128 191
    ```

    각 줄에 표시되는 필드는 다음과 같습니다.

    1.  목록에서 잠금의 순서 위치입니다.

    2.  잠금 유형입니다. 여기에 나타날 수 있는 값은 다음과 같습니다.

        -   `FLOCK`

            [flock(2)](https://man7.org/linux/man-pages/man2/flock.2.html)을 사용해 만든 BSD 파일 잠금입니다.

        -   `OFDLCK`

            [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html)을 사용해 만든 열린 파일 기술(OFD) 잠금입니다.

        -   `POSIX`

            [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html)을 사용해 만든 POSIX 바이트 범위 잠금입니다.

    3.  여기에 나타날 수 있는 문자열 중에는 다음이 있습니다.

        -   `ADVISORY`

            권고 잠금입니다.

        -   `MANDATORY`

            강제 잠금입니다.

    4.  잠금의 종류입니다. 여기에 나타날 수 있는 값은 다음과 같습니다.

        -   `READ`

            POSIX 또는 OFD 읽기 잠금이거나 BSD 공유 잠금입니다.

        -   `WRITE`

            POSIX 또는 OFD 쓰기 잠금이거나 BSD 배타 잠금입니다.

    5.  잠금을 소유한 프로세스의 PID입니다.

        OFD 잠금은 단일 프로세스가 소유하지 않으므로(같은 열린 파일 기술을 가리키는 파일 디스크립터를 여러 프로세스가 가지고 있을 수 있기 때문입니다), OFD 잠금의 경우 이 필드에 값 -1이 표시됩니다. (커널 4.14 이전에는 버그 때문에 값 -1 대신 처음에 잠금을 획득한 프로세스의 PID가 표시되었습니다.)

    6.  콜론으로 구분된 세 개의 하위 필드입니다. 잠긴 파일이 있는 파일 시스템이 들어 있는 장치의 주 장치 ID와 부 장치 ID, 그 뒤에 잠긴 파일의 아이노드 번호가 옵니다.

    7.  잠금의 첫 번째 바이트의 바이트 오프셋입니다. BSD 잠금의 경우 이 값은 항상 0입니다.

    8.  잠금의 마지막 바이트의 바이트 오프셋입니다. 이 필드의 `EOF`는 잠금이 파일의 끝까지 확장된다는 의미입니다. BSD 잠금의 경우 표시되는 값은 항상 `EOF`입니다.

    Linux 4.9부터 `/proc/locks`에 표시되는 잠금 목록은 `/proc` 파일 시스템이 마운트된 PID 네임스페이스([pid_namespaces(7)](https://man7.org/linux/man-pages/man7/pid_namespaces.7.html) 참고)에 있는 프로세스의 잠금만 표시하도록 필터링됩니다. (초기 PID 네임스페이스에서는 이 파일에 표시되는 레코드가 필터링되지 않습니다.)

    [lslocks(8)](https://man7.org/linux/man-pages/man8/lslocks.8.html) 명령은 각 잠금에 대한 정보를 조금 더 제공합니다.

-   `/proc/malloc`(Linux 2.2까지만 해당, 2.2 포함)

    이 파일은 컴파일하는 동안 `CONFIG_DEBUG_MALLOC`이 정의된 경우에만 있습니다.

-   `/proc/meminfo`

    이 파일은 시스템의 메모리 사용량에 대한 통계를 보고합니다. [free(1)](https://man7.org/linux/man-pages/man1/free.1.html)는 이 파일을 사용해 시스템의 여유 메모리와 사용된 메모리(물리 메모리와 스왑 모두)의 양, 그리고 커널이 사용하는 공유 메모리와 버퍼를 보고합니다. 파일의 각 줄은 매개변수 이름, 그 뒤의 콜론, 매개변수의 값, 선택적인 측정 단위(예: "kB")로 이루어집니다. 아래 목록은 매개변수 이름과 필드 값을 읽는 데 필요한 형식 지정자를 설명합니다. 아래에 언급한 경우를 제외하고 모든 필드는 적어도 Linux 2.6.0부터 있었습니다. 일부 필드는 커널이 여러 옵션으로 구성된 경우에만 표시되며, 그러한 의존성은 목록에 언급되어 있습니다.

    -   `MemTotal` %lu

        사용할 수 있는 전체 RAM입니다(즉, 물리 RAM에서 예약된 소량의 비트와 커널 바이너리 코드를 뺀 것).

    -   `MemFree` %lu

        `LowFree`+`HighFree`의 합입니다.

    -   `MemAvailable` %lu(Linux 3.14부터)

        스왑하지 않고 새 애플리케이션을 시작하는 데 사용할 수 있는 메모리 양의 추정치입니다.

    -   *Buffers* %lu

        원시 디스크 블록을 위한 비교적 일시적인 저장 공간이며, 지나치게 커지지 않아야 합니다(20MB 정도).

    -   *Cached* %lu

        디스크에서 읽은 파일의 메모리 내 캐시(페이지 캐시)입니다. `SwapCached`를 포함하지 않습니다.

    -   `SwapCached` %lu

        한 번 스왑 아웃되었다가 다시 스왑 인되었지만 여전히 스왑 파일에도 있는 메모리입니다. (메모리 압박이 크면, 이 페이지는 이미 스왑 파일에 있으므로 다시 스왑 아웃할 필요가 없습니다. 이렇게 하면 I/O가 절약됩니다.)

    -   *Active* %lu

        더 최근에 사용되었으며 보통 꼭 필요하지 않으면 회수되지 않는 메모리입니다.

    -   *Inactive* %lu

        덜 최근에 사용된 메모리입니다. 다른 목적을 위해 회수되기에 더 적합합니다.

    -   `Active(anon)` %lu(Linux 2.6.28부터)

        [문서화 예정.]

    -   `Inactive(anon)` %lu(Linux 2.6.28부터)

        [문서화 예정.]

    -   `Active(file)` %lu(Linux 2.6.28부터)

        [문서화 예정.]

    -   `Inactive(file)` %lu(Linux 2.6.28부터)

        [문서화 예정.]

    -   *Unevictable* %lu(Linux 2.6.28부터)

        (Linux 2.6.28부터 2.6.30까지는 `CONFIG_UNEVICTABLE_LRU`가 필요했습니다.) [문서화 예정.]

    -   *Mlocked* %lu(Linux 2.6.28부터)

        (Linux 2.6.28부터 2.6.30까지는 `CONFIG_UNEVICTABLE_LRU`가 필요했습니다.) [문서화 예정.]

    -   `HighTotal` %lu

        (Linux 2.6.19부터 `CONFIG_HIGHMEM`이 필요합니다.) highmem의 총량입니다. highmem은 물리 메모리에서 약 860MB보다 위에 있는 모든 메모리입니다. highmem 영역은 사용자 공간 프로그램이나 페이지 캐시가 사용하기 위한 것입니다. 커널은 이 메모리에 접근하기 위해 요령을 사용해야 하므로 lowmem보다 접근이 느립니다.

    -   `HighFree` %lu

        (Linux 2.6.19부터 `CONFIG_HIGHMEM`이 필요합니다.) 여유 highmem의 양입니다.

    -   `LowTotal` %lu

        (Linux 2.6.19부터 `CONFIG_HIGHMEM`이 필요합니다.) lowmem의 총량입니다. lowmem은 highmem을 사용할 수 있는 모든 용도에 사용할 수 있는 메모리이지만, 커널이 자체 데이터 구조에도 사용할 수 있습니다. 무엇보다 *Slab*의 모든 것이 여기에서 할당됩니다. lowmem이 부족해지면 나쁜 일이 일어납니다.

    -   `LowFree` %lu

        (Linux 2.6.19부터 `CONFIG_HIGHMEM`이 필요합니다.) 여유 lowmem의 양입니다.

    -   `MmapCopy` %lu(Linux 2.6.29부터)

        (`CONFIG_MMU`가 필요합니다.) [문서화 예정.]

    -   `SwapTotal` %lu

        사용할 수 있는 스왑 공간의 총량입니다.

    -   `SwapFree` %lu

        현재 사용되지 않는 스왑 공간의 양입니다.

    -   *Dirty* %lu

        디스크에 다시 쓰이기를 기다리는 메모리입니다.

    -   *Writeback* %lu

        현재 디스크에 다시 쓰이고 있는 메모리입니다.

    -   `AnonPages` %lu(Linux 2.6.18부터)

        사용자 공간 페이지 테이블에 매핑된, 파일 기반이 아닌 페이지입니다.

    -   *Mapped* %lu

        ([mmap(2)](mmap.2.md)으로) 메모리에 매핑된 라이브러리 같은 파일입니다.

    -   *Shmem* %lu(Linux 2.6.32부터)

        [tmpfs(5)](https://man7.org/linux/man-pages/man5/tmpfs.5.html) 파일 시스템에서 소비한 메모리의 양입니다.

    -   *KReclaimable* %lu(Linux 4.20부터)

        메모리 압박 상태에서 커널이 회수하려고 시도할 커널 할당입니다. *SReclaimable*(아래)과 슈링커가 있는 다른 직접 할당을 포함합니다.

    -   *Slab* %lu

        커널 내 데이터 구조 캐시입니다. ([slabinfo(5)](https://man7.org/linux/man-pages/man5/slabinfo.5.html)를 참고하세요.)

    -   *SReclaimable* %lu(Linux 2.6.19부터)

        캐시처럼 회수될 수 있는 *Slab*의 일부입니다.

    -   *SUnreclaim* %lu(Linux 2.6.19부터)

        메모리 압박 시 회수할 수 없는 *Slab*의 일부입니다.

    -   `KernelStack` %lu(Linux 2.6.32부터)

        커널 스택에 할당된 메모리의 양입니다.

    -   `PageTables` %lu(Linux 2.6.18부터)

        가장 낮은 수준의 페이지 테이블에 전용된 메모리의 양입니다.

    -   *Quicklists* %lu(Linux 2.6.27부터)

        (`CONFIG_QUICKLIST`가 필요합니다.) [문서화 예정.]

    -   `NFS_Unstable` %lu(Linux 2.6.18부터)

        서버로 보냈지만 아직 안정적인 저장소에 커밋되지 않은 NFS 페이지입니다.

    -   *Bounce* %lu(Linux 2.6.18부터)

        블록 장치 "바운스 버퍼"에 사용되는 메모리입니다.

    -   `WritebackTmp` %lu(Linux 2.6.26부터)

        FUSE가 임시 쓰기 저장 버퍼에 사용하는 메모리입니다.

    -   `CommitLimit` %lu(Linux 2.6.10부터)

        현재 시스템에서 할당할 수 있는 메모리의 총량이며 킬로바이트로 표현됩니다. 이 제한은 엄격한 오버커밋 집계가 활성화된 경우(`/proc/sys/vm/overcommit_memory`의 모드 2)에만 지켜집니다. 제한은 `/proc/sys/vm/overcommit_memory`에 설명된 공식에 따라 계산됩니다. 자세한 내용은 커널 소스 파일 `Documentation/vm/overcommit-accounting.rst`를 참고하세요.

    -   `Committed_AS` %lu

        현재 시스템에 할당된 메모리의 양입니다. 커밋된 메모리는 프로세스가 아직 "사용"하지 않았더라도 프로세스가 할당한 모든 메모리의 합입니다. ([malloc(3)](https://man7.org/linux/man-pages/man3/malloc.3.html) 등을 사용해) 1GB의 메모리를 할당했지만 그중 300MB만 건드린 프로세스는, 1GB 전체에 대한 주소 공간이 할당되어 있더라도 300MB의 메모리만 사용하는 것으로 표시됩니다.

        이 1GB는 VM이 "커밋"한 메모리이며, 할당한 애플리케이션이 언제든지 사용할 수 있습니다. 시스템에서 엄격한 오버커밋이 활성화되어 있으면(`/proc/sys/vm/overcommit_memory`의 모드 2), `CommitLimit`을 초과하는 할당은 허용되지 않습니다. 이는 메모리가 성공적으로 할당된 후에는 메모리 부족으로 프로세스가 실패하지 않도록 보장해야 할 때 유용합니다.

    -   `VmallocTotal` %lu

        vmalloc 메모리 영역의 전체 크기입니다.

    -   `VmallocUsed` %lu

        사용된 vmalloc 영역의 양입니다. Linux 4.4부터 이 필드는 더 이상 계산되지 않으며 0이 하드코딩되어 있습니다. `/proc/vmallocinfo`를 참고하세요.

    -   `VmallocChunk` %lu

        vmalloc 영역에서 비어 있는 가장 큰 연속 블록입니다. Linux 4.4부터 이 필드는 더 이상 계산되지 않으며 0이 하드코딩되어 있습니다. `/proc/vmallocinfo`를 참고하세요.

    -   `HardwareCorrupted` %lu(Linux 2.6.32부터)

        (`CONFIG_MEMORY_FAILURE`가 필요합니다.) [문서화 예정.]

    -   `LazyFree` %lu(Linux 4.12부터)

        [madvise(2)](https://man7.org/linux/man-pages/man2/madvise.2.html) `MADV_FREE`로 표시된 메모리의 양을 보여 줍니다.

    -   `AnonHugePages` %lu(Linux 2.6.38부터)

        (`CONFIG_TRANSPARENT_HUGEPAGE`가 필요합니다.) 사용자 공간 페이지 테이블에 매핑된, 파일 기반이 아닌 거대 페이지입니다.

    -   `ShmemHugePages` %lu(Linux 4.8부터)

        (`CONFIG_TRANSPARENT_HUGEPAGE`가 필요합니다.) 거대 페이지로 할당된 공유 메모리(shmem)와 [tmpfs(5)](https://man7.org/linux/man-pages/man5/tmpfs.5.html)가 사용하는 메모리입니다.

    -   `ShmemPmdMapped` %lu(Linux 4.8부터)

        (`CONFIG_TRANSPARENT_HUGEPAGE`가 필요합니다.) 거대 페이지로 사용자 공간에 매핑된 공유 메모리입니다.

    -   `CmaTotal` %lu(Linux 3.1부터)

        전체 CMA(Contiguous Memory Allocator) 페이지입니다. (`CONFIG_CMA`가 필요합니다.)

    -   `CmaFree` %lu(Linux 3.1부터)

        여유 CMA(Contiguous Memory Allocator) 페이지입니다. (`CONFIG_CMA`가 필요합니다.)

    -   `HugePages_Total` %lu

        (`CONFIG_HUGETLB_PAGE`가 필요합니다.) 거대 페이지 풀의 크기입니다.

    -   `HugePages_Free` %lu

        (`CONFIG_HUGETLB_PAGE`가 필요합니다.) 풀에서 아직 할당되지 않은 거대 페이지의 수입니다.

    -   `HugePages_Rsvd` %lu(Linux 2.6.17부터)

        (`CONFIG_HUGETLB_PAGE`가 필요합니다.) 풀에서 할당하겠다는 약정은 했지만 아직 할당하지 않은 거대 페이지의 수입니다. 이러한 예약된 거대 페이지는 애플리케이션이 폴트 시점에 거대 페이지 풀에서 거대 페이지를 할당할 수 있도록 보장합니다.

    -   `HugePages_Surp` %lu(Linux 2.6.24부터)

        (`CONFIG_HUGETLB_PAGE`가 필요합니다.) `/proc/sys/vm/nr_hugepages`의 값을 초과하는 풀의 거대 페이지 수입니다. 잉여 거대 페이지의 최대 수는 `/proc/sys/vm/nr_overcommit_hugepages`로 제어됩니다.

    -   *Hugepagesize* %lu

        (`CONFIG_HUGETLB_PAGE`가 필요합니다.) 거대 페이지의 크기입니다.

    -   `DirectMap4k` %lu(Linux 2.6.27부터)

        커널이 4kB 페이지로 선형 매핑한 RAM의 바이트 수입니다. (x86.)

    -   `DirectMap4M` %lu(Linux 2.6.27부터)

        커널이 4MB 페이지로 선형 매핑한 RAM의 바이트 수입니다. (`CONFIG_X86_64`나 `CONFIG_X86_PAE`가 활성화된 x86.)

    -   `DirectMap2M` %lu(Linux 2.6.27부터)

        커널이 2MB 페이지로 선형 매핑한 RAM의 바이트 수입니다. (`CONFIG_X86_64`와 `CONFIG_X86_PAE`가 모두 활성화되지 않은 x86.)

    -   `DirectMap1G` %lu(Linux 2.6.27부터)

        (`CONFIG_X86_64`와 `CONFIG_X86_DIRECT_GBPAGES`가 활성화된 x86.)

-   `/proc/modules`

    시스템이 로드한 모듈의 텍스트 목록입니다. [lsmod(8)](https://man7.org/linux/man-pages/man8/lsmod.8.html)도 참고하세요.

-   `/proc/mounts`

    커널 2.4.19 이전에 이 파일은 시스템에 현재 마운트된 모든 파일 시스템의 목록이었습니다. Linux 2.4.19에서 프로세스별 마운트 네임스페이스([mount_namespaces(7)](https://man7.org/linux/man-pages/man7/mount_namespaces.7.html) 참고)가 도입되면서, 이 파일은 프로세스 자신의 마운트 네임스페이스의 마운트를 나열하는 `/proc/self/mounts`에 대한 링크가 되었습니다. 이 파일의 형식은 [fstab(5)](https://man7.org/linux/man-pages/man5/fstab.5.html)에 문서화되어 있습니다.

-   `/proc/mtrr`

    메모리 유형 범위 레지스터(Memory Type Range Registers)입니다. 자세한 내용은 Linux 커널 소스 파일 `Documentation/x86/mtrr.txt`(Linux 2.6.28 이전에는 `Documentation/mtrr.txt`)를 참고하세요.

-   `/proc/net`

    이 디렉터리에는 네트워킹 계층에 대한 정보가 들어 있는 여러 파일과 하위 디렉터리가 있습니다. 파일에는 ASCII 구조가 들어 있으므로 [cat(1)](https://man7.org/linux/man-pages/man1/cat.1.html)으로 읽을 수 있습니다. 하지만 표준 [netstat(8)](https://man7.org/linux/man-pages/man8/netstat.8.html) 도구 모음이 이 파일에 훨씬 더 깔끔하게 접근하는 방법을 제공합니다.

    네트워크 네임스페이스가 등장하면서 네트워크 스택과 관련된 여러 정보가 가상화되었습니다([network_namespaces(7)](https://man7.org/linux/man-pages/man7/network_namespaces.7.html) 참고). 따라서 Linux 2.6.25부터 `/proc/net`은 `/proc/self/net` 디렉터리에 대한 심볼릭 링크이며, 이 디렉터리에는 아래에 나열된 것과 같은 파일과 디렉터리가 들어 있습니다. 하지만 이 파일과 디렉터리는 이제 프로세스가 속한 네트워크 네임스페이스에 대한 정보를 노출합니다.

-   `/proc/net/arp`

    주소 해석에 사용되는 커널 ARP 테이블을 ASCII로 읽을 수 있게 덤프한 것이 들어 있습니다. 동적으로 학습한 ARP 항목과 미리 프로그래밍한 ARP 항목을 모두 보여 줍니다. 형식은 다음과 같습니다.

    ```text
    IP address     HW type   Flags     HW address          Mask   Device
    192.168.0.50   0x1       0x2       00:50:BF:25:68:F3   *      eth0
    192.168.0.250  0x1       0xc       00:00:00:00:00:00   *      eth0
    ```

    여기서 "IP address"는 시스템의 IPv4 주소이고 "HW type"은 RFC 826에 따른 주소의 하드웨어 유형입니다. 플래그는 (`/usr/include/linux/if_arp.h`에 정의된) ARP 구조체의 내부 플래그이며, "HW address"는 그 IP 주소에 대한 데이터 링크 계층 매핑(알려진 경우)입니다.

-   `/proc/net/dev`

    dev 의사 파일에는 네트워크 장치 상태 정보가 들어 있습니다. 받은 패킷과 보낸 패킷의 수, 오류와 충돌의 수, 그 밖의 기본 통계를 제공합니다. [ifconfig(8)](https://man7.org/linux/man-pages/man8/ifconfig.8.html) 프로그램이 장치 상태를 보고하는 데 이를 사용합니다. 형식은 다음과 같습니다.

    ```text
    Inter-|   Receive                                                |  Transmit
     face |bytes    packets errs drop fifo frame compressed multicast|bytes    packets errs drop fifo colls carrier compressed
        lo: 2776770   11307    0    0    0     0          0         0  2776770   11307    0    0    0     0       0          0
      eth0: 1215645    2751    0    0    0     0          0         0  1782404    4324    0    0    0   427       0          0
      ppp0: 1622270    5552    1    0    0     0          0         0   354130    5669    0    0    0     0       0          0
      tap0:    7714      81    0    0    0     0          0         0     7714      81    0    0    0     0       0          0
    ```

-   `/proc/net/dev_mcast`

    `/usr/src/linux/net/core/dev_mcast.c`에 정의되어 있습니다.

    ```text
    indx interface_name  dmi_u dmi_g dmi_address
    2    eth0            1     0     01005e000001
    3    eth1            1     0     01005e000001
    4    eth2            1     0     01005e000001
    ```

-   `/proc/net/igmp`

    인터넷 그룹 관리 프로토콜(Internet Group Management Protocol)입니다. `/usr/src/linux/net/core/igmp.c`에 정의되어 있습니다.

-   `/proc/net/rarp`

    이 파일은 *arp* 파일과 같은 형식을 사용하며, [rarp(8)](https://man7.org/linux/man-pages/man8/rarp.8.html) 역방향 주소 조회 서비스를 제공하는 데 사용되는 현재 역방향 매핑 데이터베이스가 들어 있습니다. 커널에 RARP가 구성되어 있지 않으면 이 파일은 없습니다.

-   `/proc/net/raw`

    RAW 소켓 테이블의 덤프가 들어 있습니다. 정보의 상당 부분은 디버깅 외에는 쓸모가 없습니다. "sl" 값은 소켓의 커널 해시 슬롯이고, "local_address"는 로컬 주소와 프로토콜 번호 쌍입니다. "St"는 소켓의 내부 상태입니다. "tx_queue"와 "rx_queue"는 커널 메모리 사용량으로 나타낸 송신 데이터 큐와 수신 데이터 큐입니다. "tr", "tm-\>when", "rexmits" 필드는 RAW에서 사용되지 않습니다. "uid" 필드에는 소켓을 만든 쪽의 유효 UID가 들어 있습니다.

-   `/proc/net/snmp`

    이 파일에는 SNMP 에이전트를 위한 IP, ICMP, TCP, UDP 관리 정보 베이스에 필요한 ASCII 데이터가 들어 있습니다.

-   `/proc/net/tcp`

    TCP 소켓 테이블의 덤프가 들어 있습니다. 정보의 상당 부분은 디버깅 외에는 쓸모가 없습니다. "sl" 값은 소켓의 커널 해시 슬롯이고, "local_address"는 로컬 주소와 포트 번호 쌍입니다. "rem_address"는 원격 주소와 포트 번호 쌍입니다(연결된 경우). "St"는 소켓의 내부 상태입니다. "tx_queue"와 "rx_queue"는 커널 메모리 사용량으로 나타낸 송신 데이터 큐와 수신 데이터 큐입니다. "tr", "tm-\>when", "rexmits" 필드에는 커널 소켓 상태의 내부 정보가 들어 있으며 디버깅에만 유용합니다. "uid" 필드에는 소켓을 만든 쪽의 유효 UID가 들어 있습니다.

-   `/proc/net/udp`

    UDP 소켓 테이블의 덤프가 들어 있습니다. 정보의 상당 부분은 디버깅 외에는 쓸모가 없습니다. "sl" 값은 소켓의 커널 해시 슬롯이고, "local_address"는 로컬 주소와 포트 번호 쌍입니다. "rem_address"는 원격 주소와 포트 번호 쌍입니다(연결된 경우). "St"는 소켓의 내부 상태입니다. "tx_queue"와 "rx_queue"는 커널 메모리 사용량으로 나타낸 송신 데이터 큐와 수신 데이터 큐입니다. "tr", "tm-\>when", "rexmits" 필드는 UDP에서 사용되지 않습니다. "uid" 필드에는 소켓을 만든 쪽의 유효 UID가 들어 있습니다. 형식은 다음과 같습니다.

    ```text
    sl  local_address rem_address   st tx_queue rx_queue tr rexmits  tm->when uid
     1: 01642C89:0201 0C642C89:03FF 01 00000000:00000001 01:000071BA 00000000 0
     1: 00000000:0801 00000000:0000 0A 00000000:00000000 00:00000000 6F000100 0
     1: 00000000:0201 00000000:0000 0A 00000000:00000000 00:00000000 00000000 0
    ```

-   `/proc/net/unix`

    시스템에 있는 UNIX 도메인 소켓과 그 상태를 나열합니다. 형식은 다음과 같습니다.

    ```text
    Num RefCount Protocol Flags    Type St Inode Path
     0: 00000002 00000000 00000000 0001 03    42
     1: 00000001 00000000 00010000 0001 01  1948 /dev/printer
    ```

    필드는 다음과 같습니다.

    -   *Num*:

        커널 테이블 슬롯 번호입니다.

    -   `RefCount`:

        소켓의 사용자 수입니다.

    -   *Protocol*:

        현재 항상 0입니다.

    -   *Flags*:

        소켓의 상태가 들어 있는 내부 커널 플래그입니다.

    -   *Type*:

        소켓 유형입니다. `SOCK_STREAM` 소켓은 0001, `SOCK_DGRAM` 소켓은 0002, `SOCK_SEQPACKET` 소켓은 0005입니다.

    -   *St*:

        소켓의 내부 상태입니다.

    -   *Inode*:

        소켓의 아이노드 번호입니다.

    -   *Path*:

        소켓에 바인드된 경로 이름(있는 경우)입니다. 추상 네임스페이스의 소켓도 목록에 포함되며, 문자 '@'로 시작하는 *Path*로 표시됩니다.

-   `/proc/net/netfilter/nfnetlink_queue`

    이 파일에는 netfilter 사용자 공간 큐잉을 사용하는 경우 그에 대한 정보가 들어 있습니다. 각 줄은 큐를 나타냅니다. 사용자 공간이 구독하지 않은 큐는 표시되지 않습니다.

    ```text
     1   4207     0  2 65535     0     0        0  1
    (1)   (2)    (3)(4)  (5)    (6)   (7)      (8)
    ```

    각 줄의 필드는 다음과 같습니다.

    1.  큐의 ID입니다. [iptables(8)](https://man7.org/linux/man-pages/man8/iptables.8.html) NFQUEUE 타깃의 `--queue-num`이나 `--queue-balance` 옵션에 지정한 것과 일치합니다. 자세한 내용은 [iptables-extensions(8)](https://man7.org/linux/man-pages/man8/iptables-extensions.8.html)를 참고하세요.

    2.  큐를 구독한 netlink 포트 ID입니다.

    3.  현재 큐에 있으며 애플리케이션이 처리하기를 기다리는 패킷의 수입니다.

    4.  큐의 복사 모드입니다. 1(메타데이터만) 또는 2(페이로드 데이터도 사용자 공간으로 복사)입니다.

    5.  복사 범위, 즉 패킷 페이로드에서 최대 몇 바이트를 사용자 공간으로 복사할지입니다.

    6.  큐에서 버려진 수(queue dropped)입니다. 사용자 공간이 필수인 수락/버림 판정을 돌려보내기를 이미 너무 많은 패킷이 기다리고 있어 커널이 버려야 했던 패킷의 수입니다.

    7.  큐 사용자 쪽에서 버려진 수(queue user dropped)입니다. netlink 서브시스템 안에서 버려진 패킷의 수입니다. 이러한 버림은 보통 해당 소켓 버퍼가 가득 찼을 때, 즉 사용자 공간이 메시지를 충분히 빠르게 읽지 못할 때 발생합니다.

    8.  시퀀스 번호입니다. 큐에 들어간 모든 패킷은 단조 증가하는 (32비트) 시퀀스 번호와 연관됩니다. 가장 최근에 큐에 들어간 패킷의 ID를 보여 줍니다.

    마지막 숫자는 호환성을 위해서만 존재하며 항상 1입니다.

-   `/proc/partitions`

    각 파티션의 주 번호와 부 번호, 1024바이트 블록의 수, 파티션 이름이 들어 있습니다.

-   `/proc/pci`

    커널 초기화 중에 발견된 모든 PCI 장치와 그 구성의 목록입니다.

    이 파일은 PCI를 위한 새 `/proc` 인터페이스(`/proc/bus/pci`)로 대체되어 더 이상 권장되지 않습니다. Linux 2.2에서 선택 사항이 되었습니다(커널을 컴파일할 때 `CONFIG_PCI_OLD_PROC`를 설정하면 사용 가능). Linux 2.4에서는 다시 선택 사항이 아니라 항상 활성화되었습니다. 그다음 Linux 2.6에서 더 이상 권장되지 않게 되었고(`CONFIG_PCI_LEGACY_PROC`를 설정하면 여전히 사용 가능), Linux 2.6.17부터 마침내 완전히 제거되었습니다.

-   `/proc/profile`(Linux 2.4부터)

    이 파일은 커널이 `profile=1` 명령줄 옵션으로 부팅된 경우에만 있습니다. [readprofile(1)](https://man7.org/linux/man-pages/man1/readprofile.1.html)이 사용하는 바이너리 형식으로 커널 프로파일링 정보를 노출합니다. 이 파일에 (예를 들어 빈 문자열을) 쓰면 프로파일링 카운터가 재설정됩니다. 일부 아키텍처에서는 크기가 `sizeof(int)`인 바이너리 정수 "프로파일링 배수"를 쓰면 프로파일링 인터럽트 주파수가 설정됩니다.

-   `/proc/scsi`

    *scsi* 중간 수준 의사 파일과 여러 SCSI 저수준 드라이버 디렉터리가 있는 디렉터리입니다. 드라이버 디렉터리에는 이 시스템의 SCSI 호스트마다 파일이 하나씩 들어 있으며, 모두 SCSI I/O 서브시스템 일부의 상태를 제공합니다. 이 파일에는 ASCII 구조가 들어 있으므로 [cat(1)](https://man7.org/linux/man-pages/man1/cat.1.html)으로 읽을 수 있습니다.

    일부 파일에 써서 서브시스템을 다시 구성하거나 특정 기능을 켜고 끌 수도 있습니다.

-   `/proc/scsi/scsi`

    커널이 알고 있는 모든 SCSI 장치의 목록입니다. 이 목록은 부팅 중에 보이는 것과 비슷합니다. scsi는 현재 `add-single-device` 명령만 지원하며, root는 이 명령으로 핫플러그된 장치를 알려진 장치 목록에 추가할 수 있습니다.

    다음 명령은

    ```text
    echo 'scsi add-single-device 1 0 5 0' > /proc/scsi/scsi
    ```

    호스트 scsi1이 SCSI 채널 0에서 ID 5 LUN 0의 장치를 스캔하게 합니다. 이 주소에 이미 알려진 장치가 있거나 주소가 유효하지 않으면 오류가 반환됩니다.

-   `/proc/scsi/[drivername]`

    `[drivername]`은 현재 NCR53c7xx, aha152x, aha1542, aha1740, aic7xxx, buslogic, eata_dma, eata_pio, fdomain, in2000, pas16, qlogic, scsi_debug, seagate, t128, u15-24f, ultrastore, wd7000일 수 있습니다. 이 디렉터리는 SCSI HBA를 하나 이상 등록한 모든 드라이버에 대해 나타납니다. 모든 디렉터리에는 등록된 호스트마다 파일이 하나씩 들어 있습니다. 모든 호스트 파일의 이름은 초기화 중에 호스트에 할당된 번호입니다.

    이 파일을 읽으면 보통 드라이버와 호스트의 구성, 통계 등이 표시됩니다.

    이 파일에 쓰면 호스트마다 다른 일을 할 수 있습니다. 예를 들어 *latency*와 *nolatency* 명령으로 root는 eata_dma 드라이버의 명령 지연 시간 측정 코드를 켜고 끌 수 있습니다. *lockup*과 *unlock* 명령으로 root는 scsi_debug 드라이버가 시뮬레이션하는 버스 잠김을 제어할 수 있습니다.

-   `/proc/self`

    이 디렉터리는 `/proc` 파일 시스템에 접근하는 프로세스를 가리키며, 같은 프로세스의 프로세스 ID를 이름으로 하는 `/proc` 디렉터리와 동일합니다.

-   `/proc/slabinfo`

    커널 캐시에 대한 정보입니다. 자세한 내용은 [slabinfo(5)](https://man7.org/linux/man-pages/man5/slabinfo.5.html)를 참고하세요.

-   `/proc/stat`

    커널/시스템 통계입니다. 아키텍처에 따라 다릅니다. 공통 항목은 다음과 같습니다.

    -   `cpu 10132153 290696 3084719 46828483 16683 0 25195 0 175628 0`, `cpu0 1393280 32966 572056 13343292 6130 0 17875 0 23933 0`

        시스템("cpu" 줄) 또는 특정 CPU("cpu`N`" 줄)가 여러 상태에서 보낸 시간이며, USER_HZ 단위(대부분의 아키텍처에서 1/100초, 올바른 값을 얻으려면 `sysconf(_SC_CLK_TCK)` 사용)로 측정됩니다.

        -   *user*

            (1) 사용자 모드에서 보낸 시간입니다.

        -   *nice*

            (2) 낮은 우선순위(nice)의 사용자 모드에서 보낸 시간입니다.

        -   *system*

            (3) 시스템 모드에서 보낸 시간입니다.

        -   *idle*

            (4) 유휴 태스크에서 보낸 시간입니다. 이 값은 `/proc/uptime` 의사 파일의 두 번째 항목에 USER_HZ를 곱한 값이어야 합니다.

        -   *iowait*(Linux 2.5.41부터)

            (5) I/O가 완료되기를 기다린 시간입니다. 이 값은 다음과 같은 이유로 신뢰할 수 없습니다.

            1.  CPU는 I/O가 완료되기를 기다리지 않습니다. iowait는 태스크가 I/O의 완료를 기다리는 시간입니다. 미처리된 태스크 I/O 때문에 CPU가 유휴 상태가 되면, 이 CPU에 다른 태스크가 스케줄링됩니다.

            2.  멀티코어 CPU에서 I/O의 완료를 기다리는 태스크는 어떤 CPU에서도 실행되고 있지 않으므로, 각 CPU의 iowait를 계산하기 어렵습니다.

            3.  이 필드의 값은 특정 조건에서 *감소할* 수 있습니다.

        -   *irq*(Linux 2.6.0부터)

            (6) 인터럽트를 처리한 시간입니다.

        -   *softirq*(Linux 2.6.0부터)

            (7) softirq를 처리한 시간입니다.

        -   *steal*(Linux 2.6.11부터)

            (8) 도난 시간(stolen time)이며, 가상화 환경에서 실행될 때 다른 운영 체제에서 보낸 시간입니다.

        -   *guest*(Linux 2.6.24부터)

            (9) Linux 커널의 제어 아래 게스트 운영 체제를 위한 가상 CPU를 실행하는 데 쓴 시간입니다.

        -   `guest_nice`(Linux 2.6.33부터)

            (10) nice가 적용된 게스트(Linux 커널의 제어 아래 게스트 운영 체제를 위한 가상 CPU)를 실행하는 데 쓴 시간입니다.

    -   `page 5741 1808`

        시스템이 (디스크에서) 페이지 인한 페이지 수와 페이지 아웃한 페이지 수입니다.

    -   `swap 1 0`

        스왑 인된 페이지와 스왑 아웃된 페이지의 수입니다.

    -   `intr 1462898`

        이 줄은 가능한 각 시스템 인터럽트에 대해 부팅 이후 처리된 인터럽트의 수를 보여 줍니다. 첫 번째 열은 번호가 없는 아키텍처별 인터럽트를 포함하여 처리된 모든 인터럽트의 합계이고, 그다음 각 열은 번호가 있는 특정 인터럽트의 합계입니다. 번호가 없는 인터럽트는 표시되지 않고 합계에만 더해집니다.

    -   `disk_io: (2,0):(31,30,5764,1,2) (3,0):`...

        (major,disk_idx):(noinfo, read_io_ops, blks_read, write_io_ops, blks_written) <br>(Linux 2.4만 해당)

    -   `ctxt 115315`

        시스템에서 일어난 컨텍스트 전환의 수입니다.

    -   `btime 769041601`

        부팅 시간이며, 에포크 1970-01-01 00:00:00 +0000 (UTC) 이후의 초 수입니다.

    -   `processes 86031`

        부팅 이후 fork의 수입니다.

    -   `procs_running 6`

        실행 가능한 상태에 있는 프로세스의 수입니다. (Linux 2.5.45 이후.)

    -   `procs_blocked 2`

        I/O가 완료되기를 기다리며 차단된 프로세스의 수입니다. (Linux 2.5.45 이후.)

    -   `softirq 229245889 94 60001584 13619 5175704 2471304 28 51212741 59130143 0 51240672`

        이 줄은 모든 CPU의 softirq 수를 보여 줍니다. 첫 번째 열은 모든 softirq의 합계이고 그다음 각 열은 특정 softirq의 합계입니다. (Linux 2.6.31 이후.)

-   `/proc/swaps`

    사용 중인 스왑 영역입니다. [swapon(8)](https://man7.org/linux/man-pages/man8/swapon.8.html)도 참고하세요.

-   `/proc/sys`

    이 디렉터리(1.3.57부터 있음)에는 커널 변수에 해당하는 여러 파일과 하위 디렉터리가 들어 있습니다. 이 변수는 `/proc` 파일 시스템과 (더 이상 권장되지 않는) [sysctl(2)](https://man7.org/linux/man-pages/man2/sysctl.2.html) 시스템 콜을 사용해 읽을 수 있으며, 어떤 경우에는 수정할 수 있습니다.

    문자열 값은 '\\0'이나 '\
    '으로 끝날 수 있습니다.

    정수와 long 값은 10진 표기나 16진 표기(예: 0x3FFF)로 쓸 수 있습니다. 여러 정수나 long 값을 쓸 때는 공백 문자 ' ', '\\t', '\
    ' 중 어느 것으로든 구분할 수 있습니다. 다른 구분자를 사용하면 `EINVAL` 오류가 발생합니다.

-   `/proc/sys/abi`(Linux 2.4.10부터)

    이 디렉터리에는 애플리케이션 바이너리 정보가 있는 파일이 들어 있을 수 있습니다. 자세한 내용은 Linux 커널 소스 파일 `Documentation/sysctl/abi.txt`를 참고하세요.

-   `/proc/sys/debug`

    이 디렉터리는 비어 있을 수 있습니다.

-   `/proc/sys/dev`

    이 디렉터리에는 장치별 정보(예: `dev/cdrom/info`)가 들어 있습니다. 일부 시스템에서는 비어 있을 수 있습니다.

-   `/proc/sys/fs`

    이 디렉터리에는 파일 시스템과 관련된 커널 변수의 파일과 하위 디렉터리가 들어 있습니다.

-   `/proc/sys/fs/aio-max-nr`과 `/proc/sys/fs/aio-nr`(Linux 2.6.4부터)

    `aio-nr`은 현재 활성 상태인 모든 AIO 컨텍스트에 대해 [io_setup(2)](https://man7.org/linux/man-pages/man2/io_setup.2.html) 호출이 지정한 이벤트 수의 누계입니다. `aio-nr`이 `aio-max-nr`에 도달하면 [io_setup(2)](https://man7.org/linux/man-pages/man2/io_setup.2.html)은 `EAGAIN` 오류로 실패합니다. `aio-max-nr`을 늘려도 커널 데이터 구조가 미리 할당되거나 크기가 조정되지 않습니다.

-   `/proc/sys/fs/binfmt_misc`

    이 디렉터리에 있는 파일의 문서는 Linux 커널 소스의 `Documentation/admin-guide/binfmt-misc.rst` 파일(이전 커널에서는 `Documentation/binfmt_misc.txt`)에서 찾을 수 있습니다.

-   `/proc/sys/fs/dentry-state`(Linux 2.2부터)

    이 파일에는 디렉터리 캐시(dcache)의 상태에 대한 정보가 들어 있습니다. 파일에는 `nr_dentry`, `nr_unused`, `age_limit`(초 단위 나이), `want_pages`(시스템이 요청한 페이지)와 더미 값 두 개, 모두 여섯 개의 숫자가 들어 있습니다.

    -   `nr_dentry`는 할당된 dentry(dcache 항목)의 수입니다. 이 필드는 Linux 2.2에서 사용되지 않습니다.

    -   `nr_unused`는 사용되지 않는 dentry의 수입니다.

    -   `age_limit`은 메모리가 부족할 때 dcache 항목을 회수할 수 있게 되는 초 단위 나이입니다.

    -   `want_pages`는 커널이 shrink_dcache_pages()를 호출했고 dcache가 아직 정리되지 않았을 때 0이 아닙니다.

-   `/proc/sys/fs/dir-notify-enable`

    이 파일을 사용해 [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html)에 설명된 *dnotify* 인터페이스를 시스템 전체에서 비활성화하거나 활성화할 수 있습니다. 이 파일의 값이 0이면 인터페이스가 비활성화되고, 값이 1이면 활성화됩니다.

-   `/proc/sys/fs/dquot-max`

    이 파일은 캐시된 디스크 할당량 항목의 최대 수를 보여 줍니다. 일부 (2.4) 시스템에는 없습니다. 캐시된 여유 디스크 할당량 항목의 수가 매우 적고 동시 시스템 사용자가 엄청나게 많으면, 이 제한을 올리는 것이 좋을 수 있습니다.

-   `/proc/sys/fs/dquot-nr`

    이 파일은 할당된 디스크 할당량 항목의 수와 여유 디스크 할당량 항목의 수를 보여 줍니다.

-   `/proc/sys/fs/epoll`(Linux 2.6.28부터)

    이 디렉터리에는 *epoll* 인터페이스가 소비하는 커널 메모리의 양을 제한하는 데 사용할 수 있는 `max_user_watches` 파일이 들어 있습니다. 자세한 내용은 [epoll(7)](epoll.7.md)을 참고하세요.

-   `/proc/sys/fs/file-max`

    이 파일은 모든 프로세스가 열 수 있는 파일 수에 대한 시스템 전체 제한을 정의합니다. 이 제한에 부딪혀 실패하는 시스템 콜은 `ENFILE` 오류로 실패합니다. (프로세스가 열 수 있는 파일 수에 대한 프로세스별 제한 `RLIMIT_NOFILE`을 설정하는 데 사용할 수 있는 [setrlimit(2)](https://man7.org/linux/man-pages/man2/setrlimit.2.html)도 참고하세요.) 커널 로그에 파일 핸들(열린 파일 기술)이 부족하다는 오류 메시지가 많이 나타나면("VFS: file-max limit &lt;number\> reached"를 찾아보세요) 이 값을 늘려 보세요.

    ```text
    echo 100000 > /proc/sys/fs/file-max
    ```

    특권 프로세스(`CAP_SYS_ADMIN`)는 `file-max` 제한을 무시할 수 있습니다.

-   `/proc/sys/fs/file-nr`

    이 (읽기 전용) 파일에는 세 개의 숫자가 들어 있습니다. 할당된 파일 핸들의 수(즉, 열린 파일 기술의 수, [open(2)](open.2.md) 참고), 여유 파일 핸들의 수, 파일 핸들의 최대 수(즉, `/proc/sys/fs/file-max`와 같은 값)입니다. 할당된 파일 핸들의 수가 최댓값에 가까우면 최댓값을 늘리는 것을 고려해야 합니다. Linux 2.6 이전에 커널은 파일 핸들을 동적으로 할당했지만 다시 해제하지는 않았습니다. 대신 여유 파일 핸들은 재할당을 위해 목록에 보관되었으며, "여유 파일 핸들" 값은 그 목록의 크기를 나타냅니다. 여유 파일 핸들의 수가 크면 과거에 열린 파일 핸들의 사용이 정점에 달한 적이 있음을 나타냅니다. Linux 2.6부터 커널은 해제된 파일 핸들의 할당을 해제하며, "여유 파일 핸들" 값은 항상 0입니다.

-   `/proc/sys/fs/inode-max`(Linux 2.2까지만 있음)

    이 파일에는 메모리 내 아이노드의 최대 수가 들어 있습니다. *stdin*, *stdout*, 네트워크 소켓을 처리하는 데도 아이노드가 필요하므로, 이 값은 `file-max`의 값보다 3–4배 커야 합니다. 아이노드가 자주 부족해지면 이 값을 늘려야 합니다.

    Linux 2.4부터는 아이노드 수에 대한 정적 제한이 더 이상 없으며, 이 파일은 제거되었습니다.

-   `/proc/sys/fs/inode-nr`

    이 파일에는 `inode-state`의 처음 두 값이 들어 있습니다.

-   `/proc/sys/fs/inode-state`

    이 파일에는 `nr_inodes`, `nr_free_inodes`, *preshrink*와 (항상 0인) 더미 값 네 개, 모두 일곱 개의 숫자가 들어 있습니다.

    `nr_inodes`는 시스템이 할당한 아이노드의 수입니다. `nr_free_inodes`는 여유 아이노드의 수를 나타냅니다.

    *preshrink*는 `nr_inodes` \> `inode-max`여서 시스템이 아이노드를 더 할당하는 대신 아이노드 목록을 정리해야 할 때 0이 아닙니다. Linux 2.4부터 이 필드는 더미 값(항상 0)입니다.

-   `/proc/sys/fs/inotify`(Linux 2.6.13부터)

    이 디렉터리에는 *inotify* 인터페이스가 소비하는 커널 메모리의 양을 제한하는 데 사용할 수 있는 `max_queued_events`, `max_user_instances`, `max_user_watches` 파일이 들어 있습니다. 자세한 내용은 [inotify(7)](inotify.7.md)를 참고하세요.

-   `/proc/sys/fs/lease-break-time`

    이 파일은 다른 프로세스가 파일을 열려고 기다리고 있음을 알리는 시그널을 파일 리스([fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html))를 보유한 프로세스에 보낸 후, 커널이 그 프로세스에 부여하는 유예 기간을 지정합니다. 리스 보유자가 이 유예 기간 안에 리스를 제거하거나 낮추지 않으면 커널이 리스를 강제로 해제합니다.

-   `/proc/sys/fs/leases-enable`

    이 파일을 사용해 시스템 전체에서 파일 리스([fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html))를 활성화하거나 비활성화할 수 있습니다. 이 파일에 값 0이 들어 있으면 리스가 비활성화됩니다. 0이 아닌 값은 리스를 활성화합니다.

-   `/proc/sys/fs/mount-max`(Linux 4.9부터)

    이 파일의 값은 하나의 마운트 네임스페이스에 존재할 수 있는 마운트의 최대 수를 지정합니다. 이 파일의 기본값은 100,000입니다.

-   `/proc/sys/fs/mqueue`(Linux 2.6.6부터)

    이 디렉터리에는 POSIX 메시지 큐가 사용하는 자원을 제어하는 `msg_max`, `msgsize_max`, `queues_max` 파일이 들어 있습니다. 자세한 내용은 [mq_overview(7)](https://man7.org/linux/man-pages/man7/mq_overview.7.html)를 참고하세요.

-   `/proc/sys/fs/nr_open`(Linux 2.6.25부터)

    이 파일은 `RLIMIT_NOFILE` 자원 제한([getrlimit(2)](https://man7.org/linux/man-pages/man2/getrlimit.2.html) 참고)을 올릴 수 있는 값에 상한을 둡니다. 이 상한은 비특권 프로세스와 특권 프로세스 모두에 강제됩니다. 이 파일의 기본값은 1048576입니다. (Linux 2.6.25 이전에는 `RLIMIT_NOFILE`의 상한이 같은 값으로 하드코딩되어 있었습니다.)

-   `/proc/sys/fs/overflowgid`와 `/proc/sys/fs/overflowuid`

    이 파일을 사용하면 고정된 UID와 GID의 값을 변경할 수 있습니다. 기본값은 65534입니다. Linux에서 UID와 GID는 32비트이지만, 일부 파일 시스템은 16비트 UID와 GID만 지원합니다. 이러한 파일 시스템 중 하나가 쓰기를 활성화하여 마운트되면, 65535를 초과하는 UID나 GID는 디스크에 쓰이기 전에 오버플로 값으로 변환됩니다.

-   `/proc/sys/fs/pipe-max-size`(Linux 2.6.35부터)

    [pipe(7)](pipe.7.md)를 참고하세요.

-   `/proc/sys/fs/pipe-user-pages-hard`(Linux 4.5부터)

    [pipe(7)](pipe.7.md)를 참고하세요.

-   `/proc/sys/fs/pipe-user-pages-soft`(Linux 4.5부터)

    [pipe(7)](pipe.7.md)를 참고하세요.

-   `/proc/sys/fs/protected_fifos`(Linux 4.19부터)

    이 파일의 값은 다음 중 하나이며, 다음 중 하나로 설정할 수 있습니다.

    -   0

        FIFO에 쓰는 것을 제한하지 않습니다.

    -   1

        누구나 쓸 수 있는 스티키 디렉터리에서, FIFO를 디렉터리의 소유자가 소유한 경우가 아니면, 호출자가 소유하지 않은 FIFO에 대한 `O_CREAT` [open(2)](open.2.md)을 허용하지 않습니다.

    -   2

        값 1과 같지만, 그룹이 쓸 수 있는 스티키 디렉터리에도 제한이 적용됩니다.

    위의 보호는 프로그램이 일반 파일을 만들려고 했을 때 공격자가 제어하는 FIFO에 의도하지 않게 쓰는 것을 피하기 위한 것입니다.

-   `/proc/sys/fs/protected_hardlinks`(Linux 3.6부터)

    이 파일의 값이 0이면 하드 링크 생성에 제한이 없습니다(즉, Linux 3.6 이전의 역사적 동작입니다). 이 파일의 값이 1이면 다음 조건 중 하나가 참인 경우에만 대상 파일에 대한 하드 링크를 만들 수 있습니다.

    -   호출한 프로세스가 자신의 사용자 네임스페이스에서 `CAP_FOWNER` 기능 권한을 가지고 있고, 파일 UID가 네임스페이스에 매핑되어 있습니다.

    -   링크를 만드는 프로세스의 파일 시스템 UID가 대상 파일의 소유자(UID)와 일치합니다([credentials(7)](credentials.7.md)에 설명된 것처럼, 프로세스의 파일 시스템 UID는 보통 유효 UID와 같습니다).

    -   다음 조건이 모두 참입니다.

        -   대상이 일반 파일입니다.

        -   대상 파일에 set-user-ID 모드 비트가 활성화되어 있지 않습니다.

        -   대상 파일에 set-group-ID 모드 비트와 그룹 실행 모드 비트가 둘 다 활성화되어 있지는 않습니다.

        -   호출자에게 대상 파일을 읽고 쓸 권한이 있습니다(파일의 권한 마스크를 통하거나, 적절한 기능 권한이 있기 때문입니다).

    이 파일의 기본값은 0입니다. 값을 1로 설정하면, 하드 링크를 기반으로 하는 검사 시점과 사용 시점 사이의 경쟁으로 발생하는 오래된 유형의 보안 문제를 막습니다. 이러한 문제는 `/tmp`처럼 누구나 쓸 수 있는 디렉터리에서 가장 흔히 나타납니다. 이 결함을 악용하는 일반적인 방법은 주어진 하드 링크를 따라갈 때 특권 경계를 넘는 것입니다(즉, root 프로세스가 다른 사용자가 만든 하드 링크를 따라갑니다). 또한 파티션이 분리되지 않은 시스템에서, 이 설정은 권한이 없는 사용자가 취약한 set-user-ID 및 set-group-ID 파일을 "고정"하여 관리자가 업그레이드하지 못하게 하거나 특수 파일에 링크하는 것을 막습니다.

-   `/proc/sys/fs/protected_regular`(Linux 4.19부터)

    이 파일의 값은 다음 중 하나이며, 다음 중 하나로 설정할 수 있습니다.

    -   0

        일반 파일에 쓰는 것을 제한하지 않습니다.

    -   1

        누구나 쓸 수 있는 스티키 디렉터리에서, 일반 파일을 디렉터리의 소유자가 소유한 경우가 아니면, 호출자가 소유하지 않은 일반 파일에 대한 `O_CREAT` [open(2)](open.2.md)을 허용하지 않습니다.

    -   2

        값 1과 같지만, 그룹이 쓸 수 있는 스티키 디렉터리에도 제한이 적용됩니다.

    위의 보호 목적은 `protected_fifos`와 비슷하지만, 애플리케이션이 일반 파일을 만들려고 한 곳에서 공격자가 제어하는 일반 파일에 쓰는 것을 피할 수 있게 합니다.

-   `/proc/sys/fs/protected_symlinks`(Linux 3.6부터)

    이 파일의 값이 0이면 심볼릭 링크를 따라가는 데 제한이 없습니다(즉, Linux 3.6 이전의 역사적 동작입니다). 이 파일의 값이 1이면 다음 상황에서만 심볼릭 링크를 따라갑니다.

    -   링크를 따라가는 프로세스의 파일 시스템 UID가 심볼릭 링크의 소유자(UID)와 일치합니다([credentials(7)](credentials.7.md)에 설명된 것처럼, 프로세스의 파일 시스템 UID는 보통 유효 UID와 같습니다).

    -   링크가 누구나 쓸 수 있는 스티키 디렉터리에 있지 않습니다.

    -   심볼릭 링크와 그 부모 디렉터리의 소유자(UID)가 같습니다.

    위의 제한 때문에 심볼릭 링크를 따라가지 못한 시스템 콜은 `errno`에 `EACCES` 오류를 반환합니다.

    이 파일의 기본값은 0입니다. 값을 1로 설정하면, 심볼릭 링크에 접근할 때 검사 시점과 사용 시점 사이의 경쟁에 기반한 오래된 유형의 보안 문제를 피할 수 있습니다.

-   `/proc/sys/fs/suid_dumpable`(Linux 2.6.13부터)

    이 파일의 값은 [prctl(2)](https://man7.org/linux/man-pages/man2/prctl.2.html)에 설명된 상황에서 프로세스의 "dumpable" 플래그에 할당됩니다. 사실상 이 파일의 값은 set-user-ID 바이너리나 그 밖의 보호된/오염된 바이너리에 대해 코어 덤프 파일을 만들지 결정합니다. "dumpable" 설정은 위에서 설명한 것처럼 프로세스의 `/proc/[pid]` 디렉터리에 있는 파일의 소유권에도 영향을 줍니다.

    서로 다른 정수 값 세 가지를 지정할 수 있습니다.

    -   `0 (default)`

        전통적인(Linux 2.6.13 이전) 동작을 제공합니다. ([seteuid(2)](https://man7.org/linux/man-pages/man2/seteuid.2.html), [setgid(2)](https://man7.org/linux/man-pages/man2/setgid.2.html) 등을 호출하거나 set-user-ID 또는 set-group-ID 프로그램을 실행하여) 자격 증명을 변경했거나 바이너리에 읽기 권한이 활성화되어 있지 않은 프로세스에 대해서는 코어 덤프가 만들어지지 않습니다.

    -   `1 ("debug")`

        모든 프로세스가 가능한 경우 코어를 덤프합니다. (그럼에도 프로세스가 코어를 덤프하지 않을 수 있는 이유는 [core(5)](https://man7.org/linux/man-pages/man5/core.5.html)에 설명되어 있습니다.) 코어 덤프는 덤프하는 프로세스의 파일 시스템 사용자 ID가 소유하며 보안은 적용되지 않습니다. 이는 시스템 디버깅 상황만을 위한 것입니다. 이 모드는 특권이 없는 사용자가 특권 프로세스의 메모리 내용을 검사할 수 있게 하므로 안전하지 않습니다.

    -   `2 ("suidsafe")`

        보통은 덤프되지 않을 바이너리(위의 "0" 참고)도 root만 읽을 수 있게 덤프됩니다. 이렇게 하면 사용자가 코어 덤프 파일을 제거할 수는 있지만 읽을 수는 없습니다. 보안상의 이유로 이 모드의 코어 덤프는 서로 또는 다른 파일을 덮어쓰지 않습니다. 이 모드는 관리자가 일반적인 환경에서 문제를 디버깅하려고 할 때 적합합니다.

        또한 Linux 3.6부터 `/proc/sys/kernel/core_pattern`은 [core(5)](https://man7.org/linux/man-pages/man5/core.5.html)에 자세히 설명된 것처럼 절대 경로 이름이거나 파이프 명령이어야 합니다. `core_pattern`이 이 규칙을 따르지 않으면 커널 로그에 경고가 기록되고 코어 덤프가 만들어지지 않습니다.

    프로세스의 "dumpable" 설정이 ptrace 접근 모드 검사에 미치는 영향에 대한 자세한 내용은 [ptrace(2)](https://man7.org/linux/man-pages/man2/ptrace.2.html)를 참고하세요.

-   `/proc/sys/fs/super-max`

    이 파일은 슈퍼블록의 최대 수, 따라서 커널이 가질 수 있는 마운트된 파일 시스템의 최대 수를 제어합니다. `super-max`의 현재 값이 허용하는 것보다 많은 파일 시스템을 마운트해야 하는 경우에만 `super-max`를 늘리면 됩니다.

-   `/proc/sys/fs/super-nr`

    이 파일에는 현재 마운트된 파일 시스템의 수가 들어 있습니다.

-   `/proc/sys/kernel`

    이 디렉터리에는 아래에서 설명하는 것처럼 여러 커널 매개변수를 제어하는 파일이 들어 있습니다.

-   `/proc/sys/kernel/acct`

    이 파일에는 *highwater*, *lowwater*, *frequency*라는 세 개의 숫자가 들어 있습니다. BSD 방식 프로세스 계정이 활성화되어 있으면 이 값들이 그 동작을 제어합니다. 로그가 있는 파일 시스템의 여유 공간이 *lowwater*퍼센트 아래로 떨어지면 계정 기록이 일시 중단됩니다. 여유 공간이 *highwater*퍼센트 위로 올라가면 계정 기록이 재개됩니다. *frequency*는 커널이 여유 공간의 양을 얼마나 자주 확인하는지 결정합니다(값은 초 단위입니다). 기본값은 4, 2, 30입니다. 즉, 여유 공간이 2% 이하이면 계정 기록을 일시 중단하고, 4% 이상이면 재개하며, 여유 공간의 양에 대한 정보를 30초 동안 유효한 것으로 간주합니다.

-   `/proc/sys/kernel/auto_msgmni`(Linux 2.6.27부터 3.18까지)

    Linux 2.6.27부터 3.18까지 이 파일은 메모리를 추가하거나 제거할 때, 또는 IPC 네임스페이스를 만들거나 제거할 때 `/proc/sys/kernel/msgmni`의 값을 다시 계산할지 제어하는 데 사용되었습니다. 이 파일에 "1"을 쓰면 *msgmni* 자동 재계산이 활성화되었습니다(그리고 현재 사용할 수 있는 메모리 양과 IPC 네임스페이스 수에 기반한 *msgmni* 재계산이 트리거되었습니다). "0"을 쓰면 자동 재계산이 비활성화되었습니다. (`/proc/sys/kernel/msgmni`에 값을 명시적으로 할당한 경우에도 자동 재계산이 비활성화되었습니다.) `auto_msgmni`의 기본값은 1이었습니다.

    Linux 3.19부터 이 파일의 내용은 효과가 없으며(*msgmni*의 기본값이 가능한 최댓값에 가깝기 때문입니다), 이 파일을 읽으면 항상 값 "0"이 반환됩니다.

-   `/proc/sys/kernel/cap_last_cap`(Linux 3.2부터)

    [capabilities(7)](capabilities.7.md)를 참고하세요.

-   `/proc/sys/kernel/cap-bound`(Linux 2.2부터 2.6.24까지)

    이 파일에는 커널 *기능 권한 경계 집합*의 값(부호 있는 10진수로 표현)이 들어 있습니다. 이 집합은 [execve(2)](execve.2.md) 중에 프로세스에 허용된 기능 권한과 AND 연산됩니다. Linux 2.6.25부터 시스템 전체 기능 권한 경계 집합은 사라지고 스레드별 경계 집합으로 대체되었습니다. [capabilities(7)](capabilities.7.md)를 참고하세요.

-   `/proc/sys/kernel/core_pattern`

    [core(5)](https://man7.org/linux/man-pages/man5/core.5.html)를 참고하세요.

-   `/proc/sys/kernel/core_pipe_limit`

    [core(5)](https://man7.org/linux/man-pages/man5/core.5.html)를 참고하세요.

-   `/proc/sys/kernel/core_uses_pid`

    [core(5)](https://man7.org/linux/man-pages/man5/core.5.html)를 참고하세요.

-   `/proc/sys/kernel/ctrl-alt-del`

    이 파일은 키보드의 Ctrl-Alt-Del 처리를 제어합니다. 이 파일의 값이 0이면 Ctrl-Alt-Del은 가로채져 정상적인 재시작을 처리하도록 [init(1)](https://man7.org/linux/man-pages/man1/init.1.html) 프로그램에 전송됩니다. 값이 0보다 크면 Vulcan Nerve Pinch(tm)에 대한 Linux의 반응은 더티 버퍼를 동기화하지도 않는 즉각적인 재부팅입니다. 참고: 프로그램(예: dosemu)이 키보드를 "raw" 모드로 사용하고 있으면, ctrl-alt-del은 커널 tty 계층에 도달하기 전에 프로그램이 가로채며, 이를 어떻게 처리할지는 프로그램이 결정합니다.

-   `/proc/sys/kernel/dmesg_restrict`(Linux 2.6.37부터)

    이 파일의 값은 누가 커널 syslog 내용을 볼 수 있는지 결정합니다. 이 파일의 값이 0이면 제한이 없습니다. 값이 1이면 특권 사용자만 커널 syslog를 읽을 수 있습니다. (자세한 내용은 [syslog(2)](https://man7.org/linux/man-pages/man2/syslog.2.html)를 참고하세요.) Linux 3.4부터 `CAP_SYS_ADMIN` 기능 권한이 있는 사용자만 이 파일의 값을 변경할 수 있습니다.

-   `/proc/sys/kernel/domainname`과 `/proc/sys/kernel/hostname`

    [domainname(1)](https://man7.org/linux/man-pages/man1/domainname.1.html)과 [hostname(1)](https://man7.org/linux/man-pages/man1/hostname.1.html) 명령과 정확히 같은 방식으로 시스템의 NIS/YP 도메인 이름과 호스트 이름을 설정하는 데 사용할 수 있습니다. 즉, 다음은

    ```text
    # echo 'darkstar' > /proc/sys/kernel/hostname
    # echo 'mydomain' > /proc/sys/kernel/domainname
    ```

    다음과 같은 효과를 냅니다.

    ```text
    # hostname 'darkstar'
    # domainname 'mydomain'
    ```

    하지만 고전적인 darkstar.frop.org는 호스트 이름이 "darkstar"이고 DNS(인터넷 도메인 이름 서버) 도메인 이름이 "frop.org"이며, 이를 NIS(Network Information Service) 또는 YP(Yellow Pages) 도메인 이름과 혼동하지 않아야 한다는 점에 유의하세요. 이 두 도메인 이름은 일반적으로 다릅니다. 자세한 설명은 [hostname(1)](https://man7.org/linux/man-pages/man1/hostname.1.html) 매뉴얼 페이지를 참고하세요.

-   `/proc/sys/kernel/hotplug`

    이 파일에는 핫플러그 정책 에이전트의 경로 이름이 들어 있습니다. 이 파일의 기본값은 `/sbin/hotplug`입니다.

-   `/proc/sys/kernel/htab-reclaim`(Linux 2.4.9.2 이전)

    (PowerPC만 해당) 이 파일이 0이 아닌 값으로 설정되면, 시스템이 유휴 루프에 들어갈 때마다 PowerPC htab(커널 파일 `Documentation/powerpc/ppc_htab.txt` 참고)이 정리됩니다.

-   `/proc/sys/kernel/keys/*`

    이 디렉터리에는 키 관리 기능의 매개변수와 제한을 정의하는 여러 파일이 들어 있습니다. 이 파일들은 [keyrings(7)](https://man7.org/linux/man-pages/man7/keyrings.7.html)에 설명되어 있습니다.

-   `/proc/sys/kernel/kptr_restrict`(Linux 2.6.38부터)

    이 파일의 값은 `/proc` 파일과 다른 인터페이스를 통해 커널 주소를 노출할지 결정합니다. 이 파일의 값이 0이면 제한이 없습니다. 값이 1이면, 사용자에게 `CAP_SYSLOG` 기능 권한이 없는 한 `%pK` 형식 지정자를 사용해 출력되는 커널 포인터가 0으로 바뀝니다. 값이 2이면, 사용자의 기능 권한과 관계없이 `%pK` 형식 지정자를 사용해 출력되는 커널 포인터가 0으로 바뀝니다. 이 파일의 최초 기본값은 1이었지만, Linux 2.6.39에서 기본값이 0으로 변경되었습니다. Linux 3.4부터 `CAP_SYS_ADMIN` 기능 권한이 있는 사용자만 이 파일의 값을 변경할 수 있습니다.

-   `/proc/sys/kernel/l2cr`

    (PowerPC만 해당) 이 파일에는 G3 프로세서 보드의 L2 캐시를 제어하는 플래그가 들어 있습니다. 0이면 캐시가 비활성화됩니다. 0이 아니면 활성화됩니다.

-   `/proc/sys/kernel/modprobe`

    이 파일에는 커널 모듈 로더의 경로 이름이 들어 있습니다. 기본값은 `/sbin/modprobe`입니다. 이 파일은 커널이 `CONFIG_MODULES`(Linux 2.6.26 이하에서는 `CONFIG_KMOD`) 옵션을 활성화하여 빌드된 경우에만 있습니다. Linux 커널 소스 파일 `Documentation/kmod.txt`(커널 2.4 이하에만 있음)에 설명되어 있습니다.

-   `/proc/sys/kernel/modules_disabled`(Linux 2.6.31부터)

    모듈식 커널에서 모듈을 로드할 수 있는지를 나타내는 토글 값입니다. 이 토글의 기본값은 꺼짐(0)이지만, 참(1)으로 설정할 수 있습니다. 참이 되면 모듈을 로드하거나 언로드할 수 없으며, 토글을 다시 거짓으로 설정할 수 없습니다. 이 파일은 커널이 `CONFIG_MODULES` 옵션을 활성화하여 빌드된 경우에만 있습니다.

-   `/proc/sys/kernel/msgmax`(Linux 2.2부터)

    이 파일은 System V 메시지 큐에 쓰는 단일 메시지의 최대 바이트 수를 지정하는 시스템 전체 제한을 정의합니다.

-   `/proc/sys/kernel/msgmni`(Linux 2.4부터)

    이 파일은 메시지 큐 식별자 수에 대한 시스템 전체 제한을 정의합니다. `/proc/sys/kernel/auto_msgmni`도 참고하세요.

-   `/proc/sys/kernel/msgmnb`(Linux 2.2부터)

    이 파일은 이후 만들어지는 메시지 큐의 `msg_qbytes` 설정을 초기화하는 데 사용되는 시스템 전체 매개변수를 정의합니다. `msg_qbytes` 설정은 메시지 큐에 쓸 수 있는 최대 바이트 수를 지정합니다.

-   `/proc/sys/kernel/ngroups_max`(Linux 2.6.4부터)

    프로세스의 그룹 멤버십 수에 대한 상한을 표시하는 읽기 전용 파일입니다.

-   `/proc/sys/kernel/ns_last_pid`(Linux 3.3부터)

    [pid_namespaces(7)](https://man7.org/linux/man-pages/man7/pid_namespaces.7.html)를 참고하세요.

-   `/proc/sys/kernel/ostype`과 `/proc/sys/kernel/osrelease`

    이 파일들은 `/proc/version`의 부분 문자열을 제공합니다.

-   `/proc/sys/kernel/overflowgid`와 `/proc/sys/kernel/overflowuid`

    이 파일들은 `/proc/sys/fs/overflowgid`와 `/proc/sys/fs/overflowuid` 파일을 복제한 것입니다.

-   `/proc/sys/kernel/panic`

    이 파일은 커널 변수 `panic_timeout`에 대한 읽기/쓰기 접근을 제공합니다. 이 값이 0이면 커널은 패닉 시 루프를 돕니다. 0이 아니면 커널이 이 초 수가 지난 후 자동으로 재부팅해야 함을 나타냅니다. 소프트웨어 워치독 장치 드라이버를 사용할 때 권장되는 설정은 60입니다.

-   `/proc/sys/kernel/panic_on_oops`(Linux 2.5.68부터)

    이 파일은 oops나 BUG가 발생했을 때 커널의 동작을 제어합니다. 이 파일에 0이 들어 있으면 시스템은 계속 동작하려고 합니다. 1이 들어 있으면 시스템은 (klogd가 oops 출력을 기록할 시간을 주기 위해) 몇 초 지연한 다음 패닉을 일으킵니다. `/proc/sys/kernel/panic` 파일도 0이 아니면 시스템이 재부팅됩니다.

-   `/proc/sys/kernel/pid_max`(Linux 2.5.34부터)

    이 파일은 PID가 처음으로 되돌아가는 값을 지정합니다(즉, 이 파일의 값은 최대 PID보다 1 큽니다). 이 값보다 큰 PID는 할당되지 않으므로, 이 파일의 값은 프로세스와 스레드의 총수에 대한 시스템 전체 제한 역할도 합니다. 이 파일의 기본값 32768은 이전 커널과 같은 PID 범위가 되게 합니다. 32비트 플랫폼에서는 32768이 `pid_max`의 최댓값입니다. 64비트 시스템에서는 `pid_max`를 2^22(`PID_MAX_LIMIT`, 약 400만)까지의 어떤 값으로도 설정할 수 있습니다.

-   `/proc/sys/kernel/powersave-nap`(PowerPC만 해당)

    이 파일에는 플래그가 들어 있습니다. 설정되어 있으면 Linux-PPC는 절전의 "nap" 모드를 사용하고, 그렇지 않으면 "doze" 모드를 사용합니다.

-   `/proc/sys/kernel/printk`

    [syslog(2)](https://man7.org/linux/man-pages/man2/syslog.2.html)을 참고하세요.

-   `/proc/sys/kernel/pty`(Linux 2.6.4부터)

    이 디렉터리에는 시스템의 UNIX 98 의사 터미널([pts(4)](https://man7.org/linux/man-pages/man4/pts.4.html) 참고) 수와 관련된 두 파일이 들어 있습니다.

-   `/proc/sys/kernel/pty/max`

    이 파일은 의사 터미널의 최대 수를 정의합니다.

-   `/proc/sys/kernel/pty/nr`

    이 읽기 전용 파일은 현재 사용 중인 의사 터미널의 수를 나타냅니다.

-   `/proc/sys/kernel/random`

    이 디렉터리에는 `/dev/random` 파일의 동작을 제어하는 여러 매개변수가 들어 있습니다. 자세한 내용은 [random(4)](https://man7.org/linux/man-pages/man4/random.4.html)을 참고하세요.

-   `/proc/sys/kernel/random/uuid`(Linux 2.4부터)

    이 읽기 전용 파일을 읽을 때마다 무작위로 생성된 128비트 UUID가 표준 UUID 형식의 문자열로 반환됩니다.

-   `/proc/sys/kernel/randomize_va_space`(Linux 2.6.12부터)

    시스템의 주소 공간 배치 무작위화(ASLR) 정책을 선택합니다(ASLR을 지원하는 아키텍처에서). 이 파일에는 세 가지 값이 지원됩니다.

    -   0

        ASLR을 끕니다. ASLR을 지원하지 않는 아키텍처와, 커널이 *norandmaps* 매개변수로 부팅된 경우의 기본값입니다.

    -   1

        [mmap(2)](mmap.2.md) 할당, 스택, VDSO 페이지의 주소를 무작위화합니다. 무엇보다 이는 공유 라이브러리가 무작위화된 주소에 로드된다는 의미입니다. PIE로 링크된 바이너리의 텍스트 세그먼트도 무작위화된 주소에 로드됩니다. 커널이 `CONFIG_COMPAT_BRK`로 구성된 경우 이 값이 기본값입니다.

    -   2

        (Linux 2.6.25부터) 힙 무작위화도 지원합니다. 커널이 `CONFIG_COMPAT_BRK`로 구성되지 않은 경우 이 값이 기본값입니다.

-   `/proc/sys/kernel/real-root-dev`

    이 파일은 Linux 커널 소스 파일 `Documentation/admin-guide/initrd.rst`(Linux 4.10 이전에는 `Documentation/initrd.txt`)에 문서화되어 있습니다.

-   `/proc/sys/kernel/reboot-cmd`(Sparc만 해당)

    이 파일은 SPARC ROM/Flash 부트 로더에 인수를 주는 방법인 것 같습니다. 재부팅한 후 무엇을 할지 알려 주는 것일까요?

-   `/proc/sys/kernel/rtsig-max`

    (2.6.7까지의 커널에만 있음, 2.6.7 포함, [setrlimit(2)](https://man7.org/linux/man-pages/man2/setrlimit.2.html) 참고) 이 파일을 사용해 시스템에서 미처리 상태로 있을 수 있는 POSIX 실시간(큐에 있는) 시그널의 최대 수를 조정할 수 있습니다.

-   `/proc/sys/kernel/rtsig-nr`

    (2.6.7까지의 커널에만 있음, 2.6.7 포함.) 이 파일은 현재 큐에 있는 POSIX 실시간 시그널의 수를 보여 줍니다.

-   `/proc/[pid]/sched_autogroup_enabled`(Linux 2.6.38부터)

    [sched(7)](https://man7.org/linux/man-pages/man7/sched.7.html)를 참고하세요.

-   `/proc/sys/kernel/sched_child_runs_first`(Linux 2.6.23부터)

    이 파일에 값 0이 들어 있으면 [fork(2)](fork.2.md) 후 부모가 먼저 CPU에 스케줄링됩니다. 파일에 0이 아닌 값이 들어 있으면 자식이 먼저 CPU에 스케줄링됩니다. (물론 멀티프로세서 시스템에서는 부모와 자식이 모두 즉시 CPU에 스케줄링될 수 있습니다.)

-   `/proc/sys/kernel/sched_rr_timeslice_ms`(Linux 3.9부터)

    [sched_rr_get_interval(2)](https://man7.org/linux/man-pages/man2/sched_rr_get_interval.2.html)을 참고하세요.

-   `/proc/sys/kernel/sched_rt_period_us`(Linux 2.6.25부터)

    [sched(7)](https://man7.org/linux/man-pages/man7/sched.7.html)를 참고하세요.

-   `/proc/sys/kernel/sched_rt_runtime_us`(Linux 2.6.25부터)

    [sched(7)](https://man7.org/linux/man-pages/man7/sched.7.html)를 참고하세요.

-   `/proc/sys/kernel/seccomp`(Linux 4.14부터)

    이 디렉터리는 추가적인 seccomp 정보와 구성을 제공합니다. 자세한 내용은 [seccomp(2)](https://man7.org/linux/man-pages/man2/seccomp.2.html)를 참고하세요.

-   `/proc/sys/kernel/sem`(Linux 2.4부터)

    이 파일에는 System V IPC 세마포어의 제한을 정의하는 숫자 4개가 들어 있습니다. 필드는 순서대로 다음과 같습니다.

    -   SEMMSL

        세마포어 집합당 최대 세마포어 수입니다.

    -   SEMMNS

        모든 세마포어 집합에 있는 세마포어 수에 대한 시스템 전체 제한입니다.

    -   SEMOPM

        [semop(2)](https://man7.org/linux/man-pages/man2/semop.2.html) 호출에 지정할 수 있는 최대 작업 수입니다.

    -   SEMMNI

        세마포어 식별자의 최대 수에 대한 시스템 전체 제한입니다.

-   `/proc/sys/kernel/sg-big-buff`

    이 파일은 일반 SCSI 장치(sg) 버퍼의 크기를 보여 줍니다. 아직 조정할 수는 없지만, `include/scsi/sg.h`를 편집하여 `SG_BIG_BUFF`의 값을 변경하면 컴파일할 때 변경할 수 있습니다. 하지만 이 값을 변경할 이유는 없을 것입니다.

-   `/proc/sys/kernel/shm_rmid_forced`(Linux 3.1부터)

    이 파일을 1로 설정하면, 연결된 프로세스의 수가 0이 되는 즉시 모든 System V 공유 메모리 세그먼트가 파괴 대상으로 표시됩니다. 즉, 연결된 프로세스와 독립적으로 존재하는 공유 메모리 세그먼트를 더 이상 만들 수 없습니다.

    그 효과는 기존의 모든 세그먼트와 (이 파일이 0으로 재설정될 때까지) 이후에 만들어지는 모든 세그먼트에 [shmctl(2)](https://man7.org/linux/man-pages/man2/shmctl.2.html) `IPC_RMID`를 수행하는 것과 같습니다. 이 파일을 1로 설정하면 어떤 프로세스에도 연결되지 않은 기존 세그먼트가 즉시 파괴된다는 점에 유의하세요. 이 옵션을 설정하면, 만들어졌지만 한 번도 연결되지 않은 세그먼트도 [shmget(2)](https://man7.org/linux/man-pages/man2/shmget.2.html)으로 세그먼트를 만든 프로세스가 종료될 때 파괴됩니다.

    이 파일을 1로 설정하면, 모든 System V 공유 메모리 세그먼트가 적어도 하나의 프로세스의 자원 사용량과 자원 제한([getrlimit(2)](https://man7.org/linux/man-pages/man2/getrlimit.2.html)의 `RLIMIT_AS` 설명 참고)에 집계되도록 할 수 있습니다.

    이 파일을 1로 설정하면 비표준 동작이 발생하고 기존 애플리케이션이 깨질 수도 있으므로, 이 파일의 기본값은 0입니다. 시스템에서 System V 공유 메모리를 사용하는 애플리케이션의 의미를 잘 이해하고 있는 경우에만 이 파일을 1로 설정하세요.

-   `/proc/sys/kernel/shmall`(Linux 2.2부터)

    이 파일에는 System V 공유 메모리의 총 페이지 수에 대한 시스템 전체 제한이 들어 있습니다.

-   `/proc/sys/kernel/shmmax`(Linux 2.2부터)

    이 파일을 사용해 만들 수 있는 (System V IPC) 공유 메모리 세그먼트의 최대 크기에 대한 런타임 제한을 조회하고 설정할 수 있습니다. 이제 커널에서 최대 1GB의 공유 메모리 세그먼트가 지원됩니다. 이 값의 기본값은 `SHMMAX`입니다.

-   `/proc/sys/kernel/shmmni`(Linux 2.4부터)

    이 파일은 만들 수 있는 System V 공유 메모리 세그먼트의 시스템 전체 최대 수를 지정합니다.

-   `/proc/sys/kernel/sysctl_writes_strict`(Linux 3.16부터)

    이 파일의 값은 `/proc/sys` 아래 파일의 항목을 갱신하는 동작에 파일 오프셋이 어떤 영향을 주는지 결정합니다. 이 파일에는 세 가지 값이 가능합니다.

    -   -1

        printk 경고 없이 기존 방식의 처리를 제공합니다. 각 [write(2)](write.2.md)에는 쓸 값이 완전히 들어 있어야 하며, 같은 파일 디스크립터에 여러 번 쓰면 파일 위치와 관계없이 전체 값을 덮어씁니다.

    -   0

        (기본값) -1과 같은 동작을 제공하지만, 파일 오프셋이 0이 아닐 때 쓰기를 수행하는 프로세스에 대해 printk 경고가 기록됩니다.

    -   1

        `/proc/sys` 파일에 문자열을 쓸 때 파일 오프셋을 존중합니다. 여러 번 쓰면 값 버퍼에 *덧붙입니다*. 값 버퍼의 최대 길이를 넘어 쓴 것은 모두 무시됩니다. 숫자 `/proc/sys` 항목에 대한 쓰기는 항상 파일 오프셋 0에서 이루어져야 하며, 값이 [write(2)](write.2.md)에 제공된 버퍼에 완전히 들어 있어야 합니다.

-   `/proc/sys/kernel/sysrq`

    이 파일은 SysRq 키로 호출할 수 있는 기능을 제어합니다. 기본적으로 이 파일에는 가능한 모든 SysRq 요청이 허용됨을 의미하는 1이 들어 있습니다(이전 커널 버전에서는 SysRq가 기본적으로 비활성화되어 있어 런타임에 별도로 활성화해야 했지만, 이제는 그렇지 않습니다). 이 파일에 가능한 값은 다음과 같습니다.

    -   0

        sysrq를 완전히 비활성화합니다.

    -   1

        sysrq의 모든 기능을 활성화합니다.

    -   \> 1

        허용되는 sysrq 기능의 비트 마스크이며, 다음과 같습니다.

        -   2

            콘솔 로깅 수준의 제어를 활성화합니다.

        -   4

            키보드(SAK, unraw)의 제어를 활성화합니다.

        -   8

            프로세스 등의 디버깅 덤프를 활성화합니다.

        -   16

            sync 명령을 활성화합니다.

        -   32

            읽기 전용으로 다시 마운트하는 것을 활성화합니다.

        -   64

            프로세스에 시그널을 보내는 것(term, kill, oom-kill)을 활성화합니다.

        -   128

            재부팅/전원 끄기를 허용합니다.

        -   256

            모든 실시간 태스크의 nice 조정을 허용합니다.

    이 파일은 `CONFIG_MAGIC_SYSRQ` 커널 구성 옵션이 활성화된 경우에만 있습니다. 자세한 내용은 Linux 커널 소스 파일 `Documentation/admin-guide/sysrq.rst`(Linux 4.10 이전에는 `Documentation/sysrq.txt`)를 참고하세요.

-   `/proc/sys/kernel/version`

    이 파일에는 다음과 같은 문자열이 들어 있습니다.

    ```text
    #5 Wed Feb 25 21:49:24 MET 1998
    ```

    "#5"는 이 소스 베이스에서 빌드된 다섯 번째 커널이라는 의미이며, 그 뒤의 날짜는 커널이 빌드된 시간을 나타냅니다.

-   `/proc/sys/kernel/threads-max`(Linux 2.3.11부터)

    이 파일은 시스템에서 만들 수 있는 스레드(태스크) 수에 대한 시스템 전체 제한을 지정합니다.

    Linux 4.1부터 `threads-max`에 쓸 수 있는 값은 범위가 제한됩니다. 쓸 수 있는 최솟값은 20입니다. 쓸 수 있는 최댓값은 상수 `FUTEX_TID_MASK`(0x3fffffff)로 주어집니다. 이 범위를 벗어나는 값을 `threads-max`에 쓰면 `EINVAL` 오류가 발생합니다.

    쓴 값은 사용 가능한 RAM 페이지와 비교하여 검사됩니다. 스레드 구조체가 사용 가능한 RAM 페이지를 너무 많이(1/8 초과) 차지하게 되면 `threads-max`가 그에 맞게 줄어듭니다.

-   `/proc/sys/kernel/yama/ptrace_scope`(Linux 3.5부터)

    [ptrace(2)](https://man7.org/linux/man-pages/man2/ptrace.2.html)를 참고하세요.

-   `/proc/sys/kernel/zero-paged`(PowerPC만 해당)

    이 파일에는 플래그가 들어 있습니다. 활성화되면(0이 아니면) Linux-PPC는 유휴 루프에서 페이지를 미리 0으로 채우며, 이로써 get_free_pages가 빨라질 수 있습니다.

-   `/proc/sys/net`

    이 디렉터리에는 네트워킹 관련 항목이 들어 있습니다. 이 디렉터리 아래에 있는 일부 파일의 설명은 [tcp(7)](tcp.7.md)와 [ip(7)](ip.7.md)에서 찾을 수 있습니다.

-   `/proc/sys/net/core/bpf_jit_enable`

    [bpf(2)](https://man7.org/linux/man-pages/man2/bpf.2.html)를 참고하세요.

-   `/proc/sys/net/core/somaxconn`

    이 파일은 [listen(2)](https://man7.org/linux/man-pages/man2/listen.2.html)의 *backlog* 인수에 대한 상한값을 정의합니다. 자세한 내용은 [listen(2)](https://man7.org/linux/man-pages/man2/listen.2.html) 매뉴얼 페이지를 참고하세요.

-   `/proc/sys/proc`

    이 디렉터리는 비어 있을 수 있습니다.

-   `/proc/sys/sunrpc`

    이 디렉터리는 네트워크 파일 시스템(NFS)을 위한 Sun 원격 프로시저 호출을 지원합니다. 일부 시스템에는 없습니다.

-   `/proc/sys/user`(Linux 4.9부터)

    [namespaces(7)](namespaces.7.md)를 참고하세요.

-   `/proc/sys/vm`

    이 디렉터리에는 메모리 관리 조정, 버퍼 관리, 캐시 관리를 위한 파일이 들어 있습니다.

-   `/proc/sys/vm/admin_reserve_kbytes`(Linux 3.10부터)

    이 파일은 `CAP_SYS_ADMIN` 기능 권한이 있는 사용자를 위해 예약해야 하는 시스템의 여유 메모리 양(KiB)을 정의합니다.

    이 파일의 기본값은 \[여유 페이지의 3%, 8MiB\] 중 최솟값이며 KiB로 표현됩니다. 이 기본값은 기본 오버커밋 '추측' 모드(즉, `/proc/sys/vm/overcommit_memory`가 0)에서, 필요한 경우 슈퍼유저가 로그인하여 프로세스를 종료하기에 충분한 양을 제공하기 위한 것입니다.

    "오버커밋 안 함" 모드(즉, `/proc/sys/vm/overcommit_memory`가 2)로 실행되는 시스템은 복구에 사용하는 프로그램(예: [login(1)](https://man7.org/linux/man-pages/man1/login.1.html), [ssh(1)](https://man7.org/linux/man-pages/man1/ssh.1.html), [top(1)](https://man7.org/linux/man-pages/man1/top.1.html))의 전체 가상 메모리 크기를 고려하여 이 파일의 값을 늘려야 합니다. 그러지 않으면 슈퍼유저가 시스템을 복구하기 위해 로그인하지 못할 수 있습니다. 예를 들어 x86-64에서 적합한 값은 131072(128MiB 예약)입니다.

    이 파일의 값을 변경하면 애플리케이션이 메모리를 요청할 때마다 적용됩니다.

-   `/proc/sys/vm/compact_memory`(Linux 2.6.35부터)

    이 파일에 1을 쓰면, 가능한 경우 여유 메모리를 연속된 블록으로 사용할 수 있도록 모든 존이 압축됩니다. 이 작업의 효과는 `/proc/buddyinfo`를 살펴보면 알 수 있습니다.

    커널이 `CONFIG_COMPACTION`으로 구성된 경우에만 있습니다.

-   `/proc/sys/vm/drop_caches`(Linux 2.6.16부터)

    이 파일에 쓰면 커널이 클린 캐시, dentry, 아이노드를 메모리에서 버려 그 메모리가 비게 됩니다. 이는 메모리 관리를 테스트하고 재현 가능한 파일 시스템 벤치마크를 수행하는 데 유용할 수 있습니다. 이 파일에 쓰면 캐싱의 이점을 잃게 되므로 전체 시스템 성능이 저하될 수 있습니다.

    페이지 캐시를 비우려면 다음을 사용합니다.

    ```text
    echo 1 > /proc/sys/vm/drop_caches
    ```

    dentry와 아이노드를 비우려면 다음을 사용합니다.

    ```text
    echo 2 > /proc/sys/vm/drop_caches
    ```

    페이지 캐시, dentry, 아이노드를 비우려면 다음을 사용합니다.

    ```text
    echo 3 > /proc/sys/vm/drop_caches
    ```

    이 파일에 쓰는 것은 비파괴적 작업이며 더티 객체는 비울 수 없으므로, 사용자는 먼저 [sync(1)](https://man7.org/linux/man-pages/man1/sync.1.html)를 실행해야 합니다.

-   `/proc/sys/vm/sysctl_hugetlb_shm_group`(Linux 2.6.7부터)

    이 쓰기 가능한 파일에는 거대 페이지를 사용해 메모리를 할당하는 것이 허용된 그룹 ID가 들어 있습니다. 프로세스의 파일 시스템 그룹 ID나 보조 그룹 ID 중 하나가 이 그룹 ID와 일치하면, `CAP_IPC_LOCK` 기능 권한이 없어도 거대 페이지를 할당할 수 있습니다. [memfd_create(2)](https://man7.org/linux/man-pages/man2/memfd_create.2.html), [mmap(2)](mmap.2.md), [shmget(2)](https://man7.org/linux/man-pages/man2/shmget.2.html)을 참고하세요.

-   `/proc/sys/vm/legacy_va_layout`(Linux 2.6.9부터)

    0이 아니면 새로운 32비트 메모리 매핑 배치를 비활성화합니다. 커널은 모든 프로세스에 기존 (2.4) 배치를 사용합니다.

-   `/proc/sys/vm/memory_failure_early_kill`(Linux 2.6.32부터)

    커널이 처리할 수 없는 수정 불가능한 메모리 오류(보통 메모리 모듈의 2비트 오류)를 하드웨어가 백그라운드에서 감지했을 때 프로세스를 종료하는 방법을 제어합니다. 어떤 경우에는 (페이지의 유효한 사본이 여전히 디스크에 있는 경우처럼) 커널이 애플리케이션에 영향을 주지 않고 장애를 투명하게 처리합니다. 하지만 데이터의 다른 최신 사본이 없으면, 데이터 손상이 전파되는 것을 막기 위해 프로세스를 종료합니다.

    이 파일은 다음 값 중 하나를 가집니다.

    1.  손상이 감지되는 즉시, 손상되어 다시 로드할 수 없는 페이지를 매핑한 모든 프로세스를 종료합니다. 이는 커널이 내부적으로 할당한 데이터나 스왑 캐시 같은 몇 가지 유형의 페이지에는 지원되지 않지만, 대다수의 사용자 페이지에는 동작한다는 점에 유의하세요.

    0.  손상된 페이지를 모든 프로세스에서 매핑 해제하고, 프로세스가 그 페이지에 접근하려고 할 때만 그 프로세스를 종료합니다.

    종료는 `si_code`가 `BUS_MCEERR_AO`로 설정된 `SIGBUS` 시그널을 사용해 수행됩니다. 프로세스는 원한다면 이를 처리할 수 있습니다. 자세한 내용은 [sigaction(2)](https://man7.org/linux/man-pages/man2/sigaction.2.html)을 참고하세요.

    이 기능은 고급 머신 체크 처리가 있는 아키텍처/플랫폼에서만 활성화되며 하드웨어 기능에 의존합니다.

    애플리케이션은 [prctl(2)](https://man7.org/linux/man-pages/man2/prctl.2.html) `PR_MCE_KILL` 작업으로 `memory_failure_early_kill` 설정을 개별적으로 재정의할 수 있습니다.

    커널이 `CONFIG_MEMORY_FAILURE`로 구성된 경우에만 있습니다.

-   `/proc/sys/vm/memory_failure_recovery`(Linux 2.6.32부터)

    (플랫폼이 지원하는 경우) 메모리 장애 복구를 활성화합니다.

    1.  복구를 시도합니다.

    0.  메모리 장애가 발생하면 항상 패닉을 일으킵니다.

    커널이 `CONFIG_MEMORY_FAILURE`로 구성된 경우에만 있습니다.

-   `/proc/sys/vm/oom_dump_tasks`(Linux 2.6.25부터)

    커널이 OOM 종료를 수행할 때 (커널 스레드를 제외한) 시스템 전체 태스크 덤프를 만들도록 활성화합니다. 덤프에는 각 태스크(스레드, 프로세스)에 대해 스레드 ID, 실제 사용자 ID, 스레드 그룹 ID(프로세스 ID), 가상 메모리 크기, 상주 집합 크기, 태스크가 스케줄링된 CPU, oom_adj 점수(`/proc/[pid]/oom_adj` 설명 참고), 명령 이름이 포함됩니다. 이는 OOM 킬러가 호출된 이유를 파악하고 이를 일으킨 문제 태스크를 찾는 데 도움이 됩니다.

    이 파일에 값 0이 들어 있으면 이 정보가 표시되지 않습니다. 수천 개의 태스크가 있는 매우 큰 시스템에서는 태스크마다 메모리 상태 정보를 덤프하는 것이 현실적이지 않을 수 있습니다. 이러한 시스템이 정보가 필요하지 않을 수도 있는 OOM 상황에서 성능 손실을 감수하도록 강제되지 않아야 합니다.

    0이 아닌 값으로 설정하면, OOM 킬러가 메모리를 과도하게 차지하는 태스크를 실제로 종료할 때마다 이 정보가 표시됩니다.

    기본값은 0입니다.

-   `/proc/sys/vm/oom_kill_allocating_task`(Linux 2.6.24부터)

    메모리 부족 상황에서 OOM을 트리거한 태스크를 종료하는 것을 활성화하거나 비활성화합니다.

    0으로 설정하면 OOM 킬러는 전체 태스크 목록을 스캔하고 휴리스틱에 기반하여 종료할 태스크를 선택합니다. 이는 보통 종료하면 많은 양의 메모리를 확보할 수 있는, 메모리를 과도하게 차지하는 문제 태스크를 선택합니다.

    0이 아닌 값으로 설정하면 OOM 킬러는 단순히 메모리 부족 상태를 트리거한 태스크를 종료합니다. 이렇게 하면 비용이 클 수 있는 태스크 목록 스캔을 피할 수 있습니다.

    `/proc/sys/vm/panic_on_oom`이 0이 아니면, `/proc/sys/vm/oom_kill_allocating_task`에 어떤 값이 사용되든 그보다 우선합니다.

    기본값은 0입니다.

-   `/proc/sys/vm/overcommit_kbytes`(Linux 3.14부터)

    이 쓰기 가능한 파일은 `/proc/sys/vm/overcommit_memory`의 값이 2일 때 `CommitLimit`을 제어하기 위한, `/proc/sys/vm/overcommit_ratio`의 대안을 제공합니다. `overcommit_ratio`처럼 퍼센트가 아니라 절댓값(kB)으로 메모리 오버커밋의 양을 지정할 수 있습니다. 이를 통해 메모리 크기가 매우 큰 시스템에서 `CommitLimit`을 더 세밀하게 제어할 수 있습니다.

    `overcommit_kbytes`와 `overcommit_ratio` 중 하나만 효과를 가질 수 있습니다. `overcommit_kbytes`의 값이 0이 아니면 그 값을 사용해 `CommitLimit`을 계산하고, 그렇지 않으면 `overcommit_ratio`를 사용합니다. 이 파일 중 하나에 값을 쓰면 다른 파일의 값은 0으로 설정됩니다.

-   `/proc/sys/vm/overcommit_memory`

    이 파일에는 커널 가상 메모리 집계 모드가 들어 있습니다. 값은 다음과 같습니다.

    0: 휴리스틱 오버커밋(기본값) <br>1: 항상 오버커밋하고 검사하지 않음 <br>2: 항상 검사하고 오버커밋하지 않음

    모드 0에서는 `MAP_NORESERVE`를 사용한 [mmap(2)](mmap.2.md) 호출이 검사되지 않으며, 기본 검사가 매우 약하므로 프로세스가 "OOM 종료"될 위험이 있습니다.

    모드 1에서 커널은 메모리가 실제로 부족해질 때까지 항상 메모리가 충분한 것처럼 행동합니다. 이 모드의 한 가지 사용 사례는 큰 희소 배열을 사용하는 과학 계산 애플리케이션입니다. 2.6.0 이전의 Linux 커널 버전에서는 0이 아닌 모든 값이 모드 1을 의미합니다.

    모드 2(Linux 2.6부터 사용 가능)에서 할당할 수 있는 전체 가상 주소 공간(`/proc/meminfo`의 `CommitLimit`)은 다음과 같이 계산됩니다.

    ```text
    CommitLimit = (total_RAM - total_huge_TLB) *
                  overcommit_ratio / 100 + total_swap
    ```

    각 항목의 의미는 다음과 같습니다.

    -   `total_RAM`은 시스템에 있는 RAM의 총량입니다.

    -   `total_huge_TLB`는 거대 페이지용으로 따로 둔 메모리의 양입니다.

    -   `overcommit_ratio`는 `/proc/sys/vm/overcommit_ratio`의 값입니다.

    -   `total_swap`은 스왑 공간의 양입니다.

    예를 들어 물리 RAM이 16GB, 스왑이 16GB이고, 거대 페이지에 전용된 공간이 없으며, `overcommit_ratio`가 50인 시스템에서 이 공식의 결과로 `CommitLimit`은 24GB가 됩니다.

    Linux 3.14부터 `/proc/sys/vm/overcommit_kbytes`의 값이 0이 아니면, `CommitLimit`은 대신 다음과 같이 계산됩니다.

    ```text
    CommitLimit = overcommit_kbytes + total_swap
    ```

    `/proc/sys/vm/admin_reserve_kbytes`와 `/proc/sys/vm/user_reserve_kbytes`의 설명도 참고하세요.

-   `/proc/sys/vm/overcommit_ratio`(Linux 2.6.0부터)

    이 쓰기 가능한 파일은 메모리를 오버커밋할 수 있는 퍼센트를 정의합니다. 파일의 기본값은 50입니다. `/proc/sys/vm/overcommit_memory`의 설명을 참고하세요.

-   `/proc/sys/vm/panic_on_oom`(Linux 2.6.18부터)

    메모리 부족 상황에서 커널 패닉을 활성화하거나 비활성화합니다.

    이 파일을 값 0으로 설정하면 커널의 OOM 킬러가 문제 프로세스를 종료합니다. 보통 OOM 킬러는 문제 프로세스를 종료할 수 있으며 시스템은 살아남습니다.

    이 파일을 값 1로 설정하면 커널은 보통 메모리 부족이 발생할 때 패닉을 일으킵니다. 하지만 프로세스가 메모리 정책([mbind(2)](https://man7.org/linux/man-pages/man2/mbind.2.html) `MPOL_BIND`)이나 cpuset([cpuset(7)](https://man7.org/linux/man-pages/man7/cpuset.7.html))을 사용해 할당을 특정 노드로 제한하고 그 노드들이 메모리 소진 상태에 도달하면, OOM 킬러가 프로세스 하나를 종료할 수 있습니다. 이 경우에는 패닉이 발생하지 않습니다. 다른 노드의 메모리가 비어 있을 수 있어, 시스템 전체는 아직 메모리 부족 상황에 이르지 않았을 수 있기 때문입니다.

    이 파일을 값 2로 설정하면 메모리 부족 상태가 발생할 때 커널은 항상 패닉을 일으킵니다.

    기본값은 0입니다. 1과 2는 클러스터링의 장애 조치를 위한 것입니다. 장애 조치 정책에 따라 둘 중 하나를 선택하세요.

-   `/proc/sys/vm/swappiness`

    이 파일의 값은 커널이 메모리 페이지를 얼마나 적극적으로 스왑하는지 제어합니다. 값이 높을수록 더 적극적이고, 값이 낮을수록 덜 적극적입니다. 기본값은 60입니다.

-   `/proc/sys/vm/user_reserve_kbytes`(Linux 3.10부터)

    사용자 프로세스를 위해 예약할 메모리의 양(KiB)을 지정합니다. 이는 사용자가 메모리를 과도하게 차지하는 단일 프로세스를 시작하여 복구할 수 없게(그 프로세스를 종료할 수 없게) 되는 것을 막기 위한 것입니다. 이 파일의 값은 `/proc/sys/vm/overcommit_memory`가 2("오버커밋 안 함" 모드)로 설정된 경우에만 효과가 있습니다. 이 경우 시스템은 \[현재 프로세스 크기의 3%, `user_reserve_kbytes`\] 중 최솟값에 해당하는 양의 메모리를 예약합니다.

    이 파일의 기본값은 \[여유 페이지의 3%, 128MiB\] 중 최솟값이며 KiB로 표현됩니다.

    이 파일의 값을 0으로 설정하면, 사용자는 단일 프로세스로 (`/proc/sys/vm/admin_reserve_kbytes`가 예약한 양을 뺀) 모든 여유 메모리를 할당할 수 있습니다. 이후 명령을 실행하려고 하면 "fork: Cannot allocate memory"가 발생합니다.

    이 파일의 값을 변경하면 애플리케이션이 메모리를 요청할 때마다 적용됩니다.

-   `/proc/sys/vm/unprivileged_userfaultfd`(Linux 5.2부터)

    이 (쓰기 가능한) 파일은 특권이 없는 프로세스가 [userfaultfd(2)](https://man7.org/linux/man-pages/man2/userfaultfd.2.html)를 사용할 수 있는지 제어하는 플래그를 노출합니다. 이 파일의 값이 1이면 특권이 없는 프로세스가 [userfaultfd(2)](https://man7.org/linux/man-pages/man2/userfaultfd.2.html)를 사용할 수 있습니다. 이 파일의 값이 0이면 `CAP_SYS_PTRACE` 기능 권한이 있는 프로세스만 [userfaultfd(2)](https://man7.org/linux/man-pages/man2/userfaultfd.2.html)를 사용할 수 있습니다. 이 파일의 기본값은 1입니다.

-   `/proc/sysrq-trigger`(Linux 2.4.21부터)

    이 파일에 문자를 쓰면 ALT-SysRq-&lt;character\>를 입력한 것과 같은 SysRq 기능이 트리거됩니다(`/proc/sys/kernel/sysrq`의 설명 참고). 이 파일은 보통 `root`만 쓸 수 있습니다. 자세한 내용은 Linux 커널 소스 파일 `Documentation/admin-guide/sysrq.rst`(Linux 4.10 이전에는 `Documentation/sysrq.txt`)를 참고하세요.

-   `/proc/sysvipc`

    의사 파일 *msg*, *sem*, *shm*이 들어 있는 하위 디렉터리입니다. 이 파일들은 현재 시스템에 존재하는 System V 프로세스 간 통신(IPC) 객체(각각 메시지 큐, 세마포어, 공유 메모리)를 나열하며, [ipcs(1)](https://man7.org/linux/man-pages/man1/ipcs.1.html)로 얻을 수 있는 것과 비슷한 정보를 제공합니다. 이 파일들에는 헤더가 있고 이해하기 쉬운 서식(한 줄에 IPC 객체 하나)으로 되어 있습니다. [sysvipc(7)](https://man7.org/linux/man-pages/man7/sysvipc.7.html)는 이 파일들이 보여 주는 정보에 대한 추가 배경을 제공합니다.

-   `/proc/thread-self`(Linux 3.17부터)

    이 디렉터리는 `/proc` 파일 시스템에 접근하는 스레드를 가리키며, 같은 스레드의 스레드 ID(`[tid]`)를 이름으로 하는 `/proc/self/task/[tid]` 디렉터리와 동일합니다.

-   `/proc/timer_list`(Linux 2.6.21부터)

    이 읽기 전용 파일은 현재 보류 중인 모든 (고해상도) 타이머, 모든 클록 이벤트 소스, 그리고 그 매개변수의 목록을 사람이 읽을 수 있는 형태로 노출합니다.

-   `/proc/timer_stats`(Linux 2.6.21부터 Linux 4.10까지)

    Linux 시스템에서의 타이머 사용(및 남용)을 커널 개발자와 사용자 공간 개발자가 볼 수 있게 하는 디버깅 기능입니다. 커널 개발자와 사용자 공간 개발자는 이를 사용해 자신의 코드가 타이머를 과도하게 사용하지 않는지 확인할 수 있습니다. 목표는 불필요한 깨우기를 피하여 전력 소비를 최적화하는 것입니다.

    커널에서 활성화되어 있지만(`CONFIG_TIMER_STATS`) 사용하지 않으면, 런타임 오버헤드는 거의 없고 데이터 구조 오버헤드도 비교적 작습니다. 런타임에 수집을 활성화하더라도 오버헤드는 낮습니다. 모든 잠금이 CPU별로 이루어지고 조회에 해시를 사용하기 때문입니다.

    `/proc/timer_stats` 파일은 샘플링 기능을 제어하고 샘플링된 정보를 읽는 데 모두 사용됩니다.

    `timer_stats` 기능은 부팅 시 비활성 상태입니다. 다음 명령을 사용해 샘플링 기간을 시작할 수 있습니다.

    ```text
    # echo 1 > /proc/timer_stats
    ```

    다음 명령은 샘플링 기간을 중지합니다.

    ```text
    # echo 0 > /proc/timer_stats
    ```

    통계는 다음과 같이 가져올 수 있습니다.

    ```text
    $ cat /proc/timer_stats
    ```

    샘플링이 활성화된 동안에는 `/proc/timer_stats`를 읽을 때마다 새로 갱신된 통계가 표시됩니다. 샘플링이 비활성화되면 샘플링된 정보는 새 샘플 기간이 시작될 때까지 유지됩니다. 따라서 여러 번 읽을 수 있습니다.

    `/proc/timer_stats`의 샘플 출력은 다음과 같습니다.

    ```text
    $ cat /proc/timer_stats
    Timer Stats Version: v0.3
    Sample period: 1.764 s
    Collection: active
      255,     0 swapper/3        hrtimer_start_range_ns (tick_sched_timer)
       71,     0 swapper/1        hrtimer_start_range_ns (tick_sched_timer)
       58,     0 swapper/0        hrtimer_start_range_ns (tick_sched_timer)
        4,  1694 gnome-shell      mod_delayed_work_on (delayed_work_timer_fn)
       17,     7 rcu_sched        rcu_gp_kthread (process_timeout)
    ...
        1,  4911 kworker/u16:0    mod_delayed_work_on (delayed_work_timer_fn)
       1D,  2522 kworker/0:0      queue_delayed_work_on (delayed_work_timer_fn)
    1029 total events, 583.333 events/sec
    ```

    출력 열은 다음과 같습니다.

    -   이벤트 수입니다. (Linux 2.6.23부터) 지연 가능한 타이머이면 선택적으로 문자 'D'가 뒤에 붙습니다.

    -   타이머를 초기화한 프로세스의 PID입니다.

    -   타이머를 초기화한 프로세스의 이름입니다.

    -   타이머가 초기화된 함수입니다.

    -   (괄호 안) 타이머와 연관된 콜백 함수입니다.

    Linux 4.11 개발 주기 동안 이 파일은 네임스페이스를 넘어 정보를 노출한다는 보안 문제 때문에 제거되었습니다. 게다가 ftrace 같은 커널 내 추적 기능을 통해 같은 정보를 얻을 수 있습니다.

-   `/proc/tty`

    tty 드라이버와 회선 규율의 의사 파일과 하위 디렉터리가 들어 있는 하위 디렉터리입니다.

-   `/proc/uptime`

    이 파일에는 시스템의 가동 시간(일시 중단된 시간 포함)과 유휴 프로세스에서 보낸 시간이라는 두 숫자(초 단위 값)가 들어 있습니다.

-   `/proc/version`

    이 문자열은 현재 실행 중인 커널 버전을 식별합니다. `/proc/sys/kernel/ostype`, `/proc/sys/kernel/osrelease`, `/proc/sys/kernel/version`의 내용을 포함합니다. 예를 들면 다음과 같습니다.

    ```text
    Linux version 1.0.9 (quinlan@phaze) #1 Sat May 14 01:51:54 EDT 1994
    ```

-   `/proc/vmstat`(Linux 2.6.0부터)

    이 파일은 여러 가상 메모리 통계를 표시합니다. 이 파일의 각 줄에는 공백으로 구분된 이름-값 쌍이 하나씩 들어 있습니다. 일부 줄은 커널이 적절한 옵션으로 구성된 경우에만 있습니다. (어떤 경우에는 특정 파일에 필요한 옵션이 커널 버전에 따라 변경되었으므로 여기에 나열하지 않습니다. 자세한 내용은 커널 소스 코드를 참고하면 찾을 수 있습니다.) 다음 필드가 있을 수 있습니다.

    -   `nr_free_pages`(Linux 2.6.31부터), `nr_alloc_batch`(Linux 3.12부터), `nr_inactive_anon`(Linux 2.6.28부터), `nr_active_anon`(Linux 2.6.28부터), `nr_inactive_file`(Linux 2.6.28부터), `nr_active_file`(Linux 2.6.28부터), `nr_unevictable`(Linux 2.6.28부터), `nr_mlock`(Linux 2.6.28부터), `nr_anon_pages`(Linux 2.6.18부터), `nr_mapped`(Linux 2.6.0부터), `nr_file_pages`(Linux 2.6.18부터), `nr_dirty`(Linux 2.6.0부터), `nr_writeback`(Linux 2.6.0부터), `nr_slab_reclaimable`(Linux 2.6.19부터), `nr_slab_unreclaimable`(Linux 2.6.19부터), `nr_page_table_pages`(Linux 2.6.0부터), `nr_kernel_stack`(Linux 2.6.32부터)

        커널 스택에 할당된 메모리의 양입니다.

    -   `nr_unstable`(Linux 2.6.0부터), `nr_bounce`(Linux 2.6.12부터), `nr_vmscan_write`(Linux 2.6.19부터), `nr_vmscan_immediate_reclaim`(Linux 3.2부터), `nr_writeback_temp`(Linux 2.6.26부터), `nr_isolated_anon`(Linux 2.6.32부터), `nr_isolated_file`(Linux 2.6.32부터), `nr_shmem`(Linux 2.6.32부터)

        shmem과 [tmpfs(5)](https://man7.org/linux/man-pages/man5/tmpfs.5.html)가 사용하는 페이지입니다.

    -   `nr_dirtied`(Linux 2.6.37부터), `nr_written`(Linux 2.6.37부터), `nr_pages_scanned`(Linux 3.17부터), `numa_hit`(Linux 2.6.18부터), `numa_miss`(Linux 2.6.18부터), `numa_foreign`(Linux 2.6.18부터), `numa_interleave`(Linux 2.6.18부터), `numa_local`(Linux 2.6.18부터), `numa_other`(Linux 2.6.18부터), `workingset_refault`(Linux 3.15부터), `workingset_activate`(Linux 3.15부터), `workingset_nodereclaim`(Linux 3.15부터), `nr_anon_transparent_hugepages`(Linux 2.6.38부터), `nr_free_cma`(Linux 3.7부터)

        여유 CMA(Contiguous Memory Allocator) 페이지의 수입니다.

    -   `nr_dirty_threshold`(Linux 2.6.37부터), `nr_dirty_background_threshold`(Linux 2.6.37부터), *pgpgin*(Linux 2.6.0부터), *pgpgout*(Linux 2.6.0부터), *pswpin*(Linux 2.6.0부터), *pswpout*(Linux 2.6.0부터), `pgalloc_dma`(Linux 2.6.5부터), `pgalloc_dma32`(Linux 2.6.16부터), `pgalloc_normal`(Linux 2.6.5부터), `pgalloc_high`(Linux 2.6.5부터), `pgalloc_movable`(Linux 2.6.23부터), *pgfree*(Linux 2.6.0부터), *pgactivate*(Linux 2.6.0부터), *pgdeactivate*(Linux 2.6.0부터), *pgfault*(Linux 2.6.0부터), *pgmajfault*(Linux 2.6.0부터), `pgrefill_dma`(Linux 2.6.5부터), `pgrefill_dma32`(Linux 2.6.16부터), `pgrefill_normal`(Linux 2.6.5부터), `pgrefill_high`(Linux 2.6.5부터), `pgrefill_movable`(Linux 2.6.23부터), `pgsteal_kswapd_dma`(Linux 3.4부터), `pgsteal_kswapd_dma32`(Linux 3.4부터), `pgsteal_kswapd_normal`(Linux 3.4부터), `pgsteal_kswapd_high`(Linux 3.4부터), `pgsteal_kswapd_movable`(Linux 3.4부터), `pgsteal_direct_dma`, `pgsteal_direct_dma32`(Linux 3.4부터), `pgsteal_direct_normal`(Linux 3.4부터), `pgsteal_direct_high`(Linux 3.4부터), `pgsteal_direct_movable`(Linux 2.6.23부터), `pgscan_kswapd_dma`, `pgscan_kswapd_dma32`(Linux 2.6.16부터), `pgscan_kswapd_normal`(Linux 2.6.5부터), `pgscan_kswapd_high`, `pgscan_kswapd_movable`(Linux 2.6.23부터), `pgscan_direct_dma`, `pgscan_direct_dma32`(Linux 2.6.16부터), `pgscan_direct_normal`, `pgscan_direct_high`, `pgscan_direct_movable`(Linux 2.6.23부터), `pgscan_direct_throttle`(Linux 3.6부터), `zone_reclaim_failed`(Linux 2.6.31부터), *pginodesteal*(Linux 2.6.0부터), `slabs_scanned`(Linux 2.6.5부터), `kswapd_inodesteal`(Linux 2.6.0부터), `kswapd_low_wmark_hit_quickly`(Linux 2.6.33부터), `kswapd_high_wmark_hit_quickly`(Linux 2.6.33부터), *pageoutrun*(Linux 2.6.0부터), *allocstall*(Linux 2.6.0부터), *pgrotated*(Linux 2.6.0부터), `drop_pagecache`(Linux 3.15부터), `drop_slab`(Linux 3.15부터), `numa_pte_updates`(Linux 3.8부터), `numa_huge_pte_updates`(Linux 3.13부터), `numa_hint_faults`(Linux 3.8부터), `numa_hint_faults_local`(Linux 3.8부터), `numa_pages_migrated`(Linux 3.8부터), `pgmigrate_success`(Linux 3.8부터), `pgmigrate_fail`(Linux 3.8부터), `compact_migrate_scanned`(Linux 3.8부터), `compact_free_scanned`(Linux 3.8부터), `compact_isolated`(Linux 3.8부터), `compact_stall`(Linux 2.6.35부터)

        커널 소스 파일 `Documentation/admin-guide/mm/transhuge.rst`를 참고하세요.

    -   `compact_fail`(Linux 2.6.35부터)

        커널 소스 파일 `Documentation/admin-guide/mm/transhuge.rst`를 참고하세요.

    -   `compact_success`(Linux 2.6.35부터)

        커널 소스 파일 `Documentation/admin-guide/mm/transhuge.rst`를 참고하세요.

    -   `htlb_buddy_alloc_success`(Linux 2.6.26부터), `htlb_buddy_alloc_fail`(Linux 2.6.26부터), `unevictable_pgs_culled`(Linux 2.6.28부터), `unevictable_pgs_scanned`(Linux 2.6.28부터), `unevictable_pgs_rescued`(Linux 2.6.28부터), `unevictable_pgs_mlocked`(Linux 2.6.28부터), `unevictable_pgs_munlocked`(Linux 2.6.28부터), `unevictable_pgs_cleared`(Linux 2.6.28부터), `unevictable_pgs_stranded`(Linux 2.6.28부터), `thp_fault_alloc`(Linux 2.6.39부터)

        커널 소스 파일 `Documentation/admin-guide/mm/transhuge.rst`를 참고하세요.

    -   `thp_fault_fallback`(Linux 2.6.39부터)

        커널 소스 파일 `Documentation/admin-guide/mm/transhuge.rst`를 참고하세요.

    -   `thp_collapse_alloc`(Linux 2.6.39부터)

        커널 소스 파일 `Documentation/admin-guide/mm/transhuge.rst`를 참고하세요.

    -   `thp_collapse_alloc_failed`(Linux 2.6.39부터)

        커널 소스 파일 `Documentation/admin-guide/mm/transhuge.rst`를 참고하세요.

    -   `thp_split`(Linux 2.6.39부터)

        커널 소스 파일 `Documentation/admin-guide/mm/transhuge.rst`를 참고하세요.

    -   `thp_zero_page_alloc`(Linux 3.8부터)

        커널 소스 파일 `Documentation/admin-guide/mm/transhuge.rst`를 참고하세요.

    -   `thp_zero_page_alloc_failed`(Linux 3.8부터)

        커널 소스 파일 `Documentation/admin-guide/mm/transhuge.rst`를 참고하세요.

    -   `balloon_inflate`(Linux 3.18부터), `balloon_deflate`(Linux 3.18부터), `balloon_migrate`(Linux 3.18부터), `nr_tlb_remote_flush`(Linux 3.12부터), `nr_tlb_remote_flush_received`(Linux 3.12부터), `nr_tlb_local_flush_all`(Linux 3.12부터), `nr_tlb_local_flush_one`(Linux 3.12부터), `vmacache_find_calls`(Linux 3.16부터), `vmacache_find_hits`(Linux 3.16부터), `vmacache_full_flushes`(Linux 3.19부터)

-   `/proc/zoneinfo`(Linux 2.6.13부터)

    이 파일은 메모리 존에 대한 정보를 표시합니다. 가상 메모리 동작을 분석하는 데 유용합니다.

## 참고 사항

많은 파일에는 하위 필드가 널 바이트('\\0')로 끝나는 내부 형식의 문자열(예: 환경과 명령줄)이 들어 있습니다. 이러한 파일을 살펴볼 때 다음 형태의 명령을 사용해 표시하면 결과를 더 읽기 쉬울 수 있습니다.

```text
$ cat file | tr '\000' '\n'
```

이 매뉴얼 페이지는 불완전하고 정확하지 않을 수 있으며, 매우 자주 갱신해야 하는 종류의 문서입니다.

## 함께 보기

[cat(1)](https://man7.org/linux/man-pages/man1/cat.1.html), [dmesg(1)](https://man7.org/linux/man-pages/man1/dmesg.1.html), [find(1)](https://man7.org/linux/man-pages/man1/find.1.html), [free(1)](https://man7.org/linux/man-pages/man1/free.1.html), [htop(1)](https://man7.org/linux/man-pages/man1/htop.1.html), [init(1)](https://man7.org/linux/man-pages/man1/init.1.html), [ps(1)](https://man7.org/linux/man-pages/man1/ps.1.html), [pstree(1)](https://man7.org/linux/man-pages/man1/pstree.1.html), [tr(1)](https://man7.org/linux/man-pages/man1/tr.1.html), [uptime(1)](https://man7.org/linux/man-pages/man1/uptime.1.html), [chroot(2)](https://man7.org/linux/man-pages/man2/chroot.2.html), [mmap(2)](mmap.2.md), [readlink(2)](https://man7.org/linux/man-pages/man2/readlink.2.html), [syslog(2)](https://man7.org/linux/man-pages/man2/syslog.2.html), [slabinfo(5)](https://man7.org/linux/man-pages/man5/slabinfo.5.html), [sysfs(5)](https://man7.org/linux/man-pages/man5/sysfs.5.html), [hier(7)](hier.7.md), [namespaces(7)](namespaces.7.md), [time(7)](time.7.md), [arp(8)](https://man7.org/linux/man-pages/man8/arp.8.html), [hdparm(8)](https://man7.org/linux/man-pages/man8/hdparm.8.html), [ifconfig(8)](https://man7.org/linux/man-pages/man8/ifconfig.8.html), [lsmod(8)](https://man7.org/linux/man-pages/man8/lsmod.8.html), [lspci(8)](https://man7.org/linux/man-pages/man8/lspci.8.html), [mount(8)](https://man7.org/linux/man-pages/man8/mount.8.html), [netstat(8)](https://man7.org/linux/man-pages/man8/netstat.8.html), [procinfo(8)](https://man7.org/linux/man-pages/man8/procinfo.8.html), [route(8)](https://man7.org/linux/man-pages/man8/route.8.html), [sysctl(8)](https://man7.org/linux/man-pages/man8/sysctl.8.html)

Linux 커널 소스 파일: `Documentation/filesystems/proc.txt`, `Documentation/sysctl/fs.txt`, `Documentation/sysctl/kernel.txt`, `Documentation/sysctl/net.txt`, `Documentation/sysctl/vm.txt`.

## 저작권과 라이선스

이 문서는 Linux *man-pages* 프로젝트 릴리스 5.13에 있는 페이지의 한국어 번역입니다. 다음 블록의 처음 두 줄은 페이지 날짜와 원문 주소이며, 나머지는 원문 페이지 머리에 있는 저작권 고지와 라이선스를 적힌 그대로 옮긴 것입니다.

번역본은 같은 조건으로 배포합니다. 2026-12-24에 번역자(Anthropic이 만든 AI 모델 Claude)가 이 페이지를 변경했습니다. troff를 Markdown으로 변환하고 한국어로 번역했습니다.

```text
proc(5) 2021-08-27
https://man7.org/linux/man-pages/man5/proc.5.html

Copyright (C) 1994, 1995 by Daniel Quinlan (quinlan@yggdrasil.com)
and Copyright (C) 2002-2008,2017 Michael Kerrisk <mtk.manpages@gmail.com>
with networking additions from Alan Cox (A.Cox@swansea.ac.uk)
and scsi additions from Michael Neuffer (neuffer@mail.uni-mainz.de)
and sysctl additions from Andries Brouwer (aeb@cwi.nl)
and System V IPC (as well as various other) additions from
Michael Kerrisk <mtk.manpages@gmail.com>

%%%LICENSE_START(GPLv2+_DOC_FULL)
This is free documentation; you can redistribute it and/or
modify it under the terms of the GNU General Public License as
published by the Free Software Foundation; either version 2 of
the License, or (at your option) any later version.

The GNU General Public License's references to "object code"
and "executables" are to be interpreted as the output of any
document formatting or typesetting system, including
intermediate and printed output.

This manual is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
GNU General Public License for more details.

You should have received a copy of the GNU General Public
License along with this manual; if not, see
<http://www.gnu.org/licenses/>.
%%%LICENSE_END

Modified 1995-05-17 by faith@cs.unc.edu
Minor changes by aeb and Marty Leisner (leisner@sdsp.mc.xerox.com).
Modified 1996-04-13, 1996-07-22 by aeb@cwi.nl
Modified 2001-12-16 by rwhron@earthlink.net
Modified 2002-07-13 by jbelton@shaw.ca
Modified 2002-07-22, 2003-05-27, 2004-04-06, 2004-05-25
   by Michael Kerrisk <mtk.manpages@gmail.com>
2004-11-17, mtk -- updated notes on /proc/loadavg
2004-12-01, mtk, rtsig-max and rtsig-nr went away in 2.6.8
2004-12-14, mtk, updated 'statm', and fixed error in order of list
2005-05-12, mtk, updated 'stat'
2005-07-13, mtk, added /proc/sys/fs/mqueue/*
2005-09-16, mtk, Added /proc/sys/fs/suid_dumpable
2005-09-19, mtk, added /proc/zoneinfo
2005-03-01, mtk, moved /proc/sys/fs/mqueue/* material to mq_overview.7.
2008-06-05, mtk, Added /proc/[pid]/oom_score, /proc/[pid]/oom_adj,
    /proc/[pid]/limits, /proc/[pid]/mountinfo, /proc/[pid]/mountstats,
    and /proc/[pid]/fdinfo/*.
2008-06-19, mtk, Documented /proc/[pid]/status.
2008-07-15, mtk, added /proc/config.gz

FIXME cross check against Documentation/filesystems/proc.txt
to see what information could be imported from that file
into this file.
```
