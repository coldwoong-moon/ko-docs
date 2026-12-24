<!-- 원문: https://docs.astral.sh/ruff/rules/lru-cache-with-maxsize-none/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# lru-cache-with-maxsize-none (UP033)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.225">v0.0.225</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27lru-cache-with-maxsize-none%27%20OR%20UP033)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Flru_cache_with_maxsize_none.rs#L48" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

`maxsize=None`으로 설정한 `functools.lru_cache`의 사용을 검사합니다.

## 왜 나쁜가요?

Python 3.9부터 `functools.cache`를 `functools.lru_cache(maxsize=None)` 대신 그대로 바꿔 사용할 수 있습니다. 가능하면 더 읽기 쉽고 관용적인 `functools.cache`를 사용하세요.

## 예제

```python
import functools


@functools.lru_cache(maxsize=None)
def foo(): ...
```

다음과 같이 고칩니다.

```python
import functools


@functools.cache
def foo(): ...
```

## 옵션

- [`target-version`][target-version]

## 수정 안전성

표현식에 주석이 포함되어 있지 않으면 이 규칙의 수정은 안전한 것으로 표시됩니다.

## 참고 자료

- [Python 문서: `@functools.cache`](https://docs.python.org/3/library/functools.html#functools.cache)

[target-version]: ../settings.md#target-version
