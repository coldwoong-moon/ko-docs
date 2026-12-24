<!-- 원문: https://man7.org/linux/man-pages/man2/poll.2.html | Linux (man-pages) 5.13 | 라이선스: 문서별 상이 | 번역 상태: 완료 -->

# poll(2)

## 이름

poll, ppoll - 파일 디스크립터에서 이벤트를 기다립니다

## 개요

```c
#include <poll.h>

int poll(struct pollfd *fds, nfds_t nfds, int timeout);

#define _GNU_SOURCE         /* See feature_test_macros(7) */
#include <poll.h>

int ppoll(struct pollfd *fds, nfds_t nfds,
          const struct timespec *tmo_p, const sigset_t *sigmask);
```

## 설명

`poll()`은 [select(2)](select.2.md)와 비슷한 작업을 수행합니다. 파일 디스크립터 집합 중 하나가 I/O를 수행할 준비가 될 때까지 기다립니다. Linux 고유의 [epoll(7)](epoll.7.md) API도 비슷한 작업을 수행하지만 `poll()`에 있는 것 이상의 기능을 제공합니다.

모니터링할 파일 디스크립터 집합은 `fds` 인수에 지정하며, 이는 다음 형식의 구조체 배열입니다.

```c
struct pollfd {
    int   fd;         /* file descriptor */
    short events;     /* requested events */
    short revents;    /* returned events */
};
```

호출자는 `nfds`에 `fds` 배열의 항목 수를 지정해야 합니다.

`fd` 필드에는 열린 파일의 파일 디스크립터가 들어 있습니다. 이 필드가 음수이면 대응하는 `events` 필드는 무시되고 `revents` 필드는 0을 반환합니다. (이를 이용하면 단일 `poll()` 호출에서 파일 디스크립터를 쉽게 무시할 수 있습니다. `fd` 필드의 부호를 음수로 바꾸기만 하면 됩니다. 하지만 이 기법으로 파일 디스크립터 0을 무시할 수는 없다는 점에 유의하세요.)

`events` 필드는 입력 매개변수로, 애플리케이션이 파일 디스크립터 `fd`에 대해 관심을 가지는 이벤트를 지정하는 비트 마스크입니다. 이 필드는 0으로 지정할 수 있으며, 이 경우 `revents`에 반환될 수 있는 이벤트는 `POLLHUP`, `POLLERR`, `POLLNVAL`뿐입니다(아래 참고).

`revents` 필드는 출력 매개변수로, 커널이 실제로 발생한 이벤트로 채웁니다. `revents`에 반환되는 비트에는 `events`에 지정한 비트나 `POLLERR`, `POLLHUP`, `POLLNVAL` 값 중 하나가 포함될 수 있습니다. (이 세 비트는 `events` 필드에서는 의미가 없으며, 해당 조건이 참일 때마다 `revents` 필드에 설정됩니다.)

어떤 파일 디스크립터에서도 요청한 이벤트가 (그리고 오류가) 발생하지 않았다면, `poll()`은 이벤트 중 하나가 발생할 때까지 블록됩니다.

`timeout` 인수는 `poll()`이 파일 디스크립터가 준비되기를 기다리며 블록되어야 하는 밀리초 수를 지정합니다. 호출은 다음 중 하나가 일어날 때까지 블록됩니다.

-   파일 디스크립터가 준비됩니다.

-   호출이 시그널 핸들러에 의해 중단됩니다. 또는

-   시간 제한이 만료됩니다.

`timeout` 간격은 시스템 시계 단위로 올림되며, 커널 스케줄링 지연 때문에 블로킹 간격이 약간 초과될 수 있다는 점에 유의하세요. `timeout`에 음수 값을 지정하면 시간 제한이 무한함을 의미합니다. `timeout`을 0으로 지정하면 준비된 파일 디스크립터가 없더라도 `poll()`이 즉시 반환됩니다.

