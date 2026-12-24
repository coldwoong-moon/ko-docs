<!-- 원문: https://docs.astral.sh/ruff/rules/open-file-without-context-manager/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# open-file-without-context-manager (SIM115)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.219">v0.0.219</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27open-file-without-context-manager%27%20OR%20SIM115)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_simplify%2Frules%2Fopen_file_without_context_manager.rs#L37" target="_blank">소스 보기</a>
</small>

**[flake8-simplify](../rules.md#flake8-simplify-sim)** 린터에서 가져온 규칙입니다.

## 하는 일

컨텍스트 관리자를 사용하지 않고 파일을 여는 경우(예: 내장 `open()` 함수 사용)를 검사합니다.

## 왜 나쁜가요?

컨텍스트 관리자 없이 파일을 열면 (예를 들어 예외가 발생했을 때) 파일이 닫힌다는 보장이 없으므로 리소스 누수가 발생할 수 있습니다. 이 규칙은 `open`, `pathlib.Path(...).open()`, `tempfile.TemporaryFile()`, `tarfile.TarFile(...).gzopen()` 등 컨텍스트 관리자를 사용할 수 있는 다양한 IO 호출을 탐지합니다.

## 예제

```python
file = open("foo.txt")
...
file.close()
```

다음과 같이 고칩니다.

```python
with open("foo.txt") as file:
    ...
```

## 참고 자료

- [Python 문서: `open`](https://docs.python.org/3/library/functions.html#open)
