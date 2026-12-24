<!-- 원문: https://man7.org/linux/man-pages/man2/close.2.html | Linux (man-pages) 5.13 | 라이선스: 문서별 상이 | 번역 상태: 완료 -->

# close(2)

## 이름

close - 파일 디스크립터를 닫습니다

## 개요

```c
#include <unistd.h>

int close(int fd);
```

## 설명

`close()`는 파일 디스크립터를 닫아 더 이상 어떤 파일도 가리키지 않고 재사용될 수 있게 합니다. 연관된 파일에 걸려 있고 프로세스가 소유한 모든 레코드 잠금([fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html) 참고)은 (잠금을 얻는 데 사용한 파일 디스크립터와 관계없이) 제거됩니다.

`fd`가 기반 열린 파일 기술([open(2)](open.2.md) 참고)을 가리키는 마지막 파일 디스크립터이면 열린 파일 기술과 연관된 자원이 해제됩니다. 파일 디스크립터가 [unlink(2)](https://man7.org/linux/man-pages/man2/unlink.2.html)로 제거된 파일에 대한 마지막 참조였다면 파일이 삭제됩니다.

## 반환 값

`close()`는 성공하면 0을 반환합니다. 오류가 발생하면 -1이 반환되고, 오류를 나타내도록 `errno`가 설정됩니다.

## 오류

-   `EBADF`

    `fd`가 유효한 열린 파일 디스크립터가 아닙니다.

-   `EINTR`

    `close()` 호출이 시그널에 의해 중단되었습니다. [signal(7)](signal.7.md)을 참고하세요.

-   `EIO`

    I/O 오류가 발생했습니다.

-   `ENOSPC`, `EDQUOT`

    NFS에서 이 오류들은 일반적으로 사용 가능한 저장 공간을 초과한 첫 번째 쓰기에 대해 보고되지 않고, 그 뒤의 [write(2)](write.2.md), [fsync(2)](https://man7.org/linux/man-pages/man2/fsync.2.html), `close()`에 대해 보고됩니다.

오류가 발생한 뒤 `close()`를 다시 시도하면 안 되는 이유에 대한 설명은 "참고 사항"을 참고하세요.

## 표준 준수

POSIX.1-2001, POSIX.1-2008, SVr4, 4.3BSD.

## 참고 사항

커널은 버퍼 캐시를 사용해 쓰기를 지연하므로, 성공적으로 닫았다고 해서 데이터가 디스크에 성공적으로 저장되었다고 보장할 수 없습니다. 일반적으로 파일 시스템은 파일이 닫힐 때 버퍼를 플러시하지 않습니다. 데이터가 기반 디스크에 물리적으로 저장되었는지 확실히 해야 한다면 [fsync(2)](https://man7.org/linux/man-pages/man2/fsync.2.html)를 사용하세요. (이 시점에는 디스크 하드웨어에 따라 달라집니다.)

close-on-exec 파일 디스크립터 플래그를 사용하면 [execve(2)](execve.2.md)가 성공했을 때 파일 디스크립터가 자동으로 닫히게 할 수 있습니다. 자세한 내용은 [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html)을 참고하세요.

### 멀티스레드 프로세스와 close()

같은 프로세스의 다른 스레드가 시스템 콜에서 파일 디스크립터를 사용하고 있을 수 있는 동안 그 파일 디스크립터를 닫는 것은 현명하지 않을 것입니다. 파일 디스크립터는 재사용될 수 있으므로, 의도하지 않은 부작용을 일으킬 수 있는 알아채기 어려운 경쟁 조건이 있습니다.

또한 두 스레드가 같은 파일 디스크립터에 대해 작업을 수행하는 다음 시나리오를 생각해 보세요.

1.  한 스레드가 파일 디스크립터에 대한 I/O 시스템 콜에서 블록되어 있습니다. 예를 들어 이미 가득 찬 파이프에 [write(2)](write.2.md)를 하려고 하거나, 현재 사용 가능한 데이터가 없는 스트림 소켓에서 [read(2)](read.2.md)를 하려고 합니다.

2.  다른 스레드가 파일 디스크립터를 닫습니다.

이 상황에서의 동작은 시스템마다 다릅니다. 일부 시스템에서는 파일 디스크립터가 닫히면 블로킹 시스템 콜이 즉시 오류와 함께 반환됩니다.

Linux(그리고 아마 다른 일부 시스템)에서는 동작이 다릅니다. 블로킹 I/O 시스템 콜이 기반 열린 파일 기술에 대한 참조를 유지하며, 이 참조 때문에 I/O 시스템 콜이 완료될 때까지 기술이 열린 상태로 유지됩니다. (열린 파일 기술에 대한 설명은 [open(2)](open.2.md)을 참고하세요.) 따라서 두 번째 스레드에서 `close()`를 한 뒤에 첫 번째 스레드의 블로킹 시스템 콜이 성공적으로 완료될 수 있습니다.

### close()의 오류 반환 처리하기

이전 [write(2)](write.2.md) 작업의 오류가 열린 파일 기술을 해제하는 마지막 `close()`에서야 보고될 가능성이 충분히 있으므로, 신중한 프로그래머는 `close()`의 반환 값을 확인합니다. 파일을 닫을 때 반환 값을 확인하지 않으면 데이터가 *소리 없이* 손실될 수 있습니다. 이는 특히 NFS와 디스크 할당량에서 관찰될 수 있습니다.

하지만 실패 반환은 진단 목적(즉, 아직 보류 중인 I/O가 있거나 실패한 I/O가 있었을 수 있다는 애플리케이션에 대한 경고)이나 복구 목적(예: 파일을 한 번 더 쓰거나 백업을 만드는 것)으로만 사용해야 한다는 점에 유의하세요.

실패가 반환된 뒤 `close()`를 다시 시도하는 것은 잘못된 방법입니다. 다른 스레드가 재사용한 파일 디스크립터를 닫게 될 수 있기 때문입니다. Linux 커널은 닫기 작업 초기에 *항상* 파일 디스크립터를 해제해 재사용할 수 있게 하고, 파일 시스템이나 장치로 데이터를 플러시하는 것처럼 오류를 반환할 수 있는 단계는 닫기 작업의 뒷부분에서만 일어나기 때문에 이런 일이 생길 수 있습니다.

다른 많은 구현도 마찬가지로, 그 뒤 `close()`에서 반환할 때 오류를 보고하더라도 항상 파일 디스크립터를 닫습니다(파일 디스크립터가 유효하지 않았음을 의미하는 `EBADF`의 경우는 제외). POSIX.1은 현재 이 점에 대해 언급하지 않지만, 표준의 다음 주요 릴리스에서 이 동작을 의무화할 계획이 있습니다.

I/O 오류에 대해 알고 싶은 신중한 프로그래머는 `close()` 앞에 [fsync(2)](https://man7.org/linux/man-pages/man2/fsync.2.html)를 호출할 수 있습니다.

`EINTR` 오류는 다소 특별한 경우입니다. `EINTR` 오류에 관해 POSIX.1-2008은 다음과 같이 말합니다.

`close()`가 잡을 시그널에 의해 중단되면, `errno`를 `EINTR`로 설정하고 -1을 반환해야 하며 *fildes*의 상태는 명시되지 않는다.

이는 Linux와 다른 많은 구현에서 일어나는 동작을 허용합니다. 이 구현들에서는 `close()`가 보고할 수 있는 다른 오류와 마찬가지로 파일 디스크립터가 닫히는 것이 보장됩니다. 하지만 또 다른 가능성, 즉 구현이 `EINTR` 오류를 반환하고 파일 디스크립터를 열린 상태로 유지하는 것도 허용합니다. (문서에 따르면 HP-UX의 `close()`가 이렇게 합니다.) 그러면 호출자는 파일 디스크립터 누수를 피하기 위해 `close()`를 한 번 더 사용해 파일 디스크립터를 닫아야 합니다. 많은 구현에서는 `EINTR` 오류 뒤에 `close()`를 다시 호출하면 안 되고, 적어도 한 구현에서는 `close()`를 다시 호출해야 하므로, 이러한 구현 동작의 차이는 이식 가능한 애플리케이션에 어려운 장애물이 됩니다. POSIX.1 표준의 다음 주요 릴리스에서 이 난제를 해결할 계획이 있습니다.

## 함께 보기

[close_range(2)](https://man7.org/linux/man-pages/man2/close_range.2.html), [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html), [fsync(2)](https://man7.org/linux/man-pages/man2/fsync.2.html), [open(2)](open.2.md), [shutdown(2)](https://man7.org/linux/man-pages/man2/shutdown.2.html), [unlink(2)](https://man7.org/linux/man-pages/man2/unlink.2.html), [fclose(3)](https://man7.org/linux/man-pages/man3/fclose.3.html)

## 저작권과 라이선스

이 문서는 Linux *man-pages* 프로젝트 릴리스 5.13에 있는 페이지의 한국어 번역입니다. 다음 블록의 처음 두 줄은 페이지 날짜와 원문 주소이며, 나머지는 원문 페이지 머리에 있는 저작권 고지와 라이선스를 적힌 그대로 옮긴 것입니다.

번역본은 같은 조건으로 배포합니다. 2026-12-24에 번역자(Anthropic이 만든 AI 모델 Claude)가 이 페이지를 변경했습니다. troff를 Markdown으로 변환하고 한국어로 번역했습니다.

```text
close(2) 2021-03-22
https://man7.org/linux/man-pages/man2/close.2.html

This manpage is Copyright (C) 1992 Drew Eckhardt;
and Copyright (C) 1993 Michael Haardt, Ian Jackson.
and Copyright (C) 2016 Michael Kerrisk <mtk.manpages@gmail.com>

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

Modified Wed Jul 21 22:40:25 1993 by Rik Faith <faith@cs.unc.edu>
Modified Sat Feb 18 15:27:48 1995 by Michael Haardt
Modified Sun Apr 14 11:40:50 1996 by Andries Brouwer <aeb@cwi.nl>:
  corrected description of effect on locks (thanks to
  Tigran Aivazian <tigran@sco.com>).
Modified Fri Jan 31 16:21:46 1997 by Eric S. Raymond <esr@thyrsus.com>
Modified 2000-07-22 by Nicolás Lichtmaier <nick@debian.org>
  added note about close(2) not guaranteeing that data is safe on close.
```
