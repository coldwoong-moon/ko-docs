<!-- 원문: https://man7.org/linux/man-pages/man2/clone.2.html | Linux (man-pages) 5.13 | 라이선스: 문서별 상이 | 번역 상태: 완료 -->

# clone(2)

## 이름

clone, \__clone2, clone3 - 자식 프로세스를 생성합니다

## 개요

```c
/* Prototype for the glibc wrapper function */

#define _GNU_SOURCE
#include <sched.h>

int clone(int (*fn)(void *), void *stack
", int " flags ", void *" "arg" ", ..."
          /* pid_t *parent_tid, void *tls
", pid_t *" child_tid " */ );"

/* For the prototype of the raw clone() system call, see NOTES */

#include <linux/sched.h>    /* Definition of struct clone_args */
#include <sched.h>          /* Definition of CLONE_* constants */
#include <sys/syscall.h>    /* Definition of SYS_* constants */
#include <unistd.h>

long syscall(SYS_clone3, struct clone_args *cl_args, size_t size);
```

*참고*: glibc는 `clone3()`의 래퍼를 제공하지 않으므로 [syscall(2)](https://man7.org/linux/man-pages/man2/syscall.2.html)을 사용해야 합니다.

## 설명

이 시스템 콜들은 [fork(2)](fork.2.md)와 비슷한 방식으로 새("자식") 프로세스를 생성합니다.

[fork(2)](fork.2.md)와 달리 이 시스템 콜들은 호출한 프로세스와 자식 프로세스가 실행 컨텍스트의 어느 부분을 공유할지를 더 정밀하게 제어할 수 있게 합니다. 예를 들어 이 시스템 콜들을 사용하면 호출자는 두 프로세스가 가상 주소 공간, 파일 디스크립터 테이블, 시그널 핸들러 테이블을 공유할지를 제어할 수 있습니다. 이 시스템 콜들은 새 자식 프로세스를 별도의 [namespaces(7)](namespaces.7.md)에 배치할 수도 있게 합니다.

이 매뉴얼 페이지에서 "호출한 프로세스"는 보통 "부모 프로세스"에 해당한다는 점에 유의하세요. 하지만 아래의 `CLONE_PARENT`와 `CLONE_THREAD` 설명을 참고하세요.

이 페이지에서는 다음 인터페이스를 설명합니다.

-   glibc `clone()` 래퍼 함수와 그 바탕이 되는 기반 시스템 콜. 본문은 래퍼 함수를 설명하며, 원시 시스템 콜의 차이점은 이 페이지의 끝부분에서 설명합니다.

-   더 새로운 `clone3()` 시스템 콜.

이 페이지의 나머지 부분에서는 이 모든 인터페이스에 적용되는 세부 사항을 언급할 때 "clone 호출"이라는 용어를 사용합니다.

### clone() 래퍼 함수

`clone()` 래퍼 함수로 자식 프로세스를 생성하면, 자식은 인수 `fn`이 가리키는 함수를 호출하는 것으로 실행을 시작합니다. (이는 자식의 실행이 [fork(2)](fork.2.md) 호출 지점부터 계속되는 [fork(2)](fork.2.md)와 다릅니다.) `arg` 인수는 함수 `fn`의 인수로 전달됩니다.

`fn`(`arg`) 함수가 반환되면 자식 프로세스가 종료됩니다. `fn`이 반환한 정수는 자식 프로세스의 종료 상태입니다. 자식 프로세스는 [exit(2)](https://man7.org/linux/man-pages/man2/exit.2.html)를 호출해 명시적으로 종료하거나 치명적인 시그널을 받은 뒤 종료될 수도 있습니다.

`stack` 인수는 자식 프로세스가 사용하는 스택의 위치를 지정합니다. 자식 프로세스와 호출한 프로세스가 메모리를 공유할 수 있으므로, 자식 프로세스가 호출한 프로세스와 같은 스택에서 실행될 수는 없습니다. 따라서 호출한 프로세스는 자식 스택을 위한 메모리 공간을 설정하고 이 공간에 대한 포인터를 `clone()`에 전달해야 합니다. Linux가 실행되는 모든 프로세서(HP PA 프로세서 제외)에서 스택은 아래쪽으로 자라므로, `stack`은 보통 자식 스택을 위해 설정한 메모리 공간의 최상위 주소를 가리킵니다. `clone()`은 호출자가 스택 영역의 크기를 커널에 알릴 수 있는 수단을 제공하지 않는다는 점에 유의하세요.

`clone()`의 나머지 인수는 아래에서 설명합니다.

### clone3()

`clone3()` 시스템 콜은 이전 `clone()` 인터페이스 기능의 상위 집합을 제공합니다. 또한 추가 플래그 비트를 위한 공간, 다양한 인수의 사용에 대한 더 명확한 구분, 자식 스택 영역의 크기를 지정하는 기능 등 여러 API 개선 사항을 제공합니다.

[fork(2)](fork.2.md)와 마찬가지로 `clone3()`는 부모와 자식 양쪽에서 반환됩니다. 자식 프로세스에서는 0을 반환하고 부모에서는 자식의 PID를 반환합니다.

`clone3()`의 `cl_args` 인수는 다음 형식의 구조체입니다.

```c
struct clone_args {
    u64 flags;        /* Flags bit mask */
    u64 pidfd;        /* Where to store PID file descriptor
                         (int *) */
    u64 child_tid;    /* Where to store child TID,
                         in child's memory (pid_t *) */
    u64 parent_tid;   /* Where to store child TID,
                         in parent's memory (pid_t *) */
    u64 exit_signal;  /* Signal to deliver to parent on
                         child termination */
    u64 stack;        /* Pointer to lowest byte of stack */
    u64 stack_size;   /* Size of stack */
    u64 tls;          /* Location of new TLS */
    u64 set_tid;      /* Pointer to a pid_t array
                         (since Linux 5.5) */
    u64 set_tid_size; /* Number of elements in set_tid
                         (since Linux 5.5) */
    u64 cgroup;       /* File descriptor for target cgroup
                         of child (since Linux 5.7) */
};
```

`clone3()`에 제공하는 `size` 인수는 이 구조체의 크기로 초기화해야 합니다. (`size` 인수가 있으므로 앞으로 `clone_args` 구조체를 확장할 수 있습니다.)

자식 프로세스의 스택은 스택 영역의 가장 낮은 바이트를 가리키는 `cl_args.stack`과, 스택의 크기를 바이트 단위로 지정하는 `cl_args.stack_size`를 통해 지정합니다. `CLONE_VM` 플래그(아래 참고)를 지정한 경우에는 스택을 명시적으로 할당하고 지정해야 합니다. 그렇지 않으면 이 두 필드를 NULL과 0으로 지정할 수 있으며, 그러면 자식은 (자식 자신의 가상 주소 공간에서) 부모와 같은 스택 영역을 사용합니다.

`cl_args` 인수의 나머지 필드는 아래에서 설명합니다.

### clone()과 clone3() 인수의 대응 관계

인수를 개별적으로 전달하는 이전의 `clone()` 인터페이스와 달리, 더 새로운 `clone3()` 인터페이스에서는 인수가 위에 나온 `clone_args` 구조체로 묶입니다. 이 구조체는 `clone()` 인수를 통해 전달되는 정보의 상위 집합을 허용합니다.

다음 표는 `clone()`의 인수와 `clone3()`에 제공하는 `clone_args` 인수의 필드 사이의 대응 관계를 보여 줍니다.

| clone() | clone3() `cl_args` 필드 | 참고 |
| --- | --- | --- |
| flags & ~0xff | flags | 대부분의 플래그에 해당. 자세한 내용은 아래 참고 |
| parent_tid | pidfd | CLONE_PIDFD 참고 |
| child_tid | child_tid | CLONE_CHILD_SETTID 참고 |
| parent_tid | parent_tid | CLONE_PARENT_SETTID 참고 |
| flags & 0xff | exit_signal |  |
| stack | stack |  |
| --- | stack_size |  |
| tls | tls | CLONE_SETTLS 참고 |
| --- | set_tid | 자세한 내용은 아래 참고 |
| --- | set_tid_size |  |
| --- | cgroup | CLONE_INTO_CGROUP 참고 |

### 자식 종료 시그널

자식 프로세스가 종료될 때 부모에게 시그널이 전송될 수 있습니다. 종료 시그널은 `flags`의 하위 바이트(`clone()`) 또는 `cl_args.exit_signal`(`clone3()`)에 지정합니다. 이 시그널을 `SIGCHLD`가 아닌 것으로 지정하면, 부모 프로세스는 [wait(2)](wait.2.md)로 자식을 기다릴 때 `__WALL`이나 `__WCLONE` 옵션을 지정해야 합니다. 시그널을 지정하지 않으면(즉, 0이면) 자식이 종료될 때 부모 프로세스에 시그널이 전송되지 않습니다.

### set_tid 배열

기본적으로 커널은 새 프로세스가 존재하는 각 PID 네임스페이스에서 새 프로세스의 다음 순차 PID를 선택합니다. `clone3()`로 프로세스를 생성할 때 `set_tid` 배열(Linux 5.5부터 사용 가능)을 사용하면, 프로세스가 존재하는 PID 네임스페이스의 일부 또는 전부에서 프로세스의 특정 PID를 선택할 수 있습니다. 새로 생성한 프로세스의 PID를 현재 PID 네임스페이스나 (`flags`에 `CLONE_NEWPID`가 들어 있는 경우) 새로 생성한 PID 네임스페이스에서만 설정하려면, `set_tid` 배열의 첫 번째 요소가 원하는 PID여야 하고 `set_tid_size`는 1이어야 합니다.

새로 생성한 프로세스의 PID가 여러 PID 네임스페이스에서 특정 값을 가져야 한다면 `set_tid` 배열에 여러 항목을 넣을 수 있습니다. 첫 번째 항목은 가장 깊이 중첩된 PID 네임스페이스의 PID를 정의하고, 그 뒤의 각 항목에는 해당하는 상위 PID 네임스페이스의 PID가 들어 있습니다. PID를 설정할 PID 네임스페이스의 수는 `set_tid_size`로 정의하며, 이 값은 현재 중첩된 PID 네임스페이스의 수보다 클 수 없습니다.

PID 네임스페이스 계층 구조에서 다음 PID를 가진 프로세스를 생성하려면

| PID NS 수준 | 요청한 PID | 참고 |
| --- | --- | --- |
| 0 | 31496 | 가장 바깥쪽 PID 네임스페이스 |
| 1 | 42 |  |
| 2 | 7 | 가장 안쪽 PID 네임스페이스 |

배열을 다음과 같이 설정합니다.

```c
set_tid[0] = 7;
set_tid[1] = 42;
set_tid[2] = 31496;
set_tid_size = 3;
```

가장 안쪽의 두 PID 네임스페이스에 있는 PID만 지정하면 되는 경우에는 배열을 다음과 같이 설정합니다.

```c
set_tid[0] = 7;
set_tid[1] = 42;
set_tid_size = 2;
```

가장 안쪽의 두 PID 네임스페이스 밖에 있는 PID 네임스페이스의 PID는 다른 PID를 선택하는 것과 같은 방식으로 선택됩니다.

`set_tid` 기능을 사용하려면 대상 PID 네임스페이스를 소유한 모든 사용자 네임스페이스에서 `CAP_SYS_ADMIN` 또는 (Linux 5.9부터) `CAP_CHECKPOINT_RESTORE`가 필요합니다.

호출자는 `init` 프로세스(즉, PID가 1인 프로세스)가 이미 존재하는 PID 네임스페이스에서만 1보다 큰 PID를 선택할 수 있습니다. 그렇지 않으면 이 PID 네임스페이스의 PID 항목은 1이어야 합니다.

### flags 마스크

`clone()`과 `clone3()`는 모두 동작을 수정하고 호출자가 호출한 프로세스와 자식 프로세스 사이에 무엇을 공유할지 지정할 수 있게 하는 플래그 비트 마스크를 받습니다. 이 비트 마스크, 즉 `clone()`의 `flags` 인수 또는 `clone3()`에 전달되는 `cl_args.flags` 필드를 이 페이지의 나머지 부분에서는 `flags` 마스크라고 합니다.

`flags` 마스크는 아래에 나열된 상수 0개 이상의 비트 OR로 지정합니다. 아래에 언급된 경우를 제외하고, 이 플래그들은 `clone()`과 `clone3()` 모두에서 사용할 수 있습니다(그리고 효과가 같습니다).

-   `CLONE_CHILD_CLEARTID`(Linux 2.5.49부터)

    자식이 종료될 때 자식 메모리에서 `child_tid`(`clone()`) 또는 `cl_args.child_tid`(`clone3()`)가 가리키는 위치에 있는 자식 스레드 ID를 지우고(0으로 만들고), 그 주소의 futex에서 깨우기를 수행합니다. 관련된 주소는 [set_tid_address(2)](https://man7.org/linux/man-pages/man2/set_tid_address.2.html) 시스템 콜로 변경할 수 있습니다. 이는 스레딩 라이브러리가 사용합니다.

-   `CLONE_CHILD_SETTID`(Linux 2.5.49부터)

    자식의 메모리에서 `child_tid`(`clone()`) 또는 `cl_args.child_tid`(`clone3()`)가 가리키는 위치에 자식 스레드 ID를 저장합니다. 저장 작업은 clone 호출이 자식 프로세스에서 사용자 공간으로 제어를 돌려주기 전에 완료됩니다. (부모 프로세스에서 clone 호출이 반환되기 전에는 저장 작업이 완료되지 않았을 수 있다는 점에 유의하세요. 이는 `CLONE_VM` 플래그도 사용하는 경우에 의미가 있습니다.)

-   `CLONE_CLEAR_SIGHAND`(Linux 5.5부터)

    기본적으로 자식 스레드의 시그널 처리 방식은 부모와 같습니다. 이 플래그를 지정하면 부모에서 처리되는 모든 시그널이 자식에서 기본 처리 방식(`SIG_DFL`)으로 재설정됩니다.

    이 플래그를 `CLONE_SIGHAND`와 함께 지정하는 것은 의미가 없으며 허용되지 않습니다.

-   `CLONE_DETACHED`(역사적)

    한동안(Linux 2.5 개발 시리즈 동안) 자식이 종료될 때 부모가 시그널을 받지 않게 하는 `CLONE_DETACHED` 플래그가 있었습니다. 결국 이 플래그의 효과는 `CLONE_THREAD` 플래그에 흡수되었고, Linux 2.6.0이 릴리스될 때는 이 플래그에 효과가 없었습니다. Linux 2.6.2부터는 이 플래그를 `CLONE_THREAD`와 함께 지정할 필요가 없어졌습니다.

    이 플래그는 여전히 정의되어 있지만 `clone()`을 호출할 때 보통 무시됩니다. 하지만 일부 예외에 대해서는 `CLONE_PIDFD`의 설명을 참고하세요.

-   `CLONE_FILES`(Linux 2.0부터)

    `CLONE_FILES`가 설정되면 호출한 프로세스와 자식 프로세스가 같은 파일 디스크립터 테이블을 공유합니다. 호출한 프로세스나 자식 프로세스가 만든 모든 파일 디스크립터는 다른 프로세스에서도 유효합니다. 마찬가지로 두 프로세스 중 하나가 파일 디스크립터를 닫거나 ([fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html) `F_SETFD` 작업을 사용해) 연관된 플래그를 변경하면 다른 프로세스도 영향을 받습니다. 파일 디스크립터 테이블을 공유하는 프로세스가 [execve(2)](execve.2.md)를 호출하면 그 파일 디스크립터 테이블은 복제됩니다(공유가 해제됩니다).

    `CLONE_FILES`가 설정되지 않으면 자식 프로세스는 clone 호출 시점에 호출한 프로세스에서 열려 있던 모든 파일 디스크립터의 사본을 상속합니다. 이후 호출한 프로세스나 자식 프로세스가 파일 디스크립터를 열거나 닫거나 파일 디스크립터 플래그를 변경하는 작업은 다른 프로세스에 영향을 주지 않습니다. 하지만 자식의 복제된 파일 디스크립터는 호출한 프로세스의 해당 파일 디스크립터와 같은 열린 파일 기술을 가리키므로, 파일 오프셋과 파일 상태 플래그를 공유한다는 점에 유의하세요([open(2)](open.2.md) 참고).

-   `CLONE_FS`(Linux 2.0부터)

    `CLONE_FS`가 설정되면 호출자와 자식 프로세스가 같은 파일 시스템 정보를 공유합니다. 여기에는 파일 시스템의 루트, 현재 작업 디렉터리, umask가 포함됩니다. 호출한 프로세스나 자식 프로세스가 수행하는 모든 [chroot(2)](https://man7.org/linux/man-pages/man2/chroot.2.html), [chdir(2)](https://man7.org/linux/man-pages/man2/chdir.2.html), [umask(2)](https://man7.org/linux/man-pages/man2/umask.2.html) 호출은 다른 프로세스에도 영향을 줍니다.

    `CLONE_FS`가 설정되지 않으면 자식 프로세스는 clone 호출 시점의 호출한 프로세스의 파일 시스템 정보 사본으로 작업합니다. 이후 두 프로세스 중 하나가 수행하는 [chroot(2)](https://man7.org/linux/man-pages/man2/chroot.2.html), [chdir(2)](https://man7.org/linux/man-pages/man2/chdir.2.html), [umask(2)](https://man7.org/linux/man-pages/man2/umask.2.html) 호출은 다른 프로세스에 영향을 주지 않습니다.

-   `CLONE_INTO_CGROUP`(Linux 5.7부터)

    기본적으로 자식 프로세스는 부모와 같은 버전 2 cgroup에 배치됩니다. `CLONE_INTO_CGROUP` 플래그를 사용하면 자식 프로세스를 다른 버전 2 cgroup에 생성할 수 있습니다. (`CLONE_INTO_CGROUP`은 버전 2 cgroup에만 효과가 있다는 점에 유의하세요.)

    자식 프로세스를 다른 cgroup에 배치하려면, 호출자는 `cl_args.flags`에 `CLONE_INTO_CGROUP`을 지정하고 버전 2 cgroup을 가리키는 파일 디스크립터를 `cl_args.cgroup` 필드에 전달합니다. (이 파일 디스크립터는 `O_RDONLY`나 `O_PATH` 플래그를 사용해 cgroup v2 디렉터리를 열어 얻을 수 있습니다.) 프로세스를 버전 2 cgroup에 배치하는 것에 대한 모든 일반적인 제한([cgroups(7)](cgroups.7.md)에 설명됨)이 적용된다는 점에 유의하세요.

    `CLONE_INTO_CGROUP`의 가능한 사용 사례는 다음과 같습니다.

    -   부모의 cgroup과 다른 cgroup에 프로세스를 생성하면 서비스 관리자가 새 서비스를 전용 cgroup에 직접 생성할 수 있습니다. 이렇게 하면 자식 프로세스를 먼저 부모와 같은 cgroup에 생성한 다음 대상 cgroup으로 옮길 때 발생하는 집계 지터가 없어집니다. 또한 자식 프로세스를 대상 cgroup에 직접 생성하는 것은 생성한 뒤에 대상 cgroup으로 옮기는 것보다 비용이 훨씬 적게 듭니다.

    -   `CLONE_INTO_CGROUP` 플래그를 사용하면 동결된 cgroup에 생성하는 방법으로 동결된 자식 프로세스를 만들 수도 있습니다. (freezer 컨트롤러에 대한 설명은 [cgroups(7)](cgroups.7.md)를 참고하세요.)

    -   스레드를 사용하는 애플리케이션(또는 개별 스레드를 제한하기 위해 cgroup을 활용하는 스레드 구현)의 경우, 각 스레드를 대상 cgroup에 직접 생성하기 전에 고정된 cgroup 배치를 수립할 수 있습니다.

-   `CLONE_IO`(Linux 2.6.25부터)

    `CLONE_IO`가 설정되면 새 프로세스는 호출한 프로세스와 I/O 컨텍스트를 공유합니다. 이 플래그가 설정되지 않으면 ([fork(2)](fork.2.md)와 마찬가지로) 새 프로세스는 자체 I/O 컨텍스트를 가집니다.

    I/O 컨텍스트는 디스크 스케줄러의 I/O 범위입니다(즉, I/O 스케줄러가 프로세스 I/O의 스케줄링을 모델링하는 데 사용하는 것). 프로세스들이 같은 I/O 컨텍스트를 공유하면 I/O 스케줄러는 이들을 하나로 취급합니다. 그 결과 디스크 시간을 공유하게 됩니다. 일부 I/O 스케줄러에서는 두 프로세스가 I/O 컨텍스트를 공유하면 디스크 접근을 서로 끼워 넣을 수 있습니다. 여러 스레드가 같은 프로세스를 대신해 I/O를 하는 경우(예: [aio_read(3)](https://man7.org/linux/man-pages/man3/aio_read.3.html)), 더 나은 I/O 성능을 얻으려면 `CLONE_IO`를 사용해야 합니다.

    커널이 `CONFIG_BLOCK` 옵션으로 구성되지 않았으면 이 플래그는 아무 동작도 하지 않습니다.

-   `CLONE_NEWCGROUP`(Linux 4.6부터)

    새 cgroup 네임스페이스에 프로세스를 생성합니다. 이 플래그가 설정되지 않으면 ([fork(2)](fork.2.md)와 마찬가지로) 프로세스는 호출한 프로세스와 같은 cgroup 네임스페이스에 생성됩니다.

    cgroup 네임스페이스에 대한 자세한 정보는 [cgroup_namespaces(7)](https://man7.org/linux/man-pages/man7/cgroup_namespaces.7.html)를 참고하세요.

    특권 프로세스(`CAP_SYS_ADMIN`)만 `CLONE_NEWCGROUP`을 사용할 수 있습니다.

-   `CLONE_NEWIPC`(Linux 2.6.19부터)

    `CLONE_NEWIPC`가 설정되면 새 IPC 네임스페이스에 프로세스를 생성합니다. 이 플래그가 설정되지 않으면 ([fork(2)](fork.2.md)와 마찬가지로) 프로세스는 호출한 프로세스와 같은 IPC 네임스페이스에 생성됩니다.

    IPC 네임스페이스에 대한 자세한 정보는 [ipc_namespaces(7)](https://man7.org/linux/man-pages/man7/ipc_namespaces.7.html)를 참고하세요.

    특권 프로세스(`CAP_SYS_ADMIN`)만 `CLONE_NEWIPC`를 사용할 수 있습니다. 이 플래그는 `CLONE_SYSVSEM`과 함께 지정할 수 없습니다.

-   `CLONE_NEWNET`(Linux 2.6.24부터)

    (이 플래그의 구현은 대략 커널 버전 2.6.29에 이르러서야 완성되었습니다.)

    `CLONE_NEWNET`이 설정되면 새 네트워크 네임스페이스에 프로세스를 생성합니다. 이 플래그가 설정되지 않으면 ([fork(2)](fork.2.md)와 마찬가지로) 프로세스는 호출한 프로세스와 같은 네트워크 네임스페이스에 생성됩니다.

    네트워크 네임스페이스에 대한 자세한 정보는 [network_namespaces(7)](https://man7.org/linux/man-pages/man7/network_namespaces.7.html)를 참고하세요.

    특권 프로세스(`CAP_SYS_ADMIN`)만 `CLONE_NEWNET`을 사용할 수 있습니다.

-   `CLONE_NEWNS`(Linux 2.4.19부터)

    `CLONE_NEWNS`가 설정되면 복제된 자식은 부모 네임스페이스의 사본으로 초기화된 새 마운트 네임스페이스에서 시작됩니다. `CLONE_NEWNS`가 설정되지 않으면 자식은 부모와 같은 마운트 네임스페이스에 있습니다.

    마운트 네임스페이스에 대한 자세한 정보는 [namespaces(7)](namespaces.7.md)와 [mount_namespaces(7)](https://man7.org/linux/man-pages/man7/mount_namespaces.7.html)를 참고하세요.

    특권 프로세스(`CAP_SYS_ADMIN`)만 `CLONE_NEWNS`를 사용할 수 있습니다. 같은 clone 호출에서 `CLONE_NEWNS`와 `CLONE_FS`를 모두 지정하는 것은 허용되지 않습니다.

-   `CLONE_NEWPID`(Linux 2.6.24부터)

    `CLONE_NEWPID`가 설정되면 새 PID 네임스페이스에 프로세스를 생성합니다. 이 플래그가 설정되지 않으면 ([fork(2)](fork.2.md)와 마찬가지로) 프로세스는 호출한 프로세스와 같은 PID 네임스페이스에 생성됩니다.

    PID 네임스페이스에 대한 자세한 정보는 [namespaces(7)](namespaces.7.md)와 [pid_namespaces(7)](https://man7.org/linux/man-pages/man7/pid_namespaces.7.html)를 참고하세요.

    특권 프로세스(`CAP_SYS_ADMIN`)만 `CLONE_NEWPID`를 사용할 수 있습니다. 이 플래그는 `CLONE_THREAD`나 `CLONE_PARENT`와 함께 지정할 수 없습니다.

-   `CLONE_NEWUSER`

    (이 플래그는 Linux 2.6.23에서 처음으로 `clone()`에 의미를 갖게 되었고, 현재의 `clone()` 의미는 Linux 3.5에서 병합되었으며, 사용자 네임스페이스를 완전히 사용할 수 있게 하는 마지막 부분은 Linux 3.8에서 병합되었습니다.)

    `CLONE_NEWUSER`가 설정되면 새 사용자 네임스페이스에 프로세스를 생성합니다. 이 플래그가 설정되지 않으면 ([fork(2)](fork.2.md)와 마찬가지로) 프로세스는 호출한 프로세스와 같은 사용자 네임스페이스에 생성됩니다.

    사용자 네임스페이스에 대한 자세한 정보는 [namespaces(7)](namespaces.7.md)와 [user_namespaces(7)](https://man7.org/linux/man-pages/man7/user_namespaces.7.html)를 참고하세요.

    Linux 3.8 이전에는 `CLONE_NEWUSER`를 사용하려면 호출자에게 세 가지 기능 권한 `CAP_SYS_ADMIN`, `CAP_SETUID`, `CAP_SETGID`가 필요했습니다. Linux 3.8부터는 사용자 네임스페이스를 만드는 데 특권이 필요하지 않습니다.

    이 플래그는 `CLONE_THREAD`나 `CLONE_PARENT`와 함께 지정할 수 없습니다. 보안상의 이유로 `CLONE_NEWUSER`는 `CLONE_FS`와 함께 지정할 수 없습니다.

-   `CLONE_NEWUTS`(Linux 2.6.19부터)

    `CLONE_NEWUTS`가 설정되면 새 UTS 네임스페이스에 프로세스를 생성합니다. 이 네임스페이스의 식별자는 호출한 프로세스의 UTS 네임스페이스에 있는 식별자를 복제해 초기화됩니다. 이 플래그가 설정되지 않으면 ([fork(2)](fork.2.md)와 마찬가지로) 프로세스는 호출한 프로세스와 같은 UTS 네임스페이스에 생성됩니다.

    UTS 네임스페이스에 대한 자세한 정보는 [uts_namespaces(7)](https://man7.org/linux/man-pages/man7/uts_namespaces.7.html)를 참고하세요.

    특권 프로세스(`CAP_SYS_ADMIN`)만 `CLONE_NEWUTS`를 사용할 수 있습니다.

-   `CLONE_PARENT`(Linux 2.3.12부터)

    `CLONE_PARENT`가 설정되면 ([getppid(2)](https://man7.org/linux/man-pages/man2/getppid.2.html)가 반환하는) 새 자식의 부모는 호출한 프로세스의 부모와 같습니다.

    `CLONE_PARENT`가 설정되지 않으면 ([fork(2)](fork.2.md)와 마찬가지로) 자식의 부모는 호출한 프로세스입니다.

    자식이 종료될 때 시그널을 받는 것은 [getppid(2)](https://man7.org/linux/man-pages/man2/getppid.2.html)가 반환하는 부모 프로세스라는 점에 유의하세요. 따라서 `CLONE_PARENT`가 설정되면 호출한 프로세스 자신이 아니라 호출한 프로세스의 부모가 시그널을 받습니다.

    `CLONE_PARENT` 플래그는 전역 init 프로세스(초기 PID 네임스페이스의 PID 1)와 다른 PID 네임스페이스의 init 프로세스가 하는 clone 호출에서 사용할 수 없습니다. 이 제한은 루트가 여러 개인 프로세스 트리가 생성되는 것과, 초기 PID 네임스페이스에 거둘 수 없는 좀비가 생성되는 것을 막습니다.

-   `CLONE_PARENT_SETTID`(Linux 2.5.49부터)

    부모의 메모리에서 `parent_tid`(`clone()`) 또는 `cl_args.parent_tid`(`clone3()`)가 가리키는 위치에 자식 스레드 ID를 저장합니다. (Linux 2.5.32-2.5.48에는 이를 수행하는 `CLONE_SETTID` 플래그가 있었습니다.) 저장 작업은 clone 호출이 사용자 공간으로 제어를 돌려주기 전에 완료됩니다.

-   `CLONE_PID`(Linux 2.0부터 2.5.15까지)

    `CLONE_PID`가 설정되면 자식 프로세스는 호출한 프로세스와 같은 프로세스 ID로 생성됩니다. 이는 시스템을 해킹하기에는 좋지만 그 밖에는 별 쓸모가 없습니다. Linux 2.3.21부터 이 플래그는 시스템 부트 프로세스(PID 0)만 지정할 수 있었습니다. 이 플래그는 Linux 2.5.16에서 커널 소스에서 완전히 사라졌습니다. 이후 커널은 `flags` 마스크에 이 비트가 지정되면 조용히 무시했습니다. 훨씬 나중에 같은 비트가 `CLONE_PIDFD` 플래그로 재활용되었습니다.

-   `CLONE_PIDFD`(Linux 5.2부터)

    이 플래그를 지정하면 자식 프로세스를 가리키는 PID 파일 디스크립터가 할당되어 부모 메모리의 지정된 위치에 저장됩니다. 이 새 파일 디스크립터에는 close-on-exec 플래그가 설정됩니다. PID 파일 디스크립터는 [pidfd_open(2)](https://man7.org/linux/man-pages/man2/pidfd_open.2.html)에 설명된 용도로 사용할 수 있습니다.

    -   `clone3()`를 사용할 때 PID 파일 디스크립터는 `cl_args.pidfd`가 가리키는 위치에 저장됩니다.

    -   `clone()`을 사용할 때 PID 파일 디스크립터는 `parent_tid`가 가리키는 위치에 저장됩니다. `parent_tid` 인수가 PID 파일 디스크립터를 반환하는 데 사용되므로, `clone()`을 호출할 때는 `CLONE_PIDFD`를 `CLONE_PARENT_SETTID`와 함께 사용할 수 없습니다.

    현재 이 플래그는 `CLONE_THREAD.`와 함께 사용할 수 없습니다. 이는 PID 파일 디스크립터로 식별되는 프로세스가 항상 스레드 그룹 리더라는 의미입니다.

    `clone()`을 호출할 때 더 이상 사용되지 않는 `CLONE_DETACHED` 플래그를 `CLONE_PIDFD`와 함께 지정하면 오류가 반환됩니다. `clone3()`를 호출할 때 `CLONE_DETACHED`를 지정해도 오류가 발생합니다. 이 오류 동작은 앞으로 `CLONE_DETACHED`에 해당하는 비트를 추가 PID 파일 디스크립터 기능에 재사용할 수 있도록 보장합니다.

-   `CLONE_PTRACE`(Linux 2.2부터)

    `CLONE_PTRACE`가 지정되고 호출한 프로세스가 추적되고 있으면 자식도 추적합니다([ptrace(2)](https://man7.org/linux/man-pages/man2/ptrace.2.html) 참고).

-   `CLONE_SETTLS`(Linux 2.5.32부터)

    TLS(스레드 로컬 저장소) 디스크립터가 `tls`로 설정됩니다.

    `tls`의 해석과 그 결과로 생기는 효과는 아키텍처에 따라 다릅니다. x86에서 `tls`는 `struct user_desc *`로 해석됩니다([set_thread_area(2)](https://man7.org/linux/man-pages/man2/set_thread_area.2.html) 참고). x86-64에서는 %fs 베이스 레지스터에 설정할 새 값입니다([arch_prctl(2)](https://man7.org/linux/man-pages/man2/arch_prctl.2.html)의 `ARCH_SET_FS` 인수 참고). 전용 TLS 레지스터가 있는 아키텍처에서는 그 레지스터의 새 값입니다.

    이 플래그를 사용하려면 자세한 지식이 필요하며, 일반적으로 스레딩을 구현하는 라이브러리 외에는 사용하지 않아야 합니다.

-   `CLONE_SIGHAND`(Linux 2.0부터)

    `CLONE_SIGHAND`가 설정되면 호출한 프로세스와 자식 프로세스가 같은 시그널 핸들러 테이블을 공유합니다. 호출한 프로세스나 자식 프로세스가 [sigaction(2)](https://man7.org/linux/man-pages/man2/sigaction.2.html)을 호출해 시그널과 연관된 동작을 변경하면 다른 프로세스에서도 동작이 변경됩니다. 하지만 호출한 프로세스와 자식 프로세스는 여전히 별개의 시그널 마스크와 보류 중인 시그널 집합을 가집니다. 따라서 둘 중 하나가 [sigprocmask(2)](https://man7.org/linux/man-pages/man2/sigprocmask.2.html)를 사용해 시그널을 블록하거나 블록 해제해도 다른 프로세스에는 영향을 주지 않습니다.

    `CLONE_SIGHAND`가 설정되지 않으면 자식 프로세스는 clone 호출 시점의 호출한 프로세스의 시그널 핸들러 사본을 상속합니다. 이후 두 프로세스 중 하나가 수행하는 [sigaction(2)](https://man7.org/linux/man-pages/man2/sigaction.2.html) 호출은 다른 프로세스에 영향을 주지 않습니다.

    Linux 2.6.0부터 `CLONE_SIGHAND`를 지정하면 `flags` 마스크에 `CLONE_VM`도 포함해야 합니다.

-   `CLONE_STOPPED`(Linux 2.6.0부터)

    `CLONE_STOPPED`가 설정되면 자식은 (`SIGSTOP` 시그널을 받은 것처럼) 처음에 정지된 상태이며, `SIGCONT` 시그널을 보내 재개해야 합니다.

    이 플래그는 Linux 2.6.25부터 *사용 중단*되었고 Linux 2.6.38에서 완전히 *제거*되었습니다. 그 이후로 커널은 오류 없이 이를 조용히 무시합니다. Linux 4.6부터 같은 비트가 `CLONE_NEWCGROUP` 플래그에 재사용되었습니다.

-   `CLONE_SYSVSEM`(Linux 2.5.10부터)

    `CLONE_SYSVSEM`이 설정되면 자식과 호출한 프로세스가 System V 세마포어 조정(*semadj*) 값의 단일 목록을 공유합니다([semop(2)](https://man7.org/linux/man-pages/man2/semop.2.html) 참고). 이 경우 공유 목록은 목록을 공유하는 모든 프로세스의 *semadj* 값을 누적하며, 세마포어 조정은 목록을 공유하는 마지막 프로세스가 종료될 때(또는 [unshare(2)](https://man7.org/linux/man-pages/man2/unshare.2.html)를 사용해 목록 공유를 중단할 때)만 수행됩니다. 이 플래그가 설정되지 않으면 자식은 처음에 비어 있는 별도의 *semadj* 목록을 가집니다.

-   `CLONE_THREAD`(Linux 2.4.0부터)

    `CLONE_THREAD`가 설정되면 자식은 호출한 프로세스와 같은 스레드 그룹에 배치됩니다. `CLONE_THREAD`에 대한 나머지 설명을 읽기 쉽게 하기 위해, 스레드 그룹 안의 프로세스를 가리키는 데 "스레드"라는 용어를 사용합니다.

    스레드 그룹은 단일 PID를 공유하는 스레드 집합이라는 POSIX 스레드 개념을 지원하기 위해 Linux 2.4에서 추가된 기능입니다. 내부적으로 이 공유 PID는 스레드 그룹의 이른바 스레드 그룹 식별자(TGID)입니다. Linux 2.4부터 [getpid(2)](https://man7.org/linux/man-pages/man2/getpid.2.html) 호출은 호출자의 TGID를 반환합니다.

    그룹 안의 스레드는 (시스템 전체에서) 고유한 스레드 ID(TID)로 구분할 수 있습니다. 새 스레드의 TID는 호출자에게 반환되는 함수 결과로 얻을 수 있으며, 스레드는 [gettid(2)](https://man7.org/linux/man-pages/man2/gettid.2.html)를 사용해 자신의 TID를 얻을 수 있습니다.

    `CLONE_THREAD`를 지정하지 않고 clone 호출을 하면, 그 결과로 생긴 스레드는 TGID가 스레드의 TID와 같은 새 스레드 그룹에 배치됩니다. 이 스레드는 새 스레드 그룹의 *리더*입니다.

    `CLONE_THREAD`로 생성한 새 스레드의 부모 프로세스는 clone 호출을 한 프로세스의 부모와 같습니다(즉, `CLONE_PARENT`와 같음). 따라서 [getppid(2)](https://man7.org/linux/man-pages/man2/getppid.2.html) 호출은 스레드 그룹의 모든 스레드에 대해 같은 값을 반환합니다. `CLONE_THREAD` 스레드가 종료될 때 그것을 생성한 스레드에는 `SIGCHLD`(또는 다른 종료) 시그널이 전송되지 않으며, [wait(2)](wait.2.md)를 사용해 그런 스레드의 상태를 얻을 수도 없습니다. (이 스레드를 *분리되었다*(detached)고 합니다.)

    스레드 그룹의 모든 스레드가 종료된 뒤 스레드 그룹의 부모 프로세스에 `SIGCHLD`(또는 다른 종료) 시그널이 전송됩니다.

    스레드 그룹의 스레드 중 하나라도 [execve(2)](execve.2.md)를 수행하면, 스레드 그룹 리더를 제외한 모든 스레드가 종료되고 새 프로그램은 스레드 그룹 리더에서 실행됩니다.

    스레드 그룹의 스레드 중 하나가 [fork(2)](fork.2.md)를 사용해 자식을 생성하면, 그룹의 어느 스레드든 그 자식을 [wait(2)](wait.2.md)할 수 있습니다.

    Linux 2.5.35부터 `CLONE_THREAD`를 지정하면 `flags` 마스크에 `CLONE_SIGHAND`도 포함해야 합니다(그리고 Linux 2.6.0부터 `CLONE_SIGHAND`에는 `CLONE_VM`도 포함해야 한다는 점에 유의하세요).

    시그널 처리 방식과 동작은 프로세스 전체에 적용됩니다. 처리되지 않는 시그널이 스레드에 전달되면 스레드 그룹의 모든 구성원에 영향을 줍니다(종료, 정지, 계속, 무시).

    각 스레드에는 [sigprocmask(2)](https://man7.org/linux/man-pages/man2/sigprocmask.2.html)로 설정하는 자체 시그널 마스크가 있습니다.

    시그널은 프로세스를 대상으로 하거나 스레드를 대상으로 할 수 있습니다. 프로세스 대상 시그널은 스레드 그룹(즉, TGID)을 대상으로 하며, 시그널을 블록하고 있지 않은 스레드 중에서 임의로 선택된 스레드에 전달됩니다. 시그널은 하드웨어 예외가 아닌 이유로 커널이 생성했거나 [kill(2)](kill.2.md) 또는 [sigqueue(3)](https://man7.org/linux/man-pages/man3/sigqueue.3.html)를 사용해 보냈기 때문에 프로세스 대상일 수 있습니다. 스레드 대상 시그널은 특정 스레드를 대상으로 합니다(즉, 특정 스레드에 전달됩니다). 시그널은 [tgkill(2)](https://man7.org/linux/man-pages/man2/tgkill.2.html)이나 [pthread_sigqueue(3)](https://man7.org/linux/man-pages/man3/pthread_sigqueue.3.html)를 사용해 보냈거나, 스레드가 하드웨어 예외를 일으킨 기계어 명령을 실행했기 때문에(예: `SIGSEGV`를 일으키는 잘못된 메모리 접근이나 `SIGFPE`를 일으키는 부동소수점 예외) 스레드 대상일 수 있습니다.

    [sigpending(2)](https://man7.org/linux/man-pages/man2/sigpending.2.html) 호출은 보류 중인 프로세스 대상 시그널과 호출한 스레드에 대해 보류 중인 시그널의 합집합인 시그널 집합을 반환합니다.

    프로세스 대상 시그널이 스레드 그룹에 전달되고 스레드 그룹이 그 시그널의 핸들러를 설치했으면, 핸들러는 시그널을 블록하지 않은 스레드 그룹의 구성원 중 임의로 선택된 정확히 하나에서 호출됩니다. 그룹의 여러 스레드가 [sigwaitinfo(2)](https://man7.org/linux/man-pages/man2/sigwaitinfo.2.html)를 사용해 같은 시그널을 받으려고 기다리고 있으면, 커널은 이 스레드 중 하나를 임의로 선택해 시그널을 받게 합니다.

-   `CLONE_UNTRACED`(Linux 2.5.46부터)

    `CLONE_UNTRACED`를 지정하면 추적하는 프로세스가 이 자식 프로세스에 `CLONE_PTRACE`를 강제할 수 없습니다.

-   `CLONE_VFORK`(Linux 2.2부터)

    `CLONE_VFORK`가 설정되면 ([vfork(2)](https://man7.org/linux/man-pages/man2/vfork.2.html)와 마찬가지로) 자식이 [execve(2)](execve.2.md)나 [_exit(2)](https://man7.org/linux/man-pages/man2/_exit.2.html)를 호출해 가상 메모리 자원을 해제할 때까지 호출한 프로세스의 실행이 일시 중단됩니다.

    `CLONE_VFORK`가 설정되지 않으면 호출 뒤에 호출한 프로세스와 자식 모두 스케줄될 수 있으며, 애플리케이션은 특정 순서로 실행된다는 점에 의존하지 않아야 합니다.

-   `CLONE_VM`(Linux 2.0부터)

    `CLONE_VM`이 설정되면 호출한 프로세스와 자식 프로세스가 같은 메모리 공간에서 실행됩니다. 특히 호출한 프로세스나 자식 프로세스가 수행한 메모리 쓰기는 다른 프로세스에서도 보입니다. 또한 자식이나 호출한 프로세스가 [mmap(2)](mmap.2.md)이나 [munmap(2)](mmap.2.md)으로 수행한 모든 메모리 매핑이나 매핑 해제는 다른 프로세스에도 영향을 줍니다.

    `CLONE_VM`이 설정되지 않으면 자식 프로세스는 clone 호출 시점의 호출한 프로세스의 메모리 공간에 대한 별도의 사본에서 실행됩니다. [fork(2)](fork.2.md)와 마찬가지로 두 프로세스 중 하나가 수행하는 메모리 쓰기나 파일 매핑/매핑 해제는 다른 프로세스에 영향을 주지 않습니다.

    `CLONE_VM` 플래그를 지정하고 `CLONE_VFORK` 플래그를 지정하지 않으면, [sigaltstack(2)](https://man7.org/linux/man-pages/man2/sigaltstack.2.html)으로 설정한 모든 대체 시그널 스택이 자식 프로세스에서 지워집니다.

## 반환 값

성공하면 호출자의 실행 스레드에 자식 프로세스의 스레드 ID가 반환됩니다. 실패하면 호출자의 컨텍스트에 -1이 반환되고, 자식 프로세스는 생성되지 않으며, 오류를 나타내도록 `errno`가 설정됩니다.

## 오류

-   `EAGAIN`

    이미 너무 많은 프로세스가 실행 중입니다. [fork(2)](fork.2.md)를 참고하세요.

-   `EBUSY`(`clone3()`만 해당)

    `cl_args.flags`에 `CLONE_INTO_CGROUP`이 지정되었지만, `cl_args.cgroup`에 지정한 파일 디스크립터가 도메인 컨트롤러가 활성화된 버전 2 cgroup을 가리킵니다.

-   `EEXIST`(`clone3()`만 해당)

    `set_tid`에 지정한 PID 중 하나 이상이 해당 PID 네임스페이스에 이미 존재합니다.

-   `EINVAL`

    `flags` 마스크에 `CLONE_SIGHAND`와 `CLONE_CLEAR_SIGHAND`가 모두 지정되었습니다.

-   `EINVAL`

    `flags` 마스크에 `CLONE_SIGHAND`가 지정되었지만 `CLONE_VM`은 지정되지 않았습니다. (Linux 2.6.0부터.)

-   `EINVAL`

    `flags` 마스크에 `CLONE_THREAD`가 지정되었지만 `CLONE_SIGHAND`는 지정되지 않았습니다. (Linux 2.5.35부터.)

-   `EINVAL`

    `flags` 마스크에 `CLONE_THREAD`가 지정되었지만, 현재 프로세스가 이전에 `CLONE_NEWPID` 플래그로 [unshare(2)](https://man7.org/linux/man-pages/man2/unshare.2.html)를 호출했거나 [setns(2)](https://man7.org/linux/man-pages/man2/setns.2.html)를 사용해 자신을 PID 네임스페이스에 다시 연관시켰습니다.

-   `EINVAL`

    `flags` 마스크에 `CLONE_FS`와 `CLONE_NEWNS`가 모두 지정되었습니다.

-   `EINVAL`(Linux 3.9부터)

    `flags` 마스크에 `CLONE_NEWUSER`와 `CLONE_FS`가 모두 지정되었습니다.

-   `EINVAL`

    `flags` 마스크에 `CLONE_NEWIPC`와 `CLONE_SYSVSEM`이 모두 지정되었습니다.

-   `EINVAL`

    `flags` 마스크에 `CLONE_NEWPID`나 `CLONE_NEWUSER` 중 하나(또는 둘 다)와 `CLONE_THREAD`나 `CLONE_PARENT` 중 하나(또는 둘 다)가 지정되었습니다.

-   `EINVAL`(Linux 2.6.32부터)

    `CLONE_PARENT`가 지정되었고 호출자가 init 프로세스입니다.

-   `EINVAL`

    `fn`이나 `stack`이 NULL로 지정되었을 때 glibc `clone()` 래퍼 함수가 반환합니다.

-   `EINVAL`

    `flags` 마스크에 `CLONE_NEWIPC`가 지정되었지만, 커널이 `CONFIG_SYSVIPC`와 `CONFIG_IPC_NS` 옵션으로 구성되지 않았습니다.

-   `EINVAL`

    `flags` 마스크에 `CLONE_NEWNET`이 지정되었지만, 커널이 `CONFIG_NET_NS` 옵션으로 구성되지 않았습니다.

-   `EINVAL`

    `flags` 마스크에 `CLONE_NEWPID`가 지정되었지만, 커널이 `CONFIG_PID_NS` 옵션으로 구성되지 않았습니다.

-   `EINVAL`

    `flags` 마스크에 `CLONE_NEWUSER`가 지정되었지만, 커널이 `CONFIG_USER_NS` 옵션으로 구성되지 않았습니다.

-   `EINVAL`

    `flags` 마스크에 `CLONE_NEWUTS`가 지정되었지만, 커널이 `CONFIG_UTS_NS` 옵션으로 구성되지 않았습니다.

-   `EINVAL`

    `stack`이 이 아키텍처에 적합한 경계에 정렬되어 있지 않습니다. 예를 들어 aarch64에서 `stack`은 16의 배수여야 합니다.

-   `EINVAL`(`clone3()`만 해당)

    `flags` 마스크에 `CLONE_DETACHED`가 지정되었습니다.

-   `EINVAL`(`clone()`만 해당)

    `flags` 마스크에 `CLONE_PIDFD`가 `CLONE_DETACHED`와 함께 지정되었습니다.

-   `EINVAL`

    `flags` 마스크에 `CLONE_PIDFD`가 `CLONE_THREAD`와 함께 지정되었습니다.

-   `EINVAL`(`clone()`만 해당)

    `flags` 마스크에 `CLONE_PIDFD`가 `CLONE_PARENT_SETTID`와 함께 지정되었습니다.

-   `EINVAL`(`clone3()`만 해당)

    `set_tid_size`가 중첩된 PID 네임스페이스의 수보다 큽니다.

-   `EINVAL`(`clone3()`만 해당)

    `set_tid`에 지정한 PID 중 하나가 유효하지 않았습니다.

-   `EINVAL`(AArch64만 해당, Linux 4.6 이하)

    `stack`이 128비트 경계에 정렬되어 있지 않았습니다.

-   `ENOMEM`

    자식의 태스크 구조체를 할당하거나 복사해야 하는 호출자 컨텍스트의 부분을 복사하기에 충분한 메모리를 할당할 수 없습니다.

-   `ENOSPC`(Linux 3.7부터)

    `flags` 마스크에 `CLONE_NEWPID`가 지정되었지만, PID 네임스페이스의 중첩 깊이에 대한 제한을 초과하게 됩니다. [pid_namespaces(7)](https://man7.org/linux/man-pages/man7/pid_namespaces.7.html)를 참고하세요.

-   `ENOSPC`(Linux 4.9부터, 그 이전에는 `EUSERS`)

    `flags` 마스크에 `CLONE_NEWUSER`가 지정되었고, 이 호출로 중첩된 사용자 네임스페이스 수에 대한 제한을 초과하게 됩니다. [user_namespaces(7)](https://man7.org/linux/man-pages/man7/user_namespaces.7.html)를 참고하세요.

    Linux 3.11부터 Linux 4.8까지 이 경우에 진단되는 오류는 `EUSERS`였습니다.

-   `ENOSPC`(Linux 4.9부터)

    `flags` 마스크의 값 중 하나가 새 사용자 네임스페이스의 생성을 지정했지만, 그렇게 하면 `/proc/sys/user`의 해당 파일에 정의된 제한을 초과하게 됩니다. 자세한 내용은 [namespaces(7)](namespaces.7.md)를 참고하세요.

-   `EOPNOTSUPP`(`clone3()`만 해당)

    `cl_args.flags`에 `CLONE_INTO_CGROUP`이 지정되었지만, `cl_args.cgroup`에 지정한 파일 디스크립터가 *domain invalid* 상태인 버전 2 cgroup을 가리킵니다.

-   `EPERM`

    비특권 프로세스(`CAP_SYS_ADMIN`이 없는 프로세스)가 `CLONE_NEWCGROUP`, `CLONE_NEWIPC`, `CLONE_NEWNET`, `CLONE_NEWNS`, `CLONE_NEWPID` 또는 `CLONE_NEWUTS`를 지정했습니다.

-   `EPERM`

    프로세스 0이 아닌 프로세스가 `CLONE_PID`를 지정했습니다. (이 오류는 Linux 2.5.15 이하에서만 발생합니다.)

-   `EPERM`

    `flags` 마스크에 `CLONE_NEWUSER`가 지정되었지만, 호출자의 유효 사용자 ID나 유효 그룹 ID에 대한 매핑이 부모 네임스페이스에 없습니다([user_namespaces(7)](https://man7.org/linux/man-pages/man7/user_namespaces.7.html) 참고).

-   `EPERM`(Linux 3.9부터)

    `flags` 마스크에 `CLONE_NEWUSER`가 지정되었고 호출자가 chroot 환경에 있습니다(즉, 호출자의 루트 디렉터리가 호출자가 있는 마운트 네임스페이스의 루트 디렉터리와 일치하지 않습니다).

-   `EPERM`(`clone3()`만 해당)

    `set_tid_size`가 0보다 크고, 해당 PID 네임스페이스를 소유한 사용자 네임스페이스 중 하나 이상에서 호출자에게 `CAP_SYS_ADMIN` 기능 권한이 없습니다.

-   `ERESTARTNOINTR`(Linux 2.6.17부터)

    시스템 콜이 시그널에 의해 중단되었으며 다시 시작됩니다. (이는 추적 중에만 볼 수 있습니다.)

-   `EUSERS`(Linux 3.11부터 Linux 4.8까지)

    `flags` 마스크에 `CLONE_NEWUSER`가 지정되었고, 중첩된 사용자 네임스페이스 수에 대한 제한을 초과하게 됩니다. 위의 `ENOSPC` 오류에 대한 논의를 참고하세요.

## 버전

`clone3()` 시스템 콜은 Linux 5.3에서 처음 등장했습니다.

## 표준 준수

이 시스템 콜들은 Linux 고유이며, 이식 가능하도록 의도된 프로그램에서는 사용하지 않아야 합니다.

## 참고 사항

이 시스템 콜들의 한 가지 용도는 스레드, 즉 공유 주소 공간에서 동시에 실행되는 프로그램 안의 여러 제어 흐름을 구현하는 것입니다.

glibc `clone()` 래퍼 함수는 `clone()` 시스템 콜을 호출하기 *전에* `stack`이 가리키는 메모리를 일부 변경한다는 점에 유의하세요(자식의 스택을 올바르게 설정하는 데 필요한 변경). 따라서 `clone()`을 사용해 자식을 재귀적으로 생성하는 경우, 부모의 스택에 사용한 버퍼를 자식의 스택으로 사용하지 마세요.

[kcmp(2)](https://man7.org/linux/man-pages/man2/kcmp.2.html) 시스템 콜을 사용하면 두 프로세스가 파일 디스크립터 테이블, System V 세마포어 실행 취소 작업, 가상 주소 공간 같은 다양한 자원을 공유하는지 검사할 수 있습니다.

[pthread_atfork(3)](https://man7.org/linux/man-pages/man3/pthread_atfork.3.html)를 사용해 등록한 핸들러는 clone 호출 중에 실행되지 않습니다.

Linux 2.4.x 시리즈에서 `CLONE_THREAD`는 일반적으로 새 스레드의 부모를 호출한 프로세스의 부모와 같게 만들지 않습니다. 하지만 커널 버전 2.4.7부터 2.4.18까지는 (Linux 2.6.0 이상에서처럼) `CLONE_THREAD` 플래그가 `CLONE_PARENT` 플래그를 의미했습니다.

i386에서 `clone()`은 vsyscall을 통해 호출하지 않고 `int $0x80`을 통해 직접 호출해야 합니다.

### C 라이브러리와 커널의 차이

원시 `clone()` 시스템 콜은 자식의 실행이 호출 지점부터 계속된다는 점에서 [fork(2)](fork.2.md)에 더 가깝습니다. 따라서 `clone()` 래퍼 함수의 `fn`과 `arg` 인수는 생략됩니다.

glibc 래퍼와 달리 원시 `clone()` 시스템 콜은 `stack` 인수로 NULL을 받습니다(마찬가지로 `clone3()`는 `cl_args.stack`이 NULL인 것을 허용합니다). 이 경우 자식은 부모 스택의 복제본을 사용합니다. (쓰기 시 복사 의미 덕분에, 어느 한 프로세스가 스택을 수정하면 자식은 스택 페이지의 별도 사본을 갖게 됩니다.) 이 경우 올바르게 동작하려면 `CLONE_VM` 옵션을 지정하지 않아야 합니다. (`CLONE_VM` 플래그를 사용해 자식이 부모의 메모리를 *공유*하면, 쓰기 시 복사 복제가 일어나지 않아 혼란스러운 결과가 생길 가능성이 큽니다.)

원시 시스템 콜에서는 인수의 순서도 다르며, 다음 문단에서 자세히 설명하는 것처럼 아키텍처마다 인수에 차이가 있습니다.

x86-64와 다른 일부 아키텍처(sh, tile, alpha 포함)의 원시 시스템 콜 인터페이스는 다음과 같습니다.

```c
long clone(unsigned long flags, void *stack,
           int *parent_tid, int *child_tid,
           unsigned long tls);
```

x86-32와 다른 여러 일반적인 아키텍처(score, ARM, ARM 64, PA-RISC, arc, Power PC, xtensa, MIPS 포함)에서는 마지막 두 인수의 순서가 반대입니다.

```c
long clone(unsigned long flags, void *stack,
          int *parent_tid, unsigned long tls,
          int *child_tid);
```

cris와 s390 아키텍처에서는 처음 두 인수의 순서가 반대입니다.

```c
long clone(void *stack, unsigned long flags,
           int *parent_tid, int *child_tid,
           unsigned long tls);
```

microblaze 아키텍처에서는 추가 인수를 제공합니다.

```c
long clone(unsigned long flags, void *stack,
           int stack_size,         /* Size of stack */
           int *parent_tid, int *child_tid,
           unsigned long tls);
```

### blackfin, m68k, sparc

blackfin, m68k, sparc의 인수 전달 규칙은 위의 설명과 다릅니다. 자세한 내용은 커널(과 glibc) 소스를 참고하세요.

### ia64

ia64에서는 다른 인터페이스를 사용합니다.

```c
int __clone2(int (*fn)(void *),
             void *stack_base, size_t stack_size,
             int flags, void *arg, ...
          /* pid_t *parent_tid, struct user_desc *tls,
             pid_t *child_tid */ );
```

위에 나온 프로토타입은 glibc 래퍼 함수의 것입니다. 시스템 콜 자체의 프로토타입은 다음과 같이 나타낼 수 있습니다(microblaze의 `clone()` 프로토타입과 동일합니다).

```c
long clone2(unsigned long flags, void *stack_base,
            int stack_size,         /* Size of stack */
            int *parent_tid, int *child_tid,
            unsigned long tls);
```

`__clone2()`는 `stack_base`가 자식 스택 영역의 가장 낮은 주소를 가리키고, `stack_size`가 `stack_base`가 가리키는 스택의 크기를 지정한다는 점을 제외하면 `clone()`과 같은 방식으로 동작합니다.

### Linux 2.4 이하

Linux 2.4 이하에서 `clone()`은 `parent_tid`, `tls`, `child_tid` 인수를 받지 않습니다.

## 버그

GNU C 라이브러리 버전 2.3.4부터 2.24까지에는 PID를 캐싱하는 [getpid(2)](https://man7.org/linux/man-pages/man2/getpid.2.html)의 래퍼 함수가 들어 있었습니다. 이 캐싱은 glibc의 `clone()` 래퍼에 있는 지원에 의존했지만, 구현의 한계 때문에 일부 상황에서 캐시가 최신 상태가 아니었습니다. 특히 `clone()` 호출 직후 자식에 시그널이 전달되면, clone 래퍼가 자식의 PID 캐시를 갱신할 기회를 아직 갖지 못한 경우 그 시그널의 핸들러에서 한 [getpid(2)](https://man7.org/linux/man-pages/man2/getpid.2.html) 호출이 호출한 프로세스("부모")의 PID를 반환할 수 있었습니다. (이 논의는 `CLONE_THREAD`를 사용해 자식을 생성한 경우는 무시합니다. 이때는 호출자와 자식이 같은 스레드 그룹에 있으므로 [getpid(2)](https://man7.org/linux/man-pages/man2/getpid.2.html)가 자식과 `clone()`을 호출한 프로세스에서 같은 값을 반환*해야* 합니다. 또한 `flags` 인수에 `CLONE_VM`이 포함되어 있으면 오래된 캐시 문제가 발생하지 않습니다.) 올바른 값을 얻기 위해 때로는 다음과 같은 코드를 사용해야 했습니다.

```c
#include <syscall.h>

pid_t mypid;

mypid = syscall(SYS_getpid);
```

오래된 캐시 문제와 [getpid(2)](https://man7.org/linux/man-pages/man2/getpid.2.html)에 언급된 다른 문제 때문에 PID 캐싱 기능은 glibc 2.25에서 제거되었습니다.

## 예제

다음 프로그램은 `clone()`을 사용해 별도의 UTS 네임스페이스에서 실행되는 자식 프로세스를 생성하는 방법을 보여 줍니다. 자식은 자신의 UTS 네임스페이스에서 호스트 이름을 변경합니다. 그런 다음 부모와 자식이 모두 시스템 호스트 이름을 표시하므로, 부모와 자식의 UTS 네임스페이스에서 호스트 이름이 다르다는 것을 볼 수 있습니다. 이 프로그램의 사용 예는 [setns(2)](https://man7.org/linux/man-pages/man2/setns.2.html)를 참고하세요.

예제 프로그램에서는 다음과 같은 이유로 자식의 스택에 사용할 메모리를 [malloc(3)](https://man7.org/linux/man-pages/man3/malloc.3.html) 대신 [mmap(2)](mmap.2.md)을 사용해 할당합니다.

-   [mmap(2)](mmap.2.md)은 페이지 경계에서 시작하고 크기가 페이지 크기의 배수인 메모리 블록을 할당합니다. 이는 [mprotect(2)](https://man7.org/linux/man-pages/man2/mprotect.2.html)를 사용해 스택의 끝에 보호 페이지(`PROT_NONE` 보호가 설정된 페이지)를 두려는 경우에 유용합니다.

-   `MAP_STACK` 플래그를 지정해 스택에 적합한 매핑을 요청할 수 있습니다. 현재 이 플래그는 Linux에서 아무 동작도 하지 않지만, 다른 일부 시스템에는 존재하며 효과가 있으므로 이식성을 위해 포함해야 합니다.

### 프로그램 소스

```c
#define _GNU_SOURCE
#include <sys/wait.h>
#include <sys/utsname.h>
#include <sched.h>
#include <string.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <unistd.h>
#include <sys/mman.h>

#define errExit(msg)    do { perror(msg); exit(EXIT_FAILURE); \
                        } while (0)

static int              /* Start function for cloned child */
childFunc(void *arg)
{
    struct utsname uts;

    /* Change hostname in UTS namespace of child. */

    if (sethostname(arg, strlen(arg)) == -1)
        errExit("sethostname");

    /* Retrieve and display hostname. */

    if (uname(&uts) == -1)
        errExit("uname");
    printf("uts.nodename in child:  %s\n", uts.nodename);

    /* Keep the namespace open for a while, by sleeping.
       This allows some experimentation--for example, another
       process might join the namespace. */

    sleep(200);

    return 0;           /* Child terminates now */
}

#define STACK_SIZE (1024 * 1024)    /* Stack size for cloned child */

int
main(int argc, char *argv[])
{
    char *stack;                    /* Start of stack buffer */
    char *stackTop;                 /* End of stack buffer */
    pid_t pid;
    struct utsname uts;

    if (argc < 2) {
        fprintf(stderr, "Usage: %s <child-hostname>\n", argv[0]);
        exit(EXIT_SUCCESS);
    }

    /* Allocate memory to be used for the stack of the child. */

    stack = mmap(NULL, STACK_SIZE, PROT_READ | PROT_WRITE,
                 MAP_PRIVATE | MAP_ANONYMOUS | MAP_STACK, -1, 0);
    if (stack == MAP_FAILED)
        errExit("mmap");

    stackTop = stack + STACK_SIZE;  /* Assume stack grows downward */

    /* Create child that has its own UTS namespace;
       child commences execution in childFunc(). */

    pid = clone(childFunc, stackTop, CLONE_NEWUTS | SIGCHLD, argv[1]);
    if (pid == -1)
        errExit("clone");
    printf("clone() returned %jd\n", (intmax_t) pid);

    /* Parent falls through to here */

    sleep(1);           /* Give child time to change its hostname */

    /* Display hostname in parent's UTS namespace. This will be
       different from hostname in child's UTS namespace. */

    if (uname(&uts) == -1)
        errExit("uname");
    printf("uts.nodename in parent: %s\n", uts.nodename);

    if (waitpid(pid, NULL, 0) == -1)    /* Wait for child */
        errExit("waitpid");
    printf("child has terminated\n");

    exit(EXIT_SUCCESS);
}
```

## 함께 보기

[fork(2)](fork.2.md), [futex(2)](https://man7.org/linux/man-pages/man2/futex.2.html), [getpid(2)](https://man7.org/linux/man-pages/man2/getpid.2.html), [gettid(2)](https://man7.org/linux/man-pages/man2/gettid.2.html), [kcmp(2)](https://man7.org/linux/man-pages/man2/kcmp.2.html), [mmap(2)](mmap.2.md), [pidfd_open(2)](https://man7.org/linux/man-pages/man2/pidfd_open.2.html), [set_thread_area(2)](https://man7.org/linux/man-pages/man2/set_thread_area.2.html), [set_tid_address(2)](https://man7.org/linux/man-pages/man2/set_tid_address.2.html), [setns(2)](https://man7.org/linux/man-pages/man2/setns.2.html), [tkill(2)](https://man7.org/linux/man-pages/man2/tkill.2.html), [unshare(2)](https://man7.org/linux/man-pages/man2/unshare.2.html), [wait(2)](wait.2.md), [capabilities(7)](capabilities.7.md), [namespaces(7)](namespaces.7.md), [pthreads(7)](https://man7.org/linux/man-pages/man7/pthreads.7.html)

## 저작권과 라이선스

이 문서는 Linux *man-pages* 프로젝트 릴리스 5.13에 있는 페이지의 한국어 번역입니다. 다음 블록의 처음 두 줄은 페이지 날짜와 원문 주소이며, 나머지는 원문 페이지 머리에 있는 저작권 고지와 라이선스를 적힌 그대로 옮긴 것입니다.

번역본은 같은 조건으로 배포합니다. 2026-12-24에 번역자(Anthropic이 만든 AI 모델 Claude)가 이 페이지를 변경했습니다. troff를 Markdown으로 변환하고 한국어로 번역했습니다.

```text
clone(2) 2021-03-22
https://man7.org/linux/man-pages/man2/clone.2.html

Copyright (c) 1992 Drew Eckhardt <drew@cs.colorado.edu>, March 28, 1992
and Copyright (c) Michael Kerrisk, 2001, 2002, 2005, 2013, 2019

%%%LICENSE_START(GPL_NOVERSION_ONELINE)
May be distributed under the GNU General Public License.
%%%LICENSE_END

Modified by Michael Haardt <michael@moria.de>
Modified 24 Jul 1993 by Rik Faith <faith@cs.unc.edu>
Modified 21 Aug 1994 by Michael Chastain <mec@shell.portal.com>:
  New man page (copied from 'fork.2').
Modified 10 June 1995 by Andries Brouwer <aeb@cwi.nl>
Modified 25 April 1998 by Xavier Leroy <Xavier.Leroy@inria.fr>
Modified 26 Jun 2001 by Michael Kerrisk
    Mostly upgraded to 2.4.x
    Added prototype for sys_clone() plus description
Added CLONE_THREAD with a brief description of thread groups
Added CLONE_PARENT and revised entire page remove ambiguity
        between "calling process" and "parent process"
Added CLONE_PTRACE and CLONE_VFORK
Added EPERM and EINVAL error codes
Renamed "__clone" to "clone" (which is the prototype in <sched.h>)
various other minor tidy ups and clarifications.
Modified 26 Jun 2001 by Michael Kerrisk <mtk.manpages@gmail.com>
Updated notes for 2.4.7+ behavior of CLONE_THREAD
Modified 15 Oct 2002 by Michael Kerrisk <mtk.manpages@gmail.com>
Added description for CLONE_NEWNS, which was added in 2.4.19
Slightly rephrased, aeb.
Modified 1 Feb 2003 - added CLONE_SIGHAND restriction, aeb.
Modified 1 Jan 2004 - various updates, aeb
Modified 2004-09-10 - added CLONE_PARENT_SETTID etc. - aeb.
2005-04-12, mtk, noted the PID caching behavior of NPTL's getpid()
wrapper under BUGS.
2005-05-10, mtk, added CLONE_SYSVSEM, CLONE_UNTRACED, CLONE_STOPPED.
2005-05-17, mtk, Substantially enhanced discussion of CLONE_THREAD.
2008-11-18, mtk, order CLONE_* flags alphabetically
2008-11-18, mtk, document CLONE_NEWPID
2008-11-19, mtk, document CLONE_NEWUTS
2008-11-19, mtk, document CLONE_NEWIPC
2008-11-19, Jens Axboe, mtk, document CLONE_IO
```
