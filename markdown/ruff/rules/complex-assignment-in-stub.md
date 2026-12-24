<!-- 원문: https://docs.astral.sh/ruff/rules/complex-assignment-in-stub/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# complex-assignment-in-stub (PYI017)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.279">v0.0.279</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27complex-assignment-in-stub%27%20OR%20PYI017)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Fcomplex_assignment_in_stub.rs#L45" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

## 하는 일

스텁 파일에서 대상이 여러 개이거나 이름이 아닌 대상에 대한 할당을 검사합니다.

## 왜 나쁜가요?

일반적으로 스텁 파일은 타입 검사기를 위한 "데이터 파일"로 여겨야 하며 실행할 의도로 만들어진 것이 아닙니다. 따라서 스텁의 모든 내용이 타입 검사기에 모호하지 않도록, 스텁 파일에서 Python 구문의 일부만 허용하도록 강제하는 것이 유용합니다.

다중 할당이나 이름이 아닌 대상에 대한 할당이 필요하다면 스텁 파일의 사용 의도를 잘못 이해했을 가능성이 높습니다.

## 예제

```pyi
from typing import TypeAlias

a = b = int

class Klass: ...

Klass.X: TypeAlias = int
```

다음과 같이 고칩니다.

```pyi
from typing import TypeAlias

a: TypeAlias = int
b: TypeAlias = int

class Klass:
    X: TypeAlias = int
```
