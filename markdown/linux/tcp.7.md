<!-- 원문: https://man7.org/linux/man-pages/man7/tcp.7.html | Linux (man-pages) 5.13 | 라이선스: 문서별 상이 | 번역 상태: 완료 -->

# tcp(7)

## 이름

tcp - TCP 프로토콜

## 개요

```c
#include <sys/socket.h>
#include <netinet/in.h>
#include <netinet/tcp.h>

tcp_socket = socket(AF_INET, SOCK_STREAM, 0);
```

## 설명

이 문서는 RFC 793, RFC 1122, RFC 2001에 정의된 TCP 프로토콜에 NewReno와 SACK 확장을 더한 구현을 설명합니다. TCP는 v4와 v6 버전 모두에서 [ip(7)](ip.7.md) 위의 두 소켓 사이에 신뢰할 수 있는 스트림 지향 전이중 연결을 제공합니다. TCP는 데이터가 순서대로 도착하도록 보장하고 손실된 패킷을 재전송합니다. 전송 오류를 잡아내기 위해 패킷별 체크섬을 생성하고 검사합니다. TCP는 레코드 경계를 유지하지 않습니다.

새로 만든 TCP 소켓에는 원격 주소나 로컬 주소가 없으며 완전히 지정된 상태가 아닙니다. 나가는 TCP 연결을 만들려면 [connect(2)](https://man7.org/linux/man-pages/man2/connect.2.html)를 사용해 다른 TCP 소켓과 연결을 맺습니다. 새로 들어오는 연결을 받으려면 먼저 [bind(2)](https://man7.org/linux/man-pages/man2/bind.2.html)로 소켓을 로컬 주소와 포트에 바인드한 다음, [listen(2)](https://man7.org/linux/man-pages/man2/listen.2.html)을 호출해 소켓을 수신 대기 상태로 만듭니다. 그 후 [accept(2)](https://man7.org/linux/man-pages/man2/accept.2.html)를 사용해 들어오는 연결마다 새 소켓을 받을 수 있습니다. [accept(2)](https://man7.org/linux/man-pages/man2/accept.2.html)나 [connect(2)](https://man7.org/linux/man-pages/man2/connect.2.html)가 성공적으로 호출된 소켓은 완전히 지정된 상태이며 데이터를 전송할 수 있습니다. 수신 대기 중이거나 아직 연결되지 않은 소켓에서는 데이터를 전송할 수 없습니다.

Linux는 RFC 1323 TCP 고성능 확장을 지원합니다. 여기에는 PAWS(Protection Against Wrapped Sequence Numbers), 윈도 스케일링(Window Scaling), 타임스탬프(Timestamps)가 포함됩니다. 윈도 스케일링은 지연 시간이나 대역폭이 큰 링크를 지원하기 위해 큰(\> 64kB) TCP 윈도를 사용할 수 있게 합니다. 이를 활용하려면 송신 버퍼와 수신 버퍼의 크기를 늘려야 합니다. 버퍼 크기는 `/proc/sys/net/ipv4/tcp_wmem`과 `/proc/sys/net/ipv4/tcp_rmem` 파일로 전역으로 설정하거나, [setsockopt(2)](https://man7.org/linux/man-pages/man2/setsockopt.2.html) 호출에 `SO_SNDBUF`와 `SO_RCVBUF` 소켓 옵션을 사용해 개별 소켓에 설정할 수 있습니다.

`SO_SNDBUF`와 `SO_RCVBUF` 메커니즘으로 선언하는 소켓 버퍼의 최대 크기는 `/proc/sys/net/core/rmem_max`와 `/proc/sys/net/core/wmem_max` 파일의 값으로 제한됩니다. TCP는 실제로 [setsockopt(2)](https://man7.org/linux/man-pages/man2/setsockopt.2.html) 호출에서 요청한 버퍼 크기의 두 배를 할당하므로, 이어지는 [getsockopt(2)](https://man7.org/linux/man-pages/man2/getsockopt.2.html) 호출은 [setsockopt(2)](https://man7.org/linux/man-pages/man2/setsockopt.2.html) 호출에서 요청한 것과 같은 버퍼 크기를 반환하지 않는다는 점에 유의하세요. TCP는 추가 공간을 관리 목적과 내부 커널 구조체에 사용하며, `/proc` 파일의 값은 실제 TCP 윈도보다 큰 크기를 반영합니다. 개별 연결에서 소켓 버퍼 크기가 효력을 가지려면 [listen(2)](https://man7.org/linux/man-pages/man2/listen.2.html)이나 [connect(2)](https://man7.org/linux/man-pages/man2/connect.2.html)를 호출하기 전에 설정해야 합니다. 자세한 내용은 [socket(7)](socket.7.md)을 참고하세요.

TCP는 긴급 데이터를 지원합니다. 긴급 데이터는 데이터 스트림에 중요한 메시지가 포함되어 있으며 이를 가능한 한 빨리 처리해야 한다는 것을 수신자에게 알리는 데 사용됩니다. 긴급 데이터를 보내려면 [send(2)](https://man7.org/linux/man-pages/man2/send.2.html)에 `MSG_OOB` 옵션을 지정합니다. 긴급 데이터를 받으면 커널은 `SIOCSPGRP`나 `FIOSETOWN` ioctl(또는 POSIX.1에 지정된 [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html) `F_SETOWN` 작업)을 사용해 소켓 "소유자"로 설정한 프로세스나 프로세스 그룹에 `SIGURG` 시그널을 보냅니다. `SO_OOBINLINE` 소켓 옵션이 활성화되어 있으면 긴급 데이터가 일반 데이터 스트림에 들어갑니다(프로그램은 아래에서 설명하는 `SIOCATMARK` ioctl을 사용해 그 위치를 확인할 수 있습니다). 그렇지 않으면 긴급 데이터는 [recv(2)](https://man7.org/linux/man-pages/man2/recv.2.html)나 [recvmsg(2)](https://man7.org/linux/man-pages/man2/recvmsg.2.html)에 `MSG_OOB` 플래그를 설정했을 때만 받을 수 있습니다.

대역 외 데이터가 있으면 [select(2)](select.2.md)는 파일 디스크립터에 예외 상태가 있다고 표시하고, `poll (2)`은 `POLLPRI` 이벤트를 표시합니다.

Linux 2.4에서는 처리량과 확장성을 개선하고 기능을 향상하기 위한 여러 변경 사항이 도입되었습니다. 이 기능에는 제로 카피 [sendfile(2)](https://man7.org/linux/man-pages/man2/sendfile.2.html) 지원, 명시적 혼잡 알림(Explicit Congestion Notification), TIME_WAIT 소켓의 새로운 관리 방식, keep-alive 소켓 옵션, 중복 SACK(Duplicate SACK) 확장 지원이 있습니다.

### 주소 형식

TCP는 IP 위에 구축됩니다([ip(7)](ip.7.md) 참고). [ip(7)](ip.7.md)에 정의된 주소 형식이 TCP에 적용됩니다. TCP는 지점 간 통신만 지원하며, 브로드캐스트와 멀티캐스트는 지원하지 않습니다.

### /proc 인터페이스

시스템 전체의 TCP 매개변수 설정은 `/proc/sys/net/ipv4/` 디렉터리의 파일로 접근할 수 있습니다. 또한 대부분의 IP `/proc` 인터페이스는 TCP에도 적용됩니다. [ip(7)](ip.7.md)을 참고하세요. *불리언*으로 설명된 변수는 정수 값을 받으며, 0이 아닌 값("참")은 해당 옵션이 활성화되었음을, 0("거짓")은 옵션이 비활성화되었음을 의미합니다.

-   `tcp_abc`(정수, 기본값: 0, Linux 2.6.15부터 3.8까지)

    RFC 3465에 정의된 ABC(Appropriate Byte Count)를 제어합니다. ABC는 부분 확인 응답에 대해 혼잡 윈도(*cwnd*)를 더 천천히 늘리는 방법입니다. 가능한 값은 다음과 같습니다.

    -   0

        확인 응답마다 *cwnd*를 한 번 늘립니다(ABC 없음).

    -   1

        전체 크기 세그먼트의 확인 응답마다 *cwnd*를 한 번 늘립니다.

    -   2

        확인 응답이 두 세그먼트에 대한 것이면 지연된 확인 응답을 보상하기 위해 *cwnd*를 2만큼 늘릴 수 있게 합니다.

-   `tcp_abort_on_overflow`(불리언, 기본값: 비활성화, Linux 2.4부터)

    수신 대기 서비스가 너무 느려 연결을 따라가며 수락하지 못하면 연결을 재설정하도록 합니다. 이는 일시적인 폭주로 오버플로가 발생한 경우 연결이 복구된다는 의미입니다. 수신 대기 데몬이 연결을 더 빨리 수락하도록 조정할 수 없다고 정말로 확신할 때*만* 이 옵션을 활성화하세요. 이 옵션을 활성화하면 서버의 클라이언트에 해가 될 수 있습니다.

-   `tcp_adv_win_scale`(정수, 기본값: 2, Linux 2.4부터)

    버퍼링 오버헤드를, `tcp_adv_win_scale`이 0보다 크면 `bytes/2^tcp_adv_win_scale`로, `tcp_adv_win_scale`이 0보다 작거나 같으면 `bytes-bytes/2^(-tcp_adv_win_scale)`로 계산합니다.

    소켓 수신 버퍼 공간은 애플리케이션과 커널이 공유합니다. TCP는 버퍼의 일부를 TCP 윈도로 유지하며, 이것이 상대편에 광고하는 수신 윈도의 크기입니다. 나머지 공간은 네트워크를 스케줄링 및 애플리케이션 지연으로부터 격리하는 데 쓰는 "애플리케이션" 버퍼로 사용됩니다. `tcp_adv_win_scale`의 기본값 2는 애플리케이션 버퍼에 사용하는 공간이 전체의 4분의 1임을 의미합니다.

-   `tcp_allowed_congestion_control`(문자열, 기본값: 본문 참고, Linux 2.4.20부터)

    특권이 없는 프로세스가 선택할 수 있는 혼잡 제어 알고리즘을 표시하거나 설정합니다(`TCP_CONGESTION` 소켓 옵션 설명 참고). 목록의 항목은 공백으로 구분되며 줄바꿈 문자로 끝납니다. 이 목록은 `tcp_available_congestion_control`에 나열된 항목의 부분 집합입니다. 이 목록의 기본값은 "reno"와 `tcp_congestion_control`의 기본 설정입니다.

-   `tcp_autocorking`(불리언, 기본값: 활성화, Linux 3.14부터)

    이 옵션을 활성화하면 커널은 전송하는 패킷의 총수를 줄이기 위해 (연속된 [write(2)](write.2.md)와 [sendmsg(2)](https://man7.org/linux/man-pages/man2/sendmsg.2.html) 호출에서 나온) 작은 쓰기를 가능한 한 많이 합치려고 합니다. 해당 흐름의 이전 패킷이 Qdisc 큐나 장치 전송 큐에서 하나 이상 기다리고 있으면 합치기가 수행됩니다. 애플리케이션이 소켓의 코르크를 언제 어떻게 풀어야 하는지 알고 있다면 여전히 `TCP_CORK` 소켓 옵션을 사용해 최적의 동작을 얻을 수 있습니다.

-   `tcp_available_congestion_control`(문자열, 읽기 전용, Linux 2.4.20부터)

    등록된 혼잡 제어 알고리즘의 목록을 표시합니다. 목록의 항목은 공백으로 구분되며 줄바꿈 문자로 끝납니다. 이 목록은 `tcp_allowed_congestion_control`의 목록을 제한하는 집합입니다. 모듈로 사용할 수 있지만 로드되지 않은 혼잡 제어 알고리즘이 더 있을 수 있습니다.

-   `tcp_app_win`(정수, 기본값: 31, Linux 2.4부터)

    이 변수는 TCP 윈도에서 몇 바이트를 버퍼링 오버헤드용으로 예약할지 정의합니다.

    윈도에서 최대 (`window/2^tcp_app_win`, mss)바이트가 애플리케이션 버퍼용으로 예약됩니다. 값 0은 예약하는 양이 없음을 의미합니다.

-   `tcp_base_mss`(정수, 기본값: 512, Linux 2.6.17부터)

    패킷화 계층 경로 MTU 탐색(MTU 프로빙)에서 사용할 `search_low`의 초깃값입니다. MTU 프로빙이 활성화되어 있으면 이 값이 연결에서 사용하는 초기 MSS입니다.

-   `tcp_bic`(불리언, 기본값: 비활성화, Linux 2.4.27/2.6.6부터 2.6.13까지)

    BIC TCP 혼잡 제어 알고리즘을 활성화합니다. BIC-TCP는 송신 측만 변경하는 방식으로, 확장성과 제한된 TCP 친화성을 모두 제공하면서 큰 윈도에서 선형 RTT 공정성을 보장합니다. 이 프로토콜은 가산 증가와 이진 탐색 증가라는 두 방식을 결합합니다. 혼잡 윈도가 크면 큰 증가분을 사용한 가산 증가가 선형 RTT 공정성과 좋은 확장성을 보장합니다. 혼잡 윈도가 작으면 이진 탐색 증가가 TCP 친화성을 제공합니다.

-   `tcp_bic_low_window`(정수, 기본값: 14, Linux 2.4.27/2.6.6부터 2.6.13까지)

    BIC TCP가 혼잡 윈도를 조정하기 시작하는 임계 윈도(패킷 단위)를 설정합니다. 이 임곗값보다 작으면 BIC TCP는 기본 TCP Reno와 똑같이 동작합니다.

-   `tcp_bic_fast_convergence`(불리언, 기본값: 활성화, Linux 2.4.27/2.6.6부터 2.6.13까지)

    BIC TCP가 혼잡 윈도의 변화에 더 빨리 반응하도록 강제합니다. 같은 연결을 공유하는 두 흐름이 더 빨리 수렴할 수 있게 합니다.

-   `tcp_congestion_control`(문자열, 기본값: 본문 참고, Linux 2.4.13부터)

    새 연결에 사용할 기본 혼잡 제어 알고리즘을 설정합니다. 알고리즘 "reno"는 항상 사용할 수 있지만, 커널 구성에 따라 다른 선택지를 사용할 수도 있습니다. 이 파일의 기본값은 커널 구성의 일부로 설정됩니다.

-   `tcp_dma_copybreak`(정수, 기본값: 4096, Linux 2.6.24부터)

    시스템에 DMA 복사 엔진이 있고 커널이 `CONFIG_NET_DMA` 옵션으로 구성된 경우, DMA 복사 엔진으로 넘길 소켓 읽기 크기의 하한(바이트)입니다.

-   `tcp_dsack`(불리언, 기본값: 활성화, Linux 2.4부터)

    RFC 2883 TCP 중복 SACK 지원을 활성화합니다.

-   `tcp_ecn`(정수, 기본값: 아래 참고, Linux 2.4부터)

    RFC 3168 명시적 혼잡 알림(ECN)을 활성화합니다.

    이 파일은 다음 값 중 하나를 가질 수 있습니다.

    -   0

        ECN을 비활성화합니다. ECN을 시작하지도 수락하지도 않습니다. Linux 2.6.30까지(2.6.30 포함) 기본값이었습니다.

    -   1

        들어오는 연결이 요청하면 ECN을 활성화하고, 나가는 연결 시도에서도 ECN을 요청합니다.

    -   2

        들어오는 연결이 요청하면 ECN을 활성화하지만, 나가는 연결에서는 ECN을 요청하지 않습니다. 이 값은 Linux 2.6.31부터 지원되며 그때부터 기본값입니다.

    활성화하면 경로에 있는 오래되고 잘못 동작하는 중간 장비 때문에 연결이 끊겨 일부 목적지와의 연결성에 영향이 있을 수 있습니다. 하지만 옵션 1의 배포를 돕고 장려하며 그러한 결함 있는 장비를 우회하기 위해 `tcp_ecn_fallback` 옵션이 도입되었습니다.

-   `tcp_ecn_fallback`(불리언, 기본값: 활성화, Linux 4.1부터)

    RFC 3168 6.1.1.1절의 폴백을 활성화합니다. 활성화하면, 일반적인 SYN 재전송 타임아웃 안에 시간이 초과된 나가는 ECN 설정 SYN을 CWR과 ECE를 지운 상태로 다시 보냅니다.

-   `tcp_fack`(불리언, 기본값: 활성화, Linux 2.2부터)

    TCP 전방 확인 응답(Forward Acknowledgement) 지원을 활성화합니다.

-   `tcp_fin_timeout`(정수, 기본값: 60, Linux 2.2부터)

    소켓을 강제로 닫기 전에 최종 FIN 패킷을 몇 초 동안 기다릴지 지정합니다. 이는 엄밀히는 TCP 명세를 위반하지만 서비스 거부 공격을 막기 위해 필요합니다. Linux 2.2에서 기본값은 180이었습니다.

-   `tcp_frto`(정수, 기본값: 아래 참고, Linux 2.4.21/2.6부터)

    TCP 재전송 타임아웃(RTO)에 대한 향상된 복구 알고리즘인 F-RTO를 활성화합니다. 패킷 손실이 보통 중간 라우터의 혼잡이 아니라 무작위적인 무선 간섭 때문에 발생하는 무선 환경에서 특히 유용합니다. 자세한 내용은 RFC 4138을 참고하세요.

    이 파일은 다음 값 중 하나를 가질 수 있습니다.

    -   0

        비활성화합니다. Linux 2.6.23까지(2.6.23 포함) 기본값이었습니다.

    -   1

        기본 버전의 F-RTO 알고리즘을 활성화합니다.

    -   2

        흐름이 SACK을 사용하면 SACK으로 향상된 F-RTO를 활성화합니다. SACK을 사용 중일 때 기본 버전도 사용할 수 있지만, 그 경우 F-RTO가 SACK이 활성화된 TCP 흐름의 패킷 집계와 잘 맞지 않는 상황이 존재합니다. 이 값은 Linux 2.6.24부터 기본값입니다.

    Linux 2.6.22 이전에 이 매개변수는 불리언 값이었으며, 위의 값 0과 1만 지원했습니다.

-   `tcp_frto_response`(정수, 기본값: 0, Linux 2.6.22부터)

    F-RTO가 TCP 재전송 타임아웃이 불필요한 것이었음(즉, TCP가 재전송 타임아웃을 더 길게 설정했다면 타임아웃을 피할 수 있었음)을 감지했을 때, TCP가 다음에 할 일에는 여러 선택지가 있습니다. 가능한 값은 다음과 같습니다.

    -   0

        속도 절반 감소에 기반합니다. 부드럽고 보수적인 대응으로, 1 RTT 후 혼잡 윈도(*cwnd*)와 느린 시작 임곗값(*ssthresh*)이 절반이 됩니다.

    -   1

        매우 보수적인 대응입니다. 유효하기는 하지만 나머지 Linux TCP와 잘 맞지 않으므로 권장되지 않습니다. *cwnd*와 *ssthresh*를 즉시 절반으로 줄입니다.

    -   2

        공격적인 대응입니다. 이제 불필요하다고 알려진 혼잡 제어 조치를 취소합니다(TCP가 더 신중해야 하는 재전송 손실의 가능성은 무시합니다). *cwnd*와 *ssthresh*는 타임아웃 이전의 값으로 복원됩니다.

-   `tcp_keepalive_intvl`(정수, 기본값: 75, Linux 2.4부터)

    TCP keep-alive 프로브 사이의 초 수입니다.

-   `tcp_keepalive_probes`(정수, 기본값: 9, Linux 2.2부터)

    상대편에서 응답을 얻지 못할 때 포기하고 연결을 종료하기 전까지 보낼 TCP keep-alive 프로브의 최대 수입니다.

-   `tcp_keepalive_time`(정수, 기본값: 7200, Linux 2.2부터)

    TCP가 keep-alive 프로브를 보내기 시작하기까지 연결이 유휴 상태여야 하는 초 수입니다. keep-alive는 `SO_KEEPALIVE` 소켓 옵션이 활성화된 경우에만 전송됩니다. 기본값은 7200초(2시간)입니다. keep-alive가 활성화되어 있으면 유휴 연결은 약 11분(75초 간격의 프로브 9회)이 더 지난 뒤 종료됩니다.

    기반이 되는 연결 추적 메커니즘과 애플리케이션 타임아웃은 훨씬 더 짧을 수 있다는 점에 유의하세요.

-   `tcp_low_latency`(불리언, 기본값: 비활성화, Linux 2.4.21/2.6부터,

    Linux 4.14부터 더 이상 사용되지 않음) 활성화하면 TCP 스택은 높은 처리량보다 낮은 지연 시간을 선호하는 결정을 내립니다. 이 옵션을 비활성화하면 높은 처리량을 선호합니다. 이 기본값을 변경해야 하는 애플리케이션의 예로 Beowulf 컴퓨팅 클러스터를 들 수 있습니다. Linux 4.14부터 이 파일은 여전히 존재하지만 값은 무시됩니다.

-   `tcp_max_orphans`(정수, 기본값: 아래 참고, Linux 2.4부터)

    시스템에서 허용되는 고아(어떤 사용자 파일 핸들에도 연결되지 않은) TCP 소켓의 최대 수입니다. 이 수를 초과하면 고아 연결이 재설정되고 경고가 출력됩니다. 이 제한은 단순한 서비스 거부 공격을 막기 위해서만 존재합니다. 이 제한을 낮추는 것은 권장되지 않습니다. 네트워크 상황에 따라 허용되는 고아 수를 늘려야 할 수도 있지만, 고아 하나가 스왑할 수 없는 메모리를 최대 약 64kB까지 차지할 수 있다는 점에 유의하세요. 기본 초깃값은 커널 매개변수 NR_FILE과 같게 설정됩니다. 이 초기 기본값은 시스템의 메모리에 따라 조정됩니다.

-   `tcp_max_syn_backlog`(정수, 기본값: 아래 참고, Linux 2.2부터)

    연결하는 클라이언트로부터 아직 확인 응답을 받지 못한, 큐에 있는 연결 요청의 최대 수입니다. 이 수를 초과하면 커널은 요청을 버리기 시작합니다. 기본값 256은 시스템에 있는 메모리가 충분하거나 그 이상이면(\>= 128MB) 1024로 늘어나고, 메모리가 매우 적은 시스템(&lt;= 32MB)에서는 128로 줄어듭니다.

    Linux 2.6.20 이전에는 이 값을 1024보다 크게 늘려야 하는 경우, 다음 관계를 유지하도록 `include/net/tcp.h`에서 SYNACK 해시 테이블의 크기(`TCP_SYNQ_HSIZE`)를 수정하고

    ```text
    TCP_SYNQ_HSIZE * 16 <= tcp_max_syn_backlog
    ```

    커널을 다시 컴파일하는 것이 권장되었습니다. Linux 2.6.20에서 고정 크기 `TCP_SYNQ_HSIZE`는 동적 크기 조정으로 대체되어 제거되었습니다.

-   `tcp_max_tw_buckets`(정수, 기본값: 아래 참고, Linux 2.4부터)

    시스템에서 허용되는 TIME_WAIT 상태 소켓의 최대 수입니다. 이 제한은 단순한 서비스 거부 공격을 막기 위해서만 존재합니다. 기본값 NR_FILE\*2는 시스템의 메모리에 따라 조정됩니다. 이 수를 초과하면 소켓이 닫히고 경고가 출력됩니다.

-   `tcp_moderate_rcvbuf`(불리언, 기본값: 활성화, Linux 2.4.17/2.6.7부터)

    활성화하면 TCP는 수신 버퍼 자동 조정을 수행하여, 최대 처리량을 내기 위해 경로에 필요한 크기에 맞게 버퍼 크기를 자동으로 (`tcp_rmem[2]`보다 크지 않게) 정하려고 합니다.

-   `tcp_mem`(Linux 2.4부터)

    정수 3개로 된 벡터 \[low, pressure, high\]입니다. 시스템 페이지 크기 단위로 측정되는 이 경계는 TCP가 메모리 사용량을 추적하는 데 사용됩니다. 기본값은 부팅할 때 사용할 수 있는 메모리 양에서 계산됩니다. (TCP는 여기에 *로 메모리*(low memory)만 사용할 수 있으며, 32비트 시스템에서 로 메모리는 약 900메가바이트로 제한됩니다. 64비트 시스템에는 이 제한이 없습니다.)

    -   *low*

        전역으로 할당한 페이지 수가 이 수보다 적으면 TCP는 메모리 할당을 규제하지 않습니다.

    -   *pressure*

        TCP가 할당한 메모리 양이 이 페이지 수를 초과하면 TCP는 메모리 소비를 조절합니다. 할당된 페이지 수가 *low* 기준 아래로 떨어지면 이 메모리 압박 상태에서 벗어납니다.

    -   *high*

        TCP가 전역으로 할당할 최대 페이지 수입니다. 이 값은 커널이 부과하는 다른 모든 제한보다 우선합니다.

-   `tcp_mtu_probing`(정수, 기본값: 0, Linux 2.6.17부터)

    이 매개변수는 TCP 패킷화 계층 경로 MTU 탐색을 제어합니다. 파일에 다음 값을 할당할 수 있습니다.

    -   0

        비활성화합니다.

    -   1

        기본적으로 비활성화되며, ICMP 블랙홀이 감지되면 활성화합니다.

    -   2

        항상 활성화하며, `tcp_base_mss`의 초기 MSS를 사용합니다.

-   `tcp_no_metrics_save`(불리언, 기본값: 비활성화, Linux 2.6.6부터)

    기본적으로 TCP는 연결이 닫힐 때 여러 연결 메트릭을 경로 캐시에 저장하여, 가까운 미래에 맺는 연결이 이를 초기 조건을 설정하는 데 사용할 수 있게 합니다. 보통 이는 전체 성능을 높이지만, 때로는 성능 저하를 일으킬 수 있습니다. `tcp_no_metrics_save`를 활성화하면 TCP는 연결을 닫을 때 메트릭을 캐시하지 않습니다.

-   `tcp_orphan_retries`(정수, 기본값: 8, Linux 2.4부터)

    우리 쪽에서 닫은 연결의 상대편을 프로브하는 최대 시도 횟수입니다.

-   `tcp_reordering`(정수, 기본값: 3, Linux 2.4부터)

    TCP가 패킷 손실로 간주하고 느린 시작에 들어가지 않으면서 TCP 패킷 스트림에서 패킷 순서가 바뀔 수 있는 최댓값입니다. 이 수를 변경하는 것은 바람직하지 않습니다. 이는 연결에서 패킷 순서가 바뀌어 발생하는 불필요한 백오프와 재전송을 최소화하도록 설계된 패킷 순서 변경 감지 메트릭입니다.

-   `tcp_retrans_collapse`(불리언, 기본값: 활성화, Linux 2.2부터)

    재전송 중에 전체 크기의 패킷을 보내려고 합니다.

-   `tcp_retries1`(정수, 기본값: 3, Linux 2.2부터)

    네트워크 계층을 개입시키는 추가 노력 없이, 확립된 연결에서 TCP가 패킷 재전송을 일반적으로 시도하는 횟수입니다. 이 재전송 횟수를 초과하면 새로 재전송할 때마다 먼저 가능한 경우 네트워크 계층이 경로를 갱신하게 합니다. 기본값은 RFC에 지정된 최솟값인 3입니다.

-   `tcp_retries2`(정수, 기본값: 15, Linux 2.2부터)

    확립된 상태에서 포기하기 전에 TCP 패킷을 재전송하는 최대 횟수입니다. 기본값은 15이며, 재전송 타임아웃에 따라 약 13분에서 30분 사이의 시간에 해당합니다. RFC 1122에 지정된 최소 제한인 100초는 일반적으로 너무 짧은 것으로 간주됩니다.

-   `tcp_rfc1337`(불리언, 기본값: 비활성화, Linux 2.2부터)

    RFC 1337을 따르는 TCP 동작을 활성화합니다. 비활성화하면, TIME_WAIT 상태에서 RST를 받았을 때 TIME_WAIT 기간이 끝나기를 기다리지 않고 소켓을 즉시 닫습니다.

-   `tcp_rmem`(Linux 2.4부터)

    정수 3개로 된 벡터 \[min, default, max\]입니다. 이 매개변수는 TCP가 수신 버퍼 크기를 조절하는 데 사용됩니다. TCP는 시스템에서 사용할 수 있는 메모리에 따라, 아래에 나열된 기본값에서 시작해 이 값들의 범위 안에서 수신 버퍼의 크기를 동적으로 조정합니다.

    -   *min*

        각 TCP 소켓이 사용하는 수신 버퍼의 최소 크기입니다. 기본값은 시스템 페이지 크기입니다. (Linux 2.4에서 기본값은 4kB이며, 메모리가 적은 시스템에서는 `PAGE_SIZE`바이트로 낮아집니다.) 이 값은 메모리 압박 모드에서도 이 크기보다 작은 할당이 여전히 성공하도록 보장하는 데 사용됩니다. 소켓에서 `SO_RCVBUF`를 사용해 선언한 수신 버퍼의 크기를 제한하는 데는 사용되지 않습니다.

    -   *default*

        TCP 소켓 수신 버퍼의 기본 크기입니다. 이 값은 모든 프로토콜에 대해 정의된 일반 전역 `net.core.rmem_default`의 초기 기본 버퍼 크기를 덮어씁니다. 기본값은 87380바이트입니다. (Linux 2.4에서는 메모리가 적은 시스템에서 43689로 낮아집니다.) 더 큰 수신 버퍼 크기가 필요하면 이 값을 늘려야 합니다(모든 소켓에 영향을 줍니다). 큰 TCP 윈도를 사용하려면 `net.ipv4.tcp_window_scaling`이 활성화되어 있어야 합니다(기본값).

    -   *max*

        각 TCP 소켓이 사용하는 수신 버퍼의 최대 크기입니다. 이 값은 전역 `net.core.rmem_max`보다 우선하지 않습니다. 소켓에서 `SO_RCVBUF`를 사용해 선언한 수신 버퍼의 크기를 제한하는 데는 사용되지 않습니다. 기본값은 다음 공식을 사용해 계산됩니다.

        ```text
        max(87380, min(4 MB, tcp_mem[1]*PAGE_SIZE/128))
        ```

        (Linux 2.4에서 기본값은 87380\*2바이트이며, 메모리가 적은 시스템에서는 87380으로 낮아집니다.)

-   `tcp_sack`(불리언, 기본값: 활성화, Linux 2.2부터)

    RFC 2018 TCP 선택적 확인 응답(Selective Acknowledgements)을 활성화합니다.

-   `tcp_slow_start_after_idle`(불리언, 기본값: 활성화, Linux 2.6.18부터)

    활성화하면 RFC 2861 동작을 제공하며, 유휴 기간 후 혼잡 윈도를 만료시킵니다. 유휴 기간은 현재 RTO(재전송 타임아웃)로 정의됩니다. 비활성화하면 유휴 기간 후에도 혼잡 윈도가 만료되지 않습니다.

-   `tcp_stdurg`(불리언, 기본값: 비활성화, Linux 2.2부터)

    이 옵션을 활성화하면 TCP 긴급 포인터 필드에 RFC 1122의 해석을 사용합니다. 이 해석에 따르면 긴급 포인터는 긴급 데이터의 마지막 바이트를 가리킵니다. 이 옵션을 비활성화하면 BSD와 호환되는 긴급 포인터 해석을 사용합니다. 이 경우 긴급 포인터는 긴급 데이터 다음의 첫 번째 바이트를 가리킵니다. 이 옵션을 활성화하면 상호 운용성 문제가 생길 수 있습니다.

-   `tcp_syn_retries`(정수, 기본값: 6, Linux 2.2부터)

    능동적 TCP 연결 시도에서 초기 SYN을 재전송하는 최대 횟수입니다. 이 값은 255보다 크지 않아야 합니다. 기본값은 6이며, 최대 약 127초 동안 재시도하는 것에 해당합니다. Linux 3.7 이전에 기본값은 5였으며, 이는 (다른 커널 매개변수에 기반한 계산과 함께) 약 180초에 해당했습니다.

-   `tcp_synack_retries`(정수, 기본값: 5, Linux 2.2부터)

    수동적 TCP 연결에서 SYN/ACK 세그먼트를 재전송하는 최대 횟수입니다. 이 수는 255보다 크지 않아야 합니다.

-   `tcp_syncookies`(정수, 기본값: 1, Linux 2.2부터)

    TCP syncookie를 활성화합니다. 커널은 `CONFIG_SYN_COOKIES`로 컴파일되어 있어야 합니다. syncookie 기능은 SYN 플러드 공격으로부터 소켓을 보호하려고 합니다. 사용하더라도 최후의 수단으로만 사용해야 합니다. 이 기능은 TCP 프로토콜을 위반하며, TCP 확장 같은 TCP의 다른 영역과 충돌합니다. 클라이언트와 릴레이에 문제를 일으킬 수 있습니다. 부하가 큰 서버에서 과부하 상태나 잘못 구성된 상태를 해결하기 위한 조정 메커니즘으로는 권장되지 않습니다. 권장되는 대안은 `tcp_max_syn_backlog`, `tcp_synack_retries`, `tcp_abort_on_overflow`를 참고하세요. 다음 값 중 하나로 설정합니다.

    -   0

        TCP syncookie를 비활성화합니다.

    -   1

        소켓의 syn 백로그 큐가 넘치면 syncookie를 보냅니다.

    -   2

        (Linux 3.12부터) syncookie를 무조건 보냅니다. 네트워크 테스트에 유용할 수 있습니다.

-   `tcp_timestamps`(정수, 기본값: 1, Linux 2.2부터)

    RFC 1323 TCP 타임스탬프를 활성화하거나 비활성화하려면 다음 값 중 하나로 설정합니다.

    -   0

        타임스탬프를 비활성화합니다.

    -   1

        RFC1323에 정의된 타임스탬프를 활성화하고, 현재 시간만 사용하는 대신 연결마다 무작위 오프셋을 사용합니다.

    -   2

        값 1과 같지만 무작위 오프셋이 없습니다. `tcp_timestamps`를 이 값으로 설정하는 것은 Linux 4.10부터 의미가 있습니다.

-   `tcp_tso_win_divisor`(정수, 기본값: 3, Linux 2.6.9부터)

    이 매개변수는 하나의 TSO(TCP Segmentation Offload) 프레임이 혼잡 윈도의 몇 퍼센트를 소비할 수 있는지 제어합니다. 이 매개변수의 설정은 버스트성과 더 큰 TSO 프레임 구성 사이의 절충입니다.

-   `tcp_tw_recycle`(불리언, 기본값: 비활성화, Linux 2.4부터 4.11까지)

    TIME_WAIT 소켓의 빠른 재활용을 활성화합니다. 원격 IP가 단조 증가하는 타임스탬프를 사용하지 않을 수 있으므로(NAT 뒤에 있는 장치, 연결별 타임스탬프 오프셋을 사용하는 장치) 이 옵션을 활성화하는 것은 권장되지 않습니다. RFC 1323(PAWS)과 RFC 6191을 참고하세요.

-   `tcp_tw_reuse`(불리언, 기본값: 비활성화, Linux 2.4.19/2.6부터)

    프로토콜 관점에서 안전할 때 TIME_WAIT 소켓을 새 연결에 재사용할 수 있게 합니다. 기술 전문가의 조언이나 요청 없이 변경하지 않아야 합니다.

-   `tcp_vegas_cong_avoid`(불리언, 기본값: 비활성화, Linux 2.2부터 2.6.13까지)

    TCP Vegas 혼잡 회피 알고리즘을 활성화합니다. TCP Vegas는 대역폭을 추정해 혼잡의 시작을 예상하는, 송신 측만의 TCP 변경입니다. TCP Vegas는 혼잡 윈도를 수정해 전송 속도를 조정합니다. TCP Vegas는 패킷 손실이 더 적겠지만 TCP Reno만큼 공격적이지 않습니다.

-   `tcp_westwood`(불리언, 기본값: 비활성화, Linux 2.4.26/2.6.3부터 2.6.13까지)

    TCP Westwood+ 혼잡 제어 알고리즘을 활성화합니다. TCP Westwood+는 TCP 혼잡 제어의 성능을 최적화하는, TCP Reno 프로토콜 스택에 대한 송신 측만의 수정입니다. 혼잡이 발생한 뒤 혼잡 윈도와 느린 시작 임곗값을 설정하기 위해 종단 간 대역폭 추정을 기반으로 합니다. 이 추정을 사용해 TCP Westwood+는 혼잡이 발생한 시점에 사용된 대역폭을 고려하는 느린 시작 임곗값과 혼잡 윈도를 적응적으로 설정합니다. TCP Westwood+는 유선 네트워크에서 TCP Reno에 비해 공정성을 크게 높이고 무선 링크에서 처리량을 크게 높입니다.

-   `tcp_window_scaling`(불리언, 기본값: 활성화, Linux 2.2부터)

    RFC 1323 TCP 윈도 스케일링을 활성화합니다. 이 기능은 상대편이 지원하는 경우 TCP 연결에서 큰 윈도(\> 64kB)를 사용할 수 있게 합니다. 보통 TCP 헤더의 16비트 윈도 길이 필드는 윈도 크기를 64kB 미만으로 제한합니다. 더 큰 윈도가 필요하면 애플리케이션이 소켓 버퍼의 크기를 늘릴 수 있으며, 그러면 윈도 스케일링 옵션이 사용됩니다. `tcp_window_scaling`을 비활성화하면 TCP는 연결을 설정할 때 상대편과 윈도 스케일링 사용을 협상하지 않습니다.

-   `tcp_wmem`(Linux 2.4부터)

    정수 3개로 된 벡터 \[min, default, max\]입니다. 이 매개변수는 TCP가 송신 버퍼 크기를 조절하는 데 사용됩니다. TCP는 사용할 수 있는 메모리에 따라, 아래에 나열된 기본값에서 시작해 이 값들의 범위 안에서 송신 버퍼의 크기를 동적으로 조정합니다.

    -   *min*

        각 TCP 소켓이 사용하는 송신 버퍼의 최소 크기입니다. 기본값은 시스템 페이지 크기입니다. (Linux 2.4에서 기본값은 4kB입니다.) 이 값은 메모리 압박 모드에서도 이 크기보다 작은 할당이 여전히 성공하도록 보장하는 데 사용됩니다. 소켓에서 `SO_SNDBUF`를 사용해 선언한 송신 버퍼의 크기를 제한하는 데는 사용되지 않습니다.

    -   *default*

        TCP 소켓 송신 버퍼의 기본 크기입니다. 이 값은 모든 프로토콜에 대해 정의된 일반 전역 `/proc/sys/net/core/wmem_default`의 초기 기본 버퍼 크기를 덮어씁니다. 기본값은 16kB입니다. 더 큰 송신 버퍼 크기가 필요하면 이 값을 늘려야 합니다(모든 소켓에 영향을 줍니다). 큰 TCP 윈도를 사용하려면 `/proc/sys/net/ipv4/tcp_window_scaling`이 0이 아닌 값(기본값)으로 설정되어 있어야 합니다.

    -   *max*

        각 TCP 소켓이 사용하는 송신 버퍼의 최대 크기입니다. 이 값은 `/proc/sys/net/core/wmem_max`의 값보다 우선하지 않습니다. 소켓에서 `SO_SNDBUF`를 사용해 선언한 송신 버퍼의 크기를 제한하는 데는 사용되지 않습니다. 기본값은 다음 공식을 사용해 계산됩니다.

        ```text
        max(65536, min(4 MB, tcp_mem[1]*PAGE_SIZE/128))
        ```

        (Linux 2.4에서 기본값은 128kB이며, 메모리가 적은 시스템에서는 그에 따라 64kB로 낮아집니다.)

-   `tcp_workaround_signed_windows`(불리언, 기본값: 비활성화, Linux 2.6.26부터)

    활성화하면, 윈도 스케일링 옵션을 받지 못한 것은 원격 TCP에 결함이 있어 윈도를 부호 있는 양으로 취급한다는 의미라고 가정합니다. 비활성화하면, 윈도 스케일링 옵션을 받지 못하더라도 원격 TCP에 결함이 없다고 가정합니다.

### 소켓 옵션

TCP 소켓 옵션을 설정하거나 가져오려면, 옵션 수준 인수를 `IPPROTO_TCP`로 설정하고 [getsockopt(2)](https://man7.org/linux/man-pages/man2/getsockopt.2.html)를 호출해 옵션을 읽거나 [setsockopt(2)](https://man7.org/linux/man-pages/man2/setsockopt.2.html)를 호출해 옵션을 씁니다. 따로 언급하지 않는 한 *optval*은 `int`에 대한 포인터입니다. 또한 대부분의 `IPPROTO_IP` 소켓 옵션은 TCP 소켓에서도 유효합니다. 자세한 내용은 [ip(7)](ip.7.md)을 참고하세요.

다음은 TCP 고유의 소켓 옵션 목록입니다. TCP 소켓에도 적용할 수 있는 다른 소켓 옵션에 대한 자세한 내용은 [socket(7)](socket.7.md)을 참고하세요.

-   `TCP_CONGESTION`(Linux 2.6.13부터)

    이 옵션의 인수는 문자열입니다. 이 옵션을 사용하면 호출자가 소켓별로 사용할 TCP 혼잡 제어 알고리즘을 설정할 수 있습니다. 특권이 없는 프로세스는 (위에서 설명한) `tcp_allowed_congestion_control`에 있는 알고리즘 중 하나만 선택할 수 있습니다. 특권 프로세스(`CAP_NET_ADMIN`)는 사용할 수 있는 모든 혼잡 제어 알고리즘 중에서 선택할 수 있습니다(위의 `tcp_available_congestion_control` 설명 참고).

-   `TCP_CORK`(Linux 2.2부터)

    설정하면 부분 프레임을 보내지 않습니다. 옵션을 다시 지우면 큐에 있는 모든 부분 프레임이 전송됩니다. 이는 [sendfile(2)](https://man7.org/linux/man-pages/man2/sendfile.2.html)을 호출하기 전에 헤더를 앞에 붙이거나 처리량을 최적화하는 데 유용합니다. 현재 구현에서는 `TCP_CORK`로 출력을 막아 두는 시간에 200밀리초의 상한이 있습니다. 이 상한에 도달하면 큐에 있는 데이터가 자동으로 전송됩니다. 이 옵션은 Linux 2.5.71부터만 `TCP_NODELAY`와 함께 사용할 수 있습니다. 이식성을 목적으로 하는 코드에서는 이 옵션을 사용하지 않아야 합니다.

-   `TCP_DEFER_ACCEPT`(Linux 2.4부터)

    소켓에 데이터가 도착했을 때만 수신 대기자가 깨어나게 합니다. 정수 값(초)을 받으며, 이는 TCP가 연결을 완료하기 위해 시도하는 최대 횟수를 제한할 수 있습니다. 이식성을 목적으로 하는 코드에서는 이 옵션을 사용하지 않아야 합니다.

-   `TCP_INFO`(Linux 2.4부터)

    이 소켓에 대한 정보를 수집하는 데 사용됩니다. 커널은 `/usr/include/linux/tcp.h` 파일에 정의된 `struct tcp_info`를 반환합니다. 이식성을 목적으로 하는 코드에서는 이 옵션을 사용하지 않아야 합니다.

-   `TCP_KEEPCNT`(Linux 2.4부터)

    TCP가 연결을 끊기 전에 보내야 하는 keepalive 프로브의 최대 수입니다. 이식성을 목적으로 하는 코드에서는 이 옵션을 사용하지 않아야 합니다.

-   `TCP_KEEPIDLE`(Linux 2.4부터)

    이 소켓에 소켓 옵션 `SO_KEEPALIVE`가 설정된 경우, TCP가 keepalive 프로브를 보내기 시작하기까지 연결이 유휴 상태로 있어야 하는 시간(초)입니다. 이식성을 목적으로 하는 코드에서는 이 옵션을 사용하지 않아야 합니다.

-   `TCP_KEEPINTVL`(Linux 2.4부터)

    개별 keepalive 프로브 사이의 시간(초)입니다. 이식성을 목적으로 하는 코드에서는 이 옵션을 사용하지 않아야 합니다.

-   `TCP_LINGER2`(Linux 2.4부터)

    고아가 된 FIN_WAIT2 상태 소켓의 수명입니다. 이 옵션을 사용하면 이 소켓에 대해 `/proc/sys/net/ipv4/tcp_fin_timeout` 파일의 시스템 전체 설정을 재정의할 수 있습니다. 이를 [socket(7)](socket.7.md) 수준 옵션 `SO_LINGER`와 혼동하지 마세요. 이식성을 목적으로 하는 코드에서는 이 옵션을 사용하지 않아야 합니다.

-   `TCP_MAXSEG`

    나가는 TCP 패킷의 최대 세그먼트 크기입니다. Linux 2.2 이하와 Linux 2.6.28 이상에서는 연결을 맺기 전에 이 옵션을 설정하면 초기 패킷에서 상대편에 알리는 MSS 값도 변경됩니다. (최종) 인터페이스 MTU보다 큰 값은 효과가 없습니다. TCP는 제공된 값에 자체 최소 및 최대 경계도 적용합니다.

-   `TCP_NODELAY`

    설정하면 Nagle 알고리즘을 비활성화합니다. 이는 데이터가 적더라도 세그먼트를 항상 가능한 한 빨리 보낸다는 의미입니다. 설정하지 않으면 보낼 만큼 충분한 양이 모일 때까지 데이터를 버퍼링하므로, 네트워크 활용도를 떨어뜨리는 작은 패킷의 잦은 전송을 피할 수 있습니다. 이 옵션보다 `TCP_CORK`가 우선합니다. 하지만 이 옵션을 설정하면 현재 `TCP_CORK`가 설정되어 있더라도 보류 중인 출력을 명시적으로 플러시합니다.

-   `TCP_QUICKACK`(Linux 2.4.4부터)

    설정하면 quickack 모드를 활성화하고, 지우면 quickack 모드를 비활성화합니다. quickack 모드에서는 일반 TCP 동작에 따라 필요할 때 지연하는 대신 확인 응답을 즉시 보냅니다. 이 플래그는 영구적이지 않으며, quickack 모드로 전환하거나 그 모드에서 벗어나는 것만 가능하게 합니다. 이후의 TCP 프로토콜 동작은 내부 프로토콜 처리와 지연된 확인 응답 타임아웃 발생, 데이터 전송 같은 요인에 따라 quickack 모드에 다시 들어가거나 나옵니다. 이식성을 목적으로 하는 코드에서는 이 옵션을 사용하지 않아야 합니다.

-   `TCP_SYNCNT`(Linux 2.4부터)

    연결 시도를 중단하기 전에 TCP가 보내야 하는 SYN 재전송 횟수를 설정합니다. 255를 초과할 수 없습니다. 이식성을 목적으로 하는 코드에서는 이 옵션을 사용하지 않아야 합니다.

-   `TCP_USER_TIMEOUT`(Linux 2.6.37부터)

    이 옵션은 *unsigned int*를 인수로 받습니다. 값이 0보다 크면, 전송한 데이터가 확인 응답을 받지 못한 상태로 남아 있거나 버퍼링된 데이터가 (윈도 크기 0 때문에) 전송되지 않은 상태로 남아 있을 수 있는 최대 시간을 밀리초 단위로 지정합니다. 이 시간이 지나면 TCP는 해당 연결을 강제로 닫고 애플리케이션에 `ETIMEDOUT`을 반환합니다. 옵션 값을 0으로 지정하면 TCP는 시스템 기본값을 사용합니다.

    사용자 타임아웃을 늘리면 TCP 연결이 종단 간 연결성 없이 더 긴 기간 동안 유지될 수 있습니다. 사용자 타임아웃을 줄이면 애플리케이션이 원하는 경우 "빠르게 실패"할 수 있습니다. 그렇지 않으면 일반적인 WAN 환경에서 현재 시스템 기본값으로 실패까지 최대 20분이 걸릴 수 있습니다.

    이 옵션은 TCP 연결의 모든 상태에서 설정할 수 있지만, 연결의 동기화된 상태(ESTABLISHED, FIN-WAIT-1, FIN-WAIT-2, CLOSE-WAIT, CLOSING, LAST-ACK)에서만 효력이 있습니다. 또한 TCP keepalive(`SO_KEEPALIVE`) 옵션과 함께 사용하면, keepalive 실패로 연결을 언제 닫을지 결정할 때 `TCP_USER_TIMEOUT`이 keepalive보다 우선합니다.

    이 옵션은 TCP가 패킷을 언제 재전송하는지, keepalive 프로브를 언제 보내는지에는 영향을 주지 않습니다.

    다른 많은 옵션과 마찬가지로, 이 옵션이 수신 대기 소켓에 설정되어 있었다면 [accept(2)](https://man7.org/linux/man-pages/man2/accept.2.html)가 반환하는 소켓에 상속됩니다.

    사용자 타임아웃 기능에 대한 자세한 내용은 RFC 793과 RFC 5482("TCP User Timeout Option")에서 찾을 수 있습니다.

-   `TCP_WINDOW_CLAMP`(Linux 2.4부터)

    광고하는 윈도의 크기를 이 값으로 제한합니다. 커널은 SOCK_MIN_RCVBUF/2의 최소 크기를 적용합니다. 이식성을 목적으로 하는 코드에서는 이 옵션을 사용하지 않아야 합니다.

### 소켓 API

TCP는 긴급 데이터(1바이트)의 형태로 대역 외 데이터를 제한적으로 지원합니다. Linux에서 이는 상대편이 더 새로운 대역 외 데이터를 보내면, 이전 긴급 데이터가 (`SO_OOBINLINE`이 설정되어 있지 않더라도) 일반 데이터로 스트림에 삽입된다는 의미입니다. 이는 BSD 기반 스택과 다릅니다.

Linux는 기본적으로 BSD와 호환되는 긴급 포인터 필드 해석을 사용합니다. 이는 RFC 1122를 위반하지만 다른 스택과의 상호 운용성을 위해 필요합니다. `/proc/sys/net/ipv4/tcp_stdurg`로 변경할 수 있습니다.

[recv(2)](https://man7.org/linux/man-pages/man2/recv.2.html) `MSG_PEEK` 플래그를 사용해 대역 외 데이터를 미리 볼 수 있습니다.

버전 2.4부터 Linux는 [recv(2)](https://man7.org/linux/man-pages/man2/recv.2.html)(및 [recvmsg(2)](https://man7.org/linux/man-pages/man2/recvmsg.2.html))의 *flags* 인수에 `MSG_TRUNC`를 사용할 수 있게 지원합니다. 이 플래그를 사용하면 수신한 데이터 바이트가 호출자가 제공한 버퍼로 전달되지 않고 버려집니다. Linux 2.4.4부터는 대역 외 데이터를 받기 위해 `MSG_OOB`와 함께 사용할 때도 `MSG_TRUNC`가 이러한 효과를 냅니다.

### ioctl

다음 [ioctl(2)](https://man7.org/linux/man-pages/man2/ioctl.2.html) 호출은 `value`에 정보를 반환합니다. 올바른 구문은 다음과 같습니다.

```c
int value;
error = ioctl(tcp_socket, ioctl_type, &value);
```

`ioctl_type`은 다음 중 하나입니다.

-   `SIOCINQ`

    수신 버퍼에서 큐에 있는 읽지 않은 데이터의 양을 반환합니다. 소켓은 LISTEN 상태가 아니어야 하며, 그렇지 않으면 오류(`EINVAL`)가 반환됩니다. `SIOCINQ`는 `<linux/sockios.h>`에 정의되어 있습니다. 또는 `<sys/ioctl.h>`에 정의된 동의어 `FIONREAD`를 사용할 수 있습니다.

-   `SIOCATMARK`

    들어오는 데이터 스트림이 긴급 표시 위치에 있으면 참(즉, `value`가 0이 아님)을 반환합니다.

    `SO_OOBINLINE` 소켓 옵션이 설정되어 있고 `SIOCATMARK`가 참을 반환하면, 소켓에서 다음에 읽을 때 긴급 데이터가 반환됩니다. `SO_OOBINLINE` 소켓 옵션이 설정되어 있지 않고 `SIOCATMARK`가 참을 반환하면, 소켓에서 다음에 읽을 때 긴급 데이터 다음의 바이트가 반환됩니다(긴급 데이터를 실제로 읽으려면 `recv(MSG_OOB)` 플래그가 필요합니다).

    읽기는 긴급 표시 위치를 넘어서 읽지 않는다는 점에 유의하세요. 애플리케이션이 (*exceptfds* 인수를 사용한) [select(2)](select.2.md)나 `SIGURG` 시그널 전달을 통해 긴급 데이터가 있음을 알게 되면, `SIOCATMARK`가 거짓을 반환하는 동안 `SIOCATMARK`를 반복해서 확인하고 (바이트 수에 상관없이 요청하는) 읽기를 수행하는 루프를 사용해 표시 위치까지 나아갈 수 있습니다.

-   `SIOCOUTQ`

    소켓 송신 큐에 있는 보내지 않은 데이터의 양을 반환합니다. 소켓은 LISTEN 상태가 아니어야 하며, 그렇지 않으면 오류(`EINVAL`)가 반환됩니다. `SIOCOUTQ`는 `<linux/sockios.h>`에 정의되어 있습니다. 또는 `<sys/ioctl.h>`에 정의된 동의어 `TIOCOUTQ`를 사용할 수 있습니다.

### 오류 처리

네트워크 오류가 발생하면 TCP는 패킷을 다시 보내려고 합니다. 일정 시간이 지나도 성공하지 못하면 `ETIMEDOUT`이나 이 연결에서 마지막으로 받은 오류를 보고합니다.

일부 애플리케이션에는 더 빠른 오류 알림이 필요합니다. 이는 `IPPROTO_IP` 수준의 `IP_RECVERR` 소켓 옵션으로 활성화할 수 있습니다. 이 옵션을 활성화하면 들어오는 모든 오류가 즉시 사용자 프로그램에 전달됩니다. 이 옵션은 주의해서 사용하세요. TCP가 라우팅 변경과 그 밖의 일반적인 네트워크 상황을 덜 견디게 만들기 때문입니다.

## 오류

-   `EAFNOTSUPPORT`

    `sin_family`에 전달된 소켓 주소 유형이 `AF_INET`이 아닙니다.

-   `EPIPE`

    상대편이 예기치 않게 소켓을 닫았거나, 종료된 소켓에서 읽기를 실행했습니다.

-   `ETIMEDOUT`

    일정 시간이 지나도 상대편이 재전송된 데이터에 확인 응답하지 않았습니다.

TCP에 대해 [ip(7)](ip.7.md)이나 일반 소켓 계층에 정의된 모든 오류도 반환될 수 있습니다.

## 버전

명시적 혼잡 알림, 제로 카피 [sendfile(2)](https://man7.org/linux/man-pages/man2/sendfile.2.html), 순서 변경 지원, 일부 SACK 확장(DSACK)에 대한 지원은 2.4에서 도입되었습니다. 전방 확인 응답(FACK), TIME_WAIT 재활용, 연결별 keepalive 소켓 옵션에 대한 지원은 2.3에서 도입되었습니다.

## 버그

모든 오류가 문서화되어 있지는 않습니다.

IPv6는 설명하지 않습니다.

## 함께 보기

[accept(2)](https://man7.org/linux/man-pages/man2/accept.2.html), [bind(2)](https://man7.org/linux/man-pages/man2/bind.2.html), [connect(2)](https://man7.org/linux/man-pages/man2/connect.2.html), [getsockopt(2)](https://man7.org/linux/man-pages/man2/getsockopt.2.html), [listen(2)](https://man7.org/linux/man-pages/man2/listen.2.html), [recvmsg(2)](https://man7.org/linux/man-pages/man2/recvmsg.2.html), [sendfile(2)](https://man7.org/linux/man-pages/man2/sendfile.2.html), [sendmsg(2)](https://man7.org/linux/man-pages/man2/sendmsg.2.html), [socket(2)](https://man7.org/linux/man-pages/man2/socket.2.html), [ip(7)](ip.7.md), [socket(7)](socket.7.md)

커널 소스 파일 `Documentation/networking/ip-sysctl.txt`.

RFC 793: TCP 명세. <br>RFC 1122: TCP 요구 사항과 Nagle 알고리즘 설명. <br>RFC 1323: TCP 타임스탬프와 윈도 스케일링 옵션. <br>RFC 1337: TIME_WAIT 암살 위험에 대한 설명. <br>RFC 3168: 명시적 혼잡 알림에 대한 설명. <br>RFC 2581: TCP 혼잡 제어 알고리즘. <br>RFC 2018과 RFC 2883: SACK과 SACK 확장.

## 저작권과 라이선스

이 문서는 Linux *man-pages* 프로젝트 릴리스 5.13에 있는 페이지의 한국어 번역입니다. 다음 블록의 처음 두 줄은 페이지 날짜와 원문 주소이며, 나머지는 원문 페이지 머리에 있는 저작권 고지와 라이선스를 적힌 그대로 옮긴 것입니다.

번역본은 같은 조건으로 배포합니다. 2026-12-24에 번역자(Anthropic이 만든 AI 모델 Claude)가 이 페이지를 변경했습니다. troff를 Markdown으로 변환하고 한국어로 번역했습니다.

```text
tcp(7) 2021-03-22
https://man7.org/linux/man-pages/man7/tcp.7.html

This man page is Copyright (C) 1999 Andi Kleen <ak@muc.de>.
and Copyright (C) 2008 Michael Kerrisk <mtk.manpages@gmail.com>
Note also that many pieces are drawn from the kernel source file
Documentation/networking/ip-sysctl.txt.

%%%LICENSE_START(VERBATIM_ONE_PARA)
Permission is granted to distribute possibly modified copies
of this page provided the header is included verbatim,
and in case of nontrivial modification author and date
of the modification is added to the header.
%%%LICENSE_END

2.4 Updates by Nivedita Singhvi 4/20/02 <nivedita@us.ibm.com>.
Modified, 2004-11-11, Michael Kerrisk and Andries Brouwer
Updated details of interaction of TCP_CORK and TCP_NODELAY.

2008-11-21, mtk, many, many updates.
    The descriptions of /proc files and socket options should now
    be more or less up to date and complete as at Linux 2.6.27
    (other than the remaining FIXMEs in the page source below).

FIXME The following need to be documented
TCP_MD5SIG (2.6.20)
    commit cfb6eeb4c860592edd123fdea908d23c6ad1c7dc
    Author was yoshfuji@linux-ipv6.org
    Needs CONFIG_TCP_MD5SIG
From net/inet/Kconfig:
bool "TCP: MD5 Signature Option support (RFC2385) (EXPERIMENTAL)"
RFC2385 specifies a method of giving MD5 protection to TCP sessions.
Its main (only?) use is to protect BGP sessions between core routers
on the Internet.

There is a TCP_MD5SIG option documented in FreeBSD's tcp(4),
but probably many details are different on Linux
    http://thread.gmane.org/gmane.linux.network/47490
    http://www.daemon-systems.org/man/tcp.4.html
    http://article.gmane.org/gmane.os.netbsd.devel.network/3767/match=tcp_md5sig+freebsd

TCP_COOKIE_TRANSACTIONS (2.6.33)
    commit 519855c508b9a17878c0977a3cdefc09b59b30df
    Author: William Allen Simpson <william.allen.simpson@gmail.com>
    commit e56fb50f2b7958b931c8a2fc0966061b3f3c8f3a
    Author: William Allen Simpson <william.allen.simpson@gmail.com>

    REMOVED in Linux 3.10
                commit 1a2c6181c4a1922021b4d7df373bba612c3e5f04
        Author: Christoph Paasch <christoph.paasch@uclouvain.be>

TCP_THIN_LINEAR_TIMEOUTS (2.6.34)
    commit 36e31b0af58728071e8023cf8e20c5166b700717
    Author: Andreas Petlund <apetlund@simula.no>

TCP_THIN_DUPACK (2.6.34)
    commit 7e38017557bc0b87434d184f8804cadb102bb903
    Author: Andreas Petlund <apetlund@simula.no>

TCP_REPAIR (3.5)
    commit ee9952831cfd0bbe834f4a26489d7dce74582e37
    Author: Pavel Emelyanov <xemul@parallels.com>
    See also
        http://criu.org/TCP_connection
        https://lwn.net/Articles/495304/

TCP_REPAIR_QUEUE (3.5)
    commit ee9952831cfd0bbe834f4a26489d7dce74582e37
    Author: Pavel Emelyanov <xemul@parallels.com>

TCP_QUEUE_SEQ (3.5)
    commit ee9952831cfd0bbe834f4a26489d7dce74582e37
    Author: Pavel Emelyanov <xemul@parallels.com>

TCP_REPAIR_OPTIONS (3.5)
    commit b139ba4e90dccbf4cd4efb112af96a5c9e0b098c
    Author: Pavel Emelyanov <xemul@parallels.com>

    TCP_FASTOPEN (3.6)
        (Fast Open server side implementation completed in 3.7)
    http://lwn.net/Articles/508865/

    TCP_TIMESTAMP (3.9)
       commit 93be6ce0e91b6a94783e012b1857a347a5e6e9f2
       Author: Andrey Vagin <avagin@openvz.org>

    TCP_NOTSENT_LOWAT (3.12)
       commit c9bee3b7fdecb0c1d070c7b54113b3bdfb9a3d36
       Author: Eric Dumazet <edumazet@google.com>

TCP_CC_INFO (4.1)
   commit 6e9250f59ef9efb932c84850cd221f22c2a03c4a
   Author: Eric Dumazet <edumazet@google.com>

TCP_SAVE_SYN, TCP_SAVED_SYN (4.2)
    commit cd8ae85299d54155702a56811b2e035e63064d3d
    Author: Eric Dumazet <edumazet@google.com>
```
