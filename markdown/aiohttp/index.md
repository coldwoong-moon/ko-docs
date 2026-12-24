<!-- 원문: https://docs.aiohttp.org/en/stable/index.html | aiohttp 3.14.5 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# AIOHTTP에 오신 것을 환영합니다

[asyncio](glossary.md#term-asyncio)와 Python을 위한 비동기 HTTP 클라이언트/서버입니다.

현재 버전은 3.14.5입니다.

## 주요 기능

- [클라이언트](client.md#aiohttp-client)와 [HTTP 서버](web.md#aiohttp-web)를 모두 지원합니다.
- 콜백 지옥 없이 [서버 웹소켓](web_quickstart.md#aiohttp-web-websockets)과 [클라이언트 웹소켓](client_quickstart.md#aiohttp-client-websockets)을 모두 별도 준비 없이 지원합니다.
- 웹 서버는 [미들웨어](web_advanced.md#aiohttp-web-middlewares), [시그널](web_advanced.md#aiohttp-web-signals), 플러그인 방식의 라우팅을 갖추고 있습니다.
- 클라이언트는 요청/응답 처리를 사용자 지정하기 위한 [미들웨어](client_advanced.md#aiohttp-client-middleware)를 지원합니다.

## 라이브러리 설치

```bash
$ pip install aiohttp
```

클라이언트 API의 DNS 해석 속도를 높이려면 [aiodns](glossary.md#term-aiodns)도 설치할 수 있습니다. 이 옵션을 적극 권장합니다:

```bash
$ pip install aiodns
```

### 모든 속도 향상 패키지를 한 명령으로 설치하기

다음 명령은 `aiohttp`를 [aiodns](glossary.md#term-aiodns), `Brotli`와 함께 한 묶음으로 설치합니다. 이제 명령을 따로 입력할 필요가 없습니다!

```bash
$ pip install aiohttp[speedups]
```

## 시작하기

### 클라이언트 예제

```python
import aiohttp
import asyncio

async def main():

    async with aiohttp.ClientSession() as session:
        async with session.get('http://python.org') as response:

            print("Status:", response.status)
            print("Content-type:", response.headers['content-type'])

            html = await response.text()
            print("Body:", html[:15], "...")

asyncio.run(main())
```

다음과 같이 출력합니다:

```text
Status: 200
Content-type: text/html; charset=utf-8
Body: <!doctype html> ...
```

[requests](glossary.md#term-requests)를 쓰다가 오셨나요? [왜 이렇게 여러 줄이 필요한지](http_request_lifecycle.md#aiohttp-request-lifecycle) 읽어 보세요.

### 서버 예제:

```python
from aiohttp import web

async def handle(request):
    name = request.match_info.get('name', "Anonymous")
    text = "Hello, " + name
    return web.Response(text=text)

app = web.Application()
app.add_routes([web.get('/', handle),
                web.get('/{name}', handle)])

if __name__ == '__main__':
    web.run_app(app)
```

자세한 내용은 [클라이언트](client.md#aiohttp-client)와 [서버](web.md#aiohttp-web) 페이지를 참고하세요.

## 개발 모드

코드를 작성할 때는 Python의 [개발 모드](https://docs.python.org/3/library/devmode.html)(`python -X dev`)를 켜는 것을 권장합니다. asyncio에 활성화되는 추가 기능 외에도 aiohttp는 다음과 같이 동작합니다:

- 클라이언트 코드에서 엄격한 파서를 사용합니다(서버의 잘못된 형식의 응답을 찾아내는 데 도움이 될 수 있습니다).
- 몇 가지 추가 검사를 활성화합니다(특정 상황에서 경고가 발생합니다).

## aiohttp 3의 새로운 기능은?

aiohttp 3.0 메이저 릴리스의 변경 사항은 [aiohttp 3.0의 새로운 기능](whats_new_3_0.md#aiohttp-whats-new-3-0) 페이지를 참고하세요.

## 튜토리얼

[설문 조사 튜토리얼](https://aiohttp-demos.readthedocs.io/en/latest/preparations.html#aiohttp-demos-polls-beginning "(aiohttpdemos에서)")

## 소스 코드

프로젝트는 [GitHub](https://github.com/aio-libs/aiohttp)에서 호스팅됩니다

버그를 발견했거나 라이브러리를 개선할 제안이 있다면 언제든지 [버그 트래커](https://github.com/aio-libs/aiohttp/issues) 에 이슈를 등록해 주세요.

## 의존성

- *attrs*
- *multidict*
- *yarl*
- *선택 사항* 빠른 DNS 해석을 위한 [aiodns](glossary.md#term-aiodns). 이 라이브러리를 적극 권장합니다.

  ```bash
  $ pip install aiodns
  ```
- *선택 사항* brotli([**RFC 7932**](https://datatracker.ietf.org/doc/html/rfc7932.html)) 클라이언트 압축 지원을 위한 [Brotli](glossary.md#term-Brotli) 또는 [brotlicffi](glossary.md#term-brotlicffi).

  ```bash
  $ pip install Brotli
  ```

## 소통 채널

*aio-libs Discussions*: <https://github.com/aio-libs/aiohttp/discussions>

질문과 아이디어를 이곳에 자유롭게 올려 주세요.

*Matrix*: [#aio-libs:matrix.org](https://matrix.to/#/#aio-libs:matrix.org)

[Stack Overflow](https://stackoverflow.com/questions/tagged/aiohttp) 도 지원합니다. 그곳에 질문할 때는 *aiohttp* 태그를 달아 주세요.

## 기여하기

풀 리퀘스트를 만들기 전에 [기여자를 위한 안내](https://docs.aiohttp.org/en/stable/contributing.html#aiohttp-contributing)를 읽어 주세요.

## 저자와 라이선스

`aiohttp` 패키지는 대부분 Nikolay Kim과 Andrew Svetlov가 작성했습니다.

*Apache 2* 라이선스로 자유롭게 사용할 수 있습니다.

이 패키지를 자유롭게 개선하고 [GitHub](https://github.com/aio-libs/aiohttp)에 풀 리퀘스트를 보내 주세요.

## 하위 호환되지 않는 변경에 관한 정책

*aiohttp*는 하위 호환성을 유지합니다.

어떤 *공개 API*(메서드, 클래스, 함수 인자 등)를 사용 중단하더라도, 사용 중단을 포함한 새 릴리스를 낸 뒤 최소 1년 반 동안은 *사용 중단된 API*를 계속 쓸 수 있도록 보장합니다.

모든 사용 중단은 문서에 반영되며 [`DeprecationWarning`](../python/builtins/exceptions.md#DeprecationWarning "(in Python v3.15)")을 발생시킵니다.

아주 강력한 이유가 있을 때는 어쩔 수 없이 스스로 정한 규칙을 어기기도 합니다. 그 이유는 대부분 주요 API 변경 없이는 해결할 수 없는 치명적인 버그이지만, 이런 변경을 최대한 드물게 하려고 노력하고 있습니다.

## 목차

- [클라이언트](client.md)
  - [빠른 시작](client_quickstart.md)
  - [고급 사용법](client_advanced.md)
  - [클라이언트 미들웨어 쿡북](client_middleware_cookbook.md)
  - [레퍼런스](client_reference.md)
  - [추적 레퍼런스](tracing_reference.md)
  - [aiohttp 요청의 수명 주기](http_request_lifecycle.md)
- [서버](web.md)
  - [튜토리얼](https://demos.aiohttp.org)
  - [빠른 시작](web_quickstart.md)
  - [고급 사용법](web_advanced.md)
  - [저수준](web_lowlevel.md)
  - [레퍼런스](web_reference.md)
  - [로깅](logging.md)
  - [테스트](testing.md)
  - [배포](deployment.md)
- [유틸리티](utilities.md)
  - [추상 기반 클래스](abc.md)
  - [멀티파트 다루기](multipart.md)
  - [멀티파트 레퍼런스](multipart_reference.md)
  - [스트리밍 API](streams.md)
  - [공통 데이터 구조](structures.md)
  - [웹소켓 유틸리티](websocket_utilities.md)
- [자주 묻는 질문(FAQ)](faq.md)
  - [Flask처럼 @app.route 데코레이터를 만들 계획이 있나요?](faq.md#are-there-plans-for-an-app-route-decorator-like-in-flask)
  - [aiohttp에 Flask의 “blueprint”나 Django의 “app” 같은 개념이 있나요?](faq.md#does-aiohttp-have-a-concept-like-flask-s-blueprint-or-django-s-app)
  - [주어진 접두사로 시작하는 url과 일치하는 라우트는 어떻게 만드나요?](faq.md#how-do-i-create-a-route-that-matches-urls-with-a-given-prefix)
  - [핸들러가 접근할 수 있도록 데이터베이스 연결을 어디에 두어야 하나요?](faq.md#where-do-i-put-my-database-connection-so-handlers-can-access-it)
  - [미들웨어는 웹 핸들러가 사용할 데이터를 어떻게 저장할 수 있나요?](faq.md#how-can-middleware-store-data-for-web-handlers-to-use)
  - [핸들러가 서로 다른 소스에서 들어오는 이벤트를 병렬로 받을 수 있나요?](faq.md#can-a-handler-receive-incoming-events-from-different-sources-in-parallel)
  - [서버 쪽에서 프로그램으로 웹소켓을 닫으려면 어떻게 하나요?](faq.md#how-do-i-programmatically-close-a-websocket-server-side)
  - [특정 IP 주소에서 요청을 보내려면 어떻게 하나요?](faq.md#how-do-i-make-a-request-from-a-specific-ip-address)
  - [API 안정성과 사용 중단 정책은 어떻게 되나요?](faq.md#what-is-the-api-stability-and-deprecation-policy)
  - [애플리케이션 전체에 gzip 압축을 활성화하려면 어떻게 하나요?](faq.md#how-do-i-enable-gzip-compression-globally-for-my-entire-application)
  - [웹 서버 안에서 ClientSession을 어떻게 관리하나요?](faq.md#how-do-i-manage-a-clientsession-within-a-web-server)
  - [하위 애플리케이션에서 데이터베이스 연결에 어떻게 접근하나요?](faq.md#how-do-i-access-database-connections-from-a-subapplication)
  - [응답을 보낸 뒤 요청 핸들러에서 작업을 수행하려면 어떻게 하나요?](faq.md#how-do-i-perform-operations-in-a-request-handler-after-sending-the-response)
  - [사용자 지정 미들웨어 응답이 올바르게 동작하도록 하려면 어떻게 하나요?](faq.md#how-do-i-make-sure-my-custom-middleware-response-will-behave-correctly)
  - [이벤트 루프 밖에서 ClientSession을 만드는 것이 왜 위험한가요?](faq.md#why-is-creating-a-clientsession-outside-of-an-event-loop-dangerous)
- [기타](misc.md)
  - [에세이](essays.md)
  - [용어집](glossary.md)
  - [Changelog](https://docs.aiohttp.org/en/stable/changes.html)
  - [색인과 표](misc.md#indices-and-tables)
- [누가 aiohttp를 사용할까?](external.md)
  - [서드 파티 라이브러리](third_party.md)
  - [aiohttp로 만든 프로젝트](built_with.md)
  - [aiohttp로 운영되는 사이트](powered_by.md)
- [기여하기](https://docs.aiohttp.org/en/stable/contributing.html)
  - [Instructions for contributors](https://docs.aiohttp.org/en/stable/contributing.html#instructions-for-contributors)
  - [Preconditions for running aiohttp test suite](https://docs.aiohttp.org/en/stable/contributing.html#preconditions-for-running-aiohttp-test-suite)
  - [LLHTTP](https://docs.aiohttp.org/en/stable/contributing.html#llhttp)
  - [Run autoformatter](https://docs.aiohttp.org/en/stable/contributing.html#run-autoformatter)
  - [Run aiohttp test suite](https://docs.aiohttp.org/en/stable/contributing.html#run-aiohttp-test-suite)
  - [Code coverage](https://docs.aiohttp.org/en/stable/contributing.html#code-coverage)
  - [기타 도구](https://docs.aiohttp.org/en/stable/contributing.html#other-tools)
  - [Documentation](https://docs.aiohttp.org/en/stable/contributing.html#documentation)
  - [Spell checking](https://docs.aiohttp.org/en/stable/contributing.html#spell-checking)
  - [Preparing a pull request](https://docs.aiohttp.org/en/stable/contributing.html#preparing-a-pull-request)
  - [Changelog update](https://docs.aiohttp.org/en/stable/contributing.html#changelog-update)
  - [Making a pull request](https://docs.aiohttp.org/en/stable/contributing.html#making-a-pull-request)
  - [Backporting](https://docs.aiohttp.org/en/stable/contributing.html#backporting)
  - [How to become an aiohttp committer](https://docs.aiohttp.org/en/stable/contributing.html#how-to-become-an-aiohttp-committer)
- [Threat Model](https://docs.aiohttp.org/en/stable/threat_model.html)
  - [1. Library Overview](https://docs.aiohttp.org/en/stable/threat_model.html#library-overview)
  - [2. Methodology](https://docs.aiohttp.org/en/stable/threat_model.html#methodology)
  - [3. Overall Assets](https://docs.aiohttp.org/en/stable/threat_model.html#overall-assets)
  - [4. High-Level System Diagram](https://docs.aiohttp.org/en/stable/threat_model.html#high-level-system-diagram)
  - [5. Scope](https://docs.aiohttp.org/en/stable/threat_model.html#scope)
