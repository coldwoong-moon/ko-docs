<!-- 원문: https://docs.aiohttp.org/en/stable/whats_new_3_0.html | aiohttp 3.14.5 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# aiohttp 3.0의 새로운 기능

## 모든 곳에 async/await

가장 큰 변화는 `yield from` 지원을 없애고 모든 곳에 `async`/`await`를 사용하는 것입니다. 안녕, Python 3.4.

지원되는 최소 Python 버전은 이제 **3.5.3**입니다.

왜 *3.5.0*이 아닐까요? *3.5.3*에 중요한 변경이 있기 때문입니다. [`asyncio.get_event_loop()`](../python/library/asyncio-eventloop.md#asyncio.get_event_loop "(in Python v3.15)")가 *기본* 루프 대신 실행 중인 루프를 반환하는데, 둘은 다를 수 있습니다. 예:

```python
loop = asyncio.new_event_loop()
loop.run_until_complete(f())
```

[`asyncio.set_event_loop()`](../python/library/asyncio-eventloop.md#asyncio.set_event_loop "(in Python v3.15)")를 호출하지 않았으므로 기본 루프가 실제로 실행되는 루프와 같지 않다는 점에 유의하세요.

## 애플리케이션 러너

aiohttp 서버를 다른 asyncio 코드와 함께 실행할 수 있는지 묻는 사람이 끊이지 않았지만, [`aiohttp.web.run_app()`](web_reference.md#aiohttp.web.run_app "aiohttp.web.run_app")은 블로킹하는 동기 호출입니다.

aiohttp는 `run_app` 없이 애플리케이션을 시작하는 기능을 지원했지만 그 API는 매우 저수준이고 번거로웠습니다.

이제 애플리케이션 러너가 몇 줄의 코드로 이 일을 해결합니다. 자세한 내용은 [애플리케이션 러너](web_advanced.md#aiohttp-web-app-runners)를 참고하세요.

## 클라이언트 추적

오래 기다려 온 또 다른 기능은 클라이언트 요청의 수명 주기 추적입니다. 클라이언트 요청이 언제, 왜 연결 수립을 기다리거나 서버 응답 헤더를 받는 데 시간을 쓰는지 알아낼 수 있습니다.

이제 요청 처리의 모든 단계에 특별한 시그널 핸들러를 등록하면 가능합니다. 이 기능에 관한 자세한 내용은 [클라이언트 추적](client_advanced.md#aiohttp-client-tracing)에 있습니다.

## HTTPS 지원

안타깝게도 asyncio에는 [https://историк.рф](https://%D0%B8%D1%81%D1%82%D0%BE%D1%80%D0%B8%D0%BA.%D1%80%D1%84) 나 [https://雜草工作室.香港](https://%E9%9B%9C%E8%8D%89%E5%B7%A5%E4%BD%9C%E5%AE%A4.%E9%A6%99%E6%B8%AF) 같은 비 ASCII 사이트 DNS 이름의 SSL 인증서를 검사하는 데 버그가 있습니다.

이 버그는 곧 나올 Python 3.7에서만 수정되었습니다(이 변경에는 [`ssl`](../python/library/ssl.md#module-ssl "(in Python v3.15)") API의 하위 호환성을 깨는 일이 필요합니다).

aiohttp는 더 오래된 Python 버전(3.5와 3.6)을 위한 수정 사항을 설치합니다.

## 오래된 API 제거

새 메이저 버전으로의 전환은 이미 사용 중단된 기능을 제거할 좋은 기회입니다.

이 릴리스에서는 많은 것이 제거되었습니다. 자세한 내용은 [Changelog](https://docs.aiohttp.org/en/stable/changes.html#aiohttp-changes)를 참고하세요.

제거된 것은 모두 이미 사용 중단으로 표시되었거나 매우 저수준의 구현 세부 사항과 관련된 것입니다.

사용자 코드가 [`DeprecationWarning`](../python/builtins/exceptions.md#DeprecationWarning "(in Python v3.15)")을 발생시키지 않았다면 aiohttp 3.0과 호환될 가능성이 높습니다.

## 요약

aiohttp 3.0 릴리스를 즐기세요!

전체 변경 로그는 여기에 있습니다: [Changelog](https://docs.aiohttp.org/en/stable/changes.html#aiohttp-changes).
