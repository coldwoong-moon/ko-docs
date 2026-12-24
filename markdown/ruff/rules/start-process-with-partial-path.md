<!-- 원문: https://docs.astral.sh/ruff/rules/start-process-with-partial-path/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# start-process-with-partial-path (S607)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.262">v0.0.262</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27start-process-with-partial-path%27%20OR%20S607)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Fshell_injection.rs#L265" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

## 하는 일

부분적인 실행 파일 경로로 프로세스를 시작하는지 검사합니다.

## 왜 나쁜가요?

부분적인 실행 파일 경로로 프로세스를 시작하면 공격자가 `PATH` 환경 변수를 조정하여 임의의 실행 파일을 실행할 수 있습니다. 대신 실행 파일의 전체 경로를 사용하는 것을 고려하세요.

## 예제

```python
import subprocess

subprocess.Popen(["ruff", "check", "file.py"])
```

다음과 같이 고칩니다.

```python
import subprocess

subprocess.Popen(["/usr/bin/ruff", "check", "file.py"])
```

## 참고 자료

- [Python 문서: `subprocess.Popen()`](https://docs.python.org/3/library/subprocess.html#subprocess.Popen)
- [Common Weakness Enumeration: CWE-426](https://cwe.mitre.org/data/definitions/426.html)
