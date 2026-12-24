<!-- 원문: https://docs.astral.sh/ruff/rules/unrecognized-platform-name-in-stub/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unrecognized-platform-name-in-stub (PYI008)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.246">v0.0.246</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unrecognized-platform-name-in-stub%27%20OR%20PYI008)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Funrecognized_platform.rs#L84" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

## 하는 일

스텁의 `sys.platform` 검사에서 인식할 수 없는 플랫폼 이름을 검사합니다.

## 왜 나쁜가요?

`sys.platform` 검사가 알려진 소수의 플랫폼(예: "linux", "win32" 등)에 속하지 않는 플랫폼 이름과 비교한다면, 오타이거나 타입 검사기가 인식하지 못하는 플랫폼 이름일 가능성이 높습니다.

알려진 플랫폼의 목록은 "linux", "win32", "cygwin", "darwin"입니다.

## 예제

```pyi
import sys

if sys.platform == "linus": ...
```

다음과 같이 고칩니다.

```pyi
import sys

if sys.platform == "linux": ...
```

## 참고 자료

- [Typing 문서: Version and Platform checking](https://typing.python.org/en/latest/spec/directives.html#version-and-platform-checks)
