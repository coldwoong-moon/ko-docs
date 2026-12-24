<!-- 원문: https://man7.org/linux/man-pages/man2/write.2.html | Linux (man-pages) 5.13 | 라이선스: 문서별 상이 | 번역 상태: 완료 -->

# write(2)

## 이름

write - 파일 디스크립터에 씁니다

## 개요

```c
#include <unistd.h>

ssize_t write(int fd, const void *buf, size_t count);
```

## 설명

`write()`는 `buf`에서 시작하는 버퍼에서 최대 `count`바이트를 파일 디스크립터 `fd`가 가리키는 파일에 씁니다.

예를 들어 기반 물리 매체에 공간이 충분하지 않거나, `RLIMIT_FSIZE` 자원 제한에 걸리거나([setrlimit(2)](https://man7.org/linux/man-pages/man2/setrlimit.2.html) 참고), `count`바이트보다 적게 쓴 뒤 호출이 시그널 핸들러에 의해 중단되면, 쓴 바이트 수가 `count`보다 적을 수 있습니다. ([pipe(7)](pipe.7.md)도 참고하세요.)

탐색 가능한 파일(즉, [lseek(2)](https://man7.org/linux/man-pages/man2/lseek.2.html)를 적용할 수 있는 파일. 예: 일반 파일)에서 쓰기는 파일 오프셋에서 이루어지며, 파일 오프셋은 실제로 쓴 바이트 수만큼 증가합니다. 파일을 `O_APPEND`로 [open(2)](open.2.md)했다면, 쓰기 전에 파일 오프셋이 먼저 파일 끝으로 설정됩니다. 파일 오프셋 조정과 쓰기 작업은 하나의 원자적 단계로 수행됩니다.

POSIX는 `write()`가 반환된 뒤에 일어났음을 증명할 수 있는 [read(2)](read.2.md)가 새 데이터를 반환할 것을 요구합니다. 모든 파일 시스템이 POSIX를 따르는 것은 아니라는 점에 유의하세요.

POSIX.1에 따르면 `count`가 `SSIZE_MAX`보다 크면 결과는 구현에서 정의합니다. Linux에서의 상한은 "참고 사항"을 참고하세요.

## 반환 값

성공하면 쓴 바이트 수가 반환됩니다. 오류가 발생하면 -1이 반환되고, 오류를 나타내도록 `errno`가 설정됩니다.

성공한 `write()`가 `count`바이트보다 적게 전송할 수 있다는 점에 유의하세요. 이러한 부분 쓰기는 여러 이유로 발생할 수 있습니다. 예를 들어 요청한 바이트를 모두 쓸 만큼 디스크 장치에 공간이 충분하지 않았거나, 소켓이나 파이프 등에 대한 블록된 `write()`가 요청한 바이트를 일부만 전송한 상태에서 시그널 핸들러에 의해 중단되었기 때문일 수 있습니다. 부분 쓰기가 발생하면 호출자는 `write()`를 다시 호출해 나머지 바이트를 전송할 수 있습니다. 후속 호출은 바이트를 더 전송하거나 오류를 일으킬 수 있습니다(예: 디스크가 이제 가득 찬 경우).

`count`가 0이고 `fd`가 일반 파일을 가리키면, 아래 오류 중 하나가 감지된 경우 `write()`가 실패 상태를 반환할 수 있습니다. 오류가 감지되지 않거나 오류 감지를 수행하지 않으면, 다른 효과 없이 0이 반환됩니다. `count`가 0이고 `fd`가 일반 파일이 아닌 파일을 가리키면 결과는 명시되어 있지 않습니다.

## 오류

-   `EAGAIN`

    파일 디스크립터 `fd`가 소켓이 아닌 파일을 가리키고 논블로킹(`O_NONBLOCK`)으로 표시되어 있으며, 쓰기가 블록될 상황입니다. `O_NONBLOCK` 플래그에 대한 자세한 내용은 [open(2)](open.2.md)을 참고하세요.

-   `EAGAIN` 또는 `EWOULDBLOCK`

    파일 디스크립터 `fd`가 소켓을 가리키고 논블로킹(`O_NONBLOCK`)으로 표시되어 있으며, 쓰기가 블록될 상황입니다. POSIX.1-2001은 이 경우 두 오류 중 어느 것이든 반환할 수 있게 허용하며 이 상수들의 값이 같을 것을 요구하지 않으므로, 이식 가능한 애플리케이션은 두 가능성을 모두 확인해야 합니다.

-   `EBADF`

    `fd`가 유효한 파일 디스크립터가 아니거나 쓰기용으로 열려 있지 않습니다.

-   `EDESTADDRREQ`

    `fd`가 [connect(2)](https://man7.org/linux/man-pages/man2/connect.2.html)를 사용해 상대 주소를 설정하지 않은 데이터그램 소켓을 가리킵니다.

-   `EDQUOT`

    `fd`가 가리키는 파일이 들어 있는 파일 시스템에서 사용자의 디스크 블록 할당량이 소진되었습니다.

-   `EFAULT`

    `buf`가 접근 가능한 주소 공간 밖에 있습니다.

-   `EFBIG`

    구현에서 정의한 최대 파일 크기나 프로세스의 파일 크기 제한을 초과하는 파일을 쓰려고 했거나, 허용된 최대 오프셋을 지난 위치에 쓰려고 했습니다.

-   `EINTR`

    데이터를 쓰기 전에 호출이 시그널에 의해 중단되었습니다. [signal(7)](signal.7.md)을 참고하세요.

-   `EINVAL`

    `fd`가 쓰기에 적합하지 않은 객체에 연결되어 있습니다. 또는 파일이 `O_DIRECT` 플래그로 열렸고, `buf`에 지정한 주소, `count`에 지정한 값, 파일 오프셋 중 하나가 적절히 정렬되어 있지 않습니다.

-   `EIO`

    아이노드를 수정하는 동안 저수준 I/O 오류가 발생했습니다. 이 오류는 이전 `write()`가 쓴 데이터의 후기록(write-back)과 관련된 것일 수 있으며, 그 `write()`는 같은 파일의 다른 파일 디스크립터에 대해 호출되었을 수도 있습니다. Linux 4.13부터 후기록 오류는 후속 `write()` 요청에서 보고될 *수 있으며*, 후속 [fsync(2)](https://man7.org/linux/man-pages/man2/fsync.2.html)에서는 (`write()`에서도 보고되었는지와 관계없이) *반드시* 보고된다는 것이 보장됩니다. 네트워크 파일 시스템에서 `EIO`가 발생하는 또 다른 원인은 파일 디스크립터에 걸려 있던 권고 잠금을 잃은 경우입니다. 자세한 내용은 [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html)의 *Lost locks* 절을 참고하세요.

-   `ENOSPC`

    `fd`가 가리키는 파일이 들어 있는 장치에 데이터를 넣을 공간이 없습니다.

-   `EPERM`

    파일 봉인(seal)에 의해 작업이 금지되었습니다. [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html)을 참고하세요.

-   `EPIPE`

    `fd`가 읽기 끝이 닫힌 파이프나 소켓에 연결되어 있습니다. 이 경우 쓰는 프로세스는 `SIGPIPE` 시그널도 받습니다. (따라서 쓰기의 반환 값은 프로그램이 이 시그널을 잡거나 차단하거나 무시하는 경우에만 볼 수 있습니다.)

`fd`에 연결된 객체에 따라 다른 오류가 발생할 수 있습니다.

## 표준 준수

SVr4, 4.3BSD, POSIX.1-2001.

SVr4에서는 데이터를 쓰기 전뿐 아니라 어느 시점에서든 쓰기가 중단되어 `EINTR`을 반환할 수 있습니다.

## 참고 사항

`size_t`와 `ssize_t` 타입은 각각 POSIX.1에서 명시한 부호 없는 정수 데이터 타입과 부호 있는 정수 데이터 타입입니다.

`write()`가 성공적으로 반환되었다고 해서 데이터가 디스크에 기록되었다는 보장은 없습니다. NFS를 포함한 일부 파일 시스템에서는 데이터를 위한 공간이 성공적으로 예약되었다는 것조차 보장하지 않습니다. 이 경우 일부 오류는 이후의 `write()`, [fsync(2)](https://man7.org/linux/man-pages/man2/fsync.2.html), 심지어 [close(2)](close.2.md)까지 지연될 수 있습니다. 확실히 하는 유일한 방법은 모든 데이터를 쓴 뒤 [fsync(2)](https://man7.org/linux/man-pages/man2/fsync.2.html)를 호출하는 것입니다.

바이트를 하나도 쓰기 전에 `write()`가 시그널 핸들러에 의해 중단되면 호출은 `EINTR` 오류로 실패합니다. 1바이트 이상 쓴 뒤에 중단되면 호출은 성공하고 쓴 바이트 수를 반환합니다.

Linux에서 `write()`(및 비슷한 시스템 콜)는 최대 0x7ffff000(2,147,479,552)바이트를 전송하고 실제로 전송한 바이트 수를 반환합니다. (이는 32비트와 64비트 시스템 모두에 해당합니다.)

직접 I/O를 사용해 `write()`를 수행할 때 오류가 반환되었다고 해서 전체 쓰기가 실패했다는 뜻은 아닙니다. 데이터의 일부가 쓰였을 수 있으며, `write()`를 시도한 파일 오프셋의 데이터는 일관성이 없는 것으로 간주해야 합니다.

## 버그

POSIX.1-2008/SUSv4 XSI 2.9.7절("Thread Interactions with Regular File Operations")에 따르면 다음과 같습니다.

다음 함수는 모두 일반 파일이나 심볼릭 링크에 대해 동작할 때 POSIX.1-2008에 명시된 효과에 관해 서로에 대해 원자적이어야 한다. ...

그 뒤에 나열된 API에는 `write()`와 [writev(2)](https://man7.org/linux/man-pages/man2/writev.2.html)가 있습니다. 그리고 스레드(및 프로세스) 사이에서 원자적이어야 하는 효과에는 파일 오프셋 업데이트가 있습니다. 하지만 3.14 이전 버전의 Linux에서는 그렇지 않았습니다. 열린 파일 기술([open(2)](open.2.md) 참고)을 공유하는 두 프로세스가 동시에 `write()`(또는 [writev(2)](https://man7.org/linux/man-pages/man2/writev.2.html))를 수행하면, I/O 작업이 파일 오프셋 업데이트에 관해 원자적이지 않아서 두 프로세스가 출력하는 데이터 블록이 (잘못) 겹칠 수 있었습니다. 이 문제는 Linux 3.14에서 수정되었습니다.

## 함께 보기

[close(2)](close.2.md), [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html), [fsync(2)](https://man7.org/linux/man-pages/man2/fsync.2.html), [ioctl(2)](https://man7.org/linux/man-pages/man2/ioctl.2.html), [lseek(2)](https://man7.org/linux/man-pages/man2/lseek.2.html), [open(2)](open.2.md), [pwrite(2)](https://man7.org/linux/man-pages/man2/pwrite.2.html), [read(2)](read.2.md), [select(2)](select.2.md), [writev(2)](https://man7.org/linux/man-pages/man2/writev.2.html), [fwrite(3)](https://man7.org/linux/man-pages/man3/fwrite.3.html)

## 저작권과 라이선스

이 문서는 Linux *man-pages* 프로젝트 릴리스 5.13에 있는 페이지의 한국어 번역입니다. 다음 블록의 처음 두 줄은 페이지 날짜와 원문 주소이며, 나머지는 원문 페이지 머리에 있는 저작권 고지와 라이선스를 적힌 그대로 옮긴 것입니다.

번역본은 같은 조건으로 배포합니다. 2026-12-24에 번역자(Anthropic이 만든 AI 모델 Claude)가 이 페이지를 변경했습니다. troff를 Markdown으로 변환하고 한국어로 번역했습니다.

```text
write(2) 2021-03-22
https://man7.org/linux/man-pages/man2/write.2.html

This manpage is Copyright (C) 1992 Drew Eckhardt;
            and Copyright (C) 1993 Michael Haardt, Ian Jackson.
and Copyright (C) 2007 Michael Kerrisk <mtk.manpages@gmail.com>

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

Modified Sat Jul 24 13:35:59 1993 by Rik Faith <faith@cs.unc.edu>
Modified Sun Nov 28 17:19:01 1993 by Rik Faith <faith@cs.unc.edu>
Modified Sat Jan 13 12:58:08 1996 by Michael Haardt
  <michael@cantor.informatik.rwth-aachen.de>
Modified Sun Jul 21 18:59:33 1996 by Andries Brouwer <aeb@cwi.nl>
2001-12-13 added remark by Zack Weinberg
2007-06-18 mtk:
           Added details about seekable files and file offset.
Noted that write() may write less than 'count' bytes, and
gave some examples of why this might occur.
Noted what happens if write() is interrupted by a signal.
```
