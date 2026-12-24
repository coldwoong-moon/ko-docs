<!-- 원문: https://docs.astral.sh/ruff/rules/unrecognized-platform-check-in-stub/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unrecognized-platform-check-in-stub (PYI007)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.246">v0.0.246</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unrecognized-platform-check-in-stub%27%20OR%20PYI007)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Funrecognized_platform.rs#L47" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

## 하는 일

스텁에서 인식할 수 없는 `sys.platform` 검사를 검사합니다. 플랫폼 검사는 단순한 문자열 비교여야 합니다.

## 왜 나쁜가요?

일부 `sys.platform` 검사는 타입 검사기가 이해하기에 너무 복잡하여 이러한 도구가 잘못 추론하게 됩니다. `sys.platform` 검사는 `if sys.platform == "linux"`처럼 단순한 문자열 비교여야 합니다.

## 예제

```pyi
import sys

if sys.platform == "xunil"[::-1]:
    # Linux specific definitions
    ...
else:
    # Posix specific definitions
    ...
```

대신 `==`나 `!=` 같은 단순한 문자열 비교를 사용하세요.

```pyi
import sys

if sys.platform == "linux":
    # Linux specific definitions
    ...
else:
    # Posix specific definitions
    ...
```

## 참고 자료

- [Typing 문서: Version and Platform checking](https://typing.python.org/en/latest/spec/directives.html#version-and-platform-checks)
