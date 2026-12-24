<!-- 원문: https://docs.astral.sh/ruff/rules/unused-import/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unused-import (F401)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.18">v0.0.18</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unused-import%27%20OR%20F401)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyflakes%2Frules%2Funused_import.rs#L145" target="_blank">소스 보기</a>
</small>

**[Pyflakes](../rules.md#pyflakes-f)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

사용되지 않는 임포트를 검사합니다.

## 왜 나쁜가요?

사용되지 않는 임포트는 런타임에 성능 오버헤드를 더하고 임포트 순환을 만들 위험이 있습니다. 코드를 읽을 때의 인지 부하도 늘립니다.

모듈의 사용 가능 여부나 존재 여부를 확인하기 위해 임포트 문을 사용하는 경우, 대신 `importlib.util.find_spec`을 사용하는 것을 고려하세요.

모듈의 공개 인터페이스의 일부로 심벌을 다시 내보내기 위해 임포트 문을 사용하는 경우, "중복된" 임포트 별칭을 사용하는 것을 고려하세요. 그러면 Ruff(와 다른 도구)가 다시 내보내기를 존중하여 사용되지 않는 것으로 표시하지 않습니다. 예를 들면 다음과 같습니다.

```python
from module import member as member
```

또는 다음과 같이 `__all__`을 사용하여 심벌을 모듈 인터페이스의 일부로 선언할 수 있습니다.

```python
# __init__.py
import some_module

__all__ = ["some_module"]
```

## 미리 보기

[미리 보기][preview]를 활성화하면(그리고 단순화를 위한 특정 가정이 충족되면) 임포트가 사용되었는지 판단할 때 해당 모듈의 임포트 문 가운데 마지막 문만이 아니라 모든 임포트 문을 분석합니다. 그 결과 다른 임포트 문이 사용되지 않는 것으로 표시되거나 더 많은 임포트 문이 표시될 수 있습니다.

예를 들어 모듈이 다음과 같이 구성되어 있다고 가정합니다.

```python
import a
import a.b
```

이 경우 [미리 보기][preview]에서는 두 문이 모두 사용되지 않는 것으로 표시되지만, 안정 동작에서는 두 번째 문만 표시됩니다.

또 다른 예로, 모듈이 다음과 같이 구성되어 있다고 가정합니다.

```python
import a.b
import a

a.b.foo()
```

이 경우 [미리 보기][preview]에서는 두 번째 줄에 대해 진단을 내보내지만, 안정 동작에서는 진단을 내보내지 않습니다.

이 동작은 다소 주관적이며 Python의 실제 실행보다는 개발자의 직관에 맞도록 설계되었습니다. 즉, `import a.b` 문은 `import a`를 자동으로 실행하므로, 어떤 의미에서는 `import a.b`가 있으면 `import a`는 *항상* 중복입니다.

## 수정 안전성

사용되지 않는 임포트를 제거하는 수정은 `__init__.py` 파일을 제외하고 안전합니다.

`__init__.py` 파일에 수정을 적용하는 기능은 현재 미리 보기 상태입니다. 제공되는 수정은 사용되지 않는 임포트의 종류에 따라 다릅니다. Ruff는 자체 임포트를 중복된 별칭으로 내보내거나, 파일에 `__all__`이 이미 있으면 그 항목으로 내보내는 안전한 수정을 제안합니다. `__all__` 선언이 여러 개 있으면 Ruff는 수정을 제공하지 않습니다. Ruff는 서드파티 임포트와 표준 라이브러리 임포트를 제거하는 안전하지 않은 수정을 제안합니다. 모듈의 인터페이스가 바뀌기 때문에 이 수정은 안전하지 않습니다.

Ruff가 임포트를 자체 임포트 또는 서드파티 임포트로 판단하는 방법에 대한 자세한 내용은 [이 FAQ 섹션](https://docs.astral.sh/ruff/faq/#how-does-ruff-determine-which-of-my-imports-are-first-party-third-party-etc)을 참고하세요.

## 예제

```python
import numpy as np  # unused import


def area(radius):
    return 3.14 * radius**2
```

다음과 같이 고칩니다.

```python
def area(radius):
    return 3.14 * radius**2
```

모듈의 사용 가능 여부를 확인하려면 `importlib.util.find_spec`을 사용하세요.

```python
from importlib.util import find_spec

if find_spec("numpy") is not None:
    print("numpy is installed")
else:
    print("numpy is not installed")
```

## 옵션

- [`lint.ignore-init-module-imports`][lint.ignore-init-module-imports]
- [`lint.pyflakes.allowed-unused-imports`][lint.pyflakes.allowed-unused-imports]

## 참고 자료

- [Python 문서: `import`](https://docs.python.org/3/reference/simple_stmts.html#the-import-statement)
- [Python 문서: `importlib.util.find_spec`](https://docs.python.org/3/library/importlib.html#importlib.util.find_spec)
- [Typing 문서: 인터페이스 관례](https://typing.python.org/en/latest/spec/distributing.html#library-interface-public-and-private-symbols)

[lint.ignore-init-module-imports]: ../settings.md#lint_ignore-init-module-imports
[lint.pyflakes.allowed-unused-imports]: ../settings.md#lint_pyflakes_allowed-unused-imports
[preview]: https://docs.astral.sh/ruff/preview/
