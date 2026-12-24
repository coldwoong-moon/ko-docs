<!-- 원문: https://docs.astral.sh/ruff/rules/blocking-http-call-httpx-in-async-function/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# blocking-http-call-httpx-in-async-function (ASYNC212)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.15.0">0.15.0</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27blocking-http-call-httpx-in-async-function%27%20OR%20ASYNC212)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_async%2Frules%2Fblocking_http_call_httpx.rs#L40" target="_blank">소스 보기</a>
</small>

**[flake8-async](../rules.md#flake8-async-async)** 린터에서 가져온 규칙입니다.

## 하는 일

비동기 함수가 블로킹 httpx 클라이언트를 사용하지 않는지 검사합니다.

## 왜 나쁜가요?

블로킹 HTTP 호출로 비동기 함수를 블로킹하면 전체 이벤트 루프가 블로킹되어 HTTP 응답을 기다리는 동안 다른 태스크를 실행하지 못하므로 비동기 프로그래밍의 이점이 사라집니다.

블로킹 `httpx` 클라이언트 대신 비동기 클라이언트를 사용하세요.

## 예제

```python
import httpx


async def fetch():
    client = httpx.Client()
    response = client.get(...)
```

다음과 같이 고칩니다.

```python
import httpx


async def fetch():
    async with httpx.AsyncClient() as client:
        response = await client.get(...)
```
