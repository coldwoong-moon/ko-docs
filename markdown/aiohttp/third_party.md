<!-- 원문: https://docs.aiohttp.org/en/stable/third_party.html | aiohttp 3.14.5 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 서드 파티 라이브러리

aiohttp는 단지 HTTP 요청을 보내고 웹 서버를 만들기 위한 라이브러리가 아닙니다.

aiohttp *위에* 만들어진 라이브러리들의 토대이기도 합니다.

이 페이지는 그런 도구들의 목록입니다.

여러분의 오픈 소스 라이브러리가 아직 목록에 없다면 <https://github.com/aio-libs/aiohttp/> 에 풀 리퀘스트를 만들어 자유롭게 추가해 주세요

- 왜 여러분의 멋진 라이브러리를 이 목록에 넣고 싶을까요?
- 이 목록이 라이브러리의 인지도를 높여 주기 때문입니다. 사람들이 라이브러리를 쉽게 찾을 수 있게 됩니다.

## 공식 지원

이 목록에는 *aio-libs* 팀이 지원하며 <https://github.com/aio-libs> 에 있는 라이브러리가 들어 있습니다

### aiohttp 확장

- [aiohttp-apischema](https://github.com/aio-libs/aiohttp-apischema) [`aiohttp.web`](web.md#module-aiohttp.web "aiohttp.web")을 위한 자동 API 스키마 생성과 사용자 입력 검증을 제공합니다.
- [aiohttp-session](https://github.com/aio-libs/aiohttp-session) [`aiohttp.web`](web.md#module-aiohttp.web "aiohttp.web")을 위한 세션을 제공합니다.
- [aiohttp-debugtoolbar](https://github.com/aio-libs/aiohttp-debugtoolbar) [`aiohttp.web`](web.md#module-aiohttp.web "aiohttp.web")에 *디버그 도구 모음* 지원을 더하는 라이브러리입니다.
- [aiohttp-security](https://github.com/aio-libs/aiohttp-security) [`aiohttp.web`](web.md#module-aiohttp.web "aiohttp.web")을 위한 인증과 권한.
- [aiohttp-devtools](https://github.com/aio-libs/aiohttp-devtools) [`aiohttp.web`](web.md#module-aiohttp.web "aiohttp.web") 애플리케이션을 위한 개발 도구를 제공합니다.
- [aiohttp-cors](https://github.com/aio-libs/aiohttp-cors) aiohttp용 CORS 지원.
- [aiohttp-sse](https://github.com/aio-libs/aiohttp-sse) aiohttp용 서버 전송 이벤트(Server-sent events) 지원.
- [pytest-aiohttp](https://github.com/aio-libs/pytest-aiohttp) aiohttp 지원을 위한 pytest 플러그인.
- [aiohttp-mako](https://github.com/aio-libs/aiohttp-mako) aiohttp.web용 Mako 템플릿 렌더러.
- [aiohttp-jinja2](https://github.com/aio-libs/aiohttp-jinja2) aiohttp.web용 Jinja2 템플릿 렌더러.
- [aiozipkin](https://github.com/aio-libs/aiozipkin) aiohttp 클라이언트와 서버를 위한 분산 추적 계측.
- [aiocache](https://github.com/aio-libs/aiocache) 여러 백엔드를 지원하는 asyncio용 캐싱(프레임워크에 구애받지 않음)

### 데이터베이스 드라이버

- [aiopg](https://github.com/aio-libs/aiopg) PostgreSQL 비동기 드라이버.
- [aiomysql](https://github.com/aio-libs/aiomysql) MySQL 비동기 드라이버.
- [aioredis](https://github.com/aio-libs/aioredis) Redis 비동기 드라이버.

### 기타 도구

- [aiodocker](https://github.com/aio-libs/aiodocker) asyncio와 aiohttp에 기반한 Python Docker API 클라이언트.
- [aiobotocore](https://github.com/aio-libs/aiobotocore) aiohttp를 사용하는 botocore 라이브러리의 asyncio 지원.

## 승인된 서드 파티 라이브러리

이 라이브러리들은 `aio-libs`의 일부는 아니지만, 매우 잘 작성되었음이 입증되어 사용을 적극 권장합니다.

- [uvloop](https://github.com/MagicStack/uvloop) `libuv` 위에 구현한 아주 빠른 asyncio 이벤트 루프.

  표준 `asyncio` 대신 이것을 사용할 것을 적극 권장합니다.

### 데이터베이스 드라이버

- [asyncpg](https://github.com/MagicStack/asyncpg) 또 다른 PostgreSQL 비동기 드라이버. `aiopg`보다 훨씬 빠르지만 API가 달라서 그대로 대체할 수는 없습니다. 하지만 드라이버가 놀랄 만큼 빠르니 꼭 살펴보세요.

## OpenAPI / Swagger 확장

aiohttp 웹 서버에 [OpenAPI](https://swagger.io/docs/specification/about) 지원을 더하는 확장입니다.

- [aiohttp-apispec](https://github.com/maximdanilchenko/aiohttp-apispec) `aiohttp`와 `apispec`으로 REST API를 만들고 문서화합니다.
- [aiohttp_apiset](https://github.com/aamalev/aiohttp_apiset) swagger 명세를 사용해 라우트를 만드는 패키지.
- [aiohttp-pydantic](https://github.com/Maillol/aiohttp-pydantic) 함수 어노테이션에 따라 HTTP 요청의 본문, 쿼리 문자열, 헤더를 검증하고 OpenAPI 문서를 생성하는 `aiohttp.View`.
- [aiohttp-swagger](https://github.com/cr0hn/aiohttp-swagger) aiohttp 서버를 위한 Swagger API 문서 생성기.
- [aiohttp-swagger3](https://github.com/hh-h/aiohttp-swagger3) swagger 명세 3.0을 사용해 Swagger 문서를 만들고 aiohttp 요청을 검증하는 라이브러리.
- [aiohttp-swaggerify](https://github.com/dchaplinsky/aiohttp_swaggerify) aiohttp 엔드포인트의 swagger2.0 정의를 자동으로 생성하는 라이브러리.
- [aio-openapi](https://github.com/quantmind/aio-openapi) OpenAPI v3 명세로 Rest API를 제공하는 aiohttp용 비동기 웹 미들웨어. 선택적으로 PostgreSQL 데이터베이스 바인딩을 지원합니다.
- [rororo](https://github.com/playpauseandstop/rororo) 스키마 우선 방식으로 `aiohttp.web` OpenAPI 3 서버 애플리케이션을 구현합니다.

## 기타

다음은 앞의 분류에 속하지 않는, 알려진 다른 라이브러리들의 목록입니다.

이 라이브러리들의 품질은 보증할 수 없으므로 위험은 스스로 감수하고 사용하세요.

라이브러리를 먼저 여기에 추가하고, 시간이 지난 뒤 등급을 올려 달라고 요청하세요.

- [python-proxy-headers](https://github.com/proxymesh/python-proxy-headers) 프록시 서버에서 사용자 지정 응답 헤더를 받기 위한 `aiohttp_proxy` 확장을 제공합니다
- [octomachinery](https://octomachinery.dev) GitHub 앱과 GitHub Actions를 개발하기 위한 프레임워크.
- [aiomixcloud](https://github.com/amikrop/aiomixcloud) Python과 비동기 IO를 위한 Mixcloud API 래퍼.
- [aiohttp-cache](https://github.com/cr0hn/aiohttp-cache) aiohttp 서버를 위한 캐시 시스템.
- [aiohttp-validate](https://github.com/dchaplinsky/aiohttp_validate) json 스키마로 API 엔드포인트의 요청/응답을 검증하도록 돕는 간단한 라이브러리.
- [webargs](https://github.com/sloria/webargs) HTTP 요청 인자를 파싱하는 친절한 라이브러리. Flask, Django, Bottle, Tornado, Pyramid, webapp2, Falcon, aiohttp 등 인기 있는 웹 프레임워크를 내장 지원합니다.
- [aioauth-client](https://github.com/klen/aioauth-client) aiohttp용 OAuth 클라이언트.
- [aiohttpretty](https://github.com/CenterForOpenScience/aiohttpretty) aiohttp를 사용하는, asyncio와 호환되는 간단한 httpretty 모의 도구.
- [aioresponses](https://github.com/pnuckowski/aioresponses) python aiohttp 패키지에서 웹 요청을 모의하거나 가짜로 만드는 헬퍼.
- [aiohttp_utils](https://github.com/sloria/aiohttp_utils) aiohttp.web 애플리케이션을 만들기 위한 편리한 유틸리티.
- [aiohttpproxy](https://github.com/jmehnle/aiohttpproxy) 간단한 aiohttp HTTP 프록시.
- [aiohttp_traversal](https://github.com/zzzsochi/aiohttp_traversal) aiohttp.web을 위한 순회(traversal) 기반 라우터.
- [aiohttp_autoreload](https://github.com/anti1869/aiohttp_autoreload) 소스 코드가 바뀌면 aiohttp 서버를 자동으로 다시 로드합니다.
- [gidgethub](https://github.com/brettcannon/gidgethub) Python용 비동기 GitHub API 라이브러리.
- [aiohttp_jrpc](https://github.com/zloidemon/aiohttp_jrpc) aiohttp JSON-RPC 서비스.
- [fbemissary](https://github.com/cdunklau/fbemissary) asyncio와 aiohttp로 만든 Facebook Messenger 플랫폼용 봇 프레임워크.
- [aioslacker](https://github.com/wikibusiness/aioslacker) asyncio를 위한 slacker 래퍼.
- [aioreloader](https://github.com/and800/aioreloader) tornado reloader를 asyncio로 옮긴 것.
- [aiohttp_babel](https://github.com/jie/aiohttp_babel) aiohttp의 Babel 지역화 지원.
- [python-mocket](https://github.com/mindflayer/python-mocket) 웹 클라이언트를 포함한 온갖 소켓 사용자를 위한 소켓 모의 프레임워크.
- [aioraft](https://github.com/lisael/aioraft) aiohttp에 기반한 asyncio RAFT 알고리즘.
- [home-assistant](https://github.com/home-assistant/home-assistant) Python 3에서 실행되는 오픈 소스 홈 자동화 플랫폼.
- [discord.py](https://github.com/Rapptz/discord.py) Discord 클라이언트 라이브러리.
- [aiogram](https://github.com/aiogram/aiogram) asyncio와 aiohttp로 작성된 Telegram Bot API용 완전 비동기 라이브러리.
- [aiohttp-graphql](https://github.com/graphql-python/aiohttp-graphql) aiohttp용 GraphQL 및 GraphIQL 인터페이스.
- [aiohttp-sentry](https://github.com/underyx/aiohttp-sentry) Sentry에 오류를 보고하는 aiohttp 미들웨어.
- [aiohttp-datadog](https://github.com/underyx/aiohttp-datadog) DataDog에 지표를 보고하는 aiohttp 미들웨어.
- [async-v20](https://github.com/jamespeterschinner/async_v20) OANDA의 v20 API를 위한 비동기 FOREX 클라이언트.
- [aiohttp-jwt](https://github.com/hzlmn/aiohttp-jwt) JWT(JSON Web Token) 지원을 위한 aiohttp 미들웨어.
- [AWS Xray Python SDK](https://github.com/aws/aws-xray-sdk-python) Aiohttp 애플리케이션을 위한 네이티브 추적 지원.
- [GINO](https://github.com/fantix/gino) SQLAlchemy core 위에 만든 asyncio ORM으로, aiohttp 확장과 함께 제공됩니다.
- [New Relic](https://github.com/newrelic/newrelic-quickstarts/tree/main/quickstarts/python/aiohttp) [Python 애플리케이션 성능](https://newrelic.com/instant-observability/aiohttp) 지표를 New Relic에 보고하는 aiohttp 미들웨어.
- [eider-py](https://github.com/eider-rpc/eider-py) [Eider RPC 프로토콜](http://eider.readthedocs.io/) 의 Python 구현.
- [asynapplicationinsights](https://github.com/RobertoPrevato/asynapplicationinsights) `aiohttp` 클라이언트로 구현한 [Azure Application Insights](https://azure.microsoft.com/en-us/services/application-insights/) 클라이언트. 웹 앱의 원격 측정 데이터를 수집하는 `aiohttp` 서버용 미들웨어를 포함합니다.
- [aiogmaps](https://github.com/hzlmn/aiogmaps) Google Maps API 웹 서비스를 위한 비동기 클라이언트.
- [DBGR](https://github.com/JakubTesarek/dbgr) `aiohttp`로 HTTP API를 테스트하고 디버그하는 터미널 기반 도구.
- [aiohttp-middlewares](https://github.com/playpauseandstop/aiohttp-middlewares) `aiohttp.web` 애플리케이션을 위한 유용한 미들웨어 모음.
- [aiohttp-tus](https://github.com/pylotcode/aiohttp-tus) `aiohttp.web` 애플리케이션을 위한 [tus.io](https://tus.io) 프로토콜 구현.
- [aiohttp-sse-client](https://github.com/rtfol/aiohttp-sse-client) aiohttp에 기반한 Python 서버 전송 이벤트 클라이언트.
- [aiohttp-retry](https://github.com/inyutin/aiohttp_retry) 요청을 재시도하는 aiohttp 클라이언트 래퍼.
- [aiohttp-socks](https://github.com/romis2012/aiohttp-socks) aiohttp용 SOCKS 프록시 커넥터.
- [aiohttp-catcher](https://github.com/yuvalherziger/aiohttp-catcher) aiohttp 서버의 중앙 집중식 오류 처리를 위한 aiohttp 미들웨어 라이브러리.
- [rsocket](https://github.com/rsocket/rsocket-py) [RSocket 프로토콜](https://rsocket.io) 의 Python 구현.
- [nacl_middleware](https://github.com/CosmicDNA/nacl_middleware) http나 웹소켓 연결로 전송되는 데이터의 비대칭 암호화를 위한 aiohttp 미들웨어 라이브러리.
- [aiohttp-asgi-connector](https://github.com/thearchitector/aiohttp-asgi-connector) `ClientSession`으로 별도의 ASGI 애플리케이션과 직접 통신하기 위한 aiohttp 커넥터.
- [aiohttp-openmetrics](https://github.com/jelmer/aiohttp-openmetrics) Prometheus 지표를 노출하는 aiohttp 미들웨어.
- [wireup](https://github.com/maldoinc/wireup) 성능이 좋고 간결하며 사용하기 쉬운 의존성 주입 컨테이너.
- [aiointercept](https://github.com/Polandia94/aiointercept) 실제 aiohttp.web 테스트 서버로 라우팅하여 aiohttp HTTP 요청을 모의합니다.
- [interlock-cb](https://github.com/bagowix/interlock) 호스트마다 차단기를 하나씩 두는 aiohttp 클라이언트용 서킷 브레이커 미들웨어. 호스트 상태가 나쁜 동안에는 빠르게 실패하며, 실패율이나 느린 응답에 따라 작동합니다.
