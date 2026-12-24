<!-- 원문: https://docs.astral.sh/ruff/rules/unused-async/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unused-async (RUF029)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.4.0">v0.4.0</a>부터) ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unused-async%27%20OR%20RUF029)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Funused_async.rs#L39" target="_blank">소스 보기</a>
</small>

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

`async`로 선언되었지만 await를 사용하지 않고, 함수를 `async`로 선언해야 하는 다른 기능도 사용하지 않는 함수를 검사합니다.

## 왜 나쁜가요?

비동기가 아닌 함수를 `async`로 선언하는 것은 대개 실수이며, 함수를 호출할 수 있는 컨텍스트를 인위적으로 제한합니다. 경우에 따라서는 함수에 `async`를 표시하는 것이 의미를 가집니다. 예를 들어 비동기 테스트나 콜백은 `ContextVar`만 사용하더라도 비동기 실행 컨텍스트에서 실행해야 할 수 있습니다.

비동기 컨텍스트가 의도적인 경우 `await asyncio.sleep(0)` 같은 실제 await 표현식을 추가하거나 해당 함수에 대해 이 규칙을 비활성화하세요.

## 예제

```python
async def foo():
    bar()
```

다음과 같이 고칩니다.

```python
def foo():
    bar()
```
