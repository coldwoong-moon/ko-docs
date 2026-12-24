<!-- 원문: https://docs.aiohttp.org/en/stable/tracing_reference.html | aiohttp 3.14.5 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 추적 레퍼런스

버전 3.0에 추가.

클라이언트 추적 API의 레퍼런스입니다.

더 보기

추적 사용 방법은 [클라이언트 추적](client_advanced.md#aiohttp-client-tracing)을 참고하세요.

## 요청의 수명 주기

요청은 다음 단계들과 그에 대응하는 폴백을 거칩니다.

### 개요

digraph {
start[shape=point, xlabel="start", width="0.1"];
redirect[shape=box];
end[shape=point, xlabel="end ", width="0.1"];
exception[shape=oval];
acquire_connection[shape=box];
headers_received[shape=box];
headers_sent[shape=box];
chunk_sent[shape=box];
chunk_received[shape=box];
start -> acquire_connection;
acquire_connection -> headers_sent;
headers_sent -> headers_received;
headers_sent -> chunk_sent;
chunk_sent -> chunk_sent;
chunk_sent -> headers_received;
headers_received -> chunk_received;
chunk_received -> chunk_received;
chunk_received -> end;
headers_received -> redirect;
headers_received -> end;
redirect -> headers_sent;
chunk_received -> exception;
chunk_sent -> exception;
headers_sent -> exception;
}

| 이름 | 설명 |
| --- | --- |
| start | on_request_start |
| redirect | on_request_redirect |
| acquire_connection | 연결 획득 |
| headers_received |  |
| exception | on_request_exception |
| end | on_request_end |
| headers_sent | on_request_headers_sent |
| chunk_sent | on_request_chunk_sent |
| chunk_received | on_response_chunk_received |

### 연결 획득

digraph {
begin[shape=point, xlabel="begin", width="0.1"];
end[shape=point, xlabel="end ", width="0.1"];
exception[shape=oval];
queued_start[shape=box];
queued_end[shape=box];
create_start[shape=box];
create_end[shape=box];
reuseconn[shape=box];
resolve_dns[shape=box];
sock_connect[shape=box];
begin -> reuseconn;
begin -> create_start;
create_start -> resolve_dns;
resolve_dns -> exception;
resolve_dns -> sock_connect;
sock_connect -> exception;
sock_connect -> create_end -> end;
begin -> queued_start;
queued_start -> queued_end;
queued_end -> reuseconn;
queued_end -> create_start;
reuseconn -> end;
}

| 이름 | 설명 |
| --- | --- |
| begin |  |
| end |  |
| queued_start | on_connection_queued_start |
| create_start | on_connection_create_start |
| reuseconn | on_connection_reuseconn |
| queued_end | on_connection_queued_end |
| create_end | on_connection_create_end |
| exception | 예외 발생 |
| resolve_dns | DNS 해석 |
| sock_connect | 연결 수립 |

### DNS 해석

digraph {
begin[shape=point, xlabel="begin", width="0.1"];
end[shape=point, xlabel="end", width="0.1"];
exception[shape=oval];
resolve_start[shape=box];
resolve_end[shape=box];
cache_hit[shape=box];
cache_miss[shape=box];
begin -> cache_hit -> end;
begin -> cache_miss -> resolve_start;
resolve_start -> resolve_end -> end;
resolve_start -> exception;
}

| 이름 | 설명 |
| --- | --- |
| begin |  |
| end |  |
| exception | 예외 발생 |
| resolve_end | on_dns_resolvehost_end |
| resolve_start | on_dns_resolvehost_start |
| cache_hit | on_dns_cache_hit |
| cache_miss | on_dns_cache_miss |

## 클래스

**class aiohttp.TraceConfig(*trace_config_ctx_factory=SimpleNamespace*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/tracing.html#TraceConfig)**
  Trace config는 요청 흐름의 여러 부분과 관련된 여러 이벤트를 사용해 [`ClientSession`](client_reference.md#aiohttp.ClientSession "aiohttp.ClientSession") 객체가 시작한 요청을 추적하는 데 쓰이는 설정 객체입니다.

  **매개변수:**
    **trace_config_ctx_factory** – 추적 컨텍스트를 만드는 데 사용하는 팩토리. 기본 클래스로 [`types.SimpleNamespace`](../python/library/types.md#types.SimpleNamespace "(in Python v3.15)")를 사용합니다

  **trace_config_ctx(*trace_request_ctx=None*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/tracing.html#TraceConfig.trace_config_ctx)**
    **매개변수:**
      **trace_request_ctx** – `trace_config_ctx_factory`에 키워드 인자로 전달하는 데 사용됩니다.

    설정에서 새 추적 컨텍스트를 만듭니다.

  모든 시그널 핸들러는 다음 시그니처를 가져야 합니다:

  ```python
  async def on_signal(session, context, params): ...
  ```

  여기서 `session`은 [`ClientSession`](client_reference.md#aiohttp.ClientSession "aiohttp.ClientSession") 인스턴스, `context`는 [`trace_config_ctx()`](#aiohttp.TraceConfig.trace_config_ctx "aiohttp.TraceConfig.trace_config_ctx") 호출이 반환한 객체, `params`는 시그널 매개변수를 담은 데이터 클래스입니다. `params`의 타입은 구독한 시그널에 따라 다르며 아래에서 설명합니다.

  **on_request_start**
    요청이 시작될 때 실행될 시그널에 접근하는 프로퍼티입니다.

    `params`는 [`aiohttp.TraceRequestStartParams`](#aiohttp.TraceRequestStartParams "aiohttp.TraceRequestStartParams") 인스턴스입니다.

  **on_request_chunk_sent**
    요청 본문의 청크가 전송될 때 실행될 시그널에 접근하는 프로퍼티입니다.

    `params`는 [`aiohttp.TraceRequestChunkSentParams`](#aiohttp.TraceRequestChunkSentParams "aiohttp.TraceRequestChunkSentParams") 인스턴스입니다.

    버전 3.1에 추가.

  **on_response_chunk_received**
    응답 본문의 청크를 받을 때 실행될 시그널에 접근하는 프로퍼티입니다.

    `params`는 [`aiohttp.TraceResponseChunkReceivedParams`](#aiohttp.TraceResponseChunkReceivedParams "aiohttp.TraceResponseChunkReceivedParams") 인스턴스입니다.

    버전 3.1에 추가.

  **on_request_redirect**
    요청 흐름 중에 리디렉션이 일어날 때 실행될 시그널에 접근하는 프로퍼티입니다.

    `params`는 [`aiohttp.TraceRequestRedirectParams`](#aiohttp.TraceRequestRedirectParams "aiohttp.TraceRequestRedirectParams") 인스턴스입니다.

  **on_request_end**
    요청이 끝날 때 실행될 시그널에 접근하는 프로퍼티입니다.

    `params`는 [`aiohttp.TraceRequestEndParams`](#aiohttp.TraceRequestEndParams "aiohttp.TraceRequestEndParams") 인스턴스입니다.

  **on_request_exception**
    요청이 예외로 끝날 때 실행될 시그널에 접근하는 프로퍼티입니다.

    `params`는 [`aiohttp.TraceRequestExceptionParams`](#aiohttp.TraceRequestExceptionParams "aiohttp.TraceRequestExceptionParams") 인스턴스입니다.

  **on_connection_queued_start**
    요청이 사용할 수 있는 연결을 기다리며 대기열에 들어갔을 때 실행될 시그널에 접근하는 프로퍼티입니다.

    `params`는 [`aiohttp.TraceConnectionQueuedStartParams`](#aiohttp.TraceConnectionQueuedStartParams "aiohttp.TraceConnectionQueuedStartParams") 인스턴스입니다.

  **on_connection_queued_end**
    대기열에 있던 요청에 사용할 수 있는 연결이 생겼을 때 실행될 시그널에 접근하는 프로퍼티입니다.

    `params`는 [`aiohttp.TraceConnectionQueuedEndParams`](#aiohttp.TraceConnectionQueuedEndParams "aiohttp.TraceConnectionQueuedEndParams") 인스턴스입니다.

  **on_connection_create_start**
    요청이 새 연결을 만들 때 실행될 시그널에 접근하는 프로퍼티입니다.

    `params`는 [`aiohttp.TraceConnectionCreateStartParams`](#aiohttp.TraceConnectionCreateStartParams "aiohttp.TraceConnectionCreateStartParams") 인스턴스입니다.

  **on_connection_create_end**
    새 연결을 만든 요청이 연결 생성을 마쳤을 때 실행될 시그널에 접근하는 프로퍼티입니다.

    `params`는 [`aiohttp.TraceConnectionCreateEndParams`](#aiohttp.TraceConnectionCreateEndParams "aiohttp.TraceConnectionCreateEndParams") 인스턴스입니다.

  **on_connection_reuseconn**
    요청이 연결을 재사용할 때 실행될 시그널에 접근하는 프로퍼티입니다.

    `params`는 [`aiohttp.TraceConnectionReuseconnParams`](#aiohttp.TraceConnectionReuseconnParams "aiohttp.TraceConnectionReuseconnParams") 인스턴스입니다.

  **on_dns_resolvehost_start**
    요청이 관련 도메인을 해석하기 시작할 때 실행될 시그널에 접근하는 프로퍼티입니다.

    `params`는 [`aiohttp.TraceDnsResolveHostStartParams`](#aiohttp.TraceDnsResolveHostStartParams "aiohttp.TraceDnsResolveHostStartParams") 인스턴스입니다.

  **on_dns_resolvehost_end**
    요청이 관련 도메인의 해석을 마쳤을 때 실행될 시그널에 접근하는 프로퍼티입니다.

    `params`는 [`aiohttp.TraceDnsResolveHostEndParams`](#aiohttp.TraceDnsResolveHostEndParams "aiohttp.TraceDnsResolveHostEndParams") 인스턴스입니다.

  **on_dns_cache_hit**
    요청이 관련 도메인에 대해 캐시된 DNS 해석 결과를 사용할 수 있었을 때 실행될 시그널에 접근하는 프로퍼티입니다.

    `params`는 [`aiohttp.TraceDnsCacheHitParams`](#aiohttp.TraceDnsCacheHitParams "aiohttp.TraceDnsCacheHitParams") 인스턴스입니다.

  **on_dns_cache_miss**
    요청이 관련 도메인에 대해 캐시된 DNS 해석 결과를 사용할 수 없었을 때 실행될 시그널에 접근하는 프로퍼티입니다.

    `params`는 [`aiohttp.TraceDnsCacheMissParams`](#aiohttp.TraceDnsCacheMissParams "aiohttp.TraceDnsCacheMissParams") 인스턴스입니다.

  **on_request_headers_sent**
    요청 헤더가 전송될 때 실행될 시그널에 접근하는 프로퍼티입니다.

    `params`는 [`aiohttp.TraceRequestHeadersSentParams`](#aiohttp.TraceRequestHeadersSentParams "aiohttp.TraceRequestHeadersSentParams") 인스턴스입니다.

    버전 3.8에 추가.

**class aiohttp.TraceRequestStartParams[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/tracing.html#TraceRequestStartParams)**
  자세한 내용은 [`TraceConfig.on_request_start`](#aiohttp.TraceConfig.on_request_start "aiohttp.TraceConfig.on_request_start")을 참고하세요.

  **method**
    요청을 보내는 데 사용할 메서드.

  **url**
    요청에 사용할 URL.

  **headers**
    요청에 사용할 헤더. 변경할 수 있습니다.

**class aiohttp.TraceRequestChunkSentParams[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/tracing.html#TraceRequestChunkSentParams)**
  버전 3.1에 추가.

  자세한 내용은 [`TraceConfig.on_request_chunk_sent`](#aiohttp.TraceConfig.on_request_chunk_sent "aiohttp.TraceConfig.on_request_chunk_sent")을 참고하세요.

  **method**
    요청을 보내는 데 사용할 메서드.

  **url**
    요청에 사용할 URL.

  **chunk**
    전송된 청크의 바이트

**class aiohttp.TraceResponseChunkReceivedParams[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/tracing.html#TraceResponseChunkReceivedParams)**
  버전 3.1에 추가.

  자세한 내용은 [`TraceConfig.on_response_chunk_received`](#aiohttp.TraceConfig.on_response_chunk_received "aiohttp.TraceConfig.on_response_chunk_received")을 참고하세요.

  **method**
    요청을 보내는 데 사용할 메서드.

  **url**
    요청에 사용할 URL.

  **chunk**
    받은 청크의 바이트

**class aiohttp.TraceRequestEndParams[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/tracing.html#TraceRequestEndParams)**
  자세한 내용은 [`TraceConfig.on_request_end`](#aiohttp.TraceConfig.on_request_end "aiohttp.TraceConfig.on_request_end")을 참고하세요.

  **method**
    요청을 보내는 데 사용된 메서드.

  **url**
    요청에 사용된 URL.

  **headers**
    요청에 사용된 헤더.

  **response**
    응답 [`ClientResponse`](client_reference.md#aiohttp.ClientResponse "aiohttp.ClientResponse").

**class aiohttp.TraceRequestExceptionParams[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/tracing.html#TraceRequestExceptionParams)**
  자세한 내용은 [`TraceConfig.on_request_exception`](#aiohttp.TraceConfig.on_request_exception "aiohttp.TraceConfig.on_request_exception")을 참고하세요.

  **method**
    요청을 보내는 데 사용된 메서드.

  **url**
    요청에 사용된 URL.

  **headers**
    요청에 사용된 헤더.

  **exception**
    요청 중에 발생한 예외.

**class aiohttp.TraceRequestRedirectParams[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/tracing.html#TraceRequestRedirectParams)**
  자세한 내용은 [`TraceConfig.on_request_redirect`](#aiohttp.TraceConfig.on_request_redirect "aiohttp.TraceConfig.on_request_redirect")을 참고하세요.

  **method**
    이 리디렉션 요청을 얻는 데 사용된 메서드.

  **url**
    이 리디렉션 요청에 사용된 URL.

  **headers**
    이 리디렉션에 사용된 헤더.

  **response**
    리디렉션에서 얻은 응답 [`ClientResponse`](client_reference.md#aiohttp.ClientResponse "aiohttp.ClientResponse").

**class aiohttp.TraceConnectionQueuedStartParams[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/tracing.html#TraceConnectionQueuedStartParams)**
  자세한 내용은 [`TraceConfig.on_connection_queued_start`](#aiohttp.TraceConfig.on_connection_queued_start "aiohttp.TraceConfig.on_connection_queued_start")을 참고하세요.

  현재는 어트리뷰트가 없습니다.

**class aiohttp.TraceConnectionQueuedEndParams[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/tracing.html#TraceConnectionQueuedEndParams)**
  자세한 내용은 [`TraceConfig.on_connection_queued_end`](#aiohttp.TraceConfig.on_connection_queued_end "aiohttp.TraceConfig.on_connection_queued_end")을 참고하세요.

  현재는 어트리뷰트가 없습니다.

**class aiohttp.TraceConnectionCreateStartParams[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/tracing.html#TraceConnectionCreateStartParams)**
  자세한 내용은 [`TraceConfig.on_connection_create_start`](#aiohttp.TraceConfig.on_connection_create_start "aiohttp.TraceConfig.on_connection_create_start")을 참고하세요.

  현재는 어트리뷰트가 없습니다.

**class aiohttp.TraceConnectionCreateEndParams[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/tracing.html#TraceConnectionCreateEndParams)**
  자세한 내용은 [`TraceConfig.on_connection_create_end`](#aiohttp.TraceConfig.on_connection_create_end "aiohttp.TraceConfig.on_connection_create_end")을 참고하세요.

  현재는 어트리뷰트가 없습니다.

**class aiohttp.TraceConnectionReuseconnParams[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/tracing.html#TraceConnectionReuseconnParams)**
  자세한 내용은 [`TraceConfig.on_connection_reuseconn`](#aiohttp.TraceConfig.on_connection_reuseconn "aiohttp.TraceConfig.on_connection_reuseconn")을 참고하세요.

  현재는 어트리뷰트가 없습니다.

**class aiohttp.TraceDnsResolveHostStartParams[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/tracing.html#TraceDnsResolveHostStartParams)**
  자세한 내용은 [`TraceConfig.on_dns_resolvehost_start`](#aiohttp.TraceConfig.on_dns_resolvehost_start "aiohttp.TraceConfig.on_dns_resolvehost_start")을 참고하세요.

  **host**
    해석할 호스트.

**class aiohttp.TraceDnsResolveHostEndParams[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/tracing.html#TraceDnsResolveHostEndParams)**
  자세한 내용은 [`TraceConfig.on_dns_resolvehost_end`](#aiohttp.TraceConfig.on_dns_resolvehost_end "aiohttp.TraceConfig.on_dns_resolvehost_end")을 참고하세요.

  **host**
    해석된 호스트.

**class aiohttp.TraceDnsCacheHitParams[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/tracing.html#TraceDnsCacheHitParams)**
  자세한 내용은 [`TraceConfig.on_dns_cache_hit`](#aiohttp.TraceConfig.on_dns_cache_hit "aiohttp.TraceConfig.on_dns_cache_hit")을 참고하세요.

  **host**
    캐시에서 찾은 호스트.

**class aiohttp.TraceDnsCacheMissParams[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/tracing.html#TraceDnsCacheMissParams)**
  자세한 내용은 [`TraceConfig.on_dns_cache_miss`](#aiohttp.TraceConfig.on_dns_cache_miss "aiohttp.TraceConfig.on_dns_cache_miss")을 참고하세요.

  **host**
    캐시에서 찾지 못한 호스트.

**class aiohttp.TraceRequestHeadersSentParams[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/tracing.html#TraceRequestHeadersSentParams)**
  자세한 내용은 [`TraceConfig.on_request_headers_sent`](#aiohttp.TraceConfig.on_request_headers_sent "aiohttp.TraceConfig.on_request_headers_sent")을 참고하세요.

  버전 3.8에 추가.

  **method**
    요청을 보내는 데 사용할 메서드.

  **url**
    요청에 사용할 URL.

  **headers**
    요청에 사용할 헤더.
