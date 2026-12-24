<!-- 원문: https://docs.astral.sh/ruff/rules/wrong-tuple-length-version-comparison-in-stub/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# wrong-tuple-length-version-comparison-in-stub (PYI005)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.276">v0.0.276</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27wrong-tuple-length-version-comparison-in-stub%27%20OR%20PYI005)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Funrecognized_version_info.rs#L113" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

## 하는 일

스텁에서 길이가 잘못된 튜플과 비교하는 Python 버전 비교를 검사합니다.

## 왜 나쁜가요?

스텁 파일은 Python 버전과 플랫폼의 차이를 테스트하는 단순한 조건문을 지원합니다. `sys.version_info`와 비교할 때는 길이가 잘못된 튜플과 비교하지 마세요. 예기치 않은 동작이 발생할 수 있습니다.

## 예제

```pyi
import sys

if sys.version_info[:2] == (3,): ...
```

다음과 같이 고칩니다.

```pyi
import sys

if sys.version_info[0] == 3: ...
```

## 참고 자료

- [Typing 문서: Version and Platform checking](https://typing.python.org/en/latest/spec/directives.html#version-and-platform-checks)
