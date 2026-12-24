<!-- 원문: https://docs.astral.sh/ruff/rules/start-process-with-a-shell/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# start-process-with-a-shell (S605)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.262">v0.0.262</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27start-process-with-a-shell%27%20OR%20S605)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Fshell_injection.rs#L183" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

## 하는 일

셸로 프로세스를 시작하는 호출을 검사하고, 해당 사용이 안전한지에 대한 지침을 제공합니다.

## 왜 나쁜가요?

셸로 프로세스를 시작하면 코드 인젝션 취약점 같은 보안 위험이 생길 수 있습니다. 셸을 사용하는 방식이 안전한지 아는 것이 중요합니다.

이 규칙은 셸로 프로세스를 시작하는 `os.system`, `popen` 등의 함수에서 발동합니다. 제공된 명령이 리터럴 문자열인지 표현식인지 평가합니다. 명령이 리터럴 문자열이면 안전한 것으로 간주합니다. 명령이 표현식이면 (잠재적으로) 안전하지 않은 것으로 간주합니다.

## 예제

```python
import os

# Safe usage (literal string)
command = "ls -l"
os.system(command)

# Potentially unsafe usage (expression)
cmd = get_user_input()
os.system(cmd)
```

## 참고

`subprocess` 모듈은 새 프로세스를 생성하고 결과를 가져오는 더 강력한 기능을 제공하며, `os.system`이나 유사한 함수보다 이 모듈을 사용하는 것이 좋습니다. 이러한 사용을 `subprocess.call`이나 관련 함수로 바꾸는 것을 고려하세요.

## 참고 자료

- [Python 문서: `subprocess`](https://docs.python.org/3/library/subprocess.html)
