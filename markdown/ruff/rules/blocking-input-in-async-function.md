<!-- 원문: https://docs.astral.sh/ruff/rules/blocking-input-in-async-function/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# blocking-input-in-async-function (ASYNC250)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.15.0">0.15.0</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27blocking-input-in-async-function%27%20OR%20ASYNC250)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_async%2Frules%2Fblocking_input.rs#L36" target="_blank">소스 보기</a>
</small>

**[flake8-async](../rules.md#flake8-async-async)** 린터에서 가져온 규칙입니다.

## 하는 일

비동기 함수에 사용자 입력을 블로킹 방식으로 받는 코드가 없는지 검사합니다.

## 왜 나쁜가요?

블로킹 입력 호출로 비동기 함수를 블로킹하면 전체 이벤트 루프가 블로킹되어 사용자 입력을 기다리는 동안 다른 태스크를 실행하지 못하므로 비동기 프로그래밍의 이점이 사라집니다.

블로킹 입력 호출을 직접 하는 대신, 입력 호출을 실행기(executor)로 감싸 블로킹 호출을 다른 스레드에서 실행하세요.

## 예제

```python
async def foo():
    username = input("Username:")
```

다음과 같이 고칩니다.

```python
import asyncio


async def foo():
    loop = asyncio.get_running_loop()
    username = await loop.run_in_executor(None, input, "Username:")
```
