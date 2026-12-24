<!-- 원문: https://docs.astral.sh/ruff/rules/hardcoded-temp-file/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# hardcoded-temp-file (S108)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.211">v0.0.211</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27hardcoded-temp-file%27%20OR%20S108)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Fhardcoded_tmp_directory.rs#L43" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

## 하는 일

하드코딩된 임시 파일 또는 디렉터리 경로를 사용하는 것을 검사합니다.

## 왜 나쁜가요?

임시 파일에 하드코딩된 경로를 사용하는 것은 안전하지 않을 수 있습니다. 공격자가 하드코딩된 경로의 위치를 발견하면 파일이나 디렉터리의 내용을 악성 페이로드로 바꿀 수 있습니다.

다른 프로그램이 이 하드코딩된 경로의 내용을 읽거나 쓸 수도 있어 예상치 못한 동작이 발생할 수 있습니다.

## 예제

```python
with open("/tmp/foo.txt", "w") as file:
    ...
```

다음과 같이 고칩니다.

```python
import tempfile

with tempfile.NamedTemporaryFile() as file:
    ...
```

## 옵션

- [`lint.flake8-bandit.hardcoded-tmp-directory`][lint.flake8-bandit.hardcoded-tmp-directory]
- [`lint.flake8-bandit.hardcoded-tmp-directory-extend`][lint.flake8-bandit.hardcoded-tmp-directory-extend]

## 참고 자료

- [Common Weakness Enumeration: CWE-377](https://cwe.mitre.org/data/definitions/377.html)
- [Common Weakness Enumeration: CWE-379](https://cwe.mitre.org/data/definitions/379.html)
- [Python 문서: `tempfile`](https://docs.python.org/3/library/tempfile.html)

[lint.flake8-bandit.hardcoded-tmp-directory]: ../settings.md#lint_flake8-bandit_hardcoded-tmp-directory
[lint.flake8-bandit.hardcoded-tmp-directory-extend]: ../settings.md#lint_flake8-bandit_hardcoded-tmp-directory-extend
