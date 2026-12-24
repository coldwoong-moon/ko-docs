<!-- 원문: https://man7.org/linux/man-pages/man2/kill.2.html | Linux (man-pages) 5.13 | 라이선스: 문서별 상이 | 번역 상태: 완료 -->

# kill(2)

## 이름

kill - 프로세스에 시그널을 보냅니다

## 개요

```c
#include <signal.h>

int kill(pid_t pid, int sig);
```

glibc의 기능 테스트 매크로 요구 사항([feature_test_macros(7)](https://man7.org/linux/man-pages/man7/feature_test_macros.7.html) 참고)은 다음과 같습니다.

`kill()`:

```text
_POSIX_C_SOURCE
```

## 설명

`kill()` 시스템 콜은 임의의 프로세스 그룹이나 프로세스에 임의의 시그널을 보내는 데 사용할 수 있습니다.

`pid`가 양수이면 시그널 `sig`가 `pid`로 지정한 ID를 가진 프로세스에 전송됩니다.

`pid`가 0이면 `sig`가 호출한 프로세스의 프로세스 그룹에 있는 모든 프로세스에 전송됩니다.

`pid`가 -1이면 `sig`가 프로세스 1(`init`)을 제외하고 호출한 프로세스가 시그널을 보낼 권한이 있는 모든 프로세스에 전송됩니다. 단, 아래 내용을 참고하세요.

`pid`가 -1보다 작으면 `sig`가 ID가 `-pid`인 프로세스 그룹의 모든 프로세스에 전송됩니다.

`sig`가 0이면 시그널은 전송되지 않지만 존재 여부와 권한 검사는 그대로 수행됩니다. 이를 사용해 호출자가 시그널을 보낼 수 있는 프로세스 ID나 프로세스 그룹 ID가 존재하는지 확인할 수 있습니다.

프로세스가 시그널을 보낼 권한을 가지려면, 특권이 있거나(Linux에서는 대상 프로세스의 사용자 네임스페이스에서 `CAP_KILL` 기능 권한을 가져야 함) 보내는 프로세스의 실제 또는 유효 사용자 ID가 대상 프로세스의 실제 또는 저장된 set-user-ID와 같아야 합니다. `SIGCONT`의 경우에는 보내는 프로세스와 받는 프로세스가 같은 세션에 속하기만 하면 됩니다. (과거에는 규칙이 달랐습니다. "참고 사항"을 참고하세요.)

## 반환 값

성공하면(시그널이 하나 이상 전송되면) 0이 반환됩니다. 오류가 발생하면 -1이 반환되고, 오류를 나타내도록 `errno`가 설정됩니다.

## 오류

-   `EINVAL`

    잘못된 시그널을 지정했습니다.

-   `EPERM`

    호출한 프로세스에 대상 프로세스 중 어느 것에도 시그널을 보낼 권한이 없습니다.

-   `ESRCH`

    대상 프로세스나 프로세스 그룹이 존재하지 않습니다. 존재하는 프로세스가 좀비, 즉 실행을 종료했지만 아직 [wait(2)](wait.2.md)로 회수되지 않은 프로세스일 수도 있다는 점에 유의하세요.

## 표준 준수

POSIX.1-2001, POSIX.1-2008, SVr4, 4.3BSD.

## 참고 사항

프로세스 ID 1인 `init` 프로세스에 보낼 수 있는 시그널은 `init`이 명시적으로 시그널 핸들러를 설치한 시그널뿐입니다. 이는 시스템이 실수로 중단되지 않도록 하기 위한 것입니다.

POSIX.1은 `kill(-1,sig)`가 구현에서 정의한 일부 시스템 프로세스를 제외하고, 호출한 프로세스가 시그널을 보낼 수 있는 모든 프로세스에 `sig`를 보낼 것을 요구합니다. Linux에서는 프로세스가 자기 자신에게 시그널을 보낼 수 있지만, Linux에서 `kill(-1,sig)` 호출은 호출한 프로세스에 시그널을 보내지 않습니다.

POSIX.1은 프로세스가 자기 자신에게 시그널을 보내고, 보내는 스레드가 그 시그널을 차단하지 않았으며, 다른 어떤 스레드도 그 시그널의 차단을 해제하지 않았거나 [sigwait(3)](https://man7.org/linux/man-pages/man3/sigwait.3.html)에서 기다리고 있지 않다면, `kill()`이 반환되기 전에 차단되지 않은 시그널이 하나 이상 보내는 스레드에 전달되어야 한다고 요구합니다.

### Linux 참고 사항

Linux는 커널 버전에 따라 특권이 없는 프로세스가 다른 프로세스에 시그널을 보내는 데 필요한 권한에 서로 다른 규칙을 적용해 왔습니다. 커널 1.0부터 1.2.2까지는 보내는 쪽의 유효 사용자 ID가 대상의 유효 사용자 ID와 일치하거나, 보내는 쪽의 실제 사용자 ID가 대상의 실제 사용자 ID와 일치하면 시그널을 보낼 수 있었습니다. 커널 1.2.3부터 1.3.77까지는 보내는 쪽의 유효 사용자 ID가 대상의 실제 또는 유효 사용자 ID와 일치하면 시그널을 보낼 수 있었습니다. POSIX.1을 따르는 현재 규칙은 커널 1.3.78에서 채택되었습니다.

## 버그

2.6.7까지의 2.6 커널에는, 프로세스 그룹에 시그널을 보낼 때 호출자가 프로세스 그룹 구성원 *전부*가 아니라 *일부*에 대해서라도 시그널을 보낼 권한이 없으면 `kill()`이 `EPERM` 오류로 실패하는 버그가 있었습니다. 이 오류가 반환되더라도 시그널은 호출자가 시그널을 보낼 권한이 있는 모든 프로세스에 여전히 전달되었습니다.

## 함께 보기

[kill(1)](https://man7.org/linux/man-pages/man1/kill.1.html), [_exit(2)](https://man7.org/linux/man-pages/man2/_exit.2.html), [pidfd_send_signal(2)](https://man7.org/linux/man-pages/man2/pidfd_send_signal.2.html), [signal(2)](https://man7.org/linux/man-pages/man2/signal.2.html), [tkill(2)](https://man7.org/linux/man-pages/man2/tkill.2.html), [exit(3)](https://man7.org/linux/man-pages/man3/exit.3.html), [killpg(3)](https://man7.org/linux/man-pages/man3/killpg.3.html), [sigqueue(3)](https://man7.org/linux/man-pages/man3/sigqueue.3.html), [capabilities(7)](capabilities.7.md), [credentials(7)](credentials.7.md), [signal(7)](signal.7.md)

## 저작권과 라이선스

이 문서는 Linux *man-pages* 프로젝트 릴리스 5.13에 있는 페이지의 한국어 번역입니다. 다음 블록의 처음 두 줄은 페이지 날짜와 원문 주소이며, 나머지는 원문 페이지 머리에 있는 저작권 고지와 라이선스를 적힌 그대로 옮긴 것입니다.

번역본은 같은 조건으로 배포합니다. 2026-12-24에 번역자(Anthropic이 만든 AI 모델 Claude)가 이 페이지를 변경했습니다. troff를 Markdown으로 변환하고 한국어로 번역했습니다.

```text
kill(2) 2021-03-22
https://man7.org/linux/man-pages/man2/kill.2.html

Copyright (c) 1992 Drew Eckhardt (drew@cs.colorado.edu), March 28, 1992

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

Modified by Michael Haardt <michael@moria.de>
Modified by Thomas Koenig <ig25@rz.uni-karlsruhe.de>
Modified 1993-07-23 by Rik Faith <faith@cs.unc.edu>
Modified 1993-07-25 by Rik Faith <faith@cs.unc.edu>
Modified 1995-11-01 by Michael Haardt
 <michael@cantor.informatik.rwth-aachen.de>
Modified 1996-04-14 by Andries Brouwer <aeb@cwi.nl>
 [added some polishing contributed by Mike Battersby <mib@deakin.edu.au>]
Modified 1996-07-21 by Andries Brouwer <aeb@cwi.nl>
Modified 1997-01-17 by Andries Brouwer <aeb@cwi.nl>
Modified 2001-12-18 by Andries Brouwer <aeb@cwi.nl>
Modified 2002-07-24 by Michael Kerrisk <mtk.manpages@gmail.com>
Added note on historical rules enforced when an unprivileged process
sends a signal.
Modified 2004-06-16 by Michael Kerrisk <mtk.manpages@gmail.com>
    Added note on CAP_KILL
Modified 2004-06-24 by aeb
Modified, 2004-11-30, after idea from emmanuel.colbus@ensimag.imag.fr
```
