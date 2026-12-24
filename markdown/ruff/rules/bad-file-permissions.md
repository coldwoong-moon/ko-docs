<!-- 원문: https://docs.astral.sh/ruff/rules/bad-file-permissions/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# bad-file-permissions (S103)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.211">v0.0.211</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27bad-file-permissions%27%20OR%20S103)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Fbad_file_permissions.rs#L45" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

## 하는 일

권한이 지나치게 허용적인 파일을 검사합니다.

## 왜 나쁜가요?

파일 권한이 지나치게 허용적이면 의도하지 않은 접근과 임의 코드 실행이 가능해질 수 있습니다.

## 예제

```python
import os

os.chmod("/etc/secrets.txt", 0o666)  # rw-rw-rw-
```

다음과 같이 고칩니다.

```python
import os

os.chmod("/etc/secrets.txt", 0o600)  # rw-------
```

## 미리 보기

[미리 보기][preview]가 활성화되면 위험한 것으로 취급되는 비트 집합이 업스트림 Bandit(`0o33`)과 일치하며 `S_IWOTH`, `S_IXOTH`, `S_IWGRP`, `S_IXGRP`가 포함됩니다. 미리 보기가 아닌 경우에는 `S_IWOTH`와 `S_IXGRP`만 표시됩니다.

## 참고 자료

- [Python 문서: `os.chmod`](https://docs.python.org/3/library/os.html#os.chmod)
- [Python 문서: `stat`](https://docs.python.org/3/library/stat.html)
- [Common Weakness Enumeration: CWE-732](https://cwe.mitre.org/data/definitions/732.html)

[preview]: https://docs.astral.sh/ruff/preview/
