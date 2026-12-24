<!-- 원문: https://man7.org/linux/man-pages/man2/fork.2.html | Linux (man-pages) 5.13 | 라이선스: 문서별 상이 | 번역 상태: 완료 -->

# fork(2)

## 이름

fork - 자식 프로세스를 만듭니다

## 개요

```c
#include <unistd.h>

pid_t fork(void);
```

## 설명

`fork()`는 호출한 프로세스를 복제해 새 프로세스를 만듭니다. 새 프로세스를 *자식* 프로세스라고 합니다. 호출한 프로세스를 *부모* 프로세스라고 합니다.

자식 프로세스와 부모 프로세스는 별도의 메모리 공간에서 실행됩니다. `fork()` 시점에 두 메모리 공간의 내용은 같습니다. 한 프로세스가 수행하는 메모리 쓰기, 파일 매핑([mmap(2)](mmap.2.md)), 매핑 해제([munmap(2)](mmap.2.md))는 다른 프로세스에 영향을 주지 않습니다.

자식 프로세스는 다음 사항을 제외하면 부모 프로세스의 정확한 복제본입니다.

-   자식은 고유한 자체 프로세스 ID를 가지며, 이 PID는 기존의 어떤 프로세스 그룹([setpgid(2)](https://man7.org/linux/man-pages/man2/setpgid.2.html)) ID나 세션 ID와도 일치하지 않습니다.

-   자식의 부모 프로세스 ID는 부모의 프로세스 ID와 같습니다.

-   자식은 부모의 메모리 잠금([mlock(2)](https://man7.org/linux/man-pages/man2/mlock.2.html), [mlockall(2)](https://man7.org/linux/man-pages/man2/mlockall.2.html))을 상속하지 않습니다.

-   자식의 프로세스 자원 사용량([getrusage(2)](https://man7.org/linux/man-pages/man2/getrusage.2.html))과 CPU 시간 카운터([times(2)](https://man7.org/linux/man-pages/man2/times.2.html))는 0으로 재설정됩니다.

-   자식의 보류 중인 시그널 집합은 처음에 비어 있습니다([sigpending(2)](https://man7.org/linux/man-pages/man2/sigpending.2.html)).

-   자식은 부모의 세마포어 조정값([semop(2)](https://man7.org/linux/man-pages/man2/semop.2.html))을 상속하지 않습니다.

-   자식은 부모의 프로세스 연관 레코드 잠금([fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html))을 상속하지 않습니다. (반면 [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html) 열린 파일 기술 잠금과 [flock(2)](https://man7.org/linux/man-pages/man2/flock.2.html) 잠금은 부모로부터 상속합니다.)

-   자식은 부모의 타이머([setitimer(2)](https://man7.org/linux/man-pages/man2/setitimer.2.html), [alarm(2)](https://man7.org/linux/man-pages/man2/alarm.2.html), [timer_create(2)](https://man7.org/linux/man-pages/man2/timer_create.2.html))를 상속하지 않습니다.

-   자식은 부모의 미완료 비동기 I/O 작업([aio_read(3)](https://man7.org/linux/man-pages/man3/aio_read.3.html), [aio_write(3)](https://man7.org/linux/man-pages/man3/aio_write.3.html))을 상속하지 않으며, 부모의 비동기 I/O 컨텍스트([io_setup(2)](https://man7.org/linux/man-pages/man2/io_setup.2.html) 참고)도 상속하지 않습니다.

앞 목록의 프로세스 속성은 모두 POSIX.1에 명시되어 있습니다. 부모와 자식은 다음 Linux 고유 프로세스 속성에서도 차이가 있습니다.

-   자식은 부모의 디렉터리 변경 알림(dnotify)을 상속하지 않습니다([fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html)의 `F_NOTIFY` 설명 참고).

-   [prctl(2)](https://man7.org/linux/man-pages/man2/prctl.2.html) `PR_SET_PDEATHSIG` 설정이 재설정되므로, 부모가 종료되어도 자식은 시그널을 받지 않습니다.

-   기본 타이머 여유 값은 부모의 현재 타이머 여유 값으로 설정됩니다. [prctl(2)](https://man7.org/linux/man-pages/man2/prctl.2.html)의 `PR_SET_TIMERSLACK` 설명을 참고하세요.

-   [madvise(2)](https://man7.org/linux/man-pages/man2/madvise.2.html) `MADV_DONTFORK` 플래그로 표시된 메모리 매핑은 `fork()`를 거쳐 상속되지 않습니다.

-   [madvise(2)](https://man7.org/linux/man-pages/man2/madvise.2.html) `MADV_WIPEONFORK` 플래그로 표시된 주소 범위의 메모리는 `fork()` 뒤에 자식에서 0으로 채워집니다. (자식의 해당 주소 범위에는 `MADV_WIPEONFORK` 설정이 그대로 유지됩니다.)

-   자식의 종료 시그널은 항상 `SIGCHLD`입니다([clone(2)](clone.2.md) 참고).

-   [ioperm(2)](https://man7.org/linux/man-pages/man2/ioperm.2.html)으로 설정한 포트 접근 권한 비트는 자식이 상속하지 않습니다. 자식은 필요한 비트를 [ioperm(2)](https://man7.org/linux/man-pages/man2/ioperm.2.html)을 사용해 켜야 합니다.

다음 사항도 유의하세요.

-   자식 프로세스는 `fork()`를 호출한 스레드 하나만 가진 상태로 만들어집니다. 뮤텍스, 조건 변수, 그 밖의 pthreads 객체의 상태를 포함해 부모의 전체 가상 주소 공간이 자식에 복제됩니다. 이로 인해 발생할 수 있는 문제를 처리하는 데 [pthread_atfork(3)](https://man7.org/linux/man-pages/man3/pthread_atfork.3.html)가 도움이 될 수 있습니다.

-   멀티스레드 프로그램에서 `fork()`를 한 뒤, 자식은 [execve(2)](execve.2.md)를 호출할 때까지 비동기 시그널 안전 함수([signal-safety(7)](https://man7.org/linux/man-pages/man7/signal-safety.7.html) 참고)만 안전하게 호출할 수 있습니다.

-   자식은 부모의 열린 파일 디스크립터 집합의 사본을 상속합니다. 자식의 각 파일 디스크립터는 부모의 대응하는 파일 디스크립터와 같은 열린 파일 기술([open(2)](open.2.md) 참고)을 가리킵니다. 즉, 두 파일 디스크립터는 열린 파일 상태 플래그, 파일 오프셋, 시그널 기반 I/O 속성([fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html)의 `F_SETOWN`과 `F_SETSIG` 설명 참고)을 공유합니다.

-   자식은 부모의 열린 메시지 큐 디스크립터 집합([mq_overview(7)](https://man7.org/linux/man-pages/man7/mq_overview.7.html) 참고)의 사본을 상속합니다. 자식의 각 파일 디스크립터는 부모의 대응하는 파일 디스크립터와 같은 열린 메시지 큐 기술을 가리킵니다. 즉, 두 파일 디스크립터는 같은 플래그(`mq_flags`)를 공유합니다.

-   자식은 부모의 열린 디렉터리 스트림 집합([opendir(3)](https://man7.org/linux/man-pages/man3/opendir.3.html) 참고)의 사본을 상속합니다. POSIX.1에서는 부모와 자식의 대응하는 디렉터리 스트림이 디렉터리 스트림 위치를 공유*할 수 있다*고 합니다. Linux/glibc에서는 공유하지 않습니다.

## 반환 값

성공하면 부모에게는 자식 프로세스의 PID가, 자식에게는 0이 반환됩니다. 실패하면 부모에게 -1이 반환되고, 자식 프로세스는 만들어지지 않으며, 오류를 나타내도록 `errno`가 설정됩니다.

## 오류

-   `EAGAIN`

    시스템이 부과한 스레드 수 제한에 도달했습니다. 이 오류를 일으킬 수 있는 제한은 여러 가지입니다.

    -   실제 사용자 ID의 프로세스 및 스레드 수를 제한하는 `RLIMIT_NPROC` 소프트 자원 제한([setrlimit(2)](https://man7.org/linux/man-pages/man2/setrlimit.2.html)으로 설정)에 도달했습니다.

    -   커널의 시스템 전체 프로세스 및 스레드 수 제한인 `/proc/sys/kernel/threads-max`에 도달했습니다([proc(5)](proc.5.md) 참고).

    -   최대 PID 수인 `/proc/sys/kernel/pid_max`에 도달했습니다([proc(5)](proc.5.md) 참고). 또는

    -   cgroup "프로세스 수"(PIDs) 컨트롤러가 부과한 PID 제한(`pids.max`)에 도달했습니다.

-   `EAGAIN`

    호출자가 `SCHED_DEADLINE` 스케줄링 정책으로 동작하고 있으며 reset-on-fork 플래그가 설정되어 있지 않습니다. [sched(7)](https://man7.org/linux/man-pages/man7/sched.7.html)를 참고하세요.

-   `ENOMEM`

    메모리가 부족해 `fork()`가 필요한 커널 구조체를 할당하지 못했습니다.

-   `ENOMEM`

    "init" 프로세스가 종료된 PID 네임스페이스에 자식 프로세스를 만들려고 했습니다. [pid_namespaces(7)](https://man7.org/linux/man-pages/man7/pid_namespaces.7.html)를 참고하세요.

-   `ENOSYS`

    이 플랫폼에서는 `fork()`가 지원되지 않습니다(예: 메모리 관리 장치가 없는 하드웨어).

-   `ERESTARTNOINTR`(Linux 2.6.17부터)

    시스템 콜이 시그널에 의해 중단되었으며 다시 시작됩니다. (이는 추적 중에만 볼 수 있습니다.)

## 표준 준수

POSIX.1-2001, POSIX.1-2008, SVr4, 4.3BSD.

## 참고 사항

Linux에서 `fork()`는 쓰기 시 복사(copy-on-write) 페이지를 사용해 구현되므로, 유일한 비용은 부모의 페이지 테이블을 복제하고 자식의 고유한 태스크 구조체를 만드는 데 필요한 시간과 메모리입니다.

### C 라이브러리와 커널의 차이

버전 2.3.3부터 NPTL 스레딩 구현의 일부로 제공되는 glibc `fork()` 래퍼는 커널의 `fork()` 시스템 콜을 호출하는 대신, 전통적인 시스템 콜과 같은 효과를 내는 플래그로 [clone(2)](clone.2.md)을 호출합니다. (`fork()` 호출은 *flags*를 `SIGCHLD`만으로 지정한 [clone(2)](clone.2.md) 호출과 같습니다.) glibc 래퍼는 [pthread_atfork(3)](https://man7.org/linux/man-pages/man3/pthread_atfork.3.html)로 설정된 모든 fork 핸들러를 호출합니다.

## 예제

[pipe(2)](https://man7.org/linux/man-pages/man2/pipe.2.html)와 [wait(2)](wait.2.md)를 참고하세요.

## 함께 보기

[clone(2)](clone.2.md), [execve(2)](execve.2.md), [exit(2)](https://man7.org/linux/man-pages/man2/exit.2.html), [setrlimit(2)](https://man7.org/linux/man-pages/man2/setrlimit.2.html), [unshare(2)](https://man7.org/linux/man-pages/man2/unshare.2.html), [vfork(2)](https://man7.org/linux/man-pages/man2/vfork.2.html), [wait(2)](wait.2.md), [daemon(3)](https://man7.org/linux/man-pages/man3/daemon.3.html), [pthread_atfork(3)](https://man7.org/linux/man-pages/man3/pthread_atfork.3.html), [capabilities(7)](capabilities.7.md), [credentials(7)](credentials.7.md)

## 저작권과 라이선스

이 문서는 Linux *man-pages* 프로젝트 릴리스 5.13에 있는 페이지의 한국어 번역입니다. 다음 블록의 처음 두 줄은 페이지 날짜와 원문 주소이며, 나머지는 원문 페이지 머리에 있는 저작권 고지와 라이선스를 적힌 그대로 옮긴 것입니다.

번역본은 같은 조건으로 배포합니다. 2026-12-24에 번역자(Anthropic이 만든 AI 모델 Claude)가 이 페이지를 변경했습니다. troff를 Markdown으로 변환하고 한국어로 번역했습니다.

```text
fork(2) 2021-03-22
https://man7.org/linux/man-pages/man2/fork.2.html

Copyright (C) 2006 Michael Kerrisk <mtk.manpages@gmail.com>
A few fragments remain from an earlier (1992) page by
Drew Eckhardt (drew@cs.colorado.edu),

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

Modified by Michael Haardt (michael@moria.de)
Modified Sat Jul 24 13:22:07 1993 by Rik Faith (faith@cs.unc.edu)
Modified 21 Aug 1994 by Michael Chastain (mec@shell.portal.com):
  Referenced 'clone(2)'.
Modified 1995-06-10, 1996-04-18, 1999-11-01, 2000-12-24
  by Andries Brouwer (aeb@cwi.nl)
Modified, 27 May 2004, Michael Kerrisk <mtk.manpages@gmail.com>
    Added notes on capability requirements
2006-09-04, Michael Kerrisk
    Greatly expanded, to describe all attributes that differ
parent and child.
```
