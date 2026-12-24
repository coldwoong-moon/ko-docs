<!-- 원문: https://man7.org/linux/man-pages/man2/wait.2.html | Linux (man-pages) 5.13 | 라이선스: 문서별 상이 | 번역 상태: 완료 -->

# wait(2)

## 이름

wait, waitpid, waitid - 프로세스의 상태가 바뀌기를 기다립니다

## 개요

```c
#include <sys/wait.h>

pid_t wait(int *wstatus);
pid_t waitpid(pid_t pid, int *wstatus, int options);

int waitid(idtype_t idtype, id_t id
", siginfo_t *" infop ", int " options );
                /* This is the glibc and POSIX interface; see
                   NOTES for information on the raw system call. */
```

glibc의 기능 테스트 매크로 요구 사항([feature_test_macros(7)](https://man7.org/linux/man-pages/man7/feature_test_macros.7.html) 참고)은 다음과 같습니다.

`waitid()`:

```text
Since glibc 2.26:
    _XOPEN_SOURCE >= 500 || _POSIX_C_SOURCE >= 200809L
Glibc 2.25 and earlier:
    _XOPEN_SOURCE
        || /* Since glibc 2.12: */ _POSIX_C_SOURCE >= 200809L
        || /* Glibc <= 2.19: */ _BSD_SOURCE
```

## 설명

이 시스템 콜들은 모두 호출한 프로세스의 자식에서 일어나는 상태 변화를 기다리고, 상태가 바뀐 자식에 대한 정보를 얻는 데 사용됩니다. 상태 변화로 간주되는 것은 자식이 종료된 경우, 자식이 시그널에 의해 정지된 경우, 자식이 시그널에 의해 재개된 경우입니다. 종료된 자식의 경우 wait를 수행하면 시스템이 자식과 연관된 자원을 해제할 수 있습니다. wait를 수행하지 않으면 종료된 자식은 "좀비" 상태로 남습니다(아래의 "참고 사항" 참고).

자식의 상태가 이미 바뀌었다면 이 호출들은 즉시 반환됩니다. 그렇지 않으면 자식의 상태가 바뀌거나 시그널 핸들러가 호출을 중단할 때까지 블록됩니다([sigaction(2)](https://man7.org/linux/man-pages/man2/sigaction.2.html)의 `SA_RESTART` 플래그를 사용해 시스템 콜이 자동으로 다시 시작되지 않는다고 가정할 때). 이 페이지의 나머지 부분에서는 상태가 바뀌었지만 아직 이 시스템 콜 중 하나로 기다리지 않은 자식을 *대기 가능*(waitable)하다고 합니다.

### wait()와 waitpid()

`wait()` 시스템 콜은 자식 중 하나가 종료될 때까지 호출한 스레드의 실행을 중단합니다. `wait(&wstatus)` 호출은 다음과 같습니다.

```c
waitpid(-1, &wstatus, 0);
```

`waitpid()` 시스템 콜은 `pid` 인수로 지정한 자식의 상태가 바뀔 때까지 호출한 스레드의 실행을 중단합니다. 기본적으로 `waitpid()`는 종료된 자식만 기다리지만, 이 동작은 아래에서 설명하는 `options` 인수로 수정할 수 있습니다.

`pid`의 값은 다음과 같을 수 있습니다.

-   \< -1

    프로세스 그룹 ID가 `pid`의 절댓값과 같은 임의의 자식 프로세스를 기다린다는 의미입니다.

-   -1

    임의의 자식 프로세스를 기다린다는 의미입니다.

-   0

    프로세스 그룹 ID가 `waitpid()` 호출 시점의 호출한 프로세스의 프로세스 그룹 ID와 같은 임의의 자식 프로세스를 기다린다는 의미입니다.

-   \> 0

    프로세스 ID가 `pid`의 값과 같은 자식을 기다린다는 의미입니다.

`options`의 값은 다음 상수를 0개 이상 OR한 것입니다.

-   `WNOHANG`

    종료된 자식이 없으면 즉시 반환됩니다.

-   `WUNTRACED`

    자식이 정지된 경우(단, [ptrace(2)](https://man7.org/linux/man-pages/man2/ptrace.2.html)로 추적되지 않는 경우)에도 반환됩니다. 정지된 *추적 대상* 자식의 상태는 이 옵션을 지정하지 않아도 제공됩니다.

-   `WCONTINUED`(Linux 2.6.10부터)

    정지된 자식이 `SIGCONT` 전달로 재개된 경우에도 반환됩니다.

(Linux에만 있는 옵션은 아래를 참고하세요.)

`wstatus`가 NULL이 아니면 `wait()`와 `waitpid()`는 그것이 가리키는 `int`에 상태 정보를 저장합니다. 이 정수는 다음 매크로로 검사할 수 있습니다(이 매크로들은 `wait()`나 `waitpid()`에서처럼 정수에 대한 포인터가 아니라 정수 자체를 인수로 받습니다!).

-   `WIFEXITED(``wstatus``)`

    자식이 정상적으로, 즉 [exit(3)](https://man7.org/linux/man-pages/man3/exit.3.html)나 [_exit(2)](https://man7.org/linux/man-pages/man2/_exit.2.html)를 호출하거나 main()에서 반환되어 종료되었으면 참을 반환합니다.

-   `WEXITSTATUS(``wstatus``)`

    자식의 종료 상태를 반환합니다. 이는 자식이 [exit(3)](https://man7.org/linux/man-pages/man3/exit.3.html)나 [_exit(2)](https://man7.org/linux/man-pages/man2/_exit.2.html) 호출에서 지정했거나 main()의 return 문 인수로 지정한 *status* 인수의 최하위 8비트로 이루어집니다. 이 매크로는 `WIFEXITED`가 참을 반환한 경우에만 사용해야 합니다.

-   `WIFSIGNALED(``wstatus``)`

    자식 프로세스가 시그널에 의해 종료되었으면 참을 반환합니다.

-   `WTERMSIG(``wstatus``)`

    자식 프로세스를 종료시킨 시그널의 번호를 반환합니다. 이 매크로는 `WIFSIGNALED`가 참을 반환한 경우에만 사용해야 합니다.

-   `WCOREDUMP(``wstatus``)`

    자식이 코어 덤프를 생성했으면 참을 반환합니다([core(5)](https://man7.org/linux/man-pages/man5/core.5.html) 참고). 이 매크로는 `WIFSIGNALED`가 참을 반환한 경우에만 사용해야 합니다.

    이 매크로는 POSIX.1-2001에 명시되어 있지 않으며 일부 UNIX 구현(예: AIX, SunOS)에서는 사용할 수 없습니다. 따라서 `#ifdef WCOREDUMP ... #endif`로 감싸서 사용하세요.

-   `WIFSTOPPED(``wstatus``)`

    자식 프로세스가 시그널 전달로 정지되었으면 참을 반환합니다. 이는 `WUNTRACED`를 사용해 호출했거나 자식이 추적되고 있는 경우([ptrace(2)](https://man7.org/linux/man-pages/man2/ptrace.2.html) 참고)에만 가능합니다.

-   `WSTOPSIG(``wstatus``)`

    자식을 정지시킨 시그널의 번호를 반환합니다. 이 매크로는 `WIFSTOPPED`가 참을 반환한 경우에만 사용해야 합니다.

-   `WIFCONTINUED(``wstatus``)`

    (Linux 2.6.10부터) 자식 프로세스가 `SIGCONT` 전달로 재개되었으면 참을 반환합니다.

### waitid()

`waitid()` 시스템 콜(Linux 2.6.9부터 사용 가능)은 자식의 어떤 상태 변화를 기다릴지 더 정밀하게 제어할 수 있게 합니다.

`idtype`과 `id` 인수는 기다릴 자식을 다음과 같이 선택합니다.

-   `idtype` == `P_PID`

    프로세스 ID가 `id`와 일치하는 자식을 기다립니다.

-   `idtype` == `P_PIDFD`(Linux 5.4부터)

    `id`에 지정한 PID 파일 디스크립터가 가리키는 자식을 기다립니다. (PID 파일 디스크립터에 대한 자세한 내용은 [pidfd_open(2)](https://man7.org/linux/man-pages/man2/pidfd_open.2.html)을 참고하세요.)

-   `idtype` == `P_PGID`

    프로세스 그룹 ID가 `id`와 일치하는 임의의 자식을 기다립니다. Linux 5.4부터 `id`가 0이면 호출 시점에 호출자의 프로세스 그룹과 같은 프로세스 그룹에 있는 임의의 자식을 기다립니다.

-   `idtype` == `P_ALL`

    임의의 자식을 기다립니다. `id`는 무시됩니다.

기다릴 자식의 상태 변화는 `options`에 다음 플래그를 하나 이상 OR하여 지정합니다.

-   `WEXITED`

    종료된 자식을 기다립니다.

-   `WSTOPPED`

    시그널 전달로 정지된 자식을 기다립니다.

-   `WCONTINUED`

    (이전에 정지되었다가) `SIGCONT` 전달로 재개된 자식을 기다립니다.

`options`에 다음 플래그를 추가로 OR할 수 있습니다.

-   `WNOHANG`

    `waitpid()`에서와 같습니다.

-   `WNOWAIT`

    자식을 대기 가능한 상태로 둡니다. 이후의 wait 호출로 자식 상태 정보를 다시 가져올 수 있습니다.

성공적으로 반환되면 `waitid()`는 *infop*가 가리키는 `siginfo_t` 구조체의 다음 필드를 채웁니다.

-   `si_pid`

    자식의 프로세스 ID입니다.

-   `si_uid`

    자식의 실제 사용자 ID입니다. (대부분의 다른 구현에서는 이 필드가 설정되지 않습니다.)

-   `si_signo`

    항상 `SIGCHLD`로 설정됩니다.

-   `si_status`

    [_exit(2)](https://man7.org/linux/man-pages/man2/_exit.2.html)(또는 [exit(3)](https://man7.org/linux/man-pages/man3/exit.3.html))에 전달된 자식의 종료 상태이거나, 자식을 종료, 정지, 계속 실행시킨 시그널입니다. `si_code` 필드를 사용해 이 필드를 어떻게 해석할지 결정할 수 있습니다.

-   `si_code`

    다음 중 하나로 설정됩니다. `CLD_EXITED`(자식이 [_exit(2)](https://man7.org/linux/man-pages/man2/_exit.2.html)를 호출함), `CLD_KILLED`(자식이 시그널에 의해 종료됨), `CLD_DUMPED`(자식이 시그널에 의해 종료되고 코어를 덤프함), `CLD_STOPPED`(자식이 시그널에 의해 정지됨), `CLD_TRAPPED`(추적 대상 자식이 트랩에 걸림), `CLD_CONTINUED`(자식이 `SIGCONT`에 의해 계속 실행됨).

`options`에 `WNOHANG`을 지정했고 대기 가능한 상태의 자식이 없으면, `waitid()`는 즉시 0을 반환하며 *infop*가 가리키는 `siginfo_t` 구조체의 상태는 구현에 따라 다릅니다. 이 경우를 자식이 대기 가능한 상태였던 경우와 (이식성 있게) 구별하려면, 호출하기 전에 `si_pid` 필드를 0으로 만들고 호출이 반환된 뒤 이 필드의 값이 0이 아닌지 확인하세요.

POSIX.1-2008 Technical Corrigendum 1(2013)은 `options`에 `WNOHANG`을 지정했고 대기 가능한 상태의 자식이 없으면 `waitid()`가 구조체의 `si_pid`와 `si_signo` 필드를 0으로 만들어야 한다는 요구 사항을 추가합니다. Linux와 이 요구 사항을 따르는 다른 구현에서는 `waitid()`를 호출하기 전에 `si_pid` 필드를 0으로 만들 필요가 없습니다. 하지만 모든 구현이 이 점에서 POSIX.1 명세를 따르는 것은 아닙니다.

## 반환 값

`wait()`: 성공하면 종료된 자식의 프로세스 ID를 반환합니다. 실패하면 -1을 반환합니다.

`waitpid()`: 성공하면 상태가 바뀐 자식의 프로세스 ID를 반환합니다. `WNOHANG`을 지정했고 `pid`로 지정한 자식이 하나 이상 존재하지만 아직 상태가 바뀌지 않았으면 0을 반환합니다. 실패하면 -1을 반환합니다.

`waitid()`: 성공하거나, `WNOHANG`을 지정했고 `id`로 지정한 자식의 상태가 아직 바뀌지 않았으면 0을 반환합니다. 실패하면 -1을 반환합니다.

실패하면 이 호출들은 각각 오류를 나타내도록 `errno`를 설정합니다.

## 오류

-   `EAGAIN`

    `id`에 지정한 PID 파일 디스크립터가 논블로킹이고 그것이 가리키는 프로세스가 종료되지 않았습니다.

-   `ECHILD`

    (`wait()`의 경우) 호출한 프로세스에 아직 기다리지 않은 자식이 없습니다.

-   `ECHILD`

    (`waitpid()`나 `waitid()`의 경우) `pid`(`waitpid()`)나 `idtype`과 `id`(`waitid()`)로 지정한 프로세스가 존재하지 않거나 호출한 프로세스의 자식이 아닙니다. (`SIGCHLD`에 대한 동작이 `SIG_IGN`으로 설정되어 있으면 자기 자식에 대해서도 이런 일이 생길 수 있습니다. 스레드에 대한 *Linux 참고 사항* 절도 참고하세요.)

-   `EINTR`

    `WNOHANG`이 설정되지 않았고, 차단되지 않은 시그널이나 `SIGCHLD`가 잡혔습니다. [signal(7)](signal.7.md)을 참고하세요.

-   `EINVAL`

    `options` 인수가 잘못되었습니다.

-   `ESRCH`

    (`wait()`나 `waitpid()`의 경우) `pid`가 `INT_MIN`과 같습니다.

## 표준 준수

SVr4, 4.3BSD, POSIX.1-2001.

## 참고 사항

종료되었지만 아직 기다리지 않은 자식은 "좀비"가 됩니다. 커널은 부모가 나중에 wait를 수행해 자식에 대한 정보를 얻을 수 있도록 좀비 프로세스에 대한 최소한의 정보(PID, 종료 상태, 자원 사용 정보)를 유지합니다. wait를 통해 시스템에서 제거되지 않는 한 좀비는 커널 프로세스 테이블의 슬롯 하나를 차지하며, 이 테이블이 가득 차면 더 이상 프로세스를 만들 수 없습니다. 부모 프로세스가 종료되면 그 "좀비" 자식(있는 경우)은 [init(1)](https://man7.org/linux/man-pages/man1/init.1.html)(또는 [prctl(2)](https://man7.org/linux/man-pages/man2/prctl.2.html) `PR_SET_CHILD_SUBREAPER` 작업으로 정의된 가장 가까운 "서브리퍼(subreaper)" 프로세스)에 입양됩니다. [init(1)](https://man7.org/linux/man-pages/man1/init.1.html)은 자동으로 wait를 수행해 좀비를 제거합니다.

POSIX.1-2001은 `SIGCHLD`의 처리 방식이 `SIG_IGN`으로 설정되었거나 `SIGCHLD`에 `SA_NOCLDWAIT` 플래그가 설정되었으면([sigaction(2)](https://man7.org/linux/man-pages/man2/sigaction.2.html) 참고), 종료된 자식은 좀비가 되지 않으며 `wait()`나 `waitpid()` 호출은 모든 자식이 종료될 때까지 블록된 다음 `errno`를 `ECHILD`로 설정하고 실패한다고 명시합니다. (원래의 POSIX 표준은 `SIGCHLD`를 `SIG_IGN`으로 설정하는 동작을 명시하지 않았습니다. `SIGCHLD`의 기본 처리 방식이 "무시"이더라도, 처리 방식을 명시적으로 `SIG_IGN`으로 설정하면 좀비 프로세스 자식이 다르게 처리된다는 점에 유의하세요.)

Linux 2.6은 POSIX 요구 사항을 따릅니다. 하지만 Linux 2.4(및 그 이전)는 그렇지 않습니다. `SIGCHLD`가 무시되는 동안 `wait()`나 `waitpid()`를 호출하면, 호출은 `SIGCHLD`가 무시되지 않는 것처럼 동작합니다. 즉, 다음 자식이 종료될 때까지 블록된 다음 그 자식의 프로세스 ID와 상태를 반환합니다.

### Linux 참고 사항

Linux 커널에서 커널이 스케줄링하는 스레드는 프로세스와 별개의 구성체가 아닙니다. 스레드는 단지 Linux 고유의 [clone(2)](clone.2.md) 시스템 콜을 사용해 만든 프로세스입니다. 이식 가능한 [pthread_create(3)](https://man7.org/linux/man-pages/man3/pthread_create.3.html) 호출 같은 다른 루틴은 [clone(2)](clone.2.md)을 사용해 구현됩니다. Linux 2.4 이전에는 스레드가 프로세스의 특별한 경우일 뿐이었으므로, 한 스레드는 다른 스레드가 같은 스레드 그룹에 속하더라도 그 스레드의 자식을 기다릴 수 없었습니다. 하지만 POSIX는 그러한 기능을 규정하며, Linux 2.4부터 스레드는 같은 스레드 그룹에 있는 다른 스레드의 자식을 기다릴 수 있고 기본적으로 기다립니다.

다음 Linux 고유 `options`는 [clone(2)](clone.2.md)을 사용해 만든 자식에 사용하기 위한 것입니다. Linux 4.7부터는 `waitid()`에도 사용할 수 있습니다.

-   `__WCLONE`

    "clone" 자식만 기다립니다. 생략하면 "비clone" 자식만 기다립니다. ("clone" 자식은 종료될 때 부모에게 시그널을 전달하지 않거나 `SIGCHLD` 이외의 시그널을 전달하는 자식입니다.) `__WALL`도 지정하면 이 옵션은 무시됩니다.

-   `__WALL`(Linux 2.4부터)

    유형("clone" 또는 "비clone")과 관계없이 모든 자식을 기다립니다.

-   `__WNOTHREAD`(Linux 2.4부터)

    같은 스레드 그룹에 있는 다른 스레드의 자식을 기다리지 않습니다. 이는 Linux 2.4 이전의 기본 동작이었습니다.

Linux 4.7부터 자식이 ptrace되고 있으면 `__WALL` 플래그가 자동으로 적용됩니다.

### C 라이브러리와 커널의 차이

`wait()`는 실제로 (glibc에서) [wait4(2)](https://man7.org/linux/man-pages/man2/wait4.2.html) 호출로 구현된 라이브러리 함수입니다.

일부 아키텍처에는 `waitpid()` 시스템 콜이 없습니다. 대신 이 인터페이스는 [wait4(2)](https://man7.org/linux/man-pages/man2/wait4.2.html)를 호출하는 C 라이브러리 래퍼 함수로 구현됩니다.

원시 `waitid()` 시스템 콜은 `struct rusage *` 타입의 다섯 번째 인수를 받습니다. 이 인수가 NULL이 아니면 [wait4(2)](https://man7.org/linux/man-pages/man2/wait4.2.html)와 같은 방식으로 자식의 자원 사용 정보를 반환하는 데 사용됩니다. 자세한 내용은 [getrusage(2)](https://man7.org/linux/man-pages/man2/getrusage.2.html)를 참고하세요.

## 버그

POSIX.1-2008에 따르면 `waitid()`를 호출하는 애플리케이션은 *infop*가 `siginfo_t` 구조체를 가리키도록(즉, 널이 아닌 포인터가 되도록) 해야 합니다. Linux에서는 *infop*가 NULL이면 `waitid()`가 성공하고 기다린 자식의 프로세스 ID를 반환합니다. 애플리케이션은 일관성이 없고 비표준이며 불필요한 이 기능에 의존하지 않아야 합니다.

## 예제

다음 프로그램은 [fork(2)](fork.2.md)와 `waitpid()`의 사용법을 보여 줍니다. 프로그램은 자식 프로세스를 만듭니다. 프로그램에 명령줄 인수가 제공되지 않으면, 사용자가 자식에게 시그널을 보낼 수 있도록 자식이 [pause(2)](https://man7.org/linux/man-pages/man2/pause.2.html)를 사용해 실행을 중단합니다. 반대로 명령줄 인수가 제공되면, 자식은 명령줄에 제공된 정수를 종료 상태로 사용해 즉시 종료합니다. 부모 프로세스는 `waitpid()`를 사용해 자식을 모니터링하는 루프를 실행하고, 위에서 설명한 W\*() 매크로를 사용해 대기 상태 값을 분석합니다.

다음 셸 세션은 프로그램의 사용법을 보여 줍니다.

```text
$ ./a.out &
Child PID is 32360
[1] 32359
$ kill -STOP 32360
stopped by signal 19
$ kill -CONT 32360
continued
$ kill -TERM 32360
killed by signal 15
[1]+  Done                    ./a.out
$
```

### 프로그램 소스

```c
#include <sys/wait.h>
#include <stdint.h>
#include <stdlib.h>
#include <unistd.h>
#include <stdio.h>

int
main(int argc, char *argv[])
{
    pid_t cpid, w;
    int wstatus;

    cpid = fork();
    if (cpid == -1) {
        perror("fork");
        exit(EXIT_FAILURE);
    }

    if (cpid == 0) {            /* Code executed by child */
        printf("Child PID is %jd\n", (intmax_t) getpid());
        if (argc == 1)
            pause();                    /* Wait for signals */
        _exit(atoi(argv[1]));

    } else {                    /* Code executed by parent */
        do {
            w = waitpid(cpid, &wstatus, WUNTRACED | WCONTINUED);
            if (w == -1) {
                perror("waitpid");
                exit(EXIT_FAILURE);
            }

            if (WIFEXITED(wstatus)) {
                printf("exited, status=%d\n", WEXITSTATUS(wstatus));
            } else if (WIFSIGNALED(wstatus)) {
                printf("killed by signal %d\n", WTERMSIG(wstatus));
            } else if (WIFSTOPPED(wstatus)) {
                printf("stopped by signal %d\n", WSTOPSIG(wstatus));
            } else if (WIFCONTINUED(wstatus)) {
                printf("continued\n");
            }
        } while (!WIFEXITED(wstatus) && !WIFSIGNALED(wstatus));
        exit(EXIT_SUCCESS);
    }
}
```

## 함께 보기

[_exit(2)](https://man7.org/linux/man-pages/man2/_exit.2.html), [clone(2)](clone.2.md), [fork(2)](fork.2.md), [kill(2)](kill.2.md), [ptrace(2)](https://man7.org/linux/man-pages/man2/ptrace.2.html), [sigaction(2)](https://man7.org/linux/man-pages/man2/sigaction.2.html), [signal(2)](https://man7.org/linux/man-pages/man2/signal.2.html), [wait4(2)](https://man7.org/linux/man-pages/man2/wait4.2.html), [pthread_create(3)](https://man7.org/linux/man-pages/man3/pthread_create.3.html), [core(5)](https://man7.org/linux/man-pages/man5/core.5.html), [credentials(7)](credentials.7.md), [signal(7)](signal.7.md)

## 저작권과 라이선스

이 문서는 Linux *man-pages* 프로젝트 릴리스 5.13에 있는 페이지의 한국어 번역입니다. 다음 블록의 처음 두 줄은 페이지 날짜와 원문 주소이며, 나머지는 원문 페이지 머리에 있는 저작권 고지와 라이선스를 적힌 그대로 옮긴 것입니다.

번역본은 같은 조건으로 배포합니다. 2026-12-24에 번역자(Anthropic이 만든 AI 모델 Claude)가 이 페이지를 변경했습니다. troff를 Markdown으로 변환하고 한국어로 번역했습니다.

```text
wait(2) 2021-08-27
https://man7.org/linux/man-pages/man2/wait.2.html

Copyright (c) 1993 by Thomas Koenig <ig25@rz.uni-karlsruhe.de>
and Copyright (c) 2004 by Michael Kerrisk <mtk.manpages@gmail.com>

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

Modified Sat Jul 24 13:30:06 1993 by Rik Faith <faith@cs.unc.edu>
Modified Sun Aug 21 17:42:42 1994 by Rik Faith <faith@cs.unc.edu>
         (Thanks to Koen Holtman <koen@win.tue.nl>)
Modified Wed May 17 15:54:12 1995 by Rik Faith <faith@cs.unc.edu>
          To remove *'s from status in macros (Thanks to Michael Shields).
Modified as suggested by Nick Duffek <nsd@bbc.com>, aeb, 960426
Modified Mon Jun 23 14:09:52 1997 by aeb - add EINTR.
Modified Thu Nov 26 02:12:45 1998 by aeb - add SIGCHLD stuff.
Modified Mon Jul 24 21:37:38 2000 by David A. Wheeler
         <dwheeler@dwheeler.com> - noted thread issues.
Modified 26 Jun 01 by Michael Kerrisk
         Added __WCLONE, __WALL, and __WNOTHREAD descriptions
Modified 2001-09-25, aeb
Modified 26 Jun 01 by Michael Kerrisk, <mtk.manpages@gmail.com>
Updated notes on setting disposition of SIGCHLD to SIG_IGN
2004-11-11, mtk
Added waitid(2); added WCONTINUED and WIFCONTINUED()
Added text on SA_NOCLDSTOP
Updated discussion of SA_NOCLDWAIT to reflect 2.6 behavior
Much other text rewritten
2005-05-10, mtk, __W* flags can't be used with waitid()
2008-07-04, mtk, removed erroneous text about SA_NOCLDSTOP
```
