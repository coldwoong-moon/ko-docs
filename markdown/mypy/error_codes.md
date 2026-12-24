<!-- 원문: https://mypy.readthedocs.io/en/stable/error_codes.html | mypy 2.5.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 오류 코드

Mypy는 각 오류 메시지 뒤에 `[attr-defined]` 같은 오류 코드를 선택적으로 표시할 수 있습니다. 오류 코드에는 두 가지 목적이 있습니다.

1. `# type: ignore[code]`를 사용하여 한 줄에서 특정 오류 코드를 잠재울 수 있습니다. 이렇게 하면 잠재적으로 더 심각할 수 있는 다른 오류를 실수로 무시하지 않게 됩니다.
2. 오류 코드를 사용하여 오류에 대한 문서를 찾을 수 있습니다. 다음 두 주제([기본적으로 활성화되는 오류 코드](error_code_list.md#error-code-list)와 [선택적 검사를 위한 오류 코드](error_code_list2.md#error-codes-optional))에서는 mypy가 보고할 수 있는 여러 오류 코드를 설명합니다.

대부분의 오류 코드는 관련된 여러 오류 메시지가 공유합니다. 오류 코드는 앞으로의 mypy 릴리스에서 바뀔 수 있습니다.

## 오류 코드로 오류 잠재우기

특별한 주석 `# type: ignore[code, ...]`를 사용하여 특정 줄에서 특정 오류 코드의 오류만 무시할 수 있습니다. mypy가 오류 코드를 표시하도록 설정하지 않았더라도 사용할 수 있습니다.

다음 예제는 mypy가 정의되지 않았다고 생각하는 임포트한 이름에 대한 오류를 무시하는 방법을 보여 줍니다.

```python
# 'foo' is defined in 'foolib', even though mypy can't see the
# definition.
from foolib import foo  # type: ignore[attr-defined]
```

여러 타입 검사기를 사용한다면 mypy 전용 오류 코드 앞에 선택적으로 `mypy:`를 붙일 수 있습니다. 기본적으로 mypy는 알 수 없는 오류 코드를 무시합니다(다른 타입 검사기를 위한 것일 수 있기 때문입니다). 그러나 `mypy:` 접두사가 붙은 오류 코드는 검증합니다.

```python
# mypy: warn-unused-ignores

# Error: Unrecognized error code "attr-undefined"
x = 1  # type: ignore[mypy:attr-undefined]

# OK: error code may be used by other type checker.
y = 2  # type: ignore[something-else]
```

mypy 전용 타입 무시를 지정하는 또 다른 방법은 `# mypy: ignore[one-code, other-code]`를 사용하는 것입니다. 이 형태는 `# type: ignore[mypy:one-code, mypy:other-code]`라고 쓰는 것과 동등합니다. 같은 줄에 `# type: ignore[...]`와 `# mypy: ignore[...]`를 모두 쓸 수 있으며, 이 경우 오류 코드 목록이 병합됩니다.

다른 도구와의 상호 운용성을 높이기 위해, mypy는 다른 도구가 사용하는 “마법” 주석 뒤를 포함하여 주석의 어느 위치에서든 `# type: ignore`와 `mypy: ignore`를 인식합니다. 무시를 일시적으로 비활성화하려면 빈(즉, 공백만 있는) 주석 뒤에 두세요. 예를 들면 다음과 같습니다.

```python
from typing import Any

# No error, type ignore is active.
x: str = 1  # noqa  # pragma: no cover  # type: ignore[assignment]

# Error: Incompatible types in assignment (expression has type "int", variable has type "str")
y: str = 1  ## type: ignore[assignment]

# Error: Incompatible types in assignment (expression has type "int", variable has type "str")
z: str = 1  # # type: ignore[assignment]
```

이 로직의 유일한 예외는 줄에 주석 외에 다른 코드가 없는 경우입니다. 이 경우 다른 주석 뒤에 오는 타입 무시는 비활성화됩니다. 이는 주석 처리된 코드 블록에서 사용되지 않는 무시에 대한 잘못된 오류가 나오는 것을 피하기 위한 것입니다.

```python
# mypy: warn-unused-ignores

x: int = 1
# OK, no unused-ignore error below.
# x = "no way"  # type: ignore[assignment]
```

## 특정 오류 코드를 전역에서 활성화/비활성화하기

`no-untyped-def` 오류 코드를 활성화하는 [`--disallow-untyped-defs`](command_line.md#cmdoption-mypy-disallow-untyped-defs)처럼, 특정 선택적 오류 코드를 활성화하는 명령줄 플래그와 설정 파일 설정이 있습니다.

전용 명령줄 플래그나 설정 파일 설정이 없는 특정 오류 코드는 [`--enable-error-code`](command_line.md#cmdoption-mypy-enable-error-code)와 [`--disable-error-code`](command_line.md#cmdoption-mypy-disable-error-code)를 사용하여 활성화하거나 비활성화할 수 있습니다.

## 모듈별 오류 코드 활성화/비활성화

[설정 파일](config_file.md#config-file) 절을 사용하여 일부 모듈에서만 특정 오류 코드를 활성화하거나 비활성화할 수 있습니다. 예를 들어 다음 `mypy.ini` 설정은 코드의 다른 부분은 엄격 모드로 검사하면서 테스트에서는 어노테이션 없는 빈 컨테이너를 허용합니다.

```ini
[mypy]
strict = True

[mypy-tests.*]
allow_untyped_defs = True
allow_untyped_calls = True
disable_error_code = var-annotated, has-type
```

모듈별 활성화/비활성화는 전역 옵션을 재정의하는 역할을 한다는 점에 유의하세요. 따라서 전역 설정 절에 오류 코드 목록이 있다면 모듈마다 반복할 필요가 없습니다. 예를 들면 다음과 같습니다.

```ini
[mypy]
enable_error_code = truthy-bool, ignore-without-code, unused-awaitable

[mypy-extensions.*]
disable_error_code = unused-awaitable
```

위 설정은 확장 모듈에서 사용되지 않은 어웨이터블을 허용하지만, 다른 두 오류 코드는 계속 활성화합니다. 전체 로직은 다음과 같습니다.

- 명령줄 및/또는 설정의 기본 절이 전역 오류 코드를 설정합니다
- 개별 설정 절이 글롭/모듈별로 이를 *조정*합니다
- 인라인 `# mypy: disable-error-code="..."`와 `# mypy: enable-error-code="..."` 주석이 특정 파일에 대해 이를 추가로 *조정*할 수 있습니다. 예를 들면 다음과 같습니다.

```python
# mypy: enable-error-code="truthy-bool, ignore-without-code"
```

따라서 예를 들어 어떤 코드를 전역에서 활성화하고, 해당 설정 절에서 모든 테스트에 대해 비활성화한 다음, 특정 테스트에서 인라인 주석으로 다시 활성화할 수 있습니다.

## 오류 코드의 하위 코드

주로 하위 호환성 때문에, 어떤 오류 코드가 더 넓은 다른 오류 코드에도 포함되는 경우가 있습니다. 예를 들어 `[method-assign]` 코드의 오류는 `# type: ignore[assignment]`로 무시할 수 있습니다. 오류 코드를 전역에서 비활성화할 때도 비슷한 로직이 적용됩니다. 주어진 오류 코드가 다른 코드의 하위 코드라면 더 좁은 코드의 문서에 언급되어 있습니다. 이 계층은 중첩되지 않습니다. 즉, 하위 코드의 하위 코드는 있을 수 없습니다.

## 오류 코드 요구하기

`type: ignore` 주석에 오류 코드를 지정하도록 요구할 수 있습니다. 자세한 내용은 [ignore-without-code](error_code_list2.md#code-ignore-without-code)를 참고하세요.
