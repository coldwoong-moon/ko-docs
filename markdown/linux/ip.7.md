<!-- 원문: https://man7.org/linux/man-pages/man7/ip.7.html | Linux (man-pages) 5.13 | 라이선스: 문서별 상이 | 번역 상태: 완료 -->

# ip(7)

## 이름

ip - Linux IPv4 프로토콜 구현

## 개요

```c
#include <sys/socket.h>
#include <netinet/in.h>
#include <netinet/ip.h> /* superset of previous */

tcp_socket = socket(AF_INET, SOCK_STREAM, 0);
udp_socket = socket(AF_INET, SOCK_DGRAM, 0);
raw_socket = socket(AF_INET, SOCK_RAW, protocol);
```

## 설명

Linux는 RFC 791과 RFC 1122에 설명된 인터넷 프로토콜 버전 4를 구현합니다. `ip`에는 RFC 1112를 따르는 레벨 2 멀티캐스팅 구현이 들어 있습니다. 패킷 필터를 포함한 IP 라우터도 들어 있습니다.

프로그래밍 인터페이스는 BSD 소켓과 호환됩니다. 소켓에 대한 자세한 정보는 [socket(7)](socket.7.md)을 참고하세요.

IP 소켓은 [socket(2)](https://man7.org/linux/man-pages/man2/socket.2.html)을 사용해 만듭니다.

```text
socket(AF_INET, socket_type, protocol);
```

유효한 소켓 유형에는 스트림 소켓을 여는 `SOCK_STREAM`, 데이터그램 소켓을 여는 `SOCK_DGRAM`, IP 프로토콜에 직접 접근하는 [raw(7)](https://man7.org/linux/man-pages/man7/raw.7.html) 소켓을 여는 `SOCK_RAW`가 있습니다.

`protocol`은 받거나 보낼 IP 헤더에 있는 IP 프로토콜입니다. `protocol`의 유효한 값은 다음과 같습니다.

-   [tcp(7)](tcp.7.md) 스트림 소켓의 경우 0과 `IPPROTO_TCP`

-   [udp(7)](https://man7.org/linux/man-pages/man7/udp.7.html) 데이터그램 소켓의 경우 0과 `IPPROTO_UDP`

-   [sctp(7)](https://man7.org/linux/man-pages/man7/sctp.7.html) 스트림 소켓의 경우 `IPPROTO_SCTP`

-   [udplite(7)](https://man7.org/linux/man-pages/man7/udplite.7.html) 데이터그램 소켓의 경우 `IPPROTO_UDPLITE`

`SOCK_RAW`의 경우 RFC 1700 할당 번호에 정의된 유효한 IANA IP 프로토콜을 지정할 수 있습니다.

프로세스가 새로 들어오는 패킷이나 연결을 받으려면 [bind(2)](https://man7.org/linux/man-pages/man2/bind.2.html)를 사용해 소켓을 로컬 인터페이스 주소에 바인드해야 합니다. 이 경우 주어진 로컬 (주소, 포트) 쌍에는 IP 소켓을 하나만 바인드할 수 있습니다. bind 호출에 `INADDR_ANY`를 지정하면 소켓은 *모든* 로컬 인터페이스에 바인드됩니다. 바인드되지 않은 소켓에 [listen(2)](https://man7.org/linux/man-pages/man2/listen.2.html)을 호출하면, 소켓은 로컬 주소가 `INADDR_ANY`로 설정된 채 사용 중이 아닌 임의의 포트에 자동으로 바인드됩니다. 바인드되지 않은 소켓에 [connect(2)](https://man7.org/linux/man-pages/man2/connect.2.html)를 호출하면, 소켓은 로컬 주소가 `INADDR_ANY`로 설정된 채 사용 중이 아닌 임의의 포트나 사용할 수 있는 공유 포트에 자동으로 바인드됩니다.

바인드된 TCP 로컬 소켓 주소는 `SO_REUSEADDR` 플래그가 설정되지 않은 한 닫은 뒤 얼마 동안 사용할 수 없습니다. 이 플래그는 TCP의 신뢰성을 떨어뜨리므로 사용할 때 주의해야 합니다.

### 주소 형식

IP 소켓 주소는 IP 인터페이스 주소와 16비트 포트 번호의 조합으로 정의됩니다. 기본 IP 프로토콜은 포트 번호를 제공하지 않으며, 포트 번호는 [udp(7)](https://man7.org/linux/man-pages/man7/udp.7.html)와 [tcp(7)](tcp.7.md) 같은 상위 수준 프로토콜이 구현합니다. 원시 소켓에서 `sin_port`는 IP 프로토콜로 설정됩니다.

```c
struct sockaddr_in {
    sa_family_t    sin_family; /* address family: AF_INET */
    in_port_t      sin_port;   /* port in network byte order */
    struct in_addr sin_addr;   /* internet address */
};

/* Internet address */
struct in_addr {
    uint32_t       s_addr;     /* address in network byte order */
};
```

`sin_family`는 항상 `AF_INET`으로 설정됩니다. 이는 필수입니다. Linux 2.2에서는 이 설정이 없으면 대부분의 네트워킹 함수가 `EINVAL`을 반환합니다. `sin_port`에는 네트워크 바이트 순서의 포트가 들어 있습니다. 1024 미만의 포트 번호는 *특권 포트*(또는 때로 *예약된 포트*)라고 합니다. 특권 프로세스(Linux에서는 자신의 네트워크 네임스페이스를 관리하는 사용자 네임스페이스에서 `CAP_NET_BIND_SERVICE` 기능 권한이 있는 프로세스)만 이런 소켓에 [bind(2)](https://man7.org/linux/man-pages/man2/bind.2.html)할 수 있습니다. 원시 IPv4 프로토콜 자체에는 포트라는 개념이 없으며, 포트는 [tcp(7)](tcp.7.md)와 [udp(7)](https://man7.org/linux/man-pages/man7/udp.7.html) 같은 상위 프로토콜에서만 구현된다는 점에 유의하세요.

`sin_addr`은 IP 호스트 주소입니다. `struct in_addr`의 `s_addr` 멤버에는 네트워크 바이트 순서의 호스트 인터페이스 주소가 들어 있습니다. `in_addr`에는 [htonl(3)](https://man7.org/linux/man-pages/man3/htonl.3.html)을 사용해 `INADDR_*` 값 중 하나(예: `INADDR_LOOPBACK`)를 할당하거나, [inet_aton(3)](https://man7.org/linux/man-pages/man3/inet_aton.3.html), [inet_addr(3)](https://man7.org/linux/man-pages/man3/inet_addr.3.html), [inet_makeaddr(3)](https://man7.org/linux/man-pages/man3/inet_makeaddr.3.html) 라이브러리 함수를 사용하거나 이름 해석기로 직접([gethostbyname(3)](https://man7.org/linux/man-pages/man3/gethostbyname.3.html) 참고) 설정해야 합니다.

IPv4 주소는 유니캐스트, 브로드캐스트, 멀티캐스트 주소로 나뉩니다. 유니캐스트 주소는 호스트의 단일 인터페이스를 지정하고, 브로드캐스트 주소는 네트워크의 모든 호스트를 지정하며, 멀티캐스트 주소는 멀티캐스트 그룹의 모든 호스트를 가리킵니다. 브로드캐스트 주소로 가는 데이터그램은 `SO_BROADCAST` 소켓 플래그가 설정된 경우에만 보내거나 받을 수 있습니다. 현재 구현에서 연결 지향 소켓은 유니캐스트 주소만 사용할 수 있습니다.

주소와 포트는 항상 네트워크 바이트 순서로 저장된다는 점에 유의하세요. 특히 이는 포트에 할당하는 숫자에 [htons(3)](https://man7.org/linux/man-pages/man3/htons.3.html)를 호출해야 한다는 의미입니다. 표준 라이브러리의 모든 주소/포트 조작 함수는 네트워크 바이트 순서로 동작합니다.

특수한 주소가 몇 가지 있습니다. `INADDR_LOOPBACK`(127.0.0.1)은 항상 루프백 장치를 통한 로컬 호스트를 가리킵니다. `INADDR_ANY`(0.0.0.0)는 바인드할 때 임의의 주소를 의미합니다. `INADDR_BROADCAST`(255.255.255.255)는 임의의 호스트를 의미하며, 역사적인 이유로 바인드할 때 `INADDR_ANY`와 같은 효과를 냅니다.

### 소켓 옵션

IP는 [setsockopt(2)](https://man7.org/linux/man-pages/man2/setsockopt.2.html)으로 설정하고 [getsockopt(2)](https://man7.org/linux/man-pages/man2/getsockopt.2.html)으로 읽을 수 있는 몇 가지 프로토콜별 소켓 옵션을 지원합니다. IP의 소켓 옵션 수준은 `IPPROTO_IP`입니다. 불리언 정수 플래그는 거짓이면 0이고, 그렇지 않으면 참입니다.

유효하지 않은 소켓 옵션을 지정하면 [getsockopt(2)](https://man7.org/linux/man-pages/man2/getsockopt.2.html)과 [setsockopt(2)](https://man7.org/linux/man-pages/man2/setsockopt.2.html)은 `ENOPROTOOPT` 오류로 실패합니다.

-   `IP_ADD_MEMBERSHIP`(Linux 1.2부터)

    멀티캐스트 그룹에 가입합니다. 인수는 `ip_mreqn` 구조체입니다.

```c
struct ip_mreqn {
    struct in_addr imr_multiaddr; /* IP multicast group
                                     address */
    struct in_addr imr_address;   /* IP address of local
                                     interface */
    int            imr_ifindex;   /* interface index */
};
```

`imr_multiaddr`에는 애플리케이션이 가입하거나 탈퇴하려는 멀티캐스트 그룹의 주소가 들어 있습니다. 유효한 멀티캐스트 주소여야 합니다(그렇지 않으면 [setsockopt(2)](https://man7.org/linux/man-pages/man2/setsockopt.2.html)이 `EINVAL` 오류로 실패합니다). `imr_address`는 시스템이 멀티캐스트 그룹에 가입할 때 사용해야 하는 로컬 인터페이스의 주소입니다. `INADDR_ANY`와 같으면 시스템이 적절한 인터페이스를 선택합니다. `imr_ifindex`는 `imr_multiaddr` 그룹에 가입하거나 탈퇴해야 하는 인터페이스의 인터페이스 인덱스이며, 0이면 임의의 인터페이스를 나타냅니다.

`ip_mreqn` 구조체는 Linux 2.2부터만 사용할 수 있습니다. 호환성을 위해 이전의 `ip_mreq` 구조체(Linux 1.2부터 존재)도 여전히 지원됩니다. 이 구조체는 `imr_ifindex` 필드를 포함하지 않는다는 점만 `ip_mreqn`과 다릅니다. (커널은 *optlen*에 전달된 크기를 기준으로 어느 구조체가 전달되는지 판별합니다.)

`IP_ADD_MEMBERSHIP`은 [setsockopt(2)](https://man7.org/linux/man-pages/man2/setsockopt.2.html)에만 유효합니다.

-   `IP_ADD_SOURCE_MEMBERSHIP`(Linux 2.4.22 / 2.5.68부터)

    멀티캐스트 그룹에 가입하고 지정한 소스에서 오는 데이터만 받도록 허용합니다. 인수는 `ip_mreq_source` 구조체입니다.

```c
struct ip_mreq_source {
    struct in_addr imr_multiaddr;  /* IP multicast group
                                      address */
    struct in_addr imr_interface;  /* IP address of local
                                      interface */
    struct in_addr imr_sourceaddr; /* IP address of
                                      multicast source */
};
```

`ip_mreq_source` 구조체는 `IP_ADD_MEMBERSHIP`에서 설명한 `ip_mreqn`과 비슷합니다. `imr_multiaddr` 필드에는 애플리케이션이 가입하거나 탈퇴하려는 멀티캐스트 그룹의 주소가 들어 있습니다. `imr_interface` 필드는 시스템이 멀티캐스트 그룹에 가입할 때 사용해야 하는 로컬 인터페이스의 주소입니다. 마지막으로 `imr_sourceaddr` 필드에는 애플리케이션이 데이터를 받으려는 소스의 주소가 들어 있습니다.

이 옵션을 여러 번 사용하면 둘 이상의 소스에서 데이터를 받을 수 있습니다.

-   `IP_BIND_ADDRESS_NO_PORT`(Linux 4.2부터)

    포트 번호 0으로 [bind(2)](https://man7.org/linux/man-pages/man2/bind.2.html)를 사용할 때 임시 포트를 예약하지 않도록 커널에 알립니다. 포트는 나중에 [connect(2)](https://man7.org/linux/man-pages/man2/connect.2.html) 시점에, 4-튜플이 고유하기만 하면 소스 포트를 공유할 수 있는 방식으로 자동 선택됩니다.

-   `IP_BLOCK_SOURCE`(Linux 2.4.22 / 2.5.68부터)

    지정한 그룹에서 특정 소스가 보내는 멀티캐스트 데이터의 수신을 중지합니다. 이는 애플리케이션이 `IP_ADD_MEMBERSHIP`이나 `IP_ADD_SOURCE_MEMBERSHIP`을 사용해 멀티캐스트 그룹을 구독한 뒤에만 유효합니다.

    인수는 `IP_ADD_SOURCE_MEMBERSHIP`에서 설명한 `ip_mreq_source` 구조체입니다.

-   `IP_DROP_MEMBERSHIP`(Linux 1.2부터)

    멀티캐스트 그룹에서 탈퇴합니다. 인수는 `IP_ADD_MEMBERSHIP`과 비슷한 `ip_mreqn` 또는 `ip_mreq` 구조체입니다.

-   `IP_DROP_SOURCE_MEMBERSHIP`(Linux 2.4.22 / 2.5.68부터)

    소스별 그룹에서 탈퇴합니다. 즉, 지정한 멀티캐스트 그룹에서 지정한 소스가 보내는 데이터의 수신을 중지합니다. 애플리케이션이 같은 그룹 안에서 여러 소스를 구독했다면 나머지 소스의 데이터는 계속 전달됩니다. 모든 소스에서 오는 데이터의 수신을 한 번에 중지하려면 `IP_DROP_MEMBERSHIP`을 사용하세요.

    인수는 `IP_ADD_SOURCE_MEMBERSHIP`에서 설명한 `ip_mreq_source` 구조체입니다.

-   `IP_FREEBIND`(Linux 2.4부터)

    이 불리언 옵션을 활성화하면 로컬이 아니거나 (아직) 존재하지 않는 IP 주소에 바인드할 수 있습니다. 이렇게 하면 애플리케이션이 바인드하려고 할 때 기반 네트워크 인터페이스나 지정한 동적 IP 주소가 활성화되어 있지 않아도 소켓에서 수신 대기할 수 있습니다. 이 옵션은 아래에서 설명하는 `ip_nonlocal_bind` `/proc` 인터페이스의 소켓별 버전입니다.

-   `IP_HDRINCL`(Linux 2.0부터)

    활성화하면 사용자가 사용자 데이터 앞에 IP 헤더를 제공합니다. `SOCK_RAW` 소켓에만 유효합니다. 자세한 정보는 [raw(7)](https://man7.org/linux/man-pages/man7/raw.7.html)를 참고하세요. 이 플래그가 활성화되면 `IP_OPTIONS`, `IP_TTL`, `IP_TOS`로 설정한 값은 무시됩니다.

-   `IP_MSFILTER`(Linux 2.4.22 / 2.5.68부터)

    이 옵션은 고급 전체 상태 필터링 API에 대한 접근을 제공합니다. 인수는 `ip_msfilter` 구조체입니다.

```c
struct ip_msfilter {
    struct in_addr imsf_multiaddr; /* IP multicast group
                                      address */
    struct in_addr imsf_interface; /* IP address of local
                                      interface */
    uint32_t       imsf_fmode;     /* Filter-mode */

    uint32_t       imsf_numsrc;    /* Number of sources in
                                      the following array */
    struct in_addr imsf_slist[1];  /* Array of source
                                      addresses */
};
```

필터링 모드를 지정하는 데 사용할 수 있는 두 매크로 `MCAST_INCLUDE`와 `MCAST_EXCLUDE`가 있습니다. 또한 소스 목록에 *n*개의 소스가 있는 `ip_msfilter` 구조체를 저장하는 데 필요한 메모리의 양을 결정하는 `IP_MSFILTER_SIZE`(n) 매크로가 있습니다.

멀티캐스트 소스 필터링에 대한 전체 설명은 RFC 3376을 참고하세요.

-   `IP_MTU`(Linux 2.2부터)

    현재 소켓의 현재 알려진 경로 MTU를 가져옵니다. 정수를 반환합니다.

    `IP_MTU`는 [getsockopt(2)](https://man7.org/linux/man-pages/man2/getsockopt.2.html)에만 유효하며 소켓이 연결된 경우에만 사용할 수 있습니다.

-   `IP_MTU_DISCOVER`(Linux 2.2부터)

    소켓의 경로 MTU 검색(Path MTU Discovery) 설정을 설정하거나 받습니다. 활성화하면 Linux는 `SOCK_STREAM` 소켓에서 RFC 1191에 정의된 경로 MTU 검색을 수행합니다. `SOCK_STREAM`이 아닌 소켓의 경우 `IP_PMTUDISC_DO`는 나가는 모든 패킷에 단편화 금지(don't-fragment) 플래그를 강제로 설정합니다. 데이터를 MTU 크기의 덩어리로 패킷화하고 필요하면 재전송하는 것은 사용자의 책임입니다. 커널은 알려진 경로 MTU보다 큰 데이터그램을 (`EMSGSIZE`로) 거부합니다. `IP_PMTUDISC_WANT`는 필요하면 경로 MTU에 따라 데이터그램을 단편화하고, 그렇지 않으면 단편화 금지 플래그를 설정합니다.

    `/proc/sys/net/ipv4/ip_no_pmtu_disc` 파일에 (각각 0과 0이 아닌 값을) 써서 시스템 전체 기본값을 `IP_PMTUDISC_WANT`와 `IP_PMTUDISC_DONT` 사이에서 전환할 수 있습니다.

    | 경로 MTU 검색 값 | 의미 |
    | --- | --- |
    | IP_PMTUDISC_WANT | 경로별 설정을 사용합니다. |
    | IP_PMTUDISC_DONT | 경로 MTU 검색을 절대 수행하지 않습니다. |
    | IP_PMTUDISC_DO | 경로 MTU 검색을 항상 수행합니다. |
    | IP_PMTUDISC_PROBE | DF를 설정하지만 경로 MTU를 무시합니다. |

    PMTU 검색이 활성화되면 커널은 대상 호스트별 경로 MTU를 자동으로 추적합니다. [connect(2)](https://man7.org/linux/man-pages/man2/connect.2.html)로 특정 상대에 연결된 경우, (예를 들어 `EMSGSIZE` 오류가 발생한 뒤) `IP_MTU` 소켓 옵션을 사용해 현재 알려진 경로 MTU를 편리하게 가져올 수 있습니다. 경로 MTU는 시간이 지나면서 바뀔 수 있습니다. 대상이 많은 비연결 소켓의 경우, 오류 큐를 사용해 특정 대상의 새 MTU에 접근할 수도 있습니다(`IP_RECVERR` 참고). 들어오는 MTU 갱신마다 새 오류가 대기열에 들어갑니다.

    MTU 검색이 진행되는 동안 데이터그램 소켓의 초기 패킷이 버려질 수 있습니다. UDP를 사용하는 애플리케이션은 이를 인지하고 패킷 재전송 전략에 이를 반영하지 않아야 합니다.

    연결되지 않은 소켓에서 경로 MTU 검색 과정을 시작하려면, 큰 데이터그램 크기(헤더를 포함해 최대 64킬로바이트)로 시작하고 경로 MTU의 갱신에 따라 줄어들게 할 수 있습니다.

    경로 MTU의 초기 추정값을 얻으려면 [connect(2)](https://man7.org/linux/man-pages/man2/connect.2.html)를 사용해 데이터그램 소켓을 대상 주소에 연결하고, `IP_MTU` 옵션으로 [getsockopt(2)](https://man7.org/linux/man-pages/man2/getsockopt.2.html)을 호출해 MTU를 가져오세요.

    `IP_PMTUDISC_PROBE` 값(Linux 2.6.22부터 사용 가능)을 설정하면 `SOCK_DGRAM`이나 `SOCK_RAW` 소켓으로 RFC 4821 MTU 탐색을 구현할 수 있습니다. 이는 관찰된 경로 MTU보다 큰 탐색 패킷을 의도적으로 보내려는 [tracepath(8)](https://man7.org/linux/man-pages/man8/tracepath.8.html) 같은 진단 도구에 특히 유용합니다.

-   `IP_MULTICAST_ALL`(Linux 2.6.31부터)

    이 옵션은 와일드카드 `INADDR_ANY` 주소에 바인드된 소켓으로 멀티캐스트 메시지를 전달하는 정책을 수정하는 데 사용할 수 있습니다. 인수는 불리언 정수입니다(기본값은 1). 1로 설정하면 소켓은 전체 시스템에서 전역으로 가입된 모든 그룹의 메시지를 받습니다. 그렇지 않으면 이 특정 소켓에서 (예를 들어 `IP_ADD_MEMBERSHIP` 옵션을 통해) 명시적으로 가입한 그룹의 메시지만 전달합니다.

-   `IP_MULTICAST_IF`(Linux 1.2부터)

    멀티캐스트 소켓의 로컬 장치를 설정합니다. [setsockopt(2)](https://man7.org/linux/man-pages/man2/setsockopt.2.html)의 인수는 `IP_ADD_MEMBERSHIP`과 비슷한 `ip_mreqn` 또는 (Linux 3.5부터) `ip_mreq` 구조체이거나 `in_addr` 구조체입니다. (커널은 *optlen*에 전달된 크기를 기준으로 어느 구조체가 전달되는지 판별합니다.) [getsockopt(2)](https://man7.org/linux/man-pages/man2/getsockopt.2.html)의 경우 인수는 `in_addr` 구조체입니다.

-   `IP_MULTICAST_LOOP`(Linux 1.2부터)

    보낸 멀티캐스트 패킷을 로컬 소켓으로 루프백할지를 결정하는 불리언 정수 인수를 설정하거나 읽습니다.

-   `IP_MULTICAST_TTL`(Linux 1.2부터)

    이 소켓에서 나가는 멀티캐스트 패킷의 time-to-live 값을 설정하거나 읽습니다. 멀티캐스트 패킷의 경우 가능한 한 가장 작은 TTL을 설정하는 것이 매우 중요합니다. 기본값은 1이며, 이는 사용자 프로그램이 명시적으로 요청하지 않는 한 멀티캐스트 패킷이 로컬 네트워크를 벗어나지 않는다는 의미입니다. 인수는 정수입니다.

-   `IP_NODEFRAG`(Linux 2.6.36부터)

    활성화하면(인수가 0이 아니면) netfilter 계층에서 나가는 패킷의 재조립이 비활성화됩니다. 인수는 정수입니다.

    이 옵션은 `SOCK_RAW` 소켓에만 유효합니다.

-   `IP_OPTIONS`(Linux 2.0부터)

    이 소켓에서 보내는 모든 패킷과 함께 전송할 IP 옵션을 설정하거나 가져옵니다. 인수는 옵션이 들어 있는 메모리 버퍼에 대한 포인터와 옵션 길이입니다. [setsockopt(2)](https://man7.org/linux/man-pages/man2/setsockopt.2.html) 호출은 소켓과 연관된 IP 옵션을 설정합니다. IPv4의 최대 옵션 크기는 40바이트입니다. 허용되는 옵션은 RFC 791을 참고하세요. `SOCK_STREAM` 소켓의 초기 연결 요청 패킷에 IP 옵션이 들어 있으면, IP 옵션은 라우팅 헤더를 뒤집은 초기 패킷의 옵션으로 자동 설정됩니다. 연결이 수립된 뒤에는 들어오는 패킷이 옵션을 변경할 수 없습니다. 들어오는 모든 소스 라우팅 옵션의 처리는 기본적으로 비활성화되어 있으며, `accept_source_route` `/proc` 인터페이스를 사용해 활성화할 수 있습니다. 타임스탬프 같은 다른 옵션은 계속 처리됩니다. 데이터그램 소켓의 경우 IP 옵션은 로컬 사용자만 설정할 수 있습니다. `IP_OPTIONS`로 [getsockopt(2)](https://man7.org/linux/man-pages/man2/getsockopt.2.html)을 호출하면 전송에 사용되는 현재 IP 옵션이 제공된 버퍼에 저장됩니다.

-   `IP_PASSSEC`(Linux 2.6.17부터)

    보내는 호스트와 받는 호스트에 레이블이 있는 IPSEC이나 NetLabel이 구성되어 있으면, 이 옵션은 [recvmsg(2)](https://man7.org/linux/man-pages/man2/recvmsg.2.html)를 사용해 가져오는 `SCM_SECURITY` 유형의 보조 메시지로 상대 소켓의 보안 컨텍스트를 받을 수 있게 합니다. 이 옵션은 UDP 소켓에만 지원됩니다. TCP나 SCTP 소켓의 경우 아래의 `SO_PEERSEC` 옵션 설명을 참고하세요.

    [setsockopt(2)](https://man7.org/linux/man-pages/man2/setsockopt.2.html)의 인수로 주어지고 [getsockopt(2)](https://man7.org/linux/man-pages/man2/getsockopt.2.html)의 결과로 반환되는 값은 정수 불리언 플래그입니다.

    `SCM_SECURITY` 보조 메시지로 반환되는 보안 컨텍스트는 아래의 `SO_PEERSEC` 옵션에서 설명하는 것과 같은 형식입니다.

    참고: `IP_PASSSEC` 소켓 옵션에 `SCM_SECURITY` 메시지 유형을 재사용한 것은 실수였을 가능성이 큽니다. 다른 IP 제어 메시지는 IP 네임스페이스에서 자체 번호 체계를 사용하고, 흔히 소켓 옵션 값을 메시지 유형으로 사용하기 때문입니다. `SCM_SECURITY`와 값이 같은 IP 옵션은 `IP_HDRINCL`이고 이는 제어 메시지 유형으로 사용되는 일이 없으므로 현재는 충돌이 없습니다.

-   `IP_PKTINFO`(Linux 2.2부터)

    들어오는 패킷에 대한 일부 정보를 제공하는 *pktinfo* 구조체가 담긴 `IP_PKTINFO` 보조 메시지를 전달합니다. 이는 데이터그램 지향 소켓에서만 작동합니다. 인수는 `IP_PKTINFO` 메시지를 전달할지를 소켓에 알리는 플래그입니다. 메시지 자체는 [recvmsg(2)](https://man7.org/linux/man-pages/man2/recvmsg.2.html)나 [sendmsg(2)](https://man7.org/linux/man-pages/man2/sendmsg.2.html)를 사용해 패킷과 함께 제어 메시지로만 보내거나 가져올 수 있습니다.

    ```c
    struct in_pktinfo {
        unsigned int   ipi_ifindex;  /* Interface index */
        struct in_addr ipi_spec_dst; /* Local address */
        struct in_addr ipi_addr;     /* Header Destination
                                        address */
    };
    ```

    `ipi_ifindex`는 패킷을 받은 인터페이스의 고유 인덱스입니다. `ipi_spec_dst`는 패킷의 로컬 주소이고 `ipi_addr`은 패킷 헤더에 있는 목적지 주소입니다. `IP_PKTINFO`가 [sendmsg(2)](https://man7.org/linux/man-pages/man2/sendmsg.2.html)에 전달되고 `ipi_spec_dst`가 0이 아니면, 이 값은 라우팅 테이블 조회와 IP 소스 라우트 옵션 설정에 로컬 소스 주소로 사용됩니다. `ipi_ifindex`가 0이 아니면, 라우팅 테이블 조회에서 이 인덱스로 지정한 인터페이스의 기본 로컬 주소가 `ipi_spec_dst`를 덮어씁니다.

-   `IP_RECVERR`(Linux 2.2부터)

    확장된 신뢰성 있는 오류 메시지 전달을 활성화합니다. 데이터그램 소켓에서 활성화하면 생성된 모든 오류가 소켓별 오류 큐에 들어갑니다. 사용자가 소켓 작업에서 오류를 받으면, `MSG_ERRQUEUE` 플래그를 설정하고 [recvmsg(2)](https://man7.org/linux/man-pages/man2/recvmsg.2.html)를 호출해 오류를 받을 수 있습니다. 오류를 설명하는 `sock_extended_err` 구조체는 유형 `IP_RECVERR`, 수준 `IPPROTO_IP`인 보조 메시지로 전달됩니다. 이는 연결되지 않은 소켓에서 신뢰성 있는 오류 처리를 하는 데 유용합니다. 오류 큐에서 받은 데이터 부분에는 오류 패킷이 들어 있습니다.

    `IP_RECVERR` 제어 메시지에는 `sock_extended_err` 구조체가 들어 있습니다.

    ```c
    #define SO_EE_ORIGIN_NONE    0
    #define SO_EE_ORIGIN_LOCAL   1
    #define SO_EE_ORIGIN_ICMP    2
    #define SO_EE_ORIGIN_ICMP6   3

    struct sock_extended_err {
        uint32_t ee_errno;   /* error number */
        uint8_t  ee_origin;  /* where the error originated */
        uint8_t  ee_type;    /* type */
        uint8_t  ee_code;    /* code */
        uint8_t  ee_pad;
        uint32_t ee_info;    /* additional information */
        uint32_t ee_data;    /* other data */
        /* More data may follow */
    };

    struct sockaddr *SO_EE_OFFENDER(struct sock_extended_err *);
    ```

    `ee_errno`에는 대기열에 있는 오류의 `errno` 번호가 들어 있습니다. `ee_origin`은 오류가 발생한 곳의 출처 코드입니다. 다른 필드는 프로토콜별로 다릅니다. 매크로 `SO_EE_OFFENDER`는 보조 메시지에 대한 포인터를 받아 오류가 발생한 네트워크 객체의 주소에 대한 포인터를 반환합니다. 이 주소를 알 수 없으면 *sockaddr*의 `sa_family` 멤버에 `AF_UNSPEC`이 들어 있고 *sockaddr*의 다른 필드는 정의되지 않습니다.

    IP는 `sock_extended_err` 구조체를 다음과 같이 사용합니다. `ee_origin`은 ICMP 패킷으로 받은 오류의 경우 `SO_EE_ORIGIN_ICMP`로, 로컬에서 생성된 오류의 경우 `SO_EE_ORIGIN_LOCAL`로 설정됩니다. 알 수 없는 값은 무시해야 합니다. `ee_type`과 `ee_code`는 ICMP 헤더의 type과 code 필드에서 설정됩니다. `ee_info`에는 `EMSGSIZE` 오류의 경우 검색된 MTU가 들어 있습니다. 메시지에는 오류를 일으킨 `sockaddr_in of the node`도 들어 있으며, `SO_EE_OFFENDER` 매크로로 접근할 수 있습니다. 소스를 알 수 없었던 경우 `SO_EE_OFFENDER` 주소의 `sin_family` 필드는 `AF_UNSPEC`입니다. 오류가 네트워크에서 발생한 경우, 소켓에서 활성화되어 있고 오류 패킷에 들어 있는 모든 IP 옵션(`IP_OPTIONS`, `IP_TTL` 등)이 제어 메시지로 전달됩니다. 오류를 일으킨 패킷의 페이로드는 일반 페이로드로 반환됩니다. TCP에는 오류 큐가 없으며 `SOCK_STREAM` 소켓에서는 `MSG_ERRQUEUE`가 허용되지 않는다는 점에 유의하세요. `IP_RECVERR`는 TCP에 유효하지만, 모든 오류는 소켓 함수의 반환이나 `SO_ERROR`로만 반환됩니다.

    원시 소켓의 경우 `IP_RECVERR`는 받은 모든 ICMP 오류를 애플리케이션에 전달하게 합니다. 그렇지 않으면 연결된 소켓에서만 오류가 보고됩니다.

    정수 불리언 플래그를 설정하거나 가져옵니다. `IP_RECVERR`의 기본값은 꺼짐입니다.

-   `IP_RECVOPTS`(Linux 2.2부터)

    들어오는 모든 IP 옵션을 `IP_OPTIONS` 제어 메시지로 사용자에게 전달합니다. 라우팅 헤더와 다른 옵션은 로컬 호스트에 맞게 이미 채워져 있습니다. `SOCK_STREAM` 소켓에는 지원되지 않습니다.

-   `IP_RECVORIGDSTADDR`(Linux 2.6.29부터)

    이 불리언 옵션은 [recvmsg(2)](https://man7.org/linux/man-pages/man2/recvmsg.2.html)에서 `IP_ORIGDSTADDR` 보조 메시지를 활성화합니다. 커널은 이 메시지로 받는 데이터그램의 원래 목적지 주소를 반환합니다. 보조 메시지에는 `struct sockaddr_in`이 들어 있습니다.

-   `IP_RECVTOS`(Linux 2.2부터)

    활성화하면 들어오는 패킷과 함께 `IP_TOS` 보조 메시지가 전달됩니다. 이 메시지에는 패킷 헤더의 서비스 유형/우선순위(Type of Service/Precedence) 필드를 지정하는 바이트가 들어 있습니다. 불리언 정수 플래그를 받습니다.

-   `IP_RECVTTL`(Linux 2.2부터)

    이 플래그를 설정하면 받은 패킷의 time-to-live 필드를 32비트 정수로 담은 `IP_TTL` 제어 메시지를 전달합니다. `SOCK_STREAM` 소켓에는 지원되지 않습니다.

-   `IP_RETOPTS`(Linux 2.2부터)

    `IP_RECVOPTS`와 같지만, 이 홉에 대해 타임스탬프와 경로 기록 옵션을 채우지 않은 처리되지 않은 원시 옵션을 반환합니다.

-   `IP_ROUTER_ALERT`(Linux 2.2부터)

    IP Router Alert 옵션이 설정된, 전달될 모든 패킷을 이 소켓으로 넘깁니다. 원시 소켓에만 유효합니다. 이는 예를 들어 사용자 공간 RSVP 데몬에 유용합니다. 가로챈 패킷은 커널이 전달하지 않으며, 다시 내보내는 것은 사용자의 책임입니다. 소켓 바인딩은 무시되며, 이런 패킷은 프로토콜로만 필터링됩니다. 정수 플래그를 받습니다.

-   `IP_TOS`(Linux 1.0부터)

    이 소켓에서 나가는 모든 IP 패킷과 함께 전송되는 서비스 유형(TOS) 필드를 설정하거나 받습니다. 네트워크에서 패킷의 우선순위를 정하는 데 사용됩니다. TOS는 1바이트입니다. 몇 가지 표준 TOS 플래그가 정의되어 있습니다. `IPTOS_LOWDELAY`는 대화형 트래픽의 지연을 최소화하고, `IPTOS_THROUGHPUT`은 처리량을 최적화하며, `IPTOS_RELIABILITY`는 신뢰성을 최적화하고, `IPTOS_MINCOST`는 느린 전송이 문제가 되지 않는 "채우기 데이터"에 사용해야 합니다. 이 TOS 값은 최대 하나만 지정할 수 있습니다. 다른 비트는 유효하지 않으며 지워야 합니다. Linux는 기본적으로 `IPTOS_LOWDELAY` 데이터그램을 먼저 보내지만, 정확한 동작은 구성된 큐잉 규칙에 따라 다릅니다. 일부 높은 우선순위 수준에는 슈퍼유저 특권(`CAP_NET_ADMIN` 기능 권한)이 필요할 수 있습니다.

-   `IP_TRANSPARENT`(Linux 2.6.24부터)

    이 불리언 옵션을 설정하면 이 소켓에서 투명 프록시가 활성화됩니다. 이 소켓 옵션을 사용하면 호출하는 애플리케이션이 로컬이 아닌 IP 주소에 바인드하고, 외부 주소를 로컬 종단점으로 하여 클라이언트와 서버 양쪽으로 동작할 수 있습니다. 참고: 이를 위해서는 외부 주소로 가는 패킷이 TProxy 장비(즉, `IP_TRANSPARENT` 소켓 옵션을 사용하는 애플리케이션을 호스팅하는 시스템)를 통해 라우팅되도록 라우팅을 설정해야 합니다. 이 소켓 옵션을 활성화하려면 슈퍼유저 특권(`CAP_NET_ADMIN` 기능 권한)이 필요합니다.

    iptables TPROXY 타깃을 사용하는 TProxy 리디렉션에서도 리디렉션된 소켓에 이 옵션이 설정되어 있어야 합니다.

-   `IP_TTL`(Linux 1.0부터)

    이 소켓에서 보내는 모든 패킷에 사용되는 현재 time-to-live 필드를 설정하거나 가져옵니다.

-   `IP_UNBLOCK_SOURCE`(Linux 2.4.22 / 2.5.68부터)

    이전에 차단한 멀티캐스트 소스의 차단을 해제합니다. 지정한 소스가 차단되어 있지 않으면 `EADDRNOTAVAIL`을 반환합니다.

    인수는 `IP_ADD_SOURCE_MEMBERSHIP`에서 설명한 `ip_mreq_source` 구조체입니다.

-   `SO_PEERSEC`(Linux 2.6.17부터)

    보내는 호스트와 받는 호스트 모두에 레이블이 있는 IPSEC이나 NetLabel이 구성되어 있으면, 이 읽기 전용 소켓 옵션은 이 소켓에 연결된 상대 소켓의 보안 컨텍스트를 반환합니다. 기본적으로 이는 정책이나 필요한 권한이 있는 프로세스가 재정의하지 않는 한, 상대 소켓을 만든 프로세스의 보안 컨텍스트와 같습니다.

    [getsockopt(2)](https://man7.org/linux/man-pages/man2/getsockopt.2.html)의 인수는 보안 컨텍스트 문자열이 복사될, 지정된 바이트 길이의 버퍼에 대한 포인터입니다. 버퍼 길이가 보안 컨텍스트 문자열의 길이보다 작으면 [getsockopt(2)](https://man7.org/linux/man-pages/man2/getsockopt.2.html)은 -1을 반환하고, `errno`를 `ERANGE`로 설정하며, *optlen*을 통해 필요한 길이를 반환합니다. 호출자는 처음에 버퍼에 최소 `NAME_MAX`바이트를 할당해야 하지만, 이것으로 충분하다는 보장은 없습니다. 버퍼 크기를 반환된 길이로 조정하고 다시 시도해야 할 수 있습니다.

    보안 컨텍스트 문자열은 반환된 길이에 종료 널 문자를 포함할 수 있지만, 그렇다는 보장은 없습니다. 보안 컨텍스트 "foo"는 길이가 3인 {'f','o','o'}나 길이가 4인 {'f','o','o','\\0'}으로 표현될 수 있으며, 이 둘은 서로 바꿔 쓸 수 있는 것으로 간주됩니다. 이 문자열은 출력 가능하고, 끝이 아닌 곳에 널 문자가 들어 있지 않으며, 인코딩은 명시되어 있지 않습니다(특히 ASCII나 UTF-8이라는 보장이 없습니다).

    `AF_INET` 주소 패밀리의 소켓에 대한 이 옵션의 사용은 TCP 소켓의 경우 Linux 2.6.17부터, SCTP 소켓의 경우 Linux 4.17부터 지원됩니다.

    SELinux의 경우 NetLabel은 상대의 보안 컨텍스트 중 MLS 부분만 회선을 통해 전달하고, 보안 컨텍스트의 나머지는 정책에서 netmsg 초기 보안 식별자(SID)에 정의된 값을 기본값으로 사용합니다. 하지만 루프백을 통해 전체 보안 컨텍스트를 전달하도록 NetLabel을 구성할 수 있습니다. 레이블이 있는 IPSEC은 보안 연관(SA)을 수립하는 과정에서 항상 전체 보안 컨텍스트를 전달하고, 각 패킷에 대해 그 연관을 기준으로 조회합니다.

### /proc 인터페이스

IP 프로토콜은 일부 전역 매개변수를 구성하는 `/proc` 인터페이스 집합을 지원합니다. 매개변수는 `/proc/sys/net/ipv4/` 디렉터리의 파일을 읽거나 써서 접근할 수 있습니다. *불리언*으로 설명된 인터페이스는 정수 값을 받으며, 0이 아닌 값("참")은 해당 옵션이 활성화됨을, 0 값("거짓")은 옵션이 비활성화됨을 의미합니다.

-   `ip_always_defrag`(불리언, Linux 2.2.13부터)

    &#91;커널 2.2.13에서 새로 추가되었습니다. 이전 커널 버전에서는 컴파일 시점에 `CONFIG_IP_ALWAYS_DEFRAG` 옵션으로 이 기능을 제어했습니다. 이 옵션은 2.4.x 이상에는 없습니다.&#93;

    이 불리언 플래그가 활성화되면(0이 아니면), 들어오는 단편(출발지와 목적지 사이의 어떤 호스트가 패킷이 너무 크다고 판단해 조각으로 나눌 때 생긴 IP 패킷의 일부)은 곧 전달될 것이라도 처리되기 전에 재조립(조각 모음)됩니다.

    네트워크로 가는 유일한 링크인 방화벽이나 투명 프록시를 실행하는 경우에만 활성화하세요. 일반 라우터나 호스트에는 절대로 사용하지 마세요. 그렇지 않으면 단편이 서로 다른 링크를 통해 이동할 때 단편화된 통신이 방해받을 수 있습니다. 조각 모음은 메모리와 CPU 시간 비용도 큽니다.

    매스커레이딩이나 투명 프록시가 구성되면 이 기능은 자동으로 켜집니다.

-   `ip_autoconfig`(Linux 2.2부터 2.6.17까지)

    문서화되지 않았습니다.

-   `ip_default_ttl`(정수, 기본값: 64, Linux 2.2부터)

    나가는 패킷의 기본 time-to-live 값을 설정합니다. `IP_TTL` 옵션으로 소켓별로 변경할 수 있습니다.

-   `ip_dynaddr`(불리언, 기본값: 비활성화, Linux 2.0.31부터)

    인터페이스 주소가 변경될 때 동적 소켓 주소와 매스커레이딩 항목의 재작성을 활성화합니다. 이는 IP 주소가 바뀌는 전화 접속 인터페이스에 유용합니다. 0은 재작성하지 않음을 의미하고, 1은 이를 켜며, 2는 상세 모드를 활성화합니다.

-   `ip_forward`(불리언, 기본값: 비활성화, Linux 1.2부터)

    불리언 플래그로 IP 전달을 활성화합니다. IP 전달은 인터페이스별로도 설정할 수 있습니다.

-   `ip_local_port_range`(Linux 2.2부터)

    이 파일에는 포트 번호에 명시적으로 바인드되지 않은 소켓에 할당되는 기본 로컬 포트 범위, 즉 *임시 포트*에 사용되는 범위를 정의하는 정수 두 개가 들어 있습니다. 다음 상황에서 소켓에 임시 포트가 할당됩니다.

    -   [bind(2)](https://man7.org/linux/man-pages/man2/bind.2.html)를 호출할 때 소켓 주소의 포트 번호를 0으로 지정한 경우

    -   이전에 바인드되지 않은 스트림 소켓에 [listen(2)](https://man7.org/linux/man-pages/man2/listen.2.html)을 호출한 경우

    -   이전에 바인드되지 않은 소켓에 [connect(2)](https://man7.org/linux/man-pages/man2/connect.2.html)를 호출한 경우

    -   이전에 바인드되지 않은 데이터그램 소켓에 [sendto(2)](https://man7.org/linux/man-pages/man2/sendto.2.html)를 호출한 경우

    임시 포트의 할당은 `ip_local_port_range`의 첫 번째 숫자에서 시작해 두 번째 숫자에서 끝납니다. 임시 포트의 범위가 소진되면 관련 시스템 콜이 오류를 반환합니다(단, "버그" 참고).

    `ip_local_port_range`의 포트 범위는 매스커레이딩에 사용되는 포트와 충돌하지 않아야 한다는 점에 유의하세요(다만 그런 경우도 처리됩니다). 또한 임의로 선택하면, 사용 중인 로컬 포트에 대해 가정을 하는 일부 방화벽 패킷 필터에서 문제가 생길 수 있습니다. 잘 알려진 포트와의 충돌을 피하고 방화벽 문제를 최소화하려면 첫 번째 숫자는 최소한 1024보다, 더 좋게는 4096보다 커야 합니다.

-   `ip_no_pmtu_disc`(불리언, 기본값: 비활성화, Linux 2.2부터)

    활성화하면 기본적으로 TCP 소켓에 대해 경로 MTU 검색을 수행하지 않습니다. 잘못 구성된 방화벽(모든 ICMP 패킷을 버리는 방화벽)이나 잘못 구성된 인터페이스(예: 양쪽 끝의 MTU가 일치하지 않는 점대점 링크)가 경로에 있으면 경로 MTU 검색이 실패할 수 있습니다. 경로 MTU 검색을 전역으로 끄는 것보다 경로에 있는 고장 난 라우터를 고치는 편이 낫습니다. 이를 수행하지 않으면 네트워크에 큰 비용이 발생하기 때문입니다.

-   `ip_nonlocal_bind`(불리언, 기본값: 비활성화, Linux 2.4부터)

    설정하면 프로세스가 로컬이 아닌 IP 주소에 [bind(2)](https://man7.org/linux/man-pages/man2/bind.2.html)할 수 있습니다. 이는 상당히 유용할 수 있지만 일부 애플리케이션을 망가뜨릴 수 있습니다.

-   `ip6frag_time`(정수, 기본값: 30)

    IPv6 단편을 메모리에 유지하는 시간(초)입니다.

-   `ip6frag_secret_interval`(정수, 기본값: 600)

    IPv6 단편에 대한 해시 비밀 값의 재생성 간격(초), 즉 해시 비밀 값의 수명입니다.

-   `ipfrag_high_thresh`(정수), `ipfrag_low_thresh`(정수)

    대기열에 있는 IP 단편의 양이 `ipfrag_high_thresh`에 도달하면 대기열은 `ipfrag_low_thresh`까지 줄어듭니다. 바이트 수를 나타내는 정수가 들어 있습니다.

-   `neigh/*`

    [arp(7)](https://man7.org/linux/man-pages/man7/arp.7.html)를 참고하세요.

### ioctl

[socket(7)](socket.7.md)에 설명된 모든 ioctl이 `ip`에 적용됩니다.

일반 장치 매개변수를 구성하는 ioctl은 [netdevice(7)](https://man7.org/linux/man-pages/man7/netdevice.7.html)에 설명되어 있습니다.

## 오류

-   `EACCES`

    사용자가 필요한 권한 없이 작업을 실행하려고 했습니다. 여기에는 `SO_BROADCAST` 플래그를 설정하지 않고 브로드캐스트 주소로 패킷 보내기, *prohibit* 경로를 통해 패킷 보내기, 슈퍼유저 특권(`CAP_NET_ADMIN` 기능 권한) 없이 방화벽 설정 수정하기, 슈퍼유저 특권(`CAP_NET_BIND_SERVICE` 기능 권한) 없이 특권 포트에 바인드하기가 포함됩니다.

-   `EADDRINUSE`

    이미 사용 중인 주소에 바인드하려고 했습니다.

-   `EADDRNOTAVAIL`

    존재하지 않는 인터페이스를 요청했거나 요청한 소스 주소가 로컬이 아니었습니다.

-   `EAGAIN`

    논블로킹 소켓에 대한 작업이 블록될 것입니다.

-   `EALREADY`

    논블로킹 소켓에 대한 연결 작업이 이미 진행 중입니다.

-   `ECONNABORTED`

    [accept(2)](https://man7.org/linux/man-pages/man2/accept.2.html) 도중에 연결이 닫혔습니다.

-   `EHOSTUNREACH`

    목적지 주소와 일치하는 유효한 라우팅 테이블 항목이 없습니다. 이 오류는 원격 라우터에서 온 ICMP 메시지나 로컬 라우팅 테이블 때문에 발생할 수 있습니다.

-   `EINVAL`

    잘못된 인수가 전달되었습니다. 보내기 작업의 경우 *blackhole* 경로로 보내는 것이 원인일 수 있습니다.

-   `EISCONN`

    이미 연결된 소켓에 [connect(2)](https://man7.org/linux/man-pages/man2/connect.2.html)를 호출했습니다.

-   `EMSGSIZE`

    데이터그램이 경로의 MTU보다 크고 단편화할 수 없습니다.

-   `ENOBUFS`, `ENOMEM`

    사용 가능한 메모리가 부족합니다. 이는 흔히 메모리 할당이 시스템 메모리가 아니라 소켓 버퍼 제한에 의해 제한된다는 의미이지만, 100% 일관되지는 않습니다.

-   `ENOENT`

    패킷이 도착하지 않은 소켓에 `SIOCGSTAMP`를 호출했습니다.

-   `ENOPKG`

    커널 하위 시스템이 구성되지 않았습니다.

-   `ENOPROTOOPT`와 `EOPNOTSUPP`

    유효하지 않은 소켓 옵션이 전달되었습니다.

-   `ENOTCONN`

    이 작업은 연결된 소켓에만 정의되어 있지만 소켓이 연결되어 있지 않았습니다.

-   `EPERM`

    사용자에게 높은 우선순위를 설정하거나, 구성을 변경하거나, 요청한 프로세스 또는 그룹에 시그널을 보낼 권한이 없습니다.

-   `EPIPE`

    상대편이 예기치 않게 연결을 닫거나 종료했습니다.

-   `ESOCKTNOSUPPORT`

    소켓이 구성되지 않았거나 알 수 없는 소켓 유형을 요청했습니다.

위에 놓인 프로토콜이 다른 오류를 생성할 수 있습니다. [tcp(7)](tcp.7.md), [raw(7)](https://man7.org/linux/man-pages/man7/raw.7.html), [udp(7)](https://man7.org/linux/man-pages/man7/udp.7.html), [socket(7)](socket.7.md)을 참고하세요.

## 참고 사항

`IP_FREEBIND`, `IP_MSFILTER`, `IP_MTU`, `IP_MTU_DISCOVER`, `IP_RECVORIGDSTADDR`, `IP_PASSSEC`, `IP_PKTINFO`, `IP_RECVERR`, `IP_ROUTER_ALERT`, `IP_TRANSPARENT`는 Linux 고유입니다.

`SO_BROADCAST` 옵션을 사용할 때는 매우 주의하세요. Linux에서는 특권이 필요하지 않습니다. 부주의한 브로드캐스트로 네트워크에 과부하를 주기 쉽습니다. 새 애플리케이션 프로토콜에는 브로드캐스트 대신 멀티캐스트 그룹을 사용하는 것이 좋습니다. 브로드캐스트는 권장되지 않습니다.

다른 일부 BSD 소켓 구현은 받은 데이터그램의 목적지 주소와 인터페이스를 얻는 `IP_RCVDSTADDR`과 `IP_RECVIF` 소켓 옵션을 제공합니다. Linux에는 같은 작업을 위한 더 일반적인 `IP_PKTINFO`가 있습니다.

일부 BSD 소켓 구현도 `IP_RECVTTL` 옵션을 제공하지만, 유형이 `IP_RECVTTL`인 보조 메시지가 들어오는 패킷과 함께 전달됩니다. 이는 Linux에서 사용하는 `IP_TTL` 옵션과 다릅니다.

`SOL_IP` 소켓 옵션 수준을 사용하는 것은 이식성이 없습니다. BSD 기반 스택은 `IPPROTO_IP` 수준을 사용합니다.

`INADDR_ANY`(0.0.0.0)와 `INADDR_BROADCAST`(255.255.255.255)는 바이트 순서에 중립적입니다.

```text
This means
```

[htonl(3)](https://man7.org/linux/man-pages/man3/htonl.3.html)은 이 값들에 영향을 주지 않습니다.

### 호환성

Linux 2.0과의 호환성을 위해, [packet(7)](https://man7.org/linux/man-pages/man7/packet.7.html) 소켓을 여는 더 이상 사용되지 않는 구문 `socket(AF_INET, SOCK_PACKET,` `protocol)`이 여전히 지원됩니다. 이는 사용 중단되었으며 대신 `socket(AF_PACKET, SOCK_RAW,` `protocol)`로 바꿔야 합니다. 주요 차이점은 일반 링크 계층 정보에 이전의 `sockaddr_pkt` 대신 새로운 `sockaddr_ll` 주소 구조체를 사용한다는 것입니다.

## 버그

일관성 없는 오류 값이 너무 많습니다.

임시 포트 범위의 소진을 진단하는 데 사용하는 오류는 임시 포트를 할당할 수 있는 여러 시스템 콜([connect(2)](https://man7.org/linux/man-pages/man2/connect.2.html), [bind(2)](https://man7.org/linux/man-pages/man2/bind.2.html), [listen(2)](https://man7.org/linux/man-pages/man2/listen.2.html), [sendto(2)](https://man7.org/linux/man-pages/man2/sendto.2.html))마다 다릅니다.

IP별 인터페이스 옵션과 ARP 테이블을 구성하는 ioctl은 설명되어 있지 않습니다.

일부 2.2 커널에서는 [recvmsg(2)](https://man7.org/linux/man-pages/man2/recvmsg.2.html)로 `MSG_ERRQUEUE`를 사용해 `msg_name`에 원래 목적지 주소를 받는 것이 작동하지 않습니다.

## 함께 보기

[recvmsg(2)](https://man7.org/linux/man-pages/man2/recvmsg.2.html), [sendmsg(2)](https://man7.org/linux/man-pages/man2/sendmsg.2.html), [byteorder(3)](https://man7.org/linux/man-pages/man3/byteorder.3.html), [capabilities(7)](capabilities.7.md), [icmp(7)](https://man7.org/linux/man-pages/man7/icmp.7.html), [ipv6(7)](https://man7.org/linux/man-pages/man7/ipv6.7.html), [netdevice(7)](https://man7.org/linux/man-pages/man7/netdevice.7.html), [netlink(7)](https://man7.org/linux/man-pages/man7/netlink.7.html), [raw(7)](https://man7.org/linux/man-pages/man7/raw.7.html), [socket(7)](socket.7.md), [tcp(7)](tcp.7.md), [udp(7)](https://man7.org/linux/man-pages/man7/udp.7.html), [ip(8)](https://man7.org/linux/man-pages/man8/ip.8.html)

커널 소스 파일 `Documentation/networking/ip-sysctl.txt`.

원래의 IP 명세는 RFC 791. IPv4 호스트 요구 사항은 RFC 1122. IPv4 라우터 요구 사항은 RFC 1812.

## 저작권과 라이선스

이 문서는 Linux *man-pages* 프로젝트 릴리스 5.13에 있는 페이지의 한국어 번역입니다. 다음 블록의 처음 두 줄은 페이지 날짜와 원문 주소이며, 나머지는 원문 페이지 머리에 있는 저작권 고지와 라이선스를 적힌 그대로 옮긴 것입니다.

번역본은 같은 조건으로 배포합니다. 2026-12-24에 번역자(Anthropic이 만든 AI 모델 Claude)가 이 페이지를 변경했습니다. troff를 Markdown으로 변환하고 한국어로 번역했습니다.

```text
ip(7) 2021-03-22
https://man7.org/linux/man-pages/man7/ip.7.html

This man page is Copyright (C) 1999 Andi Kleen <ak@muc.de>.

%%%LICENSE_START(VERBATIM_ONE_PARA)
Permission is granted to distribute possibly modified copies
of this page provided the header is included verbatim,
and in case of nontrivial modification author and date
of the modification is added to the header.
%%%LICENSE_END

$Id: ip.7,v 1.19 2000/12/20 18:10:31 ak Exp $

FIXME The following socket options are yet to be documented

        IP_XFRM_POLICY (2.5.48)
    Needs CAP_NET_ADMIN

        IP_IPSEC_POLICY (2.5.47)
    Needs CAP_NET_ADMIN

IP_MINTTL (2.6.34)
    commit d218d11133d888f9745802146a50255a4781d37a
    Author: Stephen Hemminger <shemminger@vyatta.com>

MCAST_JOIN_GROUP (2.4.22 / 2.6)

MCAST_BLOCK_SOURCE (2.4.22 / 2.6)

MCAST_UNBLOCK_SOURCE (2.4.22 / 2.6)

MCAST_LEAVE_GROUP (2.4.22 / 2.6)

MCAST_JOIN_SOURCE_GROUP (2.4.22 / 2.6)

MCAST_LEAVE_SOURCE_GROUP (2.4.22 / 2.6)

MCAST_MSFILTER (2.4.22 / 2.6)

IP_UNICAST_IF (3.4)
    commit 76e21053b5bf33a07c76f99d27a74238310e3c71
    Author: Erich E. Hoover <ehoover@mines.edu>
```
