<!-- 원문: https://man7.org/linux/man-pages/man7/epoll.7.html | Linux (man-pages) 5.13 | 라이선스: 문서별 상이 | 번역 상태: 완료 -->

# epoll(7)

## 이름

epoll - I/O 이벤트 알림 기능

## 개요

```c
#include <sys/epoll.h>
```

## 설명

`epoll` API는 [poll(2)](poll.2.md)과 비슷한 작업을 수행합니다. 즉, 여러 파일 디스크립터를 모니터링해 그중 어느 것에서든 I/O가 가능한지 확인합니다. `epoll` API는 에지 트리거(edge-triggered) 또는 레벨 트리거(level-triggered) 인터페이스로 사용할 수 있으며, 감시하는 파일 디스크립터의 수가 많아도 잘 확장됩니다.

`epoll` API의 중심 개념은 `epoll` *인스턴스*입니다. 이는 커널 내부의 자료 구조로, 사용자 공간의 관점에서는 두 목록의 컨테이너로 볼 수 있습니다.

-   *관심(interest)* 목록(`epoll` 집합이라고도 함): 프로세스가 모니터링에 관심이 있다고 등록한 파일 디스크립터의 집합입니다.

-   *준비(ready)* 목록: I/O를 할 "준비가 된" 파일 디스크립터의 집합입니다. 준비 목록은 관심 목록에 있는 파일 디스크립터의 부분 집합(더 정확히는 그에 대한 참조의 집합)입니다. 준비 목록은 이 파일 디스크립터의 I/O 활동 결과로 커널이 동적으로 채웁니다.

`epoll` 인스턴스를 만들고 관리하기 위해 다음 시스템 콜이 제공됩니다.

