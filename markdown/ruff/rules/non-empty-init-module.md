<!-- 원문: https://docs.astral.sh/ruff/rules/non-empty-init-module/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# non-empty-init-module (RUF067)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.14.11">0.14.11</a>부터) ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27non-empty-init-module%27%20OR%20RUF067)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Fnon_empty_init_module.rs#L80" target="_blank">소스 보기</a>
</small>

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

`__init__.py` 파일에 코드가 있는지 탐지합니다.

## 왜 나쁜가요?

`__init__.py` 파일은 비어 있거나 모듈의 API를 수정하는 간단한 코드만 포함하는 경우가 많습니다. 따라서 디버깅할 때 이 파일들과 이들이 일으킬 수 있는 부작용을 간과하기 쉽습니다.

## 예제

`MyClass`를 `__init__.py`에 직접 정의하는 대신

```python
"""My module docstring."""


class MyClass:
    def my_method(self): ...
```

정의를 다른 파일로 옮기고, 임포트한 다음, `__all__`에 포함하세요.

```python
"""My module docstring."""

from submodule import MyClass

__all__ = ["MyClass"]
```

`__init__.py` 파일의 코드는 임포트 시점에도 실행되므로 예상치 못한 속도 저하를 일으킬 수 있습니다. `__init__.py` 파일에 어떤 코드도 허용하지 않으려면 [`lint.ruff.strictly-empty-init-modules`][lint.ruff.strictly-empty-init-modules] 설정을 활성화하면 됩니다. 이 경우 다음 코드를

```python
"""My module docstring."""

from submodule import MyClass

__all__ = ["MyClass"]
```

고치는 유일한 방법은 docstring을 제외한 모든 것을 제거하는 것입니다.

```python
"""My module docstring."""
```

## 세부 사항

두 모드 모두에서 이 규칙은 `__init__.py` 파일의 모듈 수준 docstring과 어트리뷰트 docstring을 허용합니다.

엄격하지 않은 모드에서 이 규칙은 다음과 같은 몇 가지 일반적인 패턴도 허용합니다.

- 임포트
- 던더 이름(`__all__`이나 `__submodules__`처럼 `__`로 시작하고 끝나는 식별자)에
    대한 할당
- `if TYPE_CHECKING` 블록
- [PEP-562] 모듈 수준 `__getattr__` 및 `__dir__` 함수

## 옵션

- [`lint.ruff.strictly-empty-init-modules`][lint.ruff.strictly-empty-init-modules]

## 참고 자료

- [`flake8-empty-init-modules`](https://github.com/samueljsb/flake8-empty-init-modules/)

[lint.ruff.strictly-empty-init-modules]: ../settings.md#lint_ruff_strictly-empty-init-modules
[pep-562]: https://peps.python.org/pep-0562/
