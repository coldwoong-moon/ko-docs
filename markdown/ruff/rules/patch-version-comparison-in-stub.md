<!-- 원문: https://docs.astral.sh/ruff/rules/patch-version-comparison-in-stub/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# patch-version-comparison-in-stub (PYI004)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.276">v0.0.276</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27patch-version-comparison-in-stub%27%20OR%20PYI004)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Funrecognized_version_info.rs#L76" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

## 하는 일

스텁에서 메이저 및 마이너 버전(예: Python 3.8)이 아니라 패치 버전(예: Python 3.8.3)과 비교하는 Python 버전 비교를 검사합니다.

## 왜 나쁜가요?

스텁 파일은 Python 버전과 플랫폼의 차이를 검사하는 간단한 조건문을 지원합니다. 하지만 타입 검사기는 이런 조건문의 제한된 일부만 이해합니다. 특히 타입 검사기는 패치 버전(예: Python 3.8.3)을 지원하지 않고 메이저 및 마이너 버전(예: Python 3.8)만 지원합니다. 따라서 스텁의 버전 검사에는 메이저 및 마이너 버전만 사용해야 합니다.

## 예제

```pyi
import sys

if sys.version_info >= (3, 4, 3): ...
```

다음과 같이 고칩니다.

```pyi
import sys

if sys.version_info >= (3, 4): ...
```

## 참고 자료

- [Typing 문서: Version and Platform checking](https://typing.python.org/en/latest/spec/directives.html#version-and-platform-checks)
