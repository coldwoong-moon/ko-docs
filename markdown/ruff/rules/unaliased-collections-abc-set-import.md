<!-- 원문: https://docs.astral.sh/ruff/rules/unaliased-collections-abc-set-import/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unaliased-collections-abc-set-import (PYI025)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.271">v0.0.271</a>에서 추가 ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unaliased-collections-abc-set-import%27%20OR%20PYI025)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Funaliased_collections_abc_set_import.rs#L43" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`Set`에 `AbstractSet`이라는 별칭을 지정하지 않은 `from collections.abc import Set` 임포트를 검사합니다.

## 왜 나쁜가요?

`collections.abc`의 `Set` 타입은 집합과 유사한 타입을 위한 추상 기반 클래스입니다. 내장 `set`과 혼동하기 쉽지만 동등하지는 않습니다.

혼동을 피하려면 `Set`을 임포트할 때 `AbstractSet`이라는 별칭을 지정해야 합니다. 그러면 임포트한 타입이 내장 `set`이 아니라 추상 기반 클래스임이 분명해집니다.

## 예제

```pyi
from collections.abc import Set
```

다음과 같이 고칩니다.

```pyi
from collections.abc import Set as AbstractSet
```

## 수정 안전성

`.py` 모듈의 최상위에 정의된 `Set` 임포트의 경우 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다. 최상위 심벌은 모듈에서 암시적으로 내보내므로, 최상위 심벌의 이름을 바꾸면 이를 임포트하는 다운스트림 모듈이 깨질 수 있습니다.

`.pyi` 파일은 그렇지 않습니다. 이 파일에서 임포트된 심벌은 `__all__`에 포함되거나, "중복된" `import foo as foo` 별칭을 사용하거나, `*` 임포트로 임포트한 경우에만 다시 내보내집니다. 따라서 `.pyi` 파일에서는 더 많은 경우에 수정이 안전한 것으로 표시됩니다.
