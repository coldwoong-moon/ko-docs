<!-- 원문: https://man7.org/linux/man-pages/man7/pipe.7.html | Linux (man-pages) 5.13 | 라이선스: 문서별 상이 | 번역 상태: 완료 -->

# pipe(7)

## 이름

pipe - 파이프와 FIFO의 개요

## 설명

파이프와 FIFO(이름 있는 파이프라고도 함)는 단방향 프로세스 간 통신 채널을 제공합니다. 파이프에는 *읽기 끝*과 *쓰기 끝*이 있습니다. 파이프의 쓰기 끝에 쓴 데이터는 파이프의 읽기 끝에서 읽을 수 있습니다.

파이프는 [pipe(2)](https://man7.org/linux/man-pages/man2/pipe.2.html)를 사용해 만듭니다. 이 호출은 새 파이프를 만들고 두 개의 파일 디스크립터를 반환하는데, 하나는 파이프의 읽기 끝을, 다른 하나는 쓰기 끝을 가리킵니다. 파이프를 사용해 관련된 프로세스 사이에 통신 채널을 만들 수 있습니다. 예제는 [pipe(2)](https://man7.org/linux/man-pages/man2/pipe.2.html)를 참고하세요.

FIFO(First In First Out의 약자)는 파일 시스템 안에 이름이 있으며([mkfifo(3)](https://man7.org/linux/man-pages/man3/mkfifo.3.html)를 사용해 만듦) [open(2)](open.2.md)을 사용해 엽니다. 파일 권한이 허용하면 어떤 프로세스든 FIFO를 열 수 있습니다. 읽기 끝은 `O_RDONLY` 플래그를 사용해 열고, 쓰기 끝은 `O_WRONLY` 플래그를 사용해 엽니다. 자세한 내용은 [fifo(7)](https://man7.org/linux/man-pages/man7/fifo.7.html)를 참고하세요. *참고*: FIFO는 파일 시스템에 경로 이름이 있지만, FIFO에 대한 I/O는 기반 장치(있는 경우)에 대한 작업을 수반하지 않습니다.

### 파이프와 FIFO에 대한 I/O

파이프와 FIFO의 유일한 차이는 만들고 여는 방식입니다. 이 작업이 끝나면 파이프와 FIFO에 대한 I/O는 정확히 같은 의미를 가집니다.

프로세스가 빈 파이프에서 읽으려고 하면 데이터를 사용할 수 있을 때까지 [read(2)](read.2.md)가 블록됩니다. 프로세스가 가득 찬 파이프(아래 참고)에 쓰려고 하면, 쓰기를 완료할 수 있을 만큼 충분한 데이터가 파이프에서 읽힐 때까지 [write(2)](write.2.md)가 블록됩니다. [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html) `F_SETFL` 작업으로 `O_NONBLOCK` 열린 파일 상태 플래그를 활성화하면 논블로킹 I/O를 할 수 있습니다.

파이프가 제공하는 통신 채널은 *바이트 스트림*입니다. 메시지 경계라는 개념이 없습니다.

파이프의 쓰기 끝을 가리키는 모든 파일 디스크립터가 닫혔다면, 파이프에서 [read(2)](read.2.md)를 시도하면 파일 끝을 만나게 됩니다([read(2)](read.2.md)가 0을 반환함). 파이프의 읽기 끝을 가리키는 모든 파일 디스크립터가 닫혔다면, [write(2)](write.2.md)는 호출한 프로세스에 `SIGPIPE` 시그널을 발생시킵니다. 호출한 프로세스가 이 시그널을 무시하고 있으면 [write(2)](write.2.md)는 `EPIPE` 오류로 실패합니다. [pipe(2)](https://man7.org/linux/man-pages/man2/pipe.2.html)와 [fork(2)](fork.2.md)를 사용하는 애플리케이션은 적절한 [close(2)](close.2.md) 호출로 불필요한 중복 파일 디스크립터를 닫아야 합니다. 그래야 파일 끝과 `SIGPIPE`/`EPIPE`가 적절한 때에 전달됩니다.

파이프에는 [lseek(2)](https://man7.org/linux/man-pages/man2/lseek.2.html)를 적용할 수 없습니다.

### 파이프 용량

파이프의 용량은 제한되어 있습니다. 파이프가 가득 차면 `O_NONBLOCK` 플래그의 설정 여부에 따라 [write(2)](write.2.md)가 블록되거나 실패합니다(아래 참고). 파이프 용량의 제한은 구현마다 다릅니다. 애플리케이션은 특정 용량에 의존해서는 안 됩니다. 쓰는 프로세스가 블록된 채로 남지 않도록, 읽는 프로세스가 데이터를 사용할 수 있게 되는 즉시 소비하도록 애플리케이션을 설계해야 합니다.

2.6.11 이전의 Linux 버전에서 파이프의 용량은 시스템 페이지 크기와 같았습니다(예: i386에서 4096바이트). Linux 2.6.11부터 파이프 용량은 16페이지입니다(즉, 페이지 크기가 4096바이트인 시스템에서 65,536바이트). Linux 2.6.35부터 기본 파이프 용량은 16페이지이지만, [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html) `F_GETPIPE_SZ`와 `F_SETPIPE_SZ` 작업을 사용해 용량을 조회하고 설정할 수 있습니다. 자세한 내용은 [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html)를 참고하세요.

다음 [ioctl(2)](https://man7.org/linux/man-pages/man2/ioctl.2.html) 작업은 파이프의 어느 한쪽 끝을 가리키는 파일 디스크립터에 적용할 수 있으며, 파이프에 있는 읽지 않은 바이트 수를 호출의 마지막 인수가 가리키는 `int` 버퍼에 넣습니다.

```text
ioctl(fd, FIONREAD, &nbytes);
```

`FIONREAD` 작업은 어떤 표준에도 명시되어 있지 않지만 많은 구현에서 제공됩니다.

### /proc 파일

Linux에서 다음 파일들은 파이프에 사용할 수 있는 메모리의 양을 제어합니다.

-   `/proc/sys/fs/pipe-max-pages`(Linux 2.6.34에만 있음)

    특권이 없는 사용자(`CAP_SYS_RESOURCE` 기능 권한이 없는 사용자)가 파이프에 설정할 수 있는 용량의 상한(페이지 단위)입니다.

    이 제한의 기본값은 기본 파이프 용량(위 참고)의 16배이며, 하한은 2페이지입니다.

    이 인터페이스는 `/proc/sys/fs/pipe-max-size`로 대체되어 Linux 2.6.35에서 제거되었습니다.

-   `/proc/sys/fs/pipe-max-size`(Linux 2.6.35부터)

    `CAP_SYS_RESOURCE` 기능 권한이 없는 사용자가 설정할 수 있는 개별 파이프의 최대 크기(바이트 단위)입니다. 이 파일에 지정한 값은 편리한 구현을 위해 실제로 사용되는 값을 반영하도록 올림될 수 있습니다. 올림된 값을 확인하려면 값을 지정한 뒤 이 파일의 내용을 출력하세요.

    이 파일의 기본값은 1048576(1MiB)입니다. 이 파일에 지정할 수 있는 최솟값은 시스템 페이지 크기입니다. 페이지 크기보다 작은 제한을 설정하려고 하면 [write(2)](write.2.md)가 `EINVAL` 오류로 실패합니다.

    Linux 4.9부터 이 파일의 값은 새 파이프나 새로 연 FIFO의 기본 용량에 대한 상한으로도 작용합니다.

-   `/proc/sys/fs/pipe-user-pages-hard`(Linux 4.5부터)

    특권이 없는 단일 사용자(즉, `CAP_SYS_RESOURCE`와 `CAP_SYS_ADMIN` 기능 권한이 모두 없는 사용자)가 만들거나 설정한 모든 파이프의 전체 크기(페이지 단위)에 대한 하드 제한입니다. 이 사용자의 파이프 버퍼에 할당된 전체 페이지 수가 이 제한에 도달해 있는 동안에는 새 파이프를 만들려는 시도가 거부되고, 파이프의 용량을 늘리려는 시도도 거부됩니다.

    이 제한의 값이 0이면(기본값) 하드 제한이 적용되지 않습니다.

-   `/proc/sys/fs/pipe-user-pages-soft`(Linux 4.5부터)

    특권이 없는 단일 사용자(즉, `CAP_SYS_RESOURCE`와 `CAP_SYS_ADMIN` 기능 권한이 모두 없는 사용자)가 만들거나 설정한 모든 파이프의 전체 크기(페이지 단위)에 대한 소프트 제한입니다. 이 사용자의 파이프 버퍼에 할당된 전체 페이지 수가 이 제한에 도달해 있는 동안에는 사용자가 만드는 개별 파이프가 1페이지로 제한되고, 파이프의 용량을 늘리려는 시도는 거부됩니다.

    이 제한의 값이 0이면 소프트 제한이 적용되지 않습니다. 이 파일의 기본값은 16384이며, 기본 용량의 파이프를 최대 1024개까지 만들 수 있습니다.

Linux 4.9 이전에는 `pipe-user-pages-soft`와 `pipe-user-pages-hard` 제한의 처리에 영향을 주는 버그가 있었습니다. "버그"를 참고하세요.

### PIPE_BUF

POSIX.1에 따르면 `PIPE_BUF`바이트 미만의 쓰기는 원자적이어야 합니다. 즉, 출력 데이터가 연속된 시퀀스로 파이프에 쓰입니다. `PIPE_BUF`바이트보다 큰 쓰기는 원자적이지 않을 수 있습니다. 커널이 다른 프로세스가 쓴 데이터와 데이터를 섞을 수 있습니다. POSIX.1은 `PIPE_BUF`가 512바이트 이상일 것을 요구합니다. (Linux에서 `PIPE_BUF`는 4096바이트입니다.) 정확한 의미는 파일 디스크립터가 논블로킹(`O_NONBLOCK`)인지, 파이프에 쓰는 프로세스가 여럿인지, 그리고 쓸 바이트 수 *n*에 따라 달라집니다.

-   `O_NONBLOCK` 비활성화, *n* &lt;= `PIPE_BUF`

    *n*바이트가 모두 원자적으로 쓰입니다. *n*바이트를 즉시 쓸 공간이 없으면 [write(2)](write.2.md)가 블록될 수 있습니다.

-   `O_NONBLOCK` 활성화, *n* &lt;= `PIPE_BUF`

    파이프에 *n*바이트를 쓸 공간이 있으면 [write(2)](write.2.md)는 즉시 성공해 *n*바이트를 모두 씁니다. 그렇지 않으면 [write(2)](write.2.md)는 실패하고 `errno`가 `EAGAIN`으로 설정됩니다.

-   `O_NONBLOCK` 비활성화, *n* \> `PIPE_BUF`

    쓰기가 원자적이지 않습니다. [write(2)](write.2.md)에 전달된 데이터가 다른 프로세스의 [write(2)](write.2.md)와 섞일 수 있습니다. [write(2)](write.2.md)는 *n*바이트가 쓰일 때까지 블록됩니다.

-   `O_NONBLOCK` 활성화, *n* \> `PIPE_BUF`

    파이프가 가득 차 있으면 [write(2)](write.2.md)는 실패하고 `errno`가 `EAGAIN`으로 설정됩니다. 그렇지 않으면 1바이트부터 *n*바이트까지 쓰일 수 있으며(즉, "부분 쓰기"가 발생할 수 있으므로 호출자는 [write(2)](write.2.md)의 반환 값을 확인해 실제로 몇 바이트가 쓰였는지 확인해야 함), 이 바이트들은 다른 프로세스의 쓰기와 섞일 수 있습니다.

### 열린 파일 상태 플래그

파이프나 FIFO에 의미 있게 적용할 수 있는 열린 파일 상태 플래그는 `O_NONBLOCK`과 `O_ASYNC`뿐입니다.

파이프의 읽기 끝에 `O_ASYNC` 플래그를 설정하면, 파이프에 새 입력을 사용할 수 있게 될 때 시그널(기본값은 `SIGIO`)이 발생합니다. 시그널을 전달할 대상은 [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html) `F_SETOWN` 명령을 사용해 설정해야 합니다. Linux에서는 커널 2.6부터만 파이프와 FIFO에 `O_ASYNC`가 지원됩니다.

### 이식성 참고 사항

일부 시스템에서는(Linux는 아님) 파이프가 양방향입니다. 즉, 파이프의 양 끝 사이에서 두 방향 모두로 데이터를 전송할 수 있습니다. POSIX.1은 단방향 파이프만 요구합니다. 이식 가능한 애플리케이션은 양방향 파이프 의미에 의존하지 않아야 합니다.

### 버그

Linux 4.9 이전에는 [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html) `F_SETPIPE_SZ` 작업으로 파이프의 용량을 변경할 때 `pipe-user-pages-soft`와 `pipe-user-pages-hard` 제한의 처리에 영향을 주는 버그가 있었습니다.

1.  파이프 용량을 늘릴 때, 소프트 제한과 하드 제한에 대한 검사가 기존 사용량을 기준으로 이루어졌고 늘어난 파이프 용량에 필요한 메모리는 제외되었습니다. 그러면 새로 늘어난 파이프 용량 때문에 사용자가 파이프에 사용하는 전체 메모리가 제한을 (어쩌면 훨씬) 넘을 수 있었습니다. (이는 다음에 설명하는 문제를 일으킬 수도 있었습니다.)

    Linux 4.9부터는 제한 검사에 새 파이프 용량에 필요한 메모리가 포함됩니다.

2.  새 파이프 용량이 기존 파이프 용량보다 작을 때에도 제한 검사가 수행되었습니다. 이 때문에 사용자가 큰 파이프 용량을 설정한 뒤 제한이 낮아지면, 사용자가 더 이상 파이프 용량을 줄일 수 없게 되는 문제가 발생할 수 있었습니다.

    Linux 4.9부터는 파이프의 용량을 늘릴 때만 제한을 검사합니다. 특권이 없는 사용자는 언제나 파이프의 용량을 줄일 수 있습니다.

3.  제한에 대한 집계와 검사가 다음과 같이 이루어졌습니다.

    -   (a) 사용자가 제한을 초과했는지 검사합니다.

    -   (b) 새 파이프 버퍼를 할당합니다.

    -   (c) 새 할당을 제한에 집계합니다.

    여기에는 경쟁 조건이 있었습니다. 여러 프로세스가 동시에 (a) 지점을 통과한 다음 (c) 단계에서야 집계되는 파이프 버퍼를 할당할 수 있어서, 사용자의 파이프 버퍼 할당이 제한을 넘을 수 있었습니다.

    Linux 4.9부터는 할당하기 전에 집계 단계가 수행되며, 제한을 초과하게 되면 작업이 실패합니다.

Linux 4.9 이전에는 커널이 새 파이프 버퍼에 메모리를 할당할 때, 즉 [pipe(2)](https://man7.org/linux/man-pages/man2/pipe.2.html)를 호출할 때와 이전에 열리지 않은 FIFO를 열 때에도 (1)과 (3)에서 설명한 것과 비슷한 버그가 발생할 수 있었습니다.

## 함께 보기

[mkfifo(1)](https://man7.org/linux/man-pages/man1/mkfifo.1.html), [dup(2)](https://man7.org/linux/man-pages/man2/dup.2.html), [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html), [open(2)](open.2.md), [pipe(2)](https://man7.org/linux/man-pages/man2/pipe.2.html), [poll(2)](poll.2.md), [select(2)](select.2.md), [socketpair(2)](https://man7.org/linux/man-pages/man2/socketpair.2.html), [splice(2)](https://man7.org/linux/man-pages/man2/splice.2.html), [stat(2)](https://man7.org/linux/man-pages/man2/stat.2.html), [tee(2)](https://man7.org/linux/man-pages/man2/tee.2.html), [vmsplice(2)](https://man7.org/linux/man-pages/man2/vmsplice.2.html), [mkfifo(3)](https://man7.org/linux/man-pages/man3/mkfifo.3.html), [epoll(7)](epoll.7.md), [fifo(7)](https://man7.org/linux/man-pages/man7/fifo.7.html)

## 저작권과 라이선스

이 문서는 Linux *man-pages* 프로젝트 릴리스 5.13에 있는 페이지의 한국어 번역입니다. 다음 블록의 처음 두 줄은 페이지 날짜와 원문 주소이며, 나머지는 원문 페이지 머리에 있는 저작권 고지와 라이선스를 적힌 그대로 옮긴 것입니다.

번역본은 같은 조건으로 배포합니다. 2026-12-24에 번역자(Anthropic이 만든 AI 모델 Claude)가 이 페이지를 변경했습니다. troff를 Markdown으로 변환하고 한국어로 번역했습니다.

```text
pipe(7) 2021-08-27
https://man7.org/linux/man-pages/man7/pipe.7.html

Copyright (C) 2005 Michael Kerrisk <mtk.manpages@gmail.com>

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
```
