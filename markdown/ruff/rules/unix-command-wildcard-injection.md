<!-- 원문: https://docs.astral.sh/ruff/rules/unix-command-wildcard-injection/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unix-command-wildcard-injection (S609)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.271">v0.0.271</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unix-command-wildcard-injection%27%20OR%20S609)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Fshell_injection.rs#L299" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

## 하는 일

`subprocess.Popen()` 호출에서 발생할 수 있는 와일드카드 인젝션을 검사합니다.

## 왜 나쁜가요?

와일드카드 인젝션은 의도하지 않은 파일이 와일드카드와 일치하는 경우 예기치 않은 동작으로 이어질 수 있습니다. 대신 더 구체적인 경로를 사용하는 것을 고려하세요.

## 예제

```python
import subprocess

subprocess.Popen(["chmod", "777", "*.py"], shell=True)
```

다음과 같이 고칩니다.

```python
import subprocess

subprocess.Popen(["chmod", "777", "main.py"], shell=True)
```

## 참고 자료

- [Common Weakness Enumeration: CWE-78](https://cwe.mitre.org/data/definitions/78.html)
