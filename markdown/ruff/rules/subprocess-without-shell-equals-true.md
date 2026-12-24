<!-- 원문: https://docs.astral.sh/ruff/rules/subprocess-without-shell-equals-true/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# subprocess-without-shell-equals-true (S603)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.262">v0.0.262</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27subprocess-without-shell-equals-true%27%20OR%20S603)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Fshell_injection.rs#L91" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

## 하는 일

셸 없이 서브프로세스를 시작하는 메서드 호출을 검사합니다.

## 왜 나쁜가요?

셸 없이 서브프로세스를 시작하면 공격자가 임의의 셸 명령을 실행하는 것을 막을 수 있지만, 여전히 오류가 발생하기 쉽습니다. 입력을 검증하는 것을 고려하세요.

## 알려진 문제

전달된 인수가 검증되었는지 판단하기 어렵기 때문에 거짓 양성이 발생하기 쉽습니다([#4045]).

## 예제

```python
import subprocess

cmd = input("Enter a command: ").split()
subprocess.run(cmd)
```

## 참고 자료

- [Python 문서: `subprocess` - 서브프로세스 관리](https://docs.python.org/3/library/subprocess.html)

[#4045]: https://github.com/astral-sh/ruff/issues/4045
