<!-- 원문: https://docs.astral.sh/ruff/rules/suspicious-mktemp-usage/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# suspicious-mktemp-usage (S306)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.258">v0.0.258</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27suspicious-mktemp-usage%27%20OR%20S306)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Fsuspicious_function_call.rs#L297" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

## 하는 일

`tempfile.mktemp` 사용을 검사합니다.

## 왜 나쁜가요?

`tempfile.mktemp`는 호출 시점에 존재하지 않는 파일의 경로 이름을 반환하며, 그 파일을 만들고 이후에 사용하는 것은 호출자의 책임입니다. 함수가 반환된 시점과 호출자가 파일을 만드는 시점 사이에 다른 프로세스가 같은 이름의 파일을 만들 수 있으므로 안전하지 않습니다.

`tempfile.mktemp`는 사용 중단되었으며, 호출할 때 파일을 만드는 `tempfile.mkstemp`로 대체되었습니다. 대신 `tempfile.mkstemp`를 직접 사용하거나 `tempfile.TemporaryFile` 같은 컨텍스트 관리자를 통해 사용하는 것을 고려하세요.

[미리 보기][preview]에서 이 규칙은 `tempfile.mktemp`에 대한 참조도 지적합니다.

## 예제

```python
import tempfile

tmp_file = tempfile.mktemp()
with open(tmp_file, "w") as file:
    file.write("Hello, world!")
```

다음과 같이 고칩니다.

```python
import tempfile

with tempfile.TemporaryFile() as file:
    file.write("Hello, world!")
```

## 참고 자료

- [Python 문서:`mktemp`](https://docs.python.org/3/library/tempfile.html#tempfile.mktemp)

[preview]: https://docs.astral.sh/ruff/preview/
