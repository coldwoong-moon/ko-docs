<!-- 원문: https://man7.org/linux/man-pages/man7/socket.7.html | Linux (man-pages) 5.13 | 라이선스: 문서별 상이 | 번역 상태: 완료 -->

# socket(7)

## 이름

socket - Linux 소켓 인터페이스

## 개요

```c
#include <sys/socket.h>

sockfd = socket(int socket_family, int socket_type, int protocol);
```

## 설명

이 매뉴얼 페이지는 Linux 네트워킹 소켓 계층의 사용자 인터페이스를 설명합니다. BSD 호환 소켓은 사용자 프로세스와 커널의 네트워크 프로토콜 스택 사이의 균일한 인터페이스입니다. 프로토콜 모듈은 `AF_INET`, `AF_IPX`, `AF_PACKET` 같은 *프로토콜 패밀리*와 `SOCK_STREAM`이나 `SOCK_DGRAM` 같은 *소켓 유형*으로 분류됩니다. 패밀리와 유형에 대한 자세한 정보는 [socket(2)](https://man7.org/linux/man-pages/man2/socket.2.html)을 참고하세요.

### 소켓 계층 함수

이 함수들은 사용자 프로세스가 패킷을 보내거나 받고 다른 소켓 작업을 하는 데 사용합니다. 자세한 정보는 각각의 매뉴얼 페이지를 참고하세요.

[socket(2)](https://man7.org/linux/man-pages/man2/socket.2.html)은 소켓을 만들고, [connect(2)](https://man7.org/linux/man-pages/man2/connect.2.html)는 소켓을 원격 소켓 주소에 연결하며, [bind(2)](https://man7.org/linux/man-pages/man2/bind.2.html) 함수는 소켓을 로컬 소켓 주소에 바인드합니다. [listen(2)](https://man7.org/linux/man-pages/man2/listen.2.html)은 새 연결을 받아들여야 함을 소켓에 알리고, [accept(2)](https://man7.org/linux/man-pages/man2/accept.2.html)는 새로 들어온 연결을 가진 새 소켓을 얻는 데 사용합니다. [socketpair(2)](https://man7.org/linux/man-pages/man2/socketpair.2.html)는 연결된 익명 소켓 두 개를 반환합니다(`AF_UNIX` 같은 몇몇 로컬 패밀리에만 구현되어 있음).

[send(2)](https://man7.org/linux/man-pages/man2/send.2.html), [sendto(2)](https://man7.org/linux/man-pages/man2/sendto.2.html), [sendmsg(2)](https://man7.org/linux/man-pages/man2/sendmsg.2.html)는 소켓을 통해 데이터를 보내고, [recv(2)](https://man7.org/linux/man-pages/man2/recv.2.html), [recvfrom(2)](https://man7.org/linux/man-pages/man2/recvfrom.2.html), [recvmsg(2)](https://man7.org/linux/man-pages/man2/recvmsg.2.html)는 소켓에서 데이터를 받습니다. [poll(2)](poll.2.md)과 [select(2)](select.2.md)는 데이터가 도착하거나 데이터를 보낼 준비가 되기를 기다립니다. 또한 [write(2)](write.2.md), [writev(2)](https://man7.org/linux/man-pages/man2/writev.2.html), [sendfile(2)](https://man7.org/linux/man-pages/man2/sendfile.2.html), [read(2)](read.2.md), [readv(2)](https://man7.org/linux/man-pages/man2/readv.2.html) 같은 표준 I/O 작업을 사용해 데이터를 읽고 쓸 수 있습니다.

[getsockname(2)](https://man7.org/linux/man-pages/man2/getsockname.2.html)은 로컬 소켓 주소를 반환하고 [getpeername(2)](https://man7.org/linux/man-pages/man2/getpeername.2.html)은 원격 소켓 주소를 반환합니다. [getsockopt(2)](https://man7.org/linux/man-pages/man2/getsockopt.2.html)과 [setsockopt(2)](https://man7.org/linux/man-pages/man2/setsockopt.2.html)은 소켓 계층이나 프로토콜 옵션을 설정하거나 가져오는 데 사용합니다. [ioctl(2)](https://man7.org/linux/man-pages/man2/ioctl.2.html)은 다른 일부 옵션을 설정하거나 읽는 데 사용할 수 있습니다.

[close(2)](close.2.md)는 소켓을 닫는 데 사용합니다. [shutdown(2)](https://man7.org/linux/man-pages/man2/shutdown.2.html)은 전이중 소켓 연결의 일부를 닫습니다.

소켓에서는 탐색(seek)이나, 0이 아닌 위치로 [pread(2)](https://man7.org/linux/man-pages/man2/pread.2.html)나 [pwrite(2)](https://man7.org/linux/man-pages/man2/pwrite.2.html)를 호출하는 것이 지원되지 않습니다.

[fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html)을 사용해 소켓 파일 디스크립터에 `O_NONBLOCK` 플래그를 설정하면 소켓에서 논블로킹 I/O를 할 수 있습니다. 그러면 블록될 모든 작업이 (보통) `EAGAIN`을 반환하며(나중에 작업을 다시 시도해야 함), [connect(2)](https://man7.org/linux/man-pages/man2/connect.2.html)는 `EINPROGRESS` 오류를 반환합니다. 그런 다음 사용자는 [poll(2)](poll.2.md)이나 [select(2)](select.2.md)를 통해 다양한 이벤트를 기다릴 수 있습니다.

| I/O 이벤트 |  |  |
| --- | --- | --- |
| 이벤트 | poll 플래그 | 발생 시점 |
| 읽기 | POLLIN | 새 데이터가 도착했습니다. |
| 읽기 | POLLIN | 연결 설정이 완료되었습니다(연결 지향 소켓의 경우). |
| 읽기 | POLLHUP | 상대편이 연결 해제 요청을 시작했습니다. |
| 읽기 | POLLHUP | 연결이 끊어졌습니다(연결 지향 프로토콜만 해당). 소켓에 쓰면 `SIGPIPE`도 전송됩니다. |
| 쓰기 | POLLOUT | 소켓에 새 데이터를 쓸 만큼 충분한 송신 버퍼 공간이 있습니다. |
| 읽기/쓰기 | POLLIN \| POLLOUT | 나가는 [connect(2)](https://man7.org/linux/man-pages/man2/connect.2.html)가 완료되었습니다. |
| 읽기/쓰기 | POLLERR | 비동기 오류가 발생했습니다. |
| 읽기/쓰기 | POLLHUP | 상대편이 한 방향을 종료했습니다. |
| 예외 | POLLPRI | 긴급 데이터가 도착했습니다. 이때 `SIGURG`가 전송됩니다. |

[poll(2)](poll.2.md)과 [select(2)](select.2.md)의 대안은 커널이 `SIGIO` 시그널을 통해 애플리케이션에 이벤트를 알리게 하는 것입니다. 이를 위해 [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html)을 통해 소켓 파일 디스크립터에 `O_ASYNC` 플래그를 설정하고, [sigaction(2)](https://man7.org/linux/man-pages/man2/sigaction.2.html)을 통해 `SIGIO`에 대한 유효한 시그널 핸들러를 설치해야 합니다. 아래의 *시그널*에 대한 논의를 참고하세요.

### 소켓 주소 구조체

각 소켓 도메인에는 자체 소켓 주소 형식과 도메인별 주소 구조체가 있습니다. 이 구조체들은 모두 주소 구조체의 유형을 나타내는 정수 "family" 필드(`sa_family_t` 유형)로 시작합니다. 이를 통해 모든 소켓 도메인에 공통인 여러 시스템 콜(예: [connect(2)](https://man7.org/linux/man-pages/man2/connect.2.html), [bind(2)](https://man7.org/linux/man-pages/man2/bind.2.html), [accept(2)](https://man7.org/linux/man-pages/man2/accept.2.html), [getsockname(2)](https://man7.org/linux/man-pages/man2/getsockname.2.html), [getpeername(2)](https://man7.org/linux/man-pages/man2/getpeername.2.html))이 특정 소켓 주소의 도메인을 판별할 수 있습니다.

모든 유형의 소켓 주소를 소켓 API의 인터페이스에 전달할 수 있도록 *struct sockaddr* 유형이 정의되어 있습니다. 이 유형의 목적은 오로지 도메인별 소켓 주소 유형을 "일반" 유형으로 캐스팅할 수 있게 하여, 소켓 API 호출에서 유형 불일치에 대한 컴파일러 경고를 피하는 것입니다.

또한 소켓 API는 데이터 유형 `struct sockaddr_storage`를 제공합니다. 이 유형은 지원되는 모든 도메인별 소켓 주소 구조체를 담기에 적합합니다. 충분히 크고 적절히 정렬되어 있습니다. (특히 IPv6 소켓 주소를 담을 만큼 큽니다.) 이 구조체에는 실제로 저장된 소켓 주소의 유형을 식별하는 데 사용할 수 있는 다음 필드가 포함되어 있습니다.

```c
sa_family_t ss_family;
```

`sockaddr_storage` 구조체는 소켓 주소를 일반적인 방식으로 처리해야 하는 프로그램(예: IPv4와 IPv6 소켓 주소를 모두 다뤄야 하는 프로그램)에서 유용합니다.

### 소켓 옵션

아래에 나열된 소켓 옵션은 모든 소켓에 대해 소켓 수준을 `SOL_SOCKET`으로 설정하고 [setsockopt(2)](https://man7.org/linux/man-pages/man2/setsockopt.2.html)을 사용해 설정하거나 [getsockopt(2)](https://man7.org/linux/man-pages/man2/getsockopt.2.html)으로 읽을 수 있습니다. 달리 언급하지 않는 한 *optval*은 `int`에 대한 포인터입니다.

-   `SO_ACCEPTCONN`

    이 소켓이 [listen(2)](https://man7.org/linux/man-pages/man2/listen.2.html)으로 연결을 받아들이도록 표시되었는지를 나타내는 값을 반환합니다. 값 0은 수신 대기 소켓이 아님을, 값 1은 수신 대기 소켓임을 나타냅니다. 이 소켓 옵션은 읽기 전용입니다.

-   `SO_ATTACH_FILTER`(Linux 2.2부터), `SO_ATTACH_BPF`(Linux 3.19부터)

    들어오는 패킷의 필터로 사용할 고전 BPF(`SO_ATTACH_FILTER`) 또는 확장 BPF(`SO_ATTACH_BPF`) 프로그램을 소켓에 연결합니다. 필터 프로그램이 0을 반환하면 패킷은 버려집니다. 필터 프로그램이 패킷의 데이터 길이보다 작은 0이 아닌 값을 반환하면 패킷은 반환된 길이로 잘립니다. 필터가 반환한 값이 패킷의 데이터 길이보다 크거나 같으면 패킷은 수정 없이 통과합니다.

    `SO_ATTACH_FILTER`의 인수는 `<linux/filter.h>`에 정의된 `sock_fprog` 구조체입니다.

    ```c
    struct sock_fprog {
        unsigned short      len;
        struct sock_filter *filter;
    };
    ```

    `SO_ATTACH_BPF`의 인수는 [bpf(2)](https://man7.org/linux/man-pages/man2/bpf.2.html) 시스템 콜이 반환한 파일 디스크립터이며, `BPF_PROG_TYPE_SOCKET_FILTER` 유형의 프로그램을 가리켜야 합니다.

    이 옵션들은 한 소켓에 여러 번 설정할 수 있으며, 매번 이전 필터 프로그램을 대체합니다. 고전 버전과 확장 버전을 같은 소켓에 호출할 수 있지만, 이전 필터는 항상 대체되므로 소켓에 필터가 둘 이상 정의되는 일은 없습니다.

    고전 BPF와 확장 BPF는 모두 커널 소스 파일 `Documentation/networking/filter.txt`에 설명되어 있습니다.

-   `SO_ATTACH_REUSEPORT_CBPF`, `SO_ATTACH_REUSEPORT_EBPF`

    `SO_REUSEPORT` 옵션과 함께 사용하는 이 옵션들을 통해, 사용자는 reuseport 그룹(즉, `SO_REUSEPORT`가 설정되어 있고 같은 로컬 주소를 사용해 패킷을 받는 모든 소켓)의 소켓에 패킷이 할당되는 방식을 정의하는 고전 BPF(`SO_ATTACH_REUSEPORT_CBPF`) 또는 확장 BPF(`SO_ATTACH_REUSEPORT_EBPF`) 프로그램을 설정할 수 있습니다.

    BPF 프로그램은 패킷을 받아야 할 소켓을 나타내는 0부터 N-1 사이의 인덱스를 반환해야 합니다(여기서 N은 그룹에 있는 소켓의 수). BPF 프로그램이 유효하지 않은 인덱스를 반환하면 소켓 선택은 일반 `SO_REUSEPORT` 메커니즘으로 대체됩니다.

    소켓에는 그룹에 추가된 순서대로(즉, UDP 소켓은 [bind(2)](https://man7.org/linux/man-pages/man2/bind.2.html) 호출 순서, TCP 소켓은 [listen(2)](https://man7.org/linux/man-pages/man2/listen.2.html) 호출 순서) 번호가 매겨집니다. reuseport 그룹에 추가된 새 소켓은 BPF 프로그램을 상속합니다. ([close(2)](close.2.md)를 통해) reuseport 그룹에서 소켓이 제거되면, 그룹의 마지막 소켓이 닫힌 소켓의 위치로 이동합니다.

    이 옵션들은 그룹의 모든 소켓이 사용하는 현재 BPF 프로그램을 대체하기 위해 그룹에 있는 어떤 소켓에든 언제든지 반복해서 설정할 수 있습니다.

    `SO_ATTACH_REUSEPORT_CBPF`는 `SO_ATTACH_FILTER`와 같은 인수 유형을 받고, `SO_ATTACH_REUSEPORT_EBPF`는 `SO_ATTACH_BPF`와 같은 인수 유형을 받습니다.

    이 기능에 대한 UDP 지원은 Linux 4.5부터, TCP 지원은 Linux 4.6부터 사용할 수 있습니다.

-   `SO_BINDTODEVICE`

    전달된 인터페이스 이름에 지정된 대로 이 소켓을 “eth0” 같은 특정 장치에 바인드합니다. 이름이 빈 문자열이거나 옵션 길이가 0이면 소켓의 장치 바인딩이 제거됩니다. 전달되는 옵션은 최대 크기가 `IFNAMSIZ`인, 널로 끝나는 가변 길이 인터페이스 이름 문자열입니다. 소켓이 인터페이스에 바인드되면 그 특정 인터페이스에서 받은 패킷만 소켓이 처리합니다. 이는 일부 소켓 유형, 특히 `AF_INET` 소켓에서만 작동한다는 점에 유의하세요. 패킷 소켓에는 지원되지 않습니다(그 경우 일반 [bind(2)](https://man7.org/linux/man-pages/man2/bind.2.html)를 사용하세요).

    Linux 3.8 이전에는 이 소켓 옵션을 설정할 수는 있었지만 [getsockopt(2)](https://man7.org/linux/man-pages/man2/getsockopt.2.html)으로 가져올 수는 없었습니다. Linux 3.8부터는 읽을 수 있습니다. *optlen* 인수에는 장치 이름을 받는 데 사용할 수 있는 버퍼 크기를 넣어야 하며 `IFNAMSIZ`바이트로 하는 것이 좋습니다. 실제 장치 이름의 길이는 *optlen* 인수로 다시 보고됩니다.

-   `SO_BROADCAST`

    브로드캐스트 플래그를 설정하거나 가져옵니다. 활성화하면 데이터그램 소켓이 브로드캐스트 주소로 패킷을 보낼 수 있습니다. 이 옵션은 스트림 지향 소켓에는 효과가 없습니다.

-   `SO_BSDCOMPAT`

    BSD와 버그까지 동일한 호환성을 활성화합니다. 이는 Linux 2.0과 2.2의 UDP 프로토콜 모듈이 사용합니다. 활성화하면 UDP 소켓에 대해 받은 ICMP 오류가 사용자 프로그램에 전달되지 않습니다. 이후 커널 버전에서 이 옵션에 대한 지원은 단계적으로 중단되었습니다. Linux 2.4는 이를 조용히 무시하고, Linux 2.6은 프로그램이 이 옵션을 사용하면 커널 경고(printk())를 생성합니다. Linux 2.0은 이 옵션으로 원시 소켓에 대해서도 BSD와 버그까지 동일한 호환성 옵션(임의의 헤더 변경, 브로드캐스트 플래그 건너뛰기)을 활성화했지만, 이는 Linux 2.2에서 제거되었습니다.

-   `SO_DEBUG`

    소켓 디버깅을 활성화합니다. `CAP_NET_ADMIN` 기능 권한이 있거나 유효 사용자 ID가 0인 프로세스에만 허용됩니다.

-   `SO_DETACH_FILTER`(Linux 2.2부터), `SO_DETACH_BPF`(Linux 3.19부터)

    동의어인 이 두 옵션은 `SO_ATTACH_FILTER`나 `SO_ATTACH_BPF`로 소켓에 연결한 고전 또는 확장 BPF 프로그램을 제거하는 데 사용할 수 있습니다. 옵션 값은 무시됩니다.

-   `SO_DOMAIN`(Linux 2.6.32부터)

    소켓 도메인을 정수로 가져와 `AF_INET6` 같은 값을 반환합니다. 자세한 내용은 [socket(2)](https://man7.org/linux/man-pages/man2/socket.2.html)을 참고하세요. 이 소켓 옵션은 읽기 전용입니다.

-   `SO_ERROR`

    보류 중인 소켓 오류를 가져오고 지웁니다. 이 소켓 옵션은 읽기 전용입니다. 정수를 받습니다.

-   `SO_DONTROUTE`

    게이트웨이를 통해 보내지 않고 직접 연결된 호스트에만 보냅니다. 소켓 [send(2)](https://man7.org/linux/man-pages/man2/send.2.html) 작업에 `MSG_DONTROUTE` 플래그를 설정해도 같은 효과를 얻을 수 있습니다. 정수 불리언 플래그를 받습니다.

-   `SO_INCOMING_CPU`(Linux 3.19부터 가져오기 가능, Linux 4.4부터 설정 가능)

    소켓의 CPU 선호도를 설정하거나 가져옵니다. 정수 플래그를 받습니다.

    ```c
    int cpu = 1;
    setsockopt(fd, SOL_SOCKET, SO_INCOMING_CPU, &cpu,
               sizeof(cpu));
    ```

    단일 스트림의 모든 패킷(즉, 같은 4-튜플의 모든 패킷)은 특정 CPU와 연관된 단일 RX 큐에 도착하므로, 일반적인 사용 사례는 RX 큐마다 수신 대기 프로세스를 하나씩 두고, RX 큐를 처리하는 것과 같은 CPU에 있는 수신 대기자가 들어오는 흐름을 처리하게 하는 것입니다. 이렇게 하면 최적의 NUMA 동작을 얻고 CPU 캐시를 활성 상태로 유지할 수 있습니다.

-   `SO_INCOMING_NAPI_ID`(Linux 4.12부터 가져오기 가능)

    해당 소켓과 연관된 마지막 패킷을 받은 RX 큐와 연관된, NAPI ID라는 시스템 수준의 고유 ID를 반환합니다.

    애플리케이션은 이를 사용해, 흐름과 연관된 패킷을 받은 RX 큐를 기준으로 들어오는 흐름을 워커 스레드에 나눌 수 있습니다. 각 워커 스레드를 NIC 하드웨어 수신 큐와 연관시키고 그 RX 큐에서 받은 모든 연결 요청을 처리하게 할 수 있습니다. 애플리케이션 스레드와 하드웨어 NIC 큐 사이의 이 매핑은 NIC에서 애플리케이션으로의 데이터 흐름을 간소화합니다.

-   `SO_KEEPALIVE`

    연결 지향 소켓에서 keep-alive 메시지의 전송을 활성화합니다. 정수 불리언 플래그를 받습니다.

-   `SO_LINGER`

    `SO_LINGER` 옵션을 설정하거나 가져옵니다. 인수는 *linger* 구조체입니다.

    ```c
    struct linger {
        int l_onoff;    /* linger active */
        int l_linger;   /* how many seconds to linger for */
    };
    ```

    활성화하면, 소켓의 대기열에 있는 모든 메시지를 성공적으로 보내거나 linger 시간 제한에 도달할 때까지 [close(2)](close.2.md)나 [shutdown(2)](https://man7.org/linux/man-pages/man2/shutdown.2.html)이 반환되지 않습니다. 그렇지 않으면 호출은 즉시 반환되고 닫기는 백그라운드에서 이루어집니다. [exit(2)](https://man7.org/linux/man-pages/man2/exit.2.html)의 일부로 소켓이 닫힐 때는 항상 백그라운드에서 linger합니다.

-   `SO_LOCK_FILTER`

    이 옵션을 설정하면 소켓과 연관된 필터를 변경할 수 없게 됩니다. 이 필터에는 소켓 옵션 `SO_ATTACH_FILTER`, `SO_ATTACH_BPF`, `SO_ATTACH_REUSEPORT_CBPF`, `SO_ATTACH_REUSEPORT_EBPF`를 사용해 설정한 모든 필터가 포함됩니다.

    일반적인 사용 사례는 특권 프로세스가 원시 소켓을 설정하고(`CAP_NET_RAW` 기능 권한이 필요한 작업), 제한적인 필터를 적용하고, `SO_LOCK_FILTER` 옵션을 설정한 다음, 자신의 특권을 버리거나 UNIX 도메인 소켓을 통해 소켓 파일 디스크립터를 비특권 프로세스에 전달하는 것입니다.

    `SO_LOCK_FILTER` 옵션을 활성화한 뒤에는, 소켓에 연결된 필터를 변경하거나 제거하려는 시도 또는 `SO_LOCK_FILTER` 옵션을 비활성화하려는 시도가 `EPERM` 오류로 실패합니다.

-   `SO_MARK`(Linux 2.6.25부터)

    이 소켓을 통해 보내는 각 패킷의 마크를 설정합니다(netfilter MARK 타깃과 비슷하지만 소켓 기반). 마크 변경은 netfilter 없이 마크 기반 라우팅을 하거나 패킷 필터링을 하는 데 사용할 수 있습니다. 이 옵션을 설정하려면 `CAP_NET_ADMIN` 기능 권한이 필요합니다.

-   `SO_OOBINLINE`

    이 옵션이 활성화되면 대역 외 데이터가 수신 데이터 스트림에 직접 배치됩니다. 그렇지 않으면 대역 외 데이터는 수신할 때 `MSG_OOB` 플래그가 설정된 경우에만 전달됩니다.

-   `SO_PASSCRED`

    `SCM_CREDENTIALS` 제어 메시지의 수신을 활성화하거나 비활성화합니다. 자세한 정보는 [unix(7)](unix.7.md)를 참고하세요.

-   `SO_PASSSEC`

    `SCM_SECURITY` 제어 메시지의 수신을 활성화하거나 비활성화합니다. 자세한 정보는 [unix(7)](unix.7.md)를 참고하세요.

-   `SO_PEEK_OFF`(Linux 3.4부터)

    현재 [unix(7)](unix.7.md) 소켓에만 지원되는 이 옵션은 `MSG_PEEK` 플래그와 함께 사용하는 [recv(2)](https://man7.org/linux/man-pages/man2/recv.2.html) 시스템 콜의 "peek 오프셋" 값을 설정합니다.

    이 옵션을 음수 값으로 설정하면(모든 새 소켓에는 -1로 설정됨) 전통적인 동작이 제공됩니다. 즉, `MSG_PEEK` 플래그를 사용한 [recv(2)](https://man7.org/linux/man-pages/man2/recv.2.html)는 큐의 앞쪽에서 데이터를 엿봅니다.

    이 옵션을 0 이상의 값으로 설정하면, 소켓의 대기열에 있는 데이터에 대한 다음 엿보기는 옵션 값으로 지정한 바이트 오프셋에서 이루어집니다. 동시에 "peek 오프셋"은 큐에서 엿본 바이트 수만큼 증가하므로, 이후의 엿보기는 큐에 있는 다음 데이터를 반환합니다.

    `MSG_PEEK` 플래그 없이 [recv(2)](https://man7.org/linux/man-pages/man2/recv.2.html)(또는 비슷한 것)를 호출해 큐의 앞쪽에서 데이터가 제거되면, "peek 오프셋"은 제거된 바이트 수만큼 감소합니다. 다시 말해 `MSG_PEEK` 플래그 없이 데이터를 받으면, 대기열 데이터에서 올바른 상대 위치를 유지하도록 "peek 오프셋"이 조정됩니다. 따라서 이후의 엿보기는 데이터가 제거되지 않았다면 가져왔을 데이터를 가져옵니다.

    데이터그램 소켓의 경우 "peek 오프셋"이 패킷의 중간을 가리키면, 반환되는 데이터에 `MSG_TRUNC` 플래그가 표시됩니다.

    다음 예는 `SO_PEEK_OFF`의 사용법을 보여 줍니다. 스트림 소켓의 대기열에 다음 입력 데이터가 있다고 가정합시다.

    ```text
    aabbccddeeff
    ```

    다음 [recv(2)](https://man7.org/linux/man-pages/man2/recv.2.html) 호출 순서는 주석에 적힌 효과를 냅니다.

    ```c
    int ov = 4;                  // Set peek offset to 4
    setsockopt(fd, SOL_SOCKET, SO_PEEK_OFF, &ov, sizeof(ov));

    recv(fd, buf, 2, MSG_PEEK);  // Peeks "cc"; offset set to 6
    recv(fd, buf, 2, MSG_PEEK);  // Peeks "dd"; offset set to 8
    recv(fd, buf, 2, 0);         // Reads "aa"; offset set to 6
    recv(fd, buf, 2, MSG_PEEK);  // Peeks "ee"; offset set to 8
    ```

-   `SO_PEERCRED`

    이 소켓에 연결된 상대 프로세스의 자격 증명을 반환합니다. 자세한 내용은 [unix(7)](unix.7.md)를 참고하세요.

-   `SO_PEERSEC`(Linux 2.6.2부터)

    이 소켓에 연결된 상대 소켓의 보안 컨텍스트를 반환합니다. 자세한 내용은 [unix(7)](unix.7.md)와 [ip(7)](ip.7.md)를 참고하세요.

-   `SO_PRIORITY`

    이 소켓에서 보내는 모든 패킷에 프로토콜이 정의한 우선순위를 설정합니다. Linux는 이 값을 사용해 네트워킹 큐의 순서를 정합니다. 선택된 장치 큐잉 규칙에 따라 우선순위가 높은 패킷이 먼저 처리될 수 있습니다. 0부터 6까지의 범위를 벗어난 우선순위를 설정하려면 `CAP_NET_ADMIN` 기능 권한이 필요합니다.

-   `SO_PROTOCOL`(Linux 2.6.32부터)

    소켓 프로토콜을 정수로 가져와 `IPPROTO_SCTP` 같은 값을 반환합니다. 자세한 내용은 [socket(2)](https://man7.org/linux/man-pages/man2/socket.2.html)을 참고하세요. 이 소켓 옵션은 읽기 전용입니다.

-   `SO_RCVBUF`

    최대 소켓 수신 버퍼를 바이트 단위로 설정하거나 가져옵니다. [setsockopt(2)](https://man7.org/linux/man-pages/man2/setsockopt.2.html)을 사용해 설정하면 커널은 (관리용 오버헤드를 위한 공간을 확보하기 위해) 이 값을 두 배로 늘리며, [getsockopt(2)](https://man7.org/linux/man-pages/man2/getsockopt.2.html)은 이 두 배가 된 값을 반환합니다. 기본값은 `/proc/sys/net/core/rmem_default` 파일로 설정하고, 허용되는 최댓값은 `/proc/sys/net/core/rmem_max` 파일로 설정합니다. 이 옵션의 최소(두 배가 된) 값은 256입니다.

-   `SO_RCVBUFFORCE`(Linux 2.6.14부터)

    이 소켓 옵션을 사용하면 특권(`CAP_NET_ADMIN`) 프로세스가 `SO_RCVBUF`와 같은 작업을 수행하면서 `rmem_max` 제한을 재정의할 수 있습니다.

-   `SO_RCVLOWAT`과 `SO_SNDLOWAT`

    소켓 계층이 데이터를 프로토콜에 전달하거나(`SO_SNDLOWAT`) 수신 시 사용자에게 전달하기(`SO_RCVLOWAT`) 위해 버퍼에 있어야 하는 최소 바이트 수를 지정합니다. 이 두 값은 1로 초기화됩니다. `SO_SNDLOWAT`은 Linux에서 변경할 수 없습니다([setsockopt(2)](https://man7.org/linux/man-pages/man2/setsockopt.2.html)이 `ENOPROTOOPT` 오류로 실패함). `SO_RCVLOWAT`은 Linux 2.4부터만 변경할 수 있습니다.

    Linux 2.6.28 이전에는 Linux에서 [select(2)](select.2.md), [poll(2)](poll.2.md), [epoll(7)](epoll.7.md)이 `SO_RCVLOWAT` 설정을 따르지 않았으며, 데이터가 1바이트만 있어도 소켓을 읽을 수 있는 것으로 표시했습니다. 그러면 이후 소켓에서 읽기가 `SO_RCVLOWAT`바이트를 사용할 수 있을 때까지 블록됩니다. Linux 2.6.28부터 [select(2)](select.2.md), [poll(2)](poll.2.md), [epoll(7)](epoll.7.md)은 최소 `SO_RCVLOWAT`바이트를 사용할 수 있는 경우에만 소켓을 읽을 수 있는 것으로 표시합니다.

-   `SO_RCVTIMEO`와 `SO_SNDTIMEO`

    오류를 보고할 때까지의 수신 또는 송신 시간 제한을 지정합니다. 인수는 *struct timeval*입니다. 입력이나 출력 함수가 이 시간 동안 블록되고 데이터를 보내거나 받았으면, 그 함수의 반환값은 전송된 데이터의 양입니다. 데이터가 전송되지 않은 채 시간 제한에 도달하면, 소켓이 논블로킹으로 지정된 것처럼 `errno`가 `EAGAIN`이나 `EWOULDBLOCK` 또는 ([connect(2)](https://man7.org/linux/man-pages/man2/connect.2.html)의 경우) `EINPROGRESS`로 설정되고 -1이 반환됩니다. 시간 제한을 0(기본값)으로 설정하면 작업에 시간 제한이 적용되지 않습니다. 시간 제한은 소켓 I/O를 수행하는 시스템 콜(예: [read(2)](read.2.md), [recvmsg(2)](https://man7.org/linux/man-pages/man2/recvmsg.2.html), [send(2)](https://man7.org/linux/man-pages/man2/send.2.html), [sendmsg(2)](https://man7.org/linux/man-pages/man2/sendmsg.2.html))에만 효과가 있으며, [select(2)](select.2.md), [poll(2)](poll.2.md), [epoll_wait(2)](https://man7.org/linux/man-pages/man2/epoll_wait.2.html) 등에는 효과가 없습니다.

-   `SO_REUSEADDR`

    [bind(2)](https://man7.org/linux/man-pages/man2/bind.2.html) 호출에 제공된 주소를 검증하는 데 사용하는 규칙이 로컬 주소의 재사용을 허용해야 함을 나타냅니다. `AF_INET` 소켓의 경우 이는 그 주소에 바인드된 활성 수신 대기 소켓이 있는 경우를 제외하고 소켓이 바인드할 수 있다는 의미입니다. 수신 대기 소켓이 특정 포트와 함께 `INADDR_ANY`에 바인드되어 있으면 어떤 로컬 주소로도 이 포트에 바인드할 수 없습니다. 인수는 정수 불리언 플래그입니다.

-   `SO_REUSEPORT`(Linux 3.9부터)

    여러 `AF_INET`이나 `AF_INET6` 소켓이 동일한 소켓 주소에 바인드될 수 있게 합니다. 이 옵션은 소켓에 [bind(2)](https://man7.org/linux/man-pages/man2/bind.2.html)를 호출하기 전에 (첫 번째 소켓을 포함해) 각 소켓에 설정해야 합니다. 포트 가로채기를 막기 위해, 같은 주소에 바인드하는 모든 프로세스의 유효 UID가 같아야 합니다. 이 옵션은 TCP와 UDP 소켓 모두에 사용할 수 있습니다.

    TCP 소켓의 경우, 이 옵션을 사용하면 각 스레드에 별개의 수신 대기 소켓을 사용해 멀티스레드 서버의 [accept(2)](https://man7.org/linux/man-pages/man2/accept.2.html) 부하 분산을 개선할 수 있습니다. 이는 연결을 분배하는 단일 [accept(2)](https://man7.org/linux/man-pages/man2/accept.2.html) 스레드를 사용하거나, 여러 스레드가 같은 소켓에서 [accept(2)](https://man7.org/linux/man-pages/man2/accept.2.html)하려고 경쟁하게 하는 전통적인 기법에 비해 더 나은 부하 분산을 제공합니다.

    UDP 소켓의 경우, 이 옵션을 사용하면 여러 프로세스가 같은 소켓에서 데이터그램을 받으려고 경쟁하게 하는 전통적인 기법에 비해 들어오는 데이터그램을 여러 프로세스(또는 스레드)에 더 잘 분배할 수 있습니다.

-   `SO_RXQ_OVFL`(Linux 2.6.33부터)

    소켓이 생성된 이후 버린 패킷 수를 나타내는 부호 없는 32비트 값 보조 메시지(cmsg)를 받은 skb에 첨부해야 함을 나타냅니다.

-   `SO_SELECT_ERR_QUEUE`(Linux 3.10부터)

    소켓에 이 옵션이 설정되어 있으면, 소켓의 오류 상태가 [select(2)](select.2.md)의 *exceptfds* 집합을 통해서만 알림을 일으키지 않습니다. 마찬가지로 [poll(2)](poll.2.md)도 `POLLERR` 이벤트가 반환될 때마다 `POLLPRI`를 반환합니다.

    배경: 이 옵션은 오류 상태에 의한 깨우기가 [select(2)](select.2.md)의 *readfds*와 *writefds* 집합을 통해서만 발생하던 때에 추가되었습니다. 소켓에서 읽을 수 있는 일반 데이터에 대한 알림을 (*readfds*를 통해) 동시에 받지 않고도 *exceptfds* 인수를 통해 오류 상태를 모니터링할 수 있게 하려고 추가되었습니다. Linux 4.16의 변경 이후, 원하는 알림을 얻기 위해 이 플래그를 사용할 필요는 더 이상 없습니다. 그래도 이 옵션은 하위 호환성을 위해 유지됩니다.

-   `SO_SNDBUF`

    최대 소켓 송신 버퍼를 바이트 단위로 설정하거나 가져옵니다. [setsockopt(2)](https://man7.org/linux/man-pages/man2/setsockopt.2.html)을 사용해 설정하면 커널은 (관리용 오버헤드를 위한 공간을 확보하기 위해) 이 값을 두 배로 늘리며, [getsockopt(2)](https://man7.org/linux/man-pages/man2/getsockopt.2.html)은 이 두 배가 된 값을 반환합니다. 기본값은 `/proc/sys/net/core/wmem_default` 파일로 설정하고, 허용되는 최댓값은 `/proc/sys/net/core/wmem_max` 파일로 설정합니다. 이 옵션의 최소(두 배가 된) 값은 2048입니다.

-   `SO_SNDBUFFORCE`(Linux 2.6.14부터)

    이 소켓 옵션을 사용하면 특권(`CAP_NET_ADMIN`) 프로세스가 `SO_SNDBUF`와 같은 작업을 수행하면서 `wmem_max` 제한을 재정의할 수 있습니다.

-   `SO_TIMESTAMP`

    `SO_TIMESTAMP` 제어 메시지의 수신을 활성화하거나 비활성화합니다. 타임스탬프 제어 메시지는 수준 `SOL_SOCKET`과 `cmsg_type` `SCM_TIMESTAMP`로 전송됩니다. `cmsg_data` 필드는 이 호출에서 사용자에게 전달된 마지막 패킷의 수신 시간을 나타내는 *struct timeval*입니다. 제어 메시지에 대한 자세한 내용은 [cmsg(3)](https://man7.org/linux/man-pages/man3/cmsg.3.html)를 참고하세요.

-   `SO_TIMESTAMPNS`(Linux 2.6.22부터)

    `SO_TIMESTAMPNS` 제어 메시지의 수신을 활성화하거나 비활성화합니다. 타임스탬프 제어 메시지는 수준 `SOL_SOCKET`과 `cmsg_type` `SCM_TIMESTAMPNS`로 전송됩니다. `cmsg_data` 필드는 이 호출에서 사용자에게 전달된 마지막 패킷의 수신 시간을 나타내는 *struct timespec*입니다. 타임스탬프에 사용하는 시계는 `CLOCK_REALTIME`입니다. 제어 메시지에 대한 자세한 내용은 [cmsg(3)](https://man7.org/linux/man-pages/man3/cmsg.3.html)를 참고하세요.

    한 소켓에서 `SO_TIMESTAMP`와 `SO_TIMESTAMPNS`를 섞어 쓸 수 없습니다. 두 모드는 상호 배타적입니다.

-   `SO_TYPE`

    소켓 유형을 정수로 가져옵니다(예: `SOCK_STREAM`). 이 소켓 옵션은 읽기 전용입니다.

-   `SO_BUSY_POLL`(Linux 3.11부터)

    데이터가 없을 때 블로킹 수신에서 바쁜 폴링(busy poll)을 할 대략적인 시간을 마이크로초 단위로 설정합니다. 이 값을 늘리려면 `CAP_NET_ADMIN`이 필요합니다. 이 옵션의 기본값은 `/proc/sys/net/core/busy_read` 파일로 제어합니다.

    `/proc/sys/net/core/busy_poll` 파일의 값은 [select(2)](select.2.md)와 [poll(2)](poll.2.md)이 `SO_BUSY_POLL`이 설정된 소켓에서 동작하면서 보고할 이벤트를 찾지 못했을 때 바쁜 폴링을 얼마나 오래 할지 결정합니다.

    두 경우 모두 바쁜 폴링은 소켓이 이 옵션을 지원하는 네트워크 장치에서 마지막으로 데이터를 받은 경우에만 수행됩니다.

    바쁜 폴링은 일부 애플리케이션의 지연 시간을 개선할 수 있지만, CPU 사용률과 전력 사용량을 모두 늘리므로 사용할 때 주의해야 합니다.

### 시그널

(로컬 쪽이나 원격 쪽에 의해) 종료된 연결 지향 소켓에 쓰면, 쓰는 프로세스에 `SIGPIPE`가 전송되고 `EPIPE`가 반환됩니다. 쓰기 호출에 `MSG_NOSIGNAL` 플래그를 지정하면 시그널이 전송되지 않습니다.

`FIOSETOWN` [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html)이나 `SIOCSPGRP` [ioctl(2)](https://man7.org/linux/man-pages/man2/ioctl.2.html)로 요청하면, I/O 이벤트가 발생할 때 `SIGIO`가 전송됩니다. 시그널 핸들러에서 [poll(2)](poll.2.md)이나 [select(2)](select.2.md)를 사용해 이벤트가 어느 소켓에서 발생했는지 알아낼 수 있습니다. (Linux 2.2에서의) 대안은 `F_SETSIG` [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html)을 사용해 실시간 시그널을 설정하는 것입니다. 그러면 실시간 시그널의 핸들러가 `siginfo_t`의 `si_fd` 필드에 파일 디스크립터가 담긴 상태로 호출됩니다. 자세한 정보는 [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html)을 참고하세요.

일부 상황(예: 여러 프로세스가 단일 소켓에 접근하는 경우)에서는 프로세스가 시그널에 반응할 때 `SIGIO`를 일으킨 조건이 이미 사라졌을 수 있습니다. 이런 일이 발생하면 Linux가 나중에 시그널을 다시 보내므로 프로세스는 다시 기다려야 합니다.

### /proc 인터페이스

핵심 소켓 네트워킹 매개변수는 `/proc/sys/net/core/` 디렉터리의 파일을 통해 접근할 수 있습니다.

-   `rmem_default`

    소켓 수신 버퍼의 기본 설정이 바이트 단위로 들어 있습니다.

-   `rmem_max`

    사용자가 `SO_RCVBUF` 소켓 옵션을 사용해 설정할 수 있는 최대 소켓 수신 버퍼 크기가 바이트 단위로 들어 있습니다.

-   `wmem_default`

    소켓 송신 버퍼의 기본 설정이 바이트 단위로 들어 있습니다.

-   `wmem_max`

    사용자가 `SO_SNDBUF` 소켓 옵션을 사용해 설정할 수 있는 최대 소켓 송신 버퍼 크기가 바이트 단위로 들어 있습니다.

-   `message_cost`와 `message_burst`

    외부 네트워크 이벤트로 인한 경고 메시지의 부하를 제한하는 데 사용하는 토큰 버킷 필터를 구성합니다.

-   `netdev_max_backlog`

    전역 입력 큐에 있는 패킷의 최대 수입니다.

-   `optmem_max`

    소켓별 보조 데이터와 iovec 같은 사용자 제어 데이터의 최대 길이입니다.

### ioctl

이 작업들은 [ioctl(2)](https://man7.org/linux/man-pages/man2/ioctl.2.html)을 사용해 접근할 수 있습니다.

```c
error = ioctl(ip_socket, ioctl_type, &value_result);
```

-   `SIOCGSTAMP`

    사용자에게 전달된 마지막 패킷의 수신 타임스탬프가 담긴 *struct timeval*을 반환합니다. 이는 정확한 왕복 시간 측정에 유용합니다. *struct timeval*의 설명은 [setitimer(2)](https://man7.org/linux/man-pages/man2/setitimer.2.html)를 참고하세요. 이 ioctl은 소켓에 소켓 옵션 `SO_TIMESTAMP`와 `SO_TIMESTAMPNS`가 설정되지 않은 경우에만 사용해야 합니다. 그렇지 않으면 `SO_TIMESTAMP`와 `SO_TIMESTAMPNS`가 설정되지 않은 동안 받은 마지막 패킷의 타임스탬프를 반환하거나, 그런 패킷을 받은 적이 없으면 실패합니다(즉, [ioctl(2)](https://man7.org/linux/man-pages/man2/ioctl.2.html)이 -1을 반환하고 `errno`가 `ENOENT`로 설정됨).

-   `SIOCSPGRP`

    I/O가 가능해지거나 긴급 데이터를 사용할 수 있을 때 `SIGIO`나 `SIGURG` 시그널을 받을 프로세스 또는 프로세스 그룹을 설정합니다. 인수는 `pid_t`에 대한 포인터입니다. 자세한 내용은 [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html)의 `F_SETOWN` 설명을 참고하세요.

-   `FIOASYNC`

    소켓의 비동기 I/O 모드를 활성화하거나 비활성화하도록 `O_ASYNC` 플래그를 변경합니다. 비동기 I/O 모드란 새 I/O 이벤트가 발생할 때 `SIGIO` 시그널이나 `F_SETSIG`로 설정한 시그널이 발생하는 것을 의미합니다.

    인수는 정수 불리언 플래그입니다. (이 작업은 [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html)을 사용해 `O_ASYNC` 플래그를 설정하는 것과 같습니다.)

-   `SIOCGPGRP`

    `SIGIO`나 `SIGURG` 시그널을 받는 현재 프로세스 또는 프로세스 그룹을 가져옵니다. 설정된 것이 없으면 0입니다.

유효한 [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html) 작업은 다음과 같습니다.

-   `FIOGETOWN`

    `SIOCGPGRP` [ioctl(2)](https://man7.org/linux/man-pages/man2/ioctl.2.html)과 같습니다.

-   `FIOSETOWN`

    `SIOCSPGRP` [ioctl(2)](https://man7.org/linux/man-pages/man2/ioctl.2.html)과 같습니다.

## 버전

`SO_BINDTODEVICE`는 Linux 2.0.30에서 도입되었습니다. `SO_PASSCRED`는 Linux 2.2에서 새로 추가되었습니다. `/proc` 인터페이스는 Linux 2.2에서 도입되었습니다. `SO_RCVTIMEO`와 `SO_SNDTIMEO`는 Linux 2.3.41부터 지원됩니다. 그 이전에는 시간 제한이 프로토콜별 설정으로 고정되어 있어 읽거나 쓸 수 없었습니다.

## 참고 사항

Linux는 송신/수신 버퍼의 절반이 내부 커널 구조체에 사용된다고 가정합니다. 따라서 해당 `/proc` 파일의 값은 회선에서 관찰할 수 있는 값의 두 배입니다.

Linux는 포트에 [bind(2)](https://man7.org/linux/man-pages/man2/bind.2.html)를 수행한 이전 프로그램과 포트를 재사용하려는 프로그램 양쪽에서 `SO_REUSEADDR` 옵션을 설정한 경우에만 이 옵션으로 포트 재사용을 허용합니다. 이는 나중 프로그램만 `SO_REUSEADDR` 옵션을 설정하면 되는 일부 구현(예: FreeBSD)과 다릅니다. 예를 들어 서버 프로그램은 항상 이 옵션을 설정하도록 설계되므로 일반적으로 이 차이는 드러나지 않습니다.

## 함께 보기

[wireshark(1)](https://man7.org/linux/man-pages/man1/wireshark.1.html), [bpf(2)](https://man7.org/linux/man-pages/man2/bpf.2.html), [connect(2)](https://man7.org/linux/man-pages/man2/connect.2.html), [getsockopt(2)](https://man7.org/linux/man-pages/man2/getsockopt.2.html), [setsockopt(2)](https://man7.org/linux/man-pages/man2/setsockopt.2.html), [socket(2)](https://man7.org/linux/man-pages/man2/socket.2.html), [pcap(3)](https://man7.org/linux/man-pages/man3/pcap.3.html), [address_families(7)](https://man7.org/linux/man-pages/man7/address_families.7.html), [capabilities(7)](capabilities.7.md), [ddp(7)](https://man7.org/linux/man-pages/man7/ddp.7.html), [ip(7)](ip.7.md), [ipv6(7)](https://man7.org/linux/man-pages/man7/ipv6.7.html), [packet(7)](https://man7.org/linux/man-pages/man7/packet.7.html), [tcp(7)](tcp.7.md), [udp(7)](https://man7.org/linux/man-pages/man7/udp.7.html), [unix(7)](unix.7.md), [tcpdump(8)](https://man7.org/linux/man-pages/man8/tcpdump.8.html)

## 저작권과 라이선스

이 문서는 Linux *man-pages* 프로젝트 릴리스 5.13에 있는 페이지의 한국어 번역입니다. 다음 블록의 처음 두 줄은 페이지 날짜와 원문 주소이며, 나머지는 원문 페이지 머리에 있는 저작권 고지와 라이선스를 적힌 그대로 옮긴 것입니다.

번역본은 같은 조건으로 배포합니다. 2026-12-24에 번역자(Anthropic이 만든 AI 모델 Claude)가 이 페이지를 변경했습니다. troff를 Markdown으로 변환하고 한국어로 번역했습니다.

```text
socket(7) 2021-03-22
https://man7.org/linux/man-pages/man7/socket.7.html

This man page is Copyright (C) 1999 Andi Kleen <ak@muc.de>.
and copyright (c) 1999 Matthew Wilcox.

%%%LICENSE_START(VERBATIM_ONE_PARA)
Permission is granted to distribute possibly modified copies
of this page provided the header is included verbatim,
and in case of nontrivial modification author and date
of the modification is added to the header.
%%%LICENSE_END

2002-10-30, Michael Kerrisk, <mtk.manpages@gmail.com>
Added description of SO_ACCEPTCONN
2004-05-20, aeb, added SO_RCVTIMEO/SO_SNDTIMEO text.
Modified, 27 May 2004, Michael Kerrisk <mtk.manpages@gmail.com>
    Added notes on capability requirements
A few small grammar fixes
2010-06-13 Jan Engelhardt <jengelh@medozas.de>
Documented SO_DOMAIN and SO_PROTOCOL.

FIXME
The following are not yet documented:

SO_PEERNAME (2.4?)
get only
Seems to do something similar to getpeername(), but then
why is it necessary / how does it differ?

SO_TIMESTAMPING (2.6.30)
Documentation/networking/timestamping.txt
commit cb9eff097831007afb30d64373f29d99825d0068
Author: Patrick Ohly <patrick.ohly@intel.com>

 SO_WIFI_STATUS (3.3)
commit 6e3e939f3b1bf8534b32ad09ff199d88800835a0
Author: Johannes Berg <johannes.berg@intel.com>
Also: SCM_WIFI_STATUS

SO_NOFCS (3.4)
commit 3bdc0eba0b8b47797f4a76e377dd8360f317450f
Author: Ben Greear <greearb@candelatech.com>

 SO_GET_FILTER (3.8)
commit a8fc92778080c845eaadc369a0ecf5699a03bef0
Author: Pavel Emelyanov <xemul@parallels.com>

SO_MAX_PACING_RATE (3.13)
commit 62748f32d501f5d3712a7c372bbb92abc7c62bc7
Author: Eric Dumazet <edumazet@google.com>

SO_BPF_EXTENSIONS (3.14)
commit ea02f9411d9faa3553ed09ce0ec9f00ceae9885e
Author: Michal Sekletar <msekleta@redhat.com>
```
