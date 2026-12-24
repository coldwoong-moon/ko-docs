<!-- 원문: https://man7.org/linux/man-pages/man2/read.2.html | Linux (man-pages) 5.13 | 라이선스: 문서별 상이 | 번역 상태: 완료 -->

# read(2)

## 이름

read - 파일 디스크립터에서 읽습니다

## 개요

```c
#include <unistd.h>

ssize_t read(int fd, void *buf, size_t count);
```

## 설명

`read()`는 파일 디스크립터 `fd`에서 최대 `count`바이트를 읽어 `buf`에서 시작하는 버퍼에 넣으려고 시도합니다.

탐색(seek)을 지원하는 파일에서 읽기 작업은 파일 오프셋에서 시작하며, 파일 오프셋은 읽은 바이트 수만큼 증가합니다. 파일 오프셋이 파일 끝이나 그 뒤에 있으면 아무 바이트도 읽지 않고 `read()`는 0을 반환합니다.

`count`가 0이면 `read()`는 아래에 설명된 오류를 감지*할 수도 있습니다*. 오류가 없거나 `read()`가 오류를 확인하지 않는 경우, `count`가 0인 `read()`는 0을 반환하고 다른 효과는 없습니다.

POSIX.1에 따르면 `count`가 `SSIZE_MAX`보다 크면 결과는 구현에서 정의합니다. Linux에서의 상한은 "참고 사항"을 참고하세요.

## 반환 값

성공하면 읽은 바이트 수가 반환되고(0은 파일 끝을 나타냄), 파일 위치가 이 수만큼 앞으로 이동합니다. 이 수가 요청한 바이트 수보다 작아도 오류가 아닙니다. 예를 들어 지금 당장 실제로 사용 가능한 바이트가 더 적거나(파일 끝에 가까웠거나, 파이프나 터미널에서 읽고 있기 때문일 수 있음) `read()`가 시그널에 의해 중단되었기 때문에 이런 일이 발생할 수 있습니다. "참고 사항"도 참고하세요.

오류가 발생하면 -1이 반환되고, 오류를 나타내도록 `errno`가 설정됩니다. 이 경우 파일 위치(있는 경우)가 변경되는지는 명시되어 있지 않습니다.

## 오류

-   `EAGAIN`

    파일 디스크립터 `fd`가 소켓이 아닌 파일을 가리키고 논블로킹(`O_NONBLOCK`)으로 표시되어 있으며, 읽기가 블록될 상황입니다. `O_NONBLOCK` 플래그에 대한 자세한 내용은 [open(2)](open.2.md)을 참고하세요.

-   `EAGAIN` 또는 `EWOULDBLOCK`

    파일 디스크립터 `fd`가 소켓을 가리키고 논블로킹(`O_NONBLOCK`)으로 표시되어 있으며, 읽기가 블록될 상황입니다. POSIX.1-2001은 이 경우 두 오류 중 어느 것이든 반환할 수 있게 허용하며 이 상수들의 값이 같을 것을 요구하지 않으므로, 이식 가능한 애플리케이션은 두 가능성을 모두 확인해야 합니다.

-   `EBADF`

    `fd`가 유효한 파일 디스크립터가 아니거나 읽기용으로 열려 있지 않습니다.

-   `EFAULT`

    `buf`가 접근 가능한 주소 공간 밖에 있습니다.

-   `EINTR`

    데이터를 읽기 전에 호출이 시그널에 의해 중단되었습니다. [signal(7)](signal.7.md)을 참고하세요.

-   `EINVAL`

    `fd`가 읽기에 적합하지 않은 객체에 연결되어 있습니다. 또는 파일이 `O_DIRECT` 플래그로 열렸고, `buf`에 지정한 주소, `count`에 지정한 값, 파일 오프셋 중 하나가 적절히 정렬되어 있지 않습니다.

