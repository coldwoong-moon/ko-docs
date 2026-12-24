<!-- 원문: https://man7.org/linux/man-pages/man2/select.2.html | Linux (man-pages) 5.13 | 라이선스: 문서별 상이 | 번역 상태: 완료 -->

# select(2)

## 이름

select, pselect, FD_CLR, FD_ISSET, FD_SET, FD_ZERO - 동기식 I/O 다중화

## 개요

```c
#include <sys/select.h>

int select(int nfds, fd_set *restrict readfds,
           fd_set *restrict writefds, fd_set *restrict exceptfds,
           struct timeval *restrict timeout);

void FD_CLR(int fd, fd_set *set);
int  FD_ISSET(int fd, fd_set *set);
void FD_SET(int fd, fd_set *set);
void FD_ZERO(fd_set *set);

int pselect(int nfds, fd_set *restrict readfds,
           fd_set *restrict writefds, fd_set *restrict exceptfds,
           const struct timespec *restrict timeout,
           const sigset_t *restrict sigmask);
```

glibc의 기능 테스트 매크로 요구 사항([feature_test_macros(7)](https://man7.org/linux/man-pages/man7/feature_test_macros.7.html) 참고)은 다음과 같습니다.

`pselect()`:

```text
_POSIX_C_SOURCE >= 200112L
```

## 설명

`WARNING`: `select()`는 `FD_SETSIZE`(1024)보다 작은 번호의 파일 디스크립터만 모니터링할 수 있으며, 이는 많은 현대 애플리케이션에 비합리적으로 낮은 제한입니다. 이 제한은 바뀌지 않을 것입니다. 모든 현대 애플리케이션은 이 제한이 없는 [poll(2)](poll.2.md)이나 [epoll(7)](epoll.7.md)을 대신 사용해야 합니다.

`select()`를 사용하면 프로그램이 여러 파일 디스크립터를 모니터링하면서, 하나 이상의 파일 디스크립터가 어떤 종류의 I/O 작업에 대해 "준비"될 때까지(예: 입력 가능) 기다릴 수 있습니다. 해당 I/O 작업(예: [read(2)](read.2.md), 또는 충분히 작은 [write(2)](write.2.md))을 블록되지 않고 수행할 수 있으면 파일 디스크립터가 준비된 것으로 간주합니다.

### 파일 디스크립터 집합

`select()`의 주요 인수는 파일 디스크립터의 세 "집합"(`fd_set` 타입으로 선언)이며, 이를 통해 호출자는 지정한 파일 디스크립터 집합에 대해 세 종류의 이벤트를 기다릴 수 있습니다. 해당 종류의 이벤트에 대해 감시할 파일 디스크립터가 없으면 각 `fd_set` 인수를 NULL로 지정할 수 있습니다.

**주의**: 반환될 때 각 파일 디스크립터 집합은 현재 어떤 파일 디스크립터가 "준비"되었는지를 나타내도록 그 자리에서 수정됩니다. 따라서 루프 안에서 `select()`를 사용한다면 호출하기 전마다 집합을 *다시 초기화해야 합니다*.

파일 디스크립터 집합의 내용은 다음 매크로를 사용해 조작할 수 있습니다.

-   `FD_ZERO()`

    이 매크로는 `set`을 비웁니다(모든 파일 디스크립터를 제거합니다). 파일 디스크립터 집합을 초기화하는 첫 단계로 사용해야 합니다.

-   `FD_SET()`

    이 매크로는 파일 디스크립터 `fd`를 `set`에 추가합니다. 이미 집합에 있는 파일 디스크립터를 추가하면 아무 일도 일어나지 않으며 오류도 발생하지 않습니다.

-   `FD_CLR()`

    이 매크로는 파일 디스크립터 `fd`를 `set`에서 제거합니다. 집합에 없는 파일 디스크립터를 제거하면 아무 일도 일어나지 않으며 오류도 발생하지 않습니다.

-   `FD_ISSET()`

    `select()`는 아래에 설명된 규칙에 따라 집합의 내용을 수정합니다. `select()`를 호출한 뒤 `FD_ISSET()` 매크로를 사용해 파일 디스크립터가 여전히 집합에 있는지 검사할 수 있습니다. `FD_ISSET()`은 파일 디스크립터 `fd`가 `set`에 있으면 0이 아닌 값을, 없으면 0을 반환합니다.

### 인수

`select()`의 인수는 다음과 같습니다.

-   `readfds`

    이 집합의 파일 디스크립터는 읽을 준비가 되었는지 감시됩니다. 읽기 작업이 블록되지 않으면 파일 디스크립터를 읽을 준비가 된 것입니다. 특히 파일 끝에서도 파일 디스크립터가 준비된 것입니다.

    `select()`가 반환된 뒤 `readfds`에서는 읽을 준비가 된 것을 제외한 모든 파일 디스크립터가 제거됩니다.

-   `writefds`

    이 집합의 파일 디스크립터는 쓸 준비가 되었는지 감시됩니다. 쓰기 작업이 블록되지 않으면 파일 디스크립터에 쓸 준비가 된 것입니다. 하지만 파일 디스크립터가 쓸 수 있는 것으로 표시되더라도 큰 쓰기는 여전히 블록될 수 있습니다.

    `select()`가 반환된 뒤 `writefds`에서는 쓸 준비가 된 것을 제외한 모든 파일 디스크립터가 제거됩니다.

-   `exceptfds`

    이 집합의 파일 디스크립터는 "예외적인 상황"에 대해 감시됩니다. 예외적인 상황의 예는 [poll(2)](poll.2.md)의 `POLLPRI`에 대한 설명을 참고하세요.

    `select()`가 반환된 뒤 `exceptfds`에서는 예외적인 상황이 발생한 것을 제외한 모든 파일 디스크립터가 제거됩니다.

-   `nfds`

    이 인수는 세 집합 중 어느 하나에든 있는 가장 큰 번호의 파일 디스크립터에 1을 더한 값으로 설정해야 합니다. 각 집합에서 표시된 파일 디스크립터를 이 한도까지 검사합니다(단, "버그" 참고).

-   `timeout`

    `timeout` 인수는 *timeval* 구조체(아래 참고)로, `select()`가 파일 디스크립터가 준비되기를 기다리며 블록되어야 하는 간격을 지정합니다. 호출은 다음 중 하나가 일어날 때까지 블록됩니다.

    -   파일 디스크립터가 준비됩니다.

    -   호출이 시그널 핸들러에 의해 중단됩니다. 또는

    -   시간 제한이 만료됩니다.

    `timeout` 간격은 시스템 시계 단위로 올림되며, 커널 스케줄링 지연 때문에 블로킹 간격이 약간 초과될 수 있다는 점에 유의하세요.

    *timeval* 구조체의 두 필드가 모두 0이면 `select()`는 즉시 반환됩니다. (이는 폴링에 유용합니다.)

    `timeout`을 NULL로 지정하면 `select()`는 파일 디스크립터가 준비되기를 기다리며 무기한 블록됩니다.

### pselect()

`pselect()` 시스템 콜을 사용하면 애플리케이션이 파일 디스크립터가 준비되거나 시그널이 잡힐 때까지 안전하게 기다릴 수 있습니다.

`select()`와 `pselect()`의 동작은 다음 세 가지 차이를 제외하면 동일합니다.

-   `select()`는 (초와 마이크로초를 가진) *struct timeval*을 시간 제한으로 사용하고, `pselect()`는 (초와 나노초를 가진) *struct timespec*을 사용합니다.

-   `select()`는 남은 시간을 나타내도록 `timeout` 인수를 업데이트할 수 있습니다. `pselect()`는 이 인수를 변경하지 않습니다.

-   `select()`에는 `sigmask` 인수가 없으며, `sigmask`를 NULL로 하여 호출한 `pselect()`처럼 동작합니다.

`sigmask`는 시그널 마스크([sigprocmask(2)](https://man7.org/linux/man-pages/man2/sigprocmask.2.html) 참고)에 대한 포인터입니다. NULL이 아니면 `pselect()`는 먼저 현재 시그널 마스크를 `sigmask`가 가리키는 것으로 바꾸고, "select" 기능을 수행한 다음, 원래 시그널 마스크를 복원합니다. (`sigmask`가 NULL이면 `pselect()` 호출 중에 시그널 마스크가 수정되지 않습니다.)

`timeout` 인수의 정밀도 차이를 제외하면, 다음 `pselect()` 호출은

```c
ready = pselect(nfds, &readfds, &writefds, &exceptfds,
                timeout, &sigmask);
```

다음 호출들을 *원자적으로* 실행하는 것과 같습니다.

```c
sigset_t origmask;

pthread_sigmask(SIG_SETMASK, &sigmask, &origmask);
ready = select(nfds, &readfds, &writefds, &exceptfds, timeout);
pthread_sigmask(SIG_SETMASK, &origmask, NULL);
```

`pselect()`가 필요한 이유는, 시그널이나 파일 디스크립터가 준비되는 것 중 하나를 기다리려면 경쟁 조건을 막기 위해 원자적 검사가 필요하기 때문입니다. (시그널 핸들러가 전역 플래그를 설정하고 반환된다고 가정합시다. 그러면 검사 직후, 호출 직전에 시그널이 도착하는 경우 이 전역 플래그를 검사한 다음 `select()`를 호출하는 방식은 무기한 멈출 수 있습니다. 반면 `pselect()`를 사용하면 먼저 시그널을 차단하고, 들어온 시그널을 처리한 다음, 원하는 `sigmask`로 `pselect()`를 호출해 경쟁을 피할 수 있습니다.)

### 시간 제한

`select()`의 `timeout` 인수는 다음 타입의 구조체입니다.

```c
struct timeval {
    time_t      tv_sec;         /* seconds */
    suseconds_t tv_usec;        /* microseconds */
};
```

`pselect()`의 해당 인수는 다음 타입입니다.

```c
struct timespec {
    time_t      tv_sec;         /* seconds */
    long        tv_nsec;        /* nanoseconds */
};
```

Linux에서 `select()`는 수면하지 않은 시간의 양을 반영하도록 `timeout`을 수정합니다. 대부분의 다른 구현은 이렇게 하지 않습니다. (POSIX.1은 두 동작을 모두 허용합니다.) 이는 `timeout`을 읽는 Linux 코드를 다른 운영 체제로 이식할 때와, 루프에서 *struct timeval*을 다시 초기화하지 않고 여러 `select()`에 재사용하는 코드를 Linux로 이식할 때 모두 문제를 일으킵니다. `select()`가 반환된 뒤에는 `timeout`이 정의되지 않은 것으로 간주하세요.

## 반환 값

성공하면 `select()`와 `pselect()`는 반환된 세 디스크립터 집합에 들어 있는 파일 디스크립터의 수(즉, `readfds`, `writefds`, `exceptfds`에 설정된 비트의 총수)를 반환합니다. 어떤 파일 디스크립터도 준비되기 전에 시간 제한이 만료되면 반환 값이 0일 수 있습니다.

오류가 발생하면 -1이 반환되고, 오류를 나타내도록 `errno`가 설정됩니다. 파일 디스크립터 집합은 수정되지 않으며 `timeout`은 정의되지 않은 상태가 됩니다.

## 오류

-   `EBADF`

    집합 중 하나에 잘못된 파일 디스크립터가 전달되었습니다. (이미 닫혔거나 오류가 발생한 파일 디스크립터일 수 있습니다.) 단, "버그"를 참고하세요.

-   `EINTR`

    시그널이 잡혔습니다. [signal(7)](signal.7.md)을 참고하세요.

-   `EINVAL`

    `nfds`가 음수이거나 `RLIMIT_NOFILE` 자원 제한([getrlimit(2)](https://man7.org/linux/man-pages/man2/getrlimit.2.html) 참고)을 초과합니다.

-   `EINVAL`

    `timeout`에 들어 있는 값이 잘못되었습니다.

-   `ENOMEM`

    내부 테이블에 메모리를 할당할 수 없습니다.

## 버전

`pselect()`는 커널 2.6.16에서 Linux에 추가되었습니다. 그 이전에 `pselect()`는 glibc에서 에뮬레이션되었습니다(단, "버그" 참고).

## 표준 준수

`select()`는 POSIX.1-2001, POSIX.1-2008, 4.4BSD를 따릅니다(`select()`는 4.2BSD에서 처음 등장했습니다). BSD 소켓 계층의 복제본을 지원하는 비BSD 시스템(System V 변형 포함)과의 사이에서 일반적으로 이식 가능합니다. 하지만 System V 변형은 일반적으로 반환하기 전에 시간 제한 변수를 설정하지만 BSD 변형은 그렇지 않다는 점에 유의하세요.

`pselect()`는 POSIX.1g와 POSIX.1-2001 및 POSIX.1-2008에 정의되어 있습니다.

## 참고 사항

`fd_set`은 고정 크기 버퍼입니다. 음수이거나 `FD_SETSIZE` 이상인 `fd` 값으로 `FD_CLR()`이나 `FD_SET()`을 실행하면 정의되지 않은 동작이 발생합니다. 또한 POSIX는 `fd`가 유효한 파일 디스크립터일 것을 요구합니다.

`select()`와 `pselect()`의 동작은 `O_NONBLOCK` 플래그의 영향을 받지 않습니다.

다른 일부 UNIX 시스템에서는 시스템이 커널 내부 자원을 할당하지 못하면 `select()`가 Linux처럼 `ENOMEM`이 아니라 `EAGAIN` 오류로 실패할 수 있습니다. POSIX는 [poll(2)](poll.2.md)에 대해 이 오류를 명시하지만 `select()`에 대해서는 명시하지 않습니다. 이식 가능한 프로그램은 `EINTR`과 마찬가지로 `EAGAIN`을 확인하고 반복하는 것이 좋을 수 있습니다.

### 셀프 파이프 기법

`pselect()`가 없는 시스템에서는 셀프 파이프 기법(self-pipe trick)을 사용해 안정적으로(그리고 더 이식성 있게) 시그널을 잡을 수 있습니다. 이 기법에서는 시그널 핸들러가 파이프에 1바이트를 쓰고, 메인 프로그램에서 `select()`가 그 파이프의 다른 쪽 끝을 모니터링합니다. (가득 찼을 수 있는 파이프에 쓰거나 비어 있을 수 있는 파이프에서 읽을 때 블록되는 것을 피하기 위해, 파이프에서 읽고 파이프에 쓸 때 논블로킹 I/O를 사용합니다.)

### usleep(3) 에뮬레이션

[usleep(3)](https://man7.org/linux/man-pages/man3/usleep.3.html)이 등장하기 전에 일부 코드는 1초 미만의 정밀도로 수면하는 꽤 이식성 있는 방법으로, 세 집합이 모두 비어 있고 `nfds`가 0이며 `timeout`이 NULL이 아닌 `select()` 호출을 사용했습니다.

### select()와 poll() 알림의 대응 관계

Linux 커널 소스에는 `select()`의 읽기 가능, 쓰기 가능, 예외적인 상황 알림과 [poll(2)](poll.2.md) 및 [epoll(7)](epoll.7.md)이 제공하는 이벤트 알림 사이의 대응 관계를 보여 주는 다음 정의가 있습니다.

```text
#define POLLIN_SET  (EPOLLRDNORM | EPOLLRDBAND | EPOLLIN |
                     EPOLLHUP | EPOLLERR)
                   /* Ready for reading */
#define POLLOUT_SET (EPOLLWRBAND | EPOLLWRNORM | EPOLLOUT |
                     EPOLLERR)
                   /* Ready for writing */
#define POLLEX_SET  (EPOLLPRI)
                   /* Exceptional condition */
```

### 멀티스레드 애플리케이션

`select()`가 모니터링하는 파일 디스크립터가 다른 스레드에서 닫히면 결과는 명시되어 있지 않습니다. 일부 UNIX 시스템에서는 `select()`가 블록에서 풀려나 파일 디스크립터가 준비되었다는 표시와 함께 반환됩니다(`select()`가 반환된 시점과 I/O 작업을 수행하는 시점 사이에 다른 프로세스가 파일 디스크립터를 다시 열지 않는 한, 후속 I/O 작업은 오류로 실패할 가능성이 큽니다). Linux(및 다른 일부 시스템)에서는 다른 스레드에서 파일 디스크립터를 닫아도 `select()`에 영향이 없습니다. 요약하면, 이 상황에서 특정 동작에 의존하는 애플리케이션은 모두 버그가 있는 것으로 간주해야 합니다.

### C 라이브러리와 커널의 차이

Linux 커널은 임의 크기의 파일 디스크립터 집합을 허용하며, `nfds`의 값으로 검사할 집합의 길이를 결정합니다. 하지만 glibc 구현에서 `fd_set` 타입은 크기가 고정되어 있습니다. "버그"도 참고하세요.

이 페이지에서 설명하는 `pselect()` 인터페이스는 glibc가 구현한 것입니다. 기반 Linux 시스템 콜의 이름은 `pselect6()`입니다. 이 시스템 콜은 glibc 래퍼 함수와 동작이 다소 다릅니다.

Linux `pselect6()` 시스템 콜은 `timeout` 인수를 수정합니다. 하지만 glibc 래퍼 함수는 시스템 콜에 전달하는 시간 제한 인수에 지역 변수를 사용해 이 동작을 숨깁니다. 따라서 glibc `pselect()` 함수는 `timeout` 인수를 수정하지 않습니다. 이는 POSIX.1-2001에서 요구하는 동작입니다.

`pselect6()` 시스템 콜의 마지막 인수는 `sigset_t *` 포인터가 아니라 다음 형식의 구조체입니다.

```c
struct {
    const kernel_sigset_t *ss;   /* Pointer to signal set */
    size_t ss_len;               /* Size (in bytes) of object
                                    pointed to by 'ss' */
};
```

이렇게 하면 대부분의 아키텍처가 시스템 콜에 최대 6개의 인수를 지원한다는 사실을 감안하면서, 시스템 콜이 시그널 집합에 대한 포인터와 그 크기를 모두 얻을 수 있습니다. 시그널 집합에 대한 커널과 libc 개념의 차이에 대한 설명은 [sigprocmask(2)](https://man7.org/linux/man-pages/man2/sigprocmask.2.html)를 참고하세요.

### glibc의 과거 세부 사항

glibc 2.0은 `sigmask` 인수를 받지 않는 잘못된 버전의 `pselect()`를 제공했습니다.

glibc 버전 2.1부터 2.2.1까지에서는 `<sys/select.h>`에서 `pselect()`의 선언을 얻으려면 `_GNU_SOURCE`를 정의해야 합니다.

## 버그

POSIX는 파일 디스크립터 집합에 지정할 수 있는 파일 디스크립터의 범위에 대해 구현이 상수 `FD_SETSIZE`로 알리는 상한을 정의하는 것을 허용합니다. Linux 커널은 고정된 제한을 두지 않지만, glibc 구현은 `fd_set`을 고정 크기 타입으로 만들고, `FD_SETSIZE`를 1024로 정의하며, `FD_*`() 매크로는 이 제한에 따라 동작합니다. 1023보다 큰 파일 디스크립터를 모니터링하려면 대신 [poll(2)](poll.2.md)이나 [epoll(7)](epoll.7.md)을 사용하세요.

`fd_set` 인수를 값-결과 인수로 구현한 것은 설계상의 오류이며, [poll(2)](poll.2.md)과 [epoll(7)](epoll.7.md)에서는 이를 피했습니다.

POSIX에 따르면 `select()`는 세 파일 디스크립터 집합에 지정된 모든 파일 디스크립터를 한도 `nfds-1`까지 검사해야 합니다. 하지만 현재 구현은 이 집합들에서 프로세스가 현재 열어 둔 최대 파일 디스크립터 번호보다 큰 파일 디스크립터를 무시합니다. POSIX에 따르면 집합 중 하나에 지정된 그런 파일 디스크립터는 모두 `EBADF` 오류를 일으켜야 합니다.

버전 2.1부터 glibc는 [sigprocmask(2)](https://man7.org/linux/man-pages/man2/sigprocmask.2.html)와 `select()`를 사용해 구현한 `pselect()` 에뮬레이션을 제공했습니다. 이 구현은 `pselect()`가 막으려고 설계된 바로 그 경쟁 조건에 여전히 취약했습니다. 현대 버전의 glibc는 이를 제공하는 커널에서 (경쟁 조건이 없는) `pselect()` 시스템 콜을 사용합니다.

Linux에서 `select()`는 소켓 파일 디스크립터를 "읽을 준비가 됨"으로 보고하지만 그 뒤의 읽기가 블록될 수 있습니다. 예를 들어 데이터가 도착했지만 검사 결과 체크섬이 잘못되어 버려지는 경우에 이런 일이 생길 수 있습니다. 파일 디스크립터가 준비된 것으로 잘못 보고되는 다른 상황도 있을 수 있습니다. 따라서 블록되면 안 되는 소켓에는 `O_NONBLOCK`을 사용하는 것이 더 안전할 수 있습니다.

Linux에서 `select()`는 호출이 시그널 핸들러에 의해 중단된 경우(즉, `EINTR` 오류 반환)에도 `timeout`을 수정합니다. POSIX.1은 이를 허용하지 않습니다. Linux `pselect()` 시스템 콜도 같은 동작을 하지만, glibc 래퍼는 내부적으로 `timeout`을 지역 변수에 복사하고 그 변수를 시스템 콜에 전달해 이 동작을 숨깁니다.

## 예제

```c
#include <stdio.h>
#include <stdlib.h>
#include <sys/select.h>

int
main(void)
{
    fd_set rfds;
    struct timeval tv;
    int retval;

    /* Watch stdin (fd 0) to see when it has input. */

    FD_ZERO(&rfds);
    FD_SET(0, &rfds);

    /* Wait up to five seconds. */

    tv.tv_sec = 5;
    tv.tv_usec = 0;

    retval = select(1, &rfds, NULL, NULL, &tv);
    /* Don't rely on the value of tv now! */

    if (retval == -1)
        perror("select()");
    else if (retval)
        printf("Data is available now.\n");
        /* FD_ISSET(0, &rfds) will be true. */
    else
        printf("No data within five seconds.\n");

    exit(EXIT_SUCCESS);
}
```

## 함께 보기

[accept(2)](https://man7.org/linux/man-pages/man2/accept.2.html), [connect(2)](https://man7.org/linux/man-pages/man2/connect.2.html), [poll(2)](poll.2.md), [read(2)](read.2.md), [recv(2)](https://man7.org/linux/man-pages/man2/recv.2.html), [restart_syscall(2)](https://man7.org/linux/man-pages/man2/restart_syscall.2.html), [send(2)](https://man7.org/linux/man-pages/man2/send.2.html), [sigprocmask(2)](https://man7.org/linux/man-pages/man2/sigprocmask.2.html), [write(2)](write.2.md), [epoll(7)](epoll.7.md), [time(7)](time.7.md)

설명과 예제가 있는 튜토리얼은 [select_tut(2)](https://man7.org/linux/man-pages/man2/select_tut.2.html)를 참고하세요.

## 저작권과 라이선스

이 문서는 Linux *man-pages* 프로젝트 릴리스 5.13에 있는 페이지의 한국어 번역입니다. 다음 블록의 처음 두 줄은 페이지 날짜와 원문 주소이며, 나머지는 원문 페이지 머리에 있는 저작권 고지와 라이선스를 적힌 그대로 옮긴 것입니다.

번역본은 같은 조건으로 배포합니다. 2026-12-24에 번역자(Anthropic이 만든 AI 모델 Claude)가 이 페이지를 변경했습니다. troff를 Markdown으로 변환하고 한국어로 번역했습니다.

```text
select(2) 2021-03-22
https://man7.org/linux/man-pages/man2/select.2.html

This manpage is copyright (C) 1992 Drew Eckhardt,
    copyright (C) 1995 Michael Shields,
    copyright (C) 2001 Paul Sheer,
    copyright (C) 2006, 2019 Michael Kerrisk <mtk.manpages@gmail.com>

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

Modified 1993-07-24 by Rik Faith <faith@cs.unc.edu>
Modified 1995-05-18 by Jim Van Zandt <jrv@vanzandt.mv.com>
Sun Feb 11 14:07:00 MET 1996  Martin Schulze  <joey@linux.de>
* layout slightly modified

Modified Mon Oct 21 23:05:29 EDT 1996 by Eric S. Raymond <esr@thyrsus.com>
Modified Thu Feb 24 01:41:09 CET 2000 by aeb
Modified Thu Feb  9 22:32:09 CET 2001 by bert hubert <ahu@ds9a.nl>, aeb
Modified Mon Nov 11 14:35:00 PST 2002 by Ben Woodard <ben@zork.net>
2005-03-11, mtk, modified pselect() text (it is now a system
    call in 2.6.16.
```
