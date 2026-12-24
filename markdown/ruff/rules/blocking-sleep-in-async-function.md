<!-- 원문: https://docs.astral.sh/ruff/rules/blocking-sleep-in-async-function/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# blocking-sleep-in-async-function (ASYNC251)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.5.0">0.5.0</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27blocking-sleep-in-async-function%27%20OR%20ASYNC251)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_async%2Frules%2Fblocking_sleep.rs#L38" target="_blank">소스 보기</a>
</small>

**[flake8-async](../rules.md#flake8-async-async)** 린터에서 가져온 규칙입니다.

## 하는 일

비동기 함수가 `time.sleep`을 호출하지 않는지 검사합니다.

## 왜 나쁜가요?

`time.sleep` 호출로 비동기 함수를 블로킹하면 전체 이벤트 루프가 블로킹되어 `time.sleep`을 기다리는 동안 다른 태스크를 실행하지 못하므로 비동기 프로그래밍의 이점이 사라집니다.

`time.sleep` 대신 `asyncio.sleep`을 사용하세요.

## 예제

```python
import time


async def fetch():
    time.sleep(1)
```

다음과 같이 고칩니다.

```python
import asyncio


async def fetch():
    await asyncio.sleep(1)
```
