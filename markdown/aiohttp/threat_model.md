<!-- 원문: https://docs.aiohttp.org/en/stable/threat_model.html | aiohttp 3.14.5 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 위협 모델

이 문서는 [aiohttp](https://github.com/aio-libs/aiohttp) 라이브러리에 대한 STRIDE 기반 위협 모델입니다. 이 문서는 계속 갱신되는 문서로, (a) 코드베이스에 내재된 암묵적인 보안 가정을 명시적으로 드러내고, (b) 각 하위 시스템에 대해 알려진 위협 유형을 목록화하며, (c) 기존 완화 조치와 권장 완화 조치를 기록하는 것을 목적으로 합니다.

일부 완화 조치는 aiohttp 위에 구축된 애플리케이션 코드에서 이루어질 것으로 기대됩니다. aiohttp 유지 관리자가 아닌 애플리케이션 작성자를 대상으로 하는 권장 사항에는 책임을 명확히 하기 위해 앞에 **사용자:** 를 붙입니다.

---

## 1. Library Overview

**aiohttp**는 `asyncio` 기반의 Python용 HTTP 클라이언트/서버 프레임워크입니다. 다음을 제공합니다.

- 라우팅, 미들웨어, 웹소켓 지원, 정적 파일 제공, Gunicorn 워커를 포함하는 **HTTP/1.1 서버**(`aiohttp.web`).
- 연결 풀링, TLS, 프록시 지원, 리디렉션, 쿠키 처리, 웹소켓을 포함하는 **HTTP/1.1 클라이언트**(`aiohttp.ClientSession`).
- 공유되는 **와이어 프로토콜 코드**: HTTP/1 파서(함께 포함된 [llhttp](https://github.com/nodejs/llhttp)를 Cython으로 감싼 것이며, 순수 Python 대체 구현이 있음), HTTP 라이터, 웹소켓 프레이밍, 멀티파트, 압축.

주요 공개 API(일부만 나열):

| 표면 | 진입점 |
| --- | --- |
| 서버 | `aiohttp.web.Application`, `web.RouteTableDef`, `web.run_app`, `web.AppRunner`, `web.WebSocketResponse`, `web.FileResponse` |
| 클라이언트 | `aiohttp.ClientSession`, `aiohttp.TCPConnector`, `aiohttp.ClientResponse`, `aiohttp.UploadTracker`, `aiohttp.WSMessage`, `aiohttp.BasicAuth` |
| 공유 | `aiohttp.MultipartReader`/`MultipartWriter`, `aiohttp.CookieJar`, `aiohttp.TraceConfig`, `aiohttp.resolver.AsyncResolver` |

---

## 2. Methodology

우리는 [STRIDE](https://en.wikipedia.org/wiki/STRIDE_model)를 사용합니다.

- **S**poofing(위장): 신원(호스트, 사용자, 상대, 의존성)을 사칭하는 것.
- **T**ampering(변조): 전송 중이거나 저장된 데이터 또는 코드를 수정하는 것.
- **R**epudiation(부인): 어떤 행위가 일어났음을 부인하는 것.
- **I**nformation Disclosure(정보 노출): 기밀 데이터를 유출하는 것.
- **D**enial of Service(서비스 거부): CPU, 메모리, 소켓, 파일 디스크립터를 고갈시키는 것.
- **E**levation of Privilege(권한 상승): 의도하지 않은 접근 권한을 얻는 것.

위험은 유지 관리자가 판단한 가능성과 영향의 대략적인 곱을 기준으로 **높음 / 중간 / 낮음**으로 등급을 매깁니다. 완화 조치는 **기존**(코드베이스에 이미 구현됨)과 **권장**(아직 구현되지 않았거나 일부만 구현됨)으로 나뉩니다.

---

## 3. Overall Assets

이러한 공통 자산은 대부분의 섹션에 적용됩니다. 개별 섹션에는 해당 섹션에 고유한 자산만 나열합니다.

1. **공개 API 동작의 무결성**: 함수가 호출자가 기대하는 것을 반환하며 프로토콜 손상(요청 스머글링, 응답 분할, 프레이밍 비동기화)을 일으키지 않습니다.
2. **전송 중인 데이터의 기밀성**: TLS 처리, 헤더 값, 쿠키, 요청/응답 본문이 연결 간, 세션 간 또는 로그 출력 대상으로 유출되지 않습니다.
3. **호스트 애플리케이션의 가용성**: 악의적이거나 형식이 잘못된 입력이 들어와도 aiohttp가 호스트 프로세스에서 비정상 종료되거나, 교착 상태에 빠지거나, CPU/메모리/FD를 고갈시키지 않습니다.
4. **호스트 애플리케이션의 보안**: aiohttp가 자신을 포함하는 애플리케이션에 대한 공격(SSRF, 파일 노출, 코드 실행, 역직렬화를 통한 권한 상승 등)의 경로가 되지 않습니다.
5. **평판 및 공급망 무결성**: PyPI에 릴리스된 산출물은 유지 관리자가 빌드하고 서명한 것이고, GitHub의 소스는 산출물과 일치하며, 함께 포함된 llhttp는 업스트림과 일치하고, CI/CD 비밀 정보는 노출되지 않습니다.

---

## 4. High-Level System Diagram

![다이어그램](../assets/mermaid/c167ac079bc6.svg)

---

## 5. Scope

위협 표면은 19개 섹션으로 나뉩니다. 각각은 아래의 해당 하위 섹션에서 모델링합니다.

1. [HTTP/1 파서](#http-1-parser)
2. [HTTP/1 라이터](#http-1-writer)
3. [웹소켓 프레이밍 및 메시지별 deflate](#websocket-framing-per-message-deflate)
4. [멀티파트 파싱 및 인코딩](#54-multipart-parsing--encoding)
5. [압축 코덱](#55-compression-codecs)
6. [스트림 및 페이로드](#56-streams--payloads)
7. [서버 연결 수명 주기](#57-server-connection-lifecycle)
8. [서버 라우팅 및 미들웨어](#58-server-routing--middleware)
9. [서버 요청/응답 객체](#59-server-requestresponse-objects)
10. [서버 정적 파일 제공](#510-server-static-file-serving)
11. [서버 쪽 웹소켓 핸들러](#511-server-side-websocket-handler)
12. [클라이언트 API 및 요청 수명 주기](#512-client-api--request-lifecycle)
13. [커넥터 / TLS / 프록시 / 풀링](#513-connector--tls--proxy--pooling)
14. [클라이언트 쪽 웹소켓](#514-client-side-websocket)
15. [클라이언트 인증 미들웨어](#515-client-auth-middlewares)
16. [쿠키 처리](#516-cookie-handling)
17. [DNS 해석](#517-dns-resolution)
18. [추적 및 URL/헤더 헬퍼](#518-tracing--urlheader-helpers)
19. [빌드 및 릴리스 공급망](#519-build--release-supply-chain)

---

### 5.1. HTTP/1 파서

**범위.** HTTP/1.0 및 HTTP/1.1 요청 메시지와 응답 메시지의 파싱(요청/상태 줄, 헤더 블록, 청크 전송 인코딩, content-length 프레이밍, 트레일러), 그리고 파싱된 값이 라이브러리의 나머지 부분으로 흘러 들어가는 표면을 다룹니다. 여기서 다루지 않는 범위: 웹소켓 프레이밍([§5.3](#websocket-framing-per-message-deflate)), 멀티파트 본문([§5.4](#54-multipart-parsing--encoding)), 압축([§5.5](#55-compression-codecs)), HTTP 라이터 쪽 프레이밍([§5.2](#http-1-writer)).

**다루는 구성 요소.**

- `aiohttp/_http_parser.pyx`: 함께 포함된 llhttp를 감싸는 Cython 래퍼이며, CPython 빌드의 기본값입니다.
- `aiohttp/_cparser.pxd`: llhttp용 Cython 선언입니다.
- `aiohttp/http_parser.py`: 대체 구현으로(그리고 `AIOHTTP_NO_EXTENSIONS=1`일 때의 표준 구현으로) 사용되는 순수 Python `HttpRequestParser` / `HttpResponseParser`입니다.
- `aiohttp/_find_header.pxd` / `aiohttp/_find_header.h`: 헤더 이름 인터닝입니다.
- `aiohttp/http_exceptions.py` — `BadHttpMessage`, `BadHttpMethod`,
  `BadStatusLine`, `LineTooLong`, `InvalidHeader`, `TransferEncodingError`,
  `ContentLengthError`.
- `vendor/llhttp/`: 함께 포함된 업스트림 파서, 버전 `9.3.1`(`vendor/llhttp/package.json` 참고). `make generate-llhttp`로 생성됩니다.

**선택.** `aiohttp/http_parser.py` 맨 아래의 조건부 재임포트는 `_http_parser`가 성공적으로 임포트되고 `AIOHTTP_NO_EXTENSIONS`가 설정되어 있지 않으면 공개 이름을 Cython 파서로 다시 바인딩합니다. 혼합 모드는 없습니다. 요청 파서와 응답 파서가 모두 같은 백엔드에서 오므로, 요청은 Cython이고 응답은 순수 Python인 식의 일관되지 않은 구성은 지원되는 빌드에서 발생할 수 없습니다.

**신뢰 경계와 데이터 흐름.**

![다이어그램](../assets/mermaid/9e166993ac93.svg)

파서는 소켓에서 도착하는 모든 바이트에 대해, 어떤 인증보다도 먼저 호출됩니다. **`feed_data`에 들어가는 모든 것은** 서버 측에서는 **공격자가 제어하고** 클라이언트 측에서는 **업스트림이 제어합니다**(프록시, 업스트림 서비스, 클라이언트를 통해 도달하는 악의적인 오리진). 그 출력(`RawRequestMessage` / `RawResponseMessage`, 원시 헤더 튜플, `StreamReader`로 들어가는 본문 청크)은 각각 `web_protocol.RequestHandler`와 `client_proto.ResponseHandler`로 전달됩니다.

**파서 출력에 관한 신뢰 가정:**

- 헤더 이름은 토큰 정규식으로 유효성을 검사합니다. 값은 `lstrip`/`rstrip`과 CR/LF/NUL 거부 외에는 정규화하지 않습니다.
- 헤더 값은 `surrogateescape`를 사용해 `utf-8`로 디코딩되므로, UTF-8이 아닌 바이트가 *보존되며* 다운스트림 코드가 이를 다시 내보내면 *네트워크로 그대로 되돌아갈 수 있습니다*. 파서 다운스트림에서의 모든 정제(sanitisation)는 소비자의 책임입니다(로깅, 헤더 반사, 프록시).
- 메서드는 모든 RFC 7230 토큰을 허용합니다. 파서는 대소문자를 정규화하지 않습니다.
- 버전은 정규식 `HTTP/(\d)\.(\d)`로 허용됩니다. 즉 `HTTP/0.9`, `HTTP/2.0` 등은 올바르게 서비스할 수 없음에도 모두 거부 없이 파싱됩니다.

**위험에 처한 자산.**

- **프레이밍 무결성**: 네트워크상의 메시지 하나가 파싱된 메시지 하나에 대응해야 합니다. 파서가 받아들이는 어떤 것도 aiohttp와 업스트림/다운스트림 피어 사이의 비동기화(desync)를 일으킬 수 없어야 합니다(요청 스머글링).
- **할당자 안전성**: 악의적인 피어가 파서가 제어하는 할당을 통해 메모리나 CPU 사용량을 서비스 거부 수준까지 끌어올릴 수 없어야 합니다.
- **바이트 단위 투명성**: 파서가 받아들인 바이트가 다운스트림에 새로운 프레이밍이나 새로운 헤더 의미를 주입할 수 없어야 합니다(CRLF 주입, NUL 스머글링).

**위협(STRIDE).**

| # | 구성 요소 / 벡터 | STRIDE | 위협 | 위험 |
| --- | --- | --- | --- | --- |
| 1.1 | 요청 줄 / 상태 줄 | T | 중복되거나 충돌하는 프레이밍 헤더를 통한 스머글링(`Content-Length` × N, `Content-Length` + `Transfer-Encoding`, 난독화된 `Transfer-Encoding`). | 높음 |
| 1.2 | 헤더 블록, 줄 끝 | T | *요청* 파서에서 단독 LF(bare-LF), obs-fold, LF 앞의 선택적 CR을 통한 스머글링. 요청 파서는 엄격하며, 관대한(lenient) 플래그는 응답 파서에만 적용됩니다. | 중간 |
| 1.3 | 헤더 값, CR/LF/NUL | T / I | 다운스트림이 값을 그대로 다시 내보낼 경우 응답 분할 / 헤더 주입을 가능하게 하는 CRLF 주입. 과거 사례는 [CVE-2023-37276](https://github.com/aio-libs/aiohttp/security/advisories/GHSA-45c4-8wx5-qw6w)입니다. | 높음 |
| 1.4 | 헤더 값, surrogateescape 디코딩 | I / T | UTF-8이 아닌 바이트가 `Headers`를 거쳐 그대로 왕복하며, 사용자 코드 / 프록시 / 로그에 의해 신뢰할 수 없는 컨텍스트로 반사될 수 있습니다. | 중간 |
| 1.5 | HTTP 버전 정규식 | T | `HTTP/0.9`와 `HTTP/2.0`이 네트워크상에서 허용되어, 이를 특별하게 처리하는 중간 장치를 상대로 한 프로토콜 혼동의 작은 공격 표면이 열립니다. | 낮음 |
| 1.6 | 메서드 토큰 | I / T | 메서드의 대소문자를 정규화하지 않으며, `max_line_size`까지의 임의 토큰을 허용합니다. 사용자 코드가 대소문자를 구분해 비교하면 다운스트림의 메서드 기반 인가에 혼란을 줄 수 있습니다. | 낮음 |
| 1.7 | `Content-Length` 파싱 | T | 음수 또는 십진수가 아닌 CL 처리, 쉼표로 구분된 여러 CL, 앞에 `+`/공백이 붙은 CL. | 중간 |
| 1.8 | `Transfer-Encoding: chunked` 파싱 | T | 관대한 허용(`xchunked`, `chunked, identity`, 이중 `chunked`)이 이를 다르게 해석하는 aiohttp가 아닌 피어에 대한 스머글링으로 이어집니다. | 중간 |
| 1.9 | 청크 크기 파싱 | D | 청크 크기 값에 상한이 없습니다(Python의 무제한 int). 거대한 청크 크기가 `client_max_size`가 본문을 거부하기 전에 할당자를 몰아붙일 수 있습니다. [§5.7](#57-server-connection-lifecycle) / `client_max_size`로 완화됩니다. | 낮음~중간 |
| 1.10 | 청크 확장 | D / T | 청크마다 청크 확장을 무제한으로 소비합니다. 확장 문법의 유효성 검사가 약합니다. | 낮음 |
| 1.11 | 파서 오류 보고 | I | 예외 메시지에 잘못된 형식의 입력이 최대 약 100바이트까지 포함될 수 있으며, 이는 4xx 오류 본문, 로그, `DEBUG=True` 트레이스에 노출될 수 있습니다. | 낮음 |
| 1.12 | Cython ⇄ 순수 Python 차이 | T / S | 배포 환경이 의도치 않게 백엔드를 전환하면(예: 사용자가 컴파일된 확장 없이 설치하는 경우) llhttp와 Python 폴백 간의 동작 차이가 파서 혼동을 일으킬 수 있습니다. | 중간 |
| 1.13 | 벤더링된 llhttp 버전 뒤처짐 | S / T | aiohttp의 벤더링 주기에 반영되지 않은 업스트림 llhttp CVE는 `make generate-llhttp`를 다시 실행하고 릴리스할 때까지 악용 가능한 상태로 남습니다. | 중간 |
| 1.14 | llhttp의 빌드/재생성(`make generate-llhttp`) | S / T | npm `llhttp` 패키지의 로컬 변조나 공급망 침해가 벤더링된 C 코드에 그대로 포함됩니다. [§5.19](#519-build--release-supply-chain)에서 다루지만 여기에서 시작됩니다. | 중간 |

**완화 조치.**

| # | 위협 | 기존 | 권장 |
| --- | --- | --- | --- |
| 1.1 | 중복 프레이밍 헤더를 통한 스머글링 | llhttp는 충돌하는 `Content-Length`를 거부합니다. `http_parser.py:HttpRequestParserPy.parse_headers`는 CL + `Transfer-Encoding: chunked`의 공존을 거부합니다. 전체 `SINGLETON_HEADERS` 집합(CL, CT, Host, TE, ETag 등)은 요청 파서(엄격 모드)에서 중복 시 거부됩니다. 실제 서버들이 흔히 중복된 `Content-Type` / `Server`를 보내기 때문에 `#12302`는 응답 파서(느슨한 모드)에서 이 검사를 비활성화했습니다. | HTTP/1.1 RFC 정오표에 단일성에 민감한 새 헤더가 등장하면 `SINGLETON_HEADERS`에 추가합니다. |
| 1.2 | 관대한 응답 파싱 | 관대한 플래그(`llhttp_set_lenient_headers`, `llhttp_set_lenient_optional_cr_before_lf`, `llhttp_set_lenient_spaces_after_chunk_size`)는 **응답** 파서에서만, 그리고 `DEBUG`가 False일 때만 활성화됩니다(`HttpResponseParser.__init__`에서 설정). **요청** 파서는 엄격합니다. | 문서화된 설계 결정: 실제 서버와의 상호 운용을 위해 관대한 응답 파싱 유지 |
| 1.3 | 헤더 값의 CRLF / NUL | 바이트 `\r`, `\n`, `\x00`은 헤더 값에서 거부됩니다(`_http_parser.pyx` 콜백, `http_parser.py:HeadersParser.parse_headers`). | `tests/test_http_parser.py`에 이름과 값 모두에서, 그리고 Cython 파서와 순수 Python 파서 모두에 걸쳐 금지된 각 바이트를 다루는 회귀 테스트를 유지합니다. |
| 1.4 | UTF-8이 아닌 값의 왕복 | 파서 계층에는 없음(의도된 것으로, 일부 사용 사례에서는 원본 바이트를 보존해야 합니다). | **헤더 값이 바이트를 보존한다는 점을 사용자 대상 문서에 기록합니다.** **사용자**: 헤더 값을 응답, 로그, 하위 요청에 반사하기 전에 다시 유효성을 검사합니다. |
| 1.5 | 0.9 / 2.0을 허용하는 HTTP 버전 정규식 | 없음(정규식이 허용적입니다). | **`VERSRE`(가능하다면 llhttp 구성도)를 강화해 `HTTP/1.0`과 `HTTP/1.1` 이외의 것을 모두 거부합니다.** |
| 1.6 | 메서드 대소문자 왕복 | 메서드 토큰은 정규식으로 유효성을 검사하며, 정규화하지 않습니다. | **이 비대칭성을 문서화합니다.** **사용자**: HTTP 메서드를 대소문자를 구분해 정규 RFC 토큰과 비교하거나, `web.RouteTableDef` 데코레이터(이미 정규 메서드와 일치시킴)를 사용합니다. |
| 1.7 | `Content-Length` 파싱 | llhttp는 CL이 십진수이며 음수가 아닌지 검사합니다. 순수 Python 파서는 `int(...)` 전에 `DIGITS.fullmatch(r"\d+")`로 유효성을 검사해 `+`/`-`/ASCII가 아닌 숫자 형식을 거부합니다(`test_bad_headers`, `test_headers_content_length_err_*`가 이를 다룹니다). | 없음. 백엔드 간 동등성은 공유 파서 테스트가 다룹니다. |
| 1.8 | `Transfer-Encoding`의 관대함 | `_is_chunked_te`는 `chunked`가 마지막 값일 것을 요구합니다. 중복된 `chunked`는 거부됩니다(`#10611`). 요청 파서는 엄격합니다. | 없음. |
| 1.9 | 청크 크기 DoS | 파서는 청크 크기에 상한을 두지 않지만, `web_request.py:BaseRequest.read`에서 **서버 측 본문 길이가 `client_max_size`(기본값 `1 MiB`)로 제한됩니다**. 클라이언트 측 응답은 사용자가 제공한 `max_body_size` / 스트리밍 읽기로 제한됩니다. | 없음. 파서 수준의 상한이 필요해지면 `HttpPayloadParser`를 통해 전달합니다. |
| 1.10 | 청크 확장 DoS | 청크 확장 내용은 동일한 네트워크 수준 크기 제약으로 제한됩니다(청크 크기 줄을 공유하므로 `max_line_size`가 적용됩니다). | **청크 확장 플러딩이 `max_line_size`를 넘어설 수 없음을 확인하는 명시적 테스트를 추가합니다.** |
| 1.11 | 파서 오류 반사 | `http_parser.py`는 줄 오류를 `[:100]`으로 자릅니다. 서버 측 오류 경로는 예외 메시지와 함께 4xx를 렌더링하며, 트레이스백은 `DEBUG=True`일 때만 표시됩니다. | **`BadHttpMessage` 내용이 정제되지 않은 채 클라이언트에 반사되는 aiohttp 경로가 있는지 감사합니다.** **사용자**: 사용자 정의 `web_log` 구성과, 파서 예외 메시지를 피어에게 되돌려 반사하는 모든 미들웨어를 검토합니다. |
| 1.12 | Cython ⇄ 순수 Python 차이 | `tests/test_http_parser.py`는 `REQUEST_PARSERS` / `RESPONSE_PARSERS`에 걸쳐 테스트를 매개변수화합니다(순수 Python은 항상, Cython은 확장이 임포트될 때). 영향이 큰 공격 벡터는 이미 두 백엔드 모두에서 다루고 있습니다: CL+TE(`test_content_length_transfer_encoding`), CL×N(`test_duplicate_singleton_header_rejected`), obs-fold(`test_reject_obsolete_line_folding`, `test_http_response_parser_obs_line_folding*`), CR/LF/NUL(`test_bad_headers`, `test_http_response_parser_null_byte_in_header_value`, `test_http_response_parser_bad_crlf`), 버전 정규식(`test_http_request_parser_bad_version*`, `test_http_response_parser_bad_version*`), 요청 대상의 제어 문자(`test_http_request_parser_ctl_in_request_target`), `//`가 없거나 호스트가 비어 있는 절대 형식(absolute-form) 대상(`test_url_absolute_form_empty_host_rejected`). | 없음. 새로운 공격 벡터가 등장하면 매개변수화된 테스트에 추가합니다. |
| 1.13 | llhttp 버전 뒤처짐 | `make generate-llhttp`를 통한 수동 업그레이드. 벤더링 버전은 `vendor/llhttp/package.json`에 고정되어 있습니다. | 업스트림 릴리스를 추적하고(예: `vendor/llhttp/package.json`에 대한 Dependabot 규칙), llhttp가 릴리스될 때마다 버전을 올리며, CI에서 재생성합니다. |
| 1.14 | `llhttp`의 npm 측 침해 | 벤더링된 출력은 git에 체크인되어 있으므로, 향후 재생성 중에 침해가 일어나면 PR 리뷰에서 탐지할 수 있습니다. [§5.19](#519-build--release-supply-chain)를 참고하세요. | **llhttp 빌드를 재현 가능하게 만듭니다: Node.js 버전을 고정하고, npm lockfile을 커밋하며, 버전을 올릴 때마다 커밋하기 전에 재생성된 C 코드를 업스트림의 릴리스 tarball과 대조해 검증합니다.** |

**과거 권고 / 강화(요약).**

- **GHSA-xx9p-xxvh-7g8j (CVE-2023-47641)** (3.8.0): Cython 파서와 순수 Python 파서 간의 CL 대 TE 처리 차이로, 백엔드를 전환한 배포 환경에 대한 요청 스머글링이 가능했습니다.
- **GHSA-45c4-8wx5-qw6w (CVE-2023-37276)** (3.8.5): 헤더 값의 CR/LF/NUL을 통한 HTTP 요청 스머글링. 두 파서 모두 이 바이트들을 바이트 수준에서 거부합니다.
- **GHSA-pjjw-qhg8-p2p9** (3.8.6): 벤더링된 llhttp 8.1.1의 스머글링 취약점 한 쌍. llhttp를 9로 올려 수정했습니다.
- **GHSA-gfw2-4jvh-wgfg (CVE-2023-47627) / GHSA-8qpw-xqxj-h4r2 (CVE-2024-23829)** (3.8.6 / 3.9.2): 순수 Python 파서가 llhttp는 거부하는 관대한 구분자 / 약한 RFC 유효성 검사를 허용했습니다.
- **GHSA-8495-4g3g-x7pr (CVE-2024-52304)** (3.10.11): 순수 Python 파서에서의 청크 확장 줄바꿈 스머글링.
- **GHSA-9548-qrrj-x5pj (CVE-2025-53643)** (3.12.14): 순수 Python 파서에서 청크 트레일러 섹션을 통한 요청 스머글링.
- **GHSA-69f9-5gxw-wvc2 (CVE-2025-69224)** (3.13.3): 순수 Python 파서의 정규식에서 `\d`에 일치하는 유니코드 코드 포인트가 숫자로 취급되었습니다.
- **GHSA-g84x-mcqj-x9qq (CVE-2025-69229)** (3.13.3): 본문이 매우 많은 수의 작은 청크로 도착할 때 `request.read()`에서 발생하는 CPU DoS.
- **PR #12137** (3.13.4): 예방적 강화. 순수 Python 파서가 이제 요청 파서에서 중복된 `Transfer-Encoding: chunked`를 명시적으로 거부합니다.
- **GHSA-c427-h43c-vf67 (CVE-2026-34525)** (3.13.4): 요청 파서에서 중복된 `Host` 헤더가 허용되어 `Application.add_domain()`의 호스트 기반 라우팅 / 인가를 우회할 수 있었습니다. 엄격한 요청 파서의 단일 헤더 거부 집합에 `Host`를 추가해 수정했습니다.
- **GHSA-63hf-3vf5-4wqf (CVE-2026-34520)** (3.13.4): llhttp가 *응답* 헤더 값에서 NUL / 제어 바이트를 허용하여 응답 파서가 요청 파서보다 약한 상태였습니다. 응답 측 바이트 검사를 강화해 수정했습니다.
- **GHSA-w2fm-2cpv-w7v5 (CVE-2026-22815)** (3.13.4): 긴 헤더 / 트레일러 블록에서 상한 없는 메모리 증가. 트레일러 블록에도 `max_field_size` / `max_headers`를 적용해 수정했습니다.
- **PR #12302** (3.13.5): 중복 단일 헤더 거부가 실제 환경의 응답 파싱을 깨뜨리고 있었습니다(Google API / Werkzeug 같은 서버가 중복된 `Content-Type` / `Server`를 내보냄). 수정 사항은 응답 파서(느슨한 모드)에서는 이 검사를 비활성화하고 요청 파서(엄격)에서는 유지합니다.

이들은 모두 현재 적용되어 있으며, 이 절은 회귀가 없다고 가정합니다.

---

### 5.2. HTTP/1 작성기

**범위.** 나가는 HTTP/1.x 메시지의 직렬화: 요청 줄, 상태 줄, 헤더 블록, 청크 / 고정 길이 / EOF 종료 본문, 드레인 / 백프레셔 동작. 서버 측 응답 송출과 클라이언트 측 요청 송출은 모두 같은 `StreamWriter`를 공유합니다. 범위 밖: 웹소켓 프레임 송출([§5.3](#websocket-framing-per-message-deflate)), 멀티파트용 페이로드 생성([§5.4](#54-multipart-parsing--encoding)), 압축 코덱([§5.5](#55-compression-codecs)), `web.Response`와 `ClientRequest`에서 사용자 핸들러를 향한 부분(각각 [§5.9](#59-server-requestresponse-objects)와 [§5.12](#512-client-api--request-lifecycle)에서 다루지만, 작성기의 안전성이 이에 의존하는 곳에서는 언급합니다).

**다루는 구성 요소.**

- `aiohttp/_http_writer.pyx`: Cython `_serialize_headers`와 `_write_str_raise_on_nlcr`(금지된 CTL을 바이트 단위로 거부하는 함수로, `0x00-0x08`, `0x0A-0x1F`, `0x7F`를 거부하며 HTAB과 SP는 계속 허용됩니다).
- `aiohttp/http_writer.py`: `StreamWriter`(`AbstractStreamWriter` 구현)와 순수 Python `_py_serialize_headers` / `_safe_header` 폴백, 그리고 `http_writer.py:_py_serialize_headers`에서의 Cython/순수 Python 전환.
- `aiohttp/abc.py`: `AbstractStreamWriter` 인터페이스.
- 헤더 원본 공급자: `aiohttp/web_response.py`(서버), `aiohttp/client_reqrep.py`(클라이언트), `aiohttp/helpers.py:populate_with_cookies`.

**선택.** `_serialize_headers`는 기본적으로 순수 Python 구현입니다. `_http_writer`(Cython)가 성공적으로 임포트되고 `AIOHTTP_NO_EXTENSIONS`가 설정되어 있지 않으면 Cython 구현이 이를 대체합니다(`http_writer.py:_py_serialize_headers`). 두 구현 모두 이름*과* 값*과* 상태/요청 줄에 동일한 RFC 9110 §5.5 / RFC 9112 §4 금지 CTL 거부(`0x00-0x08`, `0x0A-0x1F`, `0x7F`, HTAB과 SP는 허용)를 적용합니다.

**신뢰 경계와 데이터 흐름.**

![다이어그램](../assets/mermaid/a59dfb9b04d2.svg)

작성기의 입력은 위협 모델의 의미에서 **신뢰됩니다**. 즉 사용자의 핸들러를 실행했거나 클라이언트 요청을 구성한 프로세스 내 Python 코드에서 옵니다. 따라서 작성기의 역할은 **구조적 무결성**입니다. 핸들러가 내보내려는 바이트가 무엇이든 단일 HTTP 메시지의 프레이밍을 벗어나 새 헤더, 새 상태 줄, 새 요청을 네트워크에 주입할 수 없도록 보장하는 것입니다. 네트워크 측 소비자는 **신뢰할 수 없는** 상대방(임의의 피어 또는 중간 장치)입니다.

**위험에 처한 자산(이 부분에 한함).**

- **나가는 프레이밍 무결성**: 논리적 메시지 하나 ↔ 올바르게 프레이밍된 네트워크 메시지 하나. 송신 측에서 스머글링이 없어야 합니다.
- **헤더 무결성**: 어떤 이름/값도 추가 헤더, 상태 줄, 청크 표시를 도입할 수 없어야 합니다.
- **연결의 활성 상태**: 느리거나 적대적인 읽기 측이 작성기의 버퍼링을 통해 서버(또는 클라이언트)를 무제한 메모리 증가로 몰아넣을 수 없어야 합니다.

**위협(STRIDE).**

| # | 구성 요소 / 벡터 | STRIDE | 위협 | 위험 |
| --- | --- | --- | --- | --- |
| 2.1 | 금지된 CTL이 있는 헤더 이름/값 | T / I | 응답 분할 / 헤더 주입(CR / LF) 또는 다운스트림 에이전트가 과거부터 일관되지 않게 처리해 온 RFC 비준수 CTL(`0x01-0x08`, `0x0B-0x1F`, `0x7F`). | 높음 |
| 2.2 | CR / LF가 있는 상태 줄 `reason` | T | 2.1과 같은 부류이지만 상태 줄에서 발생합니다. 공격자가 제어하는 reason이 본문이나 두 번째 상태 줄을 주입하게 할 수 있습니다. | 높음 |
| 2.3 | 요청 줄의 경로/메서드 | T | 작성기가 내보내는 경로 안의 금지된 CTL이나 공백을 통한 경로 측 스머글링. | 중간 |
| 2.4 | `Content-Length` ≠ 실제 본문 길이 | T | 핸들러 / ClientRequest가 선언된 `Content-Length`와 길이가 다른 본문을 내보내면, 중간 장치가 작성기의 피어와 프레이밍을 다르게 해석할 수 있습니다(스머글링). | 중간 |
| 2.5 | `Content-Length`*와* `Transfer-Encoding: chunked` | T | 사용자 코드가 원시 헤더 딕셔너리를 통해 구성하면 두 헤더가 모두 네트워크로 나가며, 어느 쪽이 우선하는지는 중간 장치마다 다릅니다. | 중간 |
| 2.6 | HEAD / 1xx / 204 / 304에서의 본문 송출 | T | 작성기는 빈 본문 응답에서 CL/TE를 제거하지만 **애플리케이션이 본문을 쓰는 것을 막지는 않습니다**. `\r\n\r\n` 뒤의 바이트는 파이프라인의 다음 요청을 혼란스럽게 합니다. | 중간 |
| 2.7 | `Set-Cookie` / `Cookie` 값 | T | 금지된 CTL이 포함된 쿠키 이름이나 값은 `SimpleCookie.output()`을 변경 없이 통과하며, 작성기의 헤더 유효성 검사에서만 잡힙니다. | 중간 |
| 2.8 | 압축 / `Content-Encoding` | T | 사용자가 `Content-Encoding`을 수동으로 설정하고 `compress=...`도 활성화하면 본문이 이중으로 압축됩니다. 중간 장치가 이중 압축된 본문을 거부하거나 잘못 디코딩할 수 있습니다. | 낮음 |
| 2.9 | 느린 읽기 측에 대한 드레인 / 백프레셔 | D | 느린 소비자(또는 `Sec-WebSocket-Key` 방식의 붙잡기)는 `transport.write()`를 큐에 쌓인 상태로 유지합니다. 작성기는 64 KiB 임계값에서 드레인합니다(`http_writer.py:StreamWriter.write`). `drain()`을 await하지 않는 핸들러는 메모리가 폭증할 수 있습니다. | 중간 |
| 2.10 | 지나치게 큰 단일 청크 | D | 수 GB 블롭을 넘긴 `write(b)`는 곧바로 `transport.write`로 전달되며, 메모리 압박이 asyncio의 버퍼로 옮겨 갑니다. | 낮음 |
| 2.11 | 청크 인코딩 16진수 프레이밍 | T | 잘못된 형식의 청크 크기 줄(음수 값, 앞의 `+`, 앞의 0, 16진수 난독화)은 aiohttp가 아닌 피어가 본문을 다르게 재프레이밍해 스머글링하게 할 수 있습니다. | 낮음 |
| 2.12 | 헤더 삽입의 유효성 검사 시점 | T | 금지된 CTL 거부는 *삽입 시점*이 아니라 *쓰기 시점*에 이루어집니다. 악의적인 헤더를 설정한 뒤 `write_headers()` 전에 중단하는 핸들러에서는 예외가 발생하지 않습니다. (문서화됨. 변경을 권장하지 않습니다.) | 낮음 |
| 2.13 | Cython ⇄ 순수 Python 동등성 | T | 두 `_serialize_headers` 구현 간의 차이로 인해, 한쪽 백엔드가 다른 쪽은 거부하는 금지된 CTL을 조용히 통과시켜 송신 안전성이 비대칭적으로 약화될 수 있습니다. | 낮음 |
| 2.14 | 트레일러 비대칭성 | T | 작성기는 트레일러를 전혀 내보내지 않지만 파서는 들어오는 트레일러를 허용합니다. 그 자체로 작성기 측 위협은 아니며, 완전성을 위해 문서에 남기는 사항입니다. | 낮음 |

**완화 조치.**

| # | 위협 | 기존 | 권장 |
| --- | --- | --- | --- |
| 2.1 | 헤더의 금지된 CTL 주입 | 두 백엔드 모두 `_write_str_raise_on_nlcr`(`_http_writer.pyx:_write_str_raise_on_nlcr`)와 `_safe_header`(`http_writer.py:_safe_header`)를 통해 RFC 9110 §5.5 / RFC 9112 §4 금지 집합 전체(`0x00-0x08`, `0x0A-0x1F`, `0x7F`, HTAB과 SP는 허용)를 거부하며, 전송 계층에 바이트가 하나라도 닿기 전에 `_serialize_headers`에서 `ValueError`를 발생시킵니다. 이름, 값, 상태 줄에 대칭적으로 적용됩니다. | **현재 테스트는 임포트에서 선택된 쪽의 `_serialize_headers`를 임포트하므로 한 백엔드만 실행됩니다. `tests/test_http_parser.py`처럼 매개변수화합니다([§6.1](#61-highest-leverage-recommendations) #3과 공통되는 사항).** |
| 2.2 | 상태 줄 `reason` 주입 | `web_response.Response._set_status`(`web_response.py:StreamResponse._set_status`)는 *설정 시점*에 `reason`의 `\r` / `\n`을 거부합니다. 작성기도 상태 줄 유효성 검사의 일부로 쓰기 시점에 금지된 CTL 집합 전체를 거부합니다. | 없음. |
| 2.3 | 요청 줄 경로 / 메서드 | 상태 줄 전체(`{method} {path} HTTP/{v}.{v}`)가 `_write_str_raise_on_nlcr` / `_safe_header`를 거치므로, `path`가 `yarl`에서 왔든 `method`가 호출자가 제공한 문자열이든 상관없이 금지된 CTL이 잡힙니다. 또한 yarl은 RFC 3986에 따라 CR/LF/NUL을 더 일찍 거부합니다. | 없음. |
| 2.4 | CL / 본문 길이 불일치 | 쓰기 시점에는 없음. `web.Response.write_eof`와 청크 작성기는 주어진 것을 그대로 씁니다. | **권장 강화: DEBUG 모드에서 `write_eof()` 시점에 실제로 쓴 바이트 수가 선언된 `Content-Length`와 다르면 단언 실패 / 경고를 냅니다. 사용자 핸들러에서 스머글링에 가까운 버그를 잡는 데 유용합니다.** |
| 2.5 | CL + TE 동시 사용 | 서버 측 `enable_chunked_encoding()`(`web_response.py:StreamResponse.enable_chunked_encoding`)은 `Content-Length`가 이미 설정되어 있으면 예외를 발생시킵니다. 클라이언트 측 `_update_transfer_encoding()`(`client_reqrep.py:ClientRequest._update_transfer_encoding`)은 `Content-Length`가 헤더에 있는데 사용자가 `chunked=True`를 설정하면 예외를 발생시킵니다. 사용자가 원시 헤더 딕셔너리에 수동으로 주입하는 것은 잡히지 *않습니다*. | **`Content-Length`와 `Transfer-Encoding: chunked`의 공존을 거부하는 쓰기 시점 단언문을 `StreamWriter`에 두는 것을 고려합니다.** |
| 2.6 | 본문 억제의 경계 사례 | `web_response.py:StreamResponse._prepare_headers`는 HEAD / 1xx / 204 / 304에서 `Content-Length`와 `Transfer-Encoding`을 제거합니다(`EMPTY_BODY_STATUS_CODES`, `helpers.py:EMPTY_BODY_METHODS`). 프레임워크 자체의 동작은 이들에 대해 본문을 쓰지 않습니다. | **사용자**: HEAD / 1xx / 204 / 304로 응답하는 핸들러에서 `resp.write(...)`를 호출하지 않습니다. 프레이밍은 CL / TE를 제거하지만 바이트 쓰기를 막지는 않습니다. **선택적 aiohttp 변경: `length == 0`이고 응답이 빈 본문으로 프레이밍된 경우 `StreamWriter`가 본문 쓰기를 건너뛰게 합니다.** |
| 2.7 | 쿠키 주입 | `populate_with_cookies`(`helpers.py:populate_with_cookies`)는 쿠키를 `SimpleCookie.output()`에 통과시킨 뒤 일반 헤더에 넣으며, 여기서 쓰기 시점의 금지된 CTL 검사가 `SimpleCookie`가 통과시킨 것을 모두 잡아냅니다. | 문서화된 설계 결정: `set_cookie` / `populate_with_cookies`를 더 강화하기보다 작성기 수준의 유효성 검사에 의존합니다. 두 백엔드 모두에서 금지된 CTL이 있는 쿠키 이름/값을 다루는 회귀 테스트를 유지합니다. |
| 2.8 | 수동 `Content-Encoding` | 서버 측: `enable_compression()`(`web_response.py:StreamResponse.enable_compression`)은 `Content-Encoding`이 이미 있으면 일찍 반환하므로 본문이 이중으로 압축되지 않습니다. 클라이언트 측: `ClientRequest._update_content_encoding`은 `ValueError("compress can not be set if Content-Encoding header is set")`를 발생시키는 대칭적인 보호 장치입니다. | 없음. |
| 2.9 | 드레인 / 백프레셔 | `StreamWriter.write`는 호출자가 `drain=True`를 설정하면 `LIMIT = 0x10000`바이트에서 드레인합니다(`http_writer.py:StreamWriter.write`). 애플리케이션 코드는 백프레셔를 따르기 위해 `await write(...)`를 사용해야 합니다. | **사용자**: 핸들러에서 `await write(...)`를 사용합니다. `await`가 없는 빡빡한 `for` 루프는 이벤트 루프를 굶길 수 있습니다. 느린 소비자를 완화하는 연결 수준의 읽기/쓰기 타임아웃은 [§5.7](#57-server-connection-lifecycle)을 함께 참고하세요. |
| 2.10 | 지나치게 큰 단일 청크 | 작성기 계층에는 없음. 바이트가 곧바로 `transport.write`로 갑니다. asyncio는 트랜스포트를 통해 자체 상한 수위(high-water mark)를 적용합니다. | **사용자**: 애플리케이션 수준의 제한에 의존합니다(큰 본문에는 스트리밍, 제너레이터, `FileResponse` 등을 사용). |
| 2.11 | 청크 16진수 프레이밍 | 작성기는 항상 `f"{len(chunk):x}\r\n"` 뒤에 청크와 `\r\n`을 붙여 사용합니다(`http_writer.py:StreamWriter._write_chunked_payload`). | 없음. |
| 2.12 | 삽입 시점 대 쓰기 시점 유효성 검사 | 헤더는 쓰기 시점에만 유효성을 검사합니다. `set_status`는 설정 시점에 `reason`의 유효성을 검사합니다. | 문서화된 설계 결정: 늦은 유효성 검사는 허용 가능하며, 동작을 그대로 유지합니다. |
| 2.13 | Cython ⇄ 순수 Python 동등성 | 두 백엔드는 같은 로직과 테스트 표면을 공유합니다. Cython 버전은 코드 포인트별 빠른 범위 검사(`ch < 0x20 and ch != 0x09`와 `0x7F`)를 사용하고, Python 버전은 같은 금지 집합에 대해 미리 컴파일된 `re`를 사용합니다. | **작성기 테스트를 두 백엔드에 걸쳐 매개변수화하여 악의적인 입력에 대한 송신 동등성을 양쪽 모두에서 실행합니다([§6.1](#61-highest-leverage-recommendations) #3 참고).** |
| 2.14 | 트레일러 비대칭성 | 작성기는 트레일러를 내보내지 않으며, 파서는 들어오는 메시지의 트레일러를 허용합니다. 완전성을 위해 문서화했습니다. | 없음. |

**과거 권고 / 강화(요약).**

- **GHSA-q3qx-c6g2-7pw2 (CVE-2023-49081)** (3.9.0): HTTP `version` 인수를 통한 `ClientSession` CRLF 주입.
- **GHSA-qvrw-v9rv-5rjx (CVE-2023-49082)** (3.9.0): `method` 인수를 통한 `ClientSession` CRLF 주입(요청 줄 주입).
- **GHSA-mwh4-6h8g-pg8w (CVE-2026-34519)** (3.13.4): 상태 줄 `reason`의 `\r`을 통한 응답 분할. 기존의 작성기 측 검사에 더해 `_set_status` 설정 시점에 `reason`의 CR/LF를 거부하여 수정했습니다(위협 2.2).
- **[#12689](https://github.com/aio-libs/aiohttp/pull/12689)** (강화, CVE 없음): 나가는 헤더 직렬화가 CR/LF/NUL만 거부했으며, 핸들러가 헤더에 넣으면 그 밖의 RFC 9110 §5.5 / RFC 9112 §4 금지 CTL(`0x01-0x08`, `0x0B-0x1F`, `0x7F`)이 네트워크로 나갈 수 있었습니다. 금지 집합 전체를 거부하도록 `_safe_header`와 `_write_str_raise_on_nlcr`를 강화했습니다(위협 2.1).

`_safe_header`와 `_write_str_raise_on_nlcr`를 통한 작성기 수준의 금지된 CTL 거부는 헤더 주입 계열 문제가 처음 드러났을 때부터 적용되어 있었습니다(파서 측 수정이었던 CVE-2023-37276보다 훨씬 이전). 거부 집합은 [#12689](https://github.com/aio-libs/aiohttp/pull/12689)에서 {CR, LF, NUL}에서 RFC 9110 금지 집합 전체로 확대되었습니다.

---

### 5.3. 웹소켓 프레이밍과 메시지별 deflate

**범위.** RFC 6455 프레임 파싱과 직렬화, 마스킹, 단편화와 연속(continuation), 제어 프레임(close / ping / pong), permessage-deflate(PMCE, RFC 7692) 확장. 서버 측(`web_ws.WebSocketResponse`)과 클라이언트 측(`client_ws.ClientWebSocketResponse`)이 모두 이 계층을 공유합니다. 범위 밖: 웹소켓 *핸드셰이크*와 각 측의 수명 주기(서버는 [§5.11](#511-server-side-websocket-handler), 클라이언트는 [§5.14](#514-client-side-websocket)에서 다룸), 그리고 기반 압축 코덱 자체([§5.5](#55-compression-codecs)).

**다루는 구성 요소.**

- `aiohttp/http_websocket.py`: 공개 재내보내기 심(shim).
- `aiohttp/_websocket/`:

  - `mask.pyx` / `mask.pxd`: Cython SIMD 방식 XOR.
  - `helpers.py`: 순수 Python 마스킹 폴백(`bytearray.translate`), 확장 매개변수 파싱(`ws_ext_parse`), 종료 코드 언패킹.
  - `models.py`: `WSCloseCode`, `WSMsgType`, 메시지 데이터클래스.
  - `reader.py` / `reader_c.pyx` / `reader_c.py` / `reader_py.py`: 프레임 리더(Cython 우선, 순수 Python 폴백).
  - `writer.py`: 프레임 작성기.
  - `__init__.py`.

**선택.** 리더의 임포트 절차(`reader.py`)는 `reader_c`(Cython)를 우선하고 `ImportError`가 발생하면 `reader_py`로 폴백합니다. 두 구현 모두 같은 유효성 검사 규칙을 적용합니다.

**신뢰 경계와 데이터 흐름.**

![다이어그램](../assets/mermaid/ef223d8d60b4.svg)

리더의 입력은 전적으로 공격자가 제어합니다. 출력(`data`, `extra`, `type`이 있는 `WSMessage`)은 사용자 핸들러 코드가 소비합니다. 서버 측에서는 피어 프레임의 마스크 바이트가 애플리케이션에 도달하기 전에 XOR되고, 클라이언트 측에서는 작성기가 나가는 프레임에 마스크를 추가합니다.

**위험에 처한 자산(이 부분에 한함).**

- **프레임 무결성**: 옵코드, RSV 비트, FIN, 길이, 마스크가 모두 일관되게 파싱되어야 합니다. 피어가 데이터 프레임 안에 제어 프레임을 몰래 넣거나 리더가 잘못된 형식의 프레임을 받아들이도록 강제할 수 있는 경로가 없어야 합니다.
- **압축 해제 안전성**: PMCE로 압축된 프레임이 작은 입력을 거대한 출력으로 확장시켜 메모리나 CPU를 서비스 거부 수준까지 몰아갈 수 없어야 합니다.
- **메시지 전반의 메모리 한도**: 연결을 열어 둔 채 조각을 조금씩 흘려보내는 피어가 메모리를 무제한으로 증가시킬 수 없어야 합니다.

**위협(STRIDE).**

| # | 구성 요소 / 벡터 | STRIDE | 위협 | 위험 |
| --- | --- | --- | --- | --- |
| 3.1 | 마스킹되지 않은 클라이언트 프레임을 허용하는 서버 리더 | T / S | 리더는 RFC 6455 §5.1(“server MUST fail on unmasked client frame”)을 강제하지 않습니다. 규격을 따르지 않거나 악의적인 클라이언트가 마스킹되지 않은 프레임을 보낼 수 있습니다. 규격의 근거는 중간 장치의 캐시 오염을 방지하는 것입니다. | 중간 |
| 3.2 | 마스크 키 생성 | I | 나가는 마스크는 `secrets`가 아니라 `random.getrandbits(32)`에서 옵니다(`writer.py:WebSocketWriter.__init__`). RFC 6455 §5.3은 마스크가 “예측 불가능”해야 한다고 하지만, PRNG는 암호학적이지 않습니다. | 낮음 |
| 3.3 | 예약 비트(RSV1/2/3) | T | RSV2/3은 항상 거부되며, RSV1은 PMCE가 협상된 경우에만 허용됩니다(`reader_py.py:WebSocketReader._feed_data`). 협상 상태와 프레임이 어긋나면 피어가 압축 해제를 켜고 끌 수 있게 됩니다. | 낮음 |
| 3.4 | 알 수 없는 옵코드 | T | 정의된 범위(`0x0`–`0xA`)를 벗어난, 피어가 제어하는 옵코드가 허용되면 예상하지 못한 핸들러 경로로 라우팅될 수 있습니다. | 낮음 |
| 3.5 | 125바이트를 초과하는 제어 프레임 크기 | T | 지나치게 큰 제어 프레임은 RFC 6455 프레이밍을 위반하며, aiohttp가 아닌 피어를 상대로 프레이밍이 어긋날 수 있습니다. | 낮음 |
| 3.6 | 단편화된 제어 프레임(FIN=0) | T | 단편화된 제어 프레임은 프로토콜 위반입니다. 이를 허용하면 피어가 조각 시퀀스 사이에 제어 상태를 끼워 넣을 수 있습니다. | 낮음 |
| 3.7 | 선행 텍스트/바이너리가 없는 연속 프레임 | T | 최초 데이터 프레임이 없는 연속 프레임은 조립 상태를 모호하게 만듭니다. | 낮음 |
| 3.8 | 무제한 단편화에 따른 메모리 증가 | D | 피어가 FIN을 설정하지 않은 채 많은 연속 조각을 스트리밍합니다. 메모리가 고갈될 때까지 조각마다 재조립 버퍼가 커집니다. | 낮음 |
| 3.9 | PMCE 압축 해제 폭탄 | D | 압축된 프레임이 `max_msg_size`를 초과해 확장됩니다. 압축 해제 후 검사로 완화됩니다. 일부 zlib 백엔드(예: isal)는 사후 검사가 거부하기 전에 호출별 `max_length`를 한 청크만큼 초과할 수 있습니다. | 중간 |
| 3.10 | PMCE 컨텍스트 유지 메모리 | D / I | `server_no_context_takeover` / `client_no_context_takeover`가 협상되지 *않으면* zlib 컨텍스트가 양쪽에서 메시지 사이에 유지됩니다. 메시지별 명시적 재설정이 없으므로 오래 지속되는 세션에는 상태가 누적됩니다. | 낮음~중간 |
| 3.11 | 텍스트 프레임의 UTF-8 유효성 검사 | T | 텍스트 프레임(또는 종료 사유)의 잘못된 UTF-8이 `str`로 핸들러에 도달하면 `surrogateescape`를 통해 바이트로 드러나, 유효한 유니코드를 가정하는 호출자 코드를 혼란스럽게 합니다. | 낮음 |
| 3.12 | 종료 프레임 처리 | T | 피어가 보낸 범위를 벗어난 종료 코드는 aiohttp가 아닌 종료 사유 소비자가 연결 해제 사유를 잘못 해석하게 할 수 있습니다. | 낮음 |
| 3.13 | 작성기 측: 단일 프레임으로 나가는 큰 메시지 | D | 작성기는 자동으로 단편화하지 않습니다. `send_str(big_blob)` 한 번이 프레임 하나가 됩니다. 로컬 측과 중간 장치에 메모리 압박이 발생합니다. | 낮음 |
| 3.14 | 송신 시 마스크 키(Cython 대 Python 동등성) | T | `mask.pyx`와 `helpers.py`의 `websocket_mask` 간에 차이가 있으면 수신자가 조용히 깨집니다(한 피어가 상대가 기대하는 것과 다른 키로 XOR함). | 낮음 |
| 3.15 | 리더의 Cython 대 순수 Python 동등성 | T | 두 리더 백엔드 간의 차이로 인해 한쪽이 다른 쪽은 거부하는 프레임을 조용히 허용하여 프로토콜 강제가 비대칭적으로 약화될 수 있습니다. | 낮음 |
| 3.16 | 업그레이드된 연결에서 오류 이후의 버퍼링 | D | `WebSocketReader.feed_data`는 프로토콜 오류에 대해서만 EOF를 보고하며, 연결은 리더가 분리된 채 업그레이드 상태로 남습니다. 비워 낼 주체가 남아 있지 않은데도 이후의 모든 바이트가 계속 버퍼링된다면, 의도적인 프레임 오류 뒤에 스트리밍을 계속하는 피어가 전혀 읽지 않는 클라이언트의 메모리를 고갈시킬 것입니다. | 중간 |

**완화 조치.**

| # | 위협 | 기존 | 권장 |
| --- | --- | --- | --- |
| 3.1 | 마스킹되지 않은 클라이언트 프레임 허용 | 없음. 리더는 방향을 구분하지 않으며, `web_ws.py`도 클라이언트 마스크를 강제하지 않습니다. | **권장 강화: 엄격 모드에서만 RFC 6455 §5.1 마스크 방향을 강제합니다(HTTP 파서의 관대한 기본값 / 엄격한 DEBUG 비대칭성을 본떠 `DEBUG`로 제어). 서버 리더는 `has_mask == 0`인 프레임을 거부하고 클라이언트 리더는 마스킹된 서버 프레임을 거부하며, 둘 다 `PROTOCOL_ERROR` 방식으로 종료합니다. 프로덕션 기본값은 상호 운용을 위해 관대한 상태로 둡니다.** |
| 3.2 | 암호학적이지 않은 마스크 RNG | 작성기 인스턴스마다 `partial(random.getrandbits, 32)`. | 문서화된 설계 결정: 웹소켓 마스킹은 기밀성 수단이 아니라 중간 장치에 대한 캐시 오염 저항을 위해 존재합니다. 마스크는 성능이 좋아야 하며(핫 패스에서 나가는 프레임마다 한 번 호출됨), 암호학적으로 예측 불가능할 필요는 없습니다. `random.getrandbits(32)`는 의도적인 선택입니다. |
| 3.3 | RSV 비트 | `reader_py.py:WebSocketReader._feed_data`는 PMCE 협상 결과인 `_compress` 플래그로 RSV1을 제어합니다. RSV2/3은 항상 거부됩니다. PMCE가 협상되면 제어 프레임의 RSV1은 무시됩니다(RFC 7692 §6.1은 연결을 실패 처리하라고 하지만, 일부 클라이언트가 이를 설정하며 제어 프레임은 결코 압축 해제되지 않습니다). | 없음. |
| 3.4 | 알 수 없는 옵코드 | 거부됨. | 없음. |
| 3.5–3.7 | 제어 프레임과 단편화 규칙 | 모두 리더에서 강제됩니다. | 없음. |
| 3.8 | 조각 메모리 한도 | `max_msg_size`는 FIN 이전과 조립 시점에 강제됩니다. 기본값은 4 MiB입니다. | **사용자**: 메시지 크기가 한정된 프로토콜(예: 채팅)에는 더 작은 `max_msg_size`를 설정합니다. 4 MiB 기본값은 임의의 페이로드에 적합합니다. |
| 3.9 | PMCE 압축 해제 폭탄 | `WebSocketReader._handle_frame`은 `max_length`를 `max_msg_size + 1`로 하여 압축을 해제하고 결과를 검사하며, 초과하면 `MESSAGE_TOO_BIG`(1009)을 발생시킵니다. 이 `max_length` 압축 해제 후 검사는 PR #11898(v3.13.3)에서 도입되었습니다. | **문서화된 알려진 제한 사항.** 일부 백엔드(특히 `isal_zlib`)는 `decompress()`에서 `max_length`를 엄격하게 지키지 않으며, 압축 해제 후 크기 검사가 실행되기 전에 최대 zlib 블록 하나만큼 초과할 수 있습니다. 바이트가 애플리케이션에 도달하기 전에 사후 검사가 여전히 이를 잡지만, 일시적인 초과 할당은 가능합니다. 문서화하고 모니터링합니다. |
| 3.10 | PMCE 컨텍스트 유지 | 기본 확장은 컨텍스트 인계(context takeover)를 요청합니다(RFC 7692 기본값에 따름). 사용자는 핸드셰이크를 통해 `server_no_context_takeover` / `client_no_context_takeover`를 협상할 수 있습니다. | 문서화된 설계 결정: RFC 7692 기본값(컨텍스트 인계)을 유지합니다. **사용자 대상 웹소켓 문서에 메모리 절충점을 기록합니다.** **사용자**: 메모리가 제한된 호스트에서 실행되는 오래 지속되는 세션에는 컨텍스트 인계를 사용하지 않도록 구성합니다. |
| 3.11 | UTF-8 유효성 검사 | 조립 후 엄격한 `bytes.decode("utf-8")`. | 없음. |
| 3.12 | 종료 코드 유효성 검사 | `reader_py.py:WebSocketReader._handle_frame`은 3000 미만의 코드를 `ALLOWED_CLOSE_CODES`와 대조해 검사합니다. 3000 이상의 코드는 허용됩니다(RFC가 라이브러리 / 비공개 용도로 예약한 것이므로 올바른 동작). | 없음. |
| 3.13 | 작성기의 단일 프레임 크기 | 없음. 호출자가 제어합니다. | **사용자**: 매우 큰(수 MiB를 넘는) 송신 페이로드는 단편화된 메시지로 나눕니다. `send_*` 한 번이 프레임 하나가 되어 중간 장치에 부담을 줄 수 있습니다. |
| 3.14 | Cython 대 순수 Python 마스크 동등성 | 둘 다 같은 키 순환으로 XOR을 구현하며, 동작이 동일합니다. | 마스크 헬퍼를 두 백엔드에 대해 나란히 실행하는 매개변수화된 테스트를 추가합니다([§6.1](#61-highest-leverage-recommendations) #3 참고). |
| 3.15 | 리더 백엔드 동등성 | `tests/test_websocket_parser.py`는 단일 `WebSocketReader` 심볼(임포트에서 선택된 쪽의 백엔드)을 임포트하므로, 각 CI 실행은 하나만 실행합니다. | `tests/test_http_parser.py`처럼 매개변수화합니다. `WebSocketReaderPython`과 `WebSocketReaderCython`(사용 가능할 때)을 명시적으로 임포트하고 둘 다에 대해 픽스처를 매개변수화합니다([§6.1](#61-highest-leverage-recommendations) #3 참고). |
| 3.16 | 오류 이후 버퍼링 한도 | 오직 프로토콜 오류만을 뜻하는 리더 EOF 이후에는 `client_proto.py:data_received`가 뒤따르는 것을 버리며, 서버는 그 대신 연결을 닫습니다(`web_protocol.py:data_received`). `set_parser()` *이전에* 버퍼링된 바이트는 리더가 받아야 할 실제 프레임이므로, `read_bufsize`(기본값 256 KiB)에서 트랜스포트를 일시 중지해 한도를 두고 버퍼가 비워지는 곳에서 재개합니다. 리더를 끝내 설치하지 않는 업그레이드된 응답은 그 일시 중지를 유지하며, 일시 중지된 트랜스포트에는 피어가 연결을 끊었다는 사실이 전달되지 않으므로 피어가 사라질 때가 아니라 응답이 닫히거나 수거될 때 회수됩니다. | 일시 중지하거나 닫는 대신 버립니다. 각 대안의 비용은 아래 요약을 참고하세요. **사용자**: 오래 지속되는 세션에는 `heartbeat`를 설정합니다. 피어는 클라이언트가 계속 바이트를 읽고 버리게 할 수 있으며, 그런 연결을 정리하는 것이 `heartbeat`입니다. |

**과거 권고 / 강화(요약).**

- **PR #11898** (3.13.3): PMCE 압축 해제 DoS 강화. `WebSocketReader._handle_frame`은 `max_msg_size + 1`의 `max_length` 상한으로 압축을 해제하고 초과 시 `MESSAGE_TOO_BIG`(1009)으로 거부합니다. 이는 웹소켓 피어에 대한 zip 폭탄 방식 공격의 주요 완화 조치입니다.
- **PR #12976**: 클라이언트가 `compress`를 전달하지 않고 `WebSocketReader`를 생성했기 때문에, 리더가 기본값 `compress=True`로 동작해 PMCE가 전혀 협상되지 않았을 때도 RSV1 프레임의 압축을 해제했습니다(위협 3.3. RFC 6455 §5.2는 그러한 프레임을 실패 처리하도록 요구합니다). `client.py:_ws_connect`에서 `compress=bool(compress)`를 전달하고 `WebSocketReader.__init__`의 `compress` / `decode_text` 기본값을 제거하여 수정했습니다.
- 현재까지 웹소켓 프레이밍 계층에 대해 공식 CVE가 발표된 적은 없습니다.
- **이슈 #13655**: 프로토콜 오류는 리더를 분리하지만 연결은 업그레이드 상태로 남겨 두므로, 피어가 `ResponseHandler._tail`로 무제한 데이터를 스트리밍할 수 있었습니다. `receive()`를 전혀 호출하지 않은 클라이언트에 32 MiB를 밀어 넣자 32 MiB의 `_tail`이 생겼습니다. 리더의 EOF 이후 도착하는 것을 버려 수정했습니다(위협 3.16). 두 가지 대안을 측정한 뒤 기각했습니다. 일시 중지는 피어의 FIN을 숨기므로 메모리 대신 소켓이 누적됩니다. 닫기는 트랜스포트를 쓸 수 없게 만들어 오류 이전에 큐에 들어간 메시지에 응답할 수 없으며, 이 때문에 Autobahn 클라이언트 러너가 깨졌습니다. 파서 설치 전 버퍼는 리더가 필요로 할 프레임이므로 버리는 대신 백프레셔로 제한합니다. 스스로 제한되는 것처럼 보였지만, 그 구간은 `resp.start()` 안에서 열리며 I/O를 수행하는 `TraceConfig.on_request_end`가 32 MiB 동안 이를 열어 두었습니다.

**미해결 질문.**

1. 서버 측 리더는 RFC 6455 §5.1에 따라 마스킹되지 않은 프레임을 거부해야 하는가(그리고 클라이언트 측은 마스킹된 프레임을 거부해야 하는가)? (위협 3.1, 권장.)
2. PRNG 마스크 원천(`random.getrandbits`)으로 충분한가, 아니면 `secrets`/`os.urandom`으로 옮겨야 하는가? (위협 3.2.)
3. 오래 지속되는 웹소켓 세션에서 메모리 증가를 제한하기 위해 `no_context_takeover` 기본값을 *강제*할 사용 사례가 있는가? (위협 3.10.)
