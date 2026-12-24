<!-- 원문: https://docs.astral.sh/ruff/rules/complex-if-statement-in-stub/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# complex-if-statement-in-stub (PYI002)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.276">v0.0.276</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27complex-if-statement-in-stub%27%20OR%20PYI002)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Fcomplex_if_statement_in_stub.rs#L35" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

## 하는 일

스텁에서 복잡한 조건을 가진 `if` 문을 검사합니다.

## 왜 나쁜가요?

타입 검사기는 여러 Python 버전과 플랫폼 간의 차이를 표현하는 단순한 조건을 이해합니다. 그러나 복잡한 테스트는 타입 검사기가 이해하지 못할 수 있어 코드를 분석할 때 잘못된 추론으로 이어질 수 있습니다.

## 예제

```pyi
import sys

if (3, 10) <= sys.version_info < (3, 12): ...
```

다음과 같이 고칩니다.

```pyi
import sys

if sys.version_info >= (3, 10) and sys.version_info < (3, 12): ...
```

## 참고 자료

- [타이핑 문서: 버전 및 플랫폼 검사](https://typing.python.org/en/latest/spec/directives.html#version-and-platform-checks)
