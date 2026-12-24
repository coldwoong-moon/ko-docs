<!-- 원문: https://docs.python.org/3.15/library/socket.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `socket` — 저수준 네트워킹 인터페이스

**소스 코드:** [Lib/socket.py](https://github.com/python/cpython/tree/3.15/Lib/socket.py)

---

이 모듈은 BSD *socket* 인터페이스에 대한 액세스를 제공합니다. 모든 현대 유닉스 시스템, 윈도우, MacOS, 그리고 아마 추가 플랫폼에서 사용할 수 있습니다.

참고

호출이 운영 체제 소켓 API로 이루어지기 때문에, 일부 동작은 플랫폼에 따라 다를 수 있습니다.

[가용성](intro.md#availability): not WASI.

이 모듈은 웹어셈블리에서 작동하지 않거나 제공되지 않습니다. 자세한 내용은 [웹어셈블리 플랫폼](intro.md#wasm-availability)을 참조하세요.

파이썬 인터페이스는 소켓을 위한 유닉스 시스템 호출과 라이브러리 인터페이스를 파이썬의 객체 지향 스타일로 그대로 옮긴 것입니다: [`socket()`](#socket.socket "socket.socket") 함수는 다양한 소켓 시스템 호출을 구현하는 메서드가 있는 *소켓 객체(socket object)*를 반환합니다. 매개변수 형은 C 인터페이스보다 다소 고수준입니다: 파이썬 파일에 대한 `read()`와 `write()` 연산에서와 마찬가지로, 수신 연산에서의 버퍼 할당은 자동이며, 송신 연산에서 버퍼 길이는 묵시적입니다.

더 보기

**모듈 [`socketserver`](socketserver.md#module-socketserver "socketserver: A framework for network servers.")**
  네트워크 서버 작성을 단순화하는 클래스.

**모듈 [`ssl`](ssl.md#module-ssl "ssl: TLS/SSL wrapper for socket objects")**
  소켓 객체용 TLS/SSL 래퍼.

## 소켓 패밀리

시스템과 빌드 옵션에 따라, 다양한 소켓 패밀리가 이 모듈에서 지원됩니다.

특정 소켓 객체가 요구하는 주소 형식은 소켓 객체를 만들 때 지정된 주소 패밀리에 따라 자동으로 선택됩니다. 소켓 주소는 다음과 같이 표현됩니다:

- 파일 시스템 노드에 바인드 된 [`AF_UNIX`](#socket.AF_UNIX "socket.AF_UNIX") 소켓의 주소는 파일 시스템 인코딩과 `'surrogateescape'` 에러 처리기([**PEP 383**](https://peps.python.org/pep-0383/)을 참조하세요)를 사용하는 문자열로 표현됩니다. 리눅스의 추상 이름 공간(abstract namespace)에 있는 주소는 처음에 널 바이트가 있는 [바이트열류 객체](../glossary.md#term-bytes-like-object)로 반환됩니다; 이 이름 공간의 소켓은 일반 파일 시스템 소켓과 통신 할 수 있으므로, 리눅스에서 실행하려는 프로그램은 두 가지 유형의 주소를 모두 다뤄야 할 수도 있습니다. 문자열이나 바이트열류 객체는 인자로 전달할 때 두 가지 유형의 주소에 모두 사용할 수 있습니다.

  버전 3.3에서 변경: 이전에는, [`AF_UNIX`](#socket.AF_UNIX "socket.AF_UNIX") 소켓 경로가 UTF-8 인코딩을 사용한다고 가정했습니다.

  버전 3.5에서 변경: 이제 쓰기 가능한 [바이트열류 객체](../glossary.md#term-bytes-like-object)를 받아들입니다.

- [`AF_INET`](#socket.AF_INET "socket.AF_INET") 주소 패밀리에는 쌍 `(host, port)`가 사용됩니다. 여기서 *host*는 `'daring.cwi.nl'`과 같은 인터넷 도메인 표기법의 호스트 이름이나 `'100.50.200.5'`와 같은 IPv4 주소를 나타내는 문자열이고, *port*는 정수입니다.

  - IPv4 주소의 경우, 호스트 주소 대신 두 개의 특수 형식이 허용됩니다: `''`는 모든 인터페이스에 바인딩하는 데 사용되는 `INADDR_ANY`를 나타내며 `'<broadcast>'` 문자열은 `INADDR_BROADCAST`를 나타냅니다. 이 동작은 IPv6와 호환되지 않으므로, 여러분의 파이썬 프로그램에서 IPv6를 지원하려는 경우에는 이것들을 사용하지 않을 수 있습니다.
- [`AF_INET6`](#socket.AF_INET6 "socket.AF_INET6") 주소 패밀리에는 4-튜플 `(host, port, flowinfo, scope_id)`가 사용됩니다. 여기서 *flowinfo*와 *scope_id*는 C의 `struct sockaddr_in6`에 있는 `sin6_flowinfo`와 `sin6_scope_id` 멤버를 나타냅니다. `socket` 모듈 메서드의 경우 *flowinfo*와 *scope_id*는 단지 하위 호환성을 위해 생략할 수 있습니다. 그러나 *scope_id*를 생략하면 스코프가 지정된 IPv6 주소를 조작하는 데 문제가 발생할 수 있음에 유의하세요.

  버전 3.7에서 변경: 멀티캐스트 주소(의미 있는 *scope_id*를 가진)의 경우, *address*에는 `%scope_id` (또는 `zone id`) 부분이 포함될 수 없습니다. 이 정보는 불필요하므로 안전하게 생략할 수 있습니다 (권장 사항).
- `AF_NETLINK` 소켓은 `(pid, groups)` 쌍으로 표현됩니다.
- TIPC에 대한 리눅스 전용 지원은 `AF_TIPC` 주소 패밀리를 사용하여 사용할 수 있습니다. TIPC는 클러스터 된 컴퓨터 환경에서 사용하도록 설계된 개방형 비 IP 기반 네트워크 프로토콜입니다. 주소는 튜플로 표현되며 필드는 주소 유형에 따라 다릅니다. 일반적인 튜플 형식은 `(addr_type, v1, v2, v3 [, scope])`입니다. 이때:

  - *addr_type*은 `TIPC_ADDR_NAMESEQ`, `TIPC_ADDR_NAME` 또는 `TIPC_ADDR_ID` 중 하나입니다.
  - *scope*는 `TIPC_ZONE_SCOPE`, `TIPC_CLUSTER_SCOPE` 또는 `TIPC_NODE_SCOPE` 중 하나입니다.
  - *addr_type*이 `TIPC_ADDR_NAME`이면, *v1*은 서버 유형이고, *v2*는 포트 식별자이며, *v3*은 0이어야 합니다.

    *addr_type*이 `TIPC_ADDR_NAMESEQ`면, *v1*은 서버 유형이고, *v2*는 하위 포트 번호이며, *v3*는 상위 포트 번호입니다.

    *addr_type*이 `TIPC_ADDR_ID`면, *v1*은 노드이고, *v2*는 참조이며, *v3*는 0으로 설정되어야 합니다.
- 튜플 `(interface, )`가 [`AF_CAN`](#socket.AF_CAN "socket.AF_CAN") 주소 패밀리에 사용됩니다. 여기서 *interface*는 `'can0'`과 같은 네트워크 인터페이스 이름을 나타내는 문자열입니다. 네트워크 인터페이스 이름 `''`는 이 패밀리의 모든 네트워크 인터페이스에서 패킷을 수신하는 데 사용할 수 있습니다.

  - [`CAN_ISOTP`](#socket.CAN_ISOTP "socket.CAN_ISOTP") 프로토콜은 튜플 `(interface, rx_addr, tx_addr)`을 요구합니다. 여기서 두 추가 매개변수는 모두 (표준 또는 확장) CAN 식별자를 나타내는 부호 없는 long 정수입니다.
  - [`CAN_J1939`](#socket.CAN_J1939 "socket.CAN_J1939") 프로토콜은 튜플 `(interface, name, pgn, addr)`을 요구합니다. 여기서 추가 매개변수는 ECU 이름을 나타내는 부호 없는 64비트 정수, 매개변수 그룹 번호(PGN, Parameter Group Number)를 나타내는 부호 없는 32비트 정수 및 주소를 나타내는 8비트 정수입니다.
- `PF_SYSTEM` 패밀리의 `SYSPROTO_CONTROL` 프로토콜에는 문자열이나 튜플 `(id, unit)`이 사용됩니다. 문자열은 동적으로 할당된 ID를 사용하는 커널 컨트롤의 이름입니다. 튜플은 커널 컨트롤의 ID와 유닛 번호를 알고 있거나 등록된 ID를 사용하는 경우에 사용할 수 있습니다.

  버전 3.3에 추가.
- [`AF_BLUETOOTH`](#socket.AF_BLUETOOTH "socket.AF_BLUETOOTH")는 다음 프로토콜 및 주소 형식을 지원합니다:

  - [`BTPROTO_L2CAP`](#socket.BTPROTO_L2CAP "socket.BTPROTO_L2CAP")은 튜플 `(bdaddr, psm[, cid[, bdaddr_type]])`을 받아들입니다. 여기서:

    - `bdaddr`은 블루투스 주소를 지정하는 문자열입니다.
    - `psm`은 프로토콜/서비스 다중화기(Protocol/Service Multiplexer)를 지정하는 정수입니다.
    - `cid`는 채널 식별자(Channel Identifier)를 지정하는 선택적 정수입니다. 지정하지 않으면 기본값은 0입니다.
    - `bdaddr_type`은 주소 유형을 지정하는 선택적 정수입니다; [`BDADDR_BREDR`](#socket.BDADDR_BREDR "socket.BDADDR_BREDR")(기본값), [`BDADDR_LE_PUBLIC`](#socket.BDADDR_LE_PUBLIC "socket.BDADDR_LE_PUBLIC"), [`BDADDR_LE_RANDOM`](#socket.BDADDR_LE_RANDOM "socket.BDADDR_LE_RANDOM") 중 하나입니다.

    버전 3.14에서 변경: `cid`와 `bdaddr_type` 필드가 추가되었습니다.
  - [`BTPROTO_RFCOMM`](#socket.BTPROTO_RFCOMM "socket.BTPROTO_RFCOMM")은 `(bdaddr, channel)`를 받아들입니다. 여기서 `bdaddr`은 문자열 블루투스 주소이고 `channel`은 정수입니다.
  - [`BTPROTO_HCI`](#socket.BTPROTO_HCI "socket.BTPROTO_HCI")는 OS에 따라 다른 형식을 받아들입니다.

    - 리눅스에서는 정수 `device_id`나 튜플 `\ (device_id, [channel])`을 받아들입니다. 여기서 `device_id`는 블루투스 장치의 번호를 지정하고, `channel`은 HCI 채널을 지정하는 선택적 정수입니다 (기본값은 [`HCI_CHANNEL_RAW`](#socket.HCI_CHANNEL_RAW "socket.HCI_CHANNEL_RAW")).
    - FreeBSD, NetBSD 및 DragonFly BSD에서는 `bdaddr`을 받아들입니다. 여기서 `bdaddr`은 문자열로 된 블루투스 주소입니다.

    버전 3.2에서 변경: NetBSD 및 DragonFlyBSD 지원이 추가되었습니다.

    버전 3.13.3에서 변경: FreeBSD 지원이 추가되었습니다.

    버전 3.14에서 변경: `channel` 필드가 추가되었습니다. 이제 튜플로 묶이지 않은 `device_id`를 받아들입니다.
  - [`BTPROTO_SCO`](#socket.BTPROTO_SCO "socket.BTPROTO_SCO")는 `bdaddr`을 받아들입니다. 여기서 `bdaddr`은 문자열이나 [`bytes`](../builtins/stdtypes.md#bytes "bytes") 객체로 된 블루투스 주소입니다. (예: `'12:23:34:45:56:67'` 또는 `b'12:23:34:45:56:67'`)

    버전 3.14에서 변경: FreeBSD 지원이 추가되었습니다.
- [`AF_ALG`](#socket.AF_ALG "socket.AF_ALG")는 커널 암호 인터페이스에 기반한 리눅스 전용 소켓입니다. 알고리즘 소켓은 2~4개의 요소를 갖는 `(type, name [, feat [, mask]])` 튜플로 구성됩니다. 여기서:

  - *type*은 문자열의 알고리즘 유형입니다, 예를 들어, `aead`, `hash`, `skcipher` 또는 `rng`.
  - *name*은 알고리즘 이름과 연산 모드 문자열입니다, 예를 들어, `sha256`, `hmac(sha256)`, `cbc(aes)` 또는 `drbg_nopr_ctr_aes256`.
  - *feat* 과 *mask*는 부호 없는 32비트 정수입니다.

  [가용성](intro.md#availability): Linux >= 2.6.38.

  일부 알고리즘 유형에는 더 최신 커널이 필요합니다.

  버전 3.6에 추가.
- [`AF_VSOCK`](#socket.AF_VSOCK "socket.AF_VSOCK")은 가상 기계와 호스트가 통신할 수 있게 합니다. 소켓은 `(CID, port)` 튜플로 표현되는데, 컨텍스트 ID 또는 CID와 port는 정수입니다.

  [가용성](intro.md#availability): Linux >= 3.9

  *[vsock(7)](https://manpages.debian.org/vsock(7))*을 참조하세요

  버전 3.7에 추가.
- [`AF_PACKET`](#socket.AF_PACKET "socket.AF_PACKET")은 네트워크 장치에 직접 연결되는 저수준 인터페이스입니다. 주소는 튜플 `(ifname, proto[, pkttype[, hatype[, addr]]])`로 표현됩니다. 여기서:

  - *ifname* - 장치 이름을 지정하는 문자열
  - *proto* - 이더넷 프로토콜 번호. 모든 프로토콜을 캡처하는 [`ETH_P_ALL`](#socket.ETH_P_ALL "socket.ETH_P_ALL"), [ETHERTYPE_* 상수](#socket-ethernet-types) 중 하나 또는 다른 이더넷 프로토콜 번호일 수 있습니다.
  - *pkttype* - 패킷 유형을 지정하는 선택적 정수.:

    - `PACKET_HOST` (기본값) - 로컬 호스트로 향하는 패킷.
    - `PACKET_BROADCAST` - 물리 계층 브로드캐스트 패킷.
    - `PACKET_MULTICAST` - 물리 계층 멀티캐스트 주소로 전송된 패킷.
    - `PACKET_OTHERHOST` - 무차별 모드의 장치 관리자에 의해 포착된 다른 호스트로 향하는 패킷.
    - `PACKET_OUTGOING` - 패킷 소켓으로 루프 백 된 로컬 호스트에서 시작된 패킷.
  - *hatype* - ARP 하드웨어 주소 유형을 지정하는 선택적 정수.
  - *addr* - 하드웨어 물리 주소를 지정하는 선택적 바이트열류 객체, 해석은 장치에 따라 다릅니다.

  [가용성](intro.md#availability): Linux >= 2.2.
- [`AF_QIPCRTR`](#socket.AF_QIPCRTR "socket.AF_QIPCRTR")는 Qualcomm 플랫폼의 코 프로세서에서 실행되는 서비스와 통신하기 위한 리눅스 전용 소켓 기반 인터페이스입니다. 주소 패밀리는 `(node, port)` 튜플로 표현되는데, *node*와 *port*는 음수가 아닌 정수입니다.

  [가용성](intro.md#availability): Linux >= 4.7.

  버전 3.8에 추가.
- `IPPROTO_UDPLITE`는 UDP의 변형으로, 체크섬으로 커버되는 패킷 부분을 지정할 수 있습니다. 변경할 수 있는 두 개의 소켓 옵션이 추가되었습니다. `self.setsockopt(IPPROTO_UDPLITE, UDPLITE_SEND_CSCOV, length)`는 체크섬으로 커버되는 나가는 패킷 부분을 변경하고 `self.setsockopt(IPPROTO_UDPLITE, UDPLITE_RECV_CSCOV, length)`는 너무 적은 데이터를 커버하는 패킷을 걸러냅니다. 두 경우 모두 `length`는 `range(8, 2**16, 8)`에 있어야합니다.

  이러한 소켓은 IPv4의 경우 `socket(AF_INET, SOCK_DGRAM, IPPROTO_UDPLITE)` 또는 IPv6의 경우 `socket(AF_INET6, SOCK_DGRAM, IPPROTO_UDPLITE)`로 구성되어야 합니다.

  [가용성](intro.md#availability): Linux >= 2.6.20, FreeBSD >= 10.1

  버전 3.9에 추가.
- [`AF_HYPERV`](#socket.AF_HYPERV "socket.AF_HYPERV")는 Hyper-V 호스트 및 게스트와 통신하기 위한 윈도우 전용 소켓 기반 인터페이스입니다. 주소 패밀리는 `(vm_id, service_id)` 튜플로 표현되며, `vm_id`와 `service_id`는 UUID 문자열입니다.

  `vm_id`는 가상 기계 식별자이거나, 대상이 특정 가상 기계가 아니면 알려진 VMID 값 집합입니다. `socket`에 정의된 알려진 VMID 상수는 다음과 같습니다:

  - `HV_GUID_ZERO`
  - `HV_GUID_BROADCAST`
  - `HV_GUID_WILDCARD` - 자신에 바인드하고 모든 파티션으로부터의 연결을 수락하는 데 사용됩니다.
  - `HV_GUID_CHILDREN` - 자신에 바인드하고 자식 파티션으로부터의 연결을 수락하는 데 사용됩니다.
  - `HV_GUID_LOOPBACK` - 자신을 대상으로 사용됩니다.
  - `HV_GUID_PARENT` - 바인드로 사용되면 부모 파티션으로부터의 연결을 수락합니다. 주소 대상으로 사용되면 부모 파티션에 연결합니다.

  `service_id`는 등록된 서비스의 서비스 식별자입니다.

  버전 3.12에 추가.

IPv4/v6 소켓 주소의 *host* 부분에 호스트 명을 사용하면, 파이썬이 DNS 결정에서 반환된 첫 번째 주소를 사용하기 때문에, 프로그램은 비결정적인 동작을 보일 수 있습니다. 소켓 주소는 DNS 결정 결과 및/또는 호스트 구성에 따라 실제 IPv4/v6 주소로 다르게 결정됩니다. 결정론적 동작을 위해서는 *host* 부분에 숫자 주소를 사용하십시오.

모든 에러는 예외를 발생시킵니다. 유효하지 않은 인자 형과 메모리 부족 조건에 대한 일반적인 예외가 발생할 수 있습니다. 소켓이나 주소 의미와 관련된 에러는 [`OSError`](../builtins/exceptions.md#OSError "OSError")나 그 서브 클래스 중 하나를 발생시킵니다.

비 블로킹 모드는 [`setblocking()`](#socket.socket.setblocking "socket.socket.setblocking")을 통해 지원됩니다. 시간제한을 기반으로 하는 일반화는 [`settimeout()`](#socket.socket.settimeout "socket.socket.settimeout")을 통해 지원됩니다.

## 모듈 내용

`socket` 모듈은 다음 요소를 내보냅니다.

### 예외

**exception socket.error**
  [`OSError`](../builtins/exceptions.md#OSError "OSError")의 폐지된 별칭.

  버전 3.3에서 변경: [**PEP 3151**](https://peps.python.org/pep-3151/)을 따라, 이 클래스는 [`OSError`](../builtins/exceptions.md#OSError "OSError")의 별칭이 되었습니다.

**exception socket.herror**
  [`OSError`](../builtins/exceptions.md#OSError "OSError")의 서브 클래스, 이 예외는 주소 관련 에러에서 발생합니다. 즉 [`gethostbyname_ex()`](#socket.gethostbyname_ex "socket.gethostbyname_ex")와 [`gethostbyaddr()`](#socket.gethostbyaddr "socket.gethostbyaddr")를 포함하는 POSIX C API의 *h_errno*를 사용하는 함수들. 수반되는 값은 라이브러리 호출이 반환한 에러를 나타내는 `(h_errno, string)` 쌍입니다. *h_errno*는 숫자 값이고, *string*은 `hstrerror()` C 함수에 의해 반환된 *h_errno*의 설명을 나타냅니다.

  버전 3.3에서 변경: 이 클래스는 [`OSError`](../builtins/exceptions.md#OSError "OSError")의 서브 클래스가 되었습니다.

**exception socket.gaierror**
  [`OSError`](../builtins/exceptions.md#OSError "OSError")의 서브 클래스로, 이 예외는 주소 관련 에러에 대해 [`getaddrinfo()`](#socket.getaddrinfo "socket.getaddrinfo")와 [`getnameinfo()`](#socket.getnameinfo "socket.getnameinfo")가 발생시킵니다. 동반되는 값은 라이브러리 호출이 반환한 에러를 나타내는 쌍 `(error, string)`입니다. *string*은 C 함수 `gai_strerror()`가 반환하는 *error*의 설명을 나타냅니다. 숫자 *error* 값은 이 모듈에 정의된 `EAI_*` 상수 중 하나와 일치합니다.

  버전 3.3에서 변경: 이 클래스는 [`OSError`](../builtins/exceptions.md#OSError "OSError")의 서브 클래스가 되었습니다.

**exception socket.timeout**
  [`TimeoutError`](../builtins/exceptions.md#TimeoutError "TimeoutError")의 폐지된 별칭.

  [`OSError`](../builtins/exceptions.md#OSError "OSError")의 서브 클래스, 이 예외는 앞서 [`settimeout()`](#socket.socket.settimeout "socket.socket.settimeout") 호출을 통해 (또는 묵시적으로 [`setdefaulttimeout()`](#socket.setdefaulttimeout "socket.setdefaulttimeout")를 통해) 시간제한이 활성화된 소켓에서 시간 초과가 일어날 때 발생합니다. 수반되는 값은 현재는 항상 “timed out” 값을 갖는 문자열입니다.

  버전 3.3에서 변경: 이 클래스는 [`OSError`](../builtins/exceptions.md#OSError "OSError")의 서브 클래스가 되었습니다.

  버전 3.10에서 변경: 이 클래스를 [`TimeoutError`](../builtins/exceptions.md#TimeoutError "TimeoutError")의 별칭으로 만들었습니다.

### 상수

AF_* 와 SOCK_* 상수는 이제 `AddressFamily` 와 `SocketKind` [`IntEnum`](enum.md#enum.IntEnum "enum.IntEnum") 컬렉션입니다.

버전 3.4에 추가.

**socket.AF_UNIX**

**socket.AF_INET**

**socket.AF_INET6**
  이 상수들은 [`socket()`](#socket.socket "socket.socket")의 첫 번째 인자로 사용되는 주소 (및 프로토콜) 패밀리를 나타냅니다. [`AF_UNIX`](#socket.AF_UNIX "socket.AF_UNIX") 상수가 정의되지 않으면 이 프로토콜은 지원되지 않습니다. 시스템에 따라 더 많은 상수를 사용할 수 있습니다.

**socket.AF_UNSPEC**
  [`AF_UNSPEC`](#socket.AF_UNSPEC "socket.AF_UNSPEC")은 [`getaddrinfo()`](#socket.getaddrinfo "socket.getaddrinfo")가 사용할 수 있는 모든 주소 패밀리(IPv4, IPv6 또는 다른 어떤 것이든)의 소켓 주소를 반환해야 함을 의미합니다.

**socket.SOCK_STREAM**

**socket.SOCK_DGRAM**

**socket.SOCK_RAW**

**socket.SOCK_RDM**

**socket.SOCK_SEQPACKET**
  이 상수들은 [`socket()`](#socket.socket "socket.socket")의 두 번째 인자로 사용되는 소켓 유형을 나타냅니다. 시스템에 따라 더 많은 상수를 사용할 수 있습니다. ([`SOCK_STREAM`](#socket.SOCK_STREAM "socket.SOCK_STREAM")과 [`SOCK_DGRAM`](#socket.SOCK_DGRAM "socket.SOCK_DGRAM")만 일반적으로 유용한 것 같습니다.)

**socket.SOCK_CLOEXEC**

**socket.SOCK_NONBLOCK**
  이 두 상수는, 정의되었다면, 소켓 유형과 결합하여 일부 플래그를 원자 적으로 설정할 수 있도록 합니다 (따라서 경쟁 조건의 가능성과 별도 호출의 필요성을 피할 수 있습니다).

  더 보기

  더 자세한 설명은 [안전한 파일 기술자 처리](https://udrepper.livejournal.com/20407.html)를 참조하세요.

  [가용성](intro.md#availability): Linux >= 2.6.27.

  버전 3.2에 추가.

**SO_***

**socket.SOMAXCONN**

**MSG_***

**SOL_***

**SCM_***

**IPPROTO_***

**IPPORT_***

**INADDR_***

**IP_***

**IPV6_***

**EAI_***

**AI_***

**NI_***

**TCP_***
  유닉스의 소켓 및/또는 IP 프로토콜 설명서에 설명된 이러한 형식의 많은 상수도 socket 모듈에 정의되어 있습니다. 이들은 일반적으로 소켓 객체의 [`setsockopt()`](#socket.socket.setsockopt "socket.socket.setsockopt")와 [`getsockopt()`](#socket.socket.getsockopt "socket.socket.getsockopt") 메서드에 대한 인자에 사용됩니다. 대부분의 경우 유닉스 헤더 파일에 정의된 기호만 정의됩니다; 몇 가지 기호에는 기본값이 제공됩니다.

  버전 3.6에서 변경: `SO_DOMAIN`, `SO_PROTOCOL`, `SO_PEERSEC`, `SO_PASSSEC`, `TCP_USER_TIMEOUT`, `TCP_CONGESTION`가 추가되었습니다.

  버전 3.6.5에서 변경: 사용할 수 있는 경우 윈도우 플랫폼에서 `TCP_FASTOPEN`, `TCP_KEEPCNT`에 대한 지원이 추가되었습니다.

  버전 3.7에서 변경: `TCP_NOTSENT_LOWAT`가 추가되었습니다.

  사용할 수 있는 경우 윈도우 플랫폼에서 `TCP_KEEPIDLE`, `TCP_KEEPINTVL`에 대한 지원이 추가되었습니다.

  버전 3.10에서 변경: `IP_RECVTOS`가 추가되었습니다. `TCP_KEEPALIVE`가 추가되었습니다. MacOS에서 이 상수는 리눅스에서 `TCP_KEEPIDLE`이 사용되는 것과 같은 방식으로 사용할 수 있습니다.

  버전 3.11에서 변경: `TCP_CONNECTION_INFO`가 추가되었습니다. MacOS에서 이 상수는 리눅스와 BSD에서 `TCP_INFO`가 사용되는 것과 같은 방식으로 사용할 수 있습니다.

  버전 3.12에서 변경: `SO_RTABLE`과 `SO_USER_COOKIE`가 추가되었습니다. 이 상수들은 각각 OpenBSD와 FreeBSD에서, 리눅스에서 `SO_MARK`가 사용되는 것과 같은 방식으로 사용할 수 있습니다. 또한 리눅스에서 누락된 TCP 소켓 옵션이 추가되었습니다: `TCP_MD5SIG`, `TCP_THIN_LINEAR_TIMEOUTS`, `TCP_THIN_DUPACK`, `TCP_REPAIR`, `TCP_REPAIR_QUEUE`, `TCP_QUEUE_SEQ`, `TCP_REPAIR_OPTIONS`, `TCP_TIMESTAMP`, `TCP_CC_INFO`, `TCP_SAVE_SYN`, `TCP_SAVED_SYN`, `TCP_REPAIR_WINDOW`, `TCP_FASTOPEN_CONNECT`, `TCP_ULP`, `TCP_MD5SIG_EXT`, `TCP_FASTOPEN_KEY`, `TCP_FASTOPEN_NO_COOKIE`, `TCP_ZEROCOPY_RECEIVE`, `TCP_INQ`, `TCP_TX_DELAY`. `IP_PKTINFO`, `IP_UNBLOCK_SOURCE`, `IP_BLOCK_SOURCE`, `IP_ADD_SOURCE_MEMBERSHIP`, `IP_DROP_SOURCE_MEMBERSHIP`이 추가되었습니다.

  버전 3.13에서 변경: `SO_BINDTOIFINDEX`가 추가되었습니다. 리눅스에서 이 상수는 `SO_BINDTODEVICE`가 사용되는 것과 같은 방식으로 사용할 수 있지만, 네트워크 인터페이스의 이름 대신 인덱스를 사용합니다.

  버전 3.14에서 변경: 리눅스에서 누락된 `IP_FREEBIND`, `IP_RECVERR`, `IPV6_RECVERR`, `IP_RECVTTL` 및 `IP_RECVORIGDSTADDR`이 추가되었습니다.

  버전 3.14에서 변경: 사용할 수 있는 경우 윈도우 플랫폼에서 `TCP_QUICKACK`에 대한 지원이 추가되었습니다.

  버전 3.15에서 변경: `IPV6_HDRINCL`이 추가되었습니다. 사용할 수 있는 경우 리눅스 플랫폼에서 `SO_PASSRIGHTS`에 대한 지원이 추가되었습니다.

**socket.AF_CAN**

**socket.PF_CAN**

**SOL_CAN_***

**CAN_***
  리눅스 설명서에 설명되어있는 이 형식의 많은 상수는 소켓 모듈에도 정의되어 있습니다.

  [가용성](intro.md#availability): Linux >= 2.6.25, NetBSD >= 8.

  버전 3.3에 추가.

  버전 3.11에서 변경: NetBSD 지원이 추가되었습니다.

  버전 3.14에서 변경: 리눅스에서 누락된 `CAN_RAW_ERR_FILTER`가 복원되었습니다.

**socket.CAN_BCM**

**CAN_BCM_***
  CAN 프로토콜 패밀리에서 CAN_BCM은 브로드캐스트 관리자 (Broadcast Manager, BCM) 프로토콜입니다. 리눅스 설명서에서 설명된 브로드캐스트 관리자 상수도 소켓 모듈에 정의되어 있습니다.

  [가용성](intro.md#availability): Linux >= 2.6.25.

  참고

  `CAN_BCM_CAN_FD_FRAME` 플래그는 리눅스 >= 4.8 에서만 사용 가능합니다.

  버전 3.4에 추가.

**socket.CAN_RAW_FD_FRAMES**
  CAN_RAW 소켓에서 CAN FD 지원을 활성화합니다. 기본적으로 비활성화되어 있습니다. 여러분의 응용 프로그램이 CAN과 CAN FD 프레임을 모두 보낼 수 있도록 합니다; 그러나 소켓에서 읽을 때 CAN과 CAN FD 프레임을 모두 받아들여야 합니다.

  이 상수는 리눅스 설명서에 설명되어 있습니다.

  [가용성](intro.md#availability): Linux >= 3.6.

  버전 3.5에 추가.

**socket.CAN_RAW_JOIN_FILTERS**
  주어진 모든 CAN 필터와 일치하는 CAN 프레임 만 사용자 공간으로 전달되도록 적용된 CAN 필터를 결합합니다.

  이 상수는 리눅스 설명서에 설명되어 있습니다.

  [가용성](intro.md#availability): Linux >= 4.1.

  버전 3.9에 추가.

**socket.CAN_ISOTP**
  CAN 프로토콜 패밀리의 CAN_ISOTP는 ISO-TP (ISO 15765-2) 프로토콜입니다. ISO-TP 상수는 리눅스 설명서에 설명되어 있습니다.

  [가용성](intro.md#availability): Linux >= 2.6.25.

  버전 3.7에 추가.

**socket.CAN_J1939**
  CAN 프로토콜 패밀리의 CAN_J1939는 SAE J1939 프로토콜입니다. J1939 상수는 리눅스 설명서에 설명되어 있습니다.

  [가용성](intro.md#availability): Linux >= 5.4.

  버전 3.9에 추가.

**socket.AF_DIVERT**

**socket.PF_DIVERT**
  FreeBSD divert(4) 매뉴얼 페이지에 설명된 이 두 상수도 socket 모듈에 정의되어 있습니다.

  [가용성](intro.md#availability): FreeBSD >= 14.0.

  버전 3.12에 추가.

**socket.AF_PACKET**

**socket.PF_PACKET**

**PACKET_***
  리눅스 설명서에 설명되어있는 이 형식의 많은 상수는 소켓 모듈에도 정의되어 있습니다.

  [가용성](intro.md#availability): Linux >= 2.2.

**socket.ETH_P_ALL**
  `ETH_P_ALL`은 프로토콜과 관계없이 모든 패킷을 캡처하기 위해, [`socket`](#socket.socket "socket.socket") 생성자에서 [`AF_PACKET`](#socket.AF_PACKET "socket.AF_PACKET") 패밀리의 *proto*로 사용할 수 있습니다.

  자세한 정보는 *[packet(7)](https://manpages.debian.org/packet(7))* 매뉴얼 페이지를 참조하세요.

  [가용성](intro.md#availability): Linux.

  버전 3.12에 추가.

**socket.AF_RDS**

**socket.PF_RDS**

**socket.SOL_RDS**

**RDS_***
  리눅스 설명서에 설명되어있는 이 형식의 많은 상수는 소켓 모듈에도 정의되어 있습니다.

  [가용성](intro.md#availability): Linux >= 2.6.30.

  버전 3.3에 추가.

**socket.SIO_RCVALL**

**socket.SIO_KEEPALIVE_VALS**

**socket.SIO_LOOPBACK_FAST_PATH**

**RCVALL_***
  윈도우 WSAIoctl()용 상수. 이 상수는 소켓 객체의 [`ioctl()`](#socket.socket.ioctl "socket.socket.ioctl") 메서드에 대한 인자로 사용됩니다.

  버전 3.6에서 변경: `SIO_LOOPBACK_FAST_PATH`가 추가되었습니다.

**TIPC_***
  TIPC 관련 상수. C 소켓 API에서 내보낸 것과 일치합니다. 자세한 정보는 TIPC 설명서를 참조하십시오.

**socket.AF_ALG**

**socket.SOL_ALG**

**ALG_***
  리눅스 커널 암호화용 상수.

  [가용성](intro.md#availability): Linux >= 2.6.38.

  버전 3.6에 추가.

**socket.AF_VSOCK**

**socket.IOCTL_VM_SOCKETS_GET_LOCAL_CID**

**VMADDR***

**SO_VM***
  리눅스 호스트/게스트 통신용 상수.

  [가용성](intro.md#availability): Linux >= 4.8.

  버전 3.7에 추가.

**socket.AF_LINK**
  [가용성](intro.md#availability): BSD, macOS.

  버전 3.4에 추가.

**socket.has_ipv6**
  이 상수는 이 플랫폼에서 IPv6가 지원되는지를 나타내는 논릿값을 포함합니다.

**socket.AF_BLUETOOTH**

**socket.BTPROTO_L2CAP**

**socket.BTPROTO_RFCOMM**

**socket.BTPROTO_HCI**

**socket.BTPROTO_SCO**
  블루투스 주소에 사용하는 정수 상수.

**socket.BDADDR_ANY**

**socket.BDADDR_LOCAL**
  이들은 특수한 의미를 지닌 블루투스 주소를 포함하는 문자열 상수입니다. 예를 들어, [`BDADDR_ANY`](#socket.BDADDR_ANY "socket.BDADDR_ANY")는 바인딩 소켓을 [`BTPROTO_RFCOMM`](#socket.BTPROTO_RFCOMM "socket.BTPROTO_RFCOMM")로 지정할 때 임의의(any) 주소를 나타내는 데 사용할 수 있습니다.

**socket.BDADDR_BREDR**

**socket.BDADDR_LE_PUBLIC**

**socket.BDADDR_LE_RANDOM**
  이 상수들은 [`BTPROTO_L2CAP`](#socket.BTPROTO_L2CAP "socket.BTPROTO_L2CAP") 소켓을 바인드하거나 연결할 때의 블루투스 주소 유형을 설명합니다.

  [가용성](intro.md#availability): Linux, FreeBSD

  버전 3.14에 추가.

**socket.SOL_RFCOMM**

**socket.SOL_L2CAP**

**socket.SOL_HCI**

**socket.SOL_SCO**

**socket.SOL_BLUETOOTH**
  블루투스 소켓 객체의 [`setsockopt()`](#socket.socket.setsockopt "socket.socket.setsockopt")와 [`getsockopt()`](#socket.socket.getsockopt "socket.socket.getsockopt") 메서드에 대한 level 인자에 사용됩니다.

  [`SOL_BLUETOOTH`](#socket.SOL_BLUETOOTH "socket.SOL_BLUETOOTH")는 리눅스에서만 사용할 수 있습니다. 다른 상수는 해당 프로토콜이 지원되는 경우 사용할 수 있습니다.

**SO_L2CAP_***

**socket.L2CAP_LM**

**L2CAP_LM_***

**SO_RFCOMM_***

**RFCOMM_LM_***

**SO_SCO_***

**SO_BTH_***

**BT_***
  블루투스 소켓 객체의 [`setsockopt()`](#socket.socket.setsockopt "socket.socket.setsockopt")와 [`getsockopt()`](#socket.socket.getsockopt "socket.socket.getsockopt") 메서드에 대한 옵션 이름과 값 인자에 사용됩니다.

  `BT_*`와 [`L2CAP_LM`](#socket.L2CAP_LM "socket.L2CAP_LM")은 리눅스에서만 사용할 수 있습니다. `SO_BTH_*`는 윈도우에서만 사용할 수 있습니다. 다른 상수는 리눅스와 다양한 BSD 플랫폼에서 사용할 수 있습니다.

  버전 3.14에 추가.

**socket.HCI_FILTER**

**socket.HCI_TIME_STAMP**

**socket.HCI_DATA_DIR**

**socket.SO_HCI_EVT_FILTER**

**socket.SO_HCI_PKT_FILTER**
  [`BTPROTO_HCI`](#socket.BTPROTO_HCI "socket.BTPROTO_HCI")에 사용하는 옵션 이름. 옵션값의 가용성과 형식은 플랫폼에 따라 다릅니다.

  버전 3.14에서 변경: NetBSD와 DragonFly BSD에서 `SO_HCI_EVT_FILTER`와 `SO_HCI_PKT_FILTER`가 추가되었습니다. FreeBSD, NetBSD 및 DragonFly BSD에서 `HCI_DATA_DIR`이 추가되었습니다.

**socket.HCI_DEV_NONE**
  단일 블루투스 어댑터에 국한되지 않은 HCI 소켓을 만드는 데 사용되는 `device_id` 값.

  [가용성](intro.md#availability): Linux

  버전 3.14에 추가.

**socket.HCI_CHANNEL_RAW**

**socket.HCI_CHANNEL_USER**

**socket.HCI_CHANNEL_MONITOR**

**socket.HCI_CHANNEL_CONTROL**

**socket.HCI_CHANNEL_LOGGING**
  [`BTPROTO_HCI`](#socket.BTPROTO_HCI "socket.BTPROTO_HCI") 주소의 `channel` 필드에 가능한 값.

  [가용성](intro.md#availability): Linux

  버전 3.14에 추가.

**socket.AF_QIPCRTR**
  원격 프로세서를 제공하는 서비스와 통신하는 데 사용되는 Qualcomm의 IPC 라우터 프로토콜용 상수.

  [가용성](intro.md#availability): Linux >= 4.7.

**socket.SCM_CREDS2**

**socket.LOCAL_CREDS**

**socket.LOCAL_CREDS_PERSISTENT**
  LOCAL_CREDS와 LOCAL_CREDS_PERSISTENT는 SOCK_DGRAM, SOCK_STREAM 소켓과 함께 사용할 수 있으며, 리눅스/DragonFlyBSD의 SO_PASSCRED와 동등합니다. LOCAL_CREDS는 첫 번째 읽기에서 자격 증명을 보내고 LOCAL_CREDS_PERSISTENT는 읽을 때마다 보냅니다. 후자의 경우 메시지 유형으로 SCM_CREDS2를 사용해야 합니다.

  버전 3.11에 추가.

  [가용성](intro.md#availability): FreeBSD.

**socket.SO_INCOMING_CPU**
  CPU 지역성을 최적화하기 위한 상수로, `SO_REUSEPORT`와 함께 사용합니다.

  버전 3.11에 추가.

  [가용성](intro.md#availability): Linux >= 3.9

**socket.SO_REUSEPORT_LB**
  > 부하 분산과 함께 중복된 주소 및 포트 바인딩을 활성화하는 상수.

  버전 3.14에 추가.

  [가용성](intro.md#availability): FreeBSD >= 12.0

**socket.AF_HYPERV**

**socket.HV_PROTOCOL_RAW**

**socket.HVSOCKET_CONNECT_TIMEOUT**

**socket.HVSOCKET_CONNECT_TIMEOUT_MAX**

**socket.HVSOCKET_CONNECTED_SUSPEND**

**socket.HVSOCKET_ADDRESS_FLAG_PASSTHRU**

**socket.HV_GUID_ZERO**

**socket.HV_GUID_WILDCARD**

**socket.HV_GUID_BROADCAST**

**socket.HV_GUID_CHILDREN**

**socket.HV_GUID_LOOPBACK**

**socket.HV_GUID_PARENT**
  호스트/게스트 통신을 위한 윈도우 Hyper-V 소켓용 상수.

  [가용성](intro.md#availability): Windows.

  버전 3.12에 추가.

**socket.ETHERTYPE_ARP**

**socket.ETHERTYPE_IP**

**socket.ETHERTYPE_IPV6**

**socket.ETHERTYPE_VLAN**
  [IEEE 802.3 프로토콜 번호](https://www.iana.org/assignments/ieee-802-numbers/ieee-802-numbers.txt) 상수.

  [가용성](intro.md#availability): Linux, FreeBSD, macOS.

  버전 3.12에 추가.

**socket.SHUT_RD**

**socket.SHUT_WR**

**socket.SHUT_RDWR**
  이 상수들은 소켓 객체의 [`shutdown()`](#socket.socket.shutdown "socket.socket.shutdown") 메서드에서 사용됩니다.

  [가용성](intro.md#availability): not WASI.

### 함수

#### 소켓 만들기

다음 함수는 모두 [소켓 객체](#socket-objects)를 만듭니다.

[`socket`](#socket.socket "socket.socket") 클래스 생성자는 새 소켓을 직접 만듭니다; 매개변수와 전체 설명은 [소켓 객체](#socket-objects)를 참조하세요.

**socket.socketpair([*family*[, *type*[, *proto*]]])**
  주어진 주소 패밀리, 소켓 유형 및 프로토콜 번호를 사용하여 연결된 소켓 객체 쌍을 만듭니다. 주소 패밀리, 소켓 유형 및 프로토콜 번호는 [`socket()`](#socket.socket "socket.socket") 함수와 같습니다. 기본 패밀리는 플랫폼에 정의되어 있으면 [`AF_UNIX`](#socket.AF_UNIX "socket.AF_UNIX")입니다; 그렇지 않으면 기본값은 [`AF_INET`](#socket.AF_INET "socket.AF_INET")입니다.

  새로 만들어진 소켓은 [상속 불가능](os.md#fd-inheritance)합니다.

  버전 3.2에서 변경: 반환된 소켓 객체는 이제 부분 집합이 아닌 전체 소켓 API를 지원합니다.

  버전 3.4에서 변경: 반환된 소켓은 이제 상속 불가능합니다.

  버전 3.5에서 변경: 윈도우 지원이 추가되었습니다.

**socket.create_connection(*address*, *timeout=GLOBAL_DEFAULT*, *source_address=None*, *, *all_errors=False*)**
  인터넷 *address*(2-튜플 `(host, port)`)에서 리스닝하는 TCP 서비스에 연결하고 소켓 객체를 반환합니다. 이것은 [`socket.connect()`](#socket.socket.connect "socket.socket.connect")보다 고수준 함수입니다: *host*가 숫자가 아닌 호스트 이름이면, [`AF_INET`](#socket.AF_INET "socket.AF_INET")과 [`AF_INET6`](#socket.AF_INET6 "socket.AF_INET6") 모두에 대해 결정(resolve)하려고 시도한 다음, 연결이 성공할 때까지 가능한 모든 주소에 차례로 연결을 시도합니다. 이를 통해 IPv4와 IPv6 모두와 호환되는 클라이언트를 쉽게 작성할 수 있습니다.

  선택적 *timeout* 매개 변수를 전달하면 연결을 시도하기 전에 소켓 인스턴스의 시간제한을 설정합니다. *timeout*이 제공되지 않으면, [`getdefaulttimeout()`](#socket.getdefaulttimeout "socket.getdefaulttimeout")에 의해 반환된 전역 기본 시간제한 설정이 사용됩니다.

  제공되면, *source_address*는 연결하기 전에 소켓이 소스 주소로 바인드 할 2-튜플 `(host, port)` 여야 합니다. 호스트나 포트가 각각 ‘’ 나 0이면 OS 기본 동작이 사용됩니다.

  연결을 만들 수 없으면 예외가 발생합니다. 기본적으로 리스트에 있는 마지막 주소의 예외입니다. *all_errors*가 `True`이면, 모든 시도의 에러를 포함하는 [`ExceptionGroup`](../builtins/exceptions.md#ExceptionGroup "ExceptionGroup")입니다.

  버전 3.2에서 변경: *source_address*가 추가되었습니다.

  버전 3.11에서 변경: *all_errors*가 추가되었습니다.

**socket.create_server(*address*, *, *family=AF_INET*, *backlog=None*, *reuse_port=False*, *dualstack_ipv6=False*)**
  *address*(2-튜플 `(host, port)`)에 바인드된 TCP 소켓을 만들고 소켓 객체를 반환하는 편의 함수.

  *family*는 [`AF_INET`](#socket.AF_INET "socket.AF_INET")이거나 [`AF_INET6`](#socket.AF_INET6 "socket.AF_INET6")여야 합니다. *backlog*는 [`socket.listen()`](#socket.socket.listen "socket.socket.listen")에 전달되는 큐 크기입니다; 지정하지 않으면 합리적인 기본값이 선택됩니다. *reuse_port*는 `SO_REUSEPORT` 소켓 옵션을 설정할지를 지정합니다.

  *dualstack_ipv6*가 참이고 *family*가 [`AF_INET6`](#socket.AF_INET6 "socket.AF_INET6")이며 플랫폼이 이를 지원하면 소켓은 IPv4와 IPv6 연결을 모두 수락할 수 있고, 그렇지 않으면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")를 발생시킵니다. 대부분의 POSIX 플랫폼과 윈도우는 이 기능을 지원하는 것으로 여겨집니다. 이 기능이 활성화되면, IPv4 연결이 발생할 때 [`socket.getpeername()`](#socket.socket.getpeername "socket.socket.getpeername")이 반환하는 주소는 IPv4 매핑된 IPv6 주소로 표현된 IPv6 주소가 됩니다. *dualstack_ipv6*가 거짓이면 이 기능을 기본적으로 활성화하는 플랫폼(예를 들어 리눅스)에서 명시적으로 비활성화합니다. 이 매개변수는 [`has_dualstack_ipv6()`](#socket.has_dualstack_ipv6 "socket.has_dualstack_ipv6")와 함께 사용할 수 있습니다:

  ```python
  import socket

  addr = ("", 8080)  # all interfaces, port 8080
  if socket.has_dualstack_ipv6():
      s = socket.create_server(addr, family=socket.AF_INET6, dualstack_ipv6=True)
  else:
      s = socket.create_server(addr)
  ```

  참고

  POSIX 플랫폼에서 `SO_REUSEADDR` 소켓 옵션은 같은 *address*에 바인드 되었고 TIME_WAIT 상태로 남아 있던 이전 소켓을 즉시 재사용하기 위해 설정됩니다.

  버전 3.8에 추가.

**socket.has_dualstack_ipv6()**
  플랫폼이 IPv4와 IPv6 연결을 모두 처리할 수 있는 TCP 소켓을 만드는 것을 지원하면 `True`를 반환합니다.

  버전 3.8에 추가.

**socket.fromfd(*fd*, *family*, *type*, *proto=0*)**
  파일 기술자 *fd*(파일 객체의 [`fileno()`](io.md#io.IOBase.fileno "io.IOBase.fileno") 메서드가 반환하는 정수)를 복제하고 그 결과로 소켓 객체를 만듭니다. 주소 패밀리, 소켓 유형 및 프로토콜 번호는 [`socket()`](#socket.socket "socket.socket") 함수와 같습니다. 파일 기술자는 소켓을 가리켜야 하지만 이는 확인되지 않습니다. 파일 기술자가 유효하지 않으면 객체에 대한 후속 연산이 실패할 수 있습니다. 이 함수는 거의 필요하지 않지만, 표준 입력이나 출력으로 프로그램에 전달된 소켓(예를 들어 유닉스 inet 데몬이 시작한 서버)의 소켓 옵션을 가져오거나 설정하는 데 사용할 수 있습니다. 소켓은 블로킹 모드에 있는 것으로 가정됩니다.

  새로 만들어진 소켓은 [상속 불가능](os.md#fd-inheritance)합니다.

  버전 3.4에서 변경: 반환된 소켓은 이제 상속 불가능합니다.

**socket.fromshare(*data*)**
  [`socket.share()`](#socket.socket.share "socket.socket.share") 메서드에서 얻은 데이터로 소켓의 인스턴스를 만듭니다. 소켓은 블로킹 모드로 간주합니다.

  [가용성](intro.md#availability): Windows.

  버전 3.3에 추가.

#### 기타 함수

`socket` 모듈은 다양한 네트워크 관련 서비스도 제공합니다:

**socket.close(*fd*)**
  소켓 파일 기술자를 닫습니다. 이것은 [`os.close()`](os.md#os.close "os.close")와 비슷하지만 소켓용입니다. 일부 플랫폼(특히 윈도우)에서 `os.close()`는 소켓 파일 기술자에 대해 작동하지 않습니다.

  버전 3.7에 추가.

**socket.getaddrinfo(*host*, *port*, *family=AF_UNSPEC*, *type=0*, *proto=0*, *flags=0*)**
  이 함수는 하부 시스템의 C 함수 `getaddrinfo`를 감쌉니다.

  *host*/*port* 인자를 해당 서비스에 연결된 소켓을 만드는 데 필요한 모든 인자가 들어있는 5-튜플의 시퀀스로 변환합니다. *host*는 도메인 이름, IPv4/v6 주소의 문자열 표현 또는 `None`입니다. *port*는 `'http'`와 같은 문자열 서비스 이름, 숫자 포트 번호 또는 `None`입니다. `None`을 *host* 와 *port*의 값으로 전달해서, `NULL`을 하부 C API에 전달할 수 있습니다.

  옵션을 제공하고 반환되는 주소 리스트를 제한하기 위해 *family*, *type* 및 *proto* 인자를 선택적으로 지정할 수 있습니다. 결과를 제한하지 않으려면 기본값(각각 [`AF_UNSPEC`](#socket.AF_UNSPEC "socket.AF_UNSPEC"), 0 및 0)을 전달하세요. 자세한 내용은 아래 참고를 보세요.

  *flags* 인자는 하나 또는 여러 개의 `AI_*` 상수일 수 있으며, 결과를 계산하고 반환하는 방식에 영향을 줍니다. 예를 들어 `AI_NUMERICHOST`는 도메인 이름 결정을 비활성화하고 *host*가 도메인 이름이면 에러를 발생시킵니다.

  이 함수는 다음과 같은 구조의 5-튜플의 리스트를 반환합니다:

  `(family, type, proto, canonname, sockaddr)`

  이 튜플들에서 *family*, *type*, *proto*는 모두 정수이며 [`socket()`](#socket.socket "socket.socket") 함수에 전달하기 위한 것입니다. `AI_CANONNAME`이 *flags* 인자의 일부이면 *canonname*은 *host*의 규범적 이름을 나타내는 문자열입니다; 그렇지 않으면 *canonname*은 비어 있습니다. *sockaddr*은 소켓 주소를 설명하는 튜플로, 그 형식은 반환된 *family*와 파이썬이 컴파일된 플래그에 따라 다르며, [`socket.connect()`](#socket.socket.connect "socket.socket.connect") 메서드에 전달하기 위한 것입니다.

  *sockaddr*은 다음 중 하나일 수 있습니다:

  - [`AF_INET`](#socket.AF_INET "socket.AF_INET")의 경우 `(address, port)` 2-튜플
  - 파이썬이 `--enable-ipv6`(기본값)로 컴파일되었으면 [`AF_INET6`](#socket.AF_INET6 "socket.AF_INET6")의 경우 `(address, port, flowinfo, scope_id)` 4-튜플
  - 파이썬이 `--disable-ipv6`로 컴파일되었으면 [`AF_INET6`](#socket.AF_INET6 "socket.AF_INET6")의 경우 원시 데이터를 포함하는 2-튜플

  참고

  (예를 들어 *canonname*을 조회하는 것이 아니라) `getaddrinfo()`의 결과를 사용하여 소켓을 만들려면, 응용 프로그램이 처리할 수 있는 *type*(예를 들어 [`SOCK_STREAM`](#socket.SOCK_STREAM "socket.SOCK_STREAM")이나 [`SOCK_DGRAM`](#socket.SOCK_DGRAM "socket.SOCK_DGRAM")) 및/또는 *proto*(예를 들어 `IPPROTO_TCP`나 `IPPROTO_UDP`)로 결과를 제한하는 것을 고려하세요.

  *family*, *type*, *proto* 및 *flags*의 기본값을 사용할 때의 동작은 시스템에 따라 다릅니다.

  많은 시스템(예를 들어 대부분의 리눅스 구성)은 일치하는 모든 주소의 정렬된 리스트를 반환합니다. 일반적으로 연결이 성공할 때까지 이 주소들을 순서대로 시도해야 합니다 (예를 들어 [Happy Eyeballs](https://en.wikipedia.org/wiki/Happy_Eyeballs) 알고리즘을 사용하여 병렬로 시도할 수도 있습니다). 이러한 경우 *type* 및/또는 *proto*를 제한하면 성공하지 못하거나 사용할 수 없는 연결 시도를 제거하는 데 도움이 될 수 있습니다.

  그러나 일부 시스템은 단일 주소만 반환합니다. (예를 들어 Solaris와 AIX 구성에서 보고되었습니다.) 이러한 시스템에서 *type* 및/또는 *proto*를 제한하면 이 주소를 사용할 수 있도록 하는 데 도움이 됩니다.

  `host`, `port`, `family`, `type`, `protocol`을 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `socket.getaddrinfo`를 발생시킵니다.

  다음 예제는 `example.org`의 포트 80으로 가는 가상의 TCP 연결에 대한 주소 정보를 가져옵니다 (IPv6가 활성화되지 않았으면 여러분의 시스템에서는 결과가 다를 수 있습니다):

  ```python
  >>> socket.getaddrinfo("example.org", 80, proto=socket.IPPROTO_TCP)
  [(socket.AF_INET6, socket.SOCK_STREAM,
   6, '', ('2606:2800:220:1:248:1893:25c8:1946', 80, 0, 0)),
   (socket.AF_INET, socket.SOCK_STREAM,
   6, '', ('93.184.216.34', 80))]
  ```

  버전 3.2에서 변경: 매개 변수는 이제 키워드 인자를 사용하여 전달할 수 있습니다.

  버전 3.7에서 변경: IPv6 멀티캐스트 주소의 경우, 주소를 나타내는 문자열에는 `%scope_id` 부분이 포함되지 않습니다.

  버전 3.15.3에서 변경: 이제 *host*와 *port* 매개변수에서 널 문자가 거부됩니다.

**socket.getfqdn([*name*])**
  *name*의 완전히 정규화된 도메인 이름을 반환합니다. *name*이 생략되거나 비어 있으면 로컬 호스트로 해석됩니다. 완전히 정규화된 이름을 찾기 위해, [`gethostbyaddr()`](#socket.gethostbyaddr "socket.gethostbyaddr")이 반환한 호스트 이름을 확인한 다음, 사용할 수 있으면 호스트의 별칭을 확인합니다. 마침표를 포함하는 첫 번째 이름이 선택됩니다. 완전히 정규화된 도메인 이름을 사용할 수 없고 *name*이 제공되었으면 변경 없이 반환됩니다. *name*이 비어 있거나 `'0.0.0.0'`과 같으면 [`gethostname()`](#socket.gethostname "socket.gethostname")의 호스트 이름이 반환됩니다.

**socket.gethostbyname(*hostname*)**
  호스트 이름을 IPv4 주소 형식으로 변환합니다. IPv4 주소는 `'100.50.200.5'`와 같은 문자열로 반환됩니다. 호스트 이름이 IPv4 주소면 변경되지 않고 반환됩니다. 더욱 완전한 인터페이스는 [`gethostbyname_ex()`](#socket.gethostbyname_ex "socket.gethostbyname_ex")를 참조하십시오. [`gethostbyname()`](#socket.gethostbyname "socket.gethostbyname")는 IPv6 이름 결정을 지원하지 않으며, IPv4/v6 이중 스택 지원을 위해서는 대신 [`getaddrinfo()`](#socket.getaddrinfo "socket.getaddrinfo")를 사용해야 합니다.

  `hostname`을 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `socket.gethostbyname`을 발생시킵니다.

  [가용성](intro.md#availability): not WASI.

**socket.gethostbyname_ex(*hostname*)**
  호스트 이름을 IPv4 주소 형식으로 변환합니다. 확장 인터페이스입니다. 3-튜플 `(hostname, aliaslist, ipaddrlist)`를 반환합니다. 여기서 *hostname*은 호스트의 기본 호스트 이름이고, *aliaslist*는 같은 주소에 대한 대체 호스트 이름의 (비어 있을 수 있는) 리스트이고, *ipaddrlist*는 같은 호스트의 같은 인터페이스에 대한 IPv4 주소의 리스트(종종 단일 주소이지만 항상 그렇지는 않습니다)입니다. [`gethostbyname_ex()`](#socket.gethostbyname_ex "socket.gethostbyname_ex")는 IPv6 이름 결정을 지원하지 않으며, IPv4/v6 이중 스택 지원에는 대신 [`getaddrinfo()`](#socket.getaddrinfo "socket.getaddrinfo")를 사용해야 합니다.

  `hostname`을 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `socket.gethostbyname`을 발생시킵니다.

  [가용성](intro.md#availability): not WASI.

**socket.gethostname()**
  파이썬 인터프리터가 현재 실행 중인 기계의 호스트 명을 포함한 문자열을 반환합니다.

  인자 없이 [감사 이벤트(auditing event)](sys.md#auditing) `socket.gethostname`을 발생시킵니다.

  참고: [`gethostname()`](#socket.gethostname "socket.gethostname")은 항상 완전히 정규화된 도메인 이름을 반환하지는 않습니다; 원한다면 [`getfqdn()`](#socket.getfqdn "socket.getfqdn")을 사용하십시오.

  [가용성](intro.md#availability): not WASI.

**socket.gethostbyaddr(*ip_address*)**
  3-튜플 `(hostname, aliaslist, ipaddrlist)`를 반환합니다. 여기서 *hostname*은 주어진 *ip_address*에 응답하는 기본 호스트 이름이고, *aliaslist*는 같은 주소에 대한 대체 호스트 이름의 (비어 있을 수 있는) 리스트이고, *ipaddrlist*는 같은 호스트의 같은 인터페이스에 대한 IPv4/v6 주소의 리스트(대부분 단일 주소만 포함합니다)입니다. 완전히 정규화된 도메인 이름을 찾으려면 함수 [`getfqdn()`](#socket.getfqdn "socket.getfqdn")을 사용하세요. [`gethostbyaddr()`](#socket.gethostbyaddr "socket.gethostbyaddr")은 IPv4와 IPv6을 모두 지원합니다.

  `ip_address`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `socket.gethostbyaddr`을 발생시킵니다.

  [가용성](intro.md#availability): not WASI.

**socket.getnameinfo(*sockaddr*, *flags*)**
  소켓 주소 *sockaddr*을 2-튜플 `(host, port)`로 변환합니다. *flags*의 설정에 따라, 결과는 *host*에 완전히 정규화된 도메인 이름이나 숫자 주소 표현을 포함할 수 있습니다. 마찬가지로 *port*는 문자열 포트 이름이나 숫자 포트 번호를 포함할 수 있습니다.

  IPv6 주소의 경우, *sockaddr*에 의미 있는 *scope_id*가 있으면 `%scope_id`를 host 부분에 덧붙입니다. 보통 이것은 멀티캐스트 주소에서 일어납니다.

  *flags*에 대한 자세한 내용은 *[getnameinfo(3)](https://manpages.debian.org/getnameinfo(3))*을 참조하십시오.

  `sockaddr`을 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `socket.getnameinfo`를 발생시킵니다.

  [가용성](intro.md#availability): not WASI.

**socket.getprotobyname(*protocolname*)**
  인터넷 프로토콜 이름(예를 들어 `'icmp'`)을 [`socket()`](#socket.socket "socket.socket") 함수의 (선택적) 세 번째 인자로 전달하기에 적합한 상수로 변환합니다. 이것은 일반적으로 “원시(raw)” 모드([`SOCK_RAW`](#socket.SOCK_RAW "socket.SOCK_RAW"))로 열린 소켓에만 필요합니다; 일반 소켓 모드의 경우, 프로토콜이 생략되거나 0이면 올바른 프로토콜이 자동으로 선택됩니다.

  [가용성](intro.md#availability): not WASI.

**socket.getservbyname(*servicename*[, *protocolname*])**
  인터넷 서비스 이름과 프로토콜 이름을 해당 서비스의 포트 번호로 변환합니다. 선택적 프로토콜 이름을 지정하면 `'tcp'`이거나 `'udp'`여야 하며, 그렇지 않으면 모든 프로토콜과 일치합니다.

  `servicename`, `protocolname`을 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `socket.getservbyname`을 발생시킵니다.

  [가용성](intro.md#availability): not WASI.

**socket.getservbyport(*port*[, *protocolname*])**
  인터넷 포트 번호와 프로토콜 이름을 해당 서비스의 서비스 이름으로 변환합니다. 선택적 프로토콜 이름을 지정하면 `'tcp'`이거나 `'udp'`여야 하며, 그렇지 않으면 모든 프로토콜과 일치합니다.

  `port`, `protocolname`을 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `socket.getservbyport`를 발생시킵니다.

  [가용성](intro.md#availability): not WASI.

**socket.ntohl(*x*)**
  32비트 양의 정수를 네트워크 바이트 순서에서 호스트 바이트 순서로 변환합니다. 호스트 바이트 순서가 네트워크 바이트 순서와 같은 시스템에서, 이것은 아무 일도 하지 않습니다; 그렇지 않으면, 4바이트 스와프 연산을 수행합니다.

**socket.ntohs(*x*)**
  16비트 양의 정수를 네트워크 바이트 순서에서 호스트 바이트 순서로 변환합니다. 호스트 바이트 순서가 네트워크 바이트 순서와 같은 시스템에서, 이것은 아무 일도 하지 않습니다; 그렇지 않으면, 2바이트 스와프 연산을 수행합니다.

  버전 3.10에서 변경: *x*가 부호 없는 16비트 정수에 맞지 않으면 [`OverflowError`](../builtins/exceptions.md#OverflowError "OverflowError")를 발생시킵니다.

**socket.htonl(*x*)**
  32비트 양의 정수를 호스트 바이트 순서에서 네트워크 바이트 순서로 변환합니다. 호스트 바이트 순서가 네트워크 바이트 순서와 같은 시스템에서, 이것은 아무 일도 하지 않습니다; 그렇지 않으면, 4바이트 스와프 연산을 수행합니다.

**socket.htons(*x*)**
  16비트 양의 정수를 호스트 바이트 순서에서 네트워크 바이트 순서로 변환합니다. 호스트 바이트 순서가 네트워크 바이트 순서와 같은 시스템에서, 이것은 아무 일도 하지 않습니다; 그렇지 않으면, 2바이트 스와프 연산을 수행합니다.

  버전 3.10에서 변경: *x*가 부호 없는 16비트 정수에 맞지 않으면 [`OverflowError`](../builtins/exceptions.md#OverflowError "OverflowError")를 발생시킵니다.

**socket.inet_aton(*ip_string*)**
  점으로 구분된 네 자리 문자열 형식(예를 들어 ‘123.45.67.89’)의 IPv4 주소를 32비트 압축 바이너리 형식으로, 길이가 네 문자인 바이트열 객체로 변환합니다. 이것은 표준 C 라이브러리를 사용하고, 이 함수가 반환하는 32비트 압축 바이너리의 C 형인 `in_addr` 형의 객체가 필요한 프로그램과 대화할 때 유용합니다.

  [`inet_aton()`](#socket.inet_aton "socket.inet_aton")는 3점 미만의 문자열도 허용합니다; 자세한 내용은 유닉스 매뉴얼 페이지 *[inet(3)](https://manpages.debian.org/inet(3))*을 참조하십시오.

  이 함수에 전달된 IPv4 주소 문자열이 유효하지 않으면, [`OSError`](../builtins/exceptions.md#OSError "OSError")가 발생합니다. 정확히 무엇이 유효한지는 `inet_aton()`의 하부 C 구현에 따라 달라짐에 유의하십시오.

  [`inet_aton()`](#socket.inet_aton "socket.inet_aton")은 IPv6를 지원하지 않으며, IPv4/v6 이중 스택 지원을 위해서는 대신 [`inet_pton()`](#socket.inet_pton "socket.inet_pton")를 사용해야 합니다.

**socket.inet_ntoa(*packed_ip*)**
  32비트 압축 IPv4 주소(길이가 4바이트인 [바이트열류 객체](../glossary.md#term-bytes-like-object))를 점으로 구분된 네 자리 표준 문자열 표현(예를 들어 ‘123.45.67.89’)으로 변환합니다. 이것은 표준 C 라이브러리를 사용하고, 이 함수가 인자로 받아들이는 32비트 압축 바이너리 데이터의 C 형인 `in_addr` 형의 객체가 필요한 프로그램과 대화할 때 유용합니다.

  이 함수에 전달된 바이트 시퀀스가 정확히 4바이트 길이가 아니면, [`OSError`](../builtins/exceptions.md#OSError "OSError")가 발생합니다. [`inet_ntoa()`](#socket.inet_ntoa "socket.inet_ntoa")는 IPv6를 지원하지 않으며, IPv4/v6 이중 스택 지원을 위해서는 대신 [`inet_ntop()`](#socket.inet_ntop "socket.inet_ntop")를 사용해야 합니다.

  버전 3.5에서 변경: 이제 쓰기 가능한 [바이트열류 객체](../glossary.md#term-bytes-like-object)를 받아들입니다.

**socket.inet_pton(*address_family*, *ip_string*)**
  IP 주소를 패밀리별 문자열 형식에서 압축된 바이너리 형식으로 변환합니다. [`inet_pton()`](#socket.inet_pton "socket.inet_pton")은 라이브러리나 네트워크 프로토콜이 ([`inet_aton()`](#socket.inet_aton "socket.inet_aton")과 유사하게) `in_addr` 형이나 `in6_addr` 형의 객체를 요구할 때 유용합니다.

  *address_family*에 대해 지원되는 값은 현재 [`AF_INET`](#socket.AF_INET "socket.AF_INET")과 [`AF_INET6`](#socket.AF_INET6 "socket.AF_INET6")입니다. IP 주소 문자열 *ip_string*가 유효하지 않으면, [`OSError`](../builtins/exceptions.md#OSError "OSError")가 발생합니다. 정확히 무엇이 유효한지는 *address_family*의 값과 `inet_pton()`의 하부 구현에 따라 달라집니다.

  [가용성](intro.md#availability): Unix, Windows.

  버전 3.4에서 변경: 윈도우 지원이 추가되었습니다

**socket.inet_ntop(*address_family*, *packed_ip*)**
  압축된 IP 주소(몇 바이트 길이의 [바이트열류 객체](../glossary.md#term-bytes-like-object))를 표준적인 패밀리별 문자열 표현(예를 들어 `'7.10.0.5'`나 `'5aef:2b::8'`)으로 변환합니다. [`inet_ntop()`](#socket.inet_ntop "socket.inet_ntop")은 라이브러리나 네트워크 프로토콜이 ([`inet_ntoa()`](#socket.inet_ntoa "socket.inet_ntoa")와 유사하게) `in_addr` 형이나 `in6_addr` 형의 객체를 반환할 때 유용합니다.

  *address_family*에 대해 지원되는 값은 현재 [`AF_INET`](#socket.AF_INET "socket.AF_INET")과 [`AF_INET6`](#socket.AF_INET6 "socket.AF_INET6")입니다. 바이트열 객체 *packed_ip*가 지정된 주소 패밀리의 올바른 길이가 아니면, [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다. [`inet_ntop()`](#socket.inet_ntop "socket.inet_ntop") 호출로 인한 에러에는 [`OSError`](../builtins/exceptions.md#OSError "OSError")가 발생합니다.

  [가용성](intro.md#availability): Unix, Windows.

  버전 3.4에서 변경: 윈도우 지원이 추가되었습니다

  버전 3.5에서 변경: 이제 쓰기 가능한 [바이트열류 객체](../glossary.md#term-bytes-like-object)를 받아들입니다.

**socket.CMSG_LEN(*length*)**
  주어진 *length*의 연관된 데이터가 있는 보조(ancillary) 데이터 항목의 (후행 패딩을 제외한) 총 길이를 반환합니다. 이 값은 [`recvmsg()`](#socket.socket.recvmsg "socket.socket.recvmsg")가 보조 데이터의 단일 항목을 수신하기 위한 버퍼 크기로 종종 사용될 수 있지만, [**RFC 3542**](https://datatracker.ietf.org/doc/html/rfc3542.html)는 이식성 있는 응용 프로그램에서 [`CMSG_SPACE()`](#socket.CMSG_SPACE "socket.CMSG_SPACE")를 사용하도록 요구하는데, 항목이 버퍼의 마지막 부분일 때도 패딩을 위한 공간을 포함합니다. *length*가 허용되는 값 범위를 벗어나면 [`OverflowError`](../builtins/exceptions.md#OverflowError "OverflowError")를 발생시킵니다.

  [가용성](intro.md#availability): Unix, not WASI.

  대부분의 유닉스 플랫폼.

  버전 3.3에 추가.

**socket.CMSG_SPACE(*length*)**
  주어진 *length*의 연관된 데이터가 있는 보조(ancillary) 데이터 항목을 수신하기 위해 [`recvmsg()`](#socket.socket.recvmsg "socket.socket.recvmsg")에 필요한 버퍼 크기를 반환하는데, 후행 패딩을 포함합니다. 여러 항목을 수신하는 데 필요한 버퍼 공간은 연관된 데이터 길이에 대한 [`CMSG_SPACE()`](#socket.CMSG_SPACE "socket.CMSG_SPACE") 값의 합입니다. *length*가 허용되는 값 범위를 벗어나면 [`OverflowError`](../builtins/exceptions.md#OverflowError "OverflowError")를 발생시킵니다.

  일부 시스템에서는 이 함수를 제공하지 않으면서 보조(ancillary) 데이터를 지원할 수 있음에 유의하십시오. 또한, 이 함수의 결과를 사용하여 버퍼 크기를 설정하면 수신할 수 있는 보조 데이터의 양이 정확하게 제한되지 않을 수 있음에도 유의하십시오. 추가 데이터가 패딩 영역에 들어갈 수 있기 때문입니다.

  [가용성](intro.md#availability): Unix, not WASI.

  대부분의 유닉스 플랫폼.

  버전 3.3에 추가.

**socket.getdefaulttimeout()**
  새로운 소켓 객체의 기본 시간제한을 초 단위로 (float) 반환합니다. `None` 값은 새 소켓 객체가 시간제한이 없음을 나타냅니다. 소켓 모듈을 처음 임포트 할 때 기본값은 `None`입니다.

**socket.setdefaulttimeout(*timeout*)**
  새 소켓 객체의 기본 시간제한을 초(실수) 단위로 설정합니다. socket 모듈을 처음 임포트할 때 기본값은 `None`입니다. 가능한 값과 각각의 의미는 [`settimeout()`](#socket.socket.settimeout "socket.socket.settimeout")을 참조하세요.

  버전 3.15에서 변경: 정수나 float뿐만 아니라 모든 실수를 받아들입니다.

**socket.sethostname(*name*)**
  기계의 호스트 명을 *name*으로 설정합니다. 충분한 권한이 없으면 [`OSError`](../builtins/exceptions.md#OSError "OSError")가 발생합니다.

  `name`을 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `socket.sethostname`을 발생시킵니다.

  [가용성](intro.md#availability): Unix, not Android.

  버전 3.3에 추가.

**socket.if_nameindex()**
  네트워크 인터페이스 정보 (인덱스 정수, 이름 문자열) 튜플의 리스트를 반환합니다. 시스템 호출이 실패하면 [`OSError`](../builtins/exceptions.md#OSError "OSError").

  [가용성](intro.md#availability): Unix, Windows, not WASI.

  버전 3.3에 추가.

  버전 3.8에서 변경: 윈도우 지원이 추가되었습니다.

  참고

  윈도우에서 네트워크 인터페이스는 다른 문맥에서 다른 이름을 갖습니다 (모든 이름은 예입니다):

  - UUID: `{FB605B73-AAC2-49A6-9A2F-25416AEA0573}`
  - 이름: `ethernet_32770`
  - 친숙한 이름: `vEthernet (nat)`
  - 설명: `Hyper-V Virtual Ethernet Adapter`

  이 함수는 목록에서 두 번째 형식의 이름을 반환합니다, 이 예의 경우 `ethernet_32770`.

**socket.if_nametoindex(*if_name*)**
  인터페이스 이름에 대응하는 네트워크 인터페이스 인덱스 번호를 반환합니다. 주어진 이름을 가진 인터페이스가 없으면 [`OSError`](../builtins/exceptions.md#OSError "OSError").

  [가용성](intro.md#availability): Unix, Windows, not WASI.

  버전 3.3에 추가.

  버전 3.8에서 변경: 윈도우 지원이 추가되었습니다.

  더 보기

  “인터페이스 이름”은 [`if_nameindex()`](#socket.if_nameindex "socket.if_nameindex")에 설명된 이름입니다.

**socket.if_indextoname(*if_index*)**
  인터페이스 인덱스 번호에 해당하는 네트워크 인터페이스 이름을 반환합니다. 지정된 인덱스의 인터페이스가 없으면 [`OSError`](../builtins/exceptions.md#OSError "OSError").

  [가용성](intro.md#availability): Unix, Windows, not WASI.

  버전 3.3에 추가.

  버전 3.8에서 변경: 윈도우 지원이 추가되었습니다.

  더 보기

  “인터페이스 이름”은 [`if_nameindex()`](#socket.if_nameindex "socket.if_nameindex")에 설명된 이름입니다.

**socket.send_fds(*sock*, *buffers*, *fds*[, *flags*[, *address*]])**
  [`AF_UNIX`](#socket.AF_UNIX "socket.AF_UNIX") 소켓 *sock*을 통해 파일 기술자 리스트 *fds*를 보냅니다. *fds* 매개변수는 파일 기술자의 시퀀스입니다. 이러한 매개변수에 대한 설명은 [`sendmsg()`](#socket.socket.sendmsg "socket.socket.sendmsg")를 참조하세요.

  [가용성](intro.md#availability): Unix, not WASI.

  [`sendmsg()`](#socket.socket.sendmsg "socket.socket.sendmsg")와 `SCM_RIGHTS` 메커니즘을 지원하는 유닉스 플랫폼.

  버전 3.9에 추가.

**socket.recv_fds(*sock*, *bufsize*, *maxfds*[, *flags*])**
  [`AF_UNIX`](#socket.AF_UNIX "socket.AF_UNIX") 소켓 *sock*에서 최대 *maxfds*개의 파일 기술자를 수신합니다. `(msg, list(fds), flags, addr)`을 반환합니다. 이러한 매개변수에 대한 설명은 [`recvmsg()`](#socket.socket.recvmsg "socket.socket.recvmsg")를 참조하세요.

  [가용성](intro.md#availability): Unix, not WASI.

  [`recvmsg()`](#socket.socket.recvmsg "socket.socket.recvmsg")와 `SCM_RIGHTS` 메커니즘을 지원하는 유닉스 플랫폼.

  버전 3.9에 추가.

  참고

  파일 기술자 리스트 끝에 있는 모든 잘린 정수.

## 소켓 객체

**class socket.socket(*family=AF_INET*, *type=SOCK_STREAM*, *proto=0*, *fileno=None*)**
  지정된 주소 패밀리, 소켓 유형, 및 프로토콜 번호를 사용하여 새로운 소켓을 만듭니다. 주소 패밀리는 [`AF_INET`](#socket.AF_INET "socket.AF_INET") (기본값), [`AF_INET6`](#socket.AF_INET6 "socket.AF_INET6"), [`AF_UNIX`](#socket.AF_UNIX "socket.AF_UNIX"), [`AF_CAN`](#socket.AF_CAN "socket.AF_CAN"), [`AF_PACKET`](#socket.AF_PACKET "socket.AF_PACKET") 또는 [`AF_RDS`](#socket.AF_RDS "socket.AF_RDS") 여야 합니다. 소켓 유형은 [`SOCK_STREAM`](#socket.SOCK_STREAM "socket.SOCK_STREAM") (기본값), [`SOCK_DGRAM`](#socket.SOCK_DGRAM "socket.SOCK_DGRAM"), [`SOCK_RAW`](#socket.SOCK_RAW "socket.SOCK_RAW") 또는 기타 `SOCK_` 상수 중 하나여야 합니다. 프로토콜 번호는 일반적으로 0이며 생략될 수도 있고, 주소 패밀리가 `AF_CAN` 일 때 프로토콜은 `CAN_RAW`, [`CAN_BCM`](#socket.CAN_BCM "socket.CAN_BCM"), [`CAN_ISOTP`](#socket.CAN_ISOTP "socket.CAN_ISOTP") 또는 [`CAN_J1939`](#socket.CAN_J1939 "socket.CAN_J1939") 중 하나여야 합니다.

  *fileno*가 지정되면 *family*, *type* 및 *proto*의 값이 지정된 파일 기술자에서 자동 감지됩니다. 명시적인 *family*, *type* 또는 *proto* 인자로 함수를 호출하여 자동 감지를 무시할 수 있습니다. 이것은 파이썬이 예를 들어 [`socket.getpeername()`](#socket.socket.getpeername "socket.socket.getpeername")의 반환 값을 표현하는 방식에만 영향을 주며 실제 OS 자원에는 영향을 주지 않습니다. [`socket.fromfd()`](#socket.fromfd "socket.fromfd")와 달리 *fileno*는 복제본이 아닌 같은 소켓을 반환합니다. 이는 [`close()`](#socket.socket.close "socket.socket.close")를 사용하여 분리된 소켓을 닫는 데 도움이 될 수 있습니다.

  새로 만들어진 소켓은 [상속 불가능](os.md#fd-inheritance)합니다.

  `self`, `family`, `type`, `protocol`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `socket.__new__`를 발생시킵니다.

  버전 3.3에서 변경: AF_CAN 패밀리가 추가되었습니다. AF_RDS 패밀리가 추가되었습니다.

  버전 3.4에서 변경: CAN_BCM 프로토콜이 추가되었습니다.

  버전 3.4에서 변경: 반환된 소켓은 이제 상속 불가능합니다.

  버전 3.7에서 변경: CAN_ISOTP 프로토콜이 추가되었습니다.

  버전 3.7에서 변경: [`SOCK_NONBLOCK`](#socket.SOCK_NONBLOCK "socket.SOCK_NONBLOCK")이나 [`SOCK_CLOEXEC`](#socket.SOCK_CLOEXEC "socket.SOCK_CLOEXEC") 비트 플래그가 *type*에 적용되면 지워지고, [`socket.type`](#socket.socket.type "socket.socket.type")은 이를 반영하지 않습니다. 이들은 여전히 하부 시스템 `socket()` 호출에 전달됩니다. 따라서,

  ```python
  sock = socket.socket(
      socket.AF_INET,
      socket.SOCK_STREAM | socket.SOCK_NONBLOCK)
  ```

  는 여전히 `SOCK_NONBLOCK`를 지원하는 OS에서 비 블로킹 소켓을 만들지만, `sock.type`은 `socket.SOCK_STREAM`로 설정됩니다.

  버전 3.9에서 변경: CAN_J1939 프로토콜이 추가되었습니다.

  버전 3.10에서 변경: IPPROTO_MPTCP 프로토콜이 추가되었습니다.

  소켓 객체에는 다음과 같은 메서드가 있습니다. [`makefile()`](#socket.socket.makefile "socket.socket.makefile")를 제외하고, 이것들은 소켓에 적용할 수 있는 유닉스 시스템 호출에 해당합니다.

  버전 3.2에서 변경: [컨텍스트 관리자](../glossary.md#term-context-manager) 프로토콜에 대한 지원이 추가되었습니다. 컨텍스트 관리자를 빠져나가는 것은 [`close()`](#socket.socket.close "socket.socket.close")를 호출하는 것과 동등합니다.

  **accept()**
    연결을 받아들입니다. 소켓은 주소에 바인드되어 연결을 리스닝하고 있어야 합니다. 반환 값은 `(conn, address)` 쌍입니다. 여기서 *conn*는 연결에서 데이터를 보내고 받을 수 있는 *새로운* 소켓 객체이고, *address*는 연결의 다른 끝에 있는 소켓에 바인드 된 주소입니다.

    새로 만들어진 소켓은 [상속 불가능](os.md#fd-inheritance)합니다.

    버전 3.4에서 변경: 소켓은 이제 상속 불가능합니다.

    버전 3.5에서 변경: 시스템 호출이 인터럽트 되고 시그널 처리기가 예외를 발생시키지 않으면, 메서드는 이제 [`InterruptedError`](../builtins/exceptions.md#InterruptedError "InterruptedError") 예외를 발생시키는 대신 시스템 호출을 재시도합니다 (이유는 [**PEP 475**](https://peps.python.org/pep-0475/)를 참조하십시오).

  **bind(*address*)**
    소켓을 *address*에 바인드합니다. 소켓은 이미 바인드되어 있지 않아야 합니다. *address*의 형식은 주소 패밀리에 따라 다릅니다. [소켓 패밀리](#socket-addresses)를 참조하세요.

    `self`, `address`을 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `socket.bind`를 발생시킵니다.

    [가용성](intro.md#availability): not WASI.

  **close()**
    소켓을 닫힌 것으로 표시합니다. [`makefile()`](#socket.socket.makefile "socket.socket.makefile")에서 만든 모든 파일 객체가 닫히면 하부 시스템 자원(예를 들어 파일 기술자)도 닫힙니다. 그렇게 되면 이후 소켓 객체에 대한 모든 연산이 실패합니다. (큐에 있는 데이터가 플러시된 후) 원격 끝은 더는 데이터를 수신하지 않습니다.

    소켓은 가비지 수집될 때 자동으로 닫히지만, 명시적으로 [`close()`](#socket.close "socket.close")하거나 [`with`](../reference/compound_stmts.md#with) 문을 사용하는 것이 좋습니다.

    버전 3.6에서 변경: 하부 `close()` 호출이 이루어질 때 에러가 발생하면 이제 [`OSError`](../builtins/exceptions.md#OSError "OSError")가 발생합니다.

    참고

    [`close()`](#socket.close "socket.close")는 연결과 관련된 자원을 해제하지만 반드시 연결을 즉시 닫지는 않습니다. 시기적절하게 연결을 닫으려면 `close()` 전에 [`shutdown()`](#socket.socket.shutdown "socket.socket.shutdown")을 호출하세요.

  **connect(*address*)**
    *address*에 있는 원격 소켓에 연결합니다. *address*의 형식은 주소 패밀리에 따라 다릅니다. [소켓 패밀리](#socket-addresses)를 참조하세요.

    연결이 시그널에 의해 중단된 경우, 시그널 처리기가 예외를 발생시키지 않고 소켓이 블로킹이거나 시간제한이 있으면, 메서드는 연결이 완료될 때까지 기다리거나 시간 초과 시 [`TimeoutError`](../builtins/exceptions.md#TimeoutError "TimeoutError")를 발생시킵니다. 비 블로킹 소켓의 경우, 연결이 시그널에 의해 중단되면 메서드는 [`InterruptedError`](../builtins/exceptions.md#InterruptedError "InterruptedError") 예외(또는 시그널 처리기가 발생시킨 예외)를 발생시킵니다.

    `self`, `address`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `socket.connect`를 발생시킵니다.

    버전 3.5에서 변경: 연결이 시그널에 의해 인터럽트 되고, 시그널 처리기가 예외를 발생시키지 않고, 소켓이 블로킹하거나 시간제한을 가지면, 이 메서드는 이제 [`InterruptedError`](../builtins/exceptions.md#InterruptedError "InterruptedError") 예외를 발생시키는 대신 연결이 완료될 때까지 대기합니다 (이유는 [**PEP 475**](https://peps.python.org/pep-0475/)를 참조하십시오).

    [가용성](intro.md#availability): not WASI.

  **connect_ex(*address*)**
    `connect(address)`와 비슷하지만, C 수준 `connect()` 호출이 반환한 에러에 대해 예외를 발생시키는 대신 에러 표시기를 반환합니다 (“호스트를 찾을 수 없음”과 같은 다른 문제는 여전히 예외를 발생시킬 수 있습니다). 연산이 성공했으면 에러 표시기는 `0`이고, 그렇지 않으면 `errno` 변수의 값입니다. 이것은 예를 들어 비동기 연결을 지원하는 데 유용합니다.

    `self`, `address`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `socket.connect`를 발생시킵니다.

    [가용성](intro.md#availability): not WASI.

  **detach()**
    하부 파일 기술자를 실제로 닫지 않으면서 소켓 객체를 닫힌 상태로 만듭니다. 파일 기술자가 반환되고, 다른 용도로 재사용 될 수 있습니다.

    버전 3.2에 추가.

  **dup()**
    소켓을 복제합니다.

    새로 만들어진 소켓은 [상속 불가능](os.md#fd-inheritance)합니다.

    버전 3.4에서 변경: 소켓은 이제 상속 불가능합니다.

    [가용성](intro.md#availability): not WASI.

  **fileno()**
    소켓의 파일 기술자(작은 정수)를 반환하거나, 실패하면 -1을 반환합니다. 이것은 [`select.select()`](select.md#select.select "select.select")에서 유용합니다.

    윈도우에서, 이 메서드가 돌려주는 작은 정수는 파일 기술자를 사용할 수 있는 곳(가령 [`os.fdopen()`](os.md#os.fdopen "os.fdopen"))에 사용할 수 없습니다. 유닉스에는 이러한 제한이 없습니다.

  **get_inheritable()**
    소켓의 파일 기술자나 소켓 핸들의 [상속 가능 플래그](os.md#fd-inheritance)를 가져옵니다: 소켓이 자식 프로세스에서 상속될 수 있으면 `True`, 그렇지 않으면 `False`.

    버전 3.4에 추가.

  **getpeername()**
    소켓이 연결된 원격 주소를 반환합니다. 이것은 예를 들어 원격 IPv4/v6 소켓의 포트 번호를 찾는 데 유용합니다. 반환되는 주소의 형식은 주소 패밀리에 따라 다릅니다. [소켓 패밀리](#socket-addresses)를 참조하세요. 일부 시스템에서는 이 함수가 지원되지 않습니다.

  **getsockname()**
    소켓 자신의 주소를 반환합니다. 이것은 예를 들어 IPv4/v6 소켓의 포트 번호를 찾는 데 유용합니다. 반환되는 주소의 형식은 주소 패밀리에 따라 다릅니다. [소켓 패밀리](#socket-addresses)를 참조하세요.

  **getsockopt(*level*, *optname*[, *buflen*])**
    주어진 소켓 옵션의 값을 반환합니다 (유닉스 매뉴얼 페이지 *[getsockopt(2)](https://manpages.debian.org/getsockopt(2))*를 참조하세요). 필요한 기호 상수([SO_* 등](#socket-unix-constants))는 이 모듈에 정의되어 있습니다. *buflen*이 없으면 정수 옵션으로 가정하고 함수는 그 정숫값을 반환합니다. *buflen*이 있으면 옵션을 수신하는 데 사용되는 버퍼의 최대 길이를 지정하며, 이 버퍼는 바이트열 객체로 반환됩니다. 버퍼의 내용을 디코딩하는 것은 호출자의 책임입니다 (바이트열로 인코딩된 C 구조체를 디코딩하는 방법은 선택적 내장 모듈 [`struct`](struct.md#module-struct "struct: Interpret bytes as packed binary data.")를 참조하세요).

    [가용성](intro.md#availability): not WASI.

  **getblocking()**
    소켓이 블로킹 모드면 `True`를 반환하고, 비 블로킹이면 `False`를 반환합니다.

    이는 `socket.gettimeout() != 0`을 확인하는 것과 동등합니다.

    버전 3.7에 추가.

  **gettimeout()**
    소켓 연산에 관련한 시간제한을 초(float)로 돌려줍니다. 시간제한이 설정되어 있지 않으면 `None`를 돌려줍니다. 이것은 [`setblocking()`](#socket.socket.setblocking "socket.socket.setblocking") 이나 [`settimeout()`](#socket.socket.settimeout "socket.socket.settimeout")에 대한 마지막 호출을 반영합니다.

  **ioctl(*control*, *option*)**
    [`ioctl()`](#socket.socket.ioctl "socket.socket.ioctl") 메서드는 WSAIoctl 시스템 인터페이스에 대한 제한된 인터페이스입니다. 자세한 내용은 [Win32 설명서](https://msdn.microsoft.com/en-us/library/ms741621%28VS.85%29.aspx)를 참조하십시오.

    다른 플랫폼에서는, 범용 [`fcntl.fcntl()`](fcntl.md#fcntl.fcntl "fcntl.fcntl") 과 [`fcntl.ioctl()`](fcntl.md#fcntl.ioctl "fcntl.ioctl") 함수를 사용할 수 있습니다; 첫 번째 인자로 소켓 객체를 받아들입니다.

    현재 다음 제어 코드만 지원됩니다: `SIO_RCVALL`, `SIO_KEEPALIVE_VALS` 및 `SIO_LOOPBACK_FAST_PATH`.

    [가용성](intro.md#availability): Windows

    버전 3.6에서 변경: `SIO_LOOPBACK_FAST_PATH`가 추가되었습니다.

  **listen([*backlog*])**
    서버가 연결을 수락하도록 합니다. *backlog*가 지정되면, 0 이상이어야 합니다 (더 낮으면 0으로 설정됩니다); 새로운 연결을 거부하기 전에 시스템이 허락할 수락되지 않은 연결 수를 지정합니다. 지정하지 않으면, 기본값으로 적당한 값이 선택됩니다.

    [가용성](intro.md#availability): not WASI.

    버전 3.5에서 변경: 이제 *backlog* 매개 변수가 선택적입니다.

  **makefile(*mode='r'*, *buffering=None*, *, *encoding=None*, *errors=None*, *newline=None*)**
    소켓과 연관된 [파일 객체](../glossary.md#term-file-object)를 반환합니다. 반환되는 정확한 형은 [`makefile()`](#socket.socket.makefile "socket.socket.makefile")에 주어진 인자에 따라 다릅니다. 이러한 인자는 지원되는 *mode* 값이 `'r'`(기본값), `'w'`, `'b'` 또는 이들의 조합뿐이라는 점을 제외하면 내장 [`open()`](../builtins/functions.md#open "open") 함수와 같은 방식으로 해석됩니다.

    소켓은 블로킹 모드 여야 합니다; 시간제한을 가질 수 있지만, 시간 초과가 발생하면 파일 객체의 내부 버퍼가 일관성없는 상태로 끝날 수 있습니다.

    [`makefile()`](#socket.socket.makefile "socket.socket.makefile")이 반환한 파일 객체를 닫아도, 다른 모든 파일 객체가 닫히고 소켓 객체에서 [`close()`](#socket.socket.close "socket.socket.close")가 호출되지 않는 한 원래 소켓은 닫히지 않습니다.

    참고

    윈도우에서, [`makefile()`](#socket.socket.makefile "socket.socket.makefile")로 만든 파일류 객체는 파일 기술자가 있는 파일 객체가 필요한 곳에서는 사용할 수 없습니다, 가령 [`subprocess.Popen()`](subprocess.md#subprocess.Popen "subprocess.Popen")의 stream 인자.

  **recv(*bufsize*[, *flags*])**
    소켓에서 데이터를 수신합니다. 반환 값은 수신된 데이터를 나타내는 바이트열 객체입니다. 한 번에 수신할 최대 데이터양은 *bufsize*로 지정됩니다. 반환된 바이트열 객체가 비어 있으면 클라이언트의 연결이 끊어졌음을 나타냅니다. 선택적 인자 *flags*의 의미는 유닉스 매뉴얼 페이지 *[recv(2)](https://manpages.debian.org/recv(2))*를 참조하세요; 기본값은 0입니다.

    버전 3.5에서 변경: 시스템 호출이 인터럽트 되고 시그널 처리기가 예외를 발생시키지 않으면, 메서드는 이제 [`InterruptedError`](../builtins/exceptions.md#InterruptedError "InterruptedError") 예외를 발생시키는 대신 시스템 호출을 재시도합니다 (이유는 [**PEP 475**](https://peps.python.org/pep-0475/)를 참조하십시오).

  **recvfrom(*bufsize*[, *flags*])**
    소켓에서 데이터를 수신합니다. 반환 값은 쌍 `(bytes, address)`이며, *bytes*는 수신된 데이터를 나타내는 바이트열 객체이고 *address*는 데이터를 보내는 소켓의 주소입니다. 선택적 인자 *flags*의 의미는 유닉스 매뉴얼 페이지 *[recv(2)](https://manpages.debian.org/recv(2))*를 참조하세요; 기본값은 0입니다. *address*의 형식은 주소 패밀리에 따라 다릅니다. [소켓 패밀리](#socket-addresses)를 참조하세요.

    버전 3.5에서 변경: 시스템 호출이 인터럽트 되고 시그널 처리기가 예외를 발생시키지 않으면, 메서드는 이제 [`InterruptedError`](../builtins/exceptions.md#InterruptedError "InterruptedError") 예외를 발생시키는 대신 시스템 호출을 재시도합니다 (이유는 [**PEP 475**](https://peps.python.org/pep-0475/)를 참조하십시오).

    버전 3.7에서 변경: 멀티캐스트 IPv6 주소의 경우, *address*의 첫 번째 항목에는 `%scope_id` 부분이 더는 포함되지 않습니다. 전체 IPv6 주소를 얻으려면 [`getnameinfo()`](#socket.getnameinfo "socket.getnameinfo")를 사용하십시오.

  **recvmsg(*bufsize*[, *ancbufsize*[, *flags*]])**
    일반 데이터(최대 *bufsize* 바이트)와 보조(ancillary) 데이터를 소켓에서 수신합니다. *ancbufsize* 인자는 보조 데이터 수신에 사용되는 내부 버퍼의 크기를 바이트 단위로 설정합니다; 기본값은 0이며 보조 데이터가 수신되지 않는다는 뜻입니다. 보조 데이터를 위한 적절한 버퍼 크기는 [`CMSG_SPACE()`](#socket.CMSG_SPACE "socket.CMSG_SPACE") 나 [`CMSG_LEN()`](#socket.CMSG_LEN "socket.CMSG_LEN")를 사용하여 계산할 수 있으며, 버퍼에 들어가지 않는 항목은 잘리거나 삭제될 수 있습니다. *flags* 인자의 기본값은 0이고 [`recv()`](#socket.socket.recv "socket.socket.recv")와 같은 의미입니다.

    반환 값은 4-튜플입니다: `(data, ancdata, msg_flags, address)`. *data* 항목은 일반 데이터를 담은 [`bytes`](../builtins/stdtypes.md#bytes "bytes") 객체입니다. *ancdata* 항목은 수신된 보조 데이터(제어 메시지)를 나타내는 0개 이상의 튜플 `(cmsg_level, cmsg_type, cmsg_data)`의 리스트입니다: *cmsg_level* 와 *cmsg_type*는 각각 프로토콜 수준과 프로토콜 특정 형을 지정하는 정수이고, *cmsg_data*는 연결된 데이터를 담은 `bytes` 객체입니다. *msg_flags* 항목은 수신된 메시지의 조건을 나타내는 다양한 플래그의 비트별 OR입니다; 자세한 내용은 시스템 설명서를 참조하십시오. 수신 소켓이 연결되어있지 않으면, *address*는 송신 소켓의 주소입니다, (사용 가능하다면); 그렇지 않으면 값은 지정되지 않습니다.

    일부 시스템에서는 [`sendmsg()`](#socket.socket.sendmsg "socket.socket.sendmsg")와 [`recvmsg()`](#socket.socket.recvmsg "socket.socket.recvmsg")를 사용하여 [`AF_UNIX`](#socket.AF_UNIX "socket.AF_UNIX") 소켓을 통해 프로세스 간에 파일 기술자를 전달할 수 있습니다. 이 기능을 사용할 때(종종 [`SOCK_STREAM`](#socket.SOCK_STREAM "socket.SOCK_STREAM") 소켓으로 제한됩니다), `recvmsg()`는 보조 데이터에 `(socket.SOL_SOCKET, socket.SCM_RIGHTS, fds)` 형식의 항목을 반환합니다. 여기서 *fds*는 새 파일 기술자를 네이티브 C int 형의 바이너리 배열로 나타내는 [`bytes`](../builtins/stdtypes.md#bytes "bytes") 객체입니다. 시스템 호출이 반환된 후 `recvmsg()`가 예외를 발생시키면, 먼저 이 메커니즘을 통해 수신된 모든 파일 기술자를 닫으려고 시도합니다.

    일부 시스템은 부분적으로만 수신된 보조 데이터 항목의 절단 길이를 나타내지 않습니다. 항목이 버퍼의 끝을 넘어 확장된 것처럼 보이면, [`recvmsg()`](#socket.socket.recvmsg "socket.socket.recvmsg")는 [`RuntimeWarning`](../builtins/exceptions.md#RuntimeWarning "RuntimeWarning")를 발생시키고, 관련 데이터의 시작 전에 절단되지 않은 버퍼 내에 있는 부분을 반환합니다.

    `SCM_RIGHTS` 메커니즘을 지원하는 시스템에서, 다음 함수는 최대 *maxfds*개의 파일 기술자를 수신하여 메시지 데이터와 기술자를 포함하는 리스트를 반환합니다 (관련 없는 제어 메시지가 수신되는 것과 같은 예기치 않은 조건은 무시합니다). [`sendmsg()`](#socket.socket.sendmsg "socket.socket.sendmsg")도 참조하세요.

    ```python
    import socket, array

    def recv_fds(sock, msglen, maxfds):
        fds = array.array("i")   # Array of ints
        msg, ancdata, flags, addr = sock.recvmsg(msglen, socket.CMSG_LEN(maxfds * fds.itemsize))
        for cmsg_level, cmsg_type, cmsg_data in ancdata:
            if cmsg_level == socket.SOL_SOCKET and cmsg_type == socket.SCM_RIGHTS:
                # Append data, ignoring any truncated integers at the end.
                fds.frombytes(cmsg_data[:len(cmsg_data) - (len(cmsg_data) % fds.itemsize)])
        return msg, list(fds)
    ```

    [가용성](intro.md#availability): Unix.

    대부분의 유닉스 플랫폼.

    버전 3.3에 추가.

    버전 3.5에서 변경: 시스템 호출이 인터럽트 되고 시그널 처리기가 예외를 발생시키지 않으면, 메서드는 이제 [`InterruptedError`](../builtins/exceptions.md#InterruptedError "InterruptedError") 예외를 발생시키는 대신 시스템 호출을 재시도합니다 (이유는 [**PEP 475**](https://peps.python.org/pep-0475/)를 참조하십시오).

  **recvmsg_into(*buffers*[, *ancbufsize*[, *flags*]])**
    [`recvmsg()`](#socket.socket.recvmsg "socket.socket.recvmsg")처럼 동작해서, 일반 데이터와 보조 데이터를 소켓에서 수신하지만, 새로운 바이트열 객체를 반환하는 대신 일반 데이터를 일련의 버퍼로 분산시킵니다. *buffers* 인자는 쓰기 가능한 버퍼(예를 들어, [`bytearray`](../builtins/stdtypes.md#bytearray "bytearray") 객체)를 내보내는 객체의 이터러블이어야 합니다; 이것들은 모두 기록되었거나 버퍼가 더는 없을 때까지 일반 데이터의 연속적인 덩어리로 채워질 것입니다. 운영 체제는 사용할 수 있는 버퍼 수에 제한([`sysconf()`](os.md#os.sysconf "os.sysconf") 값 `SC_IOV_MAX`)을 설정할 수 있습니다. *ancbufsize* 와 *flags* 인자는 `recvmsg()`와 같은 의미가 있습니다.

    반환 값은 4-튜플입니다: `(nbytes, ancdata, msg_flags, address)`. 여기서 *nbytes*는 버퍼에 기록된 일반 데이터의 총 바이트 수이며, *ancdata*, *msg_flags* 및 *address*는 [`recvmsg()`](#socket.socket.recvmsg "socket.socket.recvmsg")와 같습니다.

    예제:

    ```python
    >>> import socket
    >>> s1, s2 = socket.socketpair()
    >>> b1 = bytearray(b'----')
    >>> b2 = bytearray(b'0123456789')
    >>> b3 = bytearray(b'--------------')
    >>> s1.send(b'Mary had a little lamb')
    22
    >>> s2.recvmsg_into([b1, memoryview(b2)[2:9], b3])
    (22, [], 0, None)
    >>> [b1, b2, b3]
    [bytearray(b'Mary'), bytearray(b'01 had a 9'), bytearray(b'little lamb---')]
    ```

    [가용성](intro.md#availability): Unix.

    대부분의 유닉스 플랫폼.

    버전 3.3에 추가.

  **recvfrom_into(*buffer*[, *nbytes*[, *flags*]])**
    소켓에서 데이터를 수신하여, 새 바이트열을 만드는 대신 *buffer*에 씁니다. 반환 값은 쌍 `(nbytes, address)`이며, *nbytes*는 수신된 바이트 수이고 *address*는 데이터를 보내는 소켓의 주소입니다. 선택적 인자 *flags*의 의미는 유닉스 매뉴얼 페이지 *[recv(2)](https://manpages.debian.org/recv(2))*를 참조하세요; 기본값은 0입니다. *address*의 형식은 주소 패밀리에 따라 다릅니다. [소켓 패밀리](#socket-addresses)를 참조하세요.

  **recv_into(*buffer*[, *nbytes*[, *flags*]])**
    소켓에서 최대 *nbytes* 바이트까지 수신하는데, 새 바이트열을 만드는 대신 데이터를 버퍼에 저장합니다. *nbytes*가 지정되지 않으면 (또는 0), 지정된 버퍼에서 사용 가능한 크기까지 수신합니다. 수신 한 바이트 수를 반환합니다. 선택적 인자 *flags*의 의미에 대해서는 유닉스 매뉴얼 페이지 *[recv(2)](https://manpages.debian.org/recv(2))*를 보십시오; 기본값은 0입니다.

  **send(*bytes*[, *flags*])**
    소켓에 데이터를 보냅니다. 소켓은 원격 소켓에 연결되어 있어야 합니다. 선택적 *flags* 인자는 [`recv()`](#socket.socket.recv "socket.socket.recv")와 같은 의미입니다. 보낸 바이트 수를 반환합니다. 모든 데이터가 전송되었는지 확인하는 것은 응용 프로그램의 책임입니다; 일부 데이터만 전송되었으면 응용 프로그램은 나머지 데이터의 전달을 시도해야 합니다. 이 주제에 대한 자세한 정보는 [소켓 프로그래밍 HOWTO](../howto/sockets.md#socket-howto)를 참조하세요.

    버전 3.5에서 변경: 시스템 호출이 인터럽트 되고 시그널 처리기가 예외를 발생시키지 않으면, 메서드는 이제 [`InterruptedError`](../builtins/exceptions.md#InterruptedError "InterruptedError") 예외를 발생시키는 대신 시스템 호출을 재시도합니다 (이유는 [**PEP 475**](https://peps.python.org/pep-0475/)를 참조하십시오).

  **sendall(*bytes*[, *flags*])**
    소켓에 데이터를 보냅니다. 소켓은 원격 소켓에 연결되어 있어야 합니다. 선택적 *flags* 인자는 [`recv()`](#socket.socket.recv "socket.socket.recv")와 같은 의미입니다. [`send()`](#socket.socket.send "socket.socket.send")와 달리, 이 메서드는 모든 데이터를 보내거나 에러가 발생할 때까지 *bytes*의 데이터를 계속 보냅니다. 성공하면 `None`이 반환됩니다. 에러가 나면 예외가 발생하며, 데이터가 얼마나 성공적으로 전송되었는지(전송되었다면) 확인할 방법이 없습니다.

    버전 3.5에서 변경: 더는 데이터를 성공적으로 보낼 때마다 소켓 시간제한이 재설정되지 않습니다. 이제 소켓 시간제한은 모든 데이터를 보내는 데 걸리는 최대 총 시간입니다.

    버전 3.5에서 변경: 시스템 호출이 인터럽트 되고 시그널 처리기가 예외를 발생시키지 않으면, 메서드는 이제 [`InterruptedError`](../builtins/exceptions.md#InterruptedError "InterruptedError") 예외를 발생시키는 대신 시스템 호출을 재시도합니다 (이유는 [**PEP 475**](https://peps.python.org/pep-0475/)를 참조하십시오).

  **sendto(*bytes*, *address*)**

  **sendto(*bytes*, *flags*, *address*)**
    소켓에 데이터를 보냅니다. 대상 소켓은 *address*로 지정되므로, 소켓은 원격 소켓에 연결되어 있지 않아야 합니다. 선택적 *flags* 인자는 [`recv()`](#socket.socket.recv "socket.socket.recv")와 같은 의미입니다. 보낸 바이트 수를 반환합니다. *address*의 형식은 주소 패밀리에 따라 다릅니다. [소켓 패밀리](#socket-addresses)를 참조하세요.

    `self`, `address`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `socket.sendto`를 발생시킵니다.

    버전 3.5에서 변경: 시스템 호출이 인터럽트 되고 시그널 처리기가 예외를 발생시키지 않으면, 메서드는 이제 [`InterruptedError`](../builtins/exceptions.md#InterruptedError "InterruptedError") 예외를 발생시키는 대신 시스템 호출을 재시도합니다 (이유는 [**PEP 475**](https://peps.python.org/pep-0475/)를 참조하십시오).

  **sendmsg(*buffers*[, *ancdata*[, *flags*[, *address*]]])**
    소켓에 일반과 보조 데이터를 보는데, 일련의 버퍼에서 일반 데이터를 모아서 단일 메시지로 연결합니다. *buffers* 인자는 일반 데이터를 [바이트열류 객체](../glossary.md#term-bytes-like-object)의 이터러블로 지정합니다 (예를 들어, [`bytes`](../builtins/stdtypes.md#bytes "bytes") 객체); 운영 체제는 사용할 수 있는 버퍼 수에 제한([`sysconf()`](os.md#os.sysconf "os.sysconf") 값 `SC_IOV_MAX`)을 설정할 수 있습니다. *ancdata* 인자는 보조 데이터 (제어 메시지)를 0개 이상의 튜플 `\ (cmsg_level, cmsg_type, cmsg_data)`의 이터러블로 지정합니다. 여기서 *cmsg_level* 와 *cmsg_type*는 각각 프로토콜 수준과 프로토콜 특정 형을 지정하는 정수이고, *cmsg_data*는 연결된 데이터를 담은 바이트열류 객체입니다. 일부 시스템(특히, [`CMSG_SPACE()`](#socket.CMSG_SPACE "socket.CMSG_SPACE")가 없는 시스템)은 호출 당 하나의 제어 메시지를 송신하는 것만 지원할 수 있습니다. *flags* 인자의 기본값은 0이고 [`send()`](#socket.socket.send "socket.socket.send")와 같은 의미입니다. *address*가 제공되고 `None`이 아니면, 메시지의 대상 주소를 설정합니다. 반환 값은 전송된 일반 데이터의 바이트 수입니다.

    다음 함수는 `SCM_RIGHTS` 메커니즘을 지원하는 시스템에서 [`AF_UNIX`](#socket.AF_UNIX "socket.AF_UNIX") 소켓을 통해 파일 기술자 리스트 *fds*를 보냅니다. [`recvmsg()`](#socket.socket.recvmsg "socket.socket.recvmsg")도 참조하세요.

    ```python
    import socket, array

    def send_fds(sock, msg, fds):
        return sock.sendmsg([msg], [(socket.SOL_SOCKET, socket.SCM_RIGHTS, array.array("i", fds))])
    ```

    [가용성](intro.md#availability): Unix, not WASI.

    대부분의 유닉스 플랫폼.

    `self`, `address`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `socket.sendmsg`를 발생시킵니다.

    버전 3.3에 추가.

    버전 3.5에서 변경: 시스템 호출이 인터럽트 되고 시그널 처리기가 예외를 발생시키지 않으면, 메서드는 이제 [`InterruptedError`](../builtins/exceptions.md#InterruptedError "InterruptedError") 예외를 발생시키는 대신 시스템 호출을 재시도합니다 (이유는 [**PEP 475**](https://peps.python.org/pep-0475/)를 참조하십시오).

  **sendmsg_afalg([*msg*, ]*, *op*[, *iv*[, *assoclen*[, *flags*]]])**
    [`AF_ALG`](#socket.AF_ALG "socket.AF_ALG") 소켓용, [`sendmsg()`](#socket.socket.sendmsg "socket.socket.sendmsg")의 특수한 버전. `AF_ALG` 소켓에 대한 모드, IV, AEAD 관련 데이터 길이 및 플래그를 설정합니다.

    [가용성](intro.md#availability): Linux >= 2.6.38.

    버전 3.6에 추가.

  **sendfile(*file*, *offset=0*, *count=None*)**
    고성능 [`os.sendfile`](os.md#os.sendfile "os.sendfile")을 사용하여 EOF에 도달할 때까지 파일을 보내고, 보낸 총 바이트 수를 반환합니다. *file*은 바이너리 모드로 열린 일반 파일 객체여야 합니다. `os.sendfile`을 사용할 수 없거나 (예를 들어, 윈도우) *file*가 일반 파일이 아니면, [`send()`](#socket.socket.send "socket.socket.send")가 대신 사용됩니다. *offset*은 파일 읽기 시작할 위치를 알려줍니다. 지정되면, *count*는 EOF에 도달할 때까지 파일을 전송하는 대신 전송할 총 바이트 수입니다. 파일 위치는 반환하거나 에러가 발생했을 때 갱신됩니다. 이때 [`file.tell()`](io.md#io.IOBase.tell "io.IOBase.tell")을 사용하여 전송된 바이트 수를 계산할 수 있습니다. 소켓은 [`SOCK_STREAM`](#socket.SOCK_STREAM "socket.SOCK_STREAM") 유형이어야 합니다. 비 블로킹 소켓은 지원되지 않습니다.

    버전 3.5에 추가.

  **set_inheritable(*inheritable*)**
    소켓의 파일 기술자나 소켓 핸들의 [상속 가능 플래그](os.md#fd-inheritance)를 설정합니다.

    버전 3.4에 추가.

  **setblocking(*flag*)**
    소켓의 블로킹이나 비 블로킹 모드를 설정합니다. *flag*가 거짓이면, 소켓은 비 블로킹으로 설정되고, 그렇지 않으면 블로킹 모드로 설정됩니다.

    이 메서드는 특정 [`settimeout()`](#socket.socket.settimeout "socket.socket.settimeout") 호출의 줄인 표현입니다:

    - `sock.setblocking(True)`는 `sock.settimeout(None)`와 동등합니다
    - `sock.setblocking(False)`는 `sock.settimeout(0.0)`와 동등합니다

    버전 3.7에서 변경: 이 메서드는 더는 [`socket.type`](#socket.socket.type "socket.socket.type")에 [`SOCK_NONBLOCK`](#socket.SOCK_NONBLOCK "socket.SOCK_NONBLOCK") 플래그를 적용하지 않습니다.

  **settimeout(*value*)**
    블로킹 소켓 연산에 시간제한을 설정합니다. *value* 인자는 초를 나타내는 음이 아닌 실수이거나 `None`일 수 있습니다. 0이 아닌 값이 주어지면, 연산이 완료되기 전에 시간제한 *value*가 경과하면 후속 소켓 연산은 [`timeout`](#socket.timeout "socket.timeout") 예외를 발생시킵니다. 0이 주어지면 소켓은 비 블로킹 모드가 됩니다. `None`이 주어지면 소켓은 블로킹 모드가 됩니다.

    자세한 내용은, [소켓 시간제한에 대한 참고 사항](#socket-timeouts)을 보십시오.

    버전 3.7에서 변경: 이 메서드는 더는 [`socket.type`](#socket.socket.type "socket.socket.type")의 [`SOCK_NONBLOCK`](#socket.SOCK_NONBLOCK "socket.SOCK_NONBLOCK") 플래그를 토글하지 않습니다.

    버전 3.15에서 변경: 정수나 float뿐만 아니라 모든 실수를 받아들입니다.

  **setsockopt(*level*, *optname*, *value: [int](../builtins/functions.md#int "int") | [Buffer](collections.abc.md#collections.abc.Buffer "collections.abc.Buffer")*)**

  **setsockopt(*level*, *optname*, *None*, *optlen: [int](../builtins/functions.md#int "int")*)**
    주어진 소켓 옵션의 값을 설정합니다 (유닉스 매뉴얼 페이지 *[setsockopt(2)](https://manpages.debian.org/setsockopt(2))*를 참조하세요). 필요한 기호 상수는 이 모듈에 정의되어 있습니다 (SO_* 등 <socket-unix-constants>). 값은 정수, `None` 또는 버퍼를 나타내는 [바이트열류 객체](../glossary.md#term-bytes-like-object)일 수 있습니다. 후자의 경우 바이트열에 적절한 비트가 포함되어 있는지 확인하는 것은 호출자의 책임입니다 (C 구조체를 바이트열로 인코딩하는 방법은 선택적 내장 모듈 [`struct`](struct.md#module-struct "struct: Interpret bytes as packed binary data.")를 참조하세요). *value*가 `None`으로 설정되면 *optlen* 인자가 필요합니다. 이는 `optval=NULL`과 `optlen=optlen`으로 `setsockopt()` C 함수를 호출하는 것과 동등합니다.

    버전 3.5에서 변경: 이제 쓰기 가능한 [바이트열류 객체](../glossary.md#term-bytes-like-object)를 받아들입니다.

    버전 3.6에서 변경: setsockopt(level, optname, None, optlen: int) 형식이 추가되었습니다.

    [가용성](intro.md#availability): not WASI.

  **shutdown(*how*)**
    연결의 한쪽 또는 양쪽 절반을 닫습니다. *how*가 [`SHUT_RD`](#socket.SHUT_RD "socket.SHUT_RD")면, 추가 수신이 허용되지 않습니다. *how*가 [`SHUT_WR`](#socket.SHUT_WR "socket.SHUT_WR")이면, 추가 전송이 허용되지 않습니다. *how*가 [`SHUT_RDWR`](#socket.SHUT_RDWR "socket.SHUT_RDWR")이면, 추가 송수신이 허용되지 않습니다.

    [가용성](intro.md#availability): not WASI.

  **share(*process_id*)**
    소켓을 복제하고 대상 프로세스와 공유할 수 있도록 준비합니다. 대상 프로세스는 *process_id*로 제공되어야 합니다. 결과 바이트열 객체는 어떤 프로세스 간 통신의 형태를 사용하여 대상 프로세스로 전달될 수 있으며 그곳에서 [`fromshare()`](#socket.fromshare "socket.fromshare")를 사용하여 소켓을 다시 만들 수 있습니다. 일단, 이 메서드가 호출되면, 운영 체제가 이미 대상 프로세스를 위해 이를 복제 했으므로 소켓을 닫아도 안전합니다.

    [가용성](intro.md#availability): Windows.

    버전 3.3에 추가.

  `read()`나 `write()` 메서드는 없다는 점에 유의하세요; 대신 *flags* 인자 없이 [`recv()`](#socket.socket.recv "socket.socket.recv")와 [`send()`](#socket.socket.send "socket.socket.send")를 사용하세요.

  소켓 객체는 또한 [`socket`](#socket.socket "socket.socket") 생성자에 지정된 값에 대응하는 다음과 같은 (읽기 전용) 어트리뷰트를 가집니다.

  **family**
    소켓 패밀리.

  **type**
    소켓 유형.

  **proto**
    소켓 프로토콜.

**class socket.SocketType**
  [`socket`](#socket.socket "socket.socket") 형의 베이스 클래스로, `_socket`에서 다시 내보낸 것입니다. `isinstance(socket(...), SocketType)`과 같은 인스턴스 검사는 참이지만, `SocketType`은 `socket` 자체인 `type(socket(...))`과 같지 않습니다.

## 소켓 시간제한에 대한 참고 사항

소켓 객체는 세 가지 모드 중 하나일 수 있습니다: 블로킹, 비 블로킹, 또는 시간제한. 소켓은 기본적으로 항상 블로킹 모드로 생성되지만, 이는 [`setdefaulttimeout()`](#socket.setdefaulttimeout "socket.setdefaulttimeout")를 호출하여 변경할 수 있습니다.

- *블로킹 모드*에서, 연산은 완료되거나 시스템에서 에러(가령 연결 시간 초과)를 반환할 때까지 블록합니다.
- *비 블로킹 모드*에서는 연산을 즉시 완료할 수 없으면 (불행히도 시스템 종속적인 에러와 함께) 연산이 실패합니다: [`select`](select.md#module-select "select: Wait for I/O completion on multiple streams.") 모듈의 함수를 사용하여 소켓을 언제 읽거나 쓸 수 있는지, 그리고 가능한지를 알 수 있습니다.
- *시간제한 모드*에서, 연산은 소켓에 대해 지정된 제한 시간 내에 완료할 수 없거나 ([`timeout`](#socket.timeout "socket.timeout") 예외 발생), 시스템이 에러를 반환하면 실패합니다.

참고

운영 체제 수준에서 *시간제한 모드*의 소켓은 내부적으로 비 블로킹 모드로 설정됩니다. 또한 블로킹 모드와 시간제한 모드는 같은 네트워크 끝점을 가리키는 파일 기술자와 소켓 객체 간에 공유됩니다. 이 구현 세부 사항은 예를 들어 소켓의 [`fileno()`](#socket.socket.fileno "socket.socket.fileno")를 사용하기로 한 경우 눈에 띄는 결과를 가져올 수 있습니다.

### 시간제한과 `connect` 메서드

[`connect()`](#socket.socket.connect "socket.socket.connect") 연산도 시간제한 설정의 영향을 받으며, 일반적으로 `connect()`를 호출하기 전에 [`settimeout()`](#socket.socket.settimeout "socket.socket.settimeout")를 호출하거나 [`create_connection()`](#socket.create_connection "socket.create_connection")에 timeout 매개 변수를 전달하는 것이 좋습니다. 그러나, 시스템 네트워크 스택은 파이썬 소켓 시간제한 설정과 관계없이 자체의 연결 시간제한 에러를 반환할 수 있습니다.

### 시간제한과 `accept` 메서드

[`getdefaulttimeout()`](#socket.getdefaulttimeout "socket.getdefaulttimeout")가 [`None`](../builtins/constants.md#None "None")이 아니면, [`accept()`](#socket.socket.accept "socket.socket.accept") 메서드에서 반환된 소켓은 그 시간제한을 상속합니다. 그렇지 않으면, 동작은 리스닝 소켓의 설정에 따라 다릅니다:

- 리스닝 소켓이 *블로킹 모드* 나 *시간제한 모드*에 있으면, [`accept()`](#socket.socket.accept "socket.socket.accept")에 의해 반환된 소켓은 *블로킹 모드*에 있습니다.
- 리스닝 소켓이 *비 블로킹 모드*에 있으면, [`accept()`](#socket.socket.accept "socket.socket.accept")에 의해 반환된 소켓이 블로킹 모드인지 비 블로킹 모드인지는 운영 체제에 따라 다릅니다. 플랫폼 간 동작을 보장하려면, 이 설정을 직접 재정의하는 것이 좋습니다.

## 예제

다음은 TCP/IP 프로토콜을 사용하는 네 가지 최소 예제 프로그램입니다: 수신한 모든 데이터를 그대로 되돌려 보내는(하나의 클라이언트만 서비스하는) 서버와 이를 사용하는 클라이언트입니다. 서버는 [`socket()`](#socket.socket "socket.socket"), [`bind()`](#socket.socket.bind "socket.socket.bind"), [`listen()`](#socket.socket.listen "socket.socket.listen"), [`accept()`](#socket.socket.accept "socket.socket.accept") 시퀀스를 수행해야 하지만(둘 이상의 클라이언트를 서비스하기 위해 `accept()`를 반복할 수도 있습니다), 클라이언트는 `socket()`, [`connect()`](#socket.socket.connect "socket.socket.connect") 시퀀스만 필요하다는 점에 유의하세요. 또한 서버는 리스닝 중인 소켓에서 [`sendall()`](#socket.socket.sendall "socket.socket.sendall")/[`recv()`](#socket.socket.recv "socket.socket.recv")를 하는 것이 아니라 `accept()`가 반환한 새 소켓에서 한다는 점에도 유의하세요.

처음 두 예제는 IPv4만 지원합니다.

```python
# Echo server program
import socket

HOST = ''                 # Symbolic name meaning all available interfaces
PORT = 50007              # Arbitrary non-privileged port
with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
    s.bind((HOST, PORT))
    s.listen(1)
    conn, addr = s.accept()
    with conn:
        print('Connected by', addr)
        while True:
            data = conn.recv(1024)
            if not data: break
            conn.sendall(data)
```

```python
# Echo client program
import socket

HOST = 'daring.cwi.nl'    # The remote host
PORT = 50007              # The same port as used by the server
with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
    s.connect((HOST, PORT))
    s.sendall(b'Hello, world')
    data = s.recv(1024)
print('Received', repr(data))
```

다음 두 예는 위의 두 예와 같지만, IPv4와 IPv6을 모두 지원합니다. 서버 측은 사용할 수 있는 첫 번째 주소 패밀리에서 리스닝합니다 (대신 둘 다에서 리스닝해야 합니다). 대부분의 IPv6 지원 시스템에서 IPv6이 우선하며 서버가 IPv4 트래픽을 수락하지 않을 수 있습니다. 클라이언트 측은 이름 결정의 결과로 반환된 모든 주소에 연결을 시도하고, 성공적으로 연결된 첫 번째 주소로 트래픽을 보냅니다.

```python
# Echo server program
import socket
import sys

HOST = None               # Symbolic name meaning all available interfaces
PORT = 50007              # Arbitrary non-privileged port
s = None
for res in socket.getaddrinfo(HOST, PORT, socket.AF_UNSPEC,
                              socket.SOCK_STREAM, 0, socket.AI_PASSIVE):
    af, socktype, proto, canonname, sa = res
    try:
        s = socket.socket(af, socktype, proto)
    except OSError as msg:
        s = None
        continue
    try:
        s.bind(sa)
        s.listen(1)
    except OSError as msg:
        s.close()
        s = None
        continue
    break
if s is None:
    print('could not open socket')
    sys.exit(1)
conn, addr = s.accept()
with conn:
    print('Connected by', addr)
    while True:
        data = conn.recv(1024)
        if not data: break
        conn.send(data)
```

```python
# Echo client program
import socket
import sys

HOST = 'daring.cwi.nl'    # The remote host
PORT = 50007              # The same port as used by the server
s = None
for res in socket.getaddrinfo(HOST, PORT, socket.AF_UNSPEC, socket.SOCK_STREAM):
    af, socktype, proto, canonname, sa = res
    try:
        s = socket.socket(af, socktype, proto)
    except OSError as msg:
        s = None
        continue
    try:
        s.connect(sa)
    except OSError as msg:
        s.close()
        s = None
        continue
    break
if s is None:
    print('could not open socket')
    sys.exit(1)
with s:
    s.sendall(b'Hello, world')
    data = s.recv(1024)
print('Received', repr(data))
```

다음 예제는 윈도우에서 원시(raw) 소켓으로 매우 간단한 네트워크 스니퍼를 작성하는 방법을 보여줍니다. 이 예제는 인터페이스를 수정하기 위해 관리자 권한이 필요합니다:

```python
import socket

# the public network interface
HOST = socket.gethostbyname(socket.gethostname())

# create a raw socket and bind it to the public interface
s = socket.socket(socket.AF_INET, socket.SOCK_RAW, socket.IPPROTO_IP)
s.bind((HOST, 0))

# Include IP headers
s.setsockopt(socket.IPPROTO_IP, socket.IP_HDRINCL, 1)

# receive all packets
s.ioctl(socket.SIO_RCVALL, socket.RCVALL_ON)

# receive a packet
print(s.recvfrom(65565))

# disabled promiscuous mode
s.ioctl(socket.SIO_RCVALL, socket.RCVALL_OFF)
```

다음 예제는 원시(raw) 소켓 프로토콜을 사용하여, 소켓 인터페이스를 사용하여 CAN 네트워크와 통신하는 방법을 보여줍니다. 대신 브로드캐스트 관리자 프로토콜로 CAN을 사용하려면, 소켓을 이렇게 여십시오:

```python
socket.socket(socket.AF_CAN, socket.SOCK_DGRAM, socket.CAN_BCM)
```

소켓을 바인드(`CAN_RAW`)하거나 연결([`CAN_BCM`](#socket.CAN_BCM "socket.CAN_BCM"))한 후에는 평소처럼 소켓 객체에서 [`socket.send()`](#socket.socket.send "socket.socket.send")와 [`socket.recv()`](#socket.socket.recv "socket.socket.recv") 연산(및 그 짝)을 사용할 수 있습니다.

이 마지막 예제는 특별한 권한이 필요할 수 있습니다:

```python
import socket
import struct

# CAN frame packing/unpacking (see 'struct can_frame' in <linux/can.h>)

can_frame_fmt = "=IB3x8s"
can_frame_size = struct.calcsize(can_frame_fmt)

def build_can_frame(can_id, data):
    can_dlc = len(data)
    data = data.ljust(8, b'\x00')
    return struct.pack(can_frame_fmt, can_id, can_dlc, data)

def dissect_can_frame(frame):
    can_id, can_dlc, data = struct.unpack(can_frame_fmt, frame)
    return (can_id, can_dlc, data[:can_dlc])

# create a raw socket and bind it to the 'vcan0' interface
s = socket.socket(socket.AF_CAN, socket.SOCK_RAW, socket.CAN_RAW)
s.bind(('vcan0',))

while True:
    cf, addr = s.recvfrom(can_frame_size)

    print('Received: can_id=%x, can_dlc=%x, data=%s' % dissect_can_frame(cf))

    try:
        s.send(cf)
    except OSError:
        print('Error sending CAN frame')

    try:
        s.send(build_can_frame(0x01, b'\x01\x02\x03'))
    except OSError:
        print('Error sending CAN frame')
```

실행 간격이 너무 짧게 여러 번 예제를 실행하면 이 에러가 발생할 수 있습니다:

```python
OSError: [Errno 98] Address already in use
```

이것은 이전 실행이 소켓을 `TIME_WAIT` 상태로 남겨 두었고, 즉시 재사용할 수 없기 때문입니다.

이를 방지하기 위해 설정할 수 있는 `socket` 플래그 `socket.SO_REUSEADDR`이 있습니다:

```python
s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
s.bind((HOST, PORT))
```

`SO_REUSEADDR` 플래그는 자연스러운 시간제한이 만료되기를 기다리지 않고 `TIME_WAIT` 상태의 지역 소켓을 재사용하도록 커널에 알립니다.

더 보기

(C로 하는) 소켓 프로그래밍에 대한 소개는 다음 논문을 참조하십시오:

- *An Introductory 4.3BSD Interprocess Communication Tutorial*, Stuart Sechrest 저
- *An Advanced 4.3BSD Interprocess Communication Tutorial*, Samuel J. Leffler 외 저,

둘 다 유닉스 프로그래머 매뉴얼, 보충 문서 1 (섹션 PS1:7과 PS1:8)에 있습니다. 다양한 소켓 관련 시스템 호출에 대한 플랫폼별 레퍼런스 자료는 소켓 의미의 세부 정보에 대한 중요한 소스입니다. 유닉스에서는 매뉴얼 페이지를 참조하십시오; 윈도우에서는, WinSock (또는 Winsock 2) 명세를 참조하십시오. IPv6 지원 API의 경우, 독자는 Basic Socket Interface Extensions for IPv6라는 제목의 [**RFC 3493**](https://datatracker.ietf.org/doc/html/rfc3493.html)를 참조하고 싶을 겁니다.
