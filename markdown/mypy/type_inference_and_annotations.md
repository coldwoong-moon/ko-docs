<!-- 원문: https://mypy.readthedocs.io/en/stable/type_inference_and_annotations.html | mypy 2.5.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 타입 추론과 타입 어노테이션

## 타입 추론

대부분의 변수에서는 타입을 명시적으로 지정하지 않으면 mypy가 변수에 처음 할당된 값을 바탕으로 올바른 타입을 추론합니다.

```python
# Mypy will infer the type of these variables, despite no annotations
i = 1
reveal_type(i)  # Revealed type is "builtins.int"
l = [1, 2]
reveal_type(l)  # Revealed type is "builtins.list[builtins.int]"
```

참고

mypy는 동적 타입 함수(함수 타입 어노테이션이 없는 함수)에서는 타입 추론을 사용하지 않는다는 점에 유의하세요. 그런 함수에서는 모든 지역 변수의 타입이 기본적으로 `Any`가 됩니다. 자세한 내용은 [동적 타입 코드](dynamic_typing.md#dynamic-typing)을 참고하세요.

```python
def untyped_function():
    i = 1
    reveal_type(i) # Revealed type is "Any"
                   # 'reveal_type' always outputs 'Any' in unchecked functions
```

## 변수의 명시적 타입

변수 타입 어노테이션을 사용하여 추론된 변수 타입을 재정의할 수 있습니다.

```python
x: int | str = 1
```

타입 어노테이션이 없으면 `x`의 타입은 그냥 `int`가 됩니다. 여기서는 어노테이션을 사용하여 더 일반적인 타입 `int | str`을 부여합니다(이 타입은 값이 `int`일 수도 있고 `str`일 수도 있다는 뜻입니다).

타입 어노테이션은 표현식의 타입이 아니라 변수의 타입을 정한다고 생각하는 것이 가장 좋습니다. 예를 들어 mypy는 다음 코드에 대해 오류를 냅니다.

```python
x: int | str = 1.1  # error: Incompatible types in assignment
                    # (expression has type "float", variable has type "int | str")
```

참고

표현식의 타입을 명시적으로 재정의하려면 [`cast(<type>, <expression>)`](../python/library/typing.md#typing.cast "(in Python v3.15)")를 사용할 수 있습니다. 자세한 내용은 [캐스트](type_narrowing.md#casts)를 참고하세요.

초깃값을 주지 않고 변수의 타입만 명시적으로 선언할 수도 있습니다.

```python
# We only unpack two values, so there's no right-hand side value
# for mypy to infer the type of "cs" from:
a, b, *cs = 1, 2  # error: Need type annotation for "cs"

rs: list[int]  # no assignment!
p, q, *rs = 1, 2  # OK
```

## 컬렉션의 명시적 타입

타입 검사기가 리스트나 딕셔너리의 타입을 항상 추론할 수 있는 것은 아닙니다. 빈 리스트나 딕셔너리를 만들어 명시적인 변수 타입이 없는 새 변수에 할당할 때 이런 일이 자주 생깁니다. 다음은 도움 없이는 mypy가 타입을 추론할 수 없는 예입니다.

```python
l = []  # Error: Need type annotation for "l"
```

이런 경우에는 타입 어노테이션으로 타입을 명시할 수 있습니다.

```python
l: list[int] = []       # Create empty list of int
d: dict[str, int] = {}  # Create empty dictionary (str -> int)
```

## 컨테이너 타입의 호환성

간단히 짚고 넘어가면, 컨테이너 타입은 때로 직관적이지 않을 수 있습니다. 이 내용은 [불변성과 공변성](common_issues.md#variance)에서 더 다룹니다. 예를 들어 다음 프로그램은 mypy 오류를 냅니다. mypy가 `list[int]`를 `list[object]`와 호환되지 않는 것으로 취급하기 때문입니다.

```python
def f(l: list[object], k: list[int]) -> None:
    l = k  # error: Incompatible types in assignment
```

위 할당을 허용하지 않는 이유는, 허용하면 `int`의 리스트에 int가 아닌 값이 저장될 수 있기 때문입니다.

```python
def f(l: list[object], k: list[int]) -> None:
    l = k
    l.append('x')
    print(k[-1])  # Ouch; a string in list[int]
```

[`dict`](../python/builtins/stdtypes.md#dict "(in Python v3.15)")와 [`set`](../python/builtins/stdtypes.md#set "(in Python v3.15)") 같은 다른 컨테이너 타입도 비슷하게 동작합니다.

위 프로그램은 여전히 실행할 수 있으며 `x`를 출력합니다. 이는 정적 타입이 프로그램의 런타임 동작에 영향을 주지 않는다는 사실을 보여 줍니다. 타입 검사에 실패한 프로그램도 실행할 수 있으며, 이는 대규모 리팩터링을 할 때 매우 편리한 경우가 많습니다. 따라서 언제든지 타입 시스템을 ‘우회’할 수 있고, 타입 시스템은 프로그램에서 할 수 있는 일을 실제로 제한하지 않습니다.

## 타입 추론의 문맥

타입 추론은 *양방향(bidirectional)*이며 문맥을 고려합니다.

Mypy는 할당문 오른쪽 표현식의 타입을 추론할 때 왼쪽 변수의 타입을 고려합니다. 예를 들어 다음 코드는 타입 검사를 통과합니다.

```python
def f(l: list[object]) -> None:
    l = [1, 2]  # Infer type list[object] for [1, 2], not list[int]
```

값 표현식 `[1, 2]`는 `list[object]` 타입의 변수에 할당된다는 추가 문맥과 함께 타입 검사됩니다. 이 문맥을 사용하여 *표현식*의 타입을 `list[object]`로 추론합니다.

선언된 인자 타입도 타입 문맥으로 사용됩니다. 다음 프로그램에서 mypy는 `foo`의 `arg`에 선언된 타입을 바탕으로 빈 리스트 `[]`의 타입이 `list[int]`여야 한다는 것을 압니다.

```python
def foo(arg: list[int]) -> None:
    print('Items:', ', '.join(str(a) for a in arg))

foo([])  # OK
```

그러나 문맥은 하나의 문 안에서만 작동합니다. 다음에서는 문맥을 그다음 문에서야 알 수 있으므로 mypy가 빈 리스트에 어노테이션을 요구합니다.

```python
def foo(arg: list[int]) -> None:
    print('Items:', ', '.join(str(a) for a in arg))

a = []  # Error: Need type annotation for "a"
foo(a)
```

타입 어노테이션을 추가하면 이 문제를 쉽게 해결할 수 있습니다.

```Python
...
a: list[int] = []  # OK
foo(a)
```

## 타입 오류 잠재우기

코드 베이스의 특정 줄이나 특정 파일에서 타입 검사를 비활성화하고 싶을 수 있습니다. 그럴 때는 `# type: ignore` 주석을 사용할 수 있습니다.

예를 들어 사용 중인 웹 프레임워크가 최신 업데이트부터 `run()`에 정수 인자를 받을 수 있게 되어, 그 포트의 localhost에서 시작할 수 있다고 합시다. 다음과 같이 사용합니다.

```python
# Starting app on http://localhost:8000
app.run(8000)
```

그런데 개발자들이 `run`의 타입 어노테이션을 갱신하는 것을 잊어서, mypy는 여전히 `run`이 `str` 타입만 받는다고 생각합니다. 그러면 다음과 같은 오류가 발생합니다.

```text
error: Argument 1 to "run" of "A" has incompatible type "int"; expected "str"
```

웹 프레임워크를 직접 고칠 수 없다면 `# type: ignore`를 추가하여 그 줄의 타입 검사를 일시적으로 비활성화할 수 있습니다.

```python
# Starting app on http://localhost:8000
app.run(8000)  # type: ignore
```

이렇게 하면 그 줄에서 발생했을 mypy 오류가 모두 억제됩니다.

`# type: ignore` 주석에는 애초에 왜 무시를 추가했는지 설명하는 정보를 더 적어 두는 것이 좋습니다. 타입 스텁을 담당하는 저장소의 이슈 링크일 수도 있고, 버그에 대한 짧은 설명일 수도 있습니다. 그러려면 다음 형식을 사용하세요.

```python
# Starting app on http://localhost:8000
app.run(8000)  # type: ignore  # `run()` in v2.0 accepts an `int`, as a port
```

### type: ignore 오류 코드

기본적으로 mypy는 각 오류에 대해 오류 코드를 표시합니다.

```text
error: "str" has no attribute "trim"  [attr-defined]
```

무시 주석에 특정 오류 코드를 추가하여(예: `# type: ignore[attr-defined]`) 무엇을 잠재우는지 분명히 할 수 있습니다. 오류 코드에 대한 자세한 내용은 [여기](error_codes.md#silence-error-codes)에서 확인할 수 있습니다.

### 오류를 잠재우는 다른 방법

특정 변수를 `Any`로 동적 타이핑하면 그 변수에 대한 오류를 mypy가 잠재우게 할 수 있습니다. 자세한 내용은 [동적 타입 코드](dynamic_typing.md#dynamic-typing)을 참고하세요.

```python
from typing import Any

def f(x: Any, y: str) -> None:
    x = 'hello'
    x += 1  # OK
```

파일 맨 위에 `# mypy: ignore-errors`를 추가하면 그 파일의 모든 mypy 오류를 무시할 수 있습니다.

```python
# mypy: ignore-errors
# This is a test file, skipping type checking in it.
import unittest
...
```

[mypy 설정 파일](config_file.md#config-file)에서 모듈별 설정 옵션을 지정할 수도 있습니다. 예를 들면 다음과 같습니다.

```ini
# Don't report errors in the 'package_to_fix_later' package
[mypy-package_to_fix_later.*]
ignore_errors = True

# Disable specific error codes in the 'tests' package
# Also don't require type annotations
[mypy-tests.*]
disable_error_code = var-annotated, has-type
allow_untyped_defs = True

# Silence import errors from the 'library_missing_types' package
[mypy-library_missing_types.*]
ignore_missing_imports = True
```

마지막으로, 클래스나 메서드, 함수에 `@typing.no_type_check` 데코레이터를 추가하면 mypy는 그 클래스나 메서드, 함수를 타입 검사하지 않으며 타입 어노테이션이 없는 것으로 취급합니다.

```python
@typing.no_type_check
def foo() -> str:
   return 12345  # No error!
```
