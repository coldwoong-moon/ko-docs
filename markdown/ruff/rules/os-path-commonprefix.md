<!-- 원문: https://docs.astral.sh/ruff/rules/os-path-commonprefix/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# os-path-commonprefix (RUF071)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.17.0">0.17.0</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27os-path-commonprefix%27%20OR%20RUF071)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Fos_path_commonprefix.rs#L70" target="_blank">소스 보기</a>
</small>

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`os.path.commonprefix`의 사용을 검사합니다.

## 왜 나쁜가요?

`os.path.commonprefix`는 경로 구성 요소를 비교하지 않고 문자열을 문자 단위로 비교합니다. 이 때문에 경로들이 유효한 경로 구성 요소가 아닌 공통 문자열 접두사를 공유하면 잘못된 결과가 나옵니다.

`os.path.commonpath`는 경로 구성 요소를 올바르게 비교합니다.

`os.path.commonprefix`는 Python 3.15부터 사용 중단되었습니다.

## 예제

```python
import os

# Returns "/usr/l" — not a valid directory!
os.path.commonprefix(["/usr/lib", "/usr/local/lib"])
```

다음과 같이 고칩니다.

```python
import os

# Returns "/usr" — correct common path
os.path.commonpath(["/usr/lib", "/usr/local/lib"])
```

## 수정 안전성

`os.path.commonprefix`와 `os.path.commonpath`는 의미가 다르므로 이 수정은 안전하지 않은 것으로 표시됩니다.

- `commonprefix`는 문자열을 문자 단위로 비교하여
    가장 긴 공통 문자열 접두사를 반환합니다.
- `commonpath`는 경로 구성 요소를 비교하여 가장 긴 공통
    경로 접두사를 반환합니다.

경로가 아닌 문자열을 비교하기 위해(예: 버전 번호나 식별자와 같은 임의의 문자열에서 공통 접두사 찾기) `commonprefix`를 의도적으로 사용하는 것이라면, 이 규칙을 비활성화하는 방법을 [오류 억제](https://docs.astral.sh/ruff/linter/#error-suppression) 문서에서 참고하세요.

예를 들면 다음과 같습니다.

```python
import os

# commonprefix works on non-path strings
os.path.commonprefix(["12345", "12378"])  # "123"
os.path.commonpath(["12345", "12378"])  # ""
```

## 참고 자료

- [Python 문서: `os.path.commonprefix`](https://docs.python.org/3/library/os.path.html#os.path.commonprefix)
- [Python 문서: `os.path.commonpath`](https://docs.python.org/3/library/os.path.html#os.path.commonpath)
- [`os.path.commonprefix`가 사용 중단된 이유](https://sethmlarson.dev/deprecate-confusing-apis-like-os-path-commonprefix)
- [CPython 사용 중단 이슈](https://github.com/python/cpython/issues/144347)
