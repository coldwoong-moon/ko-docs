<!-- 원문: https://docs.astral.sh/ruff/rules/lru-cache-call-without-arguments/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# lru-cache-call-without-arguments (UP011)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.155">v0.0.155</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27lru-cache-call-without-arguments%27%20OR%20UP011)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Flru_cache_call_without_arguments.rs#L42" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

`functools.lru_cache` 데코레이터의 불필요한 괄호를 검사합니다.

## 왜 나쁜가요?

Python 3.8부터 `functools.lru_cache`는 인수를 전달하지 않는 한 뒤에 괄호 없이 데코레이터로 사용할 수 있습니다.

## 예제

```python
import functools


@functools.lru_cache()
def foo(): ...
```

다음과 같이 고칩니다.

```python
import functools


@functools.lru_cache
def foo(): ...
```

## 옵션

- [`target-version`][target-version]

## 참고 자료

- [Python 문서: `@functools.lru_cache`](https://docs.python.org/3/library/functools.html#functools.lru_cache)
- [Let lru_cache be used as a decorator with no arguments](https://github.com/python/cpython/issues/80953)

[target-version]: ../settings.md#target-version
