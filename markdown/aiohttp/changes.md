<!-- 원문: https://docs.aiohttp.org/en/stable/changes.html | aiohttp 3.14.5 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 변경 이력

## v3.14.5에 포함될 예정(있는 경우)

### 3.14.5 [미출시 초안] (2026-12-24)

주요 변경 사항이 없습니다.

---

## 출시된 버전

## 3.14.5 (2026-10-10)

### 버그 수정

- `permessage-deflate`가 협상된 후 제어 프레임에 RSV1이 설정되어 있을 때 웹소켓 연결을 실패시키던 동작을 중단했습니다. 일부 클라이언트는 모든 프레임에 이 비트를 설정하며 제어 프레임은 결코 압축 해제되지 않습니다 – [@bdraco](https://github.com/sponsors/bdraco) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#14007](https://github.com/aio-libs/aiohttp/issues/14007).

### 기여자 대상 변경

- `http://`처럼 호스트가 비어 있는 `http` URL을 거부하고, 이전에 추가하던 `//` 없이 `http:/`를 쓰는 yarl에서도 통과하도록 두 개의 클라이언트 테스트를 변경했습니다 – [@asvetlov](https://github.com/sponsors/asvetlov) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13964](https://github.com/aio-libs/aiohttp/issues/13964).

---

## 3.14.4 (2026-10-04)

### 새 기능

- 클라이언트 요청의 업로드 진행 상황을 관찰하기 위한 [`aiohttp.UploadTracker`](client_reference.md#aiohttp.UploadTracker "aiohttp.UploadTracker")를 추가했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13579](https://github.com/aio-libs/aiohttp/issues/13579).
- [`post()`](web_reference.md#aiohttp.web.BaseRequest.post "aiohttp.web.BaseRequest.post")의 `application/x-www-form-urlencoded` 파싱을 더 빠른 `yarl.query_to_pairs()` 파서로 전환하고, [`post()`](web_reference.md#aiohttp.web.BaseRequest.post "aiohttp.web.BaseRequest.post")가 허용하는 폼 필드 수를 제한하기 위해 [`Application`](web_reference.md#aiohttp.web.Application "aiohttp.web.Application")에 `client_max_fields` 인수(기본값 `1000`)를 추가했습니다. 필드가 1000개를 넘는 폼은 한도를 높이지 않는 한 이제 `413` 응답을 받습니다. `0`은 한도를 비활성화합니다 – [@bdraco](https://github.com/sponsors/bdraco) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13738](https://github.com/aio-libs/aiohttp/issues/13738).
- 널리 사용되는 헤더에 대한 상수를 `aiohttp.hdrs`에 추가했습니다. 브라우저가 모든 요청에 보내는 헤더(`Sec-Fetch-*`, `Sec-CH-UA*`, `Sec-GPC`, `Upgrade-Insecure-Requests`, `Priority`), W3C 추적 컨텍스트(`traceparent`, `tracestate`, `baggage`), 응답 보안, 보고 및 캐싱 헤더, 나머지 RFC 9110 및 RFC 9530 필드, `Content-ID`, 그리고 사실상 표준인 일반적인 프록시 및 애플리케이션 헤더가 포함되며, 헤더가 정의된 곳에 따라 상수를 그룹화했습니다. C 파서는 이러한 이름을 새로운 [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") 객체 대신 공유되는 [`istr`](https://multidict.aio-libs.org/en/stable/multidict/#multidict.istr "(multidict에서)") 상수로 반환하므로, 일반적인 브라우저 요청을 파싱하는 비용이 약 9% 줄었습니다 – [@asvetlov](https://github.com/sponsors/asvetlov) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13886](https://github.com/aio-libs/aiohttp/issues/13886).

### 버그 수정

- `RequestHandler`에서 겹치는 슬롯을 제거하고, [`StreamResponse`](web_reference.md#aiohttp.web.StreamResponse "aiohttp.web.StreamResponse")의 깨진 슬롯 상속을 수정했습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#6547](https://github.com/aio-libs/aiohttp/issues/6547).
- `brotlicffi` 1.2에서 나타난 것처럼, 압축 해제되어 보류 중인 데이터를 비우는 동안 페이로드 압축 해제가 오류를 발생시키면 Python 3.12 이상의 C HTTP 파서에서 발생하던 세그멘테이션 폴트를 수정했습니다 – [@bdraco](https://github.com/sponsors/bdraco) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13203](https://github.com/aio-libs/aiohttp/issues/13203), [#13249](https://github.com/aio-libs/aiohttp/issues/13249).
- 순수 Python HTTP 파서에서 요청 대상의 제어 문자를 거부하여, 이미 이를 거부하는 llhttp 기반 파서와 일치시켰습니다 – [@arshsmith1](https://github.com/sponsors/arshsmith1) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13212](https://github.com/aio-libs/aiohttp/issues/13212).
- 순수 Python 파서 및 [**RFC 9110 Section 5.5**](https://datatracker.ietf.org/doc/html/rfc9110.html#section-5.5)와 일치하도록 C HTTP 파서에서 헤더 값의 후행 공백을 제거했습니다 – [@LuShadowX](https://github.com/sponsors/LuShadowX) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13246](https://github.com/aio-libs/aiohttp/issues/13246).
- 첫 번째 데이터 프레임 전에 제어 프레임이 도착하면 웹소켓 리더가 압축된 데이터 프레임을 닫기 코드 1002로 거부하던 문제를 수정했습니다(3.14.2의 회귀) – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13274](https://github.com/aio-libs/aiohttp/issues/13274).
- 요청 데이터가 파일 객체일 때 내부적으로 재시도된 요청이 잘린 본문을 보내던 문제를 수정했습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13329](https://github.com/aio-libs/aiohttp/issues/13329), [#13330](https://github.com/aio-libs/aiohttp/issues/13330).
- Python 3.12 이상에서 이벤트 루프 상태가 손상될 수 있던 문제를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13346](https://github.com/aio-libs/aiohttp/issues/13346).
- 완전히 수신된 `Content-Length` 본문이 완료 대기 중일 때 HTTP 파서가 [`ClientPayloadError`](client_reference.md#aiohttp.ClientPayloadError "aiohttp.ClientPayloadError")를 발생시키던 문제를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13348](https://github.com/aio-libs/aiohttp/issues/13348).
- 여러 번의 작은 읽기에 걸쳐 전달된 프레임을 재조립하는 동안 웹소켓 리더가 유지하는 읽기별 객체 오버헤드를 제한했습니다. 읽은 데이터는 프레임이 완료될 때 한 번 결합되며, 조각 한도를 초과하면 단일 버퍼로 합쳐지므로, 아주 작은 읽기로 조금씩 전달되는 프레임이 무제한의 읽기별 오버헤드를 붙잡아 둘 수 없습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 및 [@bdraco](https://github.com/sponsors/bdraco) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13352](https://github.com/aio-libs/aiohttp/issues/13352), [#13488](https://github.com/aio-libs/aiohttp/issues/13488).
- 핸들러가 업그레이드를 거절한 요청 뒤에 파이프라인으로 이어진 요청이 연결별 큐가 담을 수 있는 수보다 많아지면 응답을 받지 못하던 문제를 수정했습니다. 순수 Python 파서에서는 같은 요청이 두 번 이상 처리되기도 했습니다 – [@rodrigobnogueira](https://github.com/sponsors/rodrigobnogueira) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13356](https://github.com/aio-libs/aiohttp/issues/13356).
- 압축된 페이로드에서 연결된 멤버를 많이 만났을 때의 CPU 소비를 줄이고, 대량의 멤버를 거부합니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13362](https://github.com/aio-libs/aiohttp/issues/13362).
- 작은 웹소켓 메시지에서 메모리를 과도하게 소비하던 문제를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13393](https://github.com/aio-libs/aiohttp/issues/13393).
- 너무 큰 메시지에서 발생하던 정수 오버플로를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13415](https://github.com/aio-libs/aiohttp/issues/13415).
- 필요한 파일 디스크립터 수를 줄이기 위해 멀티파트 처리가 스풀링된 임시 파일을 사용하도록 전환했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13426](https://github.com/aio-libs/aiohttp/issues/13426).
- 업그레이드 요청 이후의 메시지 꼬리에 대한 제한을 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13501](https://github.com/aio-libs/aiohttp/issues/13501).
- base 64 인코딩을 사용하는 멀티파트 파트의 일부 예외적인 경우의 처리를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13509](https://github.com/aio-libs/aiohttp/issues/13509).
- Cython 3.3.0이 웹소켓 리더를 컴파일하지 못하던 문제를 수정했습니다. `ALLOWED_CLOSE_CODES`의 `Final[...]` 어노테이션과 `WebSocketReader._feed_data`의 지역 변수 `start_pos`의 `int` 어노테이션을 제거했으며, 이 둘은 모두 Cython 3.3.0에서 `reader_c.pxd`의 선언과 충돌했습니다 – [@Georgefifth](https://github.com/sponsors/Georgefifth) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13520](https://github.com/aio-libs/aiohttp/issues/13520).
- 웹소켓 리더가 진행 중인 메시지의 조각 사이에 끼어든 새 데이터 프레임을 허용하던 문제를 수정했습니다. [**RFC 6455 Section 5.4**](https://datatracker.ietf.org/doc/html/rfc6455.html#section-5.4)에 따르면 첫 번째 조각 이후부터 `FIN` 이전까지의 모든 프레임은 연속 프레임이어야 하며, 이제 그러한 스트림은 프로토콜 오류로 거부됩니다 – [@arshsmith1](https://github.com/sponsors/arshsmith1) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13553](https://github.com/aio-libs/aiohttp/issues/13553).
- `100 Continue` 응답을 기다리거나 본문을 마무리하는 동안 요청이 취소되거나 실패한 후에도 연결이 재사용 대상이 되던 문제를 수정했습니다. 요청 헤더가 이미 전송되었으므로 연결을 재사용하면 그 연결의 다음 요청이 손상되었습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13579](https://github.com/aio-libs/aiohttp/issues/13579).
- `BaseRequest.http_range`가 대소문자를 구분하지 않는 범위 단위를 허용하지 않던 문제를 수정했습니다 – [@Manny7717](https://github.com/sponsors/Manny7717) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13580](https://github.com/aio-libs/aiohttp/issues/13580), [#13581](https://github.com/aio-libs/aiohttp/issues/13581).
- 사용자가 전달한 변경 가능한 `Morsel` 객체를 복사하도록 `CookieJar.update_cookies()`를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13637](https://github.com/aio-libs/aiohttp/issues/13637).
- 클라이언트 웹소켓 연결에서 메모리가 무제한으로 증가하던 문제를 수정했습니다. 프레임 프로토콜 오류는 리더를 분리하지만 연결은 업그레이드된 상태로 남기므로, 애플리케이션이 [`receive()`](client_reference.md#aiohttp.ClientWebSocketResponse.receive "aiohttp.ClientWebSocketResponse.receive")를 전혀 호출하지 않으면 상대방이 내부 버퍼로 무제한의 데이터를 스트리밍할 수 있었습니다. 이 데이터는 파싱할 수 있는 주체가 없으므로 이제 폐기됩니다. 리더가 설치되기 전에 도착하는 데이터는 `read_bufsize`로 제한되며, 이 값은 이제 [`content`](client_reference.md#aiohttp.ClientResponse.content "aiohttp.ClientResponse.content")뿐 아니라 이 버퍼에도 적용됩니다 – [@bdraco](https://github.com/sponsors/bdraco) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13655](https://github.com/aio-libs/aiohttp/issues/13655), [#13743](https://github.com/aio-libs/aiohttp/issues/13743).
- 순수 Python 요청 파서가 `HEAD` 요청의 본문을 읽지 않던 문제를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13671](https://github.com/aio-libs/aiohttp/issues/13671).
- 만료 시 호스트 전용(host-only) 쿠키 상태가 손실되던 문제를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13674](https://github.com/aio-libs/aiohttp/issues/13674).
- 쿠키에서 발생할 수 있던 `OverflowError`와 연결이 제대로 닫히지 않던 문제를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13677](https://github.com/aio-libs/aiohttp/issues/13677).
- 첫 번째 요청의 기한이 이제 첫 번째 요청의 본문이 정체된 연결도 닫습니다. 반면 아직 도착 중인 본문은 중단되는 대신 기한을 연장합니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13681](https://github.com/aio-libs/aiohttp/issues/13681).
- 요청을 받지 못한 경우 유휴 연결이 닫히지 않던 문제를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13681](https://github.com/aio-libs/aiohttp/issues/13681).
- `Host` 헤더에 포트가 있는데 도메인이 포트 없이 등록되었거나, 와일드카드 도메인의 경우 헤더에 대문자가 있을 때, [`add_domain()`](web_reference.md#aiohttp.web.Application.add_domain "aiohttp.web.Application.add_domain")이 요청을 해당 도메인 애플리케이션으로 라우팅하지 않던 문제를 수정했습니다 – [@rodrigobnogueira](https://github.com/sponsors/rodrigobnogueira) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13693](https://github.com/aio-libs/aiohttp/issues/13693).
- `RouteDef`와 `StaticDef` 인스턴스가 더 이상 사용하지 않는 `__dict__`를 갖지 않도록 `AbstractRouteDef`에 빈 `__slots__`를 추가했습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13716](https://github.com/aio-libs/aiohttp/issues/13716).
- `BaseConnector(keepalive_timeout=None)`이 같은 호스트에 대한 두 번째 요청에서 `TypeError: '<=' not supported between instances of 'float' and 'NoneType'`으로 크래시되던 문제를 수정했습니다 – [@ishan-1010](https://github.com/sponsors/ishan-1010) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13756](https://github.com/aio-libs/aiohttp/issues/13756), [#13757](https://github.com/aio-libs/aiohttp/issues/13757).
- 명시적인 `Content-Length: 0`이 있는 본문 파트에서 [`read_chunk()`](multipart_reference.md#aiohttp.BodyPartReader.read_chunk "aiohttp.BodyPartReader.read_chunk")가 크래시되던 문제를 수정했습니다. 해당 파트가 스트리밍 읽기 전략으로 넘어가면서, 경계 길이보다 작은 청크 크기에서 최소 청크 크기 단언문이 실패했습니다. 이제 이러한 파트는 길이가 알려진 다른 파트와 마찬가지로 즉시 빈 청크를 산출합니다 – [@istoolsfox](https://github.com/sponsors/istoolsfox) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13758](https://github.com/aio-libs/aiohttp/issues/13758), [#13760](https://github.com/aio-libs/aiohttp/issues/13760).
- `Set-Cookie` 파싱이 인식할 수 없는 어트리뷰트를 추가 쿠키로 취급하던 문제를 수정했습니다. 이제 [**RFC 6265 Section 5.2**](https://datatracker.ietf.org/doc/html/rfc6265.html#section-5.2)에 따라 각 `Set-Cookie` 헤더는 정확히 하나의 쿠키를 설정하고 인식할 수 없는 어트리뷰트는 무시되므로, 악의적인 서버가 제한된 양의 응답 데이터로 공격자가 정한 개수의 쿠키 객체(그리고 그에 상응하는 큰 발신 `Cookie` 헤더)를 생성하는 것을 방지합니다. `DummyCookieJar`와, IP 주소 출처에 대한 안전 모드의 `CookieJar`는 더 이상 `Set-Cookie` 헤더를 전혀 파싱하지 않습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13800](https://github.com/aio-libs/aiohttp/issues/13800).
- 웹 서버가 절대 형식 요청 대상의 스킴을 신뢰하던 문제를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13821](https://github.com/aio-libs/aiohttp/issues/13821).
- `Secure`로 표시된 공유 쿠키(`Domain` 어트리뷰트가 없는 쿠키)를 `CookieJar.filter_cookies()`가 암호화되지 않은 연결로 전송하던 문제를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13830](https://github.com/aio-libs/aiohttp/issues/13830).
- `Secure`로 표시된 요청별 쿠키(요청 메서드의 `cookies` 인수)가 `CookieJar`의 `treat_as_secure_origin`에 나열된 출처로 전송되지 않던 문제를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13833](https://github.com/aio-libs/aiohttp/issues/13833).
- HTTPS 터널을 위한 `CONNECT` 요청 전송이 실패했을 때, HTTP 프록시에 대한 연결이 가비지 컬렉션까지 열린 채로 남아 `Unclosed connection`으로 보고되던 문제를 수정했습니다 – [@Garbsener](https://github.com/sponsors/Garbsener) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13841](https://github.com/aio-libs/aiohttp/issues/13841).
- `http:/path`나 `http:path`처럼 현재 URL의 스킴은 있지만 `//`가 없는 리디렉션 `Location`을 호스트 없는 절대 URL로 취급하는 대신, 브라우저처럼 현재 URL을 기준으로 해석합니다 – [@asvetlov](https://github.com/sponsors/asvetlov) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13855](https://github.com/aio-libs/aiohttp/issues/13855).
- `http:/example.com/`이나 `http:///example.com/`처럼 `//`가 없거나 호스트가 비어 있는 절대 형식 요청 대상을, WHATWG 모드에서 이들로부터 호스트를 읽어 내는 yarl로 파싱하기 전에 거부합니다. RFC 9110은 `http`와 `https`에 호스트를 요구합니다. 유효하지 않은 URL 테스트 데이터는 더 이상 `http:///example.com`을 사용하지 않습니다. 그러한 yarl 버전은 브라우저처럼 이를 `http://example.com/`으로 파싱하기 때문입니다 – [@asvetlov](https://github.com/sponsors/asvetlov) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13858](https://github.com/aio-libs/aiohttp/issues/13858).
- [`readuntil()`](streams.md#aiohttp.StreamReader.readuntil "aiohttp.StreamReader.readuntil")이 바이트가 서로 다른 청크로 도착한 멀티바이트 구분자를 찾지 못해 구분자 이후의 데이터까지 반환하던 문제를 수정했습니다 – [@andrewstellman](https://github.com/sponsors/andrewstellman) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13870](https://github.com/aio-libs/aiohttp/issues/13870).
- 대소문자가 섞인 `Content-Encoding` 값(예: `Gzip`)을 파서가 허용하지만 압축 해제에는 실패하던, CVE-2025-69224 보안 강화로 인한 회귀를 수정했습니다 – [@muhammad-a-dev](https://github.com/sponsors/muhammad-a-dev) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13894](https://github.com/aio-libs/aiohttp/issues/13894).
- 클라이언트 쿠키 파싱, [`CookieJar`](client_reference.md#aiohttp.CookieJar "aiohttp.CookieJar") 저장소, 생성되는 `Cookie` 헤더에 Firefox 방식의 제거(eviction)를 적용한 제한을 추가하고, 새 쿠키에 만료 시간이 없을 때 교체된 쿠키가 이전 쿠키의 만료 시간을 유지하던 문제를 수정했습니다 – [@iamibi](https://github.com/sponsors/iamibi) 및 [@bdraco](https://github.com/sponsors/bdraco) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13930](https://github.com/aio-libs/aiohttp/issues/13930).
- `Application.add_domain()`을 사용한 도메인 매칭의 성능을 개선했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13943](https://github.com/aio-libs/aiohttp/issues/13943).

### 사용 중단(다음 메이저 릴리스에서 제거)

- `ClientResponse.output_size`와 `ClientResponse.upload_complete`를 사용 중단했습니다. 대신 `aiohttp.UploadTracker`를 사용하십시오 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13579](https://github.com/aio-libs/aiohttp/issues/13579).

### 제거 및 하위 호환되지 않는 호환성 파괴 변경

- 웹소켓 수신 큐는 이제 파싱이 정체된 동안 `WebSocketReader`에 대한 약한 참조만 유지합니다. 리더를 직접 생성하여 `set_parser()`에 전달하는 코드는 자체적으로 강한 참조를 유지해야 하며, 그렇지 않으면 리더가 미처 파싱하지 못한 프레임이 리더와 함께 손실됩니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13393](https://github.com/aio-libs/aiohttp/issues/13393).
- 업로드 진행 상황 집계에 사용되던 내부 writer 프록시를 제거했습니다. `AbstractStreamWriter`에 선택적 `on_body_write` 콜백이 추가되었으며, `write()` / `write_eof()` 구현은 받아들인 각 본문 청크의 바이트 길이로 이를 호출해야 합니다. 이를 호출하지 않는 사용자 정의 writer 구현은 `Payload.bytes_written`을 `0`으로 보고합니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13436](https://github.com/aio-libs/aiohttp/issues/13436).
- yarl의 최소 버전을 1.25.1로 올렸습니다 – [@bdraco](https://github.com/sponsors/bdraco) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13734](https://github.com/aio-libs/aiohttp/issues/13734).
- RFC 6265와 브라우저처럼 필드당 정확히 하나의 쿠키를 생성하도록 `Set-Cookie` 파싱을 변경했습니다. 뒤에 오는 `name=value` 쌍과 알 수 없는 어트리뷰트는 더 이상 추가 쿠키를 생성하지 않고, `Path=/`나 `$Version=1` 같은 맨 앞의 쌍은 쿠키 자체가 되며, 레거시 `$Path`와 `$Domain` 어트리뷰트는 무시됩니다 – [@iamibi](https://github.com/sponsors/iamibi) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13930](https://github.com/aio-libs/aiohttp/issues/13930).

### 문서 개선

- HTTP 호스트가 있는 `base_url`을 포함하여, [`UnixConnector`](client_reference.md#aiohttp.UnixConnector "aiohttp.UnixConnector")를 사용할 때 유효한 요청 URL 형식을 문서화했습니다 – [@muhammad-a-dev](https://github.com/sponsors/muhammad-a-dev) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11324](https://github.com/aio-libs/aiohttp/issues/11324), [#13781](https://github.com/aio-libs/aiohttp/issues/13781).
- [`read_nowait()`](streams.md#aiohttp.StreamReader.read_nowait "aiohttp.StreamReader.read_nowait")의 문서화된 시그니처를 바로잡았습니다. `n` 매개변수의 기본값은 이전에 문서화된 `None`이 아니라 `-1`입니다 – [@LALITH0110](https://github.com/sponsors/LALITH0110) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13295](https://github.com/aio-libs/aiohttp/issues/13295).
- 서드파티 라이브러리 페이지에 aiohttp 클라이언트 서킷 브레이커 미들웨어인 `interlock-cb`를 추가했습니다 – [@bagowix](https://github.com/sponsors/bagowix) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13336](https://github.com/aio-libs/aiohttp/issues/13336).
- `max_redirects=0`은 제한이 없음을 의미하고 `allow_redirects=False`는 리디렉션을 비활성화한다는 것을 문서화했습니다 – [@monasco](https://github.com/sponsors/monasco) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13658](https://github.com/aio-libs/aiohttp/issues/13658).
- 메서드가 `bytes`를 받는데도 `str` 구분자로 표시되어 있던 [`readuntil()`](streams.md#aiohttp.StreamReader.readuntil "aiohttp.StreamReader.readuntil")의 문서화된 시그니처를 바로잡고, 키워드 전용 인수 `max_size`를 문서화했습니다 – [@hxperl](https://github.com/sponsors/hxperl) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13686](https://github.com/aio-libs/aiohttp/issues/13686).
- 문서의 `sphinx.ext.extlinks` 기반 역할 대부분을, `:issue:`, `:pr:`, `:commit:`, `:user:` 역할을 기본으로 제공하는 [sphinx-issues](https://pypi.org/project/sphinx-issues)로 교체했습니다. 풀 리퀘스트 참조는 이제 `PR #N` 대신 `#N`으로, 커밋 참조는 `@` 접두사가 붙은 축약 해시로 표시됩니다 – [@aiolibsbot](https://github.com/sponsors/aiolibsbot) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13752](https://github.com/aio-libs/aiohttp/issues/13752).
- `aiohttp.hdrs`에 없는 상수와 유효한 메시지 ID가 아닌 값을 사용하던 멀티파트 문서의 `Content-ID` 예제를 수정했습니다 – [@asvetlov](https://github.com/sponsors/asvetlov) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13886](https://github.com/aio-libs/aiohttp/issues/13886).

### 패키징 업데이트 및 다운스트림을 위한 참고 사항

- 기존의 플랫폼별 바이너리 휠 및 `sdist`와 함께 추가로 순수 Python 휠을 배포하기 시작했습니다 – [@webknjaz](https://github.com/sponsors/webknjaz) 제공.

  이는 작동하는 C 컴파일러가 없거나 일치하는 사전 빌드된 휠이 없는 플랫폼의 사용자에게 컴파일이 필요 없는 설치 가능한 대안을 제공합니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#7632](https://github.com/aio-libs/aiohttp/issues/7632), [#13388](https://github.com/aio-libs/aiohttp/issues/13388).
- 소스 트리에서 `aiohttp/_websocket/reader_c.py` 심볼릭 링크를 제거했습니다. `aiohttp._websocket.reader_c` 확장은 이제 `cython --module-name`을 사용하여 `reader_py.py`에서 직접 컴파일되므로, 커버리지 보고서에 커버되지 않은 모듈로 나타나던 `reader_c.py` 파일이 배포판에 더 이상 포함되지 않습니다 – [@bdraco](https://github.com/sponsors/bdraco) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13457](https://github.com/aio-libs/aiohttp/issues/13457).
- [**PEP 639**](https://peps.python.org/pep-0639/) 라이선스 메타데이터를 도입했습니다 – 라이선스는 이제 SPDX 표현식 `Apache-2.0 AND MIT`로 선언되고 `license-files`는 `[project]` 테이블로 이동했으며, 이에 따라 빌드 시 요구 사항이 `setuptools >= 77.0`으로 올라갑니다. 빌드된 배포판에는 이제 레거시 `License` 필드 대신 `License-Expression`이 포함됩니다 – [@aiolibsbot](https://github.com/sponsors/aiolibsbot) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13891](https://github.com/aio-libs/aiohttp/issues/13891).

### 기여자 대상 변경

- `cibuildwheel` 워크플로가 위치하는 곳과 관련하여 CI/CD가 이제 나머지 프로젝트와 동기화되었습니다 – [@webknjaz](https://github.com/sponsors/webknjaz) 제공.

  *GitHub의 관련 커밋:* [@59c0123](https://github.com/aio-libs/aiohttp/commit/59c0123d).
- pytest 설정을 `setup.cfg`에서, `propcache` 및 다른 `aio-libs` 프로젝트와 공유하는 레이아웃을 따르는 전용 `pytest.ini`로 옮겼습니다. 이전 설정과 비교하면, `minversion`이 `3.8.2`에서 `8.4`로 올라갔습니다. `pytest-xdist`(`--numprocesses=auto`)와 `pytest-cov`(`--cov`, `--cov-context=test`, `--no-cov-on-fail`)가 다시 기본으로 활성화되므로, 이를 사용하지 않으려면 현재 `Makefile` 타깃과 CI 작업이 필요한 곳에서 하는 것처럼 `--numprocesses=0` 및/또는 `--no-cov`를 전달하십시오. `--doctest-modules`, `--strict-markers`, `faulthandler_timeout = 30`이 활성화되었습니다. `-v`는 더 이상 추가되지 않습니다. 빈 매개변수 집합은 건너뛰는 대신 `xfail`로 표시됩니다. `--junitxml` 보고서는 캡처된 출력과 호출 단계만의 소요 시간을 포함하는 `xunit1`을 사용합니다. 그리고 `norecursedirs`는 `tests/isolated/`를 포함하여 더 많은 디렉터리를 건너뜁니다 – [@aiolibsbot](https://github.com/sponsors/aiolibsbot) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12620](https://github.com/aio-libs/aiohttp/issues/12620), [#12621](https://github.com/aio-libs/aiohttp/issues/12621).
- 변경 조각이 PR 번호와 일치하는지 확인하는 검사를 추가했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12788](https://github.com/aio-libs/aiohttp/issues/12788).
- CI는 이제 각 작업이 저장소를 체크아웃하고 자체적으로 `make cythonize`를 실행하는 대신, 새로운 `build-pure-python-dists` 작업에서 `sdist`(와 순수 Python 휠)를 한 번만 빌드하고 그 빌드를 `test`, `autobahn`, `benchmark`, `build-wheels`, `test-mobile` 및 린팅의 `sdist` 기반 절반에서 공유합니다 – [@webknjaz](https://github.com/sponsors/webknjaz) 제공.

  `sdist` 타르볼에는 `.git`이 절대 포함되지 않으므로, 린팅도 이제 `lint-from-git`(실제 Git 이력이 필요한 `requirements/runtime-deps.in` 동기화 검사와 문서 맞춤법 검사)과 `lint-from-sdist`(대신 공유 아티팩트에서 빌드하는 `mypy`, `slotscheck`, 변경 이력 조각 검사, `twine check`)로 나뉩니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13363](https://github.com/aio-libs/aiohttp/issues/13363), [#13388](https://github.com/aio-libs/aiohttp/issues/13388).
- `coverage.py` 설정(`.coveragerc.toml`과 `.coveragerc-cython.toml`)을 yarl, multidict, `frozenlist` 및 다른 자매 프로젝트에 이미 확립된 패턴과 동기화했습니다 – [@webknjaz](https://github.com/sponsors/webknjaz) 제공.

  두 파일은 이제 작업 디렉터리를 기준으로 같은 이름의 디렉터리가 우연히 존재하는 것에 의존하는 대신 `source_pkgs`를 통해 패키지 탐색을 고정하고, 설치된 `aiohttp` 사본에 대해 기록된 커버리지가 Git 체크아웃에서 기록된 커버리지와 여전히 올바르게 결합되도록 `[paths]` 매핑을 추가합니다. CI는 이제 별도의 `coverage xml` 단계 대신 `--cov-report=xml`을 통해 `pytest-cov`가 `coverage.xml`을 직접 쓰게 하며, Autobahn 테스트 스위트의 서브프로세스 기반 커버리지 수집(병렬 모드와 호환되지 않는 `coverage run --append`를 사용함)은 이제 명령줄에서 재정의하려고 하는 대신 `COVERAGE_PARALLEL_MODE` 환경 변수를 통해 호출별로 병렬 모드를 사용하지 않도록 합니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13422](https://github.com/aio-libs/aiohttp/issues/13422).
- 횟수가 제한된 재시도로 `libc6-dbg`를 미리 설치하여 벤치마크 CI 작업이 CodSpeed 러너의 apt install에서 멈추는 것을 막고, 작업 타임아웃을 15분에서 30분으로 늘렸습니다 – [@bdraco](https://github.com/sponsors/bdraco) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13489](https://github.com/aio-libs/aiohttp/issues/13489).
- 마스킹된 웹소켓 메시지 읽기에 대한 벤치마크를 추가하고, 큐 제한 때문에 여덟 번째 큰 프레임 이후로 파서를 측정하지 않던 기존 읽기 벤치마크를 수정했습니다 – [@bdraco](https://github.com/sponsors/bdraco) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13561](https://github.com/aio-libs/aiohttp/issues/13561).
- aiohttp, 지원되는 Python 버전 또는 고정된 테스트 의존성에서 더 이상 유발되지 않는 오래된 `filterwarnings` 무시 항목을 pytest 설정에서 제거했습니다 – [@aiolibsbot](https://github.com/sponsors/aiolibsbot) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13717](https://github.com/aio-libs/aiohttp/issues/13717).
- CI 워크플로에 남아 있던 `PIP_USER` 설정과 `pip --user` `PATH` 접두사를 제거했습니다. 둘 다 테스트 작업이 `astral-sh/setup-uv`를 통해 Python을 준비하기 시작하면서 쓸모가 없어졌습니다 – [@aiolibsbot](https://github.com/sponsors/aiolibsbot) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13718](https://github.com/aio-libs/aiohttp/issues/13718), [#13721](https://github.com/aio-libs/aiohttp/issues/13721).
- `Host` 헤더 테스트의 긴 호스트를 숫자로만 이루어지지 않은 것으로 변경했습니다. yarl이 이제 기본 모드에서 그러한 호스트를 IP 주소로 파싱하고 이 호스트를 범위를 벗어난 것으로 거부하기 때문입니다 – [@asvetlov](https://github.com/sponsors/asvetlov) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13861](https://github.com/aio-libs/aiohttp/issues/13861).
- `Accept-CH`와 `Accept-Charset`처럼 두 이름이 대소문자만 다른 접두사를 공유할 때 `tools/gen.py`가 생성된 C 조회에서 헤더 이름을 누락시키던 문제를 수정하고, 생성된 코드가 경고 없이 컴파일되도록 했습니다 – [@asvetlov](https://github.com/sponsors/asvetlov) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13886](https://github.com/aio-libs/aiohttp/issues/13886).

### 기타 내부 변경

- 응답에 이미 `Date` 헤더가 있을 때 사용되지 않는 폴백 값을 포매팅하지 않도록 했습니다 – [@marcus-campbell](https://github.com/sponsors/marcus-campbell) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13299](https://github.com/aio-libs/aiohttp/issues/13299).
- `aiohttp.hdrs`에 없는 헤더 이름에 대해 만든 [`istr`](https://multidict.aio-libs.org/en/stable/multidict/#multidict.istr "(multidict에서)")를 다음에 같은 이름이 도착할 때 최대 64바이트인 이름을 512개까지 담는 제한된 캐시에서 재사용하여 C HTTP 파서의 헤더 파싱 성능을 개선했습니다 – [@asvetlov](https://github.com/sponsors/asvetlov) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13887](https://github.com/aio-libs/aiohttp/issues/13887).

---

## 3.14.3 (2026-07-22)

### 버그 수정

- 리디렉션이 출처를 넘어갈 때 클라이언트가 첫 번째 `Authorization`, `Cookie`, `Proxy-Authorization` 헤더만 제거하던 문제를 수정했습니다 – [@arshsmith1](https://github.com/sponsors/arshsmith1) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13180](https://github.com/aio-libs/aiohttp/issues/13180).
- C HTTP 파서의 오류 메시지 구성을 수정했습니다 – [@bdraco](https://github.com/sponsors/bdraco) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13222](https://github.com/aio-libs/aiohttp/issues/13222).

---

## 3.14.2 (2026-07-20)

### 버그 수정

- [`last_modified`](web_reference.md#aiohttp.web.StreamResponse.last_modified "aiohttp.web.StreamResponse.last_modified")가 소수 초가 있는 [`datetime.datetime`](../python/library/datetime.md#datetime.datetime "(in Python v3.15)")을 내림하던 문제를 수정했습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#5303](https://github.com/aio-libs/aiohttp/issues/5303).
- 첫 번째 조회가 실패하면 `AI_ADDRCONFIG` 없이 폴백하도록 Windows에서의 `localhost` 확인을 수정하여, 활성 네트워크가 없어도 `localhost`가 계속 작동합니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#5357](https://github.com/aio-libs/aiohttp/issues/5357).
- [**RFC 9110 Section 8.6**](https://datatracker.ietf.org/doc/html/rfc9110.html#section-8.6)에 따른 메인 요청 파서의 엄격성과 일치하도록, `Content-Length` 헤더가 단순한 숫자의 나열이 아닌(예: `+5`, `-1`, `1_0`) 멀티파트 본문 파트를 거부합니다 – [@dxbjavid](https://github.com/sponsors/dxbjavid) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12794](https://github.com/aio-libs/aiohttp/issues/12794).
- 시작 중에 앱이 실패하면 `GunicornWebWorker`가 끝없이 다시 로드하던 문제를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12879](https://github.com/aio-libs/aiohttp/issues/12879).
- 요청 메서드의 일관되지 않은 대소문자 구분을 일부 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12931](https://github.com/aio-libs/aiohttp/issues/12931).
- 헤더 매개변수의 값이 비어 있을 때(예: `filename=`) `parse_content_disposition`에서 발생하던 `IndexError: string index out of range`를 수정했습니다. – [@JSap0914](https://github.com/sponsors/JSap0914) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12948](https://github.com/aio-libs/aiohttp/issues/12948).
- keep-alive 연결이 풀에 반환된 후에 `sock_read` 타임아웃이 다시 설정되던 문제를 수정했습니다. 유휴 상태의 풀링된 연결에 보류 중인 읽기 타임아웃이 남았다가 발동하여 연결을 오염시킬 수 있었고, 그 결과 해당 연결을 재사용하는 다음 요청이 [`aiohttp.SocketTimeoutError`](client_reference.md#aiohttp.SocketTimeoutError "aiohttp.SocketTimeoutError")로 즉시 실패했습니다. 이제 읽기 타임아웃은 실제로 일시 정지되었던 트랜스포트를 재개할 때만 다시 예약됩니다 – [@daragok](https://github.com/sponsors/daragok) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12953](https://github.com/aio-libs/aiohttp/issues/12953), [#12954](https://github.com/aio-libs/aiohttp/issues/12954).
- `permessage-deflate`가 협상되지 않았을 때도 클라이언트가 프레임의 압축을 해제하던 문제를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12976](https://github.com/aio-libs/aiohttp/issues/12976).
- 도메인이 비어 있을 때 `DigestAuthMiddleware`가 `IndexError`를 발생시키던 문제를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12983](https://github.com/aio-libs/aiohttp/issues/12983).
- `WWW-Authenticate` 응답이 둘 이상의 인증 스킴을 제시할 때 [`DigestAuthMiddleware`](client_reference.md#aiohttp.DigestAuthMiddleware "aiohttp.DigestAuthMiddleware")가 `Digest` 챌린지를 손상시키던 문제를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12984](https://github.com/aio-libs/aiohttp/issues/12984).
- 예외 발생 후 클라이언트가 깔끔하게 닫히지 않던 문제를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12985](https://github.com/aio-libs/aiohttp/issues/12985).
- 제어 프레임이 조각화된 웹소켓 메시지를 깨뜨리던 문제를 수정했습니다 – [@arshsmith1](https://github.com/sponsors/arshsmith1) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12988](https://github.com/aio-libs/aiohttp/issues/12988).
- disposition 타입 주위에 선택적 공백(OWS)이 포함된(예: `"form-data ; name=\"field\""`), 그 외에는 유효한 `Content-Disposition` 헤더 값을 `parse_content_disposition`이 거부하던 문제를 수정했습니다. 이제 매개변수 키가 이미 처리되는 방식과 일관되게, 토큰 유효성 검사 전에 disposition 타입의 공백을 제거합니다 – [@JSap0914](https://github.com/sponsors/JSap0914) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12996](https://github.com/aio-libs/aiohttp/issues/12996).
- 순수 Python HTTP 파서의 [`IndexError`](../python/builtins/exceptions.md#IndexError "(in Python v3.15)")를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13001](https://github.com/aio-libs/aiohttp/issues/13001).
- Content-Disposition의 선택적 공백 파싱을 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13002](https://github.com/aio-libs/aiohttp/issues/13002).
- 거부된 웹소켓 업그레이드에서 요청 본문을 읽지 않던 문제를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13016](https://github.com/aio-libs/aiohttp/issues/13016).
- 멀티파트 파트가 알 수 없는 문자 집합의 확장 매개변수를 제공할 때 `Content-Disposition` 파싱에서 [`LookupError`](../python/builtins/exceptions.md#LookupError "(in Python v3.15)")(및 보호되지 않은 [`UnicodeDecodeError`](../python/builtins/exceptions.md#UnicodeDecodeError "(in Python v3.15)"))가 빠져나가던 문제를 수정했습니다 – [@arshsmith1](https://github.com/sponsors/arshsmith1) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13042](https://github.com/aio-libs/aiohttp/issues/13042).
- 다이제스트 인증 미들웨어의 `escape_quotes`가 백슬래시를 이스케이프하지 않아, 백슬래시가 포함된 `WWW-Authenticate` 챌린지 값이 생성된 `Authorization` 헤더의 따옴표 문자열을 벗어날 수 있던 문제를 수정했습니다 – [@dxbjavid](https://github.com/sponsors/dxbjavid) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13054](https://github.com/aio-libs/aiohttp/issues/13054).
- Python 파서가 요청 줄의 단독 `LF`를 거부하지 않던 문제를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13136](https://github.com/aio-libs/aiohttp/issues/13136).
- 쿼리가 비어 있는 origin 형식 요청 대상(예: `/path?#frag`)에서 C HTTP 파서가 프래그먼트를 쿼리 문자열에 합쳐 순수 Python 파서와 달라지던 문제를 수정했습니다 – [@GiulioDER](https://github.com/sponsors/GiulioDER) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13171](https://github.com/aio-libs/aiohttp/issues/13171).
- C 파서가 `QUERY` 같은 최신 HTTP 메서드를 `<unknown>`으로 보고하던 문제를 수정했습니다. 메서드 테이블은 이제 수동으로 관리하는 개수 대신 벤더링된 llhttp에서 도출됩니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#13174](https://github.com/aio-libs/aiohttp/issues/13174).

### 패키징 업데이트 및 다운스트림을 위한 참고 사항

- `llhttp`를 v9.4.2로 업그레이드했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12956](https://github.com/aio-libs/aiohttp/issues/12956).

### 기여자 대상 변경

- 보안 취약점 처리와 공급망, 계정, CI/인프라 침해를 다루는, 사고 대응 및 재현 코드의 안전한 실행에 관한 관리자 문서를 추가했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12914](https://github.com/aio-libs/aiohttp/issues/12914).

---

## 3.14.1 (2026-06-07)

### 버그 수정

- DNS 확인이 진행 중일 때 커넥터를 닫으면 [`ClientConnectionError`](client_reference.md#aiohttp.ClientConnectionError "aiohttp.ClientConnectionError") 대신 [`AttributeError`](../python/builtins/exceptions.md#AttributeError "(in Python v3.15)")가 발생할 수 있던 [`TCPConnector`](client_reference.md#aiohttp.TCPConnector "aiohttp.TCPConnector")의 경쟁 조건을 수정했습니다 – [@goingforstudying-ctrl](https://github.com/sponsors/goingforstudying-ctrl) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12497](https://github.com/aio-libs/aiohttp/issues/12497).
- `CancelledError`가 연결을 닫지 않던 문제를 수정했습니다 – [@aiolibsbot](https://github.com/sponsors/aiolibsbot) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12795](https://github.com/aio-libs/aiohttp/issues/12795).
- 웹소켓 파서의 일부 검사를 강화했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12817](https://github.com/aio-libs/aiohttp/issues/12817).
- [`CookieJar`](client_reference.md#aiohttp.CookieJar "aiohttp.CookieJar")를 [`save()`](client_reference.md#aiohttp.CookieJar.save "aiohttp.CookieJar.save")로 저장하고 [`load()`](client_reference.md#aiohttp.CookieJar.load "aiohttp.CookieJar.load")로 다시 로드할 때 쿠키의 호스트 전용 플래그가 사라지던 문제를 수정하여, `Domain` 어트리뷰트 없이 설정된 쿠키는 다시 로드한 후에도 이를 설정한 정확한 호스트로 다시 한정됩니다. 절대 만료 기한도 이제 저장되므로, 다시 로드된 쿠키는 로드 시점부터 다시 계산되는 대신 원래의 수명을 유지합니다. [`load()`](client_reference.md#aiohttp.CookieJar.load "aiohttp.CookieJar.load")는 이제 이전 상태에 병합하는 대신 jar의 내용을 교체하며, 로드된 쿠키는 [`update_cookies()`](client_reference.md#aiohttp.CookieJar.update_cookies "aiohttp.CookieJar.update_cookies")와 같은 수락 규칙을 거치므로, IP 주소 호스트의 쿠키는 `unsafe=True` 없이 생성된 jar에 로드될 때 제외됩니다 – [@bdraco](https://github.com/sponsors/bdraco) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12824](https://github.com/aio-libs/aiohttp/issues/12824).
- [`DigestAuthMiddleware`](client_reference.md#aiohttp.DigestAuthMiddleware "aiohttp.DigestAuthMiddleware") 자격 증명의 범위를 처리하는 첫 번째 요청의 출처로 한정하여, 다른 출처로의 리디렉션이 더 이상 설정된 자격 증명으로 계산된 다이제스트 응답을 유발하지 않습니다. 다른 출처의 챌린지에는 그 출처가 RFC 7616 `domain` 지시문을 통해 기준 출처가 알린 보호 공간에 속할 때만 응답합니다 – [@bdraco](https://github.com/sponsors/bdraco) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12825](https://github.com/aio-libs/aiohttp/issues/12825).
- 여러 번의 읽기로 나뉜 요청 대상이나 응답 사유 문구에 C HTTP 파서가 `max_line_size`를 적용하지 않던 문제를 수정했습니다. 각 조각을 개별적으로 검사했기 때문에 누적된 줄이 `LineTooLong`을 발생시키지 않고 한도를 초과할 수 있었습니다. 이제 순수 Python 파서와 일치하게 누적된 길이를 검사합니다 – [@bdraco](https://github.com/sponsors/bdraco) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12826](https://github.com/aio-libs/aiohttp/issues/12826).
- `2130706433`, `017700000001`, `127.1`과 같은 레거시 비정규 숫자 IPv4 호스트 형식을 [`InvalidUrlClientError`](client_reference.md#aiohttp.InvalidUrlClientError "aiohttp.InvalidUrlClientError")로 거부하도록 [`TCPConnector`](client_reference.md#aiohttp.TCPConnector "aiohttp.TCPConnector")를 변경했습니다. 이제 정규 점 구분 4자리(dotted-quad) IPv4 리터럴만 IP 주소 리터럴로 취급되며, 다른 모든 호스트는 설정된 리졸버를 거칩니다 – [@bdraco](https://github.com/sponsors/bdraco) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12827](https://github.com/aio-libs/aiohttp/issues/12827).
- [`readany()`](streams.md#aiohttp.StreamReader.readany "aiohttp.StreamReader.readany")와 [`read_nowait()`](streams.md#aiohttp.StreamReader.read_nowait "aiohttp.StreamReader.read_nowait")가 호출 중에 버퍼로 다시 공급된 데이터(하한 워터마크 아래로 비워지면서 읽기가 재개될 때)를 하나의 무제한 [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")로 결합하던 문제를 수정했습니다. 이제 호출은 시작 시점에 버퍼링되어 있던 청크만 반환하므로, 읽지 않은 자동 압축 해제 요청 본문을 비우는 작업이 읽기 버퍼에 의해 제한됩니다 – [@bdraco](https://github.com/sponsors/bdraco) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12828](https://github.com/aio-libs/aiohttp/issues/12828).
- 서버에서 연결당 버퍼링되는, 파싱되었지만 처리되지 않은 파이프라인 HTTP/1 요청의 수를 제한했습니다. 큐가 내부 한도에 도달하면 파서가 내보내기를 멈추고 트랜스포트가 일시 정지되며, 요청 핸들러가 큐를 비우면 재개되므로, 하나의 핸들러를 계속 바쁘게 만드는 클라이언트가 더 이상 파이프라인 요청을 무제한으로 쌓을 수 없습니다 – [@bdraco](https://github.com/sponsors/bdraco) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12830](https://github.com/aio-libs/aiohttp/issues/12830).
- 응답 도중에 클라이언트의 연결이 끊기는 경우처럼 본문 쓰기가 오류나 취소로 중단될 때 `aiohttp.web.Response.write_eof()`가 `Payload.close()`를 건너뛰던 문제를 수정했습니다. 페이로드 닫기 훅이 이제 `finally`에서 실행되므로 `Payload` 본문은 항상 리소스를 해제합니다 – [@bdraco](https://github.com/sponsors/bdraco) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12831](https://github.com/aio-libs/aiohttp/issues/12831).
- 전체 줄이 한 번의 읽기로 도착했을 때 순수 Python HTTP 파서가 청크 크기 줄에 `max_line_size`를 적용하지 않던 문제를 수정했습니다. 이 한도는 여러 읽기로 나뉜 청크 크기 메타데이터에만 적용되었습니다. 이제 나뉜 줄의 동작과 일치하게 완전한 줄의 경우도 검사합니다 – [@bdraco](https://github.com/sponsors/bdraco) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12832](https://github.com/aio-libs/aiohttp/issues/12832).
- [`TCPConnector`](client_reference.md#aiohttp.TCPConnector "aiohttp.TCPConnector") 연결 풀 키에 요청별 `server_hostname` 재정의를 포함하여, 풀링된 TLS 연결이 `server_hostname`을 다른 값으로 설정한 요청에 더 이상 재사용되지 않습니다 – [@bdraco](https://github.com/sponsors/bdraco) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12835](https://github.com/aio-libs/aiohttp/issues/12835).

---

## 3.14.0 (2026-06-01)

새 웹사이트가 생겼습니다! <https://aio-libs.org> 앞으로 작업할 내용에 대해 더 알아보려면 뉴스 피드를 구독하십시오.

### 새 기능

- `AppKey`가 `Application`에 대해 하는 것과 같은 방식으로 요청 및 응답 컨텍스트 저장소의 정적 타입 검사를 가능하게 하는 `RequestKey`와 `ResponseKey` 클래스를 추가했습니다 – [@gsoldatov](https://github.com/sponsors/gsoldatov) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11766](https://github.com/aio-libs/aiohttp/issues/11766).
- HTTP 기본 인증 자격 증명을 인코딩하기 위한 [`encode_basic_auth()`](client_reference.md#aiohttp.encode_basic_auth "aiohttp.encode_basic_auth")를 추가했습니다. 이제 사용 중단된 [`BasicAuth`](client_reference.md#aiohttp.BasicAuth "aiohttp.BasicAuth")를 대체합니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12499](https://github.com/aio-libs/aiohttp/issues/12499).
- 정리 컨텍스트에 비동기 컨텍스트 관리자를 받기 시작했습니다. yield를 한 번 하는 레거시 asynchronous generator 정리 컨텍스트도 계속 지원됩니다. 비동기 컨텍스트 관리자는 시작 시 진입하고 정리 중에 종료되도록 내부적으로 조정됩니다.

  – [@MannXo](https://github.com/sponsors/MannXo) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11681](https://github.com/aio-libs/aiohttp/issues/11681).
- 저장된 쿠키를 전체 어트리뷰트와 함께 노출하는 읽기 전용 프로퍼티 [`cookies`](client_reference.md#aiohttp.CookieJar.cookies "aiohttp.CookieJar.cookies")와 [`host_only_cookies`](client_reference.md#aiohttp.CookieJar.host_only_cookies "aiohttp.CookieJar.host_only_cookies")를 [`CookieJar`](client_reference.md#aiohttp.CookieJar "aiohttp.CookieJar")에 추가했습니다 – [@Br1an67](https://github.com/sponsors/Br1an67) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#3951](https://github.com/aio-libs/aiohttp/issues/3951).
- [`TCPSite`](web_reference.md#aiohttp.web.TCPSite "aiohttp.web.TCPSite")의 동적 포트 할당을 위한 접근자 [`port`](web_reference.md#aiohttp.web.TCPSite.port "aiohttp.web.TCPSite.port")를 추가했습니다 – [@twhittock-disguise](https://github.com/sponsors/twhittock-disguise) 및 [@rodrigobnogueira](https://github.com/sponsors/rodrigobnogueira) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10665](https://github.com/aio-libs/aiohttp/issues/10665).
- 웹소켓 TEXT 메시지를 디코딩된 문자열 대신 원시 바이트로 받기 위한 `decode_text` 매개변수를 [`ws_connect()`](client_reference.md#aiohttp.ClientSession.ws_connect "aiohttp.ClientSession.ws_connect")와 [`WebSocketResponse`](web_reference.md#aiohttp.web.WebSocketResponse "aiohttp.web.WebSocketResponse")에 추가하여, `orjson` 같은 고성능 JSON 파서와 직접 사용할 수 있게 했습니다 – [@bdraco](https://github.com/sponsors/bdraco) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11763](https://github.com/aio-libs/aiohttp/issues/11763), [#11764](https://github.com/aio-libs/aiohttp/issues/11764).
- 파서/압축 해제 코드를 대규모로 개편했습니다.

  3.13의 zip 폭탄 보안 수정은 유효성과 관계없이 고도로 압축된 페이로드의 압축 해제를 중단시켰습니다. 이제 aiohttp는 이러한 페이로드를 256+ KiB의 청크 단위로 압축 해제하여 안전하게 압축을 해제할 수 있습니다.

  – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11966](https://github.com/aio-libs/aiohttp/issues/11966).
- 바이트를 반환하는 JSON 직렬화기를 위한 명시적 API를 추가했습니다: `JSONBytesEncoder` 타입, `JsonBytesPayload`, [`json_bytes_response()`](web_reference.md#aiohttp.web.json_bytes_response "aiohttp.web.json_bytes_response"), [`send_json_bytes()`](web_reference.md#aiohttp.web.WebSocketResponse.send_json_bytes "aiohttp.web.WebSocketResponse.send_json_bytes") 및 [`send_json_bytes()`](client_reference.md#aiohttp.ClientWebSocketResponse.send_json_bytes "aiohttp.ClientWebSocketResponse.send_json_bytes") 메서드, 그리고 [`ClientSession`](client_reference.md#aiohttp.ClientSession "aiohttp.ClientSession")의 `json_serialize_bytes` 매개변수 – [@kevinpark1217](https://github.com/sponsors/kevinpark1217) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11989](https://github.com/aio-libs/aiohttp/issues/11989).
- `ClientResponse.output_size`와 `ClientResponse.upload_complete`를 추가했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12452](https://github.com/aio-libs/aiohttp/issues/12452).

### 버그 수정

- 연결된 gzip/deflate 스트림을 압축 해제할 때 `ZLibDecompressor`가 첫 번째 멤버 이후의 데이터를 조용히 누락시키던 문제를 수정했습니다. 이제 이후의 각 멤버는 새로운 압축 해제기로 전달되며, 이는 ZSTD 다중 프레임 스트림에 이미 구현된 동작과 일치합니다.

  – [@Ashutosh-177](https://github.com/sponsors/Ashutosh-177) 제공

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#7157](https://github.com/aio-libs/aiohttp/issues/7157).
- HTTP 포트에서 TLS 핸드셰이크 바이트를 받았을 때 표시되는 파서 오류 메시지를 개선했습니다 – [@puneetdixit200](https://github.com/sponsors/puneetdixit200) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10142](https://github.com/aio-libs/aiohttp/issues/10142).
- 본문이 예상되지 않는데 본문이 있는 응답을 C 파서가 거부하지 못하던 문제를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10587](https://github.com/aio-libs/aiohttp/issues/10587).
- 유효한 Host 헤더가 없는 HTTP/1.1 요청을 http 파서가 거부하지 않던 문제를 수정했습니다. – [@Cycloctane](https://github.com/sponsors/Cycloctane) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10600](https://github.com/aio-libs/aiohttp/issues/10600).
- HTTP 프록시를 통해 HTTPS 요청을 보낼 때 오해를 일으키는 TLS-in-TLS 경고가 발생하던 문제를 수정했습니다. 이제 경고는 프록시 자체가 HTTPS를 사용할 때만 발생하며, 이는 TLS-in-TLS가 실제로 적용되는 유일한 경우입니다 – [@wavebyrd](https://github.com/sponsors/wavebyrd) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10683](https://github.com/aio-libs/aiohttp/issues/10683).
- 웹소켓 준비 또는 파일 응답 전송 중에 트랜스포트가 `None`일 때(예: 클라이언트가 연결 직후 연결을 끊을 때) 발생하던 `AssertionError`를 수정했습니다. 이제 대신 `ConnectionResetError`가 발생합니다 – [@agners](https://github.com/sponsors/agners) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11761](https://github.com/aio-libs/aiohttp/issues/11761).
- 세션의 쿠키 jar에 `unsafe=True`가 설정되어 있고 대상 URL이 IP 주소를 사용할 때 개별 요청에 전달된 임시 쿠키가 전송되지 않던 문제를, 세션의 쿠키 jar에서 임시 쿠키 jar로 `unsafe` 설정을 복사하여 수정했습니다 – [@Krishnachaitanyakc](https://github.com/sponsors/Krishnachaitanyakc) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12011](https://github.com/aio-libs/aiohttp/issues/12011).
- 큰 프레임을 수신하는 동안 잘못된 ping/pong 타임아웃이 발생하지 않도록 데이터가 들어오면 웹소켓 하트비트 타이머를 재설정합니다 – [@hoffmang9](https://github.com/sponsors/hoffmang9) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12030](https://github.com/aio-libs/aiohttp/issues/12030).
- [`save()`](client_reference.md#aiohttp.CookieJar.save "aiohttp.CookieJar.save")가 JSON 형식을 사용하도록 전환하고, [`load()`](client_reference.md#aiohttp.CookieJar.load "aiohttp.CookieJar.load")가 먼저 JSON을 시도한 다음 제한된 pickle 언피클러로 폴백하도록 전환했습니다 – [@YuvalElbar6](https://github.com/sponsors/YuvalElbar6) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12091](https://github.com/aio-libs/aiohttp/issues/12091).
- 이미 소비되어 되감을 수 없는 요청 본문이 있는 리디렉션이 빈 본문을 조용히 보내는 대신 [`aiohttp.ClientPayloadError`](client_reference.md#aiohttp.ClientPayloadError "aiohttp.ClientPayloadError")를 발생시키도록 수정했습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12195](https://github.com/aio-libs/aiohttp/issues/12195).
- 서버가 응답을 여러 zstd 프레임으로 보낼 때 zstd 압축 해제가 `ClientPayloadError`로 실패하던 문제를 수정했습니다 – [@josu-moreno](https://github.com/sponsors/josu-moreno) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12234](https://github.com/aio-libs/aiohttp/issues/12234).
- 백프레셔 중에 연결이 끊길 때 불필요하게 발생하던 `Future exception was never retrieved` 경고를 수정했습니다 – [@availov](https://github.com/sponsors/availov) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12281](https://github.com/aio-libs/aiohttp/issues/12281).
- `Cookiejar.save()`는 이제 다른 사용자가 읽지 못하도록 더 잘 보호하기 위해 `0x600` 권한을 사용합니다 – [@digiscrypt](https://github.com/sponsors/digiscrypt) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12312](https://github.com/aio-libs/aiohttp/issues/12312).
- [**CVE 2026-3644**](https://www.cve.org/CVERecord?id=CVE-2026-3644) 패치가 적용된 CPython 빌드에서 ASCII 제어 문자가 포함된 쿠키를 받을 때 쿠키 파서에서 발생하던 크래시([`CookieError`](../python/library/http.cookies.md#http.cookies.CookieError "(in Python v3.15)"))를 수정했습니다. 파서는 이제 예외를 전파하는 대신 값에 제어 문자가 포함된 쿠키를 매끄럽게 건너뜁니다 – [@rodrigobnogueira](https://github.com/sponsors/rodrigobnogueira) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12395](https://github.com/aio-libs/aiohttp/issues/12395).
- 경로나 쿼리 문자열에 퍼센트 인코딩된 예약 문자가 포함된 요청에서 다이제스트 인증이 실패하던 문제를 수정했습니다. 다이제스트 서명은 이제 디코딩된 형태 대신 실제로 전송되는 인코딩된 요청 대상을 사용합니다 – [@bdraco](https://github.com/sponsors/bdraco) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12436](https://github.com/aio-libs/aiohttp/issues/12436).
- 애플리케이션 시작 중에(예: `cleanup_ctx`나 `on_startup` 내부에서) 예외가 발생하면 [`aiohttp.web.run_app()`](web_reference.md#aiohttp.web.run_app "aiohttp.web.run_app")이 안쪽 트레이스백 프레임을 잃던 문제를 수정했습니다. 3.10.6부터의 회귀입니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12493](https://github.com/aio-libs/aiohttp/issues/12493).
- 교차 출처 리디렉션에서 요청별 `cookies`가 제거되지 않던 문제를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12550](https://github.com/aio-libs/aiohttp/issues/12550).
- 멀티파트/페이로드 헤더에 유효하지 않은 바이트가 허용되던 문제를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12719](https://github.com/aio-libs/aiohttp/issues/12719).
- [`add_field()`](client_reference.md#aiohttp.FormData.add_field "aiohttp.FormData.add_field")가 `name`과 `filename`에 유효하지 않은 바이트를 허용하던 문제를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12721](https://github.com/aio-libs/aiohttp/issues/12721).
- 헤더에 notupgrade 같은 값이 포함되어 있을 때 웹소켓 업그레이드가 일어나던 문제를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12723](https://github.com/aio-libs/aiohttp/issues/12723).

### 사용 중단(다음 메이저 릴리스에서 제거)

- [`BasicAuth`](client_reference.md#aiohttp.BasicAuth "aiohttp.BasicAuth")와 `auth` / `proxy_auth` 매개변수를 사용 중단했습니다. 이들은 aiohttp 4.0에서 제거됩니다. 대신 새로운 [`encode_basic_auth()`](client_reference.md#aiohttp.encode_basic_auth "aiohttp.encode_basic_auth") 헬퍼를 `headers={"Authorization": ...}`(프록시의 경우 `proxy_headers={"Proxy-Authorization": ...}`)와 함께 사용하십시오. `encode_basic_auth()`의 기본값은 latin1이 아니라 utf-8이라는 점에 유의하십시오 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12499](https://github.com/aio-libs/aiohttp/issues/12499).
- `aiohttp.pytest_plugin`에 사용 중단 경고를 추가했습니다. `pytest-aiohttp`로 전환하십시오 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10785](https://github.com/aio-libs/aiohttp/issues/10785).

### 제거 및 하위 호환되지 않는 호환성 파괴 변경

- [`aiohttp.web.BaseRequest.host`](web_reference.md#aiohttp.web.BaseRequest.host "aiohttp.web.BaseRequest.host")의 폴백으로 [`socket.getfqdn()`](../python/library/socket.md#socket.getfqdn "(in Python v3.15)")을 호출하는 것을 중단했습니다. [`socket.getfqdn()`](../python/library/socket.md#socket.getfqdn "(in Python v3.15)")은 이벤트 루프 스레드에서 블로킹 역방향 DNS 확인을 수행하여, 시스템 리졸버가 느릴 때 워커를 수 초 동안 정체시킬 수 있으며, `Host` 헤더를 생략한 HTTP/1.0 요청으로 원격에서 유발될 수 있었습니다. `Host` 헤더가 없을 때의 폴백은 이제 요청이 도착한 로컬 소켓 주소(트랜스포트의 `sockname`)이며, 사용 가능한 트랜스포트 정보가 없으면 빈 문자열입니다. FQDN이 반환되는 것에 의존하던 코드는 이제 이벤트 루프 밖에서 [`socket.getfqdn()`](../python/library/socket.md#socket.getfqdn "(in Python v3.15)")으로부터 직접 읽어야 합니다 – [@bdraco](https://github.com/sponsors/bdraco) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9308](https://github.com/aio-libs/aiohttp/issues/9308), [#12597](https://github.com/aio-libs/aiohttp/issues/12597).
- Python 3.9 지원을 중단했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11601](https://github.com/aio-libs/aiohttp/issues/11601).
- 상태 줄, 헤더 필드 이름, 필드 값에서 [**RFC 9110 Section 5.5**](https://datatracker.ietf.org/doc/html/rfc9110.html#section-5.5)와 [**RFC 9112 Section 4**](https://datatracker.ietf.org/doc/html/rfc9112.html#section-4)가 금지하는 모든 ASCII 제어 문자(`0x00`-`0x08`, `0x0A`-`0x1F`, `0x7F`)를 거부하도록 발신 헤더 직렬화를 강화했습니다. 이전에는 CR, LF, NUL만 거부되었습니다. HTAB(`0x09`)은 필드 값에서 계속 허용됩니다. 발신 헤더에 제어 문자를 그대로 넣던 애플리케이션은 이제 RFC를 준수하지 않는 바이트를 내보내는 대신 [`ValueError`](../python/builtins/exceptions.md#ValueError "(in Python v3.15)")를 발생시킵니다 – [@rodrigobnogueira](https://github.com/sponsors/rodrigobnogueira) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12689](https://github.com/aio-libs/aiohttp/issues/12689).

### 문서 개선

- 클라이언트 빠른 시작 문서에서 사용 중단된 `ujson` 라이브러리를 `orjson`으로 교체했습니다. `ujson`은 유지 관리 전용 모드로 전환되었으며, `orjson`이 권장되는 대안입니다. – [@indoor47](https://github.com/sponsors/indoor47) 제공

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10795](https://github.com/aio-libs/aiohttp/issues/10795).
- Sphinx 문서에 [위협 모델](threat_model.md)을 추가했습니다 – [@omkar-334](https://github.com/sponsors/omkar-334) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12549](https://github.com/aio-libs/aiohttp/issues/12549).
- 서드파티 목록에서 보관되거나 사용 중단된 저장소를 제거했습니다 – [@Polandia94](https://github.com/sponsors/Polandia94) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12726](https://github.com/aio-libs/aiohttp/issues/12726).
- 서드파티 라이브러리 목록에 `aiointercept`를 추가했습니다 – [@Polandia94](https://github.com/sponsors/Polandia94) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12727](https://github.com/aio-libs/aiohttp/issues/12727).

### 패키징 업데이트 및 다운스트림을 위한 참고 사항

- Android 및 iOS 플랫폼용 휠을 추가했습니다 – [@timrid](https://github.com/sponsors/timrid) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11750](https://github.com/aio-libs/aiohttp/issues/11750).
- `build_ext.parallel`의 기본값을 `os.cpu_count()`로 설정하여 Cython 확장 컴파일을 병렬화했으므로, 각 모듈의 `gcc` 호출이 이제 한 번에 하나씩이 아니라 동시에 실행됩니다 – [@bdraco](https://github.com/sponsors/bdraco) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12576](https://github.com/aio-libs/aiohttp/issues/12576).
- 벤더링된 llhttp를 Github의 SBOM에 제출했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12678](https://github.com/aio-libs/aiohttp/issues/12678).
- `llhttp`를 v9.4.1로 업데이트했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12681](https://github.com/aio-libs/aiohttp/issues/12681).

### 기여자 대상 변경

- 커버리지 도구는 이제 자동으로 탐색되는 새로운 네이티브 `.coveragerc.toml` 파일을 사용하여 설정됩니다 – [@webknjaz](https://github.com/sponsors/webknjaz) 제공.

  또한 Python 3.14에서 기본값인 `sysmon` 추적기의 성능 문제를 우회하는 `ctrace` 코어를 사용하도록 설정되어 있습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11826](https://github.com/aio-libs/aiohttp/issues/11826).
- `autobahn` 테스트를 수정하고 재작업했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12173](https://github.com/aio-libs/aiohttp/issues/12173).
- Cython 커버리지를 측정하는 CI 작업을 추가했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12349](https://github.com/aio-libs/aiohttp/issues/12349).
- 로컬 개발을 쉽게 하기 위해 `coverage`와 `xdist`를 기본적으로 비활성화했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12364](https://github.com/aio-libs/aiohttp/issues/12364).
- 린팅 의존성 집합에서 Python 3.14에 backports.zstd를 설치하지 않도록 했습니다 – [@seifertm](https://github.com/sponsors/seifertm) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12406](https://github.com/aio-libs/aiohttp/issues/12406).
- 작업이 타임아웃에 도달했을 때 가장 느린 테스트가 보고되도록 벤치마크 CI 실행에 `--durations=30`을 추가했습니다 – [@aiolibsbot](https://github.com/sponsors/aiolibsbot) 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12562](https://github.com/aio-libs/aiohttp/issues/12562).
- 내부 미들웨어 요청에 `localhost`를 하드코딩해 불안정하던 `test_middleware_uses_session_avoids_recursion_with_*` 테스트 두 개를 수정했습니다. 이제 바인딩된 서버 URL을 대상으로 하므로 Windows 러너에서 happy eyeballs가 바인딩되지 않은 주소를 고를 수 없습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12571](https://github.com/aio-libs/aiohttp/issues/12571).
- `isal` 테스트 의존성을 CPython으로 한정했습니다. `isal` 1.8.0부터 PyPy 휠을 배포하지 않으며, 소스 빌드에는 CI 러너에 없는 `nasm`이 필요하기 때문입니다. `parametrize_zlib_backend` 픽스처는 이미 `pytest.importorskip`을 호출하므로, PyPy는 추가 변경 없이 `zlib`와 `zlib_ng` 백엔드를 계속 시험합니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12589](https://github.com/aio-libs/aiohttp/issues/12589).
- 반환하기 전에 테스트의 TCP 커넥터에서 SSL 종료를 중단하도록 하여 불안정하던 `test_tcp_connector_fingerprint_ok`를 수정했습니다. CI 작업 중 하나에서 정상적인 TLS 닫기가 가끔 테스트 이벤트 루프보다 오래 지속되었고, 그러면 정리 단계의 `gc.collect()`가 아직 열려 있는 전송을 `PytestUnraisableExceptionWarning`으로 드러냈습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12592](https://github.com/aio-libs/aiohttp/issues/12592).
- `cibuildwheel` 빌드 프런트엔드를 `build[uv]`로 전환했습니다. 이에 따라 휠 매트릭스의 모든 빌드 격리 가상 환경을 `uv`가 준비하며, ABI별 `pip` 의존성 해석이 대략 1초도 걸리지 않는 `uv` 해석으로 대체됩니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12595](https://github.com/aio-libs/aiohttp/issues/12595).
- 불안정하던 `test_handler_returns_not_response`와 `test_handler_returns_none`을 수정했습니다. `loop.set_debug(True)`를 새 `loop_debug_mode` 픽스처를 거쳐 호출하며, 이 픽스처는 `aiohttp_client` 픽스처가 마무리되기 전에 디버그 모드를 끕니다. 정리 단계 내내 디버그를 켜 두면 PyPy 3.11의 asyncio 느린 콜백 로거가 커넥터를 닫는 동안 `Task.__repr__`로 들어가 거짓 `RuntimeWarning: coroutine was never awaited`를 드러냈습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12603](https://github.com/aio-libs/aiohttp/issues/12603).
- 가장 느린 단위 테스트 몇 개의 실행 시간을 시험 대상은 바꾸지 않고 줄였습니다(압축 해제 크기 제한 페이로드를 64 MiB에서 2 MiB로, `test_chunk_splits_after_pause` 청크 수를 50000에서 20000으로, `test_set_cookies_max_age`의 대기를 2초에서 1.1초로) – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12606](https://github.com/aio-libs/aiohttp/issues/12606).
- `pytest-timeout`을 통해 테스트마다 기본 120초 타임아웃을 추가했습니다. 이로써 멈춘 테스트가 [#12619](https://github.com/aio-libs/aiohttp/pull/12619)에서 추가된 작업 수준 타임아웃에 가려지지 않고 CI 출력에 이름으로 나타납니다. `autobahn`과 벤치마크 작업은 `--timeout=0`으로 이를 적용하지 않습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12624](https://github.com/aio-libs/aiohttp/issues/12624).
- CI의 `test`와 `autobahn` 작업에서 인터프리터 설치를 `actions/setup-python`에서 `astral-sh/setup-uv`로 전환했습니다. 이로써 `macos-latest`와 `windows-latest` 러너에서 호스팅된 도구 캐시에 없는 변형(특히 free-threaded `3.14t`)의 `Setup Python` 단계가 40-58초에서 몇 초로 줄었습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12629](https://github.com/aio-libs/aiohttp/issues/12629).
- `Makefile`이 사용하는 `pip` 명령을 `PIP` 변수로 설정할 수 있게 했습니다. 이제 하위 사용자는 예를 들어 `make .develop PIP="uv pip"`를 실행하여 `uv`로 설치할 수 있으며, 우리가 별도의 병렬 타깃을 유지할 필요가 없습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12641](https://github.com/aio-libs/aiohttp/issues/12641).
- 릴리스가 일부 실패한 뒤 `.github/workflows/ci-cd.yml`의 `deploy` 작업을 다시 실행할 수 있게 했습니다. 이제 GitHub Release가 이미 있으면 `Make Release` 단계를 건너뛰고, PyPI 게시 단계는 `skip-existing`을 사용하므로 이전 시도에서 이미 업로드된 배포 파일이 재시도를 깨뜨리지 않습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12651](https://github.com/aio-libs/aiohttp/issues/12651).
- armv7l 휠 빌드를 GitHub가 호스팅하는 ARM 러너로 전환했습니다. 32비트 ARM 빌드는 여전히 QEMU에서 실행되지만, 이제 호스트가 x86_64가 아닌 aarch64이므로 에뮬레이션 오버헤드가 크게 줄어듭니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12655](https://github.com/aio-libs/aiohttp/issues/12655).

### 기타 내부 변경

- PyPI에 올리는 휠에 win_arm64를 추가했습니다 – [@AraHaan](https://github.com/sponsors/AraHaan)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11937](https://github.com/aio-libs/aiohttp/issues/11937).
- HTTP 파서에 `cdef` 타입 선언을 추가하고 업그레이드 확인을 인라인으로 옮겼습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12321](https://github.com/aio-libs/aiohttp/issues/12321).
- 압축된 페이로드가 기본적으로 비동기로 처리되도록 `zlib_executor_size` 기본값을 변경했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12358](https://github.com/aio-libs/aiohttp/issues/12358).
- 보안에 대한 우리의 입장을 자세히 설명하는 `THREAT_MODEL.md`를 추가했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12512](https://github.com/aio-libs/aiohttp/issues/12512).
- 가장 느린 클라이언트 및 URL 디스패처 벤치마크의 페이로드 크기와 요청 수를 줄여 더 이상 CI 실행 시간의 대부분을 차지하지 않게 했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12569](https://github.com/aio-libs/aiohttp/issues/12569).
- `ContentLengthError` 예외 메시지에 예상 바이트 수와 받은 바이트 수를 모두 포함하도록 개선했습니다. 이 개선으로 응답 본문 크기 불일치를 디버깅할 때 더 나은 진단 정보를 얻을 수 있습니다 – [@bdraco](https://github.com/sponsors/bdraco)님과 [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12753](https://github.com/aio-libs/aiohttp/issues/12753).

---

## 3.13.5 (2026-03-31)

### 버그 수정

- 느슨한 모드(응답 파싱의 기본값)에서 중복 단일 헤더 검사를 건너뛰도록 했습니다. 엄격한 모드(요청 파싱 또는 `-X dev`)에서는 모든 RFC 9110 단일 헤더가 여전히 강제됩니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12302](https://github.com/aio-libs/aiohttp/issues/12302).

---

## 3.13.4 (2026-03-28)

### 새 기능

- 응답에서 읽을 헤더 수를 제한하는 `max_headers` 매개변수를 추가했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11955](https://github.com/aio-libs/aiohttp/issues/11955).
- 캐시 크기를 제한하는 `dns_cache_max_size` 매개변수를 `TCPConnector`에 추가했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12106](https://github.com/aio-libs/aiohttp/issues/12106).

### 버그 수정

- 청크 전송 인코딩의 청크 크기가 실제 데이터 길이와 맞지 않을 때 서버가 무한정 멈추던 문제를 수정했습니다. 이제 서버는 결코 도착하지 않을 데이터를 영원히 기다리는 대신 `TransferEncodingError` 예외를 발생시킵니다 – [@Fridayai700](https://github.com/sponsors/Fridayai700)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10596](https://github.com/aio-libs/aiohttp/issues/10596).
- 액세스 로그 타임스탬프가 일광 절약 시간(DST) 변경을 무시하던 문제를 수정했습니다. 이전 구현은 상수이며 DST 전환을 반영하지 않는 [`time.timezone`](../python/library/time.md#time.timezone "(in Python v3.15)")을 사용했습니다 – [@nightcityblade](https://github.com/sponsors/nightcityblade)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11283](https://github.com/aio-libs/aiohttp/issues/11283).
- Python >=3.14에서 `aiohttp.GunicornWebWorker` 또는 `aiohttp.GunicornUVLoopWebWorker`를 사용할 때 발생하던 `RuntimeError: An event loop is running` 오류를 수정했습니다. – [@Tasssadar](https://github.com/sponsors/Tasssadar)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11701](https://github.com/aio-libs/aiohttp/issues/11701).
- `ClientTimeout(total=0)`으로 TLS 연결을 생성할 때 [`ValueError`](../python/builtins/exceptions.md#ValueError "(in Python v3.15)")가 발생하던 문제를, [`asyncio.loop.start_tls()`](../python/library/asyncio-eventloop.md#asyncio.loop.start_tls "(in Python v3.15)")의 `ssl_handshake_timeout`에 전달하기 전에 `0`을 `None`으로 변환하도록 하여 수정했습니다 – [@veeceey](https://github.com/sponsors/veeceey)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11859](https://github.com/aio-libs/aiohttp/issues/11859).
- 하위 호환성을 위해 [`decode()`](multipart_reference.md#aiohttp.BodyPartReader.decode "aiohttp.BodyPartReader.decode")를 동기 메서드로 복원했습니다. 이 메서드는 3.13.3에서 압축 해제 폭탄 보안 수정의 일부로 의도치 않게 async로 변경되었습니다. 이제 비동기 제너레이터를 사용해 큰 페이로드를 블로킹 없이 압축 해제하는 새 [`decode_iter()`](multipart_reference.md#aiohttp.BodyPartReader.decode_iter "aiohttp.BodyPartReader.decode_iter") 메서드를 사용할 수 있습니다. aiohttp 내부 코드는 보안 보호를 유지하기 위해 비동기 변형을 사용합니다.

  aiohttp 내부 구조에 더 잘 맞도록 멀티파트 처리 청크 크기를 64 KiB에서 256KiB로 변경했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님과 [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11898](https://github.com/aio-libs/aiohttp/issues/11898).
- Python 3.12.7에서만 [`TCPConnector`](client_reference.md#aiohttp.TCPConnector "aiohttp.TCPConnector")에 `enable_cleanup_closed=True`를 전달할 때 잘못 발생하던 [`DeprecationWarning`](../python/builtins/exceptions.md#DeprecationWarning "(in Python v3.15)")을 수정했습니다. – [@Robsdedude](https://github.com/sponsors/Robsdedude)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11972](https://github.com/aio-libs/aiohttp/issues/11972).
- _sendfile_fallback이 요청한 개수를 넘어 읽던 문제를 수정했습니다 – [@bysiber](https://github.com/sponsors/bysiber)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12096](https://github.com/aio-libs/aiohttp/issues/12096).
- 다이제스트 인증이 빈 문자열 값을 가진 챌린지 필드를 누락하던 문제를 수정했습니다 – [@bysiber](https://github.com/sponsors/bysiber)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12097](https://github.com/aio-libs/aiohttp/issues/12097).
- `ClientConnectorCertificateError.os_error`가 더 이상 [`AttributeError`](../python/builtins/exceptions.md#AttributeError "(in Python v3.15)") 예외를 발생시키지 않습니다 – [@themylogin](https://github.com/sponsors/themylogin)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12136](https://github.com/aio-libs/aiohttp/issues/12136).
- 느슨한 응답 파서 동작은 유지하면서 순수 Python 요청 헤더 값 유효성 검사를 RFC 9110의 제어 문자 처리에 맞게 조정하고, Host/헤더 제어 문자 사례에 대한 회귀 테스트를 추가했습니다. – [@rodrigobnogueira](https://github.com/sponsors/rodrigobnogueira)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12231](https://github.com/aio-libs/aiohttp/issues/12231).
- C 확장 HTTP 파서가 순수 Python 파서의 동작과 일치하도록 중복된 단일 헤더(`Host`, `Content-Type`, `Content-Length` 등)를 거부하게 했습니다. 이로써 파서 간 차이를 이용한 호스트 기반 접근 제어 우회 가능성을 막습니다 – [@rodrigobnogueira](https://github.com/sponsors/rodrigobnogueira)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12240](https://github.com/aio-libs/aiohttp/issues/12240).
- keep-alive, close, upgrade 처리를 위해 쉼표로 구분되거나 반복된 `Connection` 헤더 값을 분리하도록 하여 순수 Python HTTP 요청 파서를 C 파서와 일치시켰습니다 – [@rodrigobnogueira](https://github.com/sponsors/rodrigobnogueira)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12249](https://github.com/aio-libs/aiohttp/issues/12249).

### 문서 개선

- `WebSocketResponse.receive()`와 관련 메서드의 [`asyncio.TimeoutError`](../python/library/asyncio-exceptions.md#asyncio.TimeoutError "(in Python v3.15)")를 문서화했습니다 – [@veeceey](https://github.com/sponsors/veeceey)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12042](https://github.com/aio-libs/aiohttp/issues/12042).

### 패키징 업데이트 및 다운스트림을 위한 참고 사항

- llhttp를 3.9.1로 업그레이드했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12069](https://github.com/aio-libs/aiohttp/issues/12069).

### 기여자 대상 변경

- 이제 벤치마크 CI 작업은 업스트림 저장소에서만 실행됩니다 – [@Cycloctane](https://github.com/sponsors/Cycloctane)님 제공.

  이전에는 포크에서 항상 실패했으며, 이 변경으로 수정되었습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11737](https://github.com/aio-libs/aiohttp/issues/11737).
- CI의 변동성을 고려한 적절한 고정 임계값을 사용하여 불안정하던 성능 테스트를 수정했습니다 – [@rodrigobnogueira](https://github.com/sponsors/rodrigobnogueira)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11992](https://github.com/aio-libs/aiohttp/issues/11992).

### 기타 내부 변경

- URL 생성 중 `yarl`이 거부하는 유효하지 않은 문자(`\u0080`)를 사용하여 `test_invalid_idna`가 `idna` 3.11에서 동작하도록 수정했습니다 – [@rodrigobnogueira](https://github.com/sponsors/rodrigobnogueira)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12027](https://github.com/aio-libs/aiohttp/issues/12027).
- Python 3.14 free-threaded 빌드에서 `test_data_file`의 경쟁 상태를 수정했습니다 – [@rodrigobnogueira](https://github.com/sponsors/rodrigobnogueira)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#12170](https://github.com/aio-libs/aiohttp/issues/12170).

---

## 3.13.3 (2026-01-03)

이 릴리스에는 여러 취약점에 대한 수정이 포함되어 있습니다. 가능한 한 빨리 업그레이드하는 것이 좋습니다.

### 버그 수정

- 연결을 재사용할 때 프록시 인증 헤더가 전달되지 않아 407(프록시 인증 필요) 오류가 발생하던 문제를 수정했습니다 – [@GLeurquin](https://github.com/sponsors/GLeurquin)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#2596](https://github.com/aio-libs/aiohttp/issues/2596).
- 빈 본문 파트를 만났을 때 멀티파트 읽기가 실패하던 문제를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11857](https://github.com/aio-libs/aiohttp/issues/11857).
- 컨텍스트에 최초 프레임이 없는데 웹소켓 연속 프레임이 온 경우 파서가 예외를 발생시키지 않던 문제를 수정했습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11862](https://github.com/aio-libs/aiohttp/issues/11862).

### 제거 및 하위 호환되지 않는 호환성 파괴 변경

- `Brotli`와 `brotlicffi`의 최소 버전은 이제 1.2입니다. 이제 압축 해제에는 호출당 기본 최대 출력 크기 32MiB가 적용됩니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11898](https://github.com/aio-libs/aiohttp/issues/11898).

### 패키징 업데이트 및 다운스트림을 위한 참고 사항

- [**PEP 621**](https://peps.python.org/pep-0621/)에 따라 의존성 메타데이터를 `setup.cfg`에서 `pyproject.toml`로 옮겼습니다 – [@cdce8p](https://github.com/sponsors/cdce8p)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11643](https://github.com/aio-libs/aiohttp/issues/11643).

### 기여자 대상 변경

- 사용하지 않는 `update-pre-commit` github action 워크플로를 제거했습니다 – [@Cycloctane](https://github.com/sponsors/Cycloctane)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11689](https://github.com/aio-libs/aiohttp/issues/11689).

### 기타 내부 변경

- 액세스 로깅이 비활성화된 경우 시간 관련 시스템 호출을 줄여 웹 서버 성능을 최적화했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10713](https://github.com/aio-libs/aiohttp/issues/10713).
- 캐시된 로깅 상태에 대한 회귀 테스트를 추가했습니다 – [@meehand](https://github.com/sponsors/meehand)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11778](https://github.com/aio-libs/aiohttp/issues/11778).

---

## 3.13.2 (2025-10-28)

### 버그 수정

- 이스케이프되지 않은 따옴표가 있는 Google의 `g_state` 쿠키처럼 정규식 유효성 검사에 실패하는 잘못된 형식의 쿠키를 만났을 때도 쿠키 파서가 이후 쿠키를 계속 파싱하도록 수정했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11632](https://github.com/aio-libs/aiohttp/issues/11632).
- [`NETRC`](glossary.md#envvar-NETRC) 환경 변수가 설정되지 않았을 때 기본 위치인 `~/.netrc`(Windows에서는 `~/_netrc`)에서 netrc 자격 증명을 불러오는 동작을 수정했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11713](https://github.com/aio-libs/aiohttp/issues/11713), [#11714](https://github.com/aio-libs/aiohttp/issues/11714).
- 압축된 웹소켓 전송이 취소에 안전하도록 수정했습니다. 이제 압축기 상태 손상을 막기 위해 압축하는 동안 태스크가 보호됩니다. 이로써 전송 작업이 취소되더라도 상태를 가진 압축기가 일관성을 유지합니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11725](https://github.com/aio-libs/aiohttp/issues/11725).

---

## 3.13.1 (2025-10-17)

### 새 기능

- `AppRunner`의 설정 옵션을 `run_app()`에서도 사용할 수 있게 했습니다 – [@Cycloctane](https://github.com/sponsors/Cycloctane)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11633](https://github.com/aio-libs/aiohttp/issues/11633).

### 버그 수정

- Python <3.14에서 backports.zstd로 전환하고, 청크로 나뉜 zstd 스트림의 zstd 압축 해제를 수정했습니다 – [@ZhaoMJ](https://github.com/sponsors/ZhaoMJ)님 제공.

  참고: Python <3.14 지원을 위해 `zstandard`를 설치했던 사용자는 이제 대신 `backports.zstd`를 설치해야 합니다(`aiohttp[speedups]`를 설치하면 자동으로 처리됩니다).

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11623](https://github.com/aio-libs/aiohttp/issues/11623).
- 헤더에 유효하지 않은 구문이 있으면 `application/octet-stream`을 반환하도록 `Content-Type` 헤더 파싱을 변경했습니다. [**RFC 9110 Section 8.3-5**](https://datatracker.ietf.org/doc/html/rfc9110.html#section-8.3-5)를 참고하세요.

  – [@sgaist](https://github.com/sponsors/sgaist)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10889](https://github.com/aio-libs/aiohttp/issues/10889).
- `zstd` 지원 없이 빌드된 경우의 Python 3.14 지원을 수정했습니다 – [@JacobHenner](https://github.com/sponsors/JacobHenner)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11603](https://github.com/aio-libs/aiohttp/issues/11603).
- netrc 파일 조회를 실행기로 옮겨 netrc 인증을 사용할 때 이벤트 루프에서 발생하던 블로킹 I/O를 수정했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11634](https://github.com/aio-libs/aiohttp/issues/11634).
- 같은 경로가 부모 앱에 존재하면 `.add_domain()`으로 추가한 하위 애플리케이션으로의 라우팅이 동작하지 않던 문제를 수정했습니다. – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11673](https://github.com/aio-libs/aiohttp/issues/11673).

### 패키징 업데이트 및 다운스트림을 위한 참고 사항

- [**PEP 621**](https://peps.python.org/pep-0621/)에 따라 핵심 패키징 메타데이터를 `setup.cfg`에서 `pyproject.toml`로 옮겼습니다 – [@cdce8p](https://github.com/sponsors/cdce8p)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9951](https://github.com/aio-libs/aiohttp/issues/9951).

---

## 3.13.0 (2025-10-06)

### 새 기능

- Python 3.14 지원을 추가했습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10851](https://github.com/aio-libs/aiohttp/issues/10851), [#10872](https://github.com/aio-libs/aiohttp/issues/10872).
- Python 3.14+에서 free-threading 지원을 추가했습니다 – [@kumaraditya303](https://github.com/sponsors/kumaraditya303)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11466](https://github.com/aio-libs/aiohttp/issues/11466), [#11464](https://github.com/aio-libs/aiohttp/issues/11464).
- Zstandard(Zstd라고도 함) 압축 지원을 추가했습니다 – [@KGuillaume-chaps](https://github.com/sponsors/KGuillaume-chaps)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11161](https://github.com/aio-libs/aiohttp/issues/11161).
- 다운로드한 바이트 수를 확인할 수 있는 `StreamReader.total_raw_bytes`를 추가했습니다 – [@robpats](https://github.com/sponsors/robpats)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11483](https://github.com/aio-libs/aiohttp/issues/11483).

### 버그 수정

- pytest 플러그인이 사용 중단된 [`asyncio`](../python/library/asyncio.md#module-asyncio "(in Python v3.15)") 정책 API를 사용하지 않도록 수정했습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10851](https://github.com/aio-libs/aiohttp/issues/10851).
- 뒤따르는 세미콜론과 빈 부분을 처리하도록 Content-Disposition 헤더 파싱을 변경했습니다 – [@PLPeeters](https://github.com/sponsors/PLPeeters)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11243](https://github.com/aio-libs/aiohttp/issues/11243).
- `http.cookie`가 파티션된 쿠키를 지원하지 않을 때, 쿠키에 `partitioned` 플래그가 있으면 저장된 `CookieJar`를 불러오지 못하던 문제를 수정했습니다. – [@Cycloctane](https://github.com/sponsors/Cycloctane)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11523](https://github.com/aio-libs/aiohttp/issues/11523).

### 문서 개선

- 서드파티 라이브러리에 `Wireup`을 추가했습니다 – [@maldoinc](https://github.com/sponsors/maldoinc)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11233](https://github.com/aio-libs/aiohttp/issues/11233).

### 패키징 업데이트 및 다운스트림을 위한 참고 사항

- blockbuster 테스트 의존성은 이제 선택 사항이며, 이를 사용할 수 없으면 해당 테스트 픽스처가 비활성화됩니다 – [@musicinybrain](https://github.com/sponsors/musicinybrain)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11363](https://github.com/aio-libs/aiohttp/issues/11363).
- 릴리스에 `riscv64` 빌드를 추가했습니다 – [@eshattow](https://github.com/sponsors/eshattow)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11425](https://github.com/aio-libs/aiohttp/issues/11425).

### 기여자 대상 변경

- 대체 zlib 구현을 사용할 때 `test_send_compress_text`가 실패하던 문제를 수정했습니다. (python 3.14 windows 빌드의 `zlib-ng`) – [@Cycloctane](https://github.com/sponsors/Cycloctane)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11546](https://github.com/aio-libs/aiohttp/issues/11546).

---

## 3.12.15 (2025-07-28)

### 버그 수정

- [`DigestAuthMiddleware`](client_reference.md#aiohttp.DigestAuthMiddleware "aiohttp.DigestAuthMiddleware")가 서버 챌린지에 있는 알고리즘의 대소문자를 인증 응답에서 그대로 유지하도록 수정했습니다. 이로써 알고리즘을 대소문자를 구분해 비교하는 서버(예: `algorithm=MD5-SESS` 대신 `algorithm=MD5-sess`를 기대하는 서버)와의 호환성이 개선됩니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11352](https://github.com/aio-libs/aiohttp/issues/11352).

### 문서 개선

- Web_advanced 문서에서 `aiohttp-devtools`와 `aiohttp-swagger`의 오래된 내용을 제거했습니다. – [@Cycloctane](https://github.com/sponsors/Cycloctane)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11347](https://github.com/aio-libs/aiohttp/issues/11347).

### 패키징 업데이트 및 다운스트림을 위한 참고 사항

- `setup.cfg`의 `license-files`에 `vendor/llhttp/LICENSE`를 추가하여 휠에 `llhttp` `LICENSE` 파일을 포함하기 시작했습니다 – [@threexc](https://github.com/sponsors/threexc)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11226](https://github.com/aio-libs/aiohttp/issues/11226).

### 기여자 대상 변경

- Python 3.14에 맞게 test_aiohttp_request_coroutine의 정규식을 갱신했습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11271](https://github.com/aio-libs/aiohttp/issues/11271).

---

## 3.12.14 (2025-07-10)

### 버그 수정

- 307/308 리디렉션과 POST가 아닌 메서드의 301/302 리디렉션을 만났을 때 파일 업로드가 HTTP 422 오류로 실패하던 문제를, [**RFC 9110 Section 15.4.3-3.1**](https://datatracker.ietf.org/doc/html/rfc9110.html#section-15.4.3-3.1)에 따라 적절한 경우 요청 본문을 보존하도록 하여 수정했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11270](https://github.com/aio-libs/aiohttp/issues/11270).
- HTTP 프록시를 통해 HTTPS 요청을 사용할 때 [`ClientSession.close()`](client_reference.md#aiohttp.ClientSession.close "aiohttp.ClientSession.close")가 무한정 멈추던 문제를 수정했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11273](https://github.com/aio-libs/aiohttp/issues/11273).
- 타입 관련 문제를 해결하기 위해 aiosignal의 최소 버전을 1.4+로 올렸습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11280](https://github.com/aio-libs/aiohttp/issues/11280).

### 새 기능

- Python HTTP 파서에 초기 트레일러 파싱 로직을 추가했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11269](https://github.com/aio-libs/aiohttp/issues/11269).

### 문서 개선

- `WebSocketResponse.send_frame` 등이 발생시키는 예외를 명확히 했습니다 – [@DoctorJohn](https://github.com/sponsors/DoctorJohn)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11234](https://github.com/aio-libs/aiohttp/issues/11234).

---

## 3.12.13 (2025-06-14)

### 버그 수정

- 명시적인 커넥터 없이 [`ClientSession`](client_reference.md#aiohttp.ClientSession "aiohttp.ClientSession")을 생성할 때 자동으로 생성된 [`TCPConnector`](client_reference.md#aiohttp.TCPConnector "aiohttp.TCPConnector")가 세션의 이벤트 루프를 사용하지 않던 문제를 수정했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11147](https://github.com/aio-libs/aiohttp/issues/11147).

---

## 3.12.12 (2025-06-09)

### 버그 수정

- Python의 `http.cookies` 모듈에서 올바른 `_unquote` 구현을 가져와 포함함으로써, 쿠키 값의 8진 이스케이프 시퀀스(예: 줄바꿈을 뜻하는 `\012`)를 올바르게 처리하도록 쿠키 따옴표 해제를 수정했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11173](https://github.com/aio-libs/aiohttp/issues/11173).
- [**RFC 6265 Section 5.4**](https://datatracker.ietf.org/doc/html/rfc6265.html#section-5.4)에 따라 속성 이름을 일반 쿠키로 취급하도록 `Cookie` 헤더 파싱을 수정했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11178](https://github.com/aio-libs/aiohttp/issues/11178).

---

## 3.12.11 (2025-06-07)

### 새 기능

- `ssl_shutdown_timeout` 기본값을 `0.1`초에서 `0`초로 변경하여 SSL 연결 처리를 개선했습니다. 이제 SSL 연결은 정상 동작 중에는 Python의 기본 정상 종료를 사용하지만 커넥터가 닫히면 즉시 중단되므로, 두 경우 모두 최적으로 동작합니다. 또한 모든 Python 버전에서 `ssl_shutdown_timeout=0` 지원을 추가했습니다. 이전에는 이 값이 Python 3.11+에서는 거부되고 그 이전 버전에서는 무시되었습니다. 이제 Python < 3.11에서 0이 아닌 값을 사용하면 `RuntimeWarning`이 발생합니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  `ssl_shutdown_timeout` 매개변수는 기본값을 변경해야 할 명확한 사용 사례가 없으므로 이제 사용 중단되었으며 aiohttp 4.0에서 제거될 예정입니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11148](https://github.com/aio-libs/aiohttp/issues/11148).

### 사용 중단(다음 메이저 릴리스에서 제거)

- `ssl_shutdown_timeout` 기본값을 `0.1`초에서 `0`초로 변경하여 SSL 연결 처리를 개선했습니다. 이제 SSL 연결은 정상 동작 중에는 Python의 기본 정상 종료를 사용하지만 커넥터가 닫히면 즉시 중단되므로, 두 경우 모두 최적으로 동작합니다. 또한 모든 Python 버전에서 `ssl_shutdown_timeout=0` 지원을 추가했습니다. 이전에는 이 값이 Python 3.11+에서는 거부되고 그 이전 버전에서는 무시되었습니다. 이제 Python < 3.11에서 0이 아닌 값을 사용하면 `RuntimeWarning`이 발생합니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  `ssl_shutdown_timeout` 매개변수는 기본값을 변경해야 할 명확한 사용 사례가 없으므로 이제 사용 중단되었으며 aiohttp 4.0에서 제거될 예정입니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11148](https://github.com/aio-libs/aiohttp/issues/11148).

---

## 3.12.10 (2025-06-07)

### 버그 수정

- 커넥터를 생성할 때 리졸버를 전달하지 않은 경우, [`TCPConnector`](client_reference.md#aiohttp.TCPConnector "aiohttp.TCPConnector")가 닫힐 때 `aiodns.DNSResolver`가 누수되던 문제를 수정했습니다 – [@Tasssadar](https://github.com/sponsors/Tasssadar)님 제공.

  이는 버전 3.12.0에서 도입된 회귀였습니다([#10897](https://github.com/aio-libs/aiohttp/pull/10897)).

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11150](https://github.com/aio-libs/aiohttp/issues/11150).

---

## 3.12.9 (2025-06-04)

### 버그 수정

- 큰 파일을 스트리밍할 때 `IOBasePayload`와 `TextIOPayload`가 파일 전체를 메모리로 읽어 들이던 문제를 수정했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  aiohttp 클라이언트에서 파일류 객체를 사용할 때 `Content-Length` 헤더에 파일 크기가 제공되면 파일 전체를 메모리로 읽어 들였습니다. 이로 인해 큰 파일을 업로드할 때 메모리 부족 오류가 발생할 수 있었습니다. 이제 페이로드 클래스는 전체 콘텐츠 길이와 관계없이 데이터를 `READ_SIZE`(64KB) 단위의 청크로 올바르게 읽습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11138](https://github.com/aio-libs/aiohttp/issues/11138).

---

## 3.12.8 (2025-06-04)

### 새 기능

- [`DigestAuthMiddleware`](client_reference.md#aiohttp.DigestAuthMiddleware "aiohttp.DigestAuthMiddleware")에 선제적 다이제스트 인증을 추가했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  이제 미들웨어는 같은 보호 공간에 대한 후속 요청에 인증 자격 증명을 재사용하여, 추가적인 인증 왕복을 피하고 효율을 높입니다. 이 동작은 웹 브라우저가 다이제스트 인증을 처리하는 방식과 일치하며 [**RFC 7616 Section 3.6**](https://datatracker.ietf.org/doc/html/rfc7616.html#section-3.6)을 따릅니다.

  선제적 인증은 기본적으로 활성화되어 있지만, 미들웨어 생성자에 `preemptive=False`를 전달하여 비활성화할 수 있습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11128](https://github.com/aio-libs/aiohttp/issues/11128), [#11129](https://github.com/aio-libs/aiohttp/issues/11129).

---

## 3.12.7 (2025-06-02)

경고

이 릴리스는 공유 쿠키(domain=””, path=””)에 대해 `quote_cookie` 매개변수가 제대로 지켜지지 않던 문제를 수정합니다. 서버가 따옴표로 감싼 쿠키를 올바르게 처리하지 못한다면, [`ClientSession`](client_reference.md#aiohttp.ClientSession "aiohttp.ClientSession") 또는 [`CookieJar`](client_reference.md#aiohttp.CookieJar "aiohttp.CookieJar")를 생성할 때 `quote_cookie=False`를 설정하여 쿠키 따옴표 처리를 비활성화해야 할 수 있습니다. 자세한 내용은 [쿠키 인용 처리 루틴](client_advanced.md#aiohttp-client-cookie-quoting-routine)을 참고하세요.

### 버그 수정

- 이름이나 값에 특수 문자가 있는 쿠키를 처리할 때 쿠키 파싱이 더 관대해지도록 수정했습니다. 이제 이름에 `{`, `}`, `/` 같은 문자가 있는 쿠키는 [`CookieError`](../python/library/http.cookies.md#http.cookies.CookieError "(in Python v3.15)")와 500 오류를 일으키지 않고 허용됩니다. 또한 값의 따옴표 짝이 맞지 않는 쿠키도 이제 올바르게 파싱되며, 따옴표로 감싼 쿠키 값은 `Domain` 같은 특수 속성의 포함 여부와 관계없이 일관되게 처리됩니다. 아울러 공유 쿠키(domain=””, path=””)가 `quote_cookie` 매개변수를 따르도록 [`CookieJar`](client_reference.md#aiohttp.CookieJar "aiohttp.CookieJar")를 수정하여, 쿠키 따옴표 처리 동작이 모든 쿠키에서 일관되게 했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#2683](https://github.com/aio-libs/aiohttp/issues/2683), [#5397](https://github.com/aio-libs/aiohttp/issues/5397), [#7993](https://github.com/aio-libs/aiohttp/issues/7993), [#11112](https://github.com/aio-libs/aiohttp/issues/11112).
- 쿠키 저장소를 갱신할 때 이름은 같지만 도메인이나 경로가 다른 쿠키가 유실되던 문제를 수정했습니다. 이제 [`ClientSession`](client_reference.md#aiohttp.ClientSession "aiohttp.ClientSession") 쿠키 저장소는 [**RFC 6265 Section 5.3**](https://datatracker.ietf.org/doc/html/rfc6265.html#section-5.3) 저장 모델에 따라, 이름이 같아도 도메인이나 경로가 다르면 모든 쿠키를 올바르게 저장합니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  [`ClientResponse.cookies`](client_reference.md#aiohttp.ClientResponse.cookies "aiohttp.ClientResponse.cookies")는 쿠키 이름을 키로 사용하는 [`SimpleCookie`](../python/library/http.cookies.md#http.cookies.SimpleCookie "(in Python v3.15)")를 반환하므로, 이 인터페이스로는 이름마다 마지막 쿠키에만 접근할 수 있습니다. 필요하다면 [`ClientResponse.headers.getall('Set-Cookie')`](https://multidict.aio-libs.org/en/stable/multidict/#multidict.MultiDictProxy.getall "(multidict에서)")로 모든 쿠키에 접근할 수 있습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#4486](https://github.com/aio-libs/aiohttp/issues/4486), [#11105](https://github.com/aio-libs/aiohttp/issues/11105), [#11106](https://github.com/aio-libs/aiohttp/issues/11106).

### 기타 내부 변경

- `ResponseHandler`에서 결코 await되지 않을 닫힌 퓨처를 생성하지 않도록 했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11107](https://github.com/aio-libs/aiohttp/issues/11107).
- 커넥터 닫기 오류는 TLS 1.3 연결에서 예상되는 동작이므로, 로깅 수준을 ERROR에서 DEBUG로 낮췄습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11114](https://github.com/aio-libs/aiohttp/issues/11114).

---

## 3.12.6 (2025-05-31)

### 버그 수정

- 커넥터가 닫히지 않았을 때 연결 끊김 오류에 대해 불필요하게 표시되던 “Future exception was never retrieved” 경고를 수정했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  연결이 끊어졌을 때의 예외는 항상 다른 수단을 통해 전파되므로 이제 회수된 것으로 표시되며, 이로써 로그에 불필요한 경고가 남지 않습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11100](https://github.com/aio-libs/aiohttp/issues/11100).

---

## 3.12.5 (2025-05-30)

### 새 기능

- TLS 연결의 SSL 종료 핸드셰이크 유예 시간을 제어하는 `ssl_shutdown_timeout` 매개변수를 [`ClientSession`](client_reference.md#aiohttp.ClientSession "aiohttp.ClientSession")과 [`TCPConnector`](client_reference.md#aiohttp.TCPConnector "aiohttp.TCPConnector")에 추가했습니다. 이는 커넥터 정리 중 과도한 지연을 피하면서 서버 쪽의 “connection reset” 오류를 막는 데 도움이 됩니다. 참고: 이 매개변수는 Python 3.11+에서만 효과가 있습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11091](https://github.com/aio-libs/aiohttp/issues/11091), [#11094](https://github.com/aio-libs/aiohttp/issues/11094).

### 기타 내부 변경

- typing 모듈의 대응 타입 대신 collections.abc 타입을 사용하여 isinstance 검사의 성능을 개선했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11085](https://github.com/aio-libs/aiohttp/issues/11085), [#11088](https://github.com/aio-libs/aiohttp/issues/11088).

---

## 3.12.4 (2025-05-28)

### 버그 수정

- 커넥터가 연결이 닫히기를 기다리지 않고 [`close()`](client_reference.md#aiohttp.BaseConnector.close "aiohttp.BaseConnector.close")에서 반환하던 문제를 수정했습니다([#3733](https://github.com/aio-libs/aiohttp/pull/3733)의 부분 백포트) – [@atemate](https://github.com/sponsors/atemate)님과 [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#1925](https://github.com/aio-libs/aiohttp/issues/1925), [#11074](https://github.com/aio-libs/aiohttp/issues/11074).

---

## 3.12.3 (2025-05-28)

### 버그 수정

- 서로 다른 URL 경로로 요청할 때 메모리가 끝없이 증가하던 [`filter_cookies()`](client_reference.md#aiohttp.CookieJar.filter_cookies "aiohttp.CookieJar.filter_cookies")의 메모리 누수를 수정했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님과 [@Cycloctane](https://github.com/sponsors/Cycloctane)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11052](https://github.com/aio-libs/aiohttp/issues/11052), [#11054](https://github.com/aio-libs/aiohttp/issues/11054).

---

## 3.12.2 (2025-05-26)

### 버그 수정

- 본문이 `None`인 GET 이외의 요청에서 `Content-Length` 헤더가 `0`으로 설정되지 않던 문제를 수정했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  본문이 `None`인 GET 이외의 요청(`POST`, `PUT`, `PATCH`, `DELETE`)은 이제 빈 바이트(`b""`)를 가진 요청의 동작과 마찬가지로 `Content-Length` 헤더를 `0`으로 올바르게 설정합니다. 이 회귀는 aiohttp 3.12.1에서 도입되었습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#11035](https://github.com/aio-libs/aiohttp/issues/11035).

---

## 3.12.1 (2025-05-26)

### 새 기능

- 재시도, 리디렉션, 다이제스트 인증이 가능하도록 재사용 가능한 요청 본문 지원을 추가했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님과 [@GLGDLY](https://github.com/sponsors/GLGDLY)님 제공.

  이제 대부분의 페이로드를 여러 번 안전하게 재사용할 수 있습니다. 이로써 폼 데이터나 파일 업로드가 있는 POST 요청이 리디렉션 시 “Form data has been processed already”나 “I/O operation on closed file” 같은 오류로 실패하던 오래된 문제가 수정됩니다. 또한 요청 본문이 있는 경우에도 다이제스트 인증이 동작하고, 재시도 메커니즘이 페이로드를 소비하지 않고 요청을 다시 보낼 수 있습니다. 비동기 이터러블에서 파생된 페이로드는 일부 경우 여전히 재사용할 수 없을 수 있습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#5530](https://github.com/aio-libs/aiohttp/issues/5530), [#5577](https://github.com/aio-libs/aiohttp/issues/5577), [#9201](https://github.com/aio-libs/aiohttp/issues/9201), [#11017](https://github.com/aio-libs/aiohttp/issues/11017).

---

## 3.12.0 (2025-05-24)

### 버그 수정

- 특히 타임아웃 상황에서 [`prepared`](web_reference.md#aiohttp.web.WebSocketResponse.prepared "aiohttp.web.WebSocketResponse.prepared") 프로퍼티가 준비 상태를 올바르게 반영하도록 수정했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#6009](https://github.com/aio-libs/aiohttp/issues/6009), [#10988](https://github.com/aio-libs/aiohttp/issues/10988).
- 이제 Response는 MutableMapping의 동작(맵이 비어 있으면 False)을 사용하지 않고 항상 True입니다

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10119](https://github.com/aio-libs/aiohttp/issues/10119).
- 버퍼 잘라내기가 content-length 경계를 지키도록 하고 연결이 너무 일찍 닫히는 경쟁 상태를 막아, 파일류 데이터 페이로드의 연결 재사용을 수정했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10325](https://github.com/aio-libs/aiohttp/issues/10325), [#10915](https://github.com/aio-libs/aiohttp/issues/10915), [#10941](https://github.com/aio-libs/aiohttp/issues/10941), [#10943](https://github.com/aio-libs/aiohttp/issues/10943).
- pytest 플러그인이 사용 중단된 [`asyncio`](../python/library/asyncio.md#module-asyncio "(in Python v3.15)") 정책 API를 사용하지 않도록 수정했습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10851](https://github.com/aio-libs/aiohttp/issues/10851).
- 여전히 지원되어야 하는 3.x 버전에서 `AsyncResolver`가 `loop` 인수를 사용하지 않던 문제를 수정했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10951](https://github.com/aio-libs/aiohttp/issues/10951).

### 새 기능

- RFC 7616을 구현하는 포괄적인 HTTP 다이제스트 인증 클라이언트 미들웨어(DigestAuthMiddleware)를 추가했습니다. 이 미들웨어는 세션 변형을 포함한 모든 표준 해시 알고리즘(MD5, SHA, SHA-256, SHA-512)을 지원하고, 보호 품질 옵션인 ‘auth’와 ‘auth-int’를 모두 처리하며, 401 응답을 가로채 올바른 자격 증명으로 재시도함으로써 인증 흐름을 자동으로 관리합니다 – [@feus4177](https://github.com/sponsors/feus4177)님, [@TimMenninger](https://github.com/sponsors/TimMenninger)님, [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#2213](https://github.com/aio-libs/aiohttp/issues/2213), [#10725](https://github.com/aio-libs/aiohttp/issues/10725).
- 클라이언트 미들웨어 지원을 추가했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님과 [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  이 변경으로 사용자는 클라이언트 세션과 요청에 미들웨어를 추가할 수 있으며, 핵심 요청 로직을 수정하지 않고도 인증, 로깅, 요청/응답 수정 같은 기능을 사용할 수 있습니다. 또한 `ClientRequest`에 `session` 어트리뷰트가 추가되어, 미들웨어가 세션에 접근해 추가 요청을 보낼 수 있습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9732](https://github.com/aio-libs/aiohttp/issues/9732), [#10902](https://github.com/aio-libs/aiohttp/issues/10902), [#10945](https://github.com/aio-libs/aiohttp/issues/10945), [#10952](https://github.com/aio-libs/aiohttp/issues/10952), [#10959](https://github.com/aio-libs/aiohttp/issues/10959), [#10968](https://github.com/aio-libs/aiohttp/issues/10968).
- 사용자가 zlib 압축 백엔드를 설정할 수 있게 했습니다 – [@TimMenninger](https://github.com/sponsors/TimMenninger)님 제공.

  이 변경으로 사용자는 원하는 zlib 압축 모듈로 [`aiohttp.set_zlib_backend()`](client_reference.md#aiohttp.set_zlib_backend "aiohttp.set_zlib_backend")를 호출할 수 있습니다. 기본 동작은 계속해서 내장 `zlib` 라이브러리를 사용합니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9798](https://github.com/aio-libs/aiohttp/issues/9798).
- 클라이언트 세션에서 기본 URL을 절대 URL로 재정의하는 기능을 추가했습니다 – [@vivodi](https://github.com/sponsors/vivodi)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10074](https://github.com/aio-libs/aiohttp/issues/10074).
- `aiohttp_server` 픽스처에 `host` 매개변수를 추가했습니다 – [@christianwbrock](https://github.com/sponsors/christianwbrock)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10120](https://github.com/aio-libs/aiohttp/issues/10120).
- BlockBuster를 사용하여 코루틴 안의 블로킹 호출을 감지합니다 – [@cbornet](https://github.com/sponsors/cbornet)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10433](https://github.com/aio-libs/aiohttp/issues/10433).
- 사용자 지정 소켓 옵션을 지정할 수 있도록 [`aiohttp.TCPConnector`](client_reference.md#aiohttp.TCPConnector "aiohttp.TCPConnector")에 `socket_factory`를 추가했습니다 – [@TimMenninger](https://github.com/sponsors/TimMenninger)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10474](https://github.com/aio-libs/aiohttp/issues/10474), [#10520](https://github.com/aio-libs/aiohttp/issues/10520), [#10961](https://github.com/aio-libs/aiohttp/issues/10961), [#10962](https://github.com/aio-libs/aiohttp/issues/10962).
- armv7l manylinux 휠을 빌드하기 시작했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10797](https://github.com/aio-libs/aiohttp/issues/10797).
- 여러 클라이언트 세션을 사용할 때 리졸버 객체가 과도하게 생성되던 문제를 수정하기 위해 공유 DNS 리졸버 관리를 구현했습니다. 새 `_DNSResolverManager` 싱글턴은 기본 설정에 대해 `DNSResolver` 객체가 하나만 생성되도록 보장하여, 여러 클라이언트 세션을 동시에 사용하는 애플리케이션의 리소스 사용량을 크게 줄이고 성능을 개선합니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10847](https://github.com/aio-libs/aiohttp/issues/10847), [#10923](https://github.com/aio-libs/aiohttp/issues/10923), [#10946](https://github.com/aio-libs/aiohttp/issues/10946).
- LLHTTP 9.3.0으로 업그레이드했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10972](https://github.com/aio-libs/aiohttp/issues/10972).
- 헤더와 본문을 하나의 TCP 패킷으로 합쳐 작은 HTTP 요청/응답을 최적화했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  이 변경은 작은 HTTP 페이로드에 대해 전송되는 패킷 수를 줄여 네트워크 효율을 높이고, 지연 시간을 개선하며 오버헤드를 줄입니다. 가장 중요한 점은, 읽기 작업을 한 번만 수행할 수 있고 HTTP 요청이 한 패킷으로 오기를 기대하는 메모리가 제한된 IoT 기기와의 호환성이 수정된다는 것입니다. 이 최적화는 데이터를 합칠 때 제로 카피 `writelines`를 사용하며, 일반 전송 인코딩과 청크 전송 인코딩 모두에서 동작합니다.

  `aiohttp`가 클라이언트 미들웨어를 사용해 `aiohttp` 서버와 통신할 때, 작은 페이로드의 경우 전체 응답이 하나의 패킷으로 도착하므로 연결이 재사용될 가능성이 높아집니다.

  이로써 `aiohttp`는 이미 작은 요청을 합쳐 보내는 다른 인기 HTTP 클라이언트와 같은 방식으로 동작합니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10991](https://github.com/aio-libs/aiohttp/issues/10991).

### 문서 개선

- 요청 본문 스트림 소비에 관한 경고와 예제를 추가하여 미들웨어 문서를 개선했습니다. 이제 문서는 요청 본문 스트림을 한 번만 읽을 수 있다는 점을 명확히 설명하고, 파싱된 요청 데이터를 미들웨어와 핸들러 사이에서 공유하는 모범 사례를 제공합니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#2914](https://github.com/aio-libs/aiohttp/issues/2914).

### 패키징 업데이트 및 다운스트림을 위한 참고 사항

- `setup.cfg`에서 SPDX 라이선스가 아닌 설명을 제거했습니다 – [@devanshu-ziphq](https://github.com/sponsors/devanshu-ziphq)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10662](https://github.com/aio-libs/aiohttp/issues/10662).
- 시스템 `llhttp` 라이브러리를 사용한 빌드 지원을 추가했습니다 – [@mgorny](https://github.com/sponsors/mgorny)님 제공.

  이 변경은 함께 포함된 `llhttp` 라이브러리 대신 시스템에 설치된 것을 사용하여 aiohttp를 빌드할 수 있는 [`AIOHTTP_USE_SYSTEM_DEPS`](glossary.md#envvar-AIOHTTP_USE_SYSTEM_DEPS) 환경 변수 지원을 추가합니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10759](https://github.com/aio-libs/aiohttp/issues/10759).
- 이제 speedups extra를 사용하면 Windows에도 `aiodns`가 설치됩니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  `aiodns` 3.3.0부터는 `pycares` 4.7.0 이상을 사용할 때 `SelectorEventLoop`가 더 이상 필요하지 않습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10823](https://github.com/aio-libs/aiohttp/issues/10823).
- Cython 3.1.1과의 호환성 문제를 수정했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10877](https://github.com/aio-libs/aiohttp/issues/10877).

### 기여자 대상 변경

- `test_static_file_huge`와 `test_static_file_huge_cancel` 테스트에서 `blockbuster` 픽스처를 비활성화하여 테스트 속도를 높였습니다 – [@dikos1337](https://github.com/sponsors/dikos1337)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9705](https://github.com/aio-libs/aiohttp/issues/9705), [#10761](https://github.com/aio-libs/aiohttp/issues/10761).
- 사용 중단된 [`asyncio`](../python/library/asyncio.md#module-asyncio "(in Python v3.15)") 정책 API를 사용하지 않고 Python 3.14와 호환되도록 테스트를 갱신했습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10851](https://github.com/aio-libs/aiohttp/issues/10851).
- 향후 지원을 위해 테스트 스위트에 Winloop를 추가했습니다 – [@Vizonex](https://github.com/sponsors/Vizonex)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10922](https://github.com/aio-libs/aiohttp/issues/10922).

### 기타 내부 변경

- `set_cookie` 메서드에 `partitioned` 속성 지원을 추가했습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9870](https://github.com/aio-libs/aiohttp/issues/9870).
- [`aiohttp.web.StreamResponse.last_modified`](web_reference.md#aiohttp.web.StreamResponse.last_modified "aiohttp.web.StreamResponse.last_modified")를 지원되지 않는 타입으로 설정하면 이제 조용히 실패하는 대신 [`TypeError`](../python/builtins/exceptions.md#TypeError "(in Python v3.15)") 예외를 발생시킵니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10146](https://github.com/aio-libs/aiohttp/issues/10146).

---

## 3.11.18 (2025-04-20)

### 버그 수정

- uvloop와 최신 Python 버전에서 TLS in TLS 경고(HTTPS 프록시를 사용할 때)를 비활성화했습니다 – [@lezgomatt](https://github.com/sponsors/lezgomatt)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#7686](https://github.com/aio-libs/aiohttp/issues/7686).
- 페이로드가 마스킹되었을 때 조각난 웹소켓 메시지를 읽는 동작을 수정했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  이 문제는 3.11.17에서 처음 나타났습니다

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10764](https://github.com/aio-libs/aiohttp/issues/10764).

---

## 3.11.17 (2025-04-19)

### 기타 내부 변경

- 액세스 로깅이 비활성화된 경우 시간 관련 시스템 호출을 줄여 웹 서버 성능을 최적화했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10713](https://github.com/aio-libs/aiohttp/issues/10713).
- 연결을 재사용할 수 있을 때의 웹 서버 성능을 개선했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10714](https://github.com/aio-libs/aiohttp/issues/10714).
- 웹소켓 리더의 성능을 개선했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10740](https://github.com/aio-libs/aiohttp/issues/10740).
- 큰 메시지를 처리하는 웹소켓 리더의 성능을 개선했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10744](https://github.com/aio-libs/aiohttp/issues/10744).

---

## 3.11.16 (2025-04-01)

### 버그 수정

- 사용 중단된 `asyncio.iscoroutinefunction`을 `inspect`의 대응 함수로 교체했습니다 – [@layday](https://github.com/sponsors/layday)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10634](https://github.com/aio-libs/aiohttp/issues/10634).
- [`multidict.CIMultiDict`](https://multidict.aio-libs.org/en/stable/multidict/#multidict.CIMultiDict "(multidict에서)")를 [`aiohttp.web.Response`](web_reference.md#aiohttp.web.Response "aiohttp.web.Response")에 전달할 때 변경되던 문제를 수정했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10672](https://github.com/aio-libs/aiohttp/issues/10672).

---

## 3.11.15 (2025-03-31)

### 버그 수정

- `create_connection` 중에 예외가 발생하면 소켓을 명시적으로 닫던 변경을 되돌렸습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  이 변경은 원래 aiohttp 3.11.13에 포함되었습니다

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10464](https://github.com/aio-libs/aiohttp/issues/10464), [#10617](https://github.com/aio-libs/aiohttp/issues/10617), [#10656](https://github.com/aio-libs/aiohttp/issues/10656).

### 기타 내부 변경

- 웹소켓 버퍼 처리의 성능을 개선했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10601](https://github.com/aio-libs/aiohttp/issues/10601).
- 헤더 직렬화의 성능을 개선했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10625](https://github.com/aio-libs/aiohttp/issues/10625).

---

## 3.11.14 (2025-03-16)

### 버그 수정

- `trace.send_dns_cache_miss`에서 예외가 발생했을 때 dns 질의가 무기한 지연되던 문제를 수정했습니다 – [@logioniz](https://github.com/sponsors/logioniz)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10529](https://github.com/aio-libs/aiohttp/issues/10529).
- `socket.AI_ADDRCONFIG`를 지원하지 않는 플랫폼에서의 DNS 해석을 수정했습니다 – [@maxbachmann](https://github.com/sponsors/maxbachmann)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10542](https://github.com/aio-libs/aiohttp/issues/10542).
- 이제 커넥터는 [`asyncio.loop.create_connection()`](../python/library/asyncio-eventloop.md#asyncio.loop.create_connection "(in Python v3.15)")이 실패한 뒤 소켓을 명시적으로 닫지 못하면 [`OSError`](../python/builtins/exceptions.md#OSError "(in Python v3.15)") 대신 [`aiohttp.ClientConnectionError`](client_reference.md#aiohttp.ClientConnectionError "aiohttp.ClientConnectionError") 예외를 발생시킵니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10551](https://github.com/aio-libs/aiohttp/issues/10551).
- 트레이스백이 있었을 때 연결을 닫으면서 순환 참조를 끊도록 했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  문제를 보고해 주신 [@availov](https://github.com/sponsors/availov)님께 특별히 감사드립니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10556](https://github.com/aio-libs/aiohttp/issues/10556).
- 요청을 처리하는 중 예외가 있을 때 순환 참조를 끊도록 했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10569](https://github.com/aio-libs/aiohttp/issues/10569).

### 새 기능

- 겹치지 않는 웹소켓 클라이언트 프로토콜에 대한 로깅에 원격 주소를 포함하도록 개선했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10564](https://github.com/aio-libs/aiohttp/issues/10564).

### 기타 내부 변경

- 현재 MIME 타입에 적용하는 것과 같은 방식으로 캐시를 추가하여 콘텐츠 타입 파싱의 성능을 개선했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10552](https://github.com/aio-libs/aiohttp/issues/10552).

---

## 3.11.13 (2025-02-24)

### 버그 수정

- `RequestHandler`의 finally 블록 안에 있던 break 문을 제거했습니다 – [@Cycloctane](https://github.com/sponsors/Cycloctane)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10434](https://github.com/aio-libs/aiohttp/issues/10434).
- 이벤트 루프의 `create_connection` 메서드에서 예외가 발생하면 소켓을 명시적으로 닫도록 연결 생성을 변경했습니다 – [@top-oai](https://github.com/sponsors/top-oai)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10464](https://github.com/aio-libs/aiohttp/issues/10464).

### 패키징 업데이트 및 다운스트림을 위한 참고 사항

- Python 3.12.9+ 또는 3.13.2+에서 `test_write_large_payload_deflate_compression_data_in_eof_writelines` 테스트가 실패하던 문제를 수정했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10423](https://github.com/aio-libs/aiohttp/issues/10423).

### 기타 내부 변경

- PONG을 받지 못해 웹소켓 연결이 끊어질 때의 예외에 사람이 읽을 수 있는 오류 메시지를 추가했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  이전에는 오류 메시지가 빈 문자열이어서 무엇이 잘못되었는지 파악하기 어려웠습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10422](https://github.com/aio-libs/aiohttp/issues/10422).

---

## 3.11.12 (2025-02-05)

### 버그 수정

- `MultipartForm.decode()`가 이제 RFC1341 7.2.1에 따라 경계 뒤에 `CRLF`를 사용합니다 – [@imnotjames](https://github.com/sponsors/imnotjames)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10270](https://github.com/aio-libs/aiohttp/issues/10270).
- `EmptyStreamReader`에 누락된 `total_bytes` 어트리뷰트를 복원했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10387](https://github.com/aio-libs/aiohttp/issues/10387).

### 새 기능

- `_RequestOptions` 키워드 인수를 받도록 [`request()`](client_reference.md#aiohttp.request "aiohttp.request")를 변경했습니다. – [@Cycloctane](https://github.com/sponsors/Cycloctane)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10300](https://github.com/aio-libs/aiohttp/issues/10300).
- HTTP 프로토콜 오류의 로깅에 원격 주소를 포함하도록 개선했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10332](https://github.com/aio-libs/aiohttp/issues/10332).

### 문서 개선

- 서드파티 라이브러리 목록에 `aiohttp-openmetrics`를 추가했습니다 – [@jelmer](https://github.com/sponsors/jelmer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10304](https://github.com/aio-libs/aiohttp/issues/10304).

### 패키징 업데이트 및 다운스트림을 위한 참고 사항

- `Makefile` 타깃을 수정하기 위해 소스 배포판에 누락된 파일을 추가했습니다. pip을 호출해 의존성을 설치하지 않고 Cython을 실행하는 `cythonize-nodeps` 타깃을 추가했습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10366](https://github.com/aio-libs/aiohttp/issues/10366).
- armv7l musllinux 휠을 빌드하기 시작했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10404](https://github.com/aio-libs/aiohttp/issues/10404).

### 기여자 대상 변경

- upload-artifact v4와 download-artifact v4 GitHub Actions를 사용하도록 CI/CD 워크플로를 갱신했습니다 – [@silamon](https://github.com/sponsors/silamon)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10281](https://github.com/aio-libs/aiohttp/issues/10281).

### 기타 내부 변경

- Python 3.12의 3.12.9 이상 버전 또는 Python 3.13.2+를 사용할 때 제로 카피 쓰기 지원을 복원했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  제로 카피 쓰기는 이전에 [**CVE 2024-12254**](https://www.cve.org/CVERecord?id=CVE-2024-12254) 때문에 비활성화되었으며, 이 문제는 해당 Python 버전에서 해결되었습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10137](https://github.com/aio-libs/aiohttp/issues/10137).

---

## 3.11.11 (2024-12-18)

### 버그 수정

- cookies 매개변수를 처리할 때 `ClientSession._cookie_jar`의 `quote_cookie` 설정을 재사용하도록 [`request()`](client_reference.md#aiohttp.ClientSession.request "aiohttp.ClientSession.request")를 변경했습니다. – [@Cycloctane](https://github.com/sponsors/Cycloctane)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10093](https://github.com/aio-libs/aiohttp/issues/10093).
- 일부 정적 타입 검사기(예: pyright)를 위해 `SSLContext`의 타입을 수정했습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10099](https://github.com/aio-libs/aiohttp/issues/10099).
- [`bytearray`](../python/builtins/stdtypes.md#bytearray "(in Python v3.15)")와 [`memoryview`](../python/builtins/stdtypes.md#memoryview "(in Python v3.15)")도 입력으로 허용하도록 [`aiohttp.web.StreamResponse.write()`](web_reference.md#aiohttp.web.StreamResponse.write "aiohttp.web.StreamResponse.write") 어노테이션을 변경했습니다 – [@cdce8p](https://github.com/sponsors/cdce8p)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10154](https://github.com/aio-libs/aiohttp/issues/10154).
- 이전에 스트리밍 다운로드에 사용된 연결이 일시 중지 상태로 풀에 반환될 수 있어 멈추던 문제를 수정했습니다. – [@javitonino](https://github.com/sponsors/javitonino)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10169](https://github.com/aio-libs/aiohttp/issues/10169).

### 새 기능

- 기본 SSL 컨텍스트에서 ALPN을 활성화했습니다. 이로써 이 확장 없이는 동작하지 않는 일부 프록시와의 호환성이 개선됩니다. – [@Cycloctane](https://github.com/sponsors/Cycloctane)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10156](https://github.com/aio-libs/aiohttp/issues/10156).

### 기타 내부 변경

- aiohttp를 [async-solipsism](https://github.com/bmerry/async-solipsism)과 함께 사용할 때 발생할 수 있는 무한 루프를 수정했습니다 – [@bmerry](https://github.com/sponsors/bmerry)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10149](https://github.com/aio-libs/aiohttp/issues/10149).

---

## 3.11.10 (2024-12-05)

### 버그 수정

- `prepare` 중에 파일 시스템에서 파일이 교체되면 잘못된 응답이 나올 수 있던 [`aiohttp.web.FileResponse`](web_reference.md#aiohttp.web.FileResponse "aiohttp.web.FileResponse")의 경쟁 상태를 수정했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10101](https://github.com/aio-libs/aiohttp/issues/10101), [#10113](https://github.com/aio-libs/aiohttp/issues/10113).
- Python 3.13+를 사용할 때 사용 중단된 [`mimetypes.guess_type()`](../python/library/mimetypes.md#mimetypes.guess_type "(in Python v3.15)") 호출을 [`mimetypes.guess_file_type()`](../python/library/mimetypes.md#mimetypes.guess_file_type "(in Python v3.15)")으로 교체했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10102](https://github.com/aio-libs/aiohttp/issues/10102).
- `StreamWriter`에서 제로 카피 쓰기를 비활성화했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10125](https://github.com/aio-libs/aiohttp/issues/10125).

---

## 3.11.9 (2024-12-01)

### 버그 수정

- 후속 연결에서 유효하지 않은 메서드에 대한 로깅이 예기치 않게 예외 수준으로 기록되던 문제를 수정했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10055](https://github.com/aio-libs/aiohttp/issues/10055), [#10076](https://github.com/aio-libs/aiohttp/issues/10076).

### 기타 내부 변경

- C 파서를 사용할 때 헤더 파싱의 성능을 개선했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10073](https://github.com/aio-libs/aiohttp/issues/10073).

---

## 3.11.8 (2024-11-27)

### 기타 내부 변경

- 쿠키가 없을 때 [`aiohttp.ClientResponse`](client_reference.md#aiohttp.ClientResponse "aiohttp.ClientResponse") 객체를 생성하는 성능을 개선했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10029](https://github.com/aio-libs/aiohttp/issues/10029).
- [`aiohttp.ClientResponse`](client_reference.md#aiohttp.ClientResponse "aiohttp.ClientResponse") 객체를 생성하는 성능을 개선했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10030](https://github.com/aio-libs/aiohttp/issues/10030).
- HTTP 요청 수명 주기 동안 객체를 생성하는 성능을 개선했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10037](https://github.com/aio-libs/aiohttp/issues/10037).
- 헤더가 있는 [`aiohttp.web.Response`](web_reference.md#aiohttp.web.Response "aiohttp.web.Response")를 생성하는 성능을 개선했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10043](https://github.com/aio-libs/aiohttp/issues/10043).
- 건너뛸 자동 헤더가 없을 때 요청을 보내는 성능을 개선했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10049](https://github.com/aio-libs/aiohttp/issues/10049).
- 첫 요청에서 유효하지 않은 HTTP 메서드 예외의 로깅을 디버그 수준으로 낮췄습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  브라우저나 다른 클라이언트가 평문 서버에 SSL로 통신하려 하거나 그 반대의 경우가 있을 수 있으므로, 유효하지 않은 메서드로 시작하는 HTTP 요청은 특히 공용 인터넷에 연결된 경우 비교적 흔합니다. 이러한 예외는 아무 문제가 없는데도 로그를 불필요한 내용으로 빠르게 채울 수 있습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10055](https://github.com/aio-libs/aiohttp/issues/10055).

---

## 3.11.7 (2024-11-21)

### 버그 수정

- `Connection` 헤더를 설정할 때 HTTP 클라이언트가 커넥터의 `force_close` 값을 고려하지 않던 문제를 수정했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10003](https://github.com/aio-libs/aiohttp/issues/10003).

### 기타 내부 변경

- HTTP 헤더 직렬화의 성능을 개선했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#10014](https://github.com/aio-libs/aiohttp/issues/10014).

---

## 3.11.6 (2024-11-19)

### 버그 수정

- `ResponseHandler`에 `force_close` 메서드를 복원했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9997](https://github.com/aio-libs/aiohttp/issues/9997).

---

## 3.11.5 (2024-11-19)

### 버그 수정

- `ANY` 메서드가 [`routes()`](web_reference.md#aiohttp.web.UrlDispatcher.routes "aiohttp.web.UrlDispatcher.routes")에 나타나지 않던 문제를 수정했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9899](https://github.com/aio-libs/aiohttp/issues/9899), [#9987](https://github.com/aio-libs/aiohttp/issues/9987).

---

## 3.11.4 (2024-11-18)

### 버그 수정

- `set_options_route`를 호출한 뒤 `StaticResource`가 `OPTIONS` 메서드를 허용하지 않던 문제를 수정했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9972](https://github.com/aio-libs/aiohttp/issues/9972), [#9975](https://github.com/aio-libs/aiohttp/issues/9975), [#9976](https://github.com/aio-libs/aiohttp/issues/9976).

### 기타 내부 변경

- 쿠키가 없을 때 웹 응답을 생성하는 성능을 개선했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9895](https://github.com/aio-libs/aiohttp/issues/9895).

---

## 3.11.3 (2024-11-18)

### 버그 수정

- `dir(aiohttp)`에서 존재하지 않는 `__author__`를 제거했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9918](https://github.com/aio-libs/aiohttp/issues/9918).
- `FlowControlDataQueue` 클래스를 복원했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  이 클래스는 더 이상 내부에서 사용되지 않으며, 다음 메이저 버전에서 영구적으로 제거될 예정입니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9963](https://github.com/aio-libs/aiohttp/issues/9963).

### 기타 내부 변경

- 같은 라우트에 여러 메서드가 등록되어 있을 때 리소스를 해석하는 성능을 개선했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9899](https://github.com/aio-libs/aiohttp/issues/9899).

---

## 3.11.2 (2024-11-14)

### 버그 수정

- 제대로 닫히지 않은 웹소켓 연결이 처리되지 않은 예외를 발생시키던 문제를 수정했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9883](https://github.com/aio-libs/aiohttp/issues/9883).

---

## 3.11.1 (2024-11-14)

### 버그 수정

- `real_url` 없이도 객체를 생성할 수 있도록 [`aiohttp.RequestInfo`](client_reference.md#aiohttp.RequestInfo "aiohttp.RequestInfo")에 하위 호환성 계층을 추가했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9873](https://github.com/aio-libs/aiohttp/issues/9873).

---

## 3.11.0 (2024-11-13)

### 버그 수정

- 서버 지문 다이제스트가 일치하지 않는 상태로 http 프록시를 통해 요청하면 클라이언트 쪽에서 [`aiohttp.ServerFingerprintMismatch`](client_reference.md#aiohttp.ServerFingerprintMismatch "aiohttp.ServerFingerprintMismatch") 예외를 발생시킵니다: aiohttp.ClientSession(headers=headers, connector=TCPConnector(ssl=aiohttp.Fingerprint(mismatch_digest), trust_env=True).request(…) – [@gangj](https://github.com/sponsors/gangj)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#6652](https://github.com/aio-libs/aiohttp/issues/6652).
- 잘못된 타입의 웹소켓 메시지를 받았을 때 웹소켓의 [`aiohttp.ClientWebSocketResponse.receive_str()`](client_reference.md#aiohttp.ClientWebSocketResponse.receive_str "aiohttp.ClientWebSocketResponse.receive_str"), [`aiohttp.ClientWebSocketResponse.receive_bytes()`](client_reference.md#aiohttp.ClientWebSocketResponse.receive_bytes "aiohttp.ClientWebSocketResponse.receive_bytes"), [`aiohttp.web.WebSocketResponse.receive_str()`](web_reference.md#aiohttp.web.WebSocketResponse.receive_str "aiohttp.web.WebSocketResponse.receive_str") 및 [`aiohttp.web.WebSocketResponse.receive_bytes()`](web_reference.md#aiohttp.web.WebSocketResponse.receive_bytes "aiohttp.web.WebSocketResponse.receive_bytes") 메서드가 일반적인 [`TypeError`](../python/builtins/exceptions.md#TypeError "(in Python v3.15)") 대신 새로운 [`aiohttp.WSMessageTypeError`](client_reference.md#aiohttp.WSMessageTypeError "aiohttp.WSMessageTypeError") 예외를 발생시키도록 변경했습니다 – [@ara-25](https://github.com/sponsors/ara-25)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#6800](https://github.com/aio-libs/aiohttp/issues/6800).
- 타입 검사기가 올바른 타입을 알 수 있도록 `TestClient.app`을 `Generic`으로 만들었습니다(불필요한 `client.app is not None` 검사를 피할 수 있습니다) – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8977](https://github.com/aio-libs/aiohttp/issues/8977).
- keep-alive 연결 풀이 LIFO가 아닌 FIFO로 동작하도록 수정했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  keep-alive 연결이 끊어지기 전에 재사용될 가능성이 높아집니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9672](https://github.com/aio-libs/aiohttp/issues/9672).

### 새 기능

- [`aiohttp.web.StreamResponse.enable_compression()`](web_reference.md#aiohttp.web.StreamResponse.enable_compression "aiohttp.web.StreamResponse.enable_compression")에 `strategy` 매개변수를 추가했습니다. 이 매개변수의 값은 [`zlib.compressobj()`](../python/library/zlib.md#zlib.compressobj "(in Python v3.15)") 함수에 전달되어, [`aiohttp.web`](web.md#module-aiohttp.web "aiohttp.web")이 제공하는 데이터에 더 알맞은 압축 알고리즘을 사용할 수 있게 합니다 – [@shootkin](https://github.com/sponsors/shootkin)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#6257](https://github.com/aio-libs/aiohttp/issues/6257).
- `ws_connect`에 `server_hostname` 매개변수를 추가했습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#7941](https://github.com/aio-libs/aiohttp/issues/7941).
- [`ClientWSTimeout`](client_reference.md#aiohttp.ClientWSTimeout "aiohttp.ClientWSTimeout")을 최상위 네임스페이스로 내보냈습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8612](https://github.com/aio-libs/aiohttp/issues/8612).
- `.del_cookie()`에 `secure`/`httponly`/`samesite` 매개변수를 추가했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8956](https://github.com/aio-libs/aiohttp/issues/8956).
- 요청 URL의 오리진이 _base_url과 일치할 때만 기본 인증을 포함하도록 [`ClientSession`](client_reference.md#aiohttp.ClientSession "aiohttp.ClientSession")의 인증 로직을 변경했습니다. 일치하지 않으면 인증이 포함되지 않습니다 – [@MaximZemskov](https://github.com/sponsors/MaximZemskov)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8966](https://github.com/aio-libs/aiohttp/issues/8966), [#9466](https://github.com/aio-libs/aiohttp/issues/9466).
- [`ClientSession`](client_reference.md#aiohttp.ClientSession "aiohttp.ClientSession")에 `proxy`와 `proxy_auth` 매개변수를 추가했습니다 – [@meshya](https://github.com/sponsors/meshya)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9207](https://github.com/aio-libs/aiohttp/issues/9207).
- `FormData`에 `default_to_multipart` 매개변수를 추가했습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9335](https://github.com/aio-libs/aiohttp/issues/9335).
- 웹소켓용 [`send_frame()`](client_reference.md#aiohttp.ClientWebSocketResponse.send_frame "aiohttp.ClientWebSocketResponse.send_frame")과 [`send_frame()`](web_reference.md#aiohttp.web.WebSocketResponse.send_frame "aiohttp.web.WebSocketResponse.send_frame")을 추가했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9348](https://github.com/aio-libs/aiohttp/issues/9348).
- `base_url` 매개변수에서 경로를 지원하도록 [`ClientSession`](client_reference.md#aiohttp.ClientSession "aiohttp.ClientSession")을 변경했습니다. `base_url` 경로는 `/`로 끝나야 합니다 – [@Cycloctane](https://github.com/sponsors/Cycloctane)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9530](https://github.com/aio-libs/aiohttp/issues/9530).
- Cython 구현으로 웹소켓 메시지를 읽는 성능을 개선했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9543](https://github.com/aio-libs/aiohttp/issues/9543), [#9554](https://github.com/aio-libs/aiohttp/issues/9554), [#9556](https://github.com/aio-libs/aiohttp/issues/9556), [#9558](https://github.com/aio-libs/aiohttp/issues/9558), [#9636](https://github.com/aio-libs/aiohttp/issues/9636), [#9649](https://github.com/aio-libs/aiohttp/issues/9649), [#9781](https://github.com/aio-libs/aiohttp/issues/9781).
- 라이터가 버퍼를 강제로 비우기 전의 한계를 조정할 수 있도록 [`WebSocketResponse`](web_reference.md#aiohttp.web.WebSocketResponse "aiohttp.web.WebSocketResponse")에 `writer_limit`를 추가했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9572](https://github.com/aio-libs/aiohttp/issues/9572).
- 로깅이 활성화되었는지 동적으로 확인할 수 있도록 [`aiohttp.abc.AbstractAccessLogger`](abc.md#aiohttp.abc.AbstractAccessLogger "aiohttp.abc.AbstractAccessLogger")에 [`enabled`](abc.md#aiohttp.abc.AbstractAccessLogger.enabled "aiohttp.abc.AbstractAccessLogger.enabled") 프로퍼티를 추가했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9822](https://github.com/aio-libs/aiohttp/issues/9822).

### 사용 중단(다음 메이저 릴리스에서 제거)

- [`ws_connect()`](client_reference.md#aiohttp.ClientSession.ws_connect "aiohttp.ClientSession.ws_connect")에서 더 이상 쓰이지 않는 timeout: float와 receive_timeout: Optional[float]를 사용 중단합니다. 웹소켓 수신 타임아웃 기본값을 None에서 10.0으로 변경합니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#3945](https://github.com/aio-libs/aiohttp/issues/3945).

### 제거 및 하위 호환되지 않는 호환성 파괴 변경

- Python 3.8 지원을 중단했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8797](https://github.com/aio-libs/aiohttp/issues/8797).
- yarl 최소 버전을 1.17.0으로 올렸습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8909](https://github.com/aio-libs/aiohttp/issues/8909), [#9079](https://github.com/aio-libs/aiohttp/issues/9079), [#9305](https://github.com/aio-libs/aiohttp/issues/9305), [#9574](https://github.com/aio-libs/aiohttp/issues/9574).
- 더 이상 사용되지 않는 `is_ipv6_address`와 `is_ip4_address` 헬퍼를 제거했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9344](https://github.com/aio-libs/aiohttp/issues/9344).
- 클라이언트 성능을 개선하기 위해 `ClientRequest.connection_key`를 NamedTuple로 변경했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9365](https://github.com/aio-libs/aiohttp/issues/9365).
- `FlowControlDataQueue`가 `WebSocketDataQueue`로 교체되었습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9685](https://github.com/aio-libs/aiohttp/issues/9685).
- 클라이언트 성능을 개선하기 위해 `ClientRequest.request_info`를 NamedTuple로 변경했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9692](https://github.com/aio-libs/aiohttp/issues/9692).

### 패키징 업데이트 및 다운스트림을 위한 참고 사항

- 프로퍼티 캐싱에 `propcache` 패키지를 사용하도록 전환했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  `propcache` 패키지는 `yarl`의 프로퍼티 캐싱 코드에서 파생되었으며, 여러 프로젝트에서 이를 따로 유지 관리하지 않도록 분리되었습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9394](https://github.com/aio-libs/aiohttp/issues/9394).
- 유지 관리를 쉽게 하기 위해 `aiohttp.http_websocket`을 여러 파일로 나눴습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9542](https://github.com/aio-libs/aiohttp/issues/9542), [#9552](https://github.com/aio-libs/aiohttp/issues/9552).

### 기여자 대상 변경

- 다이어그램 이미지 생성기를 `blockdiag`에서 `GraphViz`로 변경했습니다. 이제 문서를 생성하려면 GraphViz 실행 파일이 $PATH 또는 sphinx 빌드 설정에 포함되어 있어야 합니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9359](https://github.com/aio-libs/aiohttp/issues/9359).

### 기타 내부 변경

- 일부 형태의 암시적 연결을 피하기 위해 flake8 설정을 추가했습니다. – [@booniepepper](https://github.com/sponsors/booniepepper)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#7731](https://github.com/aio-libs/aiohttp/issues/7731).
- 프록시에서 keep-alive 지원을 활성화했습니다(원래 몇 년 전에 비활성화되었습니다) – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8920](https://github.com/aio-libs/aiohttp/issues/8920).
- Unix 경로만 전달된 경우 TCP에서 수신 대기하지 않도록 웹 진입점을 변경했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9033](https://github.com/aio-libs/aiohttp/issues/9033).
- [`aiohttp.test_utils.TestClient`](testing.md#aiohttp.test_utils.TestClient "aiohttp.test_utils.TestClient")의 클라이언트 세션에서 실패한 요청의 자동 재시도를 비활성화했습니다(테스트의 오류를 숨길 가능성이 있었습니다) – [@ShubhAgarwal-dev](https://github.com/sponsors/ShubhAgarwal-dev)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9141](https://github.com/aio-libs/aiohttp/issues/9141).
- 리버스 프록시에서의 경쟁 상태를 줄이기 위해 웹의 `keepalive_timeout` 기본값을 약 한 시간으로 변경했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9285](https://github.com/aio-libs/aiohttp/issues/9285).
- 클라이언트 요청 수명 주기 동안 생성되는 스트림 객체에 필요한 메모리를 줄였습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9407](https://github.com/aio-libs/aiohttp/issues/9407).
- 내부 `DataQueue`의 성능을 개선했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9659](https://github.com/aio-libs/aiohttp/issues/9659).
- 가장 흔한 메시지 타입에 대해 웹소켓의 `receive`를 호출하는 성능을 개선했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9679](https://github.com/aio-libs/aiohttp/issues/9679).
- 내부 헬퍼 메서드 `method_must_be_empty_body`와 `status_code_must_be_empty_body`를 단순한 set 조회로 교체했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9722](https://github.com/aio-libs/aiohttp/issues/9722).
- `limit_per_host`가 없을 때 [`aiohttp.BaseConnector`](client_reference.md#aiohttp.BaseConnector "aiohttp.BaseConnector")의 성능을 개선했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9756](https://github.com/aio-libs/aiohttp/issues/9756).
- 본문이 없을 때 HTTP 요청을 보내는 성능을 개선했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9757](https://github.com/aio-libs/aiohttp/issues/9757).
- 프로토콜이 일시 중지되지 않았을 때 `WebsocketWriter`의 성능을 개선했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9796](https://github.com/aio-libs/aiohttp/issues/9796).
- `StreamWriter`에 제로 카피 쓰기를 구현했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9839](https://github.com/aio-libs/aiohttp/issues/9839).

---

## 3.10.11 (2024-11-13)

### 버그 수정

- 이제 클라이언트로 요청을 보낼 때 리디렉션이 제공한 인증이 지정된 `auth`보다 우선합니다 – [@PLPeeters](https://github.com/sponsors/PLPeeters)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9436](https://github.com/aio-libs/aiohttp/issues/9436).
- [`WebSocketResponse.close()`](web_reference.md#aiohttp.web.WebSocketResponse.close "aiohttp.web.WebSocketResponse.close")가 닫기 메시지를 보낸 뒤 타임아웃 시간 안에 들어온 닫기 이외의 메시지를 버리도록 수정했습니다 – [@lenard-mosys](https://github.com/sponsors/lenard-mosys)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9506](https://github.com/aio-libs/aiohttp/issues/9506).
- 타임아웃 이후 새 연결 슬롯을 얻으려 할 때 발생할 수 있던 교착 상태를 수정했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  커넥터가 취소에 안전하지 않았습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9670](https://github.com/aio-libs/aiohttp/issues/9670), [#9671](https://github.com/aio-libs/aiohttp/issues/9671).
- 멀티바이트 데이터에서 웹소켓 흐름 제어 계산이 실제보다 적게 집계하던 문제를 수정했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9686](https://github.com/aio-libs/aiohttp/issues/9686).
- 순수 Python 파서가 청크 확장을 잘못 파싱하던 문제를 수정했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9851](https://github.com/aio-libs/aiohttp/issues/9851).
- 시스템 라우트가 미들웨어 캐시를 오염시키던 문제를 수정했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9852](https://github.com/aio-libs/aiohttp/issues/9852).

### 제거 및 하위 호환되지 않는 호환성 파괴 변경

- 연결을 재사용할 수 있을 때 커넥터의 성능을 개선했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  `BaseConnector.connect`를 서브클래싱하여 사용자 지정 로직으로 교체했다면 `ceil_timeout`을 추가해야 합니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9600](https://github.com/aio-libs/aiohttp/issues/9600).

### 기타 내부 변경

- 쿠키가 없을 때 클라이언트 요청 수명 주기의 성능을 개선했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9470](https://github.com/aio-libs/aiohttp/issues/9470).
- 라이터가 동기적으로 완료될 수 있을 때 클라이언트 요청을 보내는 성능을 개선했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9485](https://github.com/aio-libs/aiohttp/issues/9485).
- HTTP 헤더 직렬화의 성능을 개선했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9603](https://github.com/aio-libs/aiohttp/issues/9603).
- asyncio가 SSL 연결을 누수하던 근본 버그가 업스트림에서 수정되었으므로, 이제 Python 3.12.7+와 3.13.1+에서는 [`aiohttp.TCPConnector`](client_reference.md#aiohttp.TCPConnector "aiohttp.TCPConnector")에 전달한 `enable_cleanup_closed`가 무시됩니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9726](https://github.com/aio-libs/aiohttp/issues/9726), [#9736](https://github.com/aio-libs/aiohttp/issues/9736).

---

## 3.10.10 (2024-10-10)

### 버그 수정

- `AsyncResolver`의 오류 메시지가 무시되어 사라지던 문제를 수정했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9451](https://github.com/aio-libs/aiohttp/issues/9451), [#9455](https://github.com/aio-libs/aiohttp/issues/9455).

### 새 기능

- DNS 해석 오류를 다른 커넥터 오류와 구분하기 위해 [`aiohttp.ClientConnectorDNSError`](client_reference.md#aiohttp.ClientConnectorDNSError "aiohttp.ClientConnectorDNSError")를 추가했습니다 – [@mstojcevich](https://github.com/sponsors/mstojcevich)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8455](https://github.com/aio-libs/aiohttp/issues/8455).

### 기타 내부 변경

- 경쟁 상태의 가능성을 줄이기 위해 DNS 해석 조절 코드를 단순화했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9454](https://github.com/aio-libs/aiohttp/issues/9454).

---

## 3.10.9 (2024-10-04)

### 버그 수정

- 프록시를 사용하지 않을 때도 프록시 헤더가 `ConnectionKey` 해시에 사용되던 문제를 수정했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  기본 헤더를 사용하면 프록시 헤더에도 사용됩니다. 이로 인해 이미 사용할 수 있는 연결이 있는데도 필요하지 않은 연결이 생성될 수 있었습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9368](https://github.com/aio-libs/aiohttp/issues/9368).
- [`ClientSession.request()`](client_reference.md#aiohttp.ClientSession.request "aiohttp.ClientSession.request") 및 관련 메서드의 `trace_request_ctx` 매개변수 타입을 넓혔습니다 – [@layday](https://github.com/sponsors/layday)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9397](https://github.com/aio-libs/aiohttp/issues/9397).

### 제거 및 하위 호환되지 않는 호환성 파괴 변경

- 단일 호스트 연결 타임아웃 이후 다음 호스트를 시도하지 않던 문제를 수정했습니다 – [@brettdh](https://github.com/sponsors/brettdh)님 제공.

  이 올바른 동작이 기본으로 이루어지도록 기본 클라이언트 [`aiohttp.ClientTimeout`](client_reference.md#aiohttp.ClientTimeout "aiohttp.ClientTimeout") 매개변수가 30초의 `sock_connect` 타임아웃을 포함하도록 변경되었습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#7342](https://github.com/aio-libs/aiohttp/issues/7342).

### 기타 내부 변경

- Python 3.12+에서 호스트를 해석하는 성능을 개선했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9342](https://github.com/aio-libs/aiohttp/issues/9342).
- 클라이언트 요청 수명 주기 동안 생성되는 타이머 객체에 필요한 메모리를 줄였습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9406](https://github.com/aio-libs/aiohttp/issues/9406).

---

## 3.10.8 (2024-09-28)

### 버그 수정

- 타임아웃 시 취소가 위쪽으로 새어 나가던 문제를 수정했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9326](https://github.com/aio-libs/aiohttp/issues/9326).

---

## 3.10.7 (2024-09-27)

### 버그 수정

- 호스트에 기본이 아닌 포트나 IPv6 주소가 포함된 경우 웹 요청의 [`URL`](https://yarl.aio-libs.org/en/stable/api/#yarl.URL "(yarl에서)") 조립을 수정했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9309](https://github.com/aio-libs/aiohttp/issues/9309).

### 기타 내부 변경

- URL이 절대 URL인지 판별하는 성능을 개선했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  `absolute` 프로퍼티는 `URL.is_absolute()` 메서드보다 성능이 좋으며, 최신 버전의 yarl을 사용할 때 권장됩니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9171](https://github.com/aio-libs/aiohttp/issues/9171).
- 이제 `yarl`이 처리할 수 있는 코드를 교체했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9301](https://github.com/aio-libs/aiohttp/issues/9301).

---

## 3.10.6 (2024-09-24)

### 버그 수정

- [`aiohttp.ClientConnectionResetError`](client_reference.md#aiohttp.ClientConnectionResetError "aiohttp.ClientConnectionResetError")를 추가했습니다. 이전에 [`ConnectionResetError`](../python/builtins/exceptions.md#ConnectionResetError "(in Python v3.15)")를 던지던 클라이언트 코드는 이제 이 예외를 던집니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9137](https://github.com/aio-libs/aiohttp/issues/9137).
- 웹 핸들러에서 닫히지 않은 전송으로 인한 `ResourceWarning`을 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8875](https://github.com/aio-libs/aiohttp/issues/8875).
- resolve_host()의 ‘Task was destroyed but is pending’ 오류를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8967](https://github.com/aio-libs/aiohttp/issues/8967).
- 스트리밍 페이로드 데이터에서 `fileno`가 실패할 때 `OSError` 대신 `AttributeError`를 발생시키는 일부 파일류 객체(예: `tarfile.extractfile()`)의 처리를 수정했습니다 – [@ReallyReivax](https://github.com/sponsors/ReallyReivax)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#6732](https://github.com/aio-libs/aiohttp/issues/6732).
- 웹 라우터가 미리 인코딩된 URL과 일치하지 않던 문제를 수정했습니다(yarl 1.9.6+ 필요) – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8898](https://github.com/aio-libs/aiohttp/issues/8898), [#9267](https://github.com/aio-libs/aiohttp/issues/9267).
- 정규식 패턴이 포함된 경로로 여러 메서드의 라우트를 추가하려 할 때 발생하던 오류를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8998](https://github.com/aio-libs/aiohttp/issues/8998).
- 본문이 `Payload`일 때의 `Response.text`를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#6485](https://github.com/aio-libs/aiohttp/issues/6485).
- 본문이 제공되지 않았을 때 압축된 요청이 실패하던 문제를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9108](https://github.com/aio-libs/aiohttp/issues/9108).
- 이전 메시지가 완전히 전송되지 않았는데 클라이언트가 연결을 잘못 재사용하던 문제를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8992](https://github.com/aio-libs/aiohttp/issues/8992).
- keepalive 타임아웃 시점에 서버가 연결을 잘못 닫을 수 있던 경쟁 상태를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9140](https://github.com/aio-libs/aiohttp/issues/9140).
- Transfer-Encoding 값이 여러 개일 때 Python 파서의 청크 처리를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8823](https://github.com/aio-libs/aiohttp/issues/8823).
- 서버가 연결을 끊는 대신 500 응답을 보내도록 100-continue 이후의 오류 처리를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8876](https://github.com/aio-libs/aiohttp/issues/8876).
- 응답에 콘텐츠가 없을 때 기본 Content-Type 헤더를 추가하지 않도록 했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8858](https://github.com/aio-libs/aiohttp/issues/8858).
- `https://:password@host`처럼 사용자 이름이 비어 있는(길이가 0인) URL 자격 증명 지원을 추가했습니다 – [@shuckc](https://github.com/sponsors/shuckc)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#6494](https://github.com/aio-libs/aiohttp/issues/6494).
- 어차피 발생할 예외를 `web.run_app()`에서 로깅하지 않도록 했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#6807](https://github.com/aio-libs/aiohttp/issues/6807).
- pytest 서버 픽스처에서 IPv6 주소 바인딩을 구현했습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#4650](https://github.com/aio-libs/aiohttp/issues/4650).
- Resolver에서 `getnameinfo()`의 플래그를 잘못 사용하던 문제를 수정했습니다 – [@GitNMLee](https://github.com/sponsors/GitNMLee)님 제공.

  이제 Resolver가 링크 로컬 IPv6 주소를 올바르게 처리할 수 있습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9032](https://github.com/aio-libs/aiohttp/issues/9032).
- EOF를 보낸 뒤 StreamResponse.prepared가 True를 반환하도록 수정했습니다 – [@arthurdarcet](https://github.com/sponsors/arthurdarcet)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#5343](https://github.com/aio-libs/aiohttp/issues/5343).
- 기본적으로 빈 페이로드를 사용하도록 `make_mocked_request()`를 변경했습니다 – [@rahulnht](https://github.com/sponsors/rahulnht)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#7167](https://github.com/aio-libs/aiohttp/issues/7167).
- `ClientResponseError.headers`에 더 정확한 타입을 사용하여, 이를 사용할 때의 일부 타입 오류를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8768](https://github.com/aio-libs/aiohttp/issues/8768).
- 유효하지 않은 응답을 반환하면 500 응답을 보내도록 동작을 변경했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8845](https://github.com/aio-libs/aiohttp/issues/8845).
- 닫힌 세션에서 응답을 읽을 때 타임아웃을 기다리는 대신 즉시 오류를 발생시키도록 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8878](https://github.com/aio-libs/aiohttp/issues/8878).
- 한 정리 컨텍스트에서 발생한 `CancelledError`가 다른 컨텍스트의 완료를 막던 문제를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8908](https://github.com/aio-libs/aiohttp/issues/8908).
- 절대 URL에 대해 `Response.clone()`에서 스킴/호스트를 변경하는 동작을 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8990](https://github.com/aio-libs/aiohttp/issues/8990).
- 호스트가 빈 문자열일 때의 `Site.name`을 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8929](https://github.com/aio-libs/aiohttp/issues/8929).
- C 파서의 동작과 일치하도록, 닫기 메시지 이후의 메시지를 거부하게 Python 파서를 변경했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9018](https://github.com/aio-libs/aiohttp/issues/9018).
- 서로 다른 스레드의 여러 이벤트 루프를 사용할 때 [`aiohttp.TCPConnector`](client_reference.md#aiohttp.TCPConnector "aiohttp.TCPConnector") 안에서 `SSLContext`를 생성하는 동작을 수정했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9029](https://github.com/aio-libs/aiohttp/issues/9029).
- (Python 3.11+에서) 태스크 취소가 잘못 억제될 수 있던 일부 예외적인 경우를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9030](https://github.com/aio-libs/aiohttp/issues/9030).
- `HttpProcessingError`에서 예외 정보가 유실되던 문제를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9052](https://github.com/aio-libs/aiohttp/issues/9052).
- `If-None-Match`가 약한 비교를 사용하지 않던 문제를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9063](https://github.com/aio-libs/aiohttp/issues/9063).
- 응답 텍스트를 가져올 때 잘못 인코딩된 문자 집합이 문자 집합 감지기로 대체되지 않고 비정상 종료를 일으키던 문제를 수정했습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9160](https://github.com/aio-libs/aiohttp/issues/9160).
- 손상된 HTTP 메시지를 보내지 않도록 reason 값의 n을 거부하게 했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9167](https://github.com/aio-libs/aiohttp/issues/9167).
- `async with` 컨텍스트 밖에서 호출될 때만 연결을 해제하도록 [`ClientResponse.raise_for_status()`](client_reference.md#aiohttp.ClientResponse.raise_for_status "aiohttp.ClientResponse.raise_for_status")를 변경했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9239](https://github.com/aio-libs/aiohttp/issues/9239).

### 새 기능

- `yarl`이 허용하는 기반 타입과 일치하도록 `params`의 타입을 개선했습니다 – [@lpetre](https://github.com/sponsors/lpetre)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8564](https://github.com/aio-libs/aiohttp/issues/8564).
- Python 3.13 지원을 선언했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8748](https://github.com/aio-libs/aiohttp/issues/8748).

### 제거 및 하위 호환되지 않는 호환성 파괴 변경

- 미들웨어 성능을 개선했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  `set_current_app` 메서드는 더 이상 사용되지 않고 외부 호출자가 사용할 가능성도 낮으므로 `UrlMappingMatchInfo`에서 제거되었습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9200](https://github.com/aio-libs/aiohttp/issues/9200).
- yarl 최소 버전을 1.12.0으로 올렸습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9267](https://github.com/aio-libs/aiohttp/issues/9267).

### 문서 개선

- `handle_signals=True`를 사용할 때 `AppRunner`와 `ServerRunner`에서 `GracefulExit`를 처리해야 한다는 점을 명확히 했습니다. – [@Daste745](https://github.com/sponsors/Daste745)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#4414](https://github.com/aio-libs/aiohttp/issues/4414).
- ClientSession의 auth 매개변수가 유지되며, 다른 오리진으로 리디렉션되는 동안을 포함해 모든 오리진으로 보내는 모든 요청에 포함된다는 점을 명확히 했습니다. – [@MaximZemskov](https://github.com/sponsors/MaximZemskov)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#6764](https://github.com/aio-libs/aiohttp/issues/6764).
- 어떤 타임아웃에서 어떤 타임아웃 예외가 발생하는지 명확히 했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8968](https://github.com/aio-libs/aiohttp/issues/8968).
- 현재 코드와 일치하도록 `ClientSession` 매개변수를 갱신했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8991](https://github.com/aio-libs/aiohttp/issues/8991).

### 패키징 업데이트 및 다운스트림을 위한 참고 사항

- 인터넷 접근이 필요하지 않도록 `test_client_session_timeout_zero`를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9004](https://github.com/aio-libs/aiohttp/issues/9004).

### 기타 내부 변경

- 건너뛸 자동 헤더가 없을 때 요청을 보내는 성능을 개선했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8847](https://github.com/aio-libs/aiohttp/issues/8847).
- `aiohttp.TraceRequestHeadersSentParams`를 내보냈습니다 – [@Hadock-is-ok](https://github.com/sponsors/Hadock-is-ok)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8947](https://github.com/aio-libs/aiohttp/issues/8947).
- 활성 추적이 없을 때 http 라이터에서 추적 오버헤드가 발생하지 않도록 했습니다 – user:[`](#id1)bdraco`님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9031](https://github.com/aio-libs/aiohttp/issues/9031).
- reify Cython 구현의 성능을 개선했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9054](https://github.com/aio-libs/aiohttp/issues/9054).
- 질의 매개변수를 확장하는 데 `URL.extend_query()`를 사용합니다(yarl 1.11.0+ 필요) – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  yarl이 1.11.0보다 오래된 버전이면 직접 작성한 이전의 느린 버전을 사용합니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9068](https://github.com/aio-libs/aiohttp/issues/9068).
- 호스트가 IP 주소인지 확인하는 성능을 개선했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9095](https://github.com/aio-libs/aiohttp/issues/9095).
- 미들웨어의 성능을 크게 개선했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  이제 미들웨어 래퍼의 구성이 캐시되며, 요청마다가 아니라 핸들러마다 한 번만 만들어집니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9158](https://github.com/aio-libs/aiohttp/issues/9158), [#9170](https://github.com/aio-libs/aiohttp/issues/9170).
- 웹 요청의 성능을 개선했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9168](https://github.com/aio-libs/aiohttp/issues/9168), [#9169](https://github.com/aio-libs/aiohttp/issues/9169), [#9172](https://github.com/aio-libs/aiohttp/issues/9172), [#9174](https://github.com/aio-libs/aiohttp/issues/9174), [#9175](https://github.com/aio-libs/aiohttp/issues/9175), [#9241](https://github.com/aio-libs/aiohttp/issues/9241).
- 응답 준비 훅이 없을 때 웹 요청을 시작하는 성능을 개선했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9173](https://github.com/aio-libs/aiohttp/issues/9173).
- 쿠키 만료 처리의 성능을 크게 개선했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  더 잘 확장되도록 쿠키 만료 처리를 선형 탐색 대신 [`heapq`](../python/library/heapq.md#module-heapq "(in Python v3.15)")를 사용하도록 다시 설계했습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9203](https://github.com/aio-libs/aiohttp/issues/9203).
- 쿠키 필터링 속도를 크게 높였습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#9204](https://github.com/aio-libs/aiohttp/issues/9204).

---

## 3.10.5 (2024-08-19)

### 버그 수정

- [`aiohttp.ContentTypeError`](client_reference.md#aiohttp.ContentTypeError "aiohttp.ContentTypeError")가 발생할 때 [`aiohttp.ClientResponse.json()`](client_reference.md#aiohttp.ClientResponse.json "aiohttp.ClientResponse.json")이 `status`를 설정하지 않던 문제를 수정했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8742](https://github.com/aio-libs/aiohttp/issues/8742).

### 기타 내부 변경

- 웹소켓 리더의 성능을 개선했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8736](https://github.com/aio-libs/aiohttp/issues/8736), [#8747](https://github.com/aio-libs/aiohttp/issues/8747).

---

## 3.10.4 (2024-08-17)

### 버그 수정

- BodyPartReader의 base64 청크 디코딩을 수정했습니다 – [@hyzyla](https://github.com/sponsors/hyzyla)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#3867](https://github.com/aio-libs/aiohttp/issues/3867).
- 서버 쪽 웹소켓을 닫을 때 닫기 코드가 클라이언트에 전달되지 않던 경쟁 상태를 수정했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8680](https://github.com/aio-libs/aiohttp/issues/8680).
- 웹소켓 하트비트가 발생시킨 예외가 소비되지 않던 문제를 수정했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  하트비트 ping이 예외를 발생시키면 그 예외가 소비되지 않고 경고로 로깅되었습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8685](https://github.com/aio-libs/aiohttp/issues/8685).
- 청크 구분자가 네트워크 청크와 우연히 맞물릴 때 Python 파서에서 발생하던 예외적인 경우를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8720](https://github.com/aio-libs/aiohttp/issues/8720).

### 문서 개선

- 지원되는 라이브러리에 `aiohttp-apischema`를 추가했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8700](https://github.com/aio-libs/aiohttp/issues/8700).

### 기타 내부 변경

- Python 3.12+에서 요청 핸들러를 시작하는 성능을 개선했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  이 변경은 요청이 연결되는 부분에서 Python 3.12+에 같은 최적화를 적용하기 위한 [#8661](https://github.com/aio-libs/aiohttp/issues/8661)의 후속 작업입니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8681](https://github.com/aio-libs/aiohttp/issues/8681).

---

## 3.10.3 (2024-08-10)

### 버그 수정

- 스트림 버퍼가 경계를 여러 read() 호출에 걸쳐 나눌 때의 멀티파트 읽기를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8653](https://github.com/aio-libs/aiohttp/issues/8653).
- `SSLContext`를 생성하기 위해 [`aiohttp.TCPConnector`](client_reference.md#aiohttp.TCPConnector "aiohttp.TCPConnector")가 이벤트 루프에서 블로킹 I/O를 수행하던 문제를 수정했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  블로킹 I/O는 검증 모드마다 한 번만 발생했습니다. 그러나 `SSLContext` 생성이 느리면 이벤트 루프가 오랫동안 블로킹될 수 있었으며, 이는 디스크 캐시가 아직 없는 시작 과정에서 더 발생하기 쉽습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8672](https://github.com/aio-libs/aiohttp/issues/8672).

### 기타 내부 변경

- 타임아웃이 없을 때 [`receive()`](client_reference.md#aiohttp.ClientWebSocketResponse.receive "aiohttp.ClientWebSocketResponse.receive")와 [`receive()`](web_reference.md#aiohttp.web.WebSocketResponse.receive "aiohttp.web.WebSocketResponse.receive")의 성능을 개선했습니다. – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  타임아웃 컨텍스트 관리자가 [`receive()`](client_reference.md#aiohttp.ClientWebSocketResponse.receive "aiohttp.ClientWebSocketResponse.receive")와 [`receive()`](web_reference.md#aiohttp.web.WebSocketResponse.receive "aiohttp.web.WebSocketResponse.receive") 메서드에서 소비되는 시간의 최대 50%를 차지했으므로, 이제 타임아웃이 없을 때는 이를 사용하지 않습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8660](https://github.com/aio-libs/aiohttp/issues/8660).
- Python 3.12+에서 요청 핸들러를 시작하는 성능을 개선했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8661](https://github.com/aio-libs/aiohttp/issues/8661).
- HTTP keep-alive 확인의 성능을 개선했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  이전에는 keep-alive 연결의 요청을 처리할 때 keep-alive 확인이 매초 이루어졌습니다. 이제는 확인이 너무 일찍 실행되면 그 대신 일정이 다시 잡힙니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8662](https://github.com/aio-libs/aiohttp/issues/8662).
- 무작위 웹소켓 마스크 생성의 성능을 개선했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8667](https://github.com/aio-libs/aiohttp/issues/8667).

---

## 3.10.2 (2024-08-08)

### 버그 수정

- 순환 심볼릭 링크에 대한 서버의 검사가 Python 3.13과 호환되도록 수정했습니다 – [@steverep](https://github.com/sponsors/steverep)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8565](https://github.com/aio-libs/aiohttp/issues/8565).
- Upgrade 요청을 무시할 때 요청 본문을 읽지 않던 문제를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8597](https://github.com/aio-libs/aiohttp/issues/8597).
- 핸들러가 이미 완료되었는데도 종료가 타임아웃까지 기다리던 예외적인 경우를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8611](https://github.com/aio-libs/aiohttp/issues/8611).
- `npipe://`, `tcp://`, `unix://` URL로의 연결을 수정했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8632](https://github.com/aio-libs/aiohttp/issues/8632).
- 웹소켓 ping 태스크가 너무 일찍 가비지 컬렉션되던 문제를 수정했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  이벤트 루프가 태스크에 대한 약한 참조만 보유하므로 웹소켓 ping 태스크가 너무 일찍 가비지 컬렉션될 위험이 조금 있었습니다. 태스크에 대한 강한 참조를 보유하도록 하여 가비지 컬렉션 위험을 수정했습니다. 또한 이제 Python 3.12+에서는 태스크를 즉시(eager) 예약하여, 태스크가 곧바로 완료되고 태스크에 대한 참조를 보유하지 않아도 될 가능성을 높였습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8641](https://github.com/aio-libs/aiohttp/issues/8641).
- 압축된 파일 변형에 대해 심볼릭 링크를 잘못 따라가던 문제를 수정했습니다 – [@steverep](https://github.com/sponsors/steverep)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8652](https://github.com/aio-libs/aiohttp/issues/8652).

### 제거 및 하위 호환되지 않는 호환성 파괴 변경

- 3.10.0에서 실수로 잠시 추가되었던 `Request.wait_for_disconnection()`을 제거했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8636](https://github.com/aio-libs/aiohttp/issues/8636).

### 기여자 대상 변경

- Python 3.13과 호환되도록 `Path.stat()`과 `Path.is_dir()`의 몽키 패치를 수정했습니다 – [@steverep](https://github.com/sponsors/steverep)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8551](https://github.com/aio-libs/aiohttp/issues/8551).

### 기타 내부 변경

- 메시지를 자주 보내거나 받을 때의 웹소켓 성능을 개선했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  `asyncio.TimerHandle`의 생성과 취소 횟수를 줄여 `asyncio` 스케줄링 오버헤드가 감소하도록 웹소켓 하트비트 스케줄링 알고리즘을 개선했습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8608](https://github.com/aio-libs/aiohttp/issues/8608).
- 여러 타입 어노테이션을 조금씩 개선했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8634](https://github.com/aio-libs/aiohttp/issues/8634).

---

## 3.10.1 (2024-08-03)

### 버그 수정

- [`receive()`](client_reference.md#aiohttp.ClientWebSocketResponse.receive "aiohttp.ClientWebSocketResponse.receive")를 종료하고 [`ServerTimeoutError`](client_reference.md#aiohttp.ServerTimeoutError "aiohttp.ServerTimeoutError")를 반환하도록 웹소켓 서버 하트비트 타임아웃 로직을 수정했습니다 – [@arcivanov](https://github.com/sponsors/arcivanov)님 제공.

  웹소켓 pong 메시지를 받지 못했을 때 [`receive()`](client_reference.md#aiohttp.ClientWebSocketResponse.receive "aiohttp.ClientWebSocketResponse.receive") 작업이 종료되지 않았습니다. 이 변경으로 `_pong_not_received`가 `reader`에 오류 메시지를 공급하여, 대기 중인 [`receive()`](client_reference.md#aiohttp.ClientWebSocketResponse.receive "aiohttp.ClientWebSocketResponse.receive")가 종료되고 오류 메시지를 반환합니다. 이 오류 메시지에는 [`ServerTimeoutError`](client_reference.md#aiohttp.ServerTimeoutError "aiohttp.ServerTimeoutError") 예외가 들어 있습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8540](https://github.com/aio-libs/aiohttp/issues/8540).
- 슬래시 뒤에서 변수 앞에 고정 문자열이 있을 때 url 디스패처 인덱스가 일치하지 않던 문제를 수정했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8566](https://github.com/aio-libs/aiohttp/issues/8566).

### 제거 및 하위 호환되지 않는 호환성 파괴 변경

- 실행 중인 이벤트 루프 없이 [`aiohttp.TCPConnector`](client_reference.md#aiohttp.TCPConnector "aiohttp.TCPConnector"), [`aiohttp.ClientSession`](client_reference.md#aiohttp.ClientSession "aiohttp.ClientSession"), `ThreadedResolver`, [`aiohttp.web.Server`](web_reference.md#aiohttp.web.Server "aiohttp.web.Server") 또는 [`aiohttp.CookieJar`](client_reference.md#aiohttp.CookieJar "aiohttp.CookieJar") 인스턴스를 생성하면 이제 [`RuntimeError`](../python/builtins/exceptions.md#RuntimeError "(in Python v3.15)") 예외가 발생합니다 – [@asvetlov](https://github.com/sponsors/asvetlov)님 제공.

  실행 중인 이벤트 루프 없이 이러한 객체를 생성하는 것은 버전 3.5.0에서 릴리스된 [#3372](https://github.com/aio-libs/aiohttp/issues/3372)에서 사용 중단되었습니다.

  이 변경은 버전 3.10.0에서 [#6378](https://github.com/aio-libs/aiohttp/issues/6378)로 처음 포함되었습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8555](https://github.com/aio-libs/aiohttp/issues/8555), [#8583](https://github.com/aio-libs/aiohttp/issues/8583).

---

## 3.10.0 (2024-07-30)

### 버그 수정

- 정적 압축 파일의 `Content-Type`과 `Content-Encoding` 서버 응답 헤더를 수정했습니다 – [@steverep](https://github.com/sponsors/steverep)님 제공.

  이제 서버는 압축 파일에 알맞은 `Content-Type`(예: `"application/gzip"`)으로 응답하고 `Content-Encoding` 헤더를 생략합니다. 대부분의 클라이언트가 이러한 응답을 더 이상 기본적으로 압축 해제하지 않는다는 점을 예상해야 합니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#4462](https://github.com/aio-libs/aiohttp/issues/4462).
- CookieJar 구현에서 쿠키 만료 호출이 중복되던 문제를 수정했습니다

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#7784](https://github.com/aio-libs/aiohttp/issues/7784).
- 응답을 준비할 때 파일의 존재와 접근 가능 여부를 확인하도록 `FileResponse`를 조정했습니다 – [@steverep](https://github.com/sponsors/steverep)님 제공.

  **[`FileResponse`](web_reference.md#aiohttp.web.FileResponse "aiohttp.web.FileResponse") 클래스는 상황에 맞게 다음과 같이 응답하도록 수정되었습니다.**
    403 Forbidden 또는 404 Not Found로 응답합니다. 이전에는 경로가 존재하지 않거나 접근할 수 없으면 서버 오류가 발생했습니다. 존재 여부, 일반 파일이 아닌지 여부, 권한에 대한 확인은 라우트 핸들러에서 하는 것으로 기대되었습니다. 정적 라우트의 경우 이제 압축되지 않은 변형 없이 압축 파일만 있어도 제공할 수 있습니다. 또한 일관성을 위해 읽기 권한이 없는 파일의 응답 상태를 403으로, 일반 파일이 아닌 파일의 응답 상태를 404에서 403으로 변경합니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8182](https://github.com/aio-libs/aiohttp/issues/8182).
- `ThreadedResolver`의 동작과 일치하도록 `AsyncResolver`를 수정했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  IPv6를 지원하는 시스템에서 `AsyncResolver`는 AAAA 레코드를 사용할 수 없을 때 A 레코드를 제공하는 방식으로 대체하지 않았습니다. 또한 `ThreadedResolver`와 달리 `AsyncResolver`는 링크 로컬 주소를 올바르게 처리하지 못했습니다.

  이 변경으로 동작이 `ThreadedResolver`와 일관되게 됩니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8270](https://github.com/aio-libs/aiohttp/issues/8270).
- `ws_connect`가 WS(S) 연결에서 receive_timeout``을 따르지 않던 문제를 수정했습니다. – :user:`arcivanov님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8444](https://github.com/aio-libs/aiohttp/issues/8444).
- 정적 리소스에 대해 이벤트 루프에서 발생하던 블로킹 I/O를 제거하고 예외 처리를 리팩터링했습니다 – [@steverep](https://github.com/sponsors/steverep)님 제공.

  성능을 개선할 수 있도록 정적 라우트 요청을 처리할 때의 파일 시스템 호출을 별도 스레드로 옮겼습니다. 예상되는 상황에서만 403 Forbidden 또는 404 Not Found 응답을 반환하도록 예외 처리를 더 엄격하게 했으며, 알 수 없는 오류에는 500 Internal Server Error가 반환됩니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8507](https://github.com/aio-libs/aiohttp/issues/8507).

### 새 기능

- 클라이언트 연결이 너무 일찍 끊어졌을 때 요청 핸들러가 알림을 받을 수 있도록 Request.wait_for_disconnection() 메서드를 추가했습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#2492](https://github.com/aio-libs/aiohttp/issues/2492).
- 새 예외 5개를 추가했습니다: [`InvalidUrlClientError`](client_reference.md#aiohttp.InvalidUrlClientError "aiohttp.InvalidUrlClientError"), [`RedirectClientError`](client_reference.md#aiohttp.RedirectClientError "aiohttp.RedirectClientError"), [`NonHttpUrlClientError`](client_reference.md#aiohttp.NonHttpUrlClientError "aiohttp.NonHttpUrlClientError"), [`InvalidUrlRedirectClientError`](client_reference.md#aiohttp.InvalidUrlRedirectClientError "aiohttp.InvalidUrlRedirectClientError"), [`NonHttpUrlRedirectClientError`](client_reference.md#aiohttp.NonHttpUrlRedirectClientError "aiohttp.NonHttpUrlRedirectClientError")

  리디렉션 URL이 유효하지 않으면 [`ValueError`](../python/builtins/exceptions.md#ValueError "(in Python v3.15)")나 [`InvalidURL`](client_reference.md#aiohttp.InvalidURL "aiohttp.InvalidURL") 대신 [`InvalidUrlRedirectClientError`](client_reference.md#aiohttp.InvalidUrlRedirectClientError "aiohttp.InvalidUrlRedirectClientError"), [`NonHttpUrlRedirectClientError`](client_reference.md#aiohttp.NonHttpUrlRedirectClientError "aiohttp.NonHttpUrlRedirectClientError")가 발생합니다. [`InvalidUrlClientError`](client_reference.md#aiohttp.InvalidUrlClientError "aiohttp.InvalidUrlClientError"), [`RedirectClientError`](client_reference.md#aiohttp.RedirectClientError "aiohttp.RedirectClientError"), [`NonHttpUrlClientError`](client_reference.md#aiohttp.NonHttpUrlClientError "aiohttp.NonHttpUrlClientError") 클래스가 이들의 기반 클래스입니다.

  이제 [`InvalidURL`](client_reference.md#aiohttp.InvalidURL "aiohttp.InvalidURL")은 오류 세부 사항을 텍스트로 설명하는 `description` 프로퍼티를 노출합니다.

  – [@setla](https://github.com/sponsors/setla)님, [@AraHaan](https://github.com/sponsors/AraHaan)님, [@bdraco](https://github.com/sponsors/bdraco)님 제공

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#2507](https://github.com/aio-libs/aiohttp/issues/2507), [#3315](https://github.com/aio-libs/aiohttp/issues/3315), [#6722](https://github.com/aio-libs/aiohttp/issues/6722), [#8481](https://github.com/aio-libs/aiohttp/issues/8481), [#8482](https://github.com/aio-libs/aiohttp/issues/8482).
- 멱등 메서드에 대해 닫힌 연결을 자동으로 재시도하는 기능을 추가했습니다. – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#7297](https://github.com/aio-libs/aiohttp/issues/7297).
- 모든 쿠키를 하나씩 검사하는 대신 키에서 도메인 일치와 경로 일치를 수행하는 filter_cookies()를 구현했습니다. 이로 인해 CookieJar.save()로 저장한 기존 쿠키가 동작하지 않을 수 있습니다. 쿠키는 다음 스크립트로 마이그레이션할 수 있습니다:

  ```python
  import pickle
  with file_path.open("rb") as f:
      cookies = pickle.load(f)

  morsels = [(name, m) for c in cookies.values() for name, m in c.items()]
  cookies.clear()
  for name, m in morsels:
      cookies[(m["domain"], m["path"].rstrip("/"))][name] = m

  with file_path.open("wb") as f:
      pickle.dump(cookies, f, pickle.HIGHEST_PROTOCOL)
  ```

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#7583](https://github.com/aio-libs/aiohttp/issues/7583), [#8535](https://github.com/aio-libs/aiohttp/issues/8535).
- 연결 타임아웃 오류와 소켓 타임아웃 오류를 ServerTimeoutError에서 분리했습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#7801](https://github.com/aio-libs/aiohttp/issues/7801).
- happy eyeballs를 구현했습니다

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#7954](https://github.com/aio-libs/aiohttp/issues/7954).
- `.br` 확장자를 통해 Brotli로 압축된 정적 파일을 확인하는 서버 기능을 추가했습니다 – [@steverep](https://github.com/sponsors/steverep)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8062](https://github.com/aio-libs/aiohttp/issues/8062).

### 제거 및 하위 호환되지 않는 호환성 파괴 변경

- 3.9의 종료 로직은 모든 태스크를 기다렸으며, 이로 인해 일부 라이브러리에서 문제가 발생했습니다. 3.10에서는 요청 핸들러만 기다리도록 이 로직을 변경했습니다. 따라서 개발자가 `aiojobs` 같은 라이브러리를 사용하여 백그라운드 태스크의 수명 주기를 올바르게 처리하는 것이 중요합니다. 애플리케이션이 `handler_cancellation=True`를 사용한다면, 모든 [`asyncio.shield()`](../python/library/asyncio-task.md#asyncio.shield "(in Python v3.15)") 호출을 [`aiojobs.aiohttp.shield()`](https://aiojobs.readthedocs.io/en/stable/api.html#aiojobs.aiohttp.shield "(aiojobs에서)")로 교체하는 것도 좋습니다.

  이러한 사항에 대해서는 갱신된 문서를 읽어 주세요: <https://docs.aiohttp.org/en/stable/web_advanced.html#graceful-shutdown> <https://docs.aiohttp.org/en/stable/web_advanced.html#web-handler-cancellation>

  – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8495](https://github.com/aio-libs/aiohttp/issues/8495).

### 문서 개선

- `aiohttp.web.FileResponse`에 대한 문서를 추가했습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#3958](https://github.com/aio-libs/aiohttp/issues/3958).
- ssl 매개변수의 문서를 개선했습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8403](https://github.com/aio-libs/aiohttp/issues/8403).

### 기여자 대상 변경

- 원래 3.9.2 릴리스를 위해 만든 HTTP 파서 테스트를 활성화했습니다 – [@pajod](https://github.com/sponsors/pajod)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8088](https://github.com/aio-libs/aiohttp/issues/8088).

### 기타 내부 변경

- UrlDispatcher에서 리소스를 인덱싱하여 URL 핸들러 해석 시간을 개선했습니다. 핸들러가 많은 애플리케이션에서는 성능이 크게 향상될 것입니다. – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#7829](https://github.com/aio-libs/aiohttp/issues/7829).
- 문서의 서드파티 섹션에 있는 미들웨어 목록에 [nacl_middleware](https://github.com/CosmicDNA/nacl_middleware)를 추가했습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8346](https://github.com/aio-libs/aiohttp/issues/8346).
- 정적 타이핑을 조금 개선했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8364](https://github.com/aio-libs/aiohttp/issues/8364).
- `ClientSession`에 3.11 전용 오버로드를 추가했습니다 – [@max-muoto](https://github.com/sponsors/max-muoto)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8463](https://github.com/aio-libs/aiohttp/issues/8463).
- `UrlDispatcher.add_static()` 메서드의 경로 검사를 단순화했습니다 – [@steverep](https://github.com/sponsors/steverep)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8491](https://github.com/aio-libs/aiohttp/issues/8491).
- 웹소켓을 수신할 때마다 퓨처를 생성하지 않도록 했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8498](https://github.com/aio-libs/aiohttp/issues/8498).
- 모든 `WSMsgType` 타입 비교에 대해 동일성 검사를 갱신했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8501](https://github.com/aio-libs/aiohttp/issues/8501).
- Python 3.12 이상을 사용할 때, 라이터가 동기적으로 완료될 수 있으면 더 이상 이벤트 루프에 예약되지 않습니다. 이벤트 루프 스케줄링을 피하면 지연 시간이 줄고 성능이 개선됩니다. – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8510](https://github.com/aio-libs/aiohttp/issues/8510).
- `AsyncResolver`를 기본 리졸버로 복원했습니다. – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  `AsyncResolver`는 IPv6 호환성 문제 때문에 기본적으로 비활성화되어 있었습니다. 이 문제가 해결되어 이제 `AsyncResolver`가 다시 기본 리졸버입니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8522](https://github.com/aio-libs/aiohttp/issues/8522).

---

## 3.9.5 (2024-04-16)

### 버그 수정

- [`ClientSession`](client_reference.md#aiohttp.ClientSession "aiohttp.ClientSession") 초기화가 실패할 때의 “Unclosed client session” 문제를 수정했습니다 – [@NewGlad](https://github.com/sponsors/NewGlad)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8253](https://github.com/aio-libs/aiohttp/issues/8253).
- 라이터에 추가한 뒤 `form-data` 부분에 `Content-Disposition`을 추가하는 동작의 회귀([#8280](https://github.com/aio-libs/aiohttp/pull/8280)에서 비롯됨)를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님/[@Olegt0rr](https://github.com/sponsors/Olegt0rr)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8332](https://github.com/aio-libs/aiohttp/issues/8332).
- 손상된 form-data 응답을 피하기 위해 `multipart/form-data` 응답에 기본 `Content-Disposition`을 추가했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8335](https://github.com/aio-libs/aiohttp/issues/8335).

---

## 3.9.4 (2024-04-11)

### 버그 수정

- 이제 비동기 내부 구현은 퓨처 객체에 예외를 할당할 때 근본 원인을 설정합니다 – [@webknjaz](https://github.com/sponsors/webknjaz)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8089](https://github.com/aio-libs/aiohttp/issues/8089).
- gzip 파일을 확인할 때 `Accept-Encoding` 헤더 값을 대소문자를 구분하지 않고 처리하도록 했습니다 – [@steverep](https://github.com/sponsors/steverep)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8104](https://github.com/aio-libs/aiohttp/issues/8104).
- 캐시가 적중했을 때의 DNS 해석 성능을 개선했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  이는 이 경우 [`asyncio`](../python/library/asyncio.md#module-asyncio "(in Python v3.15)") 태스크 생성을 피함으로써 이루어집니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8163](https://github.com/aio-libs/aiohttp/issues/8163).
- [`aiohttp.MultipartWriter.append()`](multipart_reference.md#aiohttp.MultipartWriter.append "aiohttp.MultipartWriter.append"), [`aiohttp.MultipartWriter.append_json()`](multipart_reference.md#aiohttp.MultipartWriter.append_json "aiohttp.MultipartWriter.append_json"), [`aiohttp.MultipartWriter.append_form()`](multipart_reference.md#aiohttp.MultipartWriter.append_form "aiohttp.MultipartWriter.append_form")에서 `dict`를 허용하도록 타입 어노테이션을 변경했습니다 – [@cakemanny](https://github.com/sponsors/cakemanny)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#7741](https://github.com/aio-libs/aiohttp/issues/7741).
- 클라이언트가 웹소켓 전송을 닫지 않을 때 전송이 닫히도록 보장합니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  클라이언트가 전송을 닫지 않으면 전송이 열린 채로 남을 수 있었습니다. 이 변경은 클라이언트가 전송을 닫지 않을 때도 전송이 닫히도록 보장합니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8200](https://github.com/aio-libs/aiohttp/issues/8200).
- 수신이 타임아웃되거나 취소되면 웹소켓 전송을 열린 상태로 둡니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  이로써 #7978의 변경 이전 동작이 복원됩니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8251](https://github.com/aio-libs/aiohttp/issues/8251).
- 순수 Python 구현에서 업그레이드 요청이 지원되지 않을 때 콘텐츠를 읽지 않던 문제를 수정했습니다. – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8252](https://github.com/aio-libs/aiohttp/issues/8252).
- 서버 종료 중 들어오는 연결과 관련된 경쟁 상태를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8271](https://github.com/aio-libs/aiohttp/issues/8271).
- `multipart/form-data`가 [**RFC 7578**](https://datatracker.ietf.org/doc/html/rfc7578.html)을 준수하도록 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8280](https://github.com/aio-libs/aiohttp/issues/8280).
- POST 요청의 파일을 처리하는 동안 이벤트 루프에서 발생하던 블로킹 I/O를 수정했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8283](https://github.com/aio-libs/aiohttp/issues/8283).
- 정적 뷰에서 파일 이름을 이스케이프하도록 했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8317](https://github.com/aio-libs/aiohttp/issues/8317).
- 응답에 길이가 없을 때 연결을 닫는 중으로 표시하도록 순수 python 파서를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8320](https://github.com/aio-libs/aiohttp/issues/8320).

### 새 기능

- *llhttp*를 9.2.1로 업그레이드하고, 이에 맞춰 Python 파서에서 더 이상 쓰이지 않는 줄 접기를 거부하기 시작했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8146](https://github.com/aio-libs/aiohttp/issues/8146), [#8292](https://github.com/aio-libs/aiohttp/issues/8292).

### 사용 중단(다음 메이저 릴리스에서 제거)

- [`FormData.add_field()`](client_reference.md#aiohttp.FormData.add_field "aiohttp.FormData.add_field")의 `content_transfer_encoding` 매개변수를 사용 중단했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8280](https://github.com/aio-libs/aiohttp/issues/8280).

### 문서 개선

- 서버 종료가 지연되지 않도록 태스크를 취소하는 것에 관한 참고 사항을 추가했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8267](https://github.com/aio-libs/aiohttp/issues/8267).

### 기여자 대상 변경

- 이제 풀 리퀘스트 템플릿은 기여자에게 패치를 병합했을 때 예상되는 장기적인 유지 관리상의 어려움에 관한 질문에 답하도록 요청합니다 – [@webknjaz](https://github.com/sponsors/webknjaz)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8099](https://github.com/aio-libs/aiohttp/issues/8099).
- NPM 클린 설치를 사용하고 node를 버전 18로 업그레이드하도록 CI와 문서를 갱신했습니다 – [@steverep](https://github.com/sponsors/steverep)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8116](https://github.com/aio-libs/aiohttp/issues/8116).
- `test_web_sendfile_functional.py`의 정적 파일 제공 테스트를 돕기 위해 pytest 픽스처 `hello_txt`가 도입되었습니다. 이 픽스처는 모듈의 테스트들이 공유하는 `hello.txt` 파일 변형을 동적으로 준비합니다.

  – [@steverep](https://github.com/sponsors/steverep)님 제공

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8136](https://github.com/aio-libs/aiohttp/issues/8136).

### 패키징 업데이트 및 다운스트림을 위한 참고 사항

- 패키지 관리자가 건너뛰어야 하는 테스트를 위해 `internal` pytest 마커를 추가했습니다(비활성화하려면 `-m 'not internal'`을 사용하세요) – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8299](https://github.com/aio-libs/aiohttp/issues/8299).

---

## 3.9.3 (2024-01-29)

### 버그 수정

- `ssl` 매개변수를 `ClientSession` 밖에서(예: `TCPConnector`에 직접) 설정할 때 (3.9.2에서) 하위 호환성이 깨지던 문제를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8097](https://github.com/aio-libs/aiohttp/issues/8097), [#8098](https://github.com/aio-libs/aiohttp/issues/8098).

### 기타 내부 변경

- pathlib와 pytest 픽스처를 일관되게 사용하도록 테스트 스위트의 경로 및 임시 파일 처리를 개선했습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#3957](https://github.com/aio-libs/aiohttp/issues/3957).

---

## 3.9.2 (2024-01-28)

### 버그 수정

- 서버 쪽 웹소켓 연결 누수를 수정했습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#7978](https://github.com/aio-libs/aiohttp/issues/7978).
- `web.FileResponse`가 이벤트 루프에서 블로킹 I/O를 수행하던 문제를 수정했습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8012](https://github.com/aio-libs/aiohttp/issues/8012).
- 서버 파일 응답에서 압축이 활성화되어 있고 압축된 파일이 존재할 때 이중으로 압축되던 문제를 수정했습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8014](https://github.com/aio-libs/aiohttp/issues/8014).
- `ClientSession`의 `timeout` 매개변수에 런타임 타입 검사를 추가했습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8021](https://github.com/aio-libs/aiohttp/issues/8021).
- 콜론으로 시작하는 헤더 줄에서 Python HTTP 파서가 처리되지 않은 예외를 일으키던 문제를 수정했습니다 – [@pajod](https://github.com/sponsors/pajod)님 제공.

  HTTP 메이저 버전과 마이너 버전 사이에 점이 아닌 다른 것이 있는 유효하지 않은 요청 줄은 이제 거부됩니다. 물음표나 슬래시가 포함된 유효하지 않은 헤더 필드 이름도 이제 거부됩니다. 이러한 요청은 [**RFC 9110 Section 5.6.2**](https://datatracker.ietf.org/doc/html/rfc9110.html#section-5.6.2)와 호환되지 않으며, 정당한 용도로 쓰인다고 알려진 바가 없습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8074](https://github.com/aio-libs/aiohttp/issues/8074).
- 서버로 들어오는 정적 리소스 요청의 경로 유효성 검사를 개선했습니다 – [@bdraco](https://github.com/sponsors/bdraco)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8079](https://github.com/aio-libs/aiohttp/issues/8079).

### 새 기능

- `ClientSession`의 `ssl` 매개변수에 [`True`](../python/builtins/constants.md#True "(in Python v3.15)")를 전달하는 기능을 추가하고 [`None`](../python/builtins/constants.md#None "(in Python v3.15)")을 사용 중단했습니다 – [@xiangyan99](https://github.com/sponsors/xiangyan99)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#7698](https://github.com/aio-libs/aiohttp/issues/7698).

### 호환성을 깨는 변경

- 콜론으로 시작하는 헤더 줄에서 Python HTTP 파서가 처리되지 않은 예외를 일으키던 문제를 수정했습니다 – [@pajod](https://github.com/sponsors/pajod)님 제공.

  HTTP 메이저 버전과 마이너 버전 사이에 점이 아닌 다른 것이 있는 유효하지 않은 요청 줄은 이제 거부됩니다. 물음표나 슬래시가 포함된 유효하지 않은 헤더 필드 이름도 이제 거부됩니다. 이러한 요청은 [**RFC 9110 Section 5.6.2**](https://datatracker.ietf.org/doc/html/rfc9110.html#section-5.6.2)와 호환되지 않으며, 정당한 용도로 쓰인다고 알려진 바가 없습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8074](https://github.com/aio-libs/aiohttp/issues/8074).

### 문서 개선

- [클라이언트 고급 사용법](client_advanced.md) 문서에 있는 `fallback_charset_resolver` 함수의 예제를 수정했습니다. – [@henry0312](https://github.com/sponsors/henry0312)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#7995](https://github.com/aio-libs/aiohttp/issues/7995).
- Read The Docs에서 태그가 지정된 릴리스 문서를 빌드할 때 비어 있는 변경 이력 초안 섹션이 표시되지 않도록 Sphinx 설정을 갱신했습니다 – [@webknjaz](https://github.com/sponsors/webknjaz)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8067](https://github.com/aio-libs/aiohttp/issues/8067).

### 패키징 업데이트 및 다운스트림을 위한 참고 사항

- 변경 이력의 분류를 더 명확하게 했습니다. 이제 기여자는 자신의 조각 파일을 더 정확하게 표시할 수 있습니다 – [@webknjaz](https://github.com/sponsors/webknjaz)님 제공.

  새 범주 태그는 다음과 같습니다.

  > - `bugfix`
  > - `feature`
  > - `deprecation`
  > - `breaking`(이전의 `removal`)
  > - `doc`
  > - `packaging`
  > - `contrib`
  > - `misc`

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8066](https://github.com/aio-libs/aiohttp/issues/8066).

### 기여자 대상 변경

- `codecov`를 사용하는 방법을 보여 주도록 [contributing/테스트 커버리지](contributing.md#aiohttp-contributing) 섹션을 갱신했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#7916](https://github.com/aio-libs/aiohttp/issues/7916).
- 변경 이력의 분류를 더 명확하게 했습니다. 이제 기여자는 자신의 조각 파일을 더 정확하게 표시할 수 있습니다 – [@webknjaz](https://github.com/sponsors/webknjaz)님 제공.

  새 범주 태그는 다음과 같습니다.

  > - `bugfix`
  > - `feature`
  > - `deprecation`
  > - `breaking`(이전의 `removal`)
  > - `doc`
  > - `packaging`
  > - `contrib`
  > - `misc`

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#8066](https://github.com/aio-libs/aiohttp/issues/8066).

### 기타 내부 변경

- 테스트 스위트의 모든 `tmpdir` 픽스처를 `tmp_path`로 교체했습니다.

  *GitHub의 관련 이슈와 풀 리퀘스트:* [#3551](https://github.com/aio-libs/aiohttp/issues/3551).

---

## 3.9.1 (2023-11-26)

### 버그 수정

- Windows의 PyPy에서 aiohttp를 임포트하는 동작을 수정했습니다.

  [#7848](https://github.com/aio-libs/aiohttp/issues/7848)
- 웹소켓 압축기의 비동기 동시성 안전성을 수정했습니다.

  [#7865](https://github.com/aio-libs/aiohttp/issues/7865)
- `ClientResponse.close()`가 연결을 닫지 않고 해제하던 문제를 수정했습니다.

  [#7869](https://github.com/aio-libs/aiohttp/issues/7869)
- 업그레이드 중에 연결이 닫힐 수 있던 회귀를 수정했습니다. – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  [#7879](https://github.com/aio-libs/aiohttp/issues/7879)
- Python 파서에서 Upgrade 헤더가 없는데도 메시지가 업그레이드된 것으로 보고되던 문제를 수정했습니다. – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  [#7895](https://github.com/aio-libs/aiohttp/issues/7895)

---

## 3.9.0 (2023-11-18)

### 새 기능

- `Application` 저장소의 정적 타이핑 지원을 위해 `AppKey`를 도입했습니다. <https://docs.aiohttp.org/en/stable/web_advanced.html#application-s-config> 를 참고하세요

  [#5864](https://github.com/aio-libs/aiohttp/issues/5864)
- 애플리케이션의 정리가 호출되기 전에 대기 중인 태스크가 완료될 수 있도록 정상 종료 기간을 추가했습니다. 이 기간은 `shutdown_timeout` 매개변수로 조정할 수 있습니다. – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공. <https://docs.aiohttp.org/en/latest/web_advanced.html#graceful-shutdown> 을 참고하세요

  [#7188](https://github.com/aio-libs/aiohttp/issues/7188)
- 클라이언트 연결이 끊어지면 웹 핸들러를 취소하는 [handler_cancellation](https://docs.aiohttp.org/en/stable/web_advanced.html#web-handler-cancellation) 매개변수를 추가했습니다. – [@mosquito](https://github.com/sponsors/mosquito)님 제공. 이는 이전 릴리스에서 제거된 기능을 (선택적으로) 다시 도입합니다. 서비스 거부 공격에 대한 추가적인 수준의 보호를 원하는 사용자에게 권장합니다.

  [#7056](https://github.com/aio-libs/aiohttp/issues/7056)
- 응답 헤더 매개변수 `max_line_size`와 `max_field_size` 설정 지원을 추가했습니다.

  [#2304](https://github.com/aio-libs/aiohttp/issues/2304)
- `ClientSession._auto_decompress`를 재정의할 수 있도록 `ClientSession.request`에 `auto_decompress` 매개변수를 추가했습니다. – [@Daste745](https://github.com/sponsors/Daste745)님 제공.

  [#3751](https://github.com/aio-libs/aiohttp/issues/3751)
- 코루틴을 허용하도록 `raise_for_status`를 변경했습니다.

  [#3892](https://github.com/aio-libs/aiohttp/issues/3892)
- 클라이언트 brotli 압축 지원을 추가했습니다(런타임 확인을 거치는 선택 사항).

  [#5219](https://github.com/aio-libs/aiohttp/issues/5219)
- 요청 본문 크기를 재정의할 수 있도록 `BaseRequest.clone()`에 `client_max_size`를 추가했습니다. – [@anesabml](https://github.com/sponsors/anesabml)님 제공.

  [#5704](https://github.com/aio-libs/aiohttp/issues/5704)
- 미들웨어 타입 별칭 `aiohttp.typedefs.Middleware`를 추가했습니다.

  [#5898](https://github.com/aio-libs/aiohttp/issues/5898)
- location이 있는 모든 리디렉션 요청을 잡는 데 사용할 수 있는 `HTTPMove`를 내보냈습니다 – [@dreamsorcerer](https://github.com/sponsors/dreamsorcerer)님 제공.

  [#6594](https://github.com/aio-libs/aiohttp/issues/6594)
- `web.run_app()`의 `path` 매개변수가 `pathlib.Path` 객체를 받도록 변경했습니다.

  [#6839](https://github.com/aio-libs/aiohttp/issues/6839)
- 성능: 쿠키 저장소가 비어 있거나 모든 쿠키가 만료되었으면 `CookieJar` 필터링을 건너뛰도록 했습니다.

  [#7819](https://github.com/aio-libs/aiohttp/issues/7819)
- 성능: `CookieJar.filter_cookies()`에서 스킴이 안전하지 않고 안전한 것으로 취급할 오리진이 있을 때만 오리진을 확인합니다.

  [#7821](https://github.com/aio-libs/aiohttp/issues/7821)
- 성능: `CookieJar`에서 쿠키 만료를 더 빠르게 처리하기 위해 `datetime` 대신 타임스탬프를 사용했습니다.

  [#7824](https://github.com/aio-libs/aiohttp/issues/7824)
- HTTPS 연결에 사용자 지정 서버 이름 매개변수를 전달하는 기능을 추가했습니다.

  [#7114](https://github.com/aio-libs/aiohttp/issues/7114)
- [`ClientSession`](client_reference.md#aiohttp.ClientSession "aiohttp.ClientSession")의 `trust_env` 인수가 `True`로 설정된 상태에서 HTTP 요청을 보낼 때 `.netrc` 파일의 기본 인증(Basic Auth) 자격 증명을 사용하는 기능을 추가했습니다. – [@yuvipanda](https://github.com/sponsors/yuvipanda)님 제공.

  [#7131](https://github.com/aio-libs/aiohttp/issues/7131)
- 로거가 비활성화되어 있으면 액세스 로그가 아무 동작도 하지 않게 했습니다.

  [#7240](https://github.com/aio-libs/aiohttp/issues/7240)
- `RawResponseMessage`에 타입 정보를 추가했습니다. – [@Gobot1234](https://github.com/sponsors/Gobot1234)님 제공.

  [#7365](https://github.com/aio-libs/aiohttp/issues/7365)
- Python 3.11+에서 `async-timeout`을 제거했습니다(최신 릴리스에서는 `asyncio.timeout()`으로 대체).

  [#7502](https://github.com/aio-libs/aiohttp/issues/7502)
- `brotli`의 대안으로 `brotlicffi` 지원을 추가했습니다(PyPy에서의 Brotli 지원 수정).

  [#7611](https://github.com/aio-libs/aiohttp/issues/7611)
- 프로토콜 전송의 추가 정보에 접근할 수 있는 `WebSocketResponse.get_extra_info()`를 추가했습니다.

  [#7078](https://github.com/aio-libs/aiohttp/issues/7078)
- HTTP 451 예외에서 `link` 인수를 None/빈 값으로 설정할 수 있게 합니다.

  [#7689](https://github.com/aio-libs/aiohttp/issues/7689)

### 버그 수정

- HTTP 클라이언트로 동작할 때 `Host` 헤더와 TLS 컨텍스트에서 정규화된 도메인 이름 뒤의 점을 제거하도록 구현했습니다. 이로써 클라이언트는 `https://example.com./`처럼 FQDN 호스트 이름이 있는 URL에 연결할 수 있습니다. – [@martin-sucha](https://github.com/sponsors/martin-sucha)님 제공.

  [#3636](https://github.com/aio-libs/aiohttp/issues/3636)
- 들어오는 데이터를 기다리지 않고도 항상 사용할 수 있을 때 클라이언트 타임아웃이 동작하지 않던 문제를 수정했습니다. – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  [#5854](https://github.com/aio-libs/aiohttp/issues/5854)
- 두 글자 이상의 구분자로 동작하도록 `readuntil`을 수정했습니다.

  [#6701](https://github.com/aio-libs/aiohttp/issues/6701)
- `AttributeError`를 피하기 위해 `EmptyStreamReader`에 `__repr__`을 추가했습니다.

  [#6916](https://github.com/aio-libs/aiohttp/issues/6916)
- `ttl_dns_cache=0`으로 `TCPConnector`를 사용할 때의 버그를 수정했습니다.

  [#7014](https://github.com/aio-libs/aiohttp/issues/7014)
- expect 핸들러에서 반환된 응답이 버려지던 문제를 수정했습니다. – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  [#7025](https://github.com/aio-libs/aiohttp/issues/7025)
- 멀티파트와 HTTP 헤더 파싱에서 `UnicodeDecodeError` 예외를 발생시키지 않도록 했습니다.

  [#7044](https://github.com/aio-libs/aiohttp/issues/7044)
- 완료되지 않은 쓰기로 인한 읽기 타임아웃을 피하기 위해, 쓰기가 끝난 뒤에 `sock_read` 타임아웃이 시작되도록 변경했습니다. – [@dtrifiro](https://github.com/sponsors/dtrifiro)님 제공.

  [#7149](https://github.com/aio-libs/aiohttp/issues/7149)
- `yarl` 1.9+를 사용할 때 추적 메서드의 URL에서 질의가 누락되던 문제를 수정했습니다.

  [#7259](https://github.com/aio-libs/aiohttp/issues/7259)
- 32비트가 아닌 타임스탬프와의 일관성을 유지하고 Python 3.12에서의 `DeprecationWarning`을 피하기 위해, 최대 32비트 타임스탬프를 시간대를 인식하는(aware) datetime 객체로 변경했습니다.

  [#7302](https://github.com/aio-libs/aiohttp/issues/7302)
- `EmptyStreamReader.iter_chunks()`가 끝나지 않던 문제를 수정했습니다. – [@mind1m](https://github.com/sponsors/mind1m)님 제공.

  [#7616](https://github.com/aio-libs/aiohttp/issues/7616)
- 드물게 발생하던 `RuntimeError: await wasn't used with future` 예외를 수정했습니다. – [@stalkerg](https://github.com/sponsors/stalkerg)님 제공.

  [#7785](https://github.com/aio-libs/aiohttp/issues/7785)
- HTTP 메서드와 버전의 유효성 검사가 불충분하던 문제를 수정했습니다.

  [#7700](https://github.com/aio-libs/aiohttp/issues/7700)
- 절대 URI에 스킴이 있는지 검증하는 검사를 추가했습니다.

  [#7712](https://github.com/aio-libs/aiohttp/issues/7712)
- Python HTTP 파서가 짝이 맞지 않는 유니코드 서로게이트를 만났을 때 처리되지 않은 예외가 발생하던 문제를 수정했습니다.

  [#7715](https://github.com/aio-libs/aiohttp/issues/7715)
- 헤더 필드 이름의 유효하지 않은 문자를 허용하지 않고, 요청 줄 구분자로 LF를 더 이상 받지 않도록 파서를 변경했습니다.

  [#7719](https://github.com/aio-libs/aiohttp/issues/7719)
- Python HTTP 파서가 204/304/1xx를 빈 본문으로 취급하지 않던 문제를 수정했습니다.

  [#7755](https://github.com/aio-libs/aiohttp/issues/7755)
- RFC 9112 6.3절에 따라 1xx/204/304의 응답 본문이 비어 있도록 보장합니다.

  [#7756](https://github.com/aio-libs/aiohttp/issues/7756)
- 청크 페이로드가 완료되기 전에 클라이언트 요청이 닫힐 때의 문제를 수정했습니다. – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  [#7764](https://github.com/aio-libs/aiohttp/issues/7764)
- reason 값이 누락된 예외적인 경우를 ResponseParser에서 처리합니다.

  [#7776](https://github.com/aio-libs/aiohttp/issues/7776)
- 데이터를 수신하는 비동기 태스크와 연결을 닫는 비동기 태스크가 동시에 있을 때 `ClientWebSocketResponse.close_code`가 잘못 `None`으로 설정되던 문제를 수정했습니다.

  [#7306](https://github.com/aio-libs/aiohttp/issues/7306)
- HTTP 메서드 유효성 검사를 추가했습니다.

  [#6533](https://github.com/aio-libs/aiohttp/issues/6533)
- 임의의 시퀀스 타입이 version 매개변수를 통해 값을 주입할 수 있던 문제를 수정했습니다. – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  [#7835](https://github.com/aio-libs/aiohttp/issues/7835)
- 성능: 웹소켓 압축 변경으로 인해 작은 메시지의 지연 시간이 늘어나던 문제를 수정했습니다.

  [#7797](https://github.com/aio-libs/aiohttp/issues/7797)

### 개선된 문서

- 문서에서 ClientResponse.release의 타입을 수정했습니다. comethod에서 method로 변경했습니다.

  [#5836](https://github.com/aio-libs/aiohttp/issues/5836)
- ClientSession의 base_url 매개변수 동작에 관한 정보를 추가했습니다.

  [#6647](https://github.com/aio-libs/aiohttp/issues/6647)
- ClientResponseError 문서를 수정했습니다.

  [#6700](https://github.com/aio-libs/aiohttp/issues/6700)
- 최신 API를 따르도록 Redis 코드 예제를 갱신했습니다.

  [#6907](https://github.com/aio-libs/aiohttp/issues/6907)
- `on_response_prepare`를 사용할 때 헤더를 갱신해야 할 수도 있다는 참고 사항을 추가했습니다. – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  [#7283](https://github.com/aio-libs/aiohttp/issues/7283)
- `wss_proxy`, `ws_proxy` 또는 `no_proxy` 환경 변수를 따른다는 내용으로 `trust_env` 매개변수 설명을 보완했습니다.

  [#7325](https://github.com/aio-libs/aiohttp/issues/7325)
- 더 많은 예제(예: certifi 사용 방법)로 SSL 문서를 확장했습니다. – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  [#7334](https://github.com/aio-libs/aiohttp/issues/7334)
- 클라이언트 예외 문서를 수정, 갱신, 개선했습니다.

  [#7733](https://github.com/aio-libs/aiohttp/issues/7733)

### 사용 중단 및 제거

- `BaseRunner`에 `shutdown_timeout` 매개변수를 추가하고, `BaseSite`의 `shutdown_timeout` 매개변수를 사용 중단했습니다. – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  [#7718](https://github.com/aio-libs/aiohttp/issues/7718)
- Python 3.6 지원을 중단했습니다.

  [#6378](https://github.com/aio-libs/aiohttp/issues/6378)
- Python 3.7 지원을 중단했습니다. – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  [#7336](https://github.com/aio-libs/aiohttp/issues/7336)
- 개발이 중단된 `tokio` 이벤트 루프 지원을 제거했습니다. – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  [#7281](https://github.com/aio-libs/aiohttp/issues/7281)

### 기타

- `run_app()`의 `print` 인수를 선택 사항으로 만들었습니다.

  [#3690](https://github.com/aio-libs/aiohttp/issues/3690)
- 일부 경우에 `ceil_timeout`의 성능을 개선했습니다.

  [#6316](https://github.com/aio-libs/aiohttp/issues/6316)
- Gunicorn을 필요할 때 임포트하도록 변경하여 임포트 시간을 약 53% 줄였습니다. – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  [#6591](https://github.com/aio-libs/aiohttp/issues/6591)
- `http.server`를 `http.HTTPStatus`로 교체하여 임포트 시간을 개선했습니다.

  [#6903](https://github.com/aio-libs/aiohttp/issues/6903)
- `True`를 허용하지 않도록 `ssl` 매개변수의 어노테이션을 수정했습니다. – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  [#7335](https://github.com/aio-libs/aiohttp/issues/7335)

---

## 3.8.6 (2023-10-07)

### 보안 버그 수정

- 함께 포함된 [llhttp](https://llhttp.org) 사본을 v9.1.3으로 업그레이드했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  이 문제를 보고해 주신 [@kenballus](https://github.com/sponsors/kenballus)님께 감사드립니다. <https://github.com/aio-libs/aiohttp/security/advisories/GHSA-pjjw-qhg8-p2p9> 를 참고하세요.

  [#7647](https://github.com/aio-libs/aiohttp/issues/7647)
- RFC 9110/9112를 준수하도록 Python 파서를 갱신했습니다 – [@Dreamorcerer](https://github.com/sponsors/Dreamorcerer)님 제공.

  이 문제를 보고해 주신 [@kenballus](https://github.com/sponsors/kenballus)님께 감사드립니다. <https://github.com/aio-libs/aiohttp/security/advisories/GHSA-gfw2-4jvh-wgfg> 를 참고하세요.

  [#7663](https://github.com/aio-libs/aiohttp/issues/7663)

### 사용 중단

- 사용자가 문자 집합 감지 함수를 제공할 수 있도록 `ClientSession`에 `fallback_charset_resolver` 매개변수를 추가했습니다.

  3.9부터는 문자 집합 감지가 더 이상 기본으로 포함되지 않습니다. 이 기능이 필요하면 [fallback_charset_resolver](https://docs.aiohttp.org/en/stable/client_advanced.html#character-set-detection)를 사용하세요.

  [#7561](https://github.com/aio-libs/aiohttp/issues/7561)

### 새 기능

- 클라이언트에서 더 유연하게 파싱할 수 있도록 관대한 응답 파싱을 활성화했습니다(이로써 형식이 잘못된 HTTP 응답을 다룰 때의 일부 회귀가 해결될 것입니다). – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  [#7490](https://github.com/aio-libs/aiohttp/issues/7490)

### 버그 수정

- 권한 때문에 `.netrc`를 읽을 수 없을 때의 `PermissionError`를 수정했습니다.

  [#7237](https://github.com/aio-libs/aiohttp/issues/7237)
- `\n`을 가리키는 파싱 오류의 출력을 수정했습니다. – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  [#7468](https://github.com/aio-libs/aiohttp/issues/7468)
- `GunicornWebWorker`의 max_requests_jitter가 동작하지 않던 문제를 수정했습니다.

  [#7518](https://github.com/aio-libs/aiohttp/issues/7518)
- 경로가 가장 긴 쿠키를 사용하도록 `filter_cookies`의 정렬을 수정했습니다. – [@marq24](https://github.com/sponsors/marq24)님 제공.

  [#7577](https://github.com/aio-libs/aiohttp/issues/7577)
- llhttp_의 `BadStatusLine` 메시지 표시를 수정했습니다. – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  [#7651](https://github.com/aio-libs/aiohttp/issues/7651)

---

## 3.8.5 (2023-07-19)

### 보안 버그 수정

- 함께 포함된 [llhttp](https://llhttp.org) 사본을 v8.1.1로 업그레이드했습니다 – [@webknjaz](https://github.com/sponsors/webknjaz)님과 [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  이 문제를 보고하고 포괄적인 재현 코드, 우회 방법, 수정 세부 사항을 제공해 주신 [@sethmlarson](https://github.com/sponsors/sethmlarson)님께 감사드립니다! 자세한 내용은 <https://github.com/aio-libs/aiohttp/security/advisories/GHSA-45c4-8wx5-qw6w> 를 참고하세요.

  [#7346](https://github.com/aio-libs/aiohttp/issues/7346)

### 새 기능

- 어떤 문자가 오류를 일으켰는지 보여 주는 정보를 C 파서 예외에 추가했습니다. – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  [#7366](https://github.com/aio-libs/aiohttp/issues/7366)

### 버그 수정

- 전송이 [`None`](../python/builtins/constants.md#None "(in Python v3.15)")이 되는 오류를 수정했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  [#3355](https://github.com/aio-libs/aiohttp/issues/3355)

---

## 3.8.4 (2023-02-12)

### 버그 수정

- 이름과 도메인은 같지만 경로가 다른 쿠키를 잘못 덮어쓰던 문제를 수정했습니다. [#6638](https://github.com/aio-libs/aiohttp/issues/6638)
- SSL 환경에서 클라이언트 연결이 끊어진 뒤 `ConnectionResetError`가 발생하지 않던 문제를 수정했습니다. [#7180](https://github.com/aio-libs/aiohttp/issues/7180)

---

## 3.8.3 (2022-09-21)

주의

이는 Python 3.6에서 테스트되는 마지막 [aiohttp](index.md) 릴리스입니다. 3.9 계열에서는 CI와 배포 패키지 메타데이터에서 이를 제외합니다.

### 버그 수정

- 버전 6을 허용하도록 multidict:index 의존성의 상한을 올렸습니다 – [@hugovk](https://github.com/sponsors/hugovk)님 제공.

  이 상한은 [aiohttp](index.md) v3.8.1에서는 버전 7 미만이었으나, v3.8.2에서 [#6550](https://github.com/aio-libs/aiohttp/pull/6550)을 통해 낮아진 뒤 복구되지 않아 업그레이드할 때 의존성 고정에 문제를 일으켰습니다. [aiohttp](index.md) v3.8.3은 원래 한계인 `< 7`을 복구하여 이를 수정합니다. [#6950](https://github.com/aio-libs/aiohttp/issues/6950)

---

## 3.8.2 (2022-09-20, 이후 2022-09-21에 배포 철회(yank)됨)

### 버그 수정

- RouteTableDef를 통한 OPTIONS HTTP 메서드 핸들러 등록을 지원합니다. [#4663](https://github.com/aio-libs/aiohttp/issues/4663)
- 서버 쪽에서 `authority-form`과 `absolute-form` URL을 지원하기 시작했습니다. [#6227](https://github.com/aio-libs/aiohttp/issues/6227)
- Cython 0.29.25를 사용하여 Python 3.11 알파와의 비호환성을 수정했습니다 [#6396](https://github.com/aio-libs/aiohttp/issues/6396)
- 사용 중단된 pytest.warns(None) 사용을 제거했습니다 [#6663](https://github.com/aio-libs/aiohttp/issues/6663)
- 클라이언트 연결이 끊어질 때 `asyncio.CancelledError`가 발생하는 회귀를 수정합니다. [#6719](https://github.com/aio-libs/aiohttp/issues/6719)
- [`aiohttp.web`](web.md#module-aiohttp.web "aiohttp.web") 아래로 [`PrefixedSubAppResource`](web_reference.md#aiohttp.web.PrefixedSubAppResource "aiohttp.web.PrefixedSubAppResource")를 내보냅니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공.

  이는 [#3469](https://github.com/aio-libs/aiohttp/pull/3469)에서 도입된 회귀를 수정합니다. [#6889](https://github.com/aio-libs/aiohttp/issues/6889)
- [`aiohttp.ClientSession.timeout`](client_reference.md#aiohttp.ClientSession.timeout "aiohttp.ClientSession.timeout") 프로퍼티의 반환 타입 선언에서 [`object`](../python/builtins/functions.md#object "(in Python v3.15)") 타입 가능성을 제거했습니다. [#6917](https://github.com/aio-libs/aiohttp/issues/6917), [#6923](https://github.com/aio-libs/aiohttp/issues/6923)

### 개선된 문서

- db 연결 같은 설정으로 app 객체를 구성하는 방법에 관한 설명을 추가했습니다. [#4137](https://github.com/aio-libs/aiohttp/issues/4137)
- web.run_app 선언을 수정했습니다. [#6401](https://github.com/aio-libs/aiohttp/issues/6401)
- [`aiohttp.ClientSession.timeout`](client_reference.md#aiohttp.ClientSession.timeout "aiohttp.ClientSession.timeout") 프로퍼티의 반환 타입 선언에서 [`object`](../python/builtins/functions.md#object "(in Python v3.15)") 타입 가능성을 제거했습니다. [#6917](https://github.com/aio-libs/aiohttp/issues/6917), [#6923](https://github.com/aio-libs/aiohttp/issues/6923)

### 사용 중단 및 제거

- Python 3.5 지원을 중단합니다. 이제 aiohttp는 3.6+에서 동작합니다. [#4046](https://github.com/aio-libs/aiohttp/issues/4046)

### 기타

- [#6369](https://github.com/aio-libs/aiohttp/issues/6369), [#6399](https://github.com/aio-libs/aiohttp/issues/6399), [#6550](https://github.com/aio-libs/aiohttp/issues/6550), [#6708](https://github.com/aio-libs/aiohttp/issues/6708), [#6757](https://github.com/aio-libs/aiohttp/issues/6757), [#6857](https://github.com/aio-libs/aiohttp/issues/6857), [#6872](https://github.com/aio-libs/aiohttp/issues/6872)

---

## 3.8.1 (2021-11-14)

### 버그 수정

- getaddrinfo 반환값 처리의 오류를 수정합니다. CPython이 주소 패밀리를 처리할 수 없으면 getaddrinfo는 (int, bytes) 튜플을 반환합니다. 이로 인해 aiohttp에서 인덱스 범위 초과 오류가 발생합니다. 예를 들어 사용자가 –disable-ipv6 옵션으로 CPython을 컴파일했지만 시스템에서는 ipv6가 활성화된 경우입니다. [#5901](https://github.com/aio-libs/aiohttp/issues/5901)
- “examples”를 최상위 패키지로 설치하지 않습니다. [#6189](https://github.com/aio-libs/aiohttp/issues/6189)
- IPv6 전용 호스트에 연결하는 기능을 복원했습니다. [#6195](https://github.com/aio-libs/aiohttp/issues/6195)
- `__all__`에서 `Signal`을 제거하고, 문서에서 `aiohttp.Signal`을 `aiosignal.Signal`로 교체합니다 [#6201](https://github.com/aio-libs/aiohttp/issues/6201)
- 청크 인코딩 HTTP 헤더 검사를 더 엄격하게 했습니다. [#6305](https://github.com/aio-libs/aiohttp/issues/6305)

### 개선된 문서

- 빠른 시작 데모 코드를 갱신합니다. [#6240](https://github.com/aio-libs/aiohttp/issues/6240)
- 매우 작은 타임아웃이 성능에 미치는 영향에 관한 설명을 클라이언트 레퍼런스 문서에 추가했습니다. [#6274](https://github.com/aio-libs/aiohttp/issues/6274)
- flake8 설정에 flake8-docstrings를 추가하고 일부 검사를 활성화합니다. [#6276](https://github.com/aio-libs/aiohttp/issues/6276)
- 추가 태스크/프로세스가 있는 복잡한 애플리케이션을 실행하는 방법에 관한 정보를 추가했습니다 – [@Dreamsorcerer](https://github.com/sponsors/Dreamsorcerer)님 제공. [#6278](https://github.com/aio-libs/aiohttp/issues/6278)

### 기타

- [#6205](https://github.com/aio-libs/aiohttp/issues/6205)

---

## 3.8.0 (2021-10-31)

### 새 기능

- ‘wsgi’ 코루틴이 `web.AppRunner` 객체를 반환할 수 있게 하여 aiohttp 서버 설정을 확장하는 `GunicornWebWorker` 기능을 추가했습니다. [#2988](https://github.com/aio-libs/aiohttp/issues/2988)
- `http-parser`에서 `llhttp`로 전환합니다 [#3561](https://github.com/aio-libs/aiohttp/issues/3561)
- brotlipy 대신 Brotli를 사용합니다 [#3803](https://github.com/aio-libs/aiohttp/issues/3803)
- 순수 python 모드로 암시적으로 되돌아가는 동작을 비활성화합니다. aiohttp를 C 가속기와 함께 컴파일할 수 없으면 빌드가 명확한 오류와 함께 실패합니다. C 확장 컴파일을 명시적으로 비활성화하고 순수 Python 모드로 전환하려면 AIOHTTP_NO_EXTENSIONS=1을 사용하세요. 순수 Python 모드는 컴파일된 모드보다 훨씬 느리다는 점에 유의하세요. [#3828](https://github.com/aio-libs/aiohttp/issues/3828)
- 액세스 로그가 시간대를 포함한 현지 시간을 사용하게 합니다 [#3853](https://github.com/aio-libs/aiohttp/issues/3853)
- `StreamResponse`에 `readuntil`을 구현했습니다 [#4054](https://github.com/aio-libs/aiohttp/issues/4054)
- 이제 FileResponse가 ETag를 지원합니다. [#4594](https://github.com/aio-libs/aiohttp/issues/4594)
- 요청 핸들러 타입 별칭 `aiohttp.typedefs.Handler`를 추가합니다. [#4686](https://github.com/aio-libs/aiohttp/issues/4686)
- 이제 `AioHTTPTestCase`가 더 비동기 친화적입니다.

  unittest를 사용하며 [`TestCase`](../python/library/unittest.md#unittest.TestCase "(in Python v3.15)")에 익숙한 사람은 데코레이터 @unittest_run_loop 없이 async def test_*만으로 [`TestCase`](../python/library/unittest.md#unittest.TestCase "(in Python v3.15)") 클래스의 동기 버전처럼 새 테스트 케이스를 더 쉽게 작성할 수 있습니다. 유일한 차이는 python3.7 이하를 사용하는 사람에게는 새 의존성인 `asynctestcase`가 필요하다는 점입니다. [#4700](https://github.com/aio-libs/aiohttp/issues/4700)
- 헤더 주입을 막기 위해 HTTP 헤더 키와 값의 유효성 검사를 추가합니다. [#4818](https://github.com/aio-libs/aiohttp/issues/4818)
- `AbstractCookieJar.clear`에 predicate를 추가합니다. 도메인과 모든 하위 도메인의 쿠키만 정리하는 `AbstractCookieJar.clear_domain`을 추가합니다. [#4942](https://github.com/aio-libs/aiohttp/issues/4942)
- web.run_app에 keepalive_timeout 매개변수를 추가합니다. [#5094](https://github.com/aio-libs/aiohttp/issues/5094)
- 클라이언트가 보낸 헤더의 추적 [#5105](https://github.com/aio-libs/aiohttp/issues/5105)
- http 파서의 타입 힌트를 더 엄격하게 합니다 [#5267](https://github.com/aio-libs/aiohttp/issues/5267)
- 상수에 final 선언을 추가합니다. [#5275](https://github.com/aio-libs/aiohttp/issues/5275)
- 외부 라이브러리인 frozenlist와 aiosignal로 전환합니다. [#5293](https://github.com/aio-libs/aiohttp/issues/5293)
- 안전하지 않은 전송으로 보안 쿠키를 보내지 않습니다.

  기본적으로 https 또는 wss 스킴을 사용하면 전송이 안전한 것으로 봅니다. 기본 보안 검사기를 재정의하려면 CookieJar(treat_as_secure_origin=”http://127.0.0.1”)을 사용하세요. [#5571](https://github.com/aio-libs/aiohttp/issues/5571)
- `aiohttp.web.run_app()`에서 항상 새 이벤트 루프를 생성합니다. 이로써 `asyncio.run()`과의 호환성이나 여러 앱을 순서대로 실행하려 할 때의 호환성이 개선됩니다. [#5572](https://github.com/aio-libs/aiohttp/issues/5572)
- pytest 플러그인의 정적 타이핑을 위해 `aiohttp.pytest_plugin.AiohttpClient`를 추가합니다. [#5585](https://github.com/aio-libs/aiohttp/issues/5585)
- `BaseTestServer`에 `socket_factory` 인수를 추가했습니다. [#5844](https://github.com/aio-libs/aiohttp/issues/5844)
- enable_compression 메서드에 압축 전략 매개변수를 추가합니다. [#5909](https://github.com/aio-libs/aiohttp/issues/5909)
- Github Actions CI/CD 워크플로에 Python 3.10 지원을 추가하고 관련 사용 중단 경고를 수정합니다 – [@Hanaasagi](https://github.com/sponsors/Hanaasagi)님 제공. [#5927](https://github.com/aio-libs/aiohttp/issues/5927)
- HTTP 페이로드 본문 인코딩을 추측하는 데 `chardet` 대신 `charset-normalizer`를 사용하도록 전환했습니다 – [@Ousret](https://github.com/sponsors/Ousret)님 제공. [#5930](https://github.com/aio-libs/aiohttp/issues/5930)
- HttpRequestParser에 선택적 auto_decompress 인수를 추가했습니다 [#5957](https://github.com/aio-libs/aiohttp/issues/5957)
- CPython의 [`asyncio`](../python/library/asyncio.md#module-asyncio "(in Python v3.15)")가 지원하는 범위에서 HTTPS 프록시 지원을 추가했습니다 – [@bmbouter](https://github.com/sponsors/bmbouter)님, [@jborean93](https://github.com/sponsors/jborean93)님, [@webknjaz](https://github.com/sponsors/webknjaz)님 제공. [#5992](https://github.com/aio-libs/aiohttp/issues/5992)
- [`ClientSession`](client_reference.md#aiohttp.ClientSession "aiohttp.ClientSession")의 초기화 메서드에 `base_url` 매개변수를 추가했습니다. [#6013](https://github.com/aio-libs/aiohttp/issues/6013)
- 3.10용 Trove 분류자를 추가하고 바이너리 휠을 생성합니다. – [@hugovk](https://github.com/sponsors/hugovk)님 제공. [#6079](https://github.com/aio-libs/aiohttp/issues/6079)
- 일반적인 Alpine Linux 런타임을 대상으로 하는 `musl` 태그가 붙은 플랫폼별 휠을 배포하기 시작했습니다 – [@asvetlov](https://github.com/sponsors/asvetlov)님 제공. [#6139](https://github.com/aio-libs/aiohttp/issues/6139)
- Apple Silicon용 플랫폼별 arm64 휠을 배포하기 시작했습니다 – [@asvetlov](https://github.com/sponsors/asvetlov)님 제공. [#6139](https://github.com/aio-libs/aiohttp/issues/6139)

### 버그 수정

- 동시에 일어나는 await resp.write(…) 또는 ws.send_json(…) 호출을 경쟁 상태 없이 처리하도록 _drain_helper()를 수정합니다. [#2934](https://github.com/aio-libs/aiohttp/issues/2934)
- 테스트 I/O 루프를 설정하는 동안 POSIX에서 사용할 수 있으면 MultiLoopChildWatcher를 사용하기 시작했습니다. [#3450](https://github.com/aio-libs/aiohttp/issues/3450)
- content-disposition의 filename 매개변수만 퍼센트 인코딩을 사용해 인코딩합니다. 다른 매개변수는 따옴표로 감싼 문자열 또는 RFC2231 확장 매개변수 값으로 인코딩됩니다. [#4012](https://github.com/aio-libs/aiohttp/issues/4012)
- HTTP 클라이언트 요청이 `no_proxy` 환경 변수를 따르도록 수정했습니다. [#4431](https://github.com/aio-libs/aiohttp/issues/4431)
- 환경 변수로 설정한 웹소켓 프록시 지원을 수정합니다. [#4648](https://github.com/aio-libs/aiohttp/issues/4648)
- 타입 어노테이션을 개선하기 위해 URLDispatcher의 반환 타입을 UrlMappingMatchInfo로 변경합니다. [#4748](https://github.com/aio-libs/aiohttp/issues/4748)
- 시작 중에 예외가 발생해도 정리 컨텍스트가 정리되도록 보장합니다. [#4799](https://github.com/aio-libs/aiohttp/issues/4799)
- 더 유용한 오류 메시지를 제공하는 Unix 소켓 클라이언트 오류용 새 예외 타입을 추가했습니다. [#4984](https://github.com/aio-libs/aiohttp/issues/4984)
- StreamResponse에서 204에 대해 Transfer-Encoding과 Content-Type 헤더를 제거합니다 [#5106](https://github.com/aio-libs/aiohttp/issues/5106)
- Python <3.8에서만 typing_extensions에 의존합니다 [#5107](https://github.com/aio-libs/aiohttp/issues/5107)
- WSCloseCode에 ABNORMAL_CLOSURE와 BAD_GATEWAY를 추가합니다 [#5192](https://github.com/aio-libs/aiohttp/issues/5192)
- HTTPException에서 쿠키가 사라지는 문제를 수정합니다. [#5233](https://github.com/aio-libs/aiohttp/issues/5233)
- StaticResource 접두사가 더 이상 폴더가 아닌 접두사를 가진 URL과 일치하지 않습니다. 예를 들어 `routes.static('/foo', '/foo')`는 더 이상 URL `/foobar`와 일치하지 않습니다. 이전에는 `/foo/ar` 파일을 불러오려고 했습니다. [#5250](https://github.com/aio-libs/aiohttp/issues/5250)
- 경쟁 상태를 막기 위해 추적을 실행하기 전에 연결을 획득합니다. [#5259](https://github.com/aio-libs/aiohttp/issues/5259)
- `` `_RequestContextManager ``와 `_WSRequestContextManager`에 누락된 슬롯을 추가합니다 [#5329](https://github.com/aio-libs/aiohttp/issues/5329)
- 0바이트 파일을 보내도 예외가 발생하지 않도록 보장합니다(2차) [#5380](https://github.com/aio-libs/aiohttp/issues/5380)
- 클라이언트 요청에서 데이터가 빈 문자열일 때 “text/plain”을 설정합니다. [#5392](https://github.com/aio-libs/aiohttp/issues/5392)
- 실패한 요청에 대해 `ok` 프로퍼티를 호출할 때 `ClientResponse` 객체를 자동으로 해제하지 않도록 합니다. [#5403](https://github.com/aio-libs/aiohttp/issues/5403)
- 추적 URL에 params 키워드 인수의 질의 매개변수를 포함합니다. [#5432](https://github.com/aio-libs/aiohttp/issues/5432)
- 어노테이션을 수정합니다 [#5466](https://github.com/aio-libs/aiohttp/issues/5466)
- HTTP POST 요청을 통해 멀티파트 요청 본문으로 전송된 파일의 `tempfile.Temporaryfile`이 생성한 `_io.BufferedRandom` 인스턴스에 대해 파일 디스크립터를 항상 해제하도록 멀티파트 POST 요청 처리를 수정했습니다 – [@webknjaz](https://github.com/sponsors/webknjaz)님 제공. [#5494](https://github.com/aio-libs/aiohttp/issues/5494)
- 0이 즉시 타임아웃으로 잘못 취급되던 문제를 수정합니다. [#5527](https://github.com/aio-libs/aiohttp/issues/5527)
- 환경 변수 <scheme>_proxy가 설정되어 있을 때 테스트가 실패하는 문제를 수정합니다. [#5554](https://github.com/aio-libs/aiohttp/issues/5554)
- `tests/autobahn/server.py`에서 사용 중단된 앱 핸들러 설계를 `web.run_app` 호출로 교체하고, `tests/autobahn/client.py`에서 사용 중단된 `aiohttp.ws_connect` 호출을 `aiohttp.ClienSession.ws_connect`로 교체합니다. [#5606](https://github.com/aio-libs/aiohttp/issues/5606)
- `text` 인수에 접근하는 `HTTPUnauthorized` 테스트를 수정했습니다. 이 인수는 코드 어디에서도 사용되지 않으므로 이제 제거되었습니다. [#5657](https://github.com/aio-libs/aiohttp/issues/5657)
- 문서에서 잘못된 기본값을 제거합니다 [#5727](https://github.com/aio-libs/aiohttp/issues/5727)
- <http://httpbin.org> 에 대한 외부 테스트 의존성을 제거합니다 [#5840](https://github.com/aio-libs/aiohttp/issues/5840)
- 취소된 타이머에 진입할 때 현재 태스크를 취소하지 않습니다. [#5853](https://github.com/aio-libs/aiohttp/issues/5853)
- `ClientSession.ws_connect`에 `params` 키워드 인수를 추가했습니다. – [@hoh](https://github.com/sponsors/hoh)님 제공. [#5868](https://github.com/aio-libs/aiohttp/issues/5868)
- 메인이 아닌 스레드에서 테스트 루프를 설정할 수 있도록 POSIX에서 `asyncio.ThreadedChildWatcher`를 사용합니다. [#5877](https://github.com/aio-libs/aiohttp/issues/5877)
- getaddrinfo 반환값 처리의 오류를 수정합니다. CPython이 주소 패밀리를 처리할 수 없으면 getaddrinfo는 (int, bytes) 튜플을 반환합니다. 이로 인해 aiohttp에서 인덱스 범위 초과 오류가 발생합니다. 예를 들어 사용자가 –disable-ipv6 옵션으로 CPython을 컴파일했지만 시스템에서는 ipv6가 활성화된 경우입니다. [#5901](https://github.com/aio-libs/aiohttp/issues/5901)
- `asyncio.sleep`/`gather` 호출에서 사용 중단된 `loop` 인수를 제거했습니다 [#5905](https://github.com/aio-libs/aiohttp/issues/5905)
- 해당하는 http 날짜 헤더가 유효하지 않으면 `request.if_modified_since`, `request.if_unmodified_since`, `request.if_range`, `response.last_modified`가 `None`을 반환합니다. [#5925](https://github.com/aio-libs/aiohttp/issues/5925)
- 출력을 캡처하는 subprocesses의 returncode가 잘못되는 문제를 수정하기 위해, Gunicorn aiohttp 워커의 SIGCHLD 시그널 재설정을 수정합니다. [#6130](https://github.com/aio-libs/aiohttp/issues/6130)
- 상대가 `Content-Length`와 `Transfer-Encoding`을 모두 보내면 C 구현과 Python 구현 모두 `400: Content-Length can't be present with Transfer-Encoding`을 발생시킵니다 [#6182](https://github.com/aio-libs/aiohttp/issues/6182)

### 개선된 문서

- OpenAPI/Swagger aiohttp 애드온을 리팩터링하고 `aio-openapi`를 추가했습니다 [#5326](https://github.com/aio-libs/aiohttp/issues/5326)
- 코드에서 실제로 사용되는 것(읽기 전용 딕셔너리류 객체)과 일치하도록 요청 쿠키 타입에 관한 문서를 수정했습니다. [#5725](https://github.com/aio-libs/aiohttp/issues/5725)
- 다른 호스트나 프로토콜로 리디렉션될 때 HTTP 클라이언트의 `Authorization` 헤더가 제거된다는 점을 문서화했습니다. [#5850](https://github.com/aio-libs/aiohttp/issues/5850)

### 기타

- [#3927](https://github.com/aio-libs/aiohttp/issues/3927), [#4247](https://github.com/aio-libs/aiohttp/issues/4247), [#4247](https://github.com/aio-libs/aiohttp/issues/4247), [#5389](https://github.com/aio-libs/aiohttp/issues/5389), [#5457](https://github.com/aio-libs/aiohttp/issues/5457), [#5486](https://github.com/aio-libs/aiohttp/issues/5486), [#5494](https://github.com/aio-libs/aiohttp/issues/5494), [#5515](https://github.com/aio-libs/aiohttp/issues/5515), [#5625](https://github.com/aio-libs/aiohttp/issues/5625), [#5635](https://github.com/aio-libs/aiohttp/issues/5635), [#5648](https://github.com/aio-libs/aiohttp/issues/5648), [#5657](https://github.com/aio-libs/aiohttp/issues/5657), [#5890](https://github.com/aio-libs/aiohttp/issues/5890), [#5914](https://github.com/aio-libs/aiohttp/issues/5914), [#5932](https://github.com/aio-libs/aiohttp/issues/5932), [#6002](https://github.com/aio-libs/aiohttp/issues/6002), [#6045](https://github.com/aio-libs/aiohttp/issues/6045), [#6131](https://github.com/aio-libs/aiohttp/issues/6131), [#6156](https://github.com/aio-libs/aiohttp/issues/6156), [#6165](https://github.com/aio-libs/aiohttp/issues/6165), [#6166](https://github.com/aio-libs/aiohttp/issues/6166)

---

## 3.7.4.post0 (2021-03-06)

### 기타

- v4.0 버전 계열을 허용하도록 `chardet` 런타임 의존성의 상한을 올렸습니다. [#5366](https://github.com/aio-libs/aiohttp/issues/5366)

---

## 3.7.4 (2021-02-25)

### 버그 수정

- **(보안 버그)** `aiohttp.web.normalize_path_middleware` 미들웨어에서 열린 리디렉션을 막기 시작했습니다. 자세한 내용은 <https://github.com/aio-libs/aiohttp/security/advisories/GHSA-v6wp-4m6f-gcjg> 를 참고하세요.

  이 문제의 첫 사례를 발견해 주신 [Beast Glatisant](https://github.com/g147)님과 aiohttp에서 이를 보고하고 추적해 주신 [Jelmer Vernooĳ](https://jelmer.uk/)님께 감사드립니다. [#5497](https://github.com/aio-libs/aiohttp/issues/5497)
- 순수 Python 기반 HTTP 파서와 Cython 기반 HTTP 파서가 HTTP 요청 대상으로 `yarl.URL` 객체를 구성할 때의 해석 차이를 수정합니다.

  이 수정 전에는 Python 파서가 `//some-path`에 대한 URI의 절대 경로를 `/`로 바꾸는 반면 Cython 코드는 `//some-path`로 유지했습니다. 이제 둘 다 후자처럼 동작합니다. [#5498](https://github.com/aio-libs/aiohttp/issues/5498)

---

## 3.7.3 (2020-11-18)

### 새 기능

- brotlipy 대신 Brotli를 사용합니다 [#3803](https://github.com/aio-libs/aiohttp/issues/3803)
- 예외를 피클링할 수 있게 했습니다. 또한 일부 예외의 repr을 변경했습니다. [#4077](https://github.com/aio-libs/aiohttp/issues/4077)

### 버그 수정

- HTTP Reason Phrase가 비어 있으면 AssertionError 대신 ClientResponseError를 발생시킵니다. [#3532](https://github.com/aio-libs/aiohttp/issues/3532)
- 슬래시가 없는 patch에 대한 `web_middlewares.normalize_path_middleware` 동작을 수정합니다. [#3669](https://github.com/aio-libs/aiohttp/issues/3669)
- 겹치는 하위 애플리케이션 접두사가 가려지는 문제를 수정합니다. [#3701](https://github.com/aio-libs/aiohttp/issues/3701)
- BaseConnector.close()를 코루틴으로 만들고 클라이언트가 모든 연결을 닫을 때까지 기다립니다. 사용 중단된 “with Connector():” 구문을 제거합니다. [#3736](https://github.com/aio-libs/aiohttp/issues/3736)
- `aiohttp.client` 응답의 데이터를 받을 때마다 `sock_read` 타임아웃을 재설정합니다. [#3808](https://github.com/aio-libs/aiohttp/issues/3808)
- View의 모든 서브클래스를 받도록 UrlDispatcher의 add_view 메서드에 대한 타입 어노테이션을 수정했습니다 [#3880](https://github.com/aio-libs/aiohttp/issues/3880)
- 현재 호스트가 지원하는 주소 패밀리를 DNS에서 질의하는 동작을 수정했습니다. [#5156](https://github.com/aio-libs/aiohttp/issues/5156)
- MultipartReader.__aiter__()와 BodyPartReader.__aiter__()의 반환 타입을 AsyncIterator로 변경합니다. [#5163](https://github.com/aio-libs/aiohttp/issues/5163)
- x86 Windows 휠을 제공합니다. [#5230](https://github.com/aio-libs/aiohttp/issues/5230)

### 개선된 문서

- `aiohttp.web.FileResponse`에 대한 문서를 추가합니다. [#3958](https://github.com/aio-libs/aiohttp/issues/3958)
- 추적 예제 문서에서 사용 중단 경고를 제거했습니다 [#3964](https://github.com/aio-libs/aiohttp/issues/3964)
- `aiohttp.client.request`의 잘못된 “Usage” 독스트링을 수정했습니다. [#4603](https://github.com/aio-libs/aiohttp/issues/4603)
- 서드파티 라이브러리에 aiohttp-pydantic을 추가합니다 [#5228](https://github.com/aio-libs/aiohttp/issues/5228)

### 기타

- [#4102](https://github.com/aio-libs/aiohttp/issues/4102)

---

## 3.7.2 (2020-10-27)

### 버그 수정

- `.sendfile()`을 지원하지 않는 루프에서의 정적 파일 처리를 수정했습니다 [#5149](https://github.com/aio-libs/aiohttp/issues/5149)

---

## 3.7.1 (2020-10-25)

### 버그 수정

- Protocol의 조건부 임포트로 인한 타입 오류를 수정했습니다. [#5111](https://github.com/aio-libs/aiohttp/issues/5111)
- 서버가 1xx 또는 204에 대해 Content-Length를 보내지 않습니다 [#4901](https://github.com/aio-libs/aiohttp/issues/4901)
- run_app 타이핑을 수정합니다 [#4957](https://github.com/aio-libs/aiohttp/issues/4957)
- `typing_extensions` 라이브러리를 항상 요구합니다. [#5107](https://github.com/aio-libs/aiohttp/issues/5107)
- 변수 가림 버그로 ThreadedResolver.resolve가 각 레코드의 `hostname`으로 해석된 IP를 반환하여 HTTPS 연결의 유효성 검사를 막던 문제를 수정합니다. [#5110](https://github.com/aio-libs/aiohttp/issues/5110)
- 모든 공개 어트리뷰트에 어노테이션을 추가했습니다. [#5115](https://github.com/aio-libs/aiohttp/issues/5115)
- 불안정하던 test_when_timeout_smaller_second를 수정합니다 [#5116](https://github.com/aio-libs/aiohttp/issues/5116)
- 0바이트 파일을 보내도 예외가 발생하지 않도록 보장합니다 [#5124](https://github.com/aio-libs/aiohttp/issues/5124)
- Windows에서의 Python 버전 확인과 관련된 `web.run_app()`의 버그를 수정합니다 [#5127](https://github.com/aio-libs/aiohttp/issues/5127)

---

## 3.7.0 (2020-10-24)

### 새 기능

- 이제 응답 헤더는 `on_response_prepare` 훅을 실행하기 전, 헤더가 클라이언트로 전송되기 직전에 준비됩니다. [#1958](https://github.com/aio-libs/aiohttp/issues/1958)
- 특수 문자가 포함된 쿠키를 따옴표로 감싸는 동작을 건너뛸 수 있도록 `CookieJar`에 `quote_cookie` 옵션을 추가합니다. [#2571](https://github.com/aio-libs/aiohttp/issues/2571)
- `sys.exc_info()`에서 현재 예외를 사용할 수 있는 상태로 `AccessLogger.log`를 호출합니다. [#3557](https://github.com/aio-libs/aiohttp/issues/3557)
- web.UrlDispatcher.add_routes와 web.Application.add_routes는 등록된 AbstractRoute 인스턴스의 리스트를 반환합니다. AbstractRouteDef.register(및 모든 서브클래스)는 등록된 리소스의 리스트를 반환합니다. [#3866](https://github.com/aio-libs/aiohttp/issues/3866)
- 인트로스펙션에 사용할 수 있도록 ClientSession 클래스에 기본 ClientSession 매개변수의 프로퍼티를 추가했습니다 [#3882](https://github.com/aio-libs/aiohttp/issues/3882)
- 상대의 연결이 끊어져도 웹 핸들러를 취소하지 않고, 대신 읽기/쓰기 시 OSError를 발생시킵니다. [#4080](https://github.com/aio-libs/aiohttp/issues/4080)
- 프로토콜 전송의 추가 정보에 접근할 수 있도록 BaseRequest.get_extra_info()를 구현합니다. [#4189](https://github.com/aio-libs/aiohttp/issues/4189)
- ClientSession.timeout 프로퍼티를 추가했습니다. [#4191](https://github.com/aio-libs/aiohttp/issues/4191)
- 쿠키에 SameSite를 사용할 수 있게 합니다. [#4224](https://github.com/aio-libs/aiohttp/issues/4224)
- 사용할 수 있으면 자체 구현 대신 `loop.sendfile()`을 사용합니다. [#4269](https://github.com/aio-libs/aiohttp/issues/4269)
- 테스트 서버의 소켓에 SO_REUSEADDR을 적용합니다. [#4393](https://github.com/aio-libs/aiohttp/issues/4393)
- 클라이언트 API에서 더 느린 .host 대신 .raw_host를 사용합니다 [#4402](https://github.com/aio-libs/aiohttp/issues/4402)
- `read_bufsize` 인수를 전달하여 입력 스트림의 버퍼 크기를 설정할 수 있게 합니다. [#4453](https://github.com/aio-libs/aiohttp/issues/4453)
- Windows용 Python 3.8에서 테스트를 통과합니다. [#4513](https://github.com/aio-libs/aiohttp/issues/4513)
- TraceRequestChunkSentParams와 TraceResponseChunkReceivedParams에 method와 url 어트리뷰트를 추가합니다. [#4674](https://github.com/aio-libs/aiohttp/issues/4674)
- 상태 코드가 400 미만인지 확인하는 ClientResponse.ok 프로퍼티를 추가합니다. [#4711](https://github.com/aio-libs/aiohttp/issues/4711)
- 5초보다 작은 타임아웃은 올림하지 않습니다. [#4850](https://github.com/aio-libs/aiohttp/issues/4850)
- 호스트로 None이 전달되면 이제 TCPSite가 기본적으로 IPv4만이 아닌 모든 인터페이스에서 수신 대기합니다. [#4894](https://github.com/aio-libs/aiohttp/issues/4894)
- `http_parser`를 2.9.4로 올립니다 [#5070](https://github.com/aio-libs/aiohttp/issues/5070)

### 버그 수정

- keepalive 연결이 제때 닫히지 않는 문제를 수정합니다 [#3296](https://github.com/aio-libs/aiohttp/issues/3296)
- 웹소켓 핸드셰이크가 실패하면 연결이 멈춘 채로 남는 문제를 수정합니다. [#3380](https://github.com/aio-libs/aiohttp/issues/3380)
- 종료 시 태스크 취소 순서를 수정합니다. 모든 태스크가 온전한 상태에서 정리 훅이 실행되려면 run_app 태스크가 먼저 취소되어야 합니다. [#3805](https://github.com/aio-libs/aiohttp/issues/3805)
- _writer가 설정될 때까지 하트비트를 시작하지 않습니다 [#4062](https://github.com/aio-libs/aiohttp/issues/4062)
- 콘텐츠 타입이 없는 멀티파트 파일 업로드의 처리를 수정합니다. [#4089](https://github.com/aio-libs/aiohttp/issues/4089)
- 미들웨어를 거치는 동안 뷰 핸들러 함수의 어트리뷰트를 보존합니다 [#4174](https://github.com/aio-libs/aiohttp/issues/4174)
- `ServerDisconnectedError`의 문자열 표현을 수정합니다. [#4175](https://github.com/aio-libs/aiohttp/issues/4175)
- 읽지 않은 본문에서 인코딩을 가져오려 하면 RuntimeError를 발생시킵니다 [#4214](https://github.com/aio-libs/aiohttp/issues/4214)
- noop에서 경고 메시지를 제거합니다. [#4282](https://github.com/aio-libs/aiohttp/issues/4282)
- FormData를 다시 처리하면 ClientPayloadError를 발생시킵니다. [#4345](https://github.com/aio-libs/aiohttp/issues/4345)
- `web_protocol.py`에서 완료되지 않은 태스크에 관한 경고를 수정합니다 [#4408](https://github.com/aio-libs/aiohttp/issues/4408)
- ‘deflate’ 압축을 수정했습니다. 이제 RFC 2616을 따릅니다. [#4506](https://github.com/aio-libs/aiohttp/issues/4506)
- time_t가 32비트인 플랫폼에서의 OverflowError를 수정했습니다 [#4515](https://github.com/aio-libs/aiohttp/issues/4515)
- 본문이 없는 메서드에 대해 request.body_exists가 잘못된 값을 반환하던 문제를 수정했습니다. [#4528](https://github.com/aio-libs/aiohttp/issues/4528)
- 링크 로컬 IPv6 주소로의 연결을 수정합니다. [#4554](https://github.com/aio-libs/aiohttp/issues/4554)
- 연결 대기자가 결코 await되지 않는 문제를 수정합니다. [#4562](https://github.com/aio-libs/aiohttp/issues/4562)
- 연결을 재사용하기 전에 전송이 닫히는 중이 아닌지 항상 확인합니다.

  헤더의 keepalive를 근거로 프로토콜을 재사용하는 것은 신뢰할 수 없습니다. 예를 들어 uWSGI는 `--http-keepalive` 옵션으로 명시적으로 설정하지 않으면 HTTP 1.1 요청을 처리하더라도 keepalive를 지원하지 않습니다.

  uWSGI처럼 설계된 서버는 프로토콜 풀이 고갈되어 일부 프로토콜이 재사용될 때 aiohttp가 간헐적으로 ConnectionResetException을 발생시키게 할 수 있습니다. [#4587](https://github.com/aio-libs/aiohttp/issues/4587)
- 마지막 CRLF가 별도의 TCP 세그먼트로 수신되더라도 올바르게 처리합니다. [#4630](https://github.com/aio-libs/aiohttp/issues/4630)
- 라우트 이름에 python 키워드가 포함될 수 있도록, 라우트 이름을 나누기 전에 유효성을 검사하게 register_resource 함수를 수정합니다. [#4691](https://github.com/aio-libs/aiohttp/issues/4691)
- `web.Request`, `aiohttp.ClientResponse`, `multipart` 모듈의 타입 어노테이션을 개선합니다. [#4736](https://github.com/aio-libs/aiohttp/issues/4736)
- 커넥터가 취소될 때 리졸버 태스크가 await되지 않는 문제를 수정합니다 [#4795](https://github.com/aio-libs/aiohttp/issues/4795)
- “Aiohttp doesn’t return any error on invalid request methods” 버그를 수정합니다 [#4798](https://github.com/aio-libs/aiohttp/issues/4798)
- 정적 콘텐츠에 대한 HEAD 요청을 수정합니다. [#4809](https://github.com/aio-libs/aiohttp/issues/4809)
- memoryview의 잘못된 크기 계산을 수정합니다 [#4890](https://github.com/aio-libs/aiohttp/issues/4890)
- _all__에 HTTPMove를 추가합니다. [#4897](https://github.com/aio-libs/aiohttp/issues/4897)
- `tracing` 모듈의 타입 어노테이션을 수정했습니다. [#4912](https://github.com/aio-libs/aiohttp/issues/4912)
- 멀티파트 `__aiter__`의 타이핑을 수정합니다. [#4931](https://github.com/aio-libs/aiohttp/issues/4931)
- 연결 한도를 초과하게 만드는 BaseConnector의 연결 경쟁 상태를 수정합니다. [#4936](https://github.com/aio-libs/aiohttp/issues/4936)
- `application/rdap+json` 응답에 UTF-8 인코딩 강제 적용을 추가합니다. [#4938](https://github.com/aio-libs/aiohttp/issues/4938)
- 퍼센트 인코딩된 URL을 파싱할 때 Python과 C http 요청 파서 간의 불일치를 수정합니다. [#4972](https://github.com/aio-libs/aiohttp/issues/4972)
- HEAD 요청에서 연결을 닫는 문제를 수정합니다. [#5012](https://github.com/aio-libs/aiohttp/issues/5012)
- BaseRunner.addresses의 타입 힌트를 수정합니다(`List[str]`에서 `List[Any]`로) [#5086](https://github.com/aio-libs/aiohttp/issues/5086)
- Python < 3.8의 Windows에서 web.run_app()이 Ctrl+C에 더 잘 반응하게 합니다. 부작용으로 CPU 부하가 약간 늘어납니다. [#5098](https://github.com/aio-libs/aiohttp/issues/5098)

### 개선된 문서

- 클라이언트 빠른 시작의 예제 코드를 수정합니다 [#3376](https://github.com/aio-libs/aiohttp/issues/3376)
- `ttl_dns_cache` 기본값에 모순이 없도록 문서를 갱신했습니다 [#3512](https://github.com/aio-libs/aiohttp/issues/3512)
- 문서에 ‘SSL로 배포하기’를 추가합니다. [#4201](https://github.com/aio-libs/aiohttp/issues/4201)
- StreamResponse.set_cookie의 secure 인수 타이핑을 `Optional[str]`에서 `Optional[bool]`로 변경합니다 [#4204](https://github.com/aio-libs/aiohttp/issues/4204)
- `ttl_dns_cache` 타입을 int에서 Optional[int]로 변경합니다. [#4270](https://github.com/aio-libs/aiohttp/issues/4270)
- README의 hello world 예제를 단순화하고 requests에서 넘어오는 사람들을 위한 문서 페이지를 추가합니다. [#4272](https://github.com/aio-libs/aiohttp/issues/4272)
- 웹소켓 및 AppRunner로 간단한 HTTP 사이트를 시작하는 것과 관련된 문서의 일부 코드 예제를 개선합니다. [#4285](https://github.com/aio-libs/aiohttp/issues/4285)
- 멀티파트 문서의 코드 예제에 있는 오타를 수정합니다 [#4312](https://github.com/aio-libs/aiohttp/issues/4312)
- 멀티파트 섹션의 코드 예제를 수정합니다. [#4314](https://github.com/aio-libs/aiohttp/issues/4314)
- 새 기여자가 가장 최신 버전의 기여 가이드를 읽도록 해당 가이드를 갱신합니다. 테스트 커버리지 보고서를 생성하는 데 사용하는 명령을 갱신합니다. [#4810](https://github.com/aio-libs/aiohttp/issues/4810)
- 맞춤법: “canonize”를 “canonicalize”로 변경합니다. [#4986](https://github.com/aio-libs/aiohttp/issues/4986)
- 서드파티 사용 목록에 `aiohttp-sse-client` 라이브러리를 추가합니다. [#5084](https://github.com/aio-libs/aiohttp/issues/5084)

### 기타

- [#2856](https://github.com/aio-libs/aiohttp/issues/2856), [#4218](https://github.com/aio-libs/aiohttp/issues/4218), [#4250](https://github.com/aio-libs/aiohttp/issues/4250)

---

## 3.6.3 (2020-10-12)

### 버그 수정

- 다음 aiohttp 릴리스에서 수정될 버그 있는 동작을 피하기 위해 yarl을 `<1.6.0`으로 고정합니다.

## 3.6.2 (2019-10-09)

### 새 기능

- 예외를 피클링할 수 있게 했습니다. 또한 일부 예외의 repr을 변경했습니다. [#4077](https://github.com/aio-libs/aiohttp/issues/4077)
- `Application`의 *middleware* 매개변수에 `Sequence` 대신 `Iterable` 타입 힌트를 사용합니다. [#4125](https://github.com/aio-libs/aiohttp/issues/4125)

### 버그 수정

- `aiohttp.ClientResponse`의 데이터를 받을 때마다 `sock_read` 타임아웃을 재설정합니다. [#3808](https://github.com/aio-libs/aiohttp/issues/3808)
- 만료된 쿠키가 CookieJar에 저장되지 않도록 처리를 수정합니다. [#4063](https://github.com/aio-libs/aiohttp/issues/4063)
- `ClientConnectorError`의 문자열 표현에서 오해를 부르는 메시지를 수정합니다. `self.ssl == None`은 SSL이 비활성화되었다는 뜻이 아니라 기본 SSL 컨텍스트를 뜻합니다 [#4097](https://github.com/aio-libs/aiohttp/issues/4097)
- FileResponse를 사용할 때 HTTP 상태를 덮어쓰지 않습니다. [#4106](https://github.com/aio-libs/aiohttp/issues/4106)

### 개선된 문서

- 로깅 문서에 필요한 최소한의 로깅 설정을 추가했습니다. [#2469](https://github.com/aio-libs/aiohttp/issues/2469)
- 프록시 지원을 반영하도록 문서를 갱신합니다. [#4100](https://github.com/aio-libs/aiohttp/issues/4100)
- 테스트 문서의 코드 예제에 있는 오타를 수정합니다. [#4108](https://github.com/aio-libs/aiohttp/issues/4108)

### 기타

- [#4102](https://github.com/aio-libs/aiohttp/issues/4102)

---

## 3.6.1 (2019-09-19)

### 새 기능

- Python 3.8과의 호환성. [#4056](https://github.com/aio-libs/aiohttp/issues/4056)

### 버그 수정

- 일부 예외의 문자열 형식을 바로잡습니다 [#4068](https://github.com/aio-libs/aiohttp/issues/4068)
- 런타임이 오래된 OpenSSL로 빌드되어 `ssl.OP_NO_COMPRESSION`을 사용할 수 없으면 경고를 내보냅니다. [#4052](https://github.com/aio-libs/aiohttp/issues/4052)
- multidict 요구 사항을 >= 4.5로 갱신합니다 [#4057](https://github.com/aio-libs/aiohttp/issues/4057)

### 개선된 문서

- 문서에서 pytest 픽스처에 pytest-aiohttp 네임스페이스를 제공합니다. [#3723](https://github.com/aio-libs/aiohttp/issues/3723)

---

## 3.6.0 (2019-09-06)

### 새 기능

- Windows에서 명명된 파이프(Site와 Connector) 지원을 추가합니다. 이 기능이 동작하려면 Proactor 이벤트 루프가 필요합니다. [#3629](https://github.com/aio-libs/aiohttp/issues/3629)
- 더 많은 http 프록시 서버와 호환되도록 웹소켓 응답에서 `Transfer-Encoding: chunked` 헤더를 제거했습니다. [#3798](https://github.com/aio-libs/aiohttp/issues/3798)
- 서버 쪽에서 웹소켓 핸드셰이크를 시작할 때 GET 이외의 요청을 허용합니다. [#3980](https://github.com/aio-libs/aiohttp/issues/3980)

### 버그 수정

- HTTP Reason Phrase가 비어 있으면 AssertionError 대신 ClientResponseError를 발생시킵니다. [#3532](https://github.com/aio-libs/aiohttp/issues/3532)
- 리디렉션 중에 쿠키가 때때로 설정되지 않는 문제를 수정합니다. [#3576](https://github.com/aio-libs/aiohttp/issues/3576)
- normalize_path_middleware가 301 대신 308 리디렉션을 사용하도록 변경합니다.

  이 동작은 뒤에 붙는 슬래시 때문에 리디렉션되는 엔드포인트에서 클라이언트가 PUT/POST 메서드를 사용할 수 없게 되는 일을 막아 줍니다. [#3579](https://github.com/aio-libs/aiohttp/issues/3579)
- 처리된 태스크를 `all_tasks()` 리스트에서 일찍 제거합니다. 이로써 서버를 `asyncio.run()`과 함께 사용할 때 처리되지 않은 예외가 있는 태스크에 대한 로깅을 막습니다. [#3587](https://github.com/aio-libs/aiohttp/issues/3587)
- `Signal` 타입 어노테이션이 `Signal[Callable[['TraceConfig'], Awaitable[None]]]`에서 `Signal[Callable[ClientSession, SimpleNamespace, ...]`로 변경되었습니다. [#3595](https://github.com/aio-libs/aiohttp/issues/3595)
- 리디렉션에서 정제된 URL을 Location 헤더로 사용합니다 [#3614](https://github.com/aio-libs/aiohttp/issues/3614)
- multipart.py를 참조하는 파일에서 mypy가 요구하는 변경과 함께 multipart.py의 타입 어노테이션을 개선합니다. [#3621](https://github.com/aio-libs/aiohttp/issues/3621)
- 처리되지 않은 예외가 발생하면 `aiohttp.request` 안에서 생성된 세션을 닫습니다 [#3628](https://github.com/aio-libs/aiohttp/issues/3628)
- 일반 데이터 읽기에서 청크별 데이터를 정리합니다. 메모리 누수가 수정되었습니다. [#3631](https://github.com/aio-libs/aiohttp/issues/3631)
- add_view와 관련 메서드에 올바른 타입을 사용합니다 [#3633](https://github.com/aio-libs/aiohttp/issues/3633)
- `RequestHandler`의 __slots__에 있는 _keepalive 필드를 수정합니다. [#3644](https://github.com/aio-libs/aiohttp/issues/3644)
- 클라이언트가 비정상적으로 연결을 끊을 때 “Cannot write to closing transport” 예외가 나오지 않도록 ConnectionResetError를 제대로 처리합니다. [#3648](https://github.com/aio-libs/aiohttp/issues/3648)
- `test_utils` 클래스로 인한 pytest 경고를 억제합니다 [#3660](https://github.com/aio-libs/aiohttp/issues/3660)
- 겹치는 하위 애플리케이션 접두사가 가려지는 문제를 수정합니다. [#3701](https://github.com/aio-libs/aiohttp/issues/3701)
- WSMessage.json()의 반환 타입 어노테이션을 수정했습니다 [#3720](https://github.com/aio-libs/aiohttp/issues/3720)
- 문서화된 대로 TooManyRedirects를 공개적으로 제대로 노출합니다. [#3818](https://github.com/aio-libs/aiohttp/issues/3818)
- 프록시 CONNECT 요청에서 IPv6에 대괄호가 누락되는 문제를 수정합니다 [#3841](https://github.com/aio-libs/aiohttp/issues/3841)
- 문서에 따라 `aiohttp.test_utils.TestClient.request`의 시그니처를 `asyncio.ClientSession.request`와 일치시킵니다 [#3852](https://github.com/aio-libs/aiohttp/issues/3852)
- 다시 내보내는 임포트에 올바른 스타일을 사용하여 mypy `--strict` 모드를 통과하게 합니다. [#3868](https://github.com/aio-libs/aiohttp/issues/3868)
- View의 모든 서브클래스를 받도록 UrlDispatcher의 add_view 메서드에 대한 타입 어노테이션을 수정했습니다 [#3880](https://github.com/aio-libs/aiohttp/issues/3880)
- 응답의 Reason-Phrase가 누락되면 cython HTTP 파서가 이를 빈 문자열로 설정하게 했습니다. [#3906](https://github.com/aio-libs/aiohttp/issues/3906)
- ClientResponseError의 문자열 표현에 URL을 추가합니다. [#3959](https://github.com/aio-libs/aiohttp/issues/3959)
- `LooseHeaders` 타입 힌트에서 `istr` 키를 허용합니다. [#3976](https://github.com/aio-libs/aiohttp/issues/3976)
- 추적이 활성화되어 있을 때 _resolve_host의 캐싱과 조절에서 발생하던 경쟁 상태를 수정했습니다. [#4013](https://github.com/aio-libs/aiohttp/issues/4013)
- “unix://localhost/…” 같은 URL에 대해 Host HTTP 헤더를 “localhost:None” 대신 “localhost”로 설정합니다. [#4039](https://github.com/aio-libs/aiohttp/issues/4039)

### 개선된 문서

- 이벤트 루프의 사용 중단된 사용법을 제거하도록 백그라운드 태스크 문서를 수정합니다. [#3526](https://github.com/aio-libs/aiohttp/issues/3526)
- 서버 예제에서 `if __name__ == '__main__':`을 사용합니다. [#3775](https://github.com/aio-libs/aiohttp/issues/3775)
- 기본 액세스 로거에 대한 문서 참조를 갱신합니다. [#3783](https://github.com/aio-libs/aiohttp/issues/3783)
- `web.BaseRequest.path`와 `web.BaseRequest.raw_path`의 문서를 개선합니다. [#3791](https://github.com/aio-libs/aiohttp/issues/3791)
- 추적 예제 문서에서 사용 중단 경고를 제거했습니다 [#3964](https://github.com/aio-libs/aiohttp/issues/3964)

---

## 3.5.4 (2019-01-12)

### 버그 수정

- 압축된 콘텐츠일 때만 일부 콘텐츠를 반환하던 스트림 `.read()` / `.readany()` / `.iter_any()`를 수정합니다 [#3525](https://github.com/aio-libs/aiohttp/issues/3525)

## 3.5.3 (2019-01-10)

### 버그 수정

- `aiohttp.web.run_app(access_log=True)`의 타입 스텁을 수정하고, `access_log=True`이면서 이벤트 루프가 디버그 모드인 예외적인 경우를 수정합니다. [#3504](https://github.com/aio-libs/aiohttp/issues/3504)
- 필드에 `None`을 허용하도록 `aiohttp.ClientTimeout` 타입 어노테이션을 수정합니다 [#3511](https://github.com/aio-libs/aiohttp/issues/3511)
- 세션 쿠키 저장소가 비어 있어도 요청별 사용자 지정 쿠키를 보냅니다 [#3515](https://github.com/aio-libs/aiohttp/issues/3515)
- PyPI에 Linux 바이너리 휠 게시를 복원합니다

---

## 3.5.2 (2019-01-08)

### 새 기능

- `web_fileresponse.py`의 `FileResponse`는 `ThreadPoolExecutor`를 사용하여 파일을 비동기적으로 다룹니다. `payload.py`의 I/O 기반 페이로드는 `ThreadPoolExecutor`를 사용하여 I/O 객체를 비동기적으로 다룹니다. [#3313](https://github.com/aio-libs/aiohttp/issues/3313)
- 브라우저가 HTML을 지원하지 않으면 내부 서버 오류를 일반 텍스트로 표시합니다. [#3483](https://github.com/aio-libs/aiohttp/issues/3483)

### 버그 수정

- 쓸 때 MultipartWriter 파트의 헤더를 보존합니다. `Payload.headers`가 처리되는 방식을 리팩터링합니다. 이제 Payload 인스턴스에는 항상 헤더와 Content-Type이 정의됩니다. 최초 생성 후 Payload의 Content-Disposition 헤더가 재설정되는 문제를 수정합니다. [#3035](https://github.com/aio-libs/aiohttp/issues/3035)
- `GunicornWebWorker`에서 억제된 예외를 로깅합니다. [#3464](https://github.com/aio-libs/aiohttp/issues/3464)
- 와일드카드 임포트를 제거합니다. [#3468](https://github.com/aio-libs/aiohttp/issues/3468)
- gunicorn 워커에서 앱 초기화와 웹 서버 처리에 같은 태스크를 사용합니다. 이로써 Python3.7 컨텍스트 변수를 원활하게 사용할 수 있습니다. [#3471](https://github.com/aio-libs/aiohttp/issues/3471)
- 첫 번째 청크에서 압축 해제된 데이터가 나오지 않을 때 청크 및 gzip 압축된 응답의 처리를 수정합니다 [#3477](https://github.com/aio-libs/aiohttp/issues/3477)
- 사용 중단 경고를 피하기 위해 `collections.MutableMapping`을 `collections.abc.MutableMapping`으로 교체합니다. [#3480](https://github.com/aio-libs/aiohttp/issues/3480)
- `Payload.size` 타입 어노테이션이 `Optional[float]`에서 `Optional[int]`로 변경되었습니다. [#3484](https://github.com/aio-libs/aiohttp/issues/3484)
- `web.run_app` 마무리에서 대기 중인 작업을 취소할 때 완료된 태스크를 무시합니다. [#3497](https://github.com/aio-libs/aiohttp/issues/3497)

### 개선된 문서

- `aiohttp.web.HTTPException`에 대한 문서를 추가합니다. [#3490](https://github.com/aio-libs/aiohttp/issues/3490)

### 기타

- [#3487](https://github.com/aio-libs/aiohttp/issues/3487)

---

## 3.5.1 (2018-12-24)

- 디버그 모드에서 `ClientSession._requote_redirect_url` 수정과 관련된 회귀를 수정합니다.

## 3.5.0 (2018-12-22)

### 새 기능

- 이제 라이브러리 타입 어노테이션을 엄격 모드에서 검사합니다.
- 개별 요청에 쿠키를 설정하는 기능 지원을 추가합니다 ([#2387](https://github.com/aio-libs/aiohttp/pull/2387))
- Application.add_domain 구현 ([#2809](https://github.com/aio-libs/aiohttp/pull/2809))
- `test_utils.make_mocked_request`가 반환하는 요청의 기본 `app`에 이제 `[]` 연산자를 사용하여 객체를 할당하고 가져올 수 있습니다. ([#3174](https://github.com/aio-libs/aiohttp/pull/3174))
- 전송이 닫혔을 때도 `request.url`에 접근할 수 있게 합니다. ([#3177](https://github.com/aio-libs/aiohttp/pull/3177))
- 메인 스레드를 블로킹하여 상태 확인 실패를 일으킬 가능성을 피하도록 압축을 백그라운드 실행기에서 실행할 수 있게 `Response` 생성자에 `zlib_executor_size` 인수를 추가합니다. ([#3205](https://github.com/aio-libs/aiohttp/pull/3205))
- 사용자가 `aiohttp.request`에서 `ClientTimeout`을 설정할 수 있게 합니다 ([#3213](https://github.com/aio-libs/aiohttp/pull/3213))
- `NETRC` 환경 변수가 설정되지 않았고 `~/.netrc` 파일이 존재하지 않으면 경고를 발생시키지 않습니다. ([#3267](https://github.com/aio-libs/aiohttp/pull/3267))
- web.run_app에 기본 로깅 핸들러를 추가합니다. `` Application.debug` `` 플래그가 설정되어 있고 기본 로거 `aiohttp.access`를 사용하면, 연결된 핸들러가 없을 때 이제 액세스 로그가 *stderr* `StreamHandler`로 출력됩니다. 또한 기본 로거에 로그 수준이 설정되어 있지 않으면 로그 수준이 `DEBUG`로 설정됩니다. ([#3324](https://github.com/aio-libs/aiohttp/pull/3324))
- `session.ws_connect()`에 method 인수를 추가합니다. 서버 API가 웹소켓 연결을 맺을 때 다른 HTTP 메서드를 요구하는 경우가 있습니다. 예를 들어 `Docker exec`에는 POST가 필요합니다. ([#3378](https://github.com/aio-libs/aiohttp/pull/3378))
- 요청 처리마다 태스크를 생성합니다. ([#3406](https://github.com/aio-libs/aiohttp/pull/3406))

### 버그 수정

- `handler_args`를 통해 `access_log_class`를 전달할 수 있게 합니다 ([#3158](https://github.com/aio-libs/aiohttp/pull/3158))
- 빈 스트림 리더에서 청크 끝 표시와 함께 빈 바이트를 반환합니다. ([#3186](https://github.com/aio-libs/aiohttp/pull/3186))
- `web.Response` 생성자의 `headers` 인수로 `CIMultiDictProxy` 인스턴스를 허용합니다. ([#3207](https://github.com/aio-libs/aiohttp/pull/3207))
- 파서에서 HTTP 메서드를 대문자로 바꾸지 않습니다 ([#3233](https://github.com/aio-libs/aiohttp/pull/3233))
- 메서드 일치 정규식이 RFC-7230을 준수하게 합니다 ([#3235](https://github.com/aio-libs/aiohttp/pull/3235))
- 하위 애플리케이션에서 시작 시그널을 제대로 처리하기 위해 `app.pre_frozen` 상태를 추가합니다. ([#3237](https://github.com/aio-libs/aiohttp/pull/3237))
- helpers.BasicAuth.decode의 파싱과 유효성 검사를 강화했습니다. ([#3239](https://github.com/aio-libs/aiohttp/pull/3239))
- 3.8에 대비하여 collections 모듈의 임포트를 변경합니다. ([#3258](https://github.com/aio-libs/aiohttp/pull/3258))
- 브라우저를 더 잘 재현하도록 ClientRequest에 Host 헤더가 가장 먼저 추가되게 합니다 ([#3265](https://github.com/aio-libs/aiohttp/pull/3265))
- Python 3.8과의 상위 호환성을 수정합니다. collections 모듈에서 ABC를 직접 임포트하는 것은 더 이상 지원되지 않을 예정입니다. ([#3273](https://github.com/aio-libs/aiohttp/pull/3273))
- `normalize_path_middleware`가 질의 문자열을 유지합니다. ([#3278](https://github.com/aio-libs/aiohttp/pull/3278))
- aiohttp.request()에 누락된 `raise_for_status` 매개변수를 수정합니다 ([#3290](https://github.com/aio-libs/aiohttp/pull/3290))
- HOST 헤더에서 IPv6 주소를 대괄호로 감쌉니다 ([#3304](https://github.com/aio-libs/aiohttp/pull/3304))
- 서버 ping 및 pong 프레임의 기본 메시지를 수정합니다. ([#3308](https://github.com/aio-libs/aiohttp/pull/3308))
- tests/test_connector.py의 오타와 tests/autobahn/server.py의 중복된 loop 정의를 수정합니다. ([#3337](https://github.com/aio-libs/aiohttp/pull/3337))
- StreamReader.readchunk 함수에서 거짓 음성이 나오는 end_of_HTTP_chunk 표시를 수정합니다 ([#3361](https://github.com/aio-libs/aiohttp/pull/3361))
- 상태 예외를 발생시키기 전에 HTTP 응답을 해제합니다 ([#3364](https://github.com/aio-libs/aiohttp/pull/3364))
- 정적 파일 처리에서 `sendfile()` 시스템 호출을 사용할 때의 태스크 취소를 수정합니다. ([#3383](https://github.com/aio-libs/aiohttp/pull/3383))
- `asyncio.TimeoutError`가 핸들러에서 잡혔을 때 로깅되지 않던 스택 트레이스를 수정합니다. ([#3414](https://github.com/aio-libs/aiohttp/pull/3414))

### 개선된 문서

- `Application.make_handler` 매개변수의 문서를 개선합니다. ([#3152](https://github.com/aio-libs/aiohttp/pull/3152))
- BaseRequest.raw_headers 문서를 수정합니다. ([#3215](https://github.com/aio-libs/aiohttp/pull/3215))
- `web.Application._handle`의 TypeError 예외 사유에 있는 오타를 수정합니다 ([#3229](https://github.com/aio-libs/aiohttp/pull/3229))
- 서버 액세스 로그 형식의 자리 표시자 %b 문서가 동작과 독스트링을 반영하게 합니다. ([#3307](https://github.com/aio-libs/aiohttp/pull/3307))

### 사용 중단 및 제거

- `session.requote_redirect_url`의 수정을 사용 중단합니다 ([#2278](https://github.com/aio-libs/aiohttp/pull/2278))
- `stream.unread_data()`를 사용 중단합니다 ([#3260](https://github.com/aio-libs/aiohttp/pull/3260))
- `resp.enable_compression()`에서 불리언 사용을 사용 중단했습니다 ([#3318](https://github.com/aio-libs/aiohttp/pull/3318))
- 코루틴 안에서 aiohttp 공개 객체를 생성하도록 권장합니다 ([#3331](https://github.com/aio-libs/aiohttp/pull/3331))
- 쓰이지 않는 `Connection.detach()`와 `Connection.writer`를 제거합니다. 두 메서드 모두 2년 넘게 동작하지 않는 상태였습니다. ([#3358](https://github.com/aio-libs/aiohttp/pull/3358))
- `app.loop`, `request.loop`, `client.loop`, `connector.loop` 프로퍼티를 사용 중단합니다. ([#3374](https://github.com/aio-libs/aiohttp/pull/3374))
- 명시적인 debug 인수를 사용 중단합니다. 대신 asyncio 디버그 모드를 사용하세요. ([#3381](https://github.com/aio-libs/aiohttp/pull/3381))
- HTTPException(및 파생 클래스) 생성자의 body 매개변수를 사용 중단합니다. ([#3385](https://github.com/aio-libs/aiohttp/pull/3385))
- 단순한 커넥터 close를 사용 중단합니다. 대신 `async with connector:`와 `await connector.close()`를 사용하세요. ([#3417](https://github.com/aio-libs/aiohttp/pull/3417))
- `ClientSession` 생성자에서 더 이상 쓰이지 않는 `read_timeout`과 `conn_timeout`을 사용 중단합니다. ([#3438](https://github.com/aio-libs/aiohttp/pull/3438))

### 기타

- #3341, #3351

---

## 3.4.4 (2018-09-05)

- 컴파일 도구 모음을 사용할 수 없을 때 소스에서 설치하는 동작을 수정합니다 ([#3241](https://github.com/aio-libs/aiohttp/pull/3241))

---

## 3.4.3 (2018-09-04)

- 하위 애플리케이션에서 시작 시그널을 제대로 처리하기 위해 `app.pre_frozen` 상태를 추가합니다. ([#3237](https://github.com/aio-libs/aiohttp/pull/3237))

---

## 3.4.2 (2018-09-01)

- `iter_chunks` 타입 어노테이션을 수정합니다 ([#3230](https://github.com/aio-libs/aiohttp/pull/3230))

---

## 3.4.1 (2018-08-28)

- 빈 헤더 파싱의 회귀를 수정합니다. ([#3218](https://github.com/aio-libs/aiohttp/pull/3218))
- BaseRequest.raw_headers 문서를 수정합니다. ([#3215](https://github.com/aio-libs/aiohttp/pull/3215))
- ReadTheDocs에서의 문서 빌드를 수정합니다 ([#3221](https://github.com/aio-libs/aiohttp/pull/3221))

---

## 3.4.0 (2018-08-25)

### 새 기능

- 타입 힌트를 추가합니다 ([#3049](https://github.com/aio-libs/aiohttp/pull/3049))
- 요청 매개변수 `raise_for_status`를 추가합니다 ([#3073](https://github.com/aio-libs/aiohttp/pull/3073))
- HTTP 클라이언트에 타입 힌트를 추가합니다 ([#3092](https://github.com/aio-libs/aiohttp/pull/3092))
- 서버를 조금 최적화합니다 ([#3095](https://github.com/aio-libs/aiohttp/pull/3095))
- 다른 예외로부터 HTTPException이 발생할 때 원인을 보존합니다. ([#3096](https://github.com/aio-libs/aiohttp/pull/3096))
- MultipartWriter.write 메서드에 close_boundary 옵션을 추가합니다. 스트리밍을 지원합니다 ([#3104](https://github.com/aio-libs/aiohttp/pull/3104))
- `normalize_path_middleware` 팩토리에 `remove_slash` 옵션을 추가했습니다. ([#3173](https://github.com/aio-libs/aiohttp/pull/3173))
- AbstractRouteDef 클래스를 aiohttp.web에서 임포트할 수 있습니다. ([#3183](https://github.com/aio-libs/aiohttp/pull/3183))

### 버그 수정

- 마지막 `data_received()` 콜백 전에 클라이언트 연결이 해제될 때 이중으로 닫히는 것을 막습니다. ([#3031](https://github.com/aio-libs/aiohttp/pull/3031))
- url 인코딩된 경로를 사용할 때 normalize_path_middleware의 리디렉션이 동작하게 합니다. ([#3051](https://github.com/aio-libs/aiohttp/pull/3051))
- 웹 태스크 생성을 연결이 수립될 때까지 미룹니다. ([#3052](https://github.com/aio-libs/aiohttp/pull/3052))
- `sock_read` 타임아웃을 수정합니다. ([#3053](https://github.com/aio-libs/aiohttp/pull/3053))
- 서버 요청 본문을 클라이언트 요청의 data= 인수로 사용할 때, Line too long 오류를 피하기 위해 readline 대신 readany로 콘텐츠를 순회합니다. ([#3054](https://github.com/aio-libs/aiohttp/pull/3054))
- UrlDispatcher에 add_options 어트리뷰트가 없던 문제를 수정하고 web.options를 추가합니다 ([#3062](https://github.com/aio-libs/aiohttp/pull/3062))
- 멀티파트 본문이 있는 content-disposition의 파일 이름을 바로잡습니다 ([#3064](https://github.com/aio-libs/aiohttp/pull/3064))
- 많은 HTTP 프록시의 keepalive 지원에 버그가 있습니다. 연결을 재사용하지 않고 모든 응답을 처리한 뒤 닫습니다. ([#3070](https://github.com/aio-libs/aiohttp/pull/3070))
- request.post()에서 ValueError를 발생시키는 대신 413 “Payload Too Large”를 발생시킵니다. 413 응답에 도움이 되는 디버그 메시지를 추가합니다 ([#3087](https://github.com/aio-libs/aiohttp/pull/3087))
- 이제 MutableMapping 객체가 된 StreamResponse의 동등성을 수정합니다. ([#3100](https://github.com/aio-libs/aiohttp/pull/3100))
- 서버 요청 객체의 비교를 수정합니다 ([#3116](https://github.com/aio-libs/aiohttp/pull/3116))
- Content-Encoding: gzip이 있는 206 Partial Content 응답에서 멈추지 않습니다 ([#3123](https://github.com/aio-libs/aiohttp/pull/3123))
- 타임아웃 사전 조건 검사기를 수정합니다 ([#3145](https://github.com/aio-libs/aiohttp/pull/3145))

### 개선된 문서

- 미들웨어 함수에서 응답 객체를 재사용하면 안 된다는 점을 명확히 하는 새 FAQ 항목을 추가합니다. ([#3020](https://github.com/aio-libs/aiohttp/pull/3020))
- “이벤트 루프 밖에서 ClientSession을 생성하는 것이 왜 위험한가요?” FAQ 섹션을 추가합니다 ([#3072](https://github.com/aio-libs/aiohttp/pull/3072))
- Rambler 링크를 수정합니다 ([#3115](https://github.com/aio-libs/aiohttp/pull/3115))
- 서버 레퍼런스 페이지의 TCPSite 문서를 수정합니다. ([#3146](https://github.com/aio-libs/aiohttp/pull/3146))
- Windows용 문서 빌드 설정 파일을 수정합니다. ([#3147](https://github.com/aio-libs/aiohttp/pull/3147))
- 문서에서 더 이상 존재하지 않는 Application.make_handler의 lingering_timeout 매개변수를 제거합니다. ([#3151](https://github.com/aio-libs/aiohttp/pull/3151))
- `app.make_handler`가 사용 중단되었음을 언급하고 대신 러너 API를 사용하도록 권장합니다. ([#3157](https://github.com/aio-libs/aiohttp/pull/3157))

### 사용 중단 및 제거

- `helpers.current_task()`에서 `loop.current_task()`를 제거합니다 ([#2826](https://github.com/aio-libs/aiohttp/pull/2826))
- `request.multipart()`에서 `reader` 매개변수를 제거합니다. ([#3090](https://github.com/aio-libs/aiohttp/pull/3090))

---

## 3.3.2 (2018-06-12)

- 많은 HTTP 프록시의 keepalive 지원에 버그가 있습니다. 연결을 재사용하지 않고 모든 응답을 처리한 뒤 닫습니다. ([#3070](https://github.com/aio-libs/aiohttp/pull/3070))
- tarball에 vendor 소스 파일을 제공합니다 ([#3076](https://github.com/aio-libs/aiohttp/pull/3076))

---

## 3.3.1 (2018-06-05)

- `sock_read` 타임아웃을 수정합니다. ([#3053](https://github.com/aio-libs/aiohttp/pull/3053))
- 서버 요청 본문을 클라이언트 요청의 `data=` 인수로 사용할 때, `Line too long` 오류를 피하기 위해 `readline` 대신 `readany`로 콘텐츠를 순회합니다. ([#3054](https://github.com/aio-libs/aiohttp/pull/3054))

---

## 3.3.0 (2018-06-01)

### 새 기능

- 닫힌 스트림에 쓰려고 하면 `CancelledError` 대신 `ConnectionResetError`를 발생시킵니다. ([#2499](https://github.com/aio-libs/aiohttp/pull/2499))
- `ClientTimeout` 클래스를 구현하고 소켓 읽기 타임아웃을 지원합니다. ([#2768](https://github.com/aio-libs/aiohttp/pull/2768))
- `aiohttp.web`을 프로그램으로 사용할 때 로깅을 활성화합니다 ([#2956](https://github.com/aio-libs/aiohttp/pull/2956))
- 리소스에 canonical 프로퍼티를 추가합니다 ([#2968](https://github.com/aio-libs/aiohttp/pull/2968))
- 해제 후 응답 BODY를 읽는 것을 금지합니다 ([#2983](https://github.com/aio-libs/aiohttp/pull/2983))
- 내부 `asyncio.streams.FlowControlMixin`에 대한 의존성을 피하기 위해 기본 프로토콜 클래스를 구현합니다 ([#2986](https://github.com/aio-libs/aiohttp/pull/2986))
- `@helpers.reify`를 Cython화하여 매크로 벤치마크에서 5% 향상되었습니다 ([#2995](https://github.com/aio-libs/aiohttp/pull/2995))
- HTTP 파서를 최적화합니다 ([#3015](https://github.com/aio-libs/aiohttp/pull/3015))
- `runner.addresses` 프로퍼티를 구현합니다. ([#3036](https://github.com/aio-libs/aiohttp/pull/3036))
- 웹소켓 리더에서 `bytes` 리스트 대신 `bytearray`를 사용합니다. 이로써 웹소켓 메시지 읽기가 조금 개선됩니다. ([#3039](https://github.com/aio-libs/aiohttp/pull/3039))
- keepalive 타임아웃으로 연결을 닫을 때의 하트비트를 제거합니다. 사용하던 편법이 HTTP 프로토콜을 위반합니다. ([#3041](https://github.com/aio-libs/aiohttp/pull/3041))
- 읽을 때 웹소켓 메시지 크기를 기본 4 MB로 제한합니다. ([#3045](https://github.com/aio-libs/aiohttp/pull/3045))

### 버그 수정

- URL은 같지만 프록시/TLS 설정이 다른 연결을 재사용하지 않습니다 ([#2981](https://github.com/aio-libs/aiohttp/pull/2981))
- 이제 Forwarded 헤더를 파싱할 때 선택적 포트 번호가 보존됩니다. ([#3009](https://github.com/aio-libs/aiohttp/pull/3009))

### 개선된 문서

- 문서에서 변경 이력이 더 잘 보이게 합니다 ([#3029](https://github.com/aio-libs/aiohttp/pull/3029))
- FAQ 페이지의 문체와 문법을 개선합니다. ([#3030](https://github.com/aio-libs/aiohttp/pull/3030))
- aiohttp 3.0부터 시그널 핸들러는 async 함수여야 한다는 점을 문서화합니다 ([#3032](https://github.com/aio-libs/aiohttp/pull/3032))

### 사용 중단 및 제거

- 사용자 지정 애플리케이션 라우터를 사용 중단합니다. ([#3021](https://github.com/aio-libs/aiohttp/pull/3021))

### 기타

- #3008, #3011

---

## 3.2.1 (2018-05-10)

- URL은 같지만 프록시/TLS 설정이 다른 연결을 재사용하지 않습니다 ([#2981](https://github.com/aio-libs/aiohttp/pull/2981))

---

## 3.2.0 (2018-05-06)

### 새 기능

- 클라이언트가 너무 여러 번 리디렉션되면 마지막 응답을 반환하는 대신 `TooManyRedirects` 예외를 발생시킵니다. ([#2631](https://github.com/aio-libs/aiohttp/pull/2631))
- 라우트 정의를 별도의 `web_routedef.py` 파일로 분리합니다 ([#2876](https://github.com/aio-libs/aiohttp/pull/2876))
- 응답을 보낸 뒤 요청 본문을 읽으면 예외를 발생시킵니다. ([#2895](https://github.com/aio-libs/aiohttp/pull/2895))
- 이제 ClientResponse와 RequestInfo에 프래그먼트 부분이 제거되지 않은 요청 url인 real_url 프로퍼티가 있습니다 ([#2925](https://github.com/aio-libs/aiohttp/pull/2925))
- 커넥터 제한 처리의 속도를 높입니다 ([#2937](https://github.com/aio-libs/aiohttp/pull/2937))
- ClientResponse 객체에 links 프로퍼티를 추가했습니다 ([#2948](https://github.com/aio-libs/aiohttp/pull/2948))
- 중첩된 애플리케이션 데이터를 노출하기 위해 `request.config_dict`를 추가합니다. ([#2949](https://github.com/aio-libs/aiohttp/pull/2949))
- HTTP 헤더 직렬화 속도를 높여, 이제 서버 마이크로 벤치마크가 5% 더 빠르게 실행됩니다. ([#2957](https://github.com/aio-libs/aiohttp/pull/2957))
- 디버그 모드에서만 단언문을 적용합니다 ([#2966](https://github.com/aio-libs/aiohttp/pull/2966))

### 버그 수정

- TestClient의 app 프로퍼티를 노출합니다 ([#2891](https://github.com/aio-libs/aiohttp/pull/2891))
- write_eof가 마지막 청크를 매개변수로 받을 때 on_chunk_sent를 호출합니다 ([#2909](https://github.com/aio-libs/aiohttp/pull/2909))
- 리소스의 __repr__에 닫는 대괄호를 추가했습니다 ([#2935](https://github.com/aio-libs/aiohttp/pull/2935))
- FileResponse의 압축을 수정합니다 ([#2942](https://github.com/aio-libs/aiohttp/pull/2942))
- 연결 제한 기능의 일부 버그를 수정합니다 ([#2964](https://github.com/aio-libs/aiohttp/pull/2964))

### 개선된 문서

- 클라이언트 API 문서에서 `async_timeout` 사용을 없애고 `timeout` 매개변수를 사용합니다. ([#2865](https://github.com/aio-libs/aiohttp/pull/2865))
- Gunicorn 로깅 문서를 개선합니다 ([#2921](https://github.com/aio-libs/aiohttp/pull/2921))
- 문서에서 멀티파트 라이터의 .serialize() 메서드를 .write()로 교체합니다. ([#2965](https://github.com/aio-libs/aiohttp/pull/2965))

### 사용 중단 및 제거

- Application.make_handler()를 사용 중단합니다 ([#2938](https://github.com/aio-libs/aiohttp/pull/2938))

### 기타

- #2958

---

## 3.1.3 (2018-04-12)

- DNS 해석 중 취소의 브로드캐스트를 수정합니다 ([#2910](https://github.com/aio-libs/aiohttp/pull/2910))

---

## 3.1.2 (2018-04-05)

- `LineTooLong` 예외가 실제 데이터 크기를 더 자세히 알려 주게 합니다 ([#2863](https://github.com/aio-libs/aiohttp/pull/2863))
- write_eof가 마지막 청크를 매개변수로 받을 때 `on_chunk_sent`를 호출합니다 ([#2909](https://github.com/aio-libs/aiohttp/pull/2909))

---

## 3.1.1 (2018-03-27)

- 클라이언트와 서버 API 모두에서 *비동기 이터레이터*(및 *비동기 제너레이터*)를 요청/응답 BODY 페이로드로 지원합니다. ([#2802](https://github.com/aio-libs/aiohttp/pull/2802))

---

## 3.1.0 (2018-03-21)

aiohttp 3.1 릴리스에 오신 것을 환영합니다.

이 릴리스는 *점진적* 릴리스이며 *aiohttp 3.0*과 완전히 하위 호환됩니다.

하지만 몇 가지 새 기능을 추가했습니다.

가장 눈에 띄는 것은 `app.add_routes()`(기존 `app.router.add_routes()`의 별칭)입니다. 이제 모든 *aiohttp* 문서의 코드 조각에서 `app.add_routes()` 호출을 사용하므로 이 추가는 매우 중요합니다. 기존 코드는 모두 여전히 아무 경고 없이 라우트/리소스를 등록하지만, 선호되는 방식이 무엇인지는 이해하셨을 것입니다. 장황한 `app.router.add_get()`이 `app.add_routes()`로 대체됩니다.

라이브러리는 데코레이터와:

```python
routes = web.RouteTableDef()

@routes.get('/')
async def hello(request):
    return web.Response(text="Hello, world")

app.add_routes(routes)
```

리스트로 된 라우트 테이블 중 어느 쪽도 우선하지 않습니다:

```python
async def hello(request):
    return web.Response(text="Hello, world")

app.add_routes([web.get('/', hello)])
```

두 방식은 동등하며, 사용자는 자신의 코드 취향에 따라 결정할 수 있습니다.

또한 여러 소소한 기능, 버그 수정, 문서 갱신이 있습니다. 아래를 참고하세요.

### 새 기능

- 엄격한 “application/json” 대신 “application/xxx+json”을 허용하도록 `ClientResponse.json()`의 JSON 콘텐츠 타입 검사를 완화합니다. ([#2206](https://github.com/aio-libs/aiohttp/pull/2206))
- C HTTP 파서를 버전 2.8로 올립니다 ([#2730](https://github.com/aio-libs/aiohttp/pull/2730))
- `web.run_app`과 gunicorn 워커에서 애플리케이션 팩토리로 코루틴을 허용합니다. ([#2739](https://github.com/aio-libs/aiohttp/pull/2739))
- 애플리케이션 정리 컨텍스트(`app.cleanup_ctx` 프로퍼티)를 구현합니다. ([#2747](https://github.com/aio-libs/aiohttp/pull/2747))
- `writer.write_headers`를 코루틴으로 만듭니다. ([#2762](https://github.com/aio-libs/aiohttp/pull/2762))
- 요청/응답 본문을 가져오는 추적 시그널을 추가합니다. ([#2767](https://github.com/aio-libs/aiohttp/pull/2767))
- 응답 클래스와의 유사성을 유지하기 위해 ClientResponseError.code를 사용 중단하고 .status를 사용합니다. ([#2781](https://github.com/aio-libs/aiohttp/pull/2781))
- `app.add_routes()` 메서드를 구현합니다. ([#2787](https://github.com/aio-libs/aiohttp/pull/2787))
- `web.static()`과 `RouteTableDef.static()` API를 구현합니다. ([#2795](https://github.com/aio-libs/aiohttp/pull/2795))
- `asyncio.set_event_loop()`로 테스트 이벤트 루프를 기본값으로 설치합니다. 이 변경은 aiohttp 테스트 유틸리티에 영향을 주지만 99.99%의 사용 사례에서는 하위 호환성이 깨지지 않습니다. ([#2804](https://github.com/aio-libs/aiohttp/pull/2804))
- `ClientResponse` 생성자를 리팩터링합니다. 논리적으로 필요한 생성자 인수를 필수로 만들고 `_post_init()` 메서드를 제거합니다. ([#2820](https://github.com/aio-libs/aiohttp/pull/2820))
- 서버 문서 전체에서 `app.add_routes()`를 사용합니다 ([#2830](https://github.com/aio-libs/aiohttp/pull/2830))
- 웹소켓을 리팩터링하여 모든 웹소켓 라이터 메서드를 코루틴으로 변환했습니다. ([#2836](https://github.com/aio-libs/aiohttp/pull/2836))
- `Range` 요청에 `Content-Range` 헤더를 제공합니다 ([#2844](https://github.com/aio-libs/aiohttp/pull/2844))

### 버그 수정

- 웹소켓 클라이언트가 EofStream을 반환하는 문제를 수정합니다. ([#2784](https://github.com/aio-libs/aiohttp/pull/2784))
- 웹소켓 데모를 수정합니다. ([#2789](https://github.com/aio-libs/aiohttp/pull/2789))
- `BaseRequest.http_range` 프로퍼티는 이제 범위의 끝부분을 요청할 때 python과 같은 슬라이스를 반환합니다. 이제 이는 `range.stop`이 아닌 `range.start`의 음수 값으로 표시됩니다 ([#2805](https://github.com/aio-libs/aiohttp/pull/2805))
- 요청을 보내는 동안 예기치 않은 예외가 발생하면 연결을 닫습니다 ([#2827](https://github.com/aio-libs/aiohttp/pull/2827))
- DNS 추적 이벤트 발생을 수정합니다. ([#2841](https://github.com/aio-libs/aiohttp/pull/2841))

### 개선된 문서

- cchardet가 Python이 알지 못하는 인코딩을 감지했을 때의 동작을 문서화합니다. ([#2732](https://github.com/aio-libs/aiohttp/pull/2732))
- 요청 추적의 수명 주기에 관한 다이어그램을 추가합니다. ([#2748](https://github.com/aio-libs/aiohttp/pull/2748))
- 클라이언트 쪽에서 `StreamReader`를 데이터로 전달하는, 이미 제거된 기능을 삭제합니다. ([#2793](https://github.com/aio-libs/aiohttp/pull/2793))

---

## 3.0.9 (2018-03-14)

- 요청을 보내는 동안 예기치 않은 예외가 발생하면 연결을 닫습니다 ([#2827](https://github.com/aio-libs/aiohttp/pull/2827))

---

## 3.0.8 (2018-03-12)

- Python 3.7에서 `asyncio.current_task()`를 사용합니다 ([#2825](https://github.com/aio-libs/aiohttp/pull/2825))

---

## 3.0.7 (2018-03-08)

- 클라이언트의 SSL 프록시 지원을 수정합니다. ([#2810](https://github.com/aio-libs/aiohttp/pull/2810))
- `setup.py`에서 python 버전에 대한 명령형 검사를 복원합니다. 이 검사는 환경 마커와 병행하여 동작합니다. 그 결과 매우 오래된 `setuptools` 버전이 설치된 구식 시스템에서도 지원되지 않는 Python 버전에 대한 오류가 발생합니다. ([#2813](https://github.com/aio-libs/aiohttp/pull/2813))

---

## 3.0.6 (2018-03-05)

- `web_runner.TCPSite.__slots__`에 `_reuse_address`와 `_reuse_port`를 추가합니다. ([#2792](https://github.com/aio-libs/aiohttp/pull/2792))

---

## 3.0.5 (2018-02-27)

- 웹 서버에서 `RequestHandler.data_received` 호출이 두 번 연속될 때 이를 처리하면서 발생하는 `InvalidStateError`를 수정합니다. ([#2773](https://github.com/aio-libs/aiohttp/pull/2773))

---

## 3.0.4 (2018-02-26)

- 서버의 HTTP 요청 처리에서 발생하는 `IndexError`를 수정합니다. ([#2752](https://github.com/aio-libs/aiohttp/pull/2752))
- MultipartWriter.append*가 더 이상 파트/페이로드를 반환하지 않는 문제를 수정합니다. ([#2759](https://github.com/aio-libs/aiohttp/pull/2759))

---

## 3.0.3 (2018-02-25)

- `attrs` 의존성을 실제로 지원되는 최소 버전인 17.0.3으로 완화합니다. 이 변경으로 현재 존재하는 테스트 도구와의 버전 충돌을 피할 수 있습니다.

---

## 3.0.2 (2018-02-23)

### 보안 수정

- 정적 파일에서 Windows 절대 URL을 막습니다. `/static/D:\path`와 `/static/\\hostname\drive\path` 같은 경로는 금지됩니다.

---

## 3.0.1

- 배포 문제를 수정하기 위한 기술적 릴리스입니다.

---

## 3.0.0 (2018-02-12)

### 새 기능

- 요청 본문이 클 때 PayloadWriter.write 메서드의 속도를 높입니다. ([#2126](https://github.com/aio-libs/aiohttp/pull/2126))
- 이제 StreamResponse와 Response는 MutableMapping입니다. ([#2246](https://github.com/aio-libs/aiohttp/pull/2246))
- ClientSession이 HTTP 요청 실행을 추적하기 위한 시그널 집합을 게시합니다. ([#2313](https://github.com/aio-libs/aiohttp/pull/2313))
- ClientResponse에서 Content-Disposition에 빠르게 접근할 수 있습니다 ([#2455](https://github.com/aio-libs/aiohttp/pull/2455))
- 클래스 기반 View에서 Flask 스타일 데코레이터 지원을 추가했습니다. ([#2472](https://github.com/aio-libs/aiohttp/pull/2472))
- 시그널 핸들러(등록된 콜백)는 코루틴이어야 합니다. ([#2480](https://github.com/aio-libs/aiohttp/pull/2480))
- `async with test_client.ws_connect(...)`를 지원합니다 ([#2525](https://github.com/aio-libs/aiohttp/pull/2525))
- web.run_app 구현의 기반 API로 *site*와 *application runner*를 도입합니다. ([#2530](https://github.com/aio-libs/aiohttp/pull/2530))
- 필요할 때만 멀티파트 경계를 따옴표로 감싸고 입력을 정제합니다 ([#2544](https://github.com/aio-libs/aiohttp/pull/2544))
- 콘텐츠 인코딩을 감지하는 동안 유효하지 않은 문자 집합을 처리하도록 하여 aiohttp.ClientResponse.get_encoding 메서드를 공개합니다. ([#2549](https://github.com/aio-libs/aiohttp/pull/2549))
- ClientWebSocketResponse와 WebSocketResponse에 메시지별로 설정할 수 있는 선택적 압축을 추가합니다. ([#2551](https://github.com/aio-libs/aiohttp/pull/2551))
- 일시 중지 상태와 재개 상태 사이를 너무 자주 오가는 것을 막기 위해 StreamReader에 히스테리시스를 추가합니다. ([#2555](https://github.com/aio-libs/aiohttp/pull/2555))
- trust_env를 통해 .netrc를 지원합니다 ([#2581](https://github.com/aio-libs/aiohttp/pull/2581))
- 마지막으로 추가된 리소스와 이름 및 경로가 같은 라우트를 추가할 때 새 리소스를 생성하지 않습니다 ([#2586](https://github.com/aio-libs/aiohttp/pull/2586))
- 이제 MultipartWriter.boundary는 str입니다. ([#2589](https://github.com/aio-libs/aiohttp/pull/2589))
- TestServer(및 관련 pytest 픽스처)에서 사용자 지정 포트를 사용할 수 있게 합니다 ([#2613](https://github.com/aio-libs/aiohttp/pull/2613))
- web.run_app 함수에 access_log_class 매개변수를 추가합니다 ([#2615](https://github.com/aio-libs/aiohttp/pull/2615))
- 클라이언트 API에 `ssl` 매개변수를 추가합니다 ([#2626](https://github.com/aio-libs/aiohttp/pull/2626))
- #2577에서 도입된 성능 문제를 수정합니다. 사용자가 설치한 미들웨어가 없으면 불필요한 추가 코드가 실행되지 않습니다. ([#2629](https://github.com/aio-libs/aiohttp/pull/2629))
- PayloadWriter의 이름을 StreamWriter로 변경합니다 ([#2654](https://github.com/aio-libs/aiohttp/pull/2654))
- run_app과 TCPSite에 새 옵션 *reuse_port*, *reuse_address*가 추가되었습니다. ([#2679](https://github.com/aio-libs/aiohttp/pull/2679))
- 클라이언트 시그널 매개변수를 전달하는 데 사용자 지정 클래스를 사용합니다 ([#2686](https://github.com/aio-libs/aiohttp/pull/2686))
- 데이터 클래스에 `attrs` 라이브러리를 사용하여 namedtuple을 대체합니다. ([#2690](https://github.com/aio-libs/aiohttp/pull/2690))
- Pytest 픽스처의 이름을 변경하여 `aiohttp_` 접두사를 추가합니다 ([#2578](https://github.com/aio-libs/aiohttp/pull/2578))
- `pytest-aiohttp` 명령줄 매개변수에 `aiohttp-` 접두사를 추가합니다 ([#2578](https://github.com/aio-libs/aiohttp/pull/2578))

### 버그 수정

- 서버가 보낸 HTTP2로의 업그레이드 요청을 올바르게 처리합니다. `aiohttp`는 아직 HTTP2를 지원하지 않으므로 프로토콜은 업그레이드되지 않지만 응답은 올바르게 처리됩니다. ([#2277](https://github.com/aio-libs/aiohttp/pull/2277))
- 프록시 커넥터의 ClientConnectorSSLError와 ClientProxyConnectionError를 수정합니다 ([#2408](https://github.com/aio-libs/aiohttp/pull/2408))
- 커넥터가 OSError를 ClientConnectorError로 변환하는 동작을 수정합니다 ([#2423](https://github.com/aio-libs/aiohttp/pull/2423))
- 여러 dns 호스트에 대한 연결 시도를 수정합니다 ([#2424](https://github.com/aio-libs/aiohttp/pull/2424))
- 닫힌 전송에 쓰는 경우를 asyncio.CancelledError 예외를 발생시키도록 수정합니다 ([#2499](https://github.com/aio-libs/aiohttp/pull/2499))
- ClientSession.__del__에서 닫기를 시도하지 않도록 하여 경고를 수정합니다. ([#2523](https://github.com/aio-libs/aiohttp/pull/2523))
- DNSCache의 주소를 순회할 때의 경쟁 상태를 수정했습니다. ([#2620](https://github.com/aio-libs/aiohttp/pull/2620))
- web.run_app의 access_log_format 인수 기본값을 수정합니다 ([#2649](https://github.com/aio-libs/aiohttp/pull/2649))
- 부모 앱에 추가할 때 하위 애플리케이션을 동결합니다 ([#2656](https://github.com/aio-libs/aiohttp/pull/2656))
- .url_for() 매개변수에 퍼센트 인코딩을 수행합니다 ([#2668](https://github.com/aio-libs/aiohttp/pull/2668))
- 액세스 로그의 extra에서 요청 시작 시간과 여러 요청/응답 헤더를 올바르게 처리합니다 ([#2641](https://github.com/aio-libs/aiohttp/pull/2641))

### 개선된 문서

- literalinclude로 실제 파일에 연결하여 자습서 문서를 개선합니다. ([#2396](https://github.com/aio-libs/aiohttp/pull/2396))
- 문서를 조금 개선합니다: 파일 업로드에 관한 더 나은 예제. ([#2401](https://github.com/aio-libs/aiohttp/pull/2401))
- 클라이언트 레퍼런스에서 from_env의 이름을 trust_env로 변경합니다. ([#2451](https://github.com/aio-libs/aiohttp/pull/2451))
- Proxy Support 섹션의 오기를 수정했습니다. trust_env 매개변수가 aiohttp.ClientSession 생성자가 아니라 session.get(“http://python.org”, trust_env=True) 메서드에 사용되어 있었으며, 다음과 같이 수정했습니다: aiohttp.ClientSession(trust_env=True). ([#2688](https://github.com/aio-libs/aiohttp/pull/2688))
- 테스트 문서의 unittest 예제가 컴파일되지 않는 문제를 수정합니다. ([#2717](https://github.com/aio-libs/aiohttp/pull/2717))

### 사용 중단 및 제거

- HTTP 파이프라이닝 구현을 단순화합니다 ([#2109](https://github.com/aio-libs/aiohttp/pull/2109))
- StreamReaderPayload와 DataQueuePayload를 제거합니다. ([#2257](https://github.com/aio-libs/aiohttp/pull/2257))
- md5와 sha1 지문을 제거합니다 ([#2267](https://github.com/aio-libs/aiohttp/pull/2267))
- WSMessage.tp를 제거합니다 ([#2321](https://github.com/aio-libs/aiohttp/pull/2321))
- Python 3.4와 Python 3.5.0, 3.5.1, 3.5.2 지원을 중단합니다. 지원되는 최소 Python 버전은 3.5.3과 3.6.0입니다. yield from은 사라졌으므로 async/await 구문을 사용하세요. ([#2343](https://github.com/aio-libs/aiohttp/pull/2343))
- aiohttp.Timeout을 제거하고 대신 async_timeout.timeout을 사용합니다. ([#2348](https://github.com/aio-libs/aiohttp/pull/2348))
- TCPConnector에서 resolve 매개변수를 제거합니다. ([#2377](https://github.com/aio-libs/aiohttp/pull/2377))
- HTTPException을 반환하는 것에 DeprecationWarning을 추가합니다 ([#2415](https://github.com/aio-libs/aiohttp/pull/2415))
- send_str(), send_bytes(), send_json(), ping(), pong()은 이제 진정한 async 함수입니다. ([#2475](https://github.com/aio-libs/aiohttp/pull/2475))
- 문서화되지 않은 app.on_pre_signal과 app.on_post_signal을 제거합니다. 시그널 핸들러는 코루틴이어야 하며, 일반 함수 지원은 중단됩니다. ([#2480](https://github.com/aio-libs/aiohttp/pull/2480))
- StreamResponse.drain()은 더 이상 공개 API의 일부가 아니므로 await StreamResponse.write()를 사용하세요. StreamResponse.write는 async 함수로 변환되었습니다. ([#2483](https://github.com/aio-libs/aiohttp/pull/2483))
- RequestHandler에서 사용 중단된 slow_request_timeout 매개변수와 [**kwargs``를 제거합니다. (`#2500](https://github.com/aio-libs/aiohttp/pull/2500))
- 사용 중단된 resource.url()을 제거합니다. ([#2501](https://github.com/aio-libs/aiohttp/pull/2501))
- 액세스 로그 형식에서 %u와 %l 형식 지정자를 제거합니다. ([#2506](https://github.com/aio-libs/aiohttp/pull/2506))
- 사용 중단된 request.GET 프로퍼티를 제거합니다. ([#2547](https://github.com/aio-libs/aiohttp/pull/2547))
- 스트림 클래스를 단순화합니다. ChunksQueue와 FlowControlChunksQueue를 제거하고, FlowControlStreamReader 기능을 StreamReader에 병합하며, FlowControlStreamReader 이름을 제거합니다. ([#2555](https://github.com/aio-libs/aiohttp/pull/2555))
- router.add_get(…, allow_head=True)에서 새 리소스를 생성하지 않습니다 ([#2585](https://github.com/aio-libs/aiohttp/pull/2585))
- PayloadWriter와 Response 클래스에서 TCP 튜닝 옵션에 대한 접근을 제거합니다 ([#2604](https://github.com/aio-libs/aiohttp/pull/2604))
- 클라이언트 API에서 사용 중단된 encoding 매개변수를 제거합니다 ([#2606](https://github.com/aio-libs/aiohttp/pull/2606))
- 클라이언트 API의 `verify_ssl`, `ssl_context`, `fingerprint` 매개변수를 사용 중단합니다 ([#2626](https://github.com/aio-libs/aiohttp/pull/2626))
- 레거시 클래스 StreamWriter를 없앱니다. ([#2651](https://github.com/aio-libs/aiohttp/pull/2651))
- resource.url_for() 매개변수에서 문자열이 아닌 값을 금지합니다. ([#2668](https://github.com/aio-libs/aiohttp/pull/2668))
- `ClientSession`과 `web.Application`의 상속, 그리고 `ClientSession`, `web.Request`, `web.Application`의 사용자 지정 어트리뷰트를 사용 중단합니다 ([#2691](https://github.com/aio-libs/aiohttp/pull/2691))
- async with aiohttp.request(…) as resp:를 위해 resp = await aiohttp.request(…) 구문을 제거합니다. ([#2540](https://github.com/aio-libs/aiohttp/pull/2540))
- ClientSession과 테스트 서버/클라이언트에서 동기 컨텍스트 관리자를 금지합니다. ([#2362](https://github.com/aio-libs/aiohttp/pull/2362))

### 기타

- #2552

---

## 2.3.10 (2018-02-02)

- HTTP GET 직후 바로 웹소켓에 연결할 때 CPU 사용률이 100%가 되는 문제를 수정합니다 ([#1955](https://github.com/aio-libs/aiohttp/pull/1955))
- Python<3.7에서 손상된 ssl.match_hostname()을 패치합니다 ([#2674](https://github.com/aio-libs/aiohttp/pull/2674))

---

## 2.3.9 (2018-01-16)

- 동적 리소스의 경로에서 콜론 처리를 수정합니다 ([#2670](https://github.com/aio-libs/aiohttp/pull/2670))

---

## 2.3.8 (2018-01-15)

- aiohttp에서 내부 함수 yarl.unquote를 사용하지 않습니다. URL 디스패처에서 경로 부분의 따옴표가 잘못 해제되는 문제를 수정합니다 ([#2662](https://github.com/aio-libs/aiohttp/pull/2662))
- yarl==1.0.0과의 호환성을 수정합니다 ([#2662](https://github.com/aio-libs/aiohttp/pull/2662))

---

## 2.3.7 (2017-12-27)

- DNSCache의 주소를 순회할 때의 경쟁 상태를 수정했습니다. ([#2620](https://github.com/aio-libs/aiohttp/pull/2620))
- request.host의 독스트링을 수정합니다 ([#2591](https://github.com/aio-libs/aiohttp/pull/2591))
- request.remote의 독스트링을 수정합니다 ([#2592](https://github.com/aio-libs/aiohttp/pull/2592))

---

## 2.3.6 (2017-12-04)

- (미들웨어뿐 아니라 핸들러에서도) request.app 컨텍스트를 바로잡습니다. ([#2577](https://github.com/aio-libs/aiohttp/pull/2577))

---

## 2.3.5 (2017-11-30)

- pytest 3.3+와의 호환성을 수정합니다 ([#2565](https://github.com/aio-libs/aiohttp/pull/2565))

---

## 2.3.4 (2017-11-29)

- 중첩된 애플리케이션을 (미들웨어와 함께) 사용할 때 request.app이 올바른 애플리케이션 인스턴스를 가리키게 합니다. ([#2550](https://github.com/aio-libs/aiohttp/pull/2550))
- ClientConnectorSSLError의 기반 클래스를 ClientConnectorError에서 ClientSSLError로 변경합니다. ([#2563](https://github.com/aio-libs/aiohttp/pull/2563))
- connector.connect()에서 오류가 발생하면 클라이언트 연결을 여유 풀로 돌려놓습니다. ([#2567](https://github.com/aio-libs/aiohttp/pull/2567))

---

## 2.3.3 (2017-11-17)

- Response의 콘텐츠 타입에 ;가 있어도 더 이상 문자 집합이 들어 있다고 가정하지 않습니다. ([#2197](https://github.com/aio-libs/aiohttp/pull/2197))
- Python 3.7과의 호환성을 유지하기 위해 getattr(asyncio, ‘async’)를 사용합니다. ([#2476](https://github.com/aio-libs/aiohttp/pull/2476))
- uvloop의 set_child_watcher가 발생시키는 NotImplementedError를 무시합니다. ([#2491](https://github.com/aio-libs/aiohttp/pull/2491))
- ClientSession.__del__에서 닫기를 시도하지 않도록 하여 경고를 수정합니다. ([#2523](https://github.com/aio-libs/aiohttp/pull/2523))
- 서드파티 라이브러리 페이지의 오타를 수정하고, 목록에 async-v20을 추가했습니다 ([#2510](https://github.com/aio-libs/aiohttp/pull/2510))

---

## 2.3.2 (2017-11-01)

- 요청 객체를 복제할 때 클라이언트 최대 크기 전달을 수정합니다. ([#2385](https://github.com/aio-libs/aiohttp/pull/2385))
- 프록시 커넥터의 ClientConnectorSSLError와 ClientProxyConnectionError를 수정합니다. ([#2408](https://github.com/aio-libs/aiohttp/pull/2408))
- tarball 배포판에서 생성된 _http_parser 공유 객체를 제거합니다. ([#2414](https://github.com/aio-libs/aiohttp/pull/2414))
- 커넥터가 OSError를 ClientConnectorError로 변환하는 동작을 수정합니다. ([#2423](https://github.com/aio-libs/aiohttp/pull/2423))
- 여러 dns 호스트에 대한 연결 시도를 수정합니다. ([#2424](https://github.com/aio-libs/aiohttp/pull/2424))
- 기존 INET6 소켓을 aiohttp.web.run_app 함수에 전달할 때 AF_INET6 소켓에서 발생하는 ValueError를 수정합니다. ([#2431](https://github.com/aio-libs/aiohttp/pull/2431))
- 이제 _SessionRequestContextManager가 세션을 제대로 닫습니다. ([#2441](https://github.com/aio-libs/aiohttp/pull/2441))
- 클라이언트 레퍼런스에서 from_env의 이름을 trust_env로 변경합니다. ([#2451](https://github.com/aio-libs/aiohttp/pull/2451))

---

## 2.3.1 (2017-10-18)

- 구식 미들웨어에 관한 경고에서 어트리뷰트 조회를 완화합니다 ([#2340](https://github.com/aio-libs/aiohttp/pull/2340))

---

## 2.3.0 (2017-10-18)

### 새 기능

- ClientSession.request에 SSL 관련 매개변수를 추가합니다 ([#1128](https://github.com/aio-libs/aiohttp/pull/1128))
- enable_compression이 HTTP/1.0에서 동작하게 합니다 ([#1828](https://github.com/aio-libs/aiohttp/pull/1828))
- 동기 웹 핸들러 등록을 사용 중단합니다 ([#1993](https://github.com/aio-libs/aiohttp/pull/1993))
- multidict 3.0으로 전환합니다. 이제 모든 HTTP 헤더는 대소문자를 보존하지만 대소문자를 구분하지 않고 비교됩니다. ([#1994](https://github.com/aio-libs/aiohttp/pull/1994))
- normalize_path_middleware를 개선합니다. 질의 문자열이 있는 URL을 처리하는 기능을 추가했습니다. ([#1995](https://github.com/aio-libs/aiohttp/pull/1995))
- CHANGES.txt 빌드에 towncrier를 사용합니다 ([#1997](https://github.com/aio-libs/aiohttp/pull/1997))
- ClientSession에 trust_env=True 매개변수를 구현합니다. ([#1998](https://github.com/aio-libs/aiohttp/pull/1998))
- 프록시 헤더를 사용자 지정하는 변수를 추가했습니다 ([#2001](https://github.com/aio-libs/aiohttp/pull/2001))
- router.add_routes와 라우터 데코레이터를 구현합니다. ([#2004](https://github.com/aio-libs/aiohttp/pull/2004))
- BaseRequest.has_body를 사용 중단하고 BaseRequest.can_read_body를 권장합니다. 요청의 수명 동안 변하지 않는 BaseRequest.body_exists 어트리뷰트를 추가했습니다 ([#2005](https://github.com/aio-libs/aiohttp/pull/2005))
- BaseRequest.loop 어트리뷰트를 제공합니다 ([#2024](https://github.com/aio-libs/aiohttp/pull/2024))
- _CoroGuard를 await할 수 있게 하고 ClientSession.close 경고 메시지를 수정합니다 ([#2026](https://github.com/aio-libs/aiohttp/pull/2026))
- Location 헤더가 없는 리디렉션 응답은 RuntimeError를 발생시키는 대신 반환됩니다 ([#2030](https://github.com/aio-libs/aiohttp/pull/2030))
- AioHTTPTestCase에 get_client, get_server, setUpAsync, tearDownAsync 메서드를 추가했습니다 ([#2032](https://github.com/aio-libs/aiohttp/pull/2032))
- 테스트 루프에 SafeChildWatcher를 자동으로 추가합니다 ([#2058](https://github.com/aio-libs/aiohttp/pull/2058))
- 자동 응답 압축 해제를 비활성화하는 기능을 추가합니다 ([#2110](https://github.com/aio-libs/aiohttp/pull/2110))
- DNS 캐시에서 적중에 실패하고 많은 요청이 동시에 커넥터로 들어올 때 요청이 포화되지 않도록, DNS 요청을 조절하는 기능 지원을 추가합니다. ([#2111](https://github.com/aio-libs/aiohttp/pull/2111))
- 액세스 로그 정보를 얻는 데 메시지/전송 쌍 대신 요청을 사용합니다. HTTP 요청을 시작한 클라이언트의 IP에 접근할 수 있도록 RequestBase.remote 프로퍼티를 추가합니다. ([#2123](https://github.com/aio-libs/aiohttp/pull/2123))
- 콘텐츠 타입이 요구 사항을 충족하지 않으면 json()이 일반적인 ClientResponseError 대신 ContentTypeError 예외를 발생시킵니다. ([#2136](https://github.com/aio-libs/aiohttp/pull/2136))
- 청크 전송 인코딩을 사용할 때 HTTP 클라이언트가 HTTP 청크를 반환할 수 있게 합니다. ([#2150](https://github.com/aio-libs/aiohttp/pull/2150))
- 파일의 해시(버전)가 있는 url을 얻을 수 있도록 StaticResource.url과 StaticResource.url_for 메서드에 append_version 인수를 추가합니다. ([#2157](https://github.com/aio-libs/aiohttp/pull/2157))
- Forwarded 헤더 파싱을 수정합니다. * 따옴표로 감싼 문자열 안에 쉼표와 세미콜론이 허용됩니다. * 빈 forwarded-pair(for=_1;;by=_2처럼)가 허용됩니다. * 비표준 매개변수가 허용됩니다(이것만은 이전 파서에서도 쉽게 할 수 있었습니다). ([#2173](https://github.com/aio-libs/aiohttp/pull/2173))
- 실행하는 데 ssl 모듈을 요구하지 않습니다. aiohttp가 동작하는 데 SSL은 필요하지 않습니다. SSL과 관련된 코드 경로는 SSL을 사용할 때만 실행됩니다. HTTPS 프로토콜이 필요한데 ssl 모듈이 없으면 RuntimeError를 발생시킵니다. ([#2221](https://github.com/aio-libs/aiohttp/pull/2221))
- pytest 플러그인에서 코루틴 픽스처를 허용합니다 ([#2223](https://github.com/aio-libs/aiohttp/pull/2223))
- Python 3.6에서 이벤트 루프를 닫기 전에 shutdown_asyncgens를 호출합니다. ([#2227](https://github.com/aio-libs/aiohttp/pull/2227))
- 수신자가 없을 때 시그널의 속도를 높입니다 ([#2229](https://github.com/aio-libs/aiohttp/pull/2229))
- 유효하지 않은 URL을 가져올 때 ValueError 대신 InvalidURL을 발생시킵니다. ([#2241](https://github.com/aio-libs/aiohttp/pull/2241))
- DummyCookieJar를 cookiejar.py로 옮깁니다 ([#2242](https://github.com/aio-libs/aiohttp/pull/2242))
- run_app: print=None이면 출력을 비활성화하게 합니다 ([#2260](https://github.com/aio-libs/aiohttp/pull/2260))
- brotli 인코딩(범용 무손실 압축 알고리즘)을 지원합니다 ([#2270](https://github.com/aio-libs/aiohttp/pull/2270))
- 웹소켓 메시지별 Deflate에 대한 서버 지원을 추가합니다. 웹소켓 요청 헤더에 deflate 압축 헤더를 추가하는 클라이언트 옵션을 추가합니다. compress=15로 ClientSession.ws_connect()를 호출하면 클라이언트가 deflate 압축 협상을 지원합니다. ([#2273](https://github.com/aio-libs/aiohttp/pull/2273))
- client.ws_connect에서 verify_ssl, fingerprint, ssl_context, proxy_headers를 지원합니다. ([#2292](https://github.com/aio-libs/aiohttp/pull/2292))
- ssl.SSLError로 인해 연결이 실패할 때 사용하는 aiohttp.ClientConnectorSSLError를 추가했습니다 ([#2294](https://github.com/aio-libs/aiohttp/pull/2294))
- aiohttp.web.Application.make_handler가 access_log_class를 지원합니다 ([#2315](https://github.com/aio-libs/aiohttp/pull/2315))
- 기본적으로 HTTP 파서 확장을 엄격하지 않은 모드로 빌드합니다. ([#2332](https://github.com/aio-libs/aiohttp/pull/2332))

### 버그 수정

- 다른 도메인으로 리디렉션할 때 인증 정보를 지웁니다 ([#1699](https://github.com/aio-libs/aiohttp/pull/1699))
- 테스트 중 시작 훅에서 app.loop가 누락되는 문제를 수정합니다 ([#2060](https://github.com/aio-libs/aiohttp/pull/2060))
- ClientSession을 비동기 컨텍스트 관리자로 사용할 때 세션이 동기적으로 닫히는 문제를 수정합니다. ([#2063](https://github.com/aio-libs/aiohttp/pull/2063))
- 일부 예외적인 경우 CookieJar가 쿠키를 잘못 만료시키는 문제를 수정합니다. ([#2084](https://github.com/aio-libs/aiohttp/pull/2084))
- 테스트 중 IPv4를 강제로 사용합니다. 이로써 Docker 컨테이너에서 테스트가 실행됩니다 ([#2104](https://github.com/aio-libs/aiohttp/pull/2104))
- await되지 않은 코루틴에 관한 경고가 이제 사용자의 코드를 올바르게 가리킵니다. ([#2106](https://github.com/aio-libs/aiohttp/pull/2106))
- StreamReader.iter_chunks() 제너레이터가 IndexError를 발생시키는 문제를 수정합니다. ([#2112](https://github.com/aio-libs/aiohttp/pull/2112))
- 클라이언트 클래스에서 HTTP 308 영구 리디렉션을 지원합니다. ([#2114](https://github.com/aio-libs/aiohttp/pull/2114))
- 304에서 FileResponse가 빈 청크 본문을 보내는 문제를 수정합니다. ([#2143](https://github.com/aio-libs/aiohttp/pull/2143))
- 기본적으로 GET/HEAD/TRACE/OPTIONS 요청에 Content-Length: 0을 추가하지 않습니다. ([#2167](https://github.com/aio-libs/aiohttp/pull/2167))
- RFC 7239에 따라 Forwarded 헤더 파싱을 수정합니다. ([#2170](https://github.com/aio-libs/aiohttp/pull/2170))
- 원격 주소/스킴/호스트를 안전하게 판별합니다 #2171 ([#2171](https://github.com/aio-libs/aiohttp/pull/2171))
- 이름이 여러 줄로 나뉜 경우의 헤더 이름 파싱을 수정합니다 ([#2183](https://github.com/aio-libs/aiohttp/pull/2183))
- 연결 중에 세션이 닫히는 경우를 처리합니다, KeyError: <aiohttp.connector._TransportPlaceholder> ([#2193](https://github.com/aio-libs/aiohttp/pull/2193))
- name이 문자열이 아닐 때 helpers.guess_filename에서 TypeError가 처리되지 않는 문제를 수정합니다 ([#2201](https://github.com/aio-libs/aiohttp/pull/2201))
- 해석된 도메인이 A 또는 CNAME 레코드가 없는 다른 도메인의 별칭이면 비동기 DNS 조회에서 OSError를 발생시킵니다. ([#2231](https://github.com/aio-libs/aiohttp/pull/2231))
- StreamReader의 잘못된 경고를 수정합니다. ([#2251](https://github.com/aio-libs/aiohttp/pull/2251))
- 웹 요청의 상태를 제대로 복제합니다 ([#2284](https://github.com/aio-libs/aiohttp/pull/2284))
- 상태 줄이 서로 다른 TCP 패킷으로 나뉜 경우의 C HTTP 파서를 수정합니다. ([#2311](https://github.com/aio-libs/aiohttp/pull/2311))
- web.FileResponse가 사용자가 제공한 Content-Type을 재정의하는 문제를 수정합니다 ([#2317](https://github.com/aio-libs/aiohttp/pull/2317))

### 개선된 문서

- Content-Type HTTP 헤더가 문자 집합을 제공하지 않았을 때 await resp.text()의 성능이 저하될 수 있다는 참고 사항을 추가합니다. 이를 해결하려면 인코딩을 명시적으로 전달하세요. ([#1811](https://github.com/aio-libs/aiohttp/pull/1811))
- 문서 페이지에서 disqus 위젯을 제거합니다. ([#2018](https://github.com/aio-libs/aiohttp/pull/2018))
- 클라이언트 사용법 문서에 정상 종료 섹션을 추가합니다. ([#2039](https://github.com/aio-libs/aiohttp/pull/2039))
- connector_owner 매개변수를 문서화합니다. ([#2072](https://github.com/aio-libs/aiohttp/pull/2072))
- web.Application 문서를 갱신합니다 ([#2081](https://github.com/aio-libs/aiohttp/pull/2081))
- 액세스 로그 비활성화에 관한 오류를 수정합니다. ([#2085](https://github.com/aio-libs/aiohttp/pull/2085))
- aiopg 연결 엔진을 생성하고 해제하는 방식으로 on_startup과 on_shutdown 시그널의 사용 예제를 추가합니다. ([#2131](https://github.com/aio-libs/aiohttp/pull/2131))
- yarl.URL의 encoded=True를 문서화합니다. 이는 모든 yarl 변환을 비활성화합니다. ([#2198](https://github.com/aio-libs/aiohttp/pull/2198))
- 앱의 모든 미들웨어 팩토리가 요청마다 실행된다는 점을 문서화합니다. ([#2225](https://github.com/aio-libs/aiohttp/pull/2225))
- aiohttp 1.1부터 기본 리졸버가 스레드 기반 리졸버라는 사실을 반영합니다 ([#2228](https://github.com/aio-libs/aiohttp/pull/2228))

### 사용 중단 및 제거

- 사용 중단된 Server.finish_connections를 제거합니다 ([#2006](https://github.com/aio-libs/aiohttp/pull/2006))
- 로깅에서 %O 형식을 제거하고 대신 %b를 사용합니다. 로깅에서 %e 형식을 제거하며, 환경 변수는 더 이상 지원되지 않습니다. ([#2123](https://github.com/aio-libs/aiohttp/pull/2123))
- 사용 중단된 secure_proxy_ssl_header 지원을 제거합니다 ([#2171](https://github.com/aio-libs/aiohttp/pull/2171))
- 단순한 캐싱을 사용하고 TimeService를 제거했습니다. TimeService에는 초당 약 0.5초를 잃는 버그도 있었습니다. ([#2176](https://github.com/aio-libs/aiohttp/pull/2176))
- 정적 파일 API에서 사용되지 않는 response_factory를 제거합니다 ([#2290](https://github.com/aio-libs/aiohttp/pull/2290))

### 기타

- #2013, #2014, #2048, #2094, #2149, #2187, #2214, #2225, #2243, #2248

---

## 2.2.5 (2017-08-03)

- loop.run_until_complete(client.close())에서 사용 중단 경고를 발생시키지 않습니다 ([#2065](https://github.com/aio-libs/aiohttp/pull/2065))

---

## 2.2.4 (2017-08-02)

- ClientSession을 비동기 컨텍스트 관리자로 사용할 때 세션이 동기적으로 닫히는 문제를 수정합니다. ([#2063](https://github.com/aio-libs/aiohttp/pull/2063))

---

## 2.2.3 (2017-07-04)

- python 3.4용 _CoroGuard를 수정합니다

---

## 2.2.2 (2017-07-03)

- yield from session.close()와 함께 await session.close()를 허용합니다

---

## 2.2.1 (2017-07-02)

- yarl 요구 사항을 0.11+로 완화합니다
- #2026을 백포트합니다: session.close는 코루틴이 *맞습니다* ([#2029](https://github.com/aio-libs/aiohttp/pull/2029))

---

## 2.2.0 (2017-06-20)

- add_head의 문서를 추가하고 add_get의 문서를 갱신합니다. ([#1944](https://github.com/aio-libs/aiohttp/pull/1944))
- Response.write_eof를 연속으로 호출하는 경우를 수정했습니다.
- 리소스에 동기 핸들러를 등록할 때 메서드 어트리뷰트(예: `__doc__`)를 유지합니다. ([#1953](https://github.com/aio-libs/aiohttp/pull/1953))
- 정상적으로 종료하기 위해 run_app에 TERM 시그널 처리를 추가했습니다 ([#1932](https://github.com/aio-libs/aiohttp/pull/1932))
- 프레임 조각화로 인한 웹소켓 문제를 수정합니다. ([#1962](https://github.com/aio-libs/aiohttp/pull/1962))
- Content Length를 설정하면서 동시에 청크 인코딩을 활성화하려 하면 RuntimeError를 발생시킵니다 ([#1941](https://github.com/aio-libs/aiohttp/pull/1941))
- unittest_run_loop를 조금 갱신합니다
- ClientRequest.skip_auto_headers에 CIMultiDict를 사용합니다 ([#1970](https://github.com/aio-libs/aiohttp/pull/1970))
- 잘못된 시작 순서를 수정합니다. 이제 테스트 서버와 run_app()은 DeprecationWarning을 발생시키지 않습니다 ([#1947](https://github.com/aio-libs/aiohttp/pull/1947))
- 시작 시그널을 보냈다면 정리 시그널도 반드시 보내도록 합니다 ([#1959](https://github.com/aio-libs/aiohttp/pull/1959))
- CPU 사용률을 100%로 만들 수 있던 서버 keep-alive 핸들러를 수정했습니다 ([#1955](https://github.com/aio-libs/aiohttp/pull/1955))
- await aiohttp.request(..)를 사용하면 응답이 처리되기 전에 연결이 파괴될 수 있습니다 ([#1981](https://github.com/aio-libs/aiohttp/pull/1981))
- -OO를 사용하면 MultipartReader가 동작하지 않습니다 ([#1969](https://github.com/aio-libs/aiohttp/pull/1969))
- Content-Encoding 헤더가 비어 있을 때의 ClientPayloadError를 수정했습니다 ([#1931](https://github.com/aio-libs/aiohttp/pull/1931))
- httpbin.org/deflate에 구현된 deflate 인코딩을 지원합니다 ([#1918](https://github.com/aio-libs/aiohttp/pull/1918))
- POST 데이터 뒤에 추가된 CRLF로 인한 BadStatusLine을 수정합니다 ([#1792](https://github.com/aio-libs/aiohttp/pull/1792))
- 응답 객체에 ClientSession에 대한 참조를 유지합니다 ([#1985](https://github.com/aio-libs/aiohttp/pull/1985))
- 문서화되지 않은 app.on_loop_available 시그널을 사용 중단합니다 ([#1978](https://github.com/aio-libs/aiohttp/pull/1978))

---

## 2.1.0 (2017-05-26)

- Rust로 작성된 실험적 async-tokio 이벤트 루프 지원을 추가했습니다 <https://github.com/PyO3/tokio>
- keepalive 타임아웃 이후 닫기 전에 전송에 `\r\n`을 씁니다. 그러지 않으면 클라이언트가 소켓 연결 끊김을 감지할 수 없습니다. ([#1883](https://github.com/aio-libs/aiohttp/pull/1883))
- 사용자가 루프를 제공하지 *않은* 경우에만 run_app에서 loop.close를 호출합니다. 루프 동작을 엄격하게 제어하려는 클라이언트가 asyncio 루프를 닫기 전에 자체 정리 작업을 지정할 수 있게 하는 데 유용합니다
- 파일 이름에 세미콜론이 있는 Content disposition ([#917](https://github.com/aio-libs/aiohttp/pull/917))
- 응답 객체와 ClientResponseError에 request_info를 추가했습니다. ([#1733](https://github.com/aio-libs/aiohttp/pull/1733))
- ClientResponseError에 history를 추가했습니다. ([#1741](https://github.com/aio-libs/aiohttp/pull/1741))
- 리디렉션 url을 다시 인용하는 동작을 비활성화할 수 있게 합니다 ([#1474](https://github.com/aio-libs/aiohttp/pull/1474))
- 전송에서 발생한 RuntimeError를 처리합니다 ([#1790](https://github.com/aio-libs/aiohttp/pull/1790))
- 액세스 로거에서 “%O”를 제거했습니다 ([#1673](https://github.com/aio-libs/aiohttp/pull/1673))
- unittest_run_loop에 args와 kwargs를 추가했습니다. @patch 같은 다른 데코레이터와 함께 사용할 때 유용합니다. ([#1803](https://github.com/aio-libs/aiohttp/pull/1803))
- response.content 객체에 iter_chunks를 추가했습니다. ([#1805](https://github.com/aio-libs/aiohttp/pull/1805))
- Tornado와의 호환을 위해 타임아웃이 없을 때 TimerContext를 생성하지 않습니다. ([#1817](https://github.com/aio-libs/aiohttp/pull/1817)) ([#1180](https://github.com/aio-libs/aiohttp/pull/1180))
- 환경 변수에서 읽을 수 있도록 ClientRequest에 proxy_from_env를 추가합니다. ([#1791](https://github.com/aio-libs/aiohttp/pull/1791))
- DummyCookieJar 헬퍼를 추가합니다. ([#1830](https://github.com/aio-libs/aiohttp/pull/1830))
- Python 3.4에서 noop 헬퍼로 인한 단언 오류를 수정합니다. ([#1847](https://github.com/aio-libs/aiohttp/pull/1847))
- match_info 값에서 +의 인용을 해제하지 않습니다 ([#1816](https://github.com/aio-libs/aiohttp/pull/1816))
- 스킴과 호스트를 더 잘 판별하기 위해 Forwarded, X-Forwarded-Scheme, X-Forwarded-Host를 사용합니다. ([#1134](https://github.com/aio-libs/aiohttp/pull/1134))
- 하위 애플리케이션 미들웨어의 해석 순서를 수정합니다 ([#1853](https://github.com/aio-libs/aiohttp/pull/1853))
- 애플리케이션 비교를 수정합니다 ([#1866](https://github.com/aio-libs/aiohttp/pull/1866))
- 접두사를 사용할 때 인덱스의 정적 위치를 수정합니다 ([#1662](https://github.com/aio-libs/aiohttp/pull/1662))
- 테스트 서버의 신뢰성을 높입니다 ([#1896](https://github.com/aio-libs/aiohttp/pull/1896))
- 웹 예외 목록을 확장하여 HTTPUnprocessableEntity, HTTPFailedDependency, HTTPInsufficientStorage 상태 코드를 추가합니다 ([#1920](https://github.com/aio-libs/aiohttp/pull/1920))

---

## 2.0.7 (2017-04-12)

- *pypi* 배포판을 수정합니다
- 예외 설명을 수정합니다 ([#1807](https://github.com/aio-libs/aiohttp/pull/1807))
- FileResponse에서 소켓 오류를 처리합니다 ([#1773](https://github.com/aio-libs/aiohttp/pull/1773))
- 닫을 때 웹소켓 하트비트를 취소합니다 ([#1793](https://github.com/aio-libs/aiohttp/pull/1793))

---

## 2.0.6 (2017-04-04)

- request.post()와 multipart.form()에서 빈 값을 유지합니다 ([#1765](https://github.com/aio-libs/aiohttp/pull/1765))
- ResponseHandler의 data_received에서 발생하는 TypeError ([#1770](https://github.com/aio-libs/aiohttp/pull/1770))
- 소켓만 전달된 경우 기본 호스트-포트 쌍에 바인딩하지 않도록 `web.run_app`을 수정합니다 ([#1786](https://github.com/aio-libs/aiohttp/pull/1786))

---

## 2.0.5 (2017-03-29)

- aiohttp.request의 메모리 누수 ([#1756](https://github.com/aio-libs/aiohttp/pull/1756))
- 닫힌 ssl 전송의 정리를 기본적으로 비활성화합니다.
- 본문이 전송되기 전에 서버가 응답하면 요청 처리에서 예외 발생 ([#1761](https://github.com/aio-libs/aiohttp/pull/1761))

---

## 2.0.4 (2017-03-27)

- aiohttp.request의 메모리 누수 ([#1756](https://github.com/aio-libs/aiohttp/pull/1756))
- POST 데이터의 인코딩은 항상 UTF-8 ([#1750](https://github.com/aio-libs/aiohttp/pull/1750))
- 기본적으로 “Content-Disposition” 헤더를 추가하지 않습니다 ([#1755](https://github.com/aio-libs/aiohttp/pull/1755))

---

## 2.0.3 (2017-03-24)

- 프록시를 통해 https 웹사이트를 호출하면 오류 발생 ([#1745](https://github.com/aio-libs/aiohttp/pull/1745))
- 콘텐츠 타입이 설정되지 않았을 때 multipart/form-data post에서 발생하는 예외를 수정합니다 ([#1743](https://github.com/aio-libs/aiohttp/pull/1743))

---

## 2.0.2 (2017-03-21)

- Application.on_loop_available 시그널을 수정했습니다 ([#1739](https://github.com/aio-libs/aiohttp/pull/1739))
- 디버그 코드를 제거합니다

---

## 2.0.1 (2017-03-21)

- 라우트에 이름을 포함하도록 allow-head를 수정합니다 ([#1737](https://github.com/aio-libs/aiohttp/pull/1737))
- WebSocketResponse.can_prepare의 AttributeError를 수정했습니다 ([#1736](https://github.com/aio-libs/aiohttp/pull/1736))

---

## 2.0.0 (2017-03-20)

- ClientSession.request() 메서드에 json을 추가했습니다 ([#1726](https://github.com/aio-libs/aiohttp/pull/1726))
- 모든 요청에서 raise_for_status()를 자동으로 호출하는 세션의 raise_for_status 매개변수를 추가했습니다. ([#1724](https://github.com/aio-libs/aiohttp/pull/1724))
- 응답의 콘텐츠 타입이 일치하지 않으면 response.json()이 ClientResponseError 예외를 발생시킵니다 ([#1723](https://github.com/aio-libs/aiohttp/pull/1723)) - 모든 클라이언트 예외에서 타이머와 루프 핸들을 정리합니다.
- Application 생성자의 loop 매개변수를 사용 중단합니다
- 페이로드 오류를 제대로 처리합니다 ([#1710](https://github.com/aio-libs/aiohttp/pull/1710))
- ClientWebSocketResponse.get_extra_info()를 추가했습니다 ([#1717](https://github.com/aio-libs/aiohttp/pull/1717))
- Transfer-Encoding과 chunked 매개변수를 함께 사용할 수 없으며, compress와 Content-Encoding도 마찬가지입니다 ([#1655](https://github.com/aio-libs/aiohttp/pull/1655))
- 커넥터의 limit 매개변수는 동시 연결의 총수를 나타냅니다. 새로 추가된 limit_per_host는 엔드포인트별 총 연결 수를 나타냅니다. ([#1601](https://github.com/aio-libs/aiohttp/pull/1601))
- 이름 해석에 url의 raw_host를 사용합니다 ([#1685](https://github.com/aio-libs/aiohttp/pull/1685))
- ClientResponse.url을 yarl.URL 인스턴스로 변경합니다 ([#1654](https://github.com/aio-libs/aiohttp/pull/1654))
- web.Request의 읽기 메서드에 max_size 매개변수를 추가합니다 ([#1133](https://github.com/aio-libs/aiohttp/pull/1133))
- 웹 Request.post()가 데이터를 임시 파일에 저장합니다 ([#1469](https://github.com/aio-libs/aiohttp/pull/1469))
- add_get에 allow_head=True 키워드 인수를 추가합니다 ([#1618](https://github.com/aio-libs/aiohttp/pull/1618))
- 이제 run_app과 명령줄 인터페이스는 더 빠른 프로세스 간 통신을 위해 Unix 도메인 소켓을 통한 서비스를 지원합니다.
- 이제 run_app은 기존 소켓 객체를 전달하는 것을 지원합니다. 이는 예를 들어 소켓 바인딩을 부모 프로세스가 수행하는 소켓 기반 활성화 애플리케이션에 유용할 수 있습니다.
- Trailer 헤더 파서의 구현이 손상됨 ([#1619](https://github.com/aio-libs/aiohttp/pull/1619))
- 잘못된 요청(파일 크기를 벗어난 범위)에서 실패하지 않도록 FileResponse를 수정합니다
- Chrome에 비디오를 올바르게 스트리밍하도록 FileResponse를 수정합니다
- 공개 저수준 api를 사용 중단합니다 ([#1657](https://github.com/aio-libs/aiohttp/pull/1657))
- ClientSession.request() 메서드의 encoding 매개변수를 사용 중단합니다
- aiohttp.wsgi를 제거했습니다 ([#1108](https://github.com/aio-libs/aiohttp/pull/1108))
- ClientSession.request() 메서드에서 version을 제거했습니다
- 웹소켓 버전 76 지원을 중단했습니다 ([#1160](https://github.com/aio-libs/aiohttp/pull/1160))
- 제거: aiohttp.protocol.HttpPrefixParser ([#1590](https://github.com/aio-libs/aiohttp/pull/1590))
- 제거: 서버 응답의 .started, .start(), .can_start() 메서드 ([#1591](https://github.com/aio-libs/aiohttp/pull/1591))
- 제거: app.router.add_subapp()을 통한 sub app 추가는 사용 중단되었으므로 대신 app.add_subapp()을 사용하세요 ([#1592](https://github.com/aio-libs/aiohttp/pull/1592))
- 제거: Application.finish()와 Application.register_on_finish() ([#1602](https://github.com/aio-libs/aiohttp/pull/1602))
- 제거: web.Request.GET과 web.Request.POST
- 제거: aiohttp.get(), aiohttp.options(), aiohttp.head(), aiohttp.post(), aiohttp.put(), aiohttp.patch(), aiohttp.delete(), aiohttp.ws_connect() ([#1593](https://github.com/aio-libs/aiohttp/pull/1593))
- 제거: aiohttp.web.WebSocketResponse.receive_msg() ([#1605](https://github.com/aio-libs/aiohttp/pull/1605))
- 제거: ServerHttpProtocol.keep_alive_timeout 어트리뷰트와 keep-alive, keep_alive_on, timeout, log 생성자 매개변수 ([#1606](https://github.com/aio-libs/aiohttp/pull/1606))
- 제거: TCPConnector’s` .resolve, .resolved_hosts, .clear_resolved_hosts() 어트리뷰트와 resolve 생성자 매개변수 ([#1607](https://github.com/aio-libs/aiohttp/pull/1607))
- ProxyConnector를 제거했습니다 ([#1609](https://github.com/aio-libs/aiohttp/pull/1609))

---

## 1.3.5 (2017-03-16)

- 타임아웃 None 지원을 수정했습니다 ([#1720](https://github.com/aio-libs/aiohttp/pull/1720))

---

## 1.3.4 (2017-03-14)

- 클라이언트 요청의 타임아웃 처리를 되돌립니다
- eof 이후의 StreamResponse 표현을 수정합니다
- 잘못된 요청(파일 크기를 벗어난 범위)에서 실패하지 않도록 file_sender를 수정합니다
- Chrome에 비디오를 올바르게 스트리밍하도록 file_sender를 수정합니다
- 서버의 NotImplementedError 예외를 수정합니다 ([#1703](https://github.com/aio-libs/aiohttp/pull/1703))
- 호스트 이름이 없는 URL에 대한 오류 메시지를 더 명확하게 합니다. ([#1691](https://github.com/aio-libs/aiohttp/pull/1691))
- __repr__의 사용 중단 경고가 나오지 않게 합니다 ([#1690](https://github.com/aio-libs/aiohttp/pull/1690))
- IDN + HTTPS = ssl.CertificateError ([#1685](https://github.com/aio-libs/aiohttp/pull/1685))

---

## 1.3.3 (2017-02-19)

- 시간 서비스의 메모리 누수를 수정했습니다 ([#1656](https://github.com/aio-libs/aiohttp/pull/1656))

---

## 1.3.2 (2017-02-16)

- WebSocketResponse.send_*를 await하면 동작하지 않음 ([#1645](https://github.com/aio-libs/aiohttp/pull/1645))
- 공유 헤더 딕셔너리를 사용할 때 클라이언트 ws_connect를 여러 번 호출하는 경우를 수정합니다 ([#1643](https://github.com/aio-libs/aiohttp/pull/1643))
- CookieJar.filter_cookies()가 일반 문자열 매개변수를 받게 합니다. ([#1636](https://github.com/aio-libs/aiohttp/pull/1636))

---

## 1.3.1 (2017-02-09)

- WebSocketResponse.__anext__에서 CLOSING을 처리합니다
- 서버 웹소켓 핸들러의 AttributeError ‘drain’을 수정했습니다 ([#1613](https://github.com/aio-libs/aiohttp/pull/1613))

---

## 1.3.0 (2017-02-08)

- 멀티파트 라이터가 요청을 보낼 때가 아니라 추가할 때 데이터의 유효성을 검사합니다 ([#920](https://github.com/aio-libs/aiohttp/pull/920))
- 유효한 동작과 기존 동작을 일관되게 처리하기 위해, 멀티파트 리더가 에필로그 유무와 관계없이 멀티파트 메시지를 받습니다 ([#1526](https://github.com/aio-libs/aiohttp/pull/1526)) ([#1581](https://github.com/aio-libs/aiohttp/pull/1581))
- 읽기 + 연결 + 요청 타임아웃을 분리합니다 # 1523
- Upgrade 헤더를 누락하지 않습니다 ([#1587](https://github.com/aio-libs/aiohttp/pull/1587))
- polls 데모 실행 애플리케이션을 수정합니다 ([#1487](https://github.com/aio-libs/aiohttp/pull/1487))
- 클라이언트에서 알 수 없는 1XX 상태 코드를 무시합니다 ([#1353](https://github.com/aio-libs/aiohttp/pull/1353))
- 직렬화할 때 하위 멀티파트 메시지의 헤더가 누락되는 문제를 수정합니다 ([#1525](https://github.com/aio-libs/aiohttp/pull/1525))
- 멀티파트 리더에서 파트의 콘텐츠를 읽을 때 readline을 사용하지 않습니다 ([#1535](https://github.com/aio-libs/aiohttp/pull/1535))
- FormData 필드를 인용하는 선택적 플래그를 추가합니다 ([#916](https://github.com/aio-libs/aiohttp/pull/916))
- 요청한 범위의 끝이 파일 크기보다 크면 416 Range Not Satisfiable ([#1588](https://github.com/aio-libs/aiohttp/pull/1588))
- 라우트에 : 또는 @가 있으면 동작하지 않음 ([#1552](https://github.com/aio-libs/aiohttp/pull/1552))
- 웹소켓이 전체 메시지를 받는 데 적용되는 receive_timeout 타임아웃을 추가했습니다. ([#1325](https://github.com/aio-libs/aiohttp/pull/1325))
- 웹소켓이 자동으로 ping 메시지를 보내도록 하는 heartbeat 매개변수를 추가했습니다. ([#1024](https://github.com/aio-libs/aiohttp/pull/1024)) ([#777](https://github.com/aio-libs/aiohttp/pull/777))
- web.UrlDispatcher에서 web.Application 의존성을 제거합니다 ([#1510](https://github.com/aio-libs/aiohttp/pull/1510))
- 느린 웹소켓 클라이언트의 배압을 받아들입니다 ([#1367](https://github.com/aio-libs/aiohttp/pull/1367))
- set_parser 단계에서 전송을 일시 중지하지 않습니다 ([#1211](https://github.com/aio-libs/aiohttp/pull/1211))
- 지연 닫기(lingering close)가 타임아웃 전에 종료되지 않음 ([#1559](https://github.com/aio-libs/aiohttp/pull/1559))
- 소켓이 이미 닫혀 있으면 setsockopt가 OSError 예외를 발생시킬 수 있음 ([#1595](https://github.com/aio-libs/aiohttp/pull/1595))
- 요청이 중단될 때 다수의 CancelledError 발생 ([#1565](https://github.com/aio-libs/aiohttp/pull/1565))
- 응답의 text() 메서드를 호출할 때 디코딩 오류를 어떻게 처리할지 사용자가 지정할 수 있게 합니다 ([#1542](https://github.com/aio-libs/aiohttp/pull/1542))
- python3.4.2를 위해 표준 모듈 http.cookies를 백포트합니다 ([#1566](https://github.com/aio-libs/aiohttp/pull/1566))
- 클라이언트 응답에서 url의 프래그먼트를 유지합니다 ([#1314](https://github.com/aio-libs/aiohttp/pull/1314))
- 웹소켓 연결을 동시에 닫을 수 있게 합니다 ([#754](https://github.com/aio-libs/aiohttp/pull/754))
- 본문이 빈 gzip 응답이 ContentEncodingError를 발생시킴 ([#609](https://github.com/aio-libs/aiohttp/pull/609))
- 요청 핸들러가 TimeoutError를 발생시키면 504를 반환합니다.
- keep-alive와 지연 닫기 타임아웃을 사용하는 방식을 리팩터링합니다.
- 클라이언트 응답을 해제하는 동안 http 메시지 전체를 소비할 수 없으면 응답 연결을 닫습니다
- 닫힌 ssl 클라이언트 전송을 중단합니다. 문제가 있는 서버는 소켓을 무제한으로 열어 둘 수 있습니다 ([#1568](https://github.com/aio-libs/aiohttp/pull/1568))
- 웹소켓 연결이 닫혀 있으면 RuntimeError 대신 경고를 로깅합니다.
- 사용 중단: aiohttp.protocol.HttpPrefixParser는 1.4에서 제거될 예정입니다 ([#1590](https://github.com/aio-libs/aiohttp/pull/1590))
- 사용 중단: 서버 응답의 .started, .start(), .can_start() 메서드는 1.4에서 제거될 예정입니다 ([#1591](https://github.com/aio-libs/aiohttp/pull/1591))
- 사용 중단: app.router.add_subapp()을 통한 sub app 추가는 사용 중단되었으므로 대신 app.add_subapp()을 사용하세요. 1.4에서 제거될 예정입니다 ([#1592](https://github.com/aio-libs/aiohttp/pull/1592))
- 사용 중단: aiohttp.get(), aiohttp.options(), aiohttp.head(), aiohttp.post(), aiohttp.put(), aiohttp.patch(), aiohttp.delete(), aiohttp.ws_connect()는 1.4에서 제거될 예정입니다 ([#1593](https://github.com/aio-libs/aiohttp/pull/1593))
- 사용 중단: Application.finish()와 Application.register_on_finish()는 1.4에서 제거될 예정입니다 ([#1602](https://github.com/aio-libs/aiohttp/pull/1602))

---

## 1.2.0 (2016-12-17)

- web.Request에서 BaseRequest를 추출하고, web.Server(이전의 RequestHandlerFactory)를 도입하며, web.Application 및 라우팅과 결합되지 않은 새 저수준 웹 서버를 도입합니다 ([#1362](https://github.com/aio-libs/aiohttp/pull/1362))
- TestServer.make_url이 yarl.URL과 호환되게 합니다 ([#1389](https://github.com/aio-libs/aiohttp/pull/1389))
- 정적 파일에 대한 범위 요청을 구현합니다 ([#1382](https://github.com/aio-libs/aiohttp/pull/1382))
- StreamResponse에서 task 어트리뷰트를 지원합니다 ([#1410](https://github.com/aio-libs/aiohttp/pull/1410))
- TestClient.app 프로퍼티를 제거합니다. 대신 TestClient.server.app을 사용하세요 (하위 호환되지 않음)
- TestClient.handler 프로퍼티를 제거합니다. 대신 TestClient.server.handler를 사용하세요 (하위 호환되지 않음)
- TestClient.server 프로퍼티가 테스트 서버 인스턴스를 반환합니다. 이전에는 asyncio.AbstractServer였습니다 (하위 호환되지 않음)
- Gunicorn[UVLoop]WebWorker에서 gunicorn의 시그널 의미 체계를 따릅니다 ([#1201](https://github.com/aio-libs/aiohttp/pull/1201))
- Gunicorn[UVLoop]WebWorker에서 worker_int와 worker_abort 콜백을 호출합니다 ([#1202](https://github.com/aio-libs/aiohttp/pull/1202))
- 클라이언트 프록시에 대한 기능 테스트가 있습니다 ([#1218](https://github.com/aio-libs/aiohttp/pull/1218))
- 클라이언트 프록시 대상 경로 및 포트가 있는 프록시 호스트와 관련된 버그를 수정합니다 ([#1413](https://github.com/aio-libs/aiohttp/pull/1413))
- 유니코드 호스트 이름 사용과 관련된 버그를 수정합니다 ([#1444](https://github.com/aio-libs/aiohttp/pull/1444))
- 쿠키의 인용/이스케이프를 보존합니다 ([#1453](https://github.com/aio-libs/aiohttp/pull/1453))
- gzip 버전을 사용할 수 있으면 FileSender가 gzip 압축된 응답을 보냅니다 ([#1426](https://github.com/aio-libs/aiohttp/pull/1426))
- 본문이 설정되지 않았으면 web.Response에서 Content-Length 헤더를 재정의하지 않습니다 ([#1400](https://github.com/aio-libs/aiohttp/pull/1400))
- ([#1373](https://github.com/aio-libs/aiohttp/pull/1373))을 해결하기 위해 router.post_init()을 도입합니다
- TimeServive.stop()을 여러 번 호출할 때 발생하는 오류를 수정합니다
- 라우터 해석 단계에서 웹 예외를 발생시킬 수 있게 합니다 ([#1460](https://github.com/aio-libs/aiohttp/pull/1460))
- 코루틴 밖에서 세션을 생성하는 것에 대한 경고를 추가합니다 ([#1468](https://github.com/aio-libs/aiohttp/pull/1468))
- 시작 시그널이 아직 처리되지 않았는데 애플리케이션이 들어오는 요청을 받기 시작할 수 있는 경쟁 상태를 피합니다 e98e8c6
- 헤더를 보낸 뒤 HTTP 응답의 상태를 변경하려 하면 RuntimeError를 발생시킵니다 ([#1480](https://github.com/aio-libs/aiohttp/pull/1480))
- https 프록시에서 획득한 연결의 정리와 관련된 버그를 수정합니다 ([#1340](https://github.com/aio-libs/aiohttp/pull/1340))
- 멀티파트 텍스트 파트의 기본 인코딩으로 UTF-8을 사용합니다 ([#1484](https://github.com/aio-libs/aiohttp/pull/1484))

---

## 1.1.6 (2016-11-28)

- EOF 전에 0바이트를 반환하는 BodyPartReader.read_chunk 버그를 수정합니다 ([#1428](https://github.com/aio-libs/aiohttp/pull/1428))

---

## 1.1.5 (2016-11-16)

- 대체 모드에서의 정적 파일 제공을 수정합니다 ([#1401](https://github.com/aio-libs/aiohttp/pull/1401))

---

## 1.1.4 (2016-11-14)

- TestServer.make_url이 yarl.URL과 호환되게 합니다 ([#1389](https://github.com/aio-libs/aiohttp/pull/1389))
- 리디렉션 헤더를 제공하지 않는 서버의 리디렉션에서 유용한 정보를 담은 예외를 생성합니다 ([#1396](https://github.com/aio-libs/aiohttp/pull/1396))

---

## 1.1.3 (2016-11-10)

- 하위 애플리케이션에서 *루트* 리소스를 지원합니다 ([#1379](https://github.com/aio-libs/aiohttp/pull/1379))

---

## 1.1.2 (2016-11-08)

- 변수가 밑줄로 시작할 수 있게 합니다 ([#1379](https://github.com/aio-libs/aiohttp/pull/1379))
- gunicorn 워커에서 UNIX 소켓을 제대로 처리합니다 ([#1375](https://github.com/aio-libs/aiohttp/pull/1375))
- FrozenList의 정렬을 수정합니다
- pre 및 post 시그널을 하위 애플리케이션으로 전파하지 않습니다 ([#1377](https://github.com/aio-libs/aiohttp/pull/1377))

---

## 1.1.1 (2016-11-04)

- 문서 생성을 수정합니다 ([#1120](https://github.com/aio-libs/aiohttp/pull/1120))

---

## 1.1.0 (2016-11-03)

- 사용 중단된 WSClientDisconnectedError를 제거합니다 (하위 호환되지 않음)
- 클라이언트 API에서 yarl.URL을 사용합니다. 이 변경은 99% 하위 호환되지만 이제 ClientResponse.url은 yarl.URL 인스턴스입니다. ([#1217](https://github.com/aio-libs/aiohttp/pull/1217))
- 종료할 때 유휴 keep-alive 연결을 닫습니다 ([#1222](https://github.com/aio-libs/aiohttp/pull/1222))
- 밑줄과 숫자를 허용하도록 AccessLogger의 정규식을 수정합니다 ([#1225](https://github.com/aio-libs/aiohttp/pull/1225))
- 웹 서버 API에서 yarl.URL을 사용합니다. web.Request.rel_url과 web.Request.url이 추가되었습니다. 이제 URL과 템플릿은 퍼센트 인코딩됩니다. ([#1224](https://github.com/aio-libs/aiohttp/pull/1224))
- 서버 리디렉션에서 yarl.URL을 허용합니다 ([#1278](https://github.com/aio-libs/aiohttp/pull/1278))
- 테스트 유틸리티 .make_url()이 yarl.URL을 반환합니다 ([#1279](https://github.com/aio-libs/aiohttp/pull/1279))
- aiohttp.web.run_app에서 IPv6 주소의 형식을 제대로 표시합니다 ([#1139](https://github.com/aio-libs/aiohttp/pull/1139))
- 서버 API에서 yarl.URL을 사용합니다 ([#1288](https://github.com/aio-libs/aiohttp/pull/1288))

  - resource.url_for()를 도입하고 resource.url()을 사용 중단합니다.
  - StaticResource를 구현합니다.
  - SystemRoute가 AbstractRoute를 상속하게 합니다
  - 구식 라우트를 제거합니다: Route, PlainRoute, DynamicRoute, StaticRoute, ResourceAdapter.
- resp.url을 다시 str로 되돌리고 resp.url_obj를 도입합니다 ([#1292](https://github.com/aio-libs/aiohttp/pull/1292))
- BasicAuth 로그인에 “:” 문자가 있으면 ValueError를 발생시킵니다 ([#1307](https://github.com/aio-libs/aiohttp/pull/1307))
- open(‘filename’, ‘r+b’)로 연 파일을 ClientRequest가 페이로드로 보낼 때의 버그를 수정합니다 ([#1306](https://github.com/aio-libs/aiohttp/pull/1306))
- AccessLogger를 개선합니다(*extra* 딕셔너리 전달) ([#1303](https://github.com/aio-libs/aiohttp/pull/1303))
- 임포트 오류가 발생하면 더 자세한 메시지를 표시합니다 ([#1319](https://github.com/aio-libs/aiohttp/pull/1319))
- CookieJar에 저장 및 불러오기 기능을 추가했습니다 ([#1219](https://github.com/aio-libs/aiohttp/pull/1219))
- StaticRoute에 심볼릭 링크를 따라가는 옵션을 추가했습니다 ([#1299](https://github.com/aio-libs/aiohttp/pull/1299))
- application/json 콘텐츠 타입의 인코딩을 utf-8로 강제합니다 ([#1339](https://github.com/aio-libs/aiohttp/pull/1339))
- errors.LineTooLong의 유효하지 않은 호출을 수정합니다 ([#1335](https://github.com/aio-libs/aiohttp/pull/1335))
- 웹소켓: 연결이 닫히면 async for 반복을 중단합니다 ([#1144](https://github.com/aio-libs/aiohttp/pull/1144))
- TestClient의 HTTP 메서드가 컨텍스트 관리자를 반환하도록 보장합니다 ([#1318](https://github.com/aio-libs/aiohttp/pull/1318))
- 데이터를 읽는 중에 클라이언트가 ClientSession 객체를 닫으면 FlowControlStreamReader의 읽기 함수에 ClientDisconnectedError를 발생시킵니다. ([#1323](https://github.com/aio-libs/aiohttp/pull/1323))
- Gunicorn 없이 배포하는 방법을 문서화합니다 ([#1120](https://github.com/aio-libs/aiohttp/pull/1120))
- TCPConnector에서 사이트 인증서의 지문으로 MD5와 SHA1 다이제스트를 사용할 때 사용 중단 경고를 추가합니다. ([#1186](https://github.com/aio-libs/aiohttp/pull/1186))
- 하위 애플리케이션을 구현합니다 ([#1301](https://github.com/aio-libs/aiohttp/pull/1301))
- web.Request가 dict를 상속하지 않고 MutableMapping 프로토콜을 구현하게 합니다.
- 동결된 시그널을 구현합니다
- web.Application이 dict를 상속하지 않고 MutableMapping 프로토콜을 구현하게 합니다.
- 웹 애플리케이션의 동결을 지원합니다
- web.run_app에서 access_log 매개변수를 받으며, 로깅을 비활성화하려면 None을 사용합니다
- 일반적인 요청 처리에서 tcp_cork와 tcp_nodelay를 번갈아 전환하지 않습니다. tcp_nodelay는 여전히 기본적으로 활성화되어 있습니다.
- web.Response 생성자가 값을 설정한 경우 Content-Type을 미리 계산하지 않도록 하여 웹 서버의 성능을 개선합니다.

  이 패치는 단순한 web.Response(text=’OK’, content_type=’text/plain)의 속도를 매우 크게 높이지만, 애플리케이션이 크게 빨라질 것으로 기대하지는 마세요. DB 요청 몇 개와 비즈니스 로직이 여전히 주된 병목입니다.
- 사용자 지정 시간 서비스를 추가하여 성능을 높입니다 ([#1350](https://github.com/aio-libs/aiohttp/pull/1350))
- web.Request처럼 ClientResponse에 content_type과 charset 프로퍼티를 추가합니다. ([#1349](https://github.com/aio-libs/aiohttp/pull/1349))
- aiodns를 기본적으로 비활성화합니다 ([#559](https://github.com/aio-libs/aiohttp/pull/559))
- 클라이언트 코드에서 tcp_cork를 번갈아 전환하지 않고 기본적으로 TCP_NODELAY 모드를 사용합니다.
- web.Request.clone()을 구현합니다 ([#1361](https://github.com/aio-libs/aiohttp/pull/1361))

---

## 1.0.5 (2016-10-11)

- 요청한 양까지 사용 가능한 모든 데이터를 반환하도록 StreamReader._read_nowait를 수정합니다 ([#1297](https://github.com/aio-libs/aiohttp/pull/1297))

---

## 1.0.4 (2016-09-22)

- 전송이 일시 중지되었는지 확인하도록 FlowControlStreamReader.read_nowait를 수정합니다 ([#1206](https://github.com/aio-libs/aiohttp/pull/1206))

---

## 1.0.2 (2016-09-22)

- CookieJar가 32비트 시스템과 호환되게 합니다 ([#1188](https://github.com/aio-libs/aiohttp/pull/1188))
- web_ws.__all__에 누락된 WSMsgType을 추가합니다. ([#1200](https://github.com/aio-libs/aiohttp/pull/1200)) 참고
- loop=None으로 호출할 때의 CookieJar 생성자를 수정합니다 ([#1203](https://github.com/aio-libs/aiohttp/pull/1203))
- wsgi 지원에서 손상된 대문자 변환을 수정합니다 ([#1197](https://github.com/aio-libs/aiohttp/pull/1197))

---

## 1.0.1 (2016-09-16)

- 하위 호환성을 위해 aiohttp.WSMsgType에 대한 별칭 aiohttp.web.MsgType을 복원합니다 ([#1178](https://github.com/aio-libs/aiohttp/pull/1178))
- alabaster 스키마를 조정합니다.
- 정적 파일 핸들러가 인덱스 페이지를 표시할 때 text/html 콘텐츠 타입을 사용합니다.
- 정적 파일 처리의 AssertionError를 수정합니다 ([#1177](https://github.com/aio-libs/aiohttp/pull/1177))
- 정적 파일 처리에 대한 액세스 로그 형식 %O와 %b를 수정합니다
- GunicornWorker의 debug 설정을 제거합니다. 대신 app.debug로 디버그 모드를 제어하세요

---

## 1.0.0 (2016-09-16)

- 클라이언트 세션 연결 풀의 기본 크기를 무제한에서 20으로 변경합니다 ([#977](https://github.com/aio-libs/aiohttp/pull/977))
- 쿠키 삭제에 대한 IE 지원을 추가합니다. ([#994](https://github.com/aio-libs/aiohttp/pull/994))
- 사용 중단된 WebSocketResponse.wait_closed 메서드를 제거합니다 (하위 호환되지 않음)
- ClientResponse.close 메서드의 사용 중단된 force 매개변수를 제거합니다 (하위 호환되지 않음)
- make_mocked_request에서 가변 CIMultiDict를 키워드 매개변수로 사용하지 않습니다 ([#997](https://github.com/aio-libs/aiohttp/pull/997))
- 타임아웃 측정만을 위한 새 태스크 생성을 피하여 WebSocketResponse.close를 조금 더 빠르게 합니다
- client.get()과 관련 메서드에 proxy와 proxy_auth 매개변수를 추가하고 ProxyConnector를 사용 중단합니다 ([#998](https://github.com/aio-libs/aiohttp/pull/998))
- 웹소켓 send_json과 receive_json 지원을 추가하고, 웹소켓의 서버 API와 클라이언트 API를 일치시킵니다 ([#984](https://github.com/aio-libs/aiohttp/pull/984))
- 가장 유용한 HTTP 메서드에 대한 라우터 단축 메서드를 구현합니다. app.router.add_route() 대신 app.router.add_get(), app.router.add_post() 등을 사용하세요 ([#986](https://github.com/aio-libs/aiohttp/pull/986))
- gunicorn 워커에서 SSL 연결을 지원합니다 ([#1003](https://github.com/aio-libs/aiohttp/pull/1003))
- 오래된 예제를 legacy 폴더로 옮깁니다
- multidict 2.0과 단어 첫 글자를 대문자로 쓰는 문자열로 전환합니다 ([#1015](https://github.com/aio-libs/aiohttp/pull/1015))
- 이제 {FOO}e 로거 형식은 대소문자를 구분합니다
- unix 소켓에 대한 로거 보고를 수정합니다 8e8469b
- aiohttp.websocket의 이름을 aiohttp._ws_impl로 변경합니다
- `aiohttp.MsgType`의 이름을 `aiohttp.WSMsgType`으로 변경합니다
- `aiohttp.WSMessage`를 공식적으로 도입합니다
- 이름 변경: Message -> WSMessage
- resp.read(decode=True)에서 사용 중단된 decode 매개변수를 제거합니다
- 클라이언트 기본 타임아웃으로 5분을 사용합니다 ([#1028](https://github.com/aio-libs/aiohttp/pull/1028))
- UrlDispatcher에서 HTTP 메서드 유효성 검사를 완화합니다 ([#1037](https://github.com/aio-libs/aiohttp/pull/1037))
- 지원되는 최소 asyncio 버전을 3.4.2+로 고정합니다(loop.is_close()가 있어야 합니다)
- aiohttp.websocket 모듈을 제거합니다 (하위 호환되지 않음). 고수준 클라이언트 및 서버 방식을 사용하세요
- 451 상태 코드에는 Link 헤더가 필수입니다
- 테스트마다 여러 클라이언트를 허용하도록 test_client 픽스처를 수정합니다 ([#1072](https://github.com/aio-libs/aiohttp/pull/1072))
- 이제 make_mocked_request가 headers로 딕셔너리를 받습니다 ([#1073](https://github.com/aio-libs/aiohttp/pull/1073))
- 비동기 제너레이터 프로토콜 변경에 대한 Python 3.5.2/3.6+ 호환성 패치를 추가합니다 ([#1082](https://github.com/aio-libs/aiohttp/pull/1082))
- test_client가 인스턴스 객체를 받을 수 있도록 개선합니다 ([#1083](https://github.com/aio-libs/aiohttp/pull/1083))
- ServerHttpProtocol 구현을 단순화합니다 ([#1060](https://github.com/aio-libs/aiohttp/pull/1060))
- 정적 파일 처리에서 디렉터리 인덱스를 선택적으로 표시하는 플래그를 추가합니다 ([#921](https://github.com/aio-libs/aiohttp/pull/921))
- web.Application.on_startup() 시그널 핸들러를 정의합니다 ([#1103](https://github.com/aio-libs/aiohttp/pull/1103))
- ChunkedParser와 LinesParser를 제거합니다 ([#1111](https://github.com/aio-libs/aiohttp/pull/1111))
- GunicornWebWorker에서 Application.startup을 호출합니다 ([#1105](https://github.com/aio-libs/aiohttp/pull/1105))
- url에 포트가 지정되어 있을 때 63바이트 호스트 이름을 처리하는 클라이언트 동작을 수정합니다 ([#1044](https://github.com/aio-libs/aiohttp/pull/1044))
- ClientSession.ws_connect에 프록시 지원을 구현합니다 ([#1025](https://github.com/aio-libs/aiohttp/pull/1025))
- WebSocketResponse.can_prepare가 명명된 튜플을 반환합니다 ([#1016](https://github.com/aio-libs/aiohttp/pull/1016))
- GunicornWebWorker의 access_log_format을 수정합니다 ([#1117](https://github.com/aio-libs/aiohttp/pull/1117))
- 기본적으로 Content-Type을 application/octet-stream으로 설정합니다 ([#1124](https://github.com/aio-libs/aiohttp/pull/1124))
- app.make_handler()의 debug 매개변수를 사용 중단합니다. 대신 Application(debug=True)를 사용하세요 ([#1121](https://github.com/aio-libs/aiohttp/pull/1121))
- 요청 경로에서 프래그먼트 문자열을 제거합니다 ([#846](https://github.com/aio-libs/aiohttp/pull/846))
- 사용할 수 있으면 aiodns.DNSResolver.gethostbyname()을 사용합니다 ([#1136](https://github.com/aio-libs/aiohttp/pull/1136))
- sendfile을 사용할 수 있을 때 uvloop에서의 정적 파일 전송을 수정합니다 ([#1093](https://github.com/aio-libs/aiohttp/pull/1093))
- 질의가 빈 딕셔너리이면 url을 더 깔끔하게 만듭니다 ([#1143](https://github.com/aio-libs/aiohttp/pull/1143))
- HEAD 요청의 리디렉션을 수정합니다 ([#1147](https://github.com/aio-libs/aiohttp/pull/1147))
- 이제부터 StreamReader.read_nowait의 기본값은 -1입니다 ([#1150](https://github.com/aio-libs/aiohttp/pull/1150))
- 이제부터 aiohttp.StreamReader는 asyncio.StreamReader를 상속하지 않습니다 (하위 호환되지 않음) ([#1150](https://github.com/aio-libs/aiohttp/pull/1150))
- 스트림 문서를 추가했습니다 ([#1150](https://github.com/aio-libs/aiohttp/pull/1150))
- 웹 Request 객체에 multipart 코루틴 메서드를 추가합니다 ([#1067](https://github.com/aio-libs/aiohttp/pull/1067))
- ClientSession.loop 프로퍼티를 공개합니다 ([#1149](https://github.com/aio-libs/aiohttp/pull/1149))
- 이름에 공백이 있는 정적 파일을 수정합니다 ([#1140](https://github.com/aio-libs/aiohttp/pull/1140))
- 쿠키 만료 콜백이 asyncio 루프에 쌓이는 문제를 수정합니다 ([#1061](https://github.com/aio-libs/aiohttp/pull/1061))
- 외부 라이브러리 async_timeout을 위해 Timeout 클래스를 제거합니다. aiohttp.Timeout은 async_timeout.timeout의 별칭입니다
- aiohttp.TCPConnector의 use_dns_cache 매개변수는 기본적으로 True입니다 (하위 호환되지 않음) ([#1152](https://github.com/aio-libs/aiohttp/pull/1152))
- aiohttp.TCPConnector는 사용할 수 있으면 기본적으로 비동기 DNS 리졸버를 사용합니다 (하위 호환되지 않음) ([#1152](https://github.com/aio-libs/aiohttp/pull/1152))
- RFC3986을 준수합니다. 클라이언트 요청에 url 프래그먼트를 포함하지 않습니다 ([#1174](https://github.com/aio-libs/aiohttp/pull/1174))
- ClientSession.cookies를 제거합니다 (하위 호환되지 않음) ([#1173](https://github.com/aio-libs/aiohttp/pull/1173))
- AbstractCookieJar 공개 API를 리팩터링합니다 (하위 호환되지 않음) ([#1173](https://github.com/aio-libs/aiohttp/pull/1173))
- 이름은 같지만 서로 다른 도메인에 속한 쿠키가 충돌하는 문제를 수정합니다 (하위 호환되지 않음) ([#1125](https://github.com/aio-libs/aiohttp/pull/1125))
- 바이너리 Content-Transfer-Encoding을 지원합니다 ([#1169](https://github.com/aio-libs/aiohttp/pull/1169))

---

## 0.22.5 (08-02-2016)

- miltidict 버전을 >=1.2.2로 고정합니다

---

## 0.22.3 (07-26-2016)

- unsafe 플래그가 제공되면 쿠키를 필터링하지 않습니다 ([#1005](https://github.com/aio-libs/aiohttp/pull/1005))

---

## 0.22.2 (07-23-2016)

- Timeout이 TimeoutError를 발생시킬 때 CancelledError를 억제합니다 ([#970](https://github.com/aio-libs/aiohttp/pull/970))
- aiohttp.__version__을 노출하지 않습니다
- CookieJar에 unsafe 매개변수를 추가합니다 ([#968](https://github.com/aio-libs/aiohttp/pull/968))
- 테스트 클라이언트 도구에서 unsafe 쿠키 저장소를 사용합니다
- aiohttp.CookieJar 이름을 노출합니다

---

## 0.22.1 (07-16-2016)

- 이제부터 큰 쿠키 expiration/max-age 값이 이벤트 루프를 손상시키지 않습니다([#967](https://github.com/aio-libs/aiohttp/pull/967) 수정)

---

## 0.22.0 (07-15-2016)

- 정적 디렉터리 제공의 버그를 수정합니다 ([#803](https://github.com/aio-libs/aiohttp/pull/803))
- 명령줄 인수 파싱을 수정합니다 ([#797](https://github.com/aio-libs/aiohttp/pull/797))
- 쿠키 사용법에 관한 문서 장을 수정합니다 ([#790](https://github.com/aio-libs/aiohttp/pull/790))
- gzip 인코딩에서 빈 본문을 처리합니다 ([#758](https://github.com/aio-libs/aiohttp/pull/758))
- 451 Unavailable For Legal Reasons http 상태를 지원합니다 ([#697](https://github.com/aio-libs/aiohttp/pull/697))
- 문서의 쿠키 공유 예제와 몇 가지 작은 오타를 수정합니다 ([#817](https://github.com/aio-libs/aiohttp/pull/817))
- partial 코루틴 핸들러를 사용하는 UrlDispatcher.add_route ([#814](https://github.com/aio-libs/aiohttp/pull/814))
- aiodns를 선택적으로 지원합니다 ([#728](https://github.com/aio-libs/aiohttp/pull/728))
- ServiceRestart와 TryAgainLater 웹소켓 닫기 코드를 추가합니다 ([#828](https://github.com/aio-libs/aiohttp/pull/828))
- web.run_app의 안내 메시지를 수정합니다 ([#832](https://github.com/aio-libs/aiohttp/pull/832))
- 타임아웃 로직을 비활성화하기 위해 타임아웃 값으로 None을 전달할 수 있게 합니다 ([#834](https://github.com/aio-libs/aiohttp/pull/834))
- 연결 오류 중 연결 슬롯이 누수되는 문제를 수정합니다 ([#835](https://github.com/aio-libs/aiohttp/pull/835))
- uvloop를 지원하는 Gunicorn 워커 aiohttp.worker.GunicornUVLoopWebWorker ([#878](https://github.com/aio-libs/aiohttp/pull/878))
- HEAD 요청에 대한 응답에서 본문을 보내지 않습니다 ([#838](https://github.com/aio-libs/aiohttp/pull/838))
- MultipartReader에서 프리앰블을 건너뜁니다 ([#881](https://github.com/aio-libs/aiohttp/pull/881))
- BasicAuth의 decode 클래스 메서드를 구현합니다. ([#744](https://github.com/aio-libs/aiohttp/pull/744))
- 전송이 None일 때 로거가 비정상 종료되지 않게 합니다 ([#889](https://github.com/aio-libs/aiohttp/pull/889))
- Future를 직접 생성하는 대신 create_future 호환성 래퍼를 사용합니다 ([#896](https://github.com/aio-libs/aiohttp/pull/896))
- aiohttp에 테스트 유틸리티를 추가합니다 ([#902](https://github.com/aio-libs/aiohttp/pull/902))
- Request.__repr__를 개선합니다 ([#875](https://github.com/aio-libs/aiohttp/pull/875))
- 제공된 호스트가 이미 ip 주소이면 DNS 해석을 건너뜁니다 ([#874](https://github.com/aio-libs/aiohttp/pull/874))
- ClientSession.ws_connect에 headers를 추가합니다 ([#785](https://github.com/aio-libs/aiohttp/pull/785))
- 서버가 미리 압축된 데이터를 보낼 수 있다는 점을 문서화합니다 ([#906](https://github.com/aio-libs/aiohttp/pull/906))
- 본문이 없으면 Content-Encoding과 Transfer-Encoding을 추가하지 않습니다 ([#891](https://github.com/aio-libs/aiohttp/pull/891))
- 웹소켓 메시지 객체에 json() 편의 메서드를 추가합니다 ([#897](https://github.com/aio-libs/aiohttp/pull/897))
- client_resp.raise_for_status()를 추가합니다 ([#908](https://github.com/aio-libs/aiohttp/pull/908))
- 쿠키 필터를 구현합니다 ([#799](https://github.com/aio-libs/aiohttp/pull/799))
- 오류 페이지를 처리하는 미들웨어의 예제를 포함합니다 ([#909](https://github.com/aio-libs/aiohttp/pull/909))
- StaticFileMixin의 오류 처리를 수정합니다 ([#856](https://github.com/aio-libs/aiohttp/pull/856))
- 모의 요청 헬퍼를 추가합니다 ([#900](https://github.com/aio-libs/aiohttp/pull/900))
- 클래스 기반 View에서 ALLOW 응답 헤더가 비어 있는 문제를 수정합니다 ([#929](https://github.com/aio-libs/aiohttp/pull/929))
- 프록시 서버를 구현할 수 있도록 CONNECT 메서드를 따릅니다 ([#847](https://github.com/aio-libs/aiohttp/pull/847))
- pytest_plugin을 추가합니다 ([#914](https://github.com/aio-libs/aiohttp/pull/914))
- 자습서를 추가합니다
- 128개(“create_server” 함수의 기본값)가 넘는 동시 연결을 지원하기 위해 backlog 옵션을 추가합니다 ([#892](https://github.com/aio-libs/aiohttp/pull/892))
- 헤더 크기 제한을 설정할 수 있게 합니다 ([#912](https://github.com/aio-libs/aiohttp/pull/912))
- StaticRoute 디스패처에서 파일 전송 로직을 분리합니다 ([#901](https://github.com/aio-libs/aiohttp/pull/901))
- 사용 중단된 커넥터 옵션 share_cookies를 제거합니다 (하위 호환되지 않음)
- auth 매개변수로 튜플을 사용하는, 사용 중단된 지원을 제거합니다. 대신 aiohttp.BasicAuth를 사용하세요 (하위 호환되지 않음)
- 사용 중단된 request.payload 프로퍼티를 제거합니다. 대신 content를 사용하세요. (하위 호환되지 않음)
- 0.16보다 오래된 버전의 api 변경에 관한 모든 언급을 문서에서 제거합니다
- 기본 쿠키 저장소를 재정의할 수 있게 합니다 ([#963](https://github.com/aio-libs/aiohttp/pull/963))
- manylinux 휠 빌드를 추가합니다
- sendfile 사용을 위해 소켓을 복제(dup)합니다 ([#964](https://github.com/aio-libs/aiohttp/pull/964))

---

## 0.21.6 (05-05-2016)

- 리디렉션에서 초기 질의 매개변수를 제거합니다 ([#853](https://github.com/aio-libs/aiohttp/pull/853))

---

## 0.21.5 (03-22-2016)

- 명령줄 인수 파싱을 수정합니다 ([#797](https://github.com/aio-libs/aiohttp/pull/797))

---

## 0.21.4 (03-12-2016)

- ResourceAdapter를 수정합니다. 리소스가 일치하지 않으면 허용 목록에 메서드를 추가하지 않습니다 ([#826](https://github.com/aio-libs/aiohttp/pull/826))
- Resource를 수정합니다. 찾은 메서드를 반환되는 허용 메서드에 추가합니다

---

## 0.21.2 (02-16-2016)

- 정적 파일 라우트에서 ~/path 처리 지원이 깨졌던 회귀를 수정합니다 ([#782](https://github.com/aio-libs/aiohttp/pull/782))

---

## 0.21.1 (02-10-2016)

- 새 리소스 클래스를 공개합니다 ([#767](https://github.com/aio-libs/aiohttp/pull/767))
- router.resources() 뷰를 추가합니다
- 문서에서 명령줄 매개변수 이름을 수정합니다

---

## 0.21.0 (02-04-2016)

- on_shutdown 시그널을 도입합니다 ([#722](https://github.com/aio-libs/aiohttp/pull/722))
- 원시 입력 헤더를 구현합니다 ([#726](https://github.com/aio-libs/aiohttp/pull/726))
- web.run_app 유틸리티 함수를 구현합니다 ([#734](https://github.com/aio-libs/aiohttp/pull/734))
- on_cleanup 시그널을 도입합니다
- Application.finish() / Application.register_on_finish()를 사용 중단하고 on_cleanup을 권장합니다.
- 문서에서 단독으로 쓰는 aiohttp.request(), aiohttp.get() 및 관련 함수를 없앱니다 ([#729](https://github.com/aio-libs/aiohttp/pull/729))
- 단독으로 쓰는 aiohttp.request(), aiohttp.get() 및 관련 함수를 사용 중단합니다 ([#729](https://github.com/aio-libs/aiohttp/pull/729))
- keep-alive 지원을 리팩터링합니다 ([#737](https://github.com/aio-libs/aiohttp/pull/737))

  - HTTP 1.0에서 keepalive를 기본적으로 활성화합니다
  - HTTP 0.9에서는 비활성화합니다(그런데 0.9를 누가 신경 쓰나요?)
  - keepalive 연결의 경우

    > - HTTP 1.0에만 Connection: keep-alive를 보냅니다
    > - HTTP 1.1에는 Connection 헤더를 보내지 않습니다
  - keepalive가 아닌 연결의 경우

    > - HTTP 1.1에만 Connection: close를 보냅니다
    > - HTTP 1.0에는 Connection 헤더를 보내지 않습니다
- ClientSession 생성자에 version 매개변수를 추가하고, session.request()와 관련 메서드에서는 사용 중단합니다 ([#736](https://github.com/aio-libs/aiohttp/pull/736))
- 액세스 로그를 기본적으로 활성화합니다 ([#735](https://github.com/aio-libs/aiohttp/pull/735))
- app.router.register_route()를 사용 중단합니다(참고로 이 메서드는 의도적으로 문서화하지 않았습니다).
- app.router.named_routes()를 사용 중단하고 app.router.named_resources()를 권장합니다
- 이제 route.add_static이 pathlib.Path를 받습니다 ([#743](https://github.com/aio-libs/aiohttp/pull/743))
- 명령줄 지원을 추가합니다: $ python -m aiohttp.web package.main ([#740](https://github.com/aio-libs/aiohttp/pull/740))
- 문서에 FAQ 섹션이 추가되었습니다. 즐겁게 읽으시고 새 주제도 자유롭게 기여해 주세요
- ClientSession에 비동기 컨텍스트 관리자 지원을 추가합니다
- ClientResponse의 host, method, url 프로퍼티를 문서화합니다
- 클라이언트 API에서 CORK/NODELAY를 사용합니다 ([#748](https://github.com/aio-libs/aiohttp/pull/748))
- 이제 ClientSession.close와 Connector.close는 코루틴입니다
- ClientResponse.release()에서 예외가 발생하면 클라이언트 연결을 닫습니다
- content-length가 지정되지 않은 멀티파트 파트를 읽을 수 있게 합니다 ([#750](https://github.com/aio-libs/aiohttp/pull/750))
- gunicorn 워커에 unix 도메인 소켓 지원을 추가합니다 ([#470](https://github.com/aio-libs/aiohttp/pull/470))
- 기본 Expect 핸들러에 대한 테스트를 추가합니다 ([#601](https://github.com/aio-libs/aiohttp/pull/601))
- 첫 번째 데모 프로젝트를 추가합니다
- web.Request.json 메서드의 loader 키워드 인수 이름을 변경합니다. ([#646](https://github.com/aio-libs/aiohttp/pull/646))
- TCPConnector에 로컬 소켓 바인딩을 추가합니다 ([#678](https://github.com/aio-libs/aiohttp/pull/678))

---

## 0.20.2 (01-07-2016)

- 클래스 기반 뷰에서 await를 사용할 수 있게 합니다 ([#717](https://github.com/aio-libs/aiohttp/pull/717))
- wsgi 환경을 제대로 채우기 위해 주소 패밀리를 확인합니다 ([#718](https://github.com/aio-libs/aiohttp/pull/718))
- 헤더 처리의 메모리 누수를 수정합니다(Marco Paolini님께 감사드립니다) ([#723](https://github.com/aio-libs/aiohttp/pull/723)

—-)

## 0.20.1 (12-30-2015)

- Timeout 컨텍스트 관리자를 태스크 컨텍스트 밖에서 사용하면 RuntimeError를 발생시킵니다.
- stream.read_nowait에 바이트 수를 추가합니다 ([#700](https://github.com/aio-libs/aiohttp/pull/700))
- 사용할 수 있으면 wsgi.url_scheme에 X-FORWARDED-PROTO를 사용합니다

---

## 0.20.0 (12-28-2015)

- 웹 예외 목록을 확장하여 HTTPMisdirectedRequest, HTTPUpgradeRequired, HTTPPreconditionRequired, HTTPTooManyRequests, HTTPRequestHeaderFieldsTooLarge, HTTPVariantAlsoNegotiates, HTTPNotExtended, HTTPNetworkAuthenticationRequired 상태 코드를 추가합니다 ([#644](https://github.com/aio-libs/aiohttp/pull/644))
- WSGI 핸들러에서 AUTHORIZATION 헤더를 제거하지 않습니다 ([#649](https://github.com/aio-libs/aiohttp/pull/649))
- 인증을 사용하는 https 프록시에 대한 손상된 지원을 수정합니다 ([#617](https://github.com/aio-libs/aiohttp/pull/617))
- unix 소켓에서 수신 대기할 때 헤더에서 REMOTE_*와 SEVER_* http 변수를 가져옵니다 ([#654](https://github.com/aio-libs/aiohttp/pull/654))
- HTTP 308 지원을 추가합니다 ([#663](https://github.com/aio-libs/aiohttp/pull/663))
- 액세스 로그에 Tf 형식(요청을 처리하는 데 걸린 시간(초), %06f 형식)을 추가합니다 ([#669](https://github.com/aio-libs/aiohttp/pull/669))
- 1년 반 동안 사용 중단 상태였던 ClientResponse.read_and_close() 메서드를 제거합니다
- 청크 인코딩을 최적화합니다: 청크 인코딩된 데이터를 보낼 때 호출 3번 대신 시스템 호출 한 번을 사용합니다
- 네트워크 지연 시간과 처리량을 최적화하기 위해 TCP_CORK와 TCP_NODELAY를 사용합니다 ([#680](https://github.com/aio-libs/aiohttp/pull/680))
- 웹소켓 XOR 성능을 개선했습니다 ([#687](https://github.com/aio-libs/aiohttp/pull/687))
- Cookie 헤더에서 쿠키 속성을 보내지 않습니다 ([#613](https://github.com/aio-libs/aiohttp/pull/613))
- 대기 중인 호출을 묶기 위해 서버 타임아웃을 초 단위로 반올림합니다. 이로써 epoll.poll() 같은 폴러 시스템 호출의 양이 줄어듭니다. ([#702](https://github.com/aio-libs/aiohttp/pull/702))
- 웹소켓 핸드셰이크 오류가 발생하면 연결을 닫습니다 ([#703](https://github.com/aio-libs/aiohttp/pull/703))
- 클래스 기반 뷰를 구현합니다 ([#684](https://github.com/aio-libs/aiohttp/pull/684))
- ws_connect()에 *headers* 매개변수를 추가합니다 ([#709](https://github.com/aio-libs/aiohttp/pull/709))
- 사용되지 않는 함수 parse_remote_addr()을 제거합니다 ([#708](https://github.com/aio-libs/aiohttp/pull/708))
- 예외가 발생하면 세션을 닫습니다 ([#707](https://github.com/aio-libs/aiohttp/pull/707))
- WSServerHandshakeError에 http 코드와 헤더를 저장합니다 ([#706](https://github.com/aio-libs/aiohttp/pull/706))
- 일부 저수준 메시지 프로퍼티를 읽기 전용으로 만듭니다 ([#710](https://github.com/aio-libs/aiohttp/pull/710))

---

## 0.19.0 (11-25-2015)

- ParserBuffer의 메모리 누수 ([#579](https://github.com/aio-libs/aiohttp/pull/579))
- gunicorn 워커에서 gunicorn의 max_requests 설정을 지원합니다
- wsgi 환경 구성을 수정합니다 ([#573](https://github.com/aio-libs/aiohttp/pull/573))
- 액세스 로깅을 개선합니다 ([#572](https://github.com/aio-libs/aiohttp/pull/572))
- 저수준 서버에서 사용되지 않는 host와 port를 제거합니다 ([#586](https://github.com/aio-libs/aiohttp/pull/586))
- 서버 웹소켓에 Python 3.5 async for 구현을 추가합니다 ([#543](https://github.com/aio-libs/aiohttp/pull/543))
- 클라이언트 웹소켓에 Python 3.5 async for 구현을 추가합니다
- 클라이언트 웹소켓에 Python 3.5 async with 구현을 추가합니다
- web.Response 생성자에 charset 매개변수를 추가합니다 ([#593](https://github.com/aio-libs/aiohttp/pull/593))
- web.Response 생성자에 Content-Type 헤더와 content_type 또는 charset 매개변수를 함께 전달하는 것을 금지합니다
- web.Application과 web.Request의 복제를 금지합니다 ([#602](https://github.com/aio-libs/aiohttp/pull/602))
- ws_connect에서 Origin 헤더를 전달하는 옵션을 추가합니다 ([#607](https://github.com/aio-libs/aiohttp/pull/607))
- json_response 함수를 추가합니다 ([#592](https://github.com/aio-libs/aiohttp/pull/592))
- 동시 연결이 한도를 따르게 합니다 ([#581](https://github.com/aio-libs/aiohttp/pull/581))
- 리디렉션이 발생하면 응답 기록을 수집합니다 ([#614](https://github.com/aio-libs/aiohttp/pull/614))
- 요청에서 미리 압축된 데이터를 전달할 수 있게 합니다 ([#621](https://github.com/aio-libs/aiohttp/pull/621))
- UrlDispatcher.named_routes()를 통해 이름이 지정된 라우트를 노출합니다 ([#622](https://github.com/aio-libs/aiohttp/pull/622))
- 환경 변수 AIOHTTP_NOSENDFILE로 sendfile을 비활성화할 수 있게 합니다 ([#629](https://github.com/aio-libs/aiohttp/pull/629))
- 사용할 수 있으면 ensure_future를 사용합니다
- Content-Disposition의 매개변수를 항상 따옴표로 감쌉니다 ([#641](https://github.com/aio-libs/aiohttp/pull/641))
- 멀티파트 리더에서 async for를 지원합니다 ([#640](https://github.com/aio-libs/aiohttp/pull/640))
- Timeout 컨텍스트 관리자를 추가합니다 ([#611](https://github.com/aio-libs/aiohttp/pull/611))

---

## 0.18.4 (13-11-2015)

- 허용되는 문자에 대시를 추가하여 라우터 이름 규칙을 다시 완화합니다. 식별자, 대시, 점, 콜론을 포함할 수 있습니다

---

## 0.18.3 (25-10-2015)

- _RequestContextManager 헬퍼의 서식을 수정합니다 ([#590](https://github.com/aio-libs/aiohttp/pull/590))

---

## 0.18.2 (22-10-2015)

- OpenSSL < 1.0.0에서의 회귀를 수정합니다 ([#583](https://github.com/aio-libs/aiohttp/pull/583))

---

## 0.18.1 (20-10-2015)

- 라우터 이름 규칙을 완화합니다. 이제부터 점과 콜론을 포함할 수 있습니다

---

## 0.18.0 (19-10-2015)

- HTTP 오류 사유와 메시지로 errors.HttpProcessingError.message를 사용합니다 ([#459](https://github.com/aio-libs/aiohttp/pull/459))
- Cython화된 multidict를 조금 최적화합니다
- multidict와 multidict 뷰의 repr을 변경합니다
- 이제 ClientSession의 기본 헤더는 대소문자를 구분하지 않습니다
- url에서 ‘=’ 문자와 ‘wss://’ 스키마를 안전하게 처리합니다 ([#477](https://github.com/aio-libs/aiohttp/pull/477))
- 이제부터 ClientResponse.close()는 기본적으로 연결을 강제로 닫습니다 ([#479](https://github.com/aio-libs/aiohttp/pull/479))

  주의: 하위 호환되지 않는 변경입니다. 이전에는 .close(force=False)였습니다. 이 메서드에서 `force 매개변수를 사용하는 것은 사용 중단되었으므로 대신 .release()를 사용하세요.
- URL의 경로를 제대로 다시 인용합니다 ([#480](https://github.com/aio-libs/aiohttp/pull/480))
- 클라이언트 API에 skip_auto_headers 매개변수를 추가합니다 ([#486](https://github.com/aio-libs/aiohttp/pull/486))
- aiohttp.web.Request에서 URL 경로를 제대로 파싱합니다 ([#489](https://github.com/aio-libs/aiohttp/pull/489))
- 청크가 활성화되어 있는데 HTTP가 1.0이면 RuntimeError를 발생시킵니다 ([#488](https://github.com/aio-libs/aiohttp/pull/488))
- 클라이언트 API의 데이터 매개변수로 전달된 io.BytesIO를 처리할 때의 버그를 수정합니다 ([#500](https://github.com/aio-libs/aiohttp/pull/500))
- Content-Type 헤더의 자동 생성을 건너뜁니다 ([#507](https://github.com/aio-libs/aiohttp/pull/507))
- 정적 파일 처리에 sendfile 기능을 사용합니다 ([#503](https://github.com/aio-libs/aiohttp/pull/503))
- 이제 app.router.add_static의 기본 response_factory는 None이 아닌 StreamResponse입니다. 기본값을 지정하지 않으면 기능은 달라지지 않습니다.
- ClientResponse.message 어트리뷰트를 제거합니다. 이는 항상 구현 세부 사항이었습니다.
- HTTP 메시지 크기가 큰 경우의 속도와 특히 메모리에 맞게 스트림을 최적화했습니다 ([#496](https://github.com/aio-libs/aiohttp/pull/496))
- 쿠키를 삭제한 뒤 Max-Age 매개변수 없이 다시 설정할 때의 서버 쪽 쿠키 버그를 수정합니다.
- 클라이언트 API에서 리디렉션 URL의 앞뒤를 잘라 내지 않습니다 ([#499](https://github.com/aio-libs/aiohttp/pull/499))
- 액세스 로그 “D”의 정밀도를 밀리초까지 확장합니다 ([#527](https://github.com/aio-libs/aiohttp/pull/527))
- StreamResponse.start() 메서드를 사용 중단하고 StreamResponse.prepare() 코루틴을 권장합니다 ([#525](https://github.com/aio-libs/aiohttp/pull/525))

  .start()는 여전히 지원되지만, .start()로 시작한 응답은 응답 전송 준비를 위한 시그널을 호출하지 않습니다.
- StreamReader.__repr__를 추가합니다
- Python 3.3 지원을 중단합니다. 이제부터 필요한 최소 버전은 Python 3.4.1입니다 ([#541](https://github.com/aio-libs/aiohttp/pull/541))
- ClientSession.request()와 관련 메서드에 async with 지원을 추가합니다 ([#536](https://github.com/aio-libs/aiohttp/pull/536))
- 204와 304 응답에서 메시지 본문을 무시합니다 ([#505](https://github.com/aio-libs/aiohttp/pull/505))
- TCPConnector가 기본적으로 IPv4와 IPv6를 모두 처리합니다 ([#559](https://github.com/aio-libs/aiohttp/pull/559))
- urldispatcher에 .routes() 뷰를 추가합니다 ([#519](https://github.com/aio-libs/aiohttp/pull/519))
- 이제부터 라우트 이름은 유효한 식별자 이름이어야 합니다 ([#567](https://github.com/aio-libs/aiohttp/pull/567))
- 서버 시그널을 구현합니다 ([#562](https://github.com/aio-libs/aiohttp/pull/562))
- 1년 동안 사용 중단 상태였던 *files* 매개변수를 클라이언트 API에서 제거합니다.
- aiohttp 스트림에 async for 지원을 추가했습니다 ([#542](https://github.com/aio-libs/aiohttp/pull/542))

---

## 0.17.4 (09-29-2015)

- aiohttp.web.Request에서 URL 경로를 제대로 파싱합니다 ([#489](https://github.com/aio-libs/aiohttp/pull/489))
- 누락된 코루틴 데코레이터를 추가합니다. 이제 클라이언트 api가 await와 호환됩니다

---

## 0.17.3 (08-28-2015)

- 압축된 응답에서 Content-Length 헤더를 제거합니다 ([#450](https://github.com/aio-libs/aiohttp/pull/450))
- Python 3.5를 지원합니다
- 사용 중인 전송 목록의 성능을 개선합니다 ([#472](https://github.com/aio-libs/aiohttp/pull/472))
- 연결 풀링을 수정합니다 ([#473](https://github.com/aio-libs/aiohttp/pull/473))

---

## 0.17.2 (08-11-2015)

- data 인수를 빠뜨리지 않고 전달합니다 ([#462](https://github.com/aio-libs/aiohttp/pull/462))
- 멀티파트로 읽은 바이트 수를 수정합니다 ([#463](https://github.com/aio-libs/aiohttp/pull/463))

---

## 0.17.1 (08-10-2015)

- multidict와 임의의 abc.Mapping의 비교를 수정합니다

---

## 0.17.0 (08-04-2015)

- StaticRoute가 Last-Modified와 If-Modified-Since 헤더를 지원하게 합니다 ([#386](https://github.com/aio-libs/aiohttp/pull/386))
- Request.if_modified_since와 Stream.Response.last_modified 프로퍼티를 추가합니다
- 청크 응답을 쓸 때의 deflate 압축을 수정합니다 ([#395](https://github.com/aio-libs/aiohttp/pull/395))
- 이제 POST 메서드에서 리디렉션된 뒤 Request`의 content-length 헤더가 지워집니다 ([#391](https://github.com/aio-libs/aiohttp/pull/391))
- 서버가 HTTP가 아닌 콘텐츠를 받으면 400을 반환합니다 ([#405](https://github.com/aio-libs/aiohttp/pull/405))
- aiohttp 클라이언트의 keep-alive 지원을 수정합니다 ([#406](https://github.com/aio-libs/aiohttp/pull/406))
- 고수준 서버 응답 인터페이스에서 gzip 압축을 허용합니다 ([#403](https://github.com/aio-libs/aiohttp/pull/403))
- TCPConnector.resolve와 관련 항목의 이름을 dns_cache로 변경합니다 ([#415](https://github.com/aio-libs/aiohttp/pull/415))
- Make UrlDispatcher ignore quoted characters during url matching ([#414](https://github.com/aio-libs/aiohttp/pull/414))
  Backward-compatibility warning: this may change the url matched by
  your queries if they send quoted character (like %2F for /) ([#414](https://github.com/aio-libs/aiohttp/pull/414))
- 선택적 cchardet 가속기가 있으면 사용합니다 ([#418](https://github.com/aio-libs/aiohttp/pull/418))
- loop가 설정되지 않았으면 ClientSession에서 Connector의 루프를 빌려 씁니다
- 세션을 닫기 위한 컨텍스트 관리자 지원을 ClientSession에 추가합니다.
- 최상위 get(), post(), put(), head(), delete(), options(), patch() 코루틴을 추가합니다.
- 클라이언트 API의 IPv6 지원을 수정합니다 ([#425](https://github.com/aio-libs/aiohttp/pull/425))
- 프록시 커넥터를 통해 SSL 컨텍스트를 전달합니다 ([#421](https://github.com/aio-libs/aiohttp/pull/421))
- add_route의 경로는 슬래시로 시작해야 한다는 규칙을 만듭니다
- 닫힌 이벤트 루프에서는 저수준 서버가 요청 마무리를 처리하지 않습니다
- 여러 파일이 같은 키로 업로드되어도 데이터를 덮어쓰지 않습니다 ([#433](https://github.com/aio-libs/aiohttp/pull/433))
- 멀티파트 페이로드의 형식이 잘못되었다는 거짓 단언을 피하기 위해, multipart.BodyPartReader.read_chunk가 필요한 데이터를 모두 읽도록 보장합니다
- 204, 205, 304 http 예외에는 본문을 보내지 않습니다 ([#442](https://github.com/aio-libs/aiohttp/pull/442))
- MSVC를 찾을 수 없으면 Cython 컴파일을 올바르게 건너뜁니다 ([#453](https://github.com/aio-libs/aiohttp/pull/453))
- StaticRoute에 응답 팩토리를 추가합니다 ([#456](https://github.com/aio-libs/aiohttp/pull/456))
- multipart.BodyPartReader에 뒤따르는 CRLF를 덧붙이지 않습니다 ([#454](https://github.com/aio-libs/aiohttp/pull/454))

---

## 0.16.6 (07-15-2015)

- vcvarsall.bat을 찾을 수 없으면 Windows에서 컴파일을 건너뜁니다 ([#438](https://github.com/aio-libs/aiohttp/pull/438))

---

## 0.16.5 (06-13-2015)

- _multidict에서 모든 컴프리헨션과 yield 사용을 없앱니다 ([#410](https://github.com/aio-libs/aiohttp/pull/410))

---

## 0.16.4 (06-13-2015)

- (Cython화된 버전의) multidict __repr__에서 현재 예외를 지우지 않습니다 ([#410](https://github.com/aio-libs/aiohttp/pull/410))

---

## 0.16.3 (05-30-2015)

- 디렉터리 순회 공격에 대한 StaticRoute의 취약점을 수정합니다 ([#380](https://github.com/aio-libs/aiohttp/pull/380))

---

## 0.16.2 (05-27-2015)

- __del__ 사용에 필요한 python 버전을 갱신합니다. 실제로는 3.4.0이 아니라 3.4.1입니다
- loop.is_closed() 메서드를 호출하기 전에 그 존재 여부를 확인하는 검사를 추가합니다 ([#378](https://github.com/aio-libs/aiohttp/pull/378))

---

## 0.16.1 (05-27-2015)

- 정적 파일 처리의 회귀를 수정합니다 ([#377](https://github.com/aio-libs/aiohttp/pull/377))

---

## 0.16.0 (05-26-2015)

- 취소 후 대기자 퓨처의 설정을 해제합니다 ([#363](https://github.com/aio-libs/aiohttp/pull/363))
- 질의 매개변수로 요청 url을 갱신합니다 ([#372](https://github.com/aio-libs/aiohttp/pull/372))
- MD5, SHA1 또는 SHA256 다이제스트로 SSL 인증서를 검증할 수 있도록 TCPConnector의 새 fingerprint 매개변수를 지원합니다 ([#366](https://github.com/aio-libs/aiohttp/pull/366))
- 필드 값이 바이너리이고 전송 인코딩이 지정되지 않았으면 업로드된 파일 이름을 설정합니다 ([#349](https://github.com/aio-libs/aiohttp/pull/349))
- ClientSession.close() 메서드를 구현합니다
- 읽기 전용 프로퍼티 connector.closed를 구현합니다
- 읽기 전용 프로퍼티 ClientSession.closed를 구현합니다
- 읽기 전용 프로퍼티 ClientSession.connector를 구현합니다
- ClientSession.detach 메서드를 구현합니다
- 클라이언트 쪽 객체인 세션, 커넥터, 연결, 요청, 응답에 __del__을 추가합니다.
- 커넥터의 연결 정리를 리팩터링합니다 ([#357](https://github.com/aio-libs/aiohttp/pull/357))
- 커넥터 생성자에 limit 매개변수를 추가합니다 ([#358](https://github.com/aio-libs/aiohttp/pull/358))
- request.has_body 프로퍼티를 추가합니다 ([#364](https://github.com/aio-libs/aiohttp/pull/364))
- ws_connect()에 response_class 매개변수를 추가합니다 ([#367](https://github.com/aio-libs/aiohttp/pull/367))
- 이제부터 ProxyConnector는 기본적으로 keep-alive 요청을 지원하지 않습니다 ([#368](https://github.com/aio-libs/aiohttp/pull/368))
- connector.force_close 프로퍼티를 추가합니다
- ClientSession에 ws_connect를 추가합니다 ([#374](https://github.com/aio-libs/aiohttp/pull/374))
- router.add_static()에서 선택적 chunk_size 매개변수를 지원합니다

---

## 0.15.3 (04-22-2015)

- 정상 종료 처리를 수정합니다
- 찾을 수 없거나 허용되지 않는 라우트에 대한 Expect 헤더 처리를 수정합니다 ([#340](https://github.com/aio-libs/aiohttp/pull/340))

---

## 0.15.2 (04-19-2015)

- 흐름 제어 하위 시스템 리팩터링
- HTTP 서버 성능 최적화
- *로 모든 요청 메서드와 일치시킬 수 있게 합니다
- 전송에서 drain을 명시적으로 호출합니다 ([#316](https://github.com/aio-libs/aiohttp/pull/316))
- chardet 모듈 의존성을 필수로 만듭니다 ([#318](https://github.com/aio-libs/aiohttp/pull/318))
- HTTP 1.0에서 keep-alive를 지원합니다 ([#325](https://github.com/aio-libs/aiohttp/pull/325))
- 업로드 중 단일 파일을 청크로 나누지 않습니다 ([#327](https://github.com/aio-libs/aiohttp/pull/327))
- 쿠키 저장과 기본 헤더를 위한 ClientSession 객체를 추가합니다 ([#328](https://github.com/aio-libs/aiohttp/pull/328))
- HTTP 서버 핸들러에 keep_alive_on 인수를 추가합니다.

---

## 0.15.1 (03-31-2015)

- Autobahn Testsuite 테스트를 통과합니다
- 웹소켓 조각화를 수정했습니다
- 웹소켓 닫기 절차를 수정했습니다
- 파서 버퍼 한도를 수정했습니다
- WebSocketResponse 생성자에 timeout 매개변수를 추가했습니다
- WebSocketResponse.close_code 어트리뷰트를 추가했습니다

---

## 0.15.0 (03-27-2015)

- 클라이언트 웹소켓 지원
- 새로운 멀티파트 시스템 ([#273](https://github.com/aio-libs/aiohttp/pull/273))
- “Except” 헤더 지원 ([#287](https://github.com/aio-libs/aiohttp/pull/287)) ([#267](https://github.com/aio-libs/aiohttp/pull/267))
- post 요청에 기본 Content-Type을 설정합니다 ([#184](https://github.com/aio-libs/aiohttp/pull/184))
- 정규식과 뒤에 붙는 슬래시가 있는 동적 라우트를 구성할 때의 문제를 수정합니다 ([#266](https://github.com/aio-libs/aiohttp/pull/266))
- web.Request에 repr을 추가합니다
- web.Response에 repr을 추가합니다
- NotFound와 NotAllowed 일치 정보에 repr을 추가합니다
- web.Application에 repr을 추가합니다
- UrlMappingMatchInfo에 repr을 추가합니다 ([#217](https://github.com/aio-libs/aiohttp/pull/217))
- Gunicorn 19.2.x 호환성

---

## 0.14.4 (01-29-2015)

- 정규식 부분이 있는 url을 구성하는 동안 오류가 발생하는 문제를 수정합니다 ([#264](https://github.com/aio-libs/aiohttp/pull/264))

---

## 0.14.3 (01-28-2015)

- 쿠키에 기본적으로 path=’/’를 사용합니다 ([#261](https://github.com/aio-libs/aiohttp/pull/261))

---

## 0.14.2 (01-23-2015)

- BaseConnector의 연결 누수 ([#253](https://github.com/aio-libs/aiohttp/pull/253))
- 웹소켓 리더의 예외를 무시하지 않습니다 ([#255](https://github.com/aio-libs/aiohttp/pull/255))
- web.Request의 read, text, json 결과를 기억해 둡니다 ([#250](https://github.com/aio-libs/aiohttp/pull/250))

---

## 0.14.1 (01-15-2015)

- HttpMessage._add_default_headers가 기존 헤더를 덮어쓰지 않습니다 ([#216](https://github.com/aio-libs/aiohttp/pull/216))
- 패키지 수준에서 multidict 클래스를 노출합니다
- aiohttp.web.WebSocketResponse를 추가합니다
- RFC 6455에 따라 웹소켓 하위 프로토콜의 선호 순서는 서버가 아닌 클라이언트가 제공합니다
- 웹소켓의 ping과 pong이 선택적 message 매개변수를 받습니다
- multidict 뷰는 더 이상 getall 매개변수를 받지 않으며, 어차피 전체 본문을 반환합니다.
- multidict에 선택적 Cython 최적화가 있으며, Cython화된 버전의 multidict는 순수 Python보다 약 5배 빠릅니다.
- multidict.getall()은 tuple이 아니라 list를 반환합니다.
- 하위 호환되지 않는 변경: 이제 가변 multidict 두 개(MultiDict, CIMultiDict)와 불변 multidict 프록시 두 개(MultiDictProxy와 CIMultiDictProxy)가 있습니다. 참고로 이전 버전의 multidict는 공개 API의 일부가 아니었습니다.
- Not Allowed와 Not Found를 미들웨어 처리 과정으로 넘기도록 라우터 리팩터링
- ConnectionError를 aiohttp.DisconnectedError로 변환하고, 웹 핸들러에서 발생한 ConnectionError 예외를 무시하지 않습니다.
- Response 클래스에서 홉 헤더를 제거합니다. wsgi 응답은 여전히 홉 헤더를 사용합니다.
- 원시 청크 인코딩 응답을 보낼 수 있게 합니다.
- 출력 바이트 스트림을 청크 인코딩으로 인코딩할 수 있게 합니다.
- 출력 바이트 스트림을 deflate 인코딩으로 압축할 수 있게 합니다.
- 이제 서버의 keepalive 타임아웃은 75초입니다. 이전에는 기본적으로 keepalive를 사용하지 않았습니다.
- Application은 더 이상 **kwargs를 받지 않습니다 (([#243](https://github.com/aio-libs/aiohttp/pull/243))).
- 미들웨어에 요청별 저장소를 제공하기 위해 이제 Request가 dict를 상속합니다 (([#242](https://github.com/aio-libs/aiohttp/pull/242))).

---

## 0.13.1 (12-31-2014)

- aiohttp.web.StreamResponse.started 프로퍼티를 추가합니다 ([#213](https://github.com/aio-libs/aiohttp/pull/213))
- ServerHttpProtocol.handle_error에서 트레이스백 텍스트를 HTML 이스케이프합니다
- 오류가 발생하면 aiohttp.web.RequestHandler.handle_request에서 핸들러와 미들웨어를 언급합니다 (([#218](https://github.com/aio-libs/aiohttp/pull/218)))

---

## 0.13.0 (12-29-2014)

- StreamResponse.charset은 할당할 때 값을 소문자로 변환합니다.
- ClientRequestError를 발생시킬 때 예외를 연쇄시킵니다.
- 라우트 변수에서 사용자 지정 정규식을 지원합니다 ([#204](https://github.com/aio-libs/aiohttp/pull/204))
- 정상 종료를 수정하고, 연결을 닫을 때 keep-alive를 비활성화합니다.
- 일부 서버가 utf-8 인코딩으로 헤더를 보내므로 HTTP 메시지를 utf-8 인코딩으로 디코딩합니다 ([#207](https://github.com/aio-libs/aiohttp/pull/207))
- aiohtt.web 미들웨어를 지원합니다 ([#209](https://github.com/aio-libs/aiohttp/pull/209))
- TCPConnector에 ssl_context를 추가합니다 ([#206](https://github.com/aio-libs/aiohttp/pull/206))

---

## 0.12.0 (12-12-2014)

- 하위 호환되지 않는 방식으로 aiohttp.web을 대대적으로 리팩터링합니다. 죄송하지만 꼭 필요한 작업입니다.
- UrlDispatcher.add_route()에서 aiohttp.web 핸들러를 자동으로 코루틴으로 강제 변환합니다 ([#186](https://github.com/aio-libs/aiohttp/pull/186))
- Request.POST() 함수의 이름을 Request.post()로 변경합니다
- POST 어트리뷰트를 추가했습니다
- 응답 처리 리팩터링: 생성자가 더 이상 Request 인스턴스를 받지 않습니다.
- 마무리 콜백에 애플리케이션 인스턴스를 전달합니다
- 예외 리팩터링
- aiohttp.web.Request에서 질의 문자열의 인용을 해제하지 않습니다
- RequestHandle.handle_request()에서 페이로드에 동시에 접근하는 문제를 수정합니다
- aiohttp.web에 액세스 로깅을 추가합니다
- aiohttp.web용 Gunicorn 워커
- 사용 중단된 AsyncGunicornWorker를 제거했습니다
- 사용 중단된 HttpClient를 제거했습니다

---

## 0.11.0 (11-29-2014)

- aiohttp.web.UrlDispatcher에서 이름이 지정된 라우트를 지원합니다 ([#179](https://github.com/aio-libs/aiohttp/pull/179))
- 웹소켓 하위 프로토콜이 명세를 준수하게 합니다 ([#181](https://github.com/aio-libs/aiohttp/pull/181))

---

## 0.10.2 (11-19-2014)

- wsgi.py에서 environ[‘PATH_INFO’]의 인용을 해제하지 않습니다 ([#177](https://github.com/aio-libs/aiohttp/pull/177))

---

## 0.10.1 (11-17-2014)

- 이제 aiohttp.web.HTTPException과 그 하위 클래스가 404: NotFound 같은 문자열로 응답 본문을 채웁니다
- multidict의 __iter__를 수정합니다. 이 메서드는 (key, value) 쌍이 아니라 키를 순회해야 합니다.

---

## 0.10.0 (11-13-2014)

- 고수준 HTTP 서버 지원을 위해 aiohttp.web 하위 패키지를 추가합니다.
- aiohttp.protocol.Response 생성자에 선택적 매개변수 *reason*을 추가합니다.
- 콘텐츠 타입 없이 파일을 보낼 때의 aiohttp.client 버그를 수정합니다.
- 서버 응답 사이에 연결이 닫혔을 때의 오류 텍스트를 ‘Can not read status line’에서 명시적인 ‘Connection closed by server’로 변경합니다
- 커넥터에서 닫힌 연결을 제거합니다 ([#173](https://github.com/aio-libs/aiohttp/pull/173))
- .closing()에서 server.transport를 None으로 설정합니다 ([#172](https://github.com/aio-libs/aiohttp/pull/172))

---

## 0.9.3 (10-30-2014)

- asyncio 3.4.1+와의 호환성을 수정합니다 ([#170](https://github.com/aio-libs/aiohttp/pull/170))

---

## 0.9.2 (10-16-2014)

- 리디렉션 처리를 개선합니다 ([#157](https://github.com/aio-libs/aiohttp/pull/157))
- 원시 파일을 있는 그대로 보냅니다 ([#153](https://github.com/aio-libs/aiohttp/pull/153))
- 더 나은 웹소켓 지원 ([#150](https://github.com/aio-libs/aiohttp/pull/150))

---

## 0.9.1 (08-30-2014)

- 클라이언트 요청의 params와 data에 MultiDict 지원을 추가했습니다 ([#114](https://github.com/aio-libs/aiohttp/pull/114)).
- IncompleteRead 예외의 매개변수 타입을 수정했습니다 ([#118](https://github.com/aio-libs/aiohttp/pull/118)).
- 헤더 이름과 값이 ASCII일 것을 엄격하게 요구합니다 ([#137](https://github.com/aio-libs/aiohttp/pull/137))
- ProxyConnector에서 포트를 유지합니다 ([#128](https://github.com/aio-libs/aiohttp/pull/128)).
- Python 3.4.1 호환성 ([#131](https://github.com/aio-libs/aiohttp/pull/131)).

---

## 0.9.0 (07-08-2014)

- 더 나은 클라이언트 기본 인증 지원 ([#112](https://github.com/aio-libs/aiohttp/pull/112)).
- HttpRequestParser의 잘못된 줄 분리를 수정했습니다 ([#97](https://github.com/aio-libs/aiohttp/pull/97)).
- 요청 데이터로 StreamReader와 DataQueue를 지원합니다.
- 클라이언트 파일 처리 리팩터링 ([#20](https://github.com/aio-libs/aiohttp/pull/20)).
- 하위 호환되지 않음: 요청 페이로드의 DataQueue를 StreamReader로 교체합니다 ([#87](https://github.com/aio-libs/aiohttp/pull/87)).

---

## 0.8.4 (07-04-2014)

- ProxyConnector의 인증 매개변수를 변경합니다.

---

## 0.8.3 (07-03-2014)

- TCPConnector 프로퍼티를 공개합니다: verify_ssl, family, resolve, resolved_hosts.
- HEAD 응답의 메시지 본문을 파싱하지 않습니다.
- 클라이언트 응답 디코딩을 리팩터링합니다.

---

## 0.8.2 (06-22-2014)

- ProxyConnector.proxy를 불변 프로퍼티로 만듭니다.
- UnixConnector.path를 불변 프로퍼티로 만듭니다.
- 암시적 커넥터를 사용하는 aiohttp.request()의 리소스 누수를 수정합니다.
- Connector의 reuse_timeout 이름을 keepalive_timeout으로 변경합니다.

---

## 0.8.1 (06-18-2014)

- 서버 요청/응답 헤더에 대소문자를 구분하지 않는 multidict를 사용합니다.
- MultiDict.getall()이 기본값을 받습니다.
- 서버의 ConnectionError를 잡습니다.
- aiohttp.request의 header 인수로 MultiDict(및 파생) 인스턴스를 허용합니다.
- 프록시 ‘CONNECT’ 지원.

---

## 0.8.0 (06-06-2014)

- HTTP 헤더의 utf-8 값 지원을 추가합니다
- HttpResponse 대신 사용자 지정 응답 클래스를 사용할 수 있게 합니다
- 클라이언트 요청 헤더에 MultiDict를 사용합니다
- 서버 요청/응답 헤더에 MultiDict를 사용합니다
- ClientResponse.headers 어트리뷰트에 응답 헤더를 저장합니다
- aiohttp.client API에서 timeout 매개변수를 없앱니다
- 예외 리팩터링

---

## 0.7.3 (05-20-2014)

- 간단한 HTTP 프록시 지원.

---

## 0.7.2 (05-14-2014)

- __del__ 메서드를 없앱니다
- 경고 레코드를 로깅하는 대신 ResourceWarning을 사용합니다.

---

## 0.7.1 (04-28-2014)

- 클라이언트 요청 url의 인용을 해제하지 않습니다.
- 전송 drain에서 여러 대기자를 허용합니다.
- 예외가 발생하면 클라이언트 연결을 풀에 반환하지 않습니다.
- SocketConnector의 이름을 TCPConnector로, UnixSocketConnector의 이름을 UnixConnector로 변경합니다.

---

## 0.7.0 (04-16-2014)

- 연결 흐름 제어.
- HTTP 클라이언트 세션/연결 풀 리팩터링.
- 잘못된 서버 요청에 대한 더 나은 처리.

---

## 0.6.5 (03-29-2014)

- 클라이언트 세션 재사용 타임아웃을 추가했습니다.
- 더 나은 클라이언트 요청 취소 지원.
- 콘텐츠 길이가 없는 응답을 더 잘 처리합니다.
- HttpClient의 verify_ssl 매개변수 지원을 추가했습니다.

---

## 0.6.4 (02-27-2014)

- put과 post 요청에 대해서만 content-length 누락 경고를 로깅합니다.

---

## 0.6.3 (02-27-2014)

- 더 나은 서버 종료 지원.
- content-length가 정의되지 않았으면 EOF까지 응답 본문을 읽습니다 ([#14](https://github.com/aio-libs/aiohttp/pull/14))

---

## 0.6.2 (02-18-2014)

- allowed_methods의 끝에 붙는 문자를 수정합니다.
- 첫 번째 요청에 대해 느린 요청 타이머를 시작합니다.

---

## 0.6.1 (02-17-2014)

- 유틸리티 메서드 HttpResponse.read_and_close()를 추가했습니다
- 느린 요청 타임아웃을 추가했습니다.
- 사용할 수 있으면 소켓 SO_KEEPALIVE를 활성화합니다.

---

## 0.6.0 (02-12-2014)

- 프로세스 종료에 대한 더 나은 처리.

---

## 0.5.0 (01-29-2014)

- 사용자 지정 HttpRequest 클라이언트 클래스를 사용할 수 있게 합니다.
- 비동기 워커에 gunicorn의 keepalive 설정을 사용합니다.
- 누수된 응답을 로깅합니다.
- python 3.4 호환성

---

## 0.4.4 (11-15-2013)

- asyncio에 추가 정보를 전달하는 방법이 명확하지 않으므로 AF_INET 패밀리만 해석합니다.

---

## 0.4.3 (11-15-2013)

- HttpResponse.wait_for_close()로 요청의 완료를 기다릴 수 있게 합니다

---

## 0.4.2 (11-14-2013)

- 클라이언트 요청 스트림의 예외를 처리합니다.
- 클라이언트 요청마다 호스트를 해석하지 않도록 합니다.

---

## 0.4.1 (11-12-2013)

- expect: 100-continue 헤더에 대한 클라이언트 지원을 추가했습니다.

---

## 0.4 (11-06-2013)

- 사용자 지정 wsgi 애플리케이션 닫기 절차를 추가했습니다
- HttpClient의 동시 호스트 실패를 수정했습니다

---

## 0.3 (11-04-2013)

- PortMapperWorker를 추가했습니다
- HttpClient를 추가했습니다
- HTTP 클라이언트에 TCP 연결 타임아웃을 추가했습니다
- 더 나은 클라이언트 연결 오류 처리
- 프로세스 종료를 정상적으로 처리합니다

---

## 0.2

- 패키징을 수정합니다
