<!-- 원문: https://docs.astral.sh/ruff/rules/call-with-shell-equals-true/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# call-with-shell-equals-true (S604)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.262">v0.0.262</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27call-with-shell-equals-true%27%20OR%20S604)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Fshell_injection.rs#L130" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

## 하는 일

하위 프로세스를 호출할 때 `shell` 매개변수를 `true`나 다른 참으로 평가되는 값으로 설정하는 메서드 호출을 검사합니다.

## 왜 나쁜가요?

하위 프로세스를 호출할 때 `shell` 매개변수를 `true`나 다른 참으로 평가되는 값으로 설정하면 셸 메타 문자와 공백이 자식 프로세스에 전달될 수 있어 보안 취약점이 생기고, 셸 인젝션 공격으로 이어질 가능성이 있습니다.

꼭 필요한 경우가 아니면 `shell=True`를 사용하지 않는 것이 좋으며, 사용할 때는 이러한 취약점을 방지하기 위해 모든 입력을 적절히 정제하고 따옴표로 묶어야 합니다.

## 알려진 문제

`shell=True` 매개변수가 있는 모든 함수 호출에서 발생하므로 거짓 양성이 나오기 쉽습니다.

## 예제

```python
import my_custom_subprocess

user_input = input("Enter a command: ")
my_custom_subprocess.run(user_input, shell=True)
```

## 참고 자료

- [Python 문서: 보안 고려 사항](https://docs.python.org/3/library/subprocess.html#security-considerations)
