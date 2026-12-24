<!-- 원문: https://docs.aiohttp.org/en/stable/http_request_lifecycle.html | aiohttp 3.14.5 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# aiohttp 요청의 수명 주기

## aiohttp 클라이언트 API는 왜 이런 모습일까?

aiohttp를 처음 사용하면 단순한 HTTP 요청이 한 단계가 아니라 최대 세 단계로 수행된다는 점을 알아차릴 것입니다:

```python
async with aiohttp.ClientSession() as session:
    async with session.get('http://python.org') as response:
        print(await response.text())
```

아주 인기 있는 [requests](glossary.md#term-requests) 같은 다른 라이브러리를 쓰다가 온 경우에는 특히 뜻밖입니다. 거기서는 “hello world”가 다음과 같기 때문입니다:

```python
response = requests.get('http://python.org')
print(response.text)
```

그렇다면 aiohttp 코드는 왜 이렇게 장황할까요?

aiohttp는 비동기이므로, 그 API는 논블로킹 네트워크 작업을 최대한 활용하도록 설계되었습니다. 이런 코드에서 requests는 세 번 블로킹하며 이를 드러내지 않고 처리하지만, aiohttp는 이벤트 루프에 컨텍스트를 전환할 기회를 세 번 줍니다:

- `.get()`을 수행할 때 두 라이브러리 모두 원격 서버에 GET 요청을 보냅니다. aiohttp에서 이것은 비동기 I/O를 뜻하며, 여기서는 `async with`로 표시됩니다. 이는 블로킹하지 않을 뿐 아니라 깔끔하게 마무리된다는 것도 보장합니다.
- requests에서 `response.text`를 수행할 때는 그저 어트리뷰트를 읽을 뿐입니다. `.get()` 호출이 이미 블로킹 방식으로 응답 페이로드 전체를 미리 적재하고 디코딩했기 때문입니다. aiohttp는 `.get()`이 실행될 때 헤더만 적재하고, 본문을 적재하는 비용을 나중에 두 번째 비동기 작업에서 치를지 여러분이 결정하게 합니다. 그래서 `await response.text()`가 필요합니다.
- `async with aiohttp.ClientSession()`은 블록에 들어갈 때는 I/O를 수행하지 않지만, 블록이 끝날 때 남아 있는 모든 리소스가 올바르게 닫히도록 보장합니다. 이것도 비동기로 이루어지므로 그렇게 표시해야 합니다. 세션은 성능 도구이기도 합니다. 연결 풀을 대신 관리하여, 요청마다 새 연결을 열고 닫는 대신 연결을 재사용할 수 있게 해 주기 때문입니다. [커넥터 객체를 전달해 풀 크기를 관리](https://docs.aiohttp.org/en/stable/http_request_lifecycle/client_advanced.html.html#limiting-connection-pool-size) 할 수도 있습니다.

## 모범 사례로서 세션 사용하기

사실 requests 라이브러리도 세션 시스템을 제공합니다. 실제로 다음과 같이 할 수 있습니다:

```python
with requests.Session() as session:
    response = session.get('http://python.org')
    print(response.text)
```

다만 그것이 기본 동작이 아니며, 문서 앞부분에서 알려 주지도 않습니다. 그래서 대부분의 사용자는 성능에서 손해를 보지만 빠르게 시작할 수 있습니다. requests로서는 이해할 만한 절충입니다. “인간을 위한 HTTP”가 목표이고, 이 맥락에서는 단순함이 언제나 성능보다 중요했기 때문입니다.

하지만 aiohttp를 사용한다는 것은 비동기 프로그래밍, 즉 반대쪽 절충을 하는 패러다임을 선택한다는 뜻입니다. 더 나은 성능을 위해 더 장황해지는 것입니다. 그래서 라이브러리의 기본 동작도 이를 반영하여, 처음부터 성능이 좋은 모범 사례를 사용하도록 권장합니다.

## ClientSession은 어떻게 사용할까?

기본적으로 [`aiohttp.ClientSession`](client_reference.md#aiohttp.ClientSession "aiohttp.ClientSession") 객체는 최대 100개의 연결을 가진 커넥터를 보유하고 나머지는 대기열에 넣습니다. 이는 상당히 큰 수입니다. 태스크에 리소스 조정이 필요한지 고려하기라도 하려면 먼저 백 개의 서로 다른 서버(페이지가 아닙니다!)에 동시에 연결되어 있어야 한다는 뜻입니다.

사실 세션 객체는 사용자가 브라우저를 켜고 닫는 것에 비유할 수 있습니다. 새 탭을 열 때마다 매번 그렇게 하는 것은 말이 되지 않습니다.

따라서 세션 객체를 재사용하며 거기서 많은 요청을 보내야 합니다. 대부분의 스크립트와 평균적인 규모의 소프트웨어에서는 세션을 하나만 만들어 프로그램 실행 내내 재사용하면 됩니다. 함수의 매개변수로 세션을 넘겨줄 수도 있습니다. 예를 들어 전형적인 “hello world”:

```python
import aiohttp
import asyncio

async def main():
    async with aiohttp.ClientSession() as session:
        async with session.get('http://python.org') as response:
            html = await response.text()
            print(html)

asyncio.run(main())
```

이것은 다음과 같이 바꿀 수 있습니다:

```python
import aiohttp
import asyncio

async def fetch(session, url):
    async with session.get(url) as response:
        return await response.text()

async def main():
    async with aiohttp.ClientSession() as session:
        html = await fetch(session, 'http://python.org')
        print(html)

asyncio.run(main())
```

더 복잡한 코드 베이스에서는 코드 어디서나 세션 객체를 가져올 수 있는 중앙 레지스트리를 만들거나, 세션에 대한 참조를 보유하는 상위 수준의 `Client` 클래스를 만들 수도 있습니다.

그렇다면 세션 객체를 둘 이상 만들어야 하는 때는 언제일까요? 리소스를 더 세밀하게 관리하고 싶을 때입니다:

- 공통 설정으로 연결을 묶고 싶을 때. 예: 세션은 보유한 모든 연결이 공유하는 쿠키, 헤더, 타임아웃 값 등을 설정할 수 있습니다.
- 여러 스레드가 필요하고 스레드 간에 가변 객체를 공유하고 싶지 않을 때.
- 여러 연결 풀을 두어 서로 다른 대기열의 이점을 얻고 우선순위를 할당하고 싶을 때. 예: 한 세션은 대기열을 전혀 쓰지 않고 우선순위가 높은 요청에 쓰고, 다른 세션은 작은 동시성 한도와 아주 긴 대기열을 두어 중요하지 않은 요청에 씁니다.