-   `EINVAL`

    `fd`가 [timerfd_create(2)](https://man7.org/linux/man-pages/man2/timerfd_create.2.html) 호출로 만들어졌으며 `read()`에 잘못된 크기의 버퍼가 전달되었습니다. 자세한 내용은 [timerfd_create(2)](https://man7.org/linux/man-pages/man2/timerfd_create.2.html)를 참고하세요.

-   `EIO`

    I/O 오류입니다. 예를 들어 프로세스가 백그라운드 프로세스 그룹에 있으면서 제어 터미널에서 읽으려 하고, `SIGTTIN`을 무시하거나 차단하고 있거나 프로세스 그룹이 고아 상태일 때 발생합니다. 디스크나 테이프에서 읽는 동안 저수준 I/O 오류가 있을 때에도 발생할 수 있습니다. 네트워크 파일 시스템에서 `EIO`가 발생하는 또 다른 가능한 원인은 파일 디스크립터에 걸려 있던 권고 잠금을 잃은 경우입니다. 자세한 내용은 [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html)의 *Lost locks* 절을 참고하세요.

-   `EISDIR`

    `fd`가 디렉터리를 가리킵니다.

`fd`에 연결된 객체에 따라 다른 오류가 발생할 수 있습니다.

## 표준 준수

SVr4, 4.3BSD, POSIX.1-2001.

## 참고 사항

`size_t`와 `ssize_t` 타입은 각각 POSIX.1에서 명시한 부호 없는 정수 데이터 타입과 부호 있는 정수 데이터 타입입니다.

Linux에서 `read()`(및 비슷한 시스템 콜)는 최대 0x7ffff000(2,147,479,552)바이트를 전송하고 실제로 전송한 바이트 수를 반환합니다. (이는 32비트와 64비트 시스템 모두에 해당합니다.)

NFS 파일 시스템에서 적은 양의 데이터를 읽으면 처음 한 번만 타임스탬프가 업데이트되고, 후속 호출은 그렇게 하지 않을 수 있습니다. 이는 클라이언트 측 속성 캐싱 때문입니다. 전부는 아니더라도 대부분의 NFS 클라이언트는 `st_atime`(마지막 파일 접근 시각) 업데이트를 서버에 맡기며, 클라이언트의 캐시로 처리된 클라이언트 측 읽기는 서버 측 읽기가 없으므로 서버에서 `st_atime` 업데이트를 일으키지 않습니다. 클라이언트 측 속성 캐싱을 비활성화하면 UNIX 의미를 얻을 수 있지만, 대부분의 상황에서 이는 서버 부하를 크게 늘리고 성능을 떨어뜨립니다.

## 버그

POSIX.1-2008/SUSv4 XSI 2.9.7절("Thread Interactions with Regular File Operations")에 따르면 다음과 같습니다.

다음 함수는 모두 일반 파일이나 심볼릭 링크에 대해 동작할 때 POSIX.1-2008에 명시된 효과에 관해 서로에 대해 원자적이어야 한다. ...

그 뒤에 나열된 API에는 `read()`와 [readv(2)](https://man7.org/linux/man-pages/man2/readv.2.html)가 있습니다. 그리고 스레드(및 프로세스) 사이에서 원자적이어야 하는 효과에는 파일 오프셋 업데이트가 있습니다. 하지만 3.14 이전 버전의 Linux에서는 그렇지 않았습니다. 열린 파일 기술([open(2)](open.2.md) 참고)을 공유하는 두 프로세스가 동시에 `read()`(또는 [readv(2)](https://man7.org/linux/man-pages/man2/readv.2.html))를 수행하면, I/O 작업이 파일 오프셋 업데이트에 관해 원자적이지 않아서 두 프로세스의 읽기가 얻는 데이터 블록이 (잘못) 겹칠 수 있었습니다. 이 문제는 Linux 3.14에서 수정되었습니다.

## 함께 보기

[close(2)](close.2.md), [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html), [ioctl(2)](https://man7.org/linux/man-pages/man2/ioctl.2.html), [lseek(2)](https://man7.org/linux/man-pages/man2/lseek.2.html), [open(2)](open.2.md), [pread(2)](https://man7.org/linux/man-pages/man2/pread.2.html), [readdir(2)](https://man7.org/linux/man-pages/man2/readdir.2.html), [readlink(2)](https://man7.org/linux/man-pages/man2/readlink.2.html), [readv(2)](https://man7.org/linux/man-pages/man2/readv.2.html), [select(2)](select.2.md), [write(2)](write.2.md), [fread(3)](https://man7.org/linux/man-pages/man3/fread.3.html)

## 저작권과 라이선스

이 문서는 Linux *man-pages* 프로젝트 릴리스 5.13에 있는 페이지의 한국어 번역입니다. 다음 블록의 처음 두 줄은 페이지 날짜와 원문 주소이며, 나머지는 원문 페이지 머리에 있는 저작권 고지와 라이선스를 적힌 그대로 옮긴 것입니다.

번역본은 같은 조건으로 배포합니다. 2026-12-24에 번역자(Anthropic이 만든 AI 모델 Claude)가 이 페이지를 변경했습니다. troff를 Markdown으로 변환하고 한국어로 번역했습니다.

```text
read(2) 2021-03-22
https://man7.org/linux/man-pages/man2/read.2.html

This manpage is Copyright (C) 1992 Drew Eckhardt;
 and Copyright (C) 1993 Michael Haardt, Ian Jackson.
 and Copyright (C) 2009-2015 Michael Kerrisk, <mtk.manpages.gmail.com>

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

Modified Sat Jul 24 00:06:00 1993 by Rik Faith <faith@cs.unc.edu>
Modified Wed Jan 17 16:02:32 1996 by Michael Haardt
  <michael@cantor.informatik.rwth-aachen.de>
Modified Thu Apr 11 19:26:35 1996 by Andries Brouwer <aeb@cwi.nl>
Modified Sun Jul 21 18:59:33 1996 by Andries Brouwer <aeb@cwi.nl>
Modified Fri Jan 31 16:47:33 1997 by Eric S. Raymond <esr@thyrsus.com>
Modified Sat Jul 12 20:45:39 1997 by Michael Haardt
  <michael@cantor.informatik.rwth-aachen.de>
```
