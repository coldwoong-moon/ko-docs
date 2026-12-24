<!-- 원문: https://docs.astral.sh/ruff/rules/subprocess-popen-with-shell-equals-true/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# subprocess-popen-with-shell-equals-true (S602)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.262">v0.0.262</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27subprocess-popen-with-shell-equals-true%27%20OR%20S602)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Fshell_injection.rs#L40" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

## 하는 일

셸로 서브프로세스를 시작하는 메서드 호출을 검사합니다.

## 왜 나쁜가요?

셸로 서브프로세스를 시작하면 공격자가 임의의 셸 명령을 실행할 수 있습니다. 셸 인젝션의 위험을 줄이려면 셸 호출 없이 프로세스를 시작하고 입력을 살균하는 것을 고려하세요.

## 예제

```python
import subprocess

subprocess.run("ls -l", shell=True)
```

다음과 같이 고칩니다.

```python
import subprocess

subprocess.run(["ls", "-l"])
```

## 참고 자료

- [Python 문서: `subprocess` - 서브프로세스 관리](https://docs.python.org/3/library/subprocess.html)
- [Common Weakness Enumeration: CWE-78](https://cwe.mitre.org/data/definitions/78.html)
