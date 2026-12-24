<!-- 원문: https://docs.astral.sh/ruff/rules/lazy-import-immediately-resolved/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# lazy-import-immediately-resolved (TID255)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.17.0">0.17.0</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27lazy-import-immediately-resolved%27%20OR%20TID255)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_tidy_imports%2Frules%2Flazy_import_immediately_resolved.rs#L69" target="_blank">소스 보기</a>
</small>

**[flake8-tidy-imports](../rules.md#flake8-tidy-imports-tid)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

모듈 로드 시점에 즉시 해석되는 지연 임포트를 검사합니다.

## 왜 나쁜가요?

Python 3.15에는 임포트된 이름이 처음 사용될 때까지 실제 임포트 작업을 미루는 `lazy import`와 `lazy from ... import ...`에 대한 지원이 추가됩니다.

지연 임포트된 이름이 모듈 로드 시점에 즉시 사용되면 임포트가 즉시 해석되므로 임포트를 지연으로 표시하는 목적이 무색해집니다. 이는 흔히 지연 임포트된 모듈을 모듈 전역 변수나 최상위 클래스 정의에서 사용할 때 발생합니다.

이 규칙은 대상 버전이 Python 3.15보다 오래된 경우에도 리터럴 `__lazy_modules__` 선언으로 지연된 임포트를 인식합니다. 이런 임포트는 이전 Python 버전에서는 계속 즉시 임포트됩니다. `__lazy_modules__`에 대한 동적 할당(예: `__lazy_modules__ = non_literal()`)은 효과를 정적으로 판단할 수 없으므로 무시됩니다.

## 예제

```python
lazy import foo


class Bar(foo.Foo): ...
```

다음과 같이 고칩니다.

```python
import foo


class Bar(foo.Foo): ...
```

## 알려진 문제

Ruff는 데코레이터가 어노테이션을 평가하는 모든 경우를 탐지하지는 못합니다. 예를 들어 `@dataclasses.dataclass`는 이 규칙을 유발하지 않으면서 필드 어노테이션에 사용된 지연 임포트를 즉시 해석할 수 있습니다.

## 수정 제공 여부

이 수정은 지연 임포트 문이 멤버 하나만 임포트할 때 사용할 수 있습니다. 여러 멤버를 임포트하는 문에서 `lazy`를 제거하면 즉시 해석되지 않을 수도 있는 이름을 포함하여 임포트된 모든 멤버가 즉시 임포트되기 때문입니다. `__lazy_modules__` 선언의 적용을 받는 임포트에는 수정을 사용할 수 없습니다.

## 수정 안전성

지연 임포트를 즉시 임포트로 변환하면 임포트된 모듈이 실행되는 시점이 바뀌며, 모듈에 임포트 시점의 부작용이 있으면 런타임 동작이 바뀔 수 있으므로 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.

## 옵션

이 규칙은 다음 설정에 의해 지연이 요구되는 임포트를 무시합니다.

- [`lint.flake8-tidy-imports.require-lazy`][lint.flake8-tidy-imports.require-lazy]

[lint.flake8-tidy-imports.require-lazy]: ../settings.md#lint_flake8-tidy-imports_require-lazy