-   [epoll_create(2)](https://man7.org/linux/man-pages/man2/epoll_create.2.html)는 새 `epoll` 인스턴스를 만들고 그 인스턴스를 가리키는 파일 디스크립터를 반환합니다. (더 최근의 [epoll_create1(2)](https://man7.org/linux/man-pages/man2/epoll_create1.2.html)은 [epoll_create(2)](https://man7.org/linux/man-pages/man2/epoll_create.2.html)의 기능을 확장합니다.)

-   그런 다음 [epoll_ctl(2)](https://man7.org/linux/man-pages/man2/epoll_ctl.2.html)을 통해 특정 파일 디스크립터에 대한 관심을 등록합니다. 이 시스템 콜은 `epoll` 인스턴스의 관심 목록에 항목을 추가합니다.

-   [epoll_wait(2)](https://man7.org/linux/man-pages/man2/epoll_wait.2.html)는 I/O 이벤트를 기다리며, 현재 사용할 수 있는 이벤트가 없으면 호출한 스레드를 블록합니다. (이 시스템 콜은 `epoll` 인스턴스의 준비 목록에서 항목을 가져오는 것으로 생각할 수 있습니다.)

### 레벨 트리거와 에지 트리거

`epoll` 이벤트 배포 인터페이스는 에지 트리거(ET)와 레벨 트리거(LT)로 모두 동작할 수 있습니다. 두 메커니즘의 차이는 다음과 같이 설명할 수 있습니다. 다음 시나리오가 일어난다고 가정합시다.

1.  파이프의 읽기 쪽을 나타내는 파일 디스크립터(*rfd*)를 `epoll` 인스턴스에 등록합니다.

2.  파이프 쓰기 측이 파이프의 쓰기 쪽에 2kB의 데이터를 씁니다.

3.  [epoll_wait(2)](https://man7.org/linux/man-pages/man2/epoll_wait.2.html)를 호출하면 *rfd*가 준비된 파일 디스크립터로 반환됩니다.

4.  파이프 읽기 측이 *rfd*에서 1kB의 데이터를 읽습니다.

5.  [epoll_wait(2)](https://man7.org/linux/man-pages/man2/epoll_wait.2.html)를 호출합니다.

*rfd* 파일 디스크립터를 `EPOLLET`(에지 트리거) 플래그를 사용해 `epoll` 인터페이스에 추가했다면, 파일 입력 버퍼에 사용할 수 있는 데이터가 여전히 있는데도 단계 `5`에서 한 [epoll_wait(2)](https://man7.org/linux/man-pages/man2/epoll_wait.2.html) 호출은 아마도 멈춰 있을 것입니다. 한편 원격 상대방은 이미 보낸 데이터를 바탕으로 응답을 기대하고 있을 수 있습니다. 그 이유는 에지 트리거 모드가 모니터링되는 파일 디스크립터에 변화가 발생할 때만 이벤트를 전달하기 때문입니다. 따라서 단계 `5`에서 호출자는 이미 입력 버퍼 안에 있는 데이터를 기다리게 될 수 있습니다. 위 예에서는 `2`에서 한 쓰기 때문에 *rfd*에 대한 이벤트가 생성되고, 이 이벤트는 `3`에서 소비됩니다. `4`에서 한 읽기 작업이 버퍼 데이터 전체를 소비하지 않으므로, 단계 `5`에서 한 [epoll_wait(2)](https://man7.org/linux/man-pages/man2/epoll_wait.2.html) 호출은 무기한 블록될 수 있습니다.

`EPOLLET` 플래그를 사용하는 애플리케이션은 블로킹 읽기나 쓰기가 여러 파일 디스크립터를 처리하는 작업을 굶기지 않도록 논블로킹 파일 디스크립터를 사용해야 합니다. `epoll`을 에지 트리거(`EPOLLET`) 인터페이스로 사용하는 권장 방법은 다음과 같습니다.

-   (a) 논블로킹 파일 디스크립터를 사용하고,

-   (b) [read(2)](read.2.md)나 [write(2)](write.2.md)가 `EAGAIN`을 반환한 뒤에만 이벤트를 기다립니다.

이와 달리 레벨 트리거 인터페이스(`EPOLLET`을 지정하지 않은 경우의 기본값)로 사용하면, `epoll`은 단순히 더 빠른 [poll(2)](poll.2.md)이며 의미가 같으므로 후자를 사용하는 곳이면 어디에나 사용할 수 있습니다.

에지 트리거 `epoll`에서도 여러 데이터 덩어리를 받으면 여러 이벤트가 생성될 수 있으므로, 호출자는 `EPOLLONESHOT` 플래그를 지정해 [epoll_wait(2)](https://man7.org/linux/man-pages/man2/epoll_wait.2.html)로 이벤트를 받은 뒤 연관된 파일 디스크립터를 비활성화하도록 `epoll`에 지시할 수 있습니다. `EPOLLONESHOT` 플래그를 지정한 경우, `EPOLL_CTL_MOD`와 함께 [epoll_ctl(2)](https://man7.org/linux/man-pages/man2/epoll_ctl.2.html)을 사용해 파일 디스크립터를 다시 활성화하는 것은 호출자의 책임입니다.

여러 스레드(또는 자식 프로세스가 [fork(2)](fork.2.md)를 거쳐 `epoll` 파일 디스크립터를 상속한 경우 여러 프로세스)가 같은 epoll 파일 디스크립터를 기다리며 [epoll_wait(2)](https://man7.org/linux/man-pages/man2/epoll_wait.2.html)에서 블록되어 있고, 관심 목록에서 에지 트리거(`EPOLLET`) 알림으로 표시된 파일 디스크립터가 준비되면, 스레드(또는 프로세스) 중 하나만 [epoll_wait(2)](https://man7.org/linux/man-pages/man2/epoll_wait.2.html)에서 깨어납니다. 이는 일부 시나리오에서 "천둥 치는 무리(thundering herd)" 깨우기를 피하는 유용한 최적화를 제공합니다.

### autosleep과의 상호 작용

시스템이 `/sys/power/autosleep`을 통해 `autosleep` 모드에 있고 장치를 절전 상태에서 깨우는 이벤트가 발생하면, 장치 드라이버는 그 이벤트가 대기열에 들어갈 때까지만 장치를 깨어 있게 합니다. 이벤트가 처리될 때까지 장치를 깨어 있게 하려면 [epoll_ctl(2)](https://man7.org/linux/man-pages/man2/epoll_ctl.2.html) `EPOLLWAKEUP` 플래그를 사용해야 합니다.

`struct epoll_event`의 `events` 필드에 `EPOLLWAKEUP` 플래그가 설정되어 있으면, 시스템은 이벤트가 대기열에 들어간 순간부터 그 이벤트를 반환하는 [epoll_wait(2)](https://man7.org/linux/man-pages/man2/epoll_wait.2.html) 호출을 거쳐 그다음 [epoll_wait(2)](https://man7.org/linux/man-pages/man2/epoll_wait.2.html) 호출까지 깨어 있습니다. 이벤트가 그 시간 이후에도 시스템을 깨어 있게 해야 한다면, 두 번째 [epoll_wait(2)](https://man7.org/linux/man-pages/man2/epoll_wait.2.html) 호출 전에 별도의 `wake_lock`을 획득해야 합니다.

### /proc 인터페이스

다음 인터페이스를 사용해 epoll이 소비하는 커널 메모리의 양을 제한할 수 있습니다.

-   `/proc/sys/fs/epoll/max_user_watches`(Linux 2.6.28부터)

    사용자가 시스템의 모든 epoll 인스턴스에 걸쳐 등록할 수 있는 파일 디스크립터의 총수에 대한 제한을 지정합니다. 이 제한은 실제 사용자 ID별로 적용됩니다. 등록된 파일 디스크립터 하나는 32비트 커널에서 약 90바이트, 64비트 커널에서 약 160바이트를 차지합니다. 현재 `max_user_watches`의 기본값은 사용 가능한 로우 메모리의 1/25(4%)을 바이트 단위 등록 비용으로 나눈 값입니다.

### 권장 사용 예

레벨 트리거 인터페이스로 사용할 때 `epoll`의 사용법은 [poll(2)](poll.2.md)과 의미가 같지만, 에지 트리거 사용법은 애플리케이션 이벤트 루프가 멈추지 않도록 더 명확한 설명이 필요합니다. 이 예에서 listener는 [listen(2)](https://man7.org/linux/man-pages/man2/listen.2.html)이 호출된 논블로킹 소켓입니다. `do_use_fd()` 함수는 [read(2)](read.2.md)나 [write(2)](write.2.md)가 `EAGAIN`을 반환할 때까지 새로 준비된 파일 디스크립터를 사용합니다. 이벤트 기반 상태 기계 애플리케이션은 `EAGAIN`을 받은 뒤, 다음 `do_use_fd()` 호출에서 이전에 멈춘 곳부터 [read(2)](read.2.md)나 [write(2)](write.2.md)를 계속할 수 있도록 현재 상태를 기록해야 합니다.

```c
#define MAX_EVENTS 10
struct epoll_event ev, events[MAX_EVENTS];
int listen_sock, conn_sock, nfds, epollfd;

/* Code to set up listening socket, 'listen_sock',
   (socket(), bind(), listen()) omitted. */

epollfd = epoll_create1(0);
if (epollfd == -1) {
    perror("epoll_create1");
    exit(EXIT_FAILURE);
}

ev.events = EPOLLIN;
ev.data.fd = listen_sock;
if (epoll_ctl(epollfd, EPOLL_CTL_ADD, listen_sock, &ev) == -1) {
    perror("epoll_ctl: listen_sock");
    exit(EXIT_FAILURE);
}

for (;;) {
    nfds = epoll_wait(epollfd, events, MAX_EVENTS, -1);
    if (nfds == -1) {
        perror("epoll_wait");
        exit(EXIT_FAILURE);
    }

    for (n = 0; n < nfds; ++n) {
        if (events[n].data.fd == listen_sock) {
            conn_sock = accept(listen_sock,
                               (struct sockaddr *) &addr, &addrlen);
            if (conn_sock == -1) {
                perror("accept");
                exit(EXIT_FAILURE);
            }
            setnonblocking(conn_sock);
            ev.events = EPOLLIN | EPOLLET;
            ev.data.fd = conn_sock;
            if (epoll_ctl(epollfd, EPOLL_CTL_ADD, conn_sock,
                        &ev) == -1) {
                perror("epoll_ctl: conn_sock");
                exit(EXIT_FAILURE);
            }
        } else {
            do_use_fd(events[n].data.fd);
        }
    }
}
```

에지 트리거 인터페이스로 사용할 때는 성능상의 이유로 (`EPOLLIN`\|`EPOLLOUT`)을 지정해 파일 디스크립터를 `epoll` 인터페이스에 한 번만 추가(`EPOLL_CTL_ADD`)할 수 있습니다. 이렇게 하면 `EPOLL_CTL_MOD`와 함께 [epoll_ctl(2)](https://man7.org/linux/man-pages/man2/epoll_ctl.2.html)을 호출해 `EPOLLIN`과 `EPOLLOUT` 사이를 계속 전환하지 않아도 됩니다.

### 질문과 답변

0.  관심 목록에 등록된 파일 디스크립터를 구분하는 데 사용하는 키는 무엇입니까?

    키는 파일 디스크립터 번호와 열린 파일 기술("열린 파일 핸들"이라고도 하며, 열린 파일에 대한 커널의 내부 표현)의 조합입니다.

1.  같은 파일 디스크립터를 `epoll` 인스턴스에 두 번 등록하면 어떻게 됩니까?

    아마도 `EEXIST`를 받게 됩니다. 하지만 같은 `epoll` 인스턴스에 복제된([dup(2)](https://man7.org/linux/man-pages/man2/dup.2.html), [dup2(2)](https://man7.org/linux/man-pages/man2/dup2.2.html), [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html) `F_DUPFD`) 파일 디스크립터를 추가할 수 있습니다. 복제된 파일 디스크립터를 서로 다른 *events* 마스크로 등록하면, 이는 이벤트를 필터링하는 유용한 기법이 될 수 있습니다.

2.  두 `epoll` 인스턴스가 같은 파일 디스크립터를 기다릴 수 있습니까? 그렇다면 이벤트는 두 `epoll` 파일 디스크립터 모두에 보고됩니까?

    네, 그리고 이벤트는 양쪽 모두에 보고됩니다. 하지만 이를 올바르게 하려면 주의 깊은 프로그래밍이 필요할 수 있습니다.

3.  `epoll` 파일 디스크립터 자체를 poll/epoll/select할 수 있습니까?

    네. `epoll` 파일 디스크립터에 대기 중인 이벤트가 있으면 읽을 수 있는 상태로 표시됩니다.

4.  `epoll` 파일 디스크립터를 자기 자신의 파일 디스크립터 집합에 넣으려고 하면 어떻게 됩니까?

    [epoll_ctl(2)](https://man7.org/linux/man-pages/man2/epoll_ctl.2.html) 호출이 실패합니다(`EINVAL`). 하지만 `epoll` 파일 디스크립터를 다른 `epoll` 파일 디스크립터 집합에 추가할 수는 있습니다.

5.  `epoll` 파일 디스크립터를 UNIX 도메인 소켓을 통해 다른 프로세스로 보낼 수 있습니까?

    네, 하지만 받는 프로세스에는 관심 목록에 있는 파일 디스크립터의 사본이 없으므로 그렇게 하는 것은 의미가 없습니다.

6.  파일 디스크립터를 닫으면 모든 `epoll` 관심 목록에서 제거됩니까?

    네, 하지만 다음 사항에 주의하세요. 파일 디스크립터는 열린 파일 기술에 대한 참조입니다([open(2)](open.2.md) 참고). [dup(2)](https://man7.org/linux/man-pages/man2/dup.2.html), [dup2(2)](https://man7.org/linux/man-pages/man2/dup2.2.html), [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html) `F_DUPFD` 또는 [fork(2)](fork.2.md)를 통해 파일 디스크립터가 복제될 때마다 같은 열린 파일 기술을 가리키는 새 파일 디스크립터가 생성됩니다. 열린 파일 기술은 그것을 가리키는 모든 파일 디스크립터가 닫힐 때까지 계속 존재합니다.

    파일 디스크립터는 기반 열린 파일 기술을 가리키는 모든 파일 디스크립터가 닫힌 뒤에만 관심 목록에서 제거됩니다. 즉, 관심 목록에 속한 파일 디스크립터를 닫은 뒤에도 같은 기반 파일 기술을 가리키는 다른 파일 디스크립터가 열려 있으면 그 파일 디스크립터에 대한 이벤트가 보고될 수 있습니다. 이런 일을 막으려면 파일 디스크립터를 복제하기 전에 ([epoll_ctl(2)](https://man7.org/linux/man-pages/man2/epoll_ctl.2.html) `EPOLL_CTL_DEL`을 사용해) 관심 목록에서 명시적으로 제거해야 합니다. 아니면 애플리케이션이 모든 파일 디스크립터가 닫히도록 보장해야 합니다([dup(2)](https://man7.org/linux/man-pages/man2/dup.2.html)이나 [fork(2)](fork.2.md)를 사용한 라이브러리 함수가 보이지 않는 곳에서 파일 디스크립터를 복제했다면 이는 어려울 수 있습니다).

7.  [epoll_wait(2)](https://man7.org/linux/man-pages/man2/epoll_wait.2.html) 호출 사이에 둘 이상의 이벤트가 발생하면 결합됩니까, 아니면 따로 보고됩니까?

    결합됩니다.

8.  파일 디스크립터에 대한 작업이 이미 수집되었지만 아직 보고되지 않은 이벤트에 영향을 줍니까?

    기존 파일 디스크립터에는 두 가지 작업을 할 수 있습니다. 제거는 이 경우 의미가 없습니다. 수정은 사용 가능한 I/O를 다시 읽습니다.

9.  `EPOLLET` 플래그(에지 트리거 동작)를 사용할 때 `EAGAIN`이 될 때까지 파일 디스크립터를 계속 읽거나 써야 합니까?

    [epoll_wait(2)](https://man7.org/linux/man-pages/man2/epoll_wait.2.html)에서 이벤트를 받으면 해당 파일 디스크립터가 요청한 I/O 작업을 할 준비가 되었다고 볼 수 있습니다. 다음 (논블로킹) 읽기/쓰기가 `EAGAIN`을 낼 때까지는 준비된 것으로 간주해야 합니다. 파일 디스크립터를 언제 어떻게 사용할지는 전적으로 사용자에게 달려 있습니다.

    패킷/토큰 지향 파일(예: 데이터그램 소켓, 정규 모드의 터미널)의 경우, 읽기/쓰기 I/O 공간의 끝을 감지하는 유일한 방법은 `EAGAIN`이 될 때까지 읽기/쓰기를 계속하는 것입니다.

    스트림 지향 파일(예: 파이프, FIFO, 스트림 소켓)의 경우, 읽기/쓰기 I/O 공간이 소진된 상태는 대상 파일 디스크립터에서 읽거나 쓴 데이터의 양을 확인해 감지할 수도 있습니다. 예를 들어 [read(2)](read.2.md)를 호출해 일정량의 데이터를 읽도록 요청했는데 [read(2)](read.2.md)가 더 적은 바이트 수를 반환하면, 그 파일 디스크립터의 읽기 I/O 공간을 소진했다고 확신할 수 있습니다. [write(2)](write.2.md)를 사용해 쓸 때도 마찬가지입니다. (모니터링되는 파일 디스크립터가 항상 스트림 지향 파일을 가리킨다고 보장할 수 없다면 이 후자의 기법은 피하세요.)

### 발생할 수 있는 함정과 이를 피하는 방법

-   `o Starvation (edge-triggered)`

I/O 공간이 많으면 이를 모두 비우려고 하는 동안 다른 파일이 처리되지 않아 기아 상태가 발생할 수 있습니다. (이 문제는 `epoll`에만 국한된 것이 아닙니다.)

해결책은 준비 목록을 유지하고 파일 디스크립터와 연관된 자료 구조에 준비됨으로 표시하는 것입니다. 이렇게 하면 애플리케이션은 어느 파일을 처리해야 하는지 기억하면서도 준비된 모든 파일을 라운드 로빈으로 처리할 수 있습니다. 이 방법은 이미 준비된 파일 디스크립터에 대해 이후에 받는 이벤트를 무시하는 것도 지원합니다.

-   **o 이벤트 캐시를 사용하는 경우...**

이벤트 캐시를 사용하거나 [epoll_wait(2)](https://man7.org/linux/man-pages/man2/epoll_wait.2.html)가 반환한 모든 파일 디스크립터를 저장하는 경우, 파일 디스크립터가 (즉, 이전 이벤트의 처리로 인해) 닫힌 것을 동적으로 표시하는 방법을 반드시 제공하세요. [epoll_wait(2)](https://man7.org/linux/man-pages/man2/epoll_wait.2.html)에서 이벤트 100개를 받았고, 47번 이벤트에서 어떤 조건 때문에 13번 이벤트가 닫힌다고 가정합시다. 구조체를 제거하고 13번 이벤트의 파일 디스크립터를 [close(2)](close.2.md)하면, 이벤트 캐시에는 여전히 그 파일 디스크립터를 기다리는 이벤트가 있다고 되어 있어 혼란이 생길 수 있습니다.

이에 대한 한 가지 해결책은 47번 이벤트를 처리하는 동안 `epoll_ctl`(`EPOLL_CTL_DEL`)을 호출해 파일 디스크립터 13을 삭제하고 [close(2)](close.2.md)한 다음, 연관된 자료 구조를 제거됨으로 표시하고 정리 목록에 연결하는 것입니다. 일괄 처리 중에 파일 디스크립터 13에 대한 다른 이벤트를 발견하면, 그 파일 디스크립터가 이전에 제거되었음을 알게 되므로 혼란이 생기지 않습니다.

## 버전

`epoll` API는 Linux 커널 2.5.44에서 도입되었습니다. glibc에는 버전 2.3.2에서 지원이 추가되었습니다.

## 표준 준수

`epoll` API는 Linux 고유입니다. 다른 일부 시스템도 비슷한 메커니즘을 제공합니다. 예를 들어 FreeBSD에는 *kqueue*가 있고 Solaris에는 `/dev/poll`이 있습니다.

## 참고 사항

epoll 파일 디스크립터를 통해 모니터링되는 파일 디스크립터의 집합은 프로세스의 `/proc/[pid]/fdinfo` 디렉터리에 있는 해당 epoll 파일 디스크립터의 항목을 통해 볼 수 있습니다. 자세한 내용은 [proc(5)](proc.5.md)을 참고하세요.

[kcmp(2)](https://man7.org/linux/man-pages/man2/kcmp.2.html) `KCMP_EPOLL_TFD` 작업을 사용해 파일 디스크립터가 epoll 인스턴스에 있는지 검사할 수 있습니다.

## 함께 보기

[epoll_create(2)](https://man7.org/linux/man-pages/man2/epoll_create.2.html), [epoll_create1(2)](https://man7.org/linux/man-pages/man2/epoll_create1.2.html), [epoll_ctl(2)](https://man7.org/linux/man-pages/man2/epoll_ctl.2.html), [epoll_wait(2)](https://man7.org/linux/man-pages/man2/epoll_wait.2.html), [poll(2)](poll.2.md), [select(2)](select.2.md)

## 저작권과 라이선스

이 문서는 Linux *man-pages* 프로젝트 릴리스 5.13에 있는 페이지의 한국어 번역입니다. 다음 블록의 처음 두 줄은 페이지 날짜와 원문 주소이며, 나머지는 원문 페이지 머리에 있는 저작권 고지와 라이선스를 적힌 그대로 옮긴 것입니다.

번역본은 같은 조건으로 배포합니다. 2026-12-24에 번역자(Anthropic이 만든 AI 모델 Claude)가 이 페이지를 변경했습니다. troff를 Markdown으로 변환하고 한국어로 번역했습니다.

```text
epoll(7) 2021-03-22
https://man7.org/linux/man-pages/man7/epoll.7.html

 Copyright (C) 2003  Davide Libenzi

%%%LICENSE_START(GPLv2+_SW_3_PARA)
 This program is free software; you can redistribute it and/or modify
 it under the terms of the GNU General Public License as published by
 the Free Software Foundation; either version 2 of the License, or
 (at your option) any later version.

 This program is distributed in the hope that it will be useful,
 but WITHOUT ANY WARRANTY; without even the implied warranty of
 MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 GNU General Public License for more details.

You should have received a copy of the GNU General Public
License along with this manual; if not, see
<http://www.gnu.org/licenses/>.
%%%LICENSE_END

 Davide Libenzi <davidel@xmailserver.org>
```
