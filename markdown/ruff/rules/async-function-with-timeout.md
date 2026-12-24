<!-- 원문: https://docs.astral.sh/ruff/rules/async-function-with-timeout/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# async-function-with-timeout (ASYNC109)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.5.0">0.5.0</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27async-function-with-timeout%27%20OR%20ASYNC109)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_async%2Frules%2Fasync_function_with_timeout.rs#L79" target="_blank">소스 보기</a>
</small>

**[flake8-async](../rules.md#flake8-async-async)** 린터에서 가져온 규칙입니다.

## 하는 일

`timeout` 매개변수가 있는 `async` 함수 정의를 검사합니다.

## 왜 나쁜가요?

비동기 타임아웃 동작을 직접 구현하는 대신 `asyncio.timeout`, `trio.fail_after`, `anyio.move_on_after` 등 내장된 타임아웃 기능을 사용하는 것이 좋습니다.

이 규칙은 ["구조적 동시성(structured concurrency)"]["structured concurrency"]이라는 설계 패턴을 강제하려는 매우 주관적인 규칙입니다. 이 패턴에서는 `async` 함수가 타임아웃을 의식하지 않고, 대신 호출자가 컨텍스트 관리자로 해당 로직을 처리합니다.

## 세부 사항

이 규칙은 검사 중인 파일의 임포트를 분석하여 코드가 어떤 비동기 프레임워크를 사용하는지 감지하려고 합니다. 코드에서 `anyio` 임포트를 발견하면 `anyio`를 선택한 프레임워크로 가정하고, `trio` 임포트를 발견하면 `trio`로 가정하며, 둘 다 없으면 `asyncio`로 가정합니다. `asyncio.timeout`은 Python 3.11에 추가되었으므로, 사용 중인 프레임워크로 `asyncio`가 감지되면 구성된 [`target-version`][target-version]이 Python 3.11 미만으로 설정된 경우 이 규칙은 무시됩니다.

`asyncio.timeout`, `trio.fail_after`, `anyio.move_on_after`를 감싸는 함수의 경우 다른 매개변수 이름을 사용하면 이 규칙의 거짓 양성을 피할 수 있습니다.

이 규칙은 [`@typing.override`][override]로 데코레이트된 메서드를 예외로 둡니다. 하위 클래스 메서드에서 매개변수를 제거하면 그 메서드가 상위 클래스에 정의된 메서드를 호환되지 않게 재정의하게 되어, 타입 검사기가 리스코프 치환 원칙 위반을 지적할 수 있습니다. 재정의하는 메서드를 `@override`로 명시적으로 데코레이트하면, 그 메서드가 상위 클래스 메서드를 재정의하려는 것이며 타입 검사기가 이를 강제할 것임을 Ruff에 알립니다. 따라서 Ruff는 이러한 메서드에 이 규칙을 적용하지 않아야 함을 알 수 있습니다.

## 예제

```python
async def long_running_task(timeout): ...


async def main():
    await long_running_task(timeout=2)
```

다음과 같이 고칩니다.

```python
async def long_running_task(): ...


async def main():
    async with asyncio.timeout(2):
        await long_running_task()
```

## 참고 자료

- [`asyncio` 타임아웃](https://docs.python.org/3/library/asyncio-task.html#timeouts)
- [`anyio` 타임아웃](https://anyio.readthedocs.io/en/stable/cancellation.html)
- [`trio` 타임아웃](https://trio.readthedocs.io/en/stable/reference-core.html#cancellation-and-timeouts)

["structured concurrency"]: https://vorpus.org/blog/some-thoughts-on-asynchronous-api-design-in-a-post-asyncawait-world/#timeouts-and-cancellation
[override]: https://docs.python.org/3/library/typing.html#typing.override
[target-version]: ../settings.md#target-version