`events`와 `revents`에 설정되거나 반환될 수 있는 비트는 `<poll.h>`에 정의되어 있습니다.

-   `POLLIN`

    읽을 데이터가 있습니다.

-   `POLLPRI`

    파일 디스크립터에 예외적인 상황이 있습니다. 가능한 경우는 다음과 같습니다.

    -   TCP 소켓에 대역 외 데이터가 있습니다([tcp(7)](tcp.7.md) 참고).

    -   패킷 모드의 의사 터미널 마스터가 슬레이브의 상태 변화를 감지했습니다([ioctl_tty(2)](https://man7.org/linux/man-pages/man2/ioctl_tty.2.html) 참고).

    -   `cgroup.events` 파일이 수정되었습니다([cgroups(7)](cgroups.7.md) 참고).

-   `POLLOUT`

    이제 쓰기가 가능합니다. 단, 소켓이나 파이프의 사용 가능한 공간보다 큰 쓰기는 (`O_NONBLOCK`이 설정되어 있지 않으면) 여전히 블록됩니다.

-   `POLLRDHUP`(Linux 2.6.17부터)

    스트림 소켓의 상대가 연결을 닫았거나 연결의 쓰기 절반을 종료했습니다. 이 정의를 얻으려면 (헤더 파일을 *하나라도* 포함하기 전에) `_GNU_SOURCE` 기능 테스트 매크로를 정의해야 합니다.

-   `POLLERR`

    오류 상황입니다(`revents`에만 반환되고 `events`에서는 무시됨). 이 비트는 파이프의 읽기 끝이 닫혔을 때 쓰기 끝을 가리키는 파일 디스크립터에도 설정됩니다.

-   `POLLHUP`

    연결이 끊어졌습니다(`revents`에만 반환되고 `events`에서는 무시됨). 파이프나 스트림 소켓 같은 채널에서 읽을 때, 이 이벤트는 단지 상대가 채널의 자기 쪽 끝을 닫았음을 나타낸다는 점에 유의하세요. 채널에 남아 있는 데이터가 모두 소비된 뒤에야 채널에 대한 후속 읽기가 0(파일 끝)을 반환합니다.

-   `POLLNVAL`

    잘못된 요청입니다. `fd`가 열려 있지 않습니다(`revents`에만 반환되고 `events`에서는 무시됨).

`_XOPEN_SOURCE`를 정의하고 컴파일하면 다음 비트도 사용할 수 있지만, 위에 나열된 비트 이상의 정보를 전달하지는 않습니다.

-   `POLLRDNORM`

    `POLLIN`과 같습니다.

-   `POLLRDBAND`

    우선순위 대역 데이터를 읽을 수 있습니다(일반적으로 Linux에서는 사용되지 않음).

-   `POLLWRNORM`

    `POLLOUT`과 같습니다.

-   `POLLWRBAND`

    우선순위 데이터를 쓸 수 있습니다.

Linux는 `POLLMSG`도 알고 있지만 사용하지 않습니다.

### ppoll()

`poll()`과 `ppoll()`의 관계는 [select(2)](select.2.md)와 [pselect(2)](select.2.md)의 관계와 비슷합니다. [pselect(2)](select.2.md)와 마찬가지로 `ppoll()`을 사용하면 애플리케이션이 파일 디스크립터가 준비되거나 시그널이 잡힐 때까지 안전하게 기다릴 수 있습니다.

`timeout` 인수의 정밀도 차이를 제외하면, 다음 `ppoll()` 호출은

```c
ready = ppoll(&fds, nfds, tmo_p, &sigmask);
```

다음 호출들을 *원자적으로* 실행하는 것과 거의 같습니다.

```c
sigset_t origmask;
int timeout;

timeout = (tmo_p == NULL) ? -1 :
          (tmo_p->tv_sec * 1000 + tmo_p->tv_nsec / 1000000);
pthread_sigmask(SIG_SETMASK, &sigmask, &origmask);
ready = poll(&fds, nfds, timeout);
pthread_sigmask(SIG_SETMASK, &origmask, NULL);
```

위 코드가 *거의* 같다고 설명한 이유는, `poll()`에서는 음수 `timeout` 값이 무한 시간 제한으로 해석되지만 `*tmo_p`에 표현된 음수 값은 `ppoll()`의 오류를 일으키기 때문입니다.

`ppoll()`이 필요한 이유에 대한 설명은 [pselect(2)](select.2.md)의 설명을 참고하세요.

`sigmask` 인수를 NULL로 지정하면 시그널 마스크를 조작하지 않습니다(따라서 `ppoll()`은 `timeout` 인수의 정밀도에서만 `poll()`과 다릅니다).

`tmo_p` 인수는 `ppoll()`이 블록되는 시간의 상한을 지정합니다. 이 인수는 다음 형식의 구조체에 대한 포인터입니다.

```c
struct timespec {
    long    tv_sec;         /* seconds */
    long    tv_nsec;        /* nanoseconds */
};
```

`tmo_p`를 NULL로 지정하면 `ppoll()`은 무기한 블록될 수 있습니다.

## 반환 값

성공하면 `poll()`은 `revents` 필드가 (이벤트나 오류를 나타내는) 0이 아닌 값으로 설정된 *pollfds* 요소의 수인 음이 아닌 값을 반환합니다. 반환 값 0은 어떤 파일 디스크립터도 준비되기 전에 시스템 콜의 시간 제한이 만료되었음을 나타냅니다.

오류가 발생하면 -1이 반환되고, 오류를 나타내도록 `errno`가 설정됩니다.

## 오류

-   `EFAULT`

    `fds`가 프로세스의 접근 가능한 주소 공간 밖을 가리킵니다. 인수로 전달된 배열이 호출한 프로그램의 주소 공간에 들어 있지 않았습니다.

-   `EINTR`

    요청한 이벤트가 발생하기 전에 시그널이 발생했습니다. [signal(7)](signal.7.md)을 참고하세요.

-   `EINVAL`

    `nfds` 값이 `RLIMIT_NOFILE` 값을 초과합니다.

-   `EINVAL`

    (`ppoll()`) `*ip`에 표현된 시간 제한 값이 잘못되었습니다(음수).

-   `ENOMEM`

    커널 데이터 구조체에 메모리를 할당할 수 없습니다.

## 버전

`poll()` 시스템 콜은 Linux 2.1.23에서 도입되었습니다. 이 시스템 콜이 없는 오래된 커널에서는 glibc `poll()` 래퍼 함수가 [select(2)](select.2.md)를 사용한 에뮬레이션을 제공합니다.

`ppoll()` 시스템 콜은 커널 2.6.16에서 Linux에 추가되었습니다. `ppoll()` 라이브러리 호출은 glibc 2.4에서 추가되었습니다.

## 표준 준수

`poll()`은 POSIX.1-2001과 POSIX.1-2008을 따릅니다. `ppoll()`은 Linux 고유의 것입니다.

## 참고 사항

`poll()`과 `ppoll()`의 동작은 `O_NONBLOCK` 플래그의 영향을 받지 않습니다.

다른 일부 UNIX 시스템에서는 시스템이 커널 내부 자원을 할당하지 못하면 `poll()`이 Linux처럼 `ENOMEM`이 아니라 `EAGAIN` 오류로 실패할 수 있습니다. POSIX는 이 동작을 허용합니다. 이식 가능한 프로그램은 `EINTR`과 마찬가지로 `EAGAIN`을 확인하고 반복하는 것이 좋을 수 있습니다.

일부 구현은 `poll()`의 `timeout`으로 사용할 수 있도록 값이 -1인 비표준 상수 `INFTIM`을 정의합니다. 이 상수는 glibc에서 제공되지 않습니다.

`poll()`이 모니터링하는 파일 디스크립터가 다른 스레드에서 닫히면 일어날 수 있는 일에 대한 설명은 [select(2)](select.2.md)를 참고하세요.

### C 라이브러리와 커널의 차이

Linux `ppoll()` 시스템 콜은 `tmo_p` 인수를 수정합니다. 하지만 glibc 래퍼 함수는 시스템 콜에 전달하는 시간 제한 인수에 지역 변수를 사용해 이 동작을 숨깁니다. 따라서 glibc `ppoll()` 함수는 `tmo_p` 인수를 수정하지 않습니다.

원시 `ppoll()` 시스템 콜에는 `sigmask` 인수의 크기를 바이트 단위로 지정하는 다섯 번째 인수 `size_t sigsetsize`가 있습니다. glibc `ppoll()` 래퍼 함수는 이 인수를 고정 값(`sizeof(kernel_sigset_t)`와 같음)으로 지정합니다. 시그널 집합에 대한 커널과 libc 개념의 차이에 대한 설명은 [sigprocmask(2)](https://man7.org/linux/man-pages/man2/sigprocmask.2.html)를 참고하세요.

## 버그

[select(2)](select.2.md)의 "버그" 절에 있는 잘못된 준비 알림에 대한 설명을 참고하세요.

## 예제

아래 프로그램은 명령줄 인수에 이름이 지정된 각 파일을 열고, 결과로 얻은 파일 디스크립터가 읽을 준비(`POLLIN`)가 되었는지 모니터링합니다. 프로그램은 반복해서 `poll()`을 사용해 파일 디스크립터를 모니터링하고, 반환되면 준비된 파일 디스크립터의 수를 출력합니다. 준비된 각 파일 디스크립터에 대해 프로그램은 다음을 수행합니다.

-   반환된 `revents` 필드를 사람이 읽을 수 있는 형식으로 표시합니다.

-   파일 디스크립터를 읽을 수 있으면 데이터를 일부 읽어 표준 출력에 표시합니다.

-   파일 디스크립터를 읽을 수 없지만 다른 이벤트(아마도 `POLLHUP`)가 발생했으면 파일 디스크립터를 닫습니다.

한 터미널에서 프로그램을 실행해 FIFO를 열도록 한다고 가정합니다.

```text
$ mkfifo myfifo
$ ./poll_input myfifo
```

그런 다음 두 번째 터미널 창에서 쓰기용으로 FIFO를 열고, 데이터를 조금 쓰고, FIFO를 닫습니다.

```text
$ echo aaaaabbbbbccccc > myfifo
```

그러면 프로그램을 실행 중인 터미널에 다음이 표시됩니다.

```text
Opened "myfifo" on fd 3
About to poll()
Ready: 1
  fd=3; events: POLLIN POLLHUP
    read 10 bytes: aaaaabbbbb
About to poll()
Ready: 1
  fd=3; events: POLLIN POLLHUP
    read 6 bytes: ccccc

About to poll()
Ready: 1
  fd=3; events: POLLHUP
    closing fd 3
All file descriptors closed; bye
```

위 출력에서 `poll()`이 세 번 반환된 것을 볼 수 있습니다.

-   첫 번째 반환에서 `revents` 필드에 반환된 비트는 파일 디스크립터를 읽을 수 있음을 나타내는 `POLLIN`과 FIFO의 다른 쪽 끝이 닫혔음을 나타내는 `POLLHUP`이었습니다. 그런 다음 프로그램은 사용 가능한 입력의 일부를 소비했습니다.

-   `poll()`의 두 번째 반환도 `POLLIN`과 `POLLHUP`을 나타냈습니다. 그런 다음 프로그램은 사용 가능한 입력의 나머지를 소비했습니다.

-   마지막 반환에서 `poll()`은 FIFO에 대해 `POLLHUP`만 나타냈으며, 이 시점에 파일 디스크립터가 닫히고 프로그램이 종료되었습니다.

### 프로그램 소스

```c
/* poll_input.c

   Licensed under GNU General Public License v2 or later.
*/
#include <poll.h>
#include <fcntl.h>
#include <sys/types.h>
#include <stdio.h>
#include <stdlib.h>
#include <unistd.h>

#define errExit(msg)    do { perror(msg); exit(EXIT_FAILURE); \
                        } while (0)

int
main(int argc, char *argv[])
{
    int nfds, num_open_fds;
    struct pollfd *pfds;

    if (argc < 2) {
       fprintf(stderr, "Usage: %s file...\n", argv[0]);
       exit(EXIT_FAILURE);
    }

    num_open_fds = nfds = argc - 1;
    pfds = calloc(nfds, sizeof(struct pollfd));
    if (pfds == NULL)
        errExit("malloc");

    /* Open each file on command line, and add it 'pfds' array. */

    for (int j = 0; j < nfds; j++) {
        pfds[j].fd = open(argv[j + 1], O_RDONLY);
        if (pfds[j].fd == -1)
            errExit("open");

        printf("Opened \"%s\" on fd %d\n", argv[j + 1], pfds[j].fd);

        pfds[j].events = POLLIN;
    }

    /* Keep calling poll() as long as at least one file descriptor is
       open. */

    while (num_open_fds > 0) {
        int ready;

        printf("About to poll()\n");
        ready = poll(pfds, nfds, -1);
        if (ready == -1)
            errExit("poll");

        printf("Ready: %d\n", ready);

        /* Deal with array returned by poll(). */

        for (int j = 0; j < nfds; j++) {
            char buf[10];

            if (pfds[j].revents != 0) {
                printf("  fd=%d; events: %s%s%s\n", pfds[j].fd,
                        (pfds[j].revents & POLLIN)  ? "POLLIN "  : "",
                        (pfds[j].revents & POLLHUP) ? "POLLHUP " : "",
                        (pfds[j].revents & POLLERR) ? "POLLERR " : "");

                if (pfds[j].revents & POLLIN) {
                    ssize_t s = read(pfds[j].fd, buf, sizeof(buf));
                    if (s == -1)
                        errExit("read");
                    printf("    read %zd bytes: %.*s\n",
                            s, (int) s, buf);
                } else {                /* POLLERR | POLLHUP */
                    printf("    closing fd %d\n", pfds[j].fd);
                    if (close(pfds[j].fd) == -1)
                        errExit("close");
                    num_open_fds--;
                }
            }
        }
    }

    printf("All file descriptors closed; bye\n");
    exit(EXIT_SUCCESS);
}
```

## 함께 보기

[restart_syscall(2)](https://man7.org/linux/man-pages/man2/restart_syscall.2.html), [select(2)](select.2.md), [select_tut(2)](https://man7.org/linux/man-pages/man2/select_tut.2.html), [epoll(7)](epoll.7.md), [time(7)](time.7.md)

## 저작권과 라이선스

이 문서는 Linux *man-pages* 프로젝트 릴리스 5.13에 있는 페이지의 한국어 번역입니다. 다음 블록의 처음 두 줄은 페이지 날짜와 원문 주소이며, 나머지는 원문 페이지 머리에 있는 저작권 고지와 라이선스를 적힌 그대로 옮긴 것입니다.

번역본은 같은 조건으로 배포합니다. 2026-12-24에 번역자(Anthropic이 만든 AI 모델 Claude)가 이 페이지를 변경했습니다. troff를 Markdown으로 변환하고 한국어로 번역했습니다.

```text
poll(2) 2021-03-22
https://man7.org/linux/man-pages/man2/poll.2.html

Copyright (C) 2006, 2019 Michael Kerrisk <mtk.manpages@gmail.com>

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

Additions from Richard Gooch <rgooch@atnf.CSIRO.AU> and aeb, 971207
2006-03-13, mtk, Added ppoll() + various other rewordings
2006-07-01, mtk, Added POLLRDHUP + various other wording and
formatting changes.
```
