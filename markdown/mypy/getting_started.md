<!-- 원문: https://mypy.readthedocs.io/en/stable/getting_started.html | mypy 2.5.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 시작하기

이 장에서는 함수 어노테이션, [`typing`](../python/library/typing.md#module-typing "(in Python v3.15)") 모듈, 스텁 파일 등 mypy의 핵심 개념 몇 가지를 소개합니다.

빠른 소개를 찾고 있다면 [mypy 치트 시트](cheat_sheet_py3.md#cheat-sheet-py3)를 참고하세요.

정적 타입 검사와 동적 타입 검사의 개념이 익숙하지 않다면 이 장을 꼼꼼히 읽으세요. 그러지 않으면 나머지 문서를 이해하기 어려울 수 있습니다.

## mypy 설치와 실행

Mypy를 실행하려면 Python 3.10 이상이 필요합니다. pip로 mypy를 설치할 수 있습니다.

```shell
$ python3 -m pip install mypy
```

mypy를 설치했으면 `mypy` 도구로 실행합니다.

```shell
$ mypy program.py
```

이 명령은 mypy가 `program.py` 파일을 *타입 검사*하고 발견한 오류를 모두 출력하게 합니다. Mypy는 코드를 *정적으로* 타입 검사합니다. 즉, 린터처럼 코드를 전혀 실행하지 않고 오류를 검사합니다.

이는 또한 원한다면 mypy가 보고하는 오류를 언제든지 무시해도 된다는 뜻입니다. mypy가 오류를 보고하더라도 언제든지 Python 인터프리터로 코드를 실행할 수 있습니다.

그러나 기존 Python 코드에 mypy를 바로 실행해 보면 오류가 거의 또는 전혀 보고되지 않을 가능성이 큽니다. 이것은 의도된 기능입니다! 덕분에 mypy를 점진적으로 도입하기 쉽습니다.

mypy에서 유용한 진단을 얻으려면 코드에 *타입 어노테이션(type annotation)*을 추가해야 합니다. 자세한 내용은 아래 절을 참고하세요.

## 동적 타이핑과 정적 타이핑

타입 어노테이션이 없는 함수는 mypy에서 *동적 타입(dynamically typed)* 함수로 취급됩니다.

```python
def greeting(name):
    return 'Hello ' + name
```

기본적으로 mypy는 동적 타입 함수를 타입 검사하지 **않습니다**. 즉, 몇 가지 예외를 제외하면 어노테이션이 없는 일반 Python 코드에 대해서는 mypy가 아무 오류도 보고하지 않습니다.

함수를 잘못 사용하더라도 마찬가지입니다!

```python
def greeting(name):
    return 'Hello ' + name

# These calls will fail when the program runs, but mypy does not report an error
# because "greeting" does not have type annotations.
greeting(123)
greeting(b"Alice")
```

*타입 어노테이션*(*타입 힌트*라고도 합니다)을 추가하면 mypy가 이런 종류의 버그를 탐지하게 할 수 있습니다. 예를 들어 `greeting`이 문자열을 받고 문자열을 반환한다고 mypy에 다음과 같이 알려 줄 수 있습니다.

```python
# The "name: str" annotation says that the "name" argument should be a string
# The "-> str" annotation says that "greeting" will return a string
def greeting(name: str) -> str:
    return 'Hello ' + name
```

이제 이 함수는 *정적 타입(statically typed)* 함수입니다. mypy는 제공된 타입 힌트를 사용하여 `greeting` 함수를 잘못 사용한 경우와 `greeting` 함수 안에서 변수를 잘못 사용한 경우를 탐지합니다. 예를 들면 다음과 같습니다.

```python
def greeting(name: str) -> str:
    return 'Hello ' + name

greeting(3)         # Argument 1 to "greeting" has incompatible type "int"; expected "str"
greeting(b'Alice')  # Argument 1 to "greeting" has incompatible type "bytes"; expected "str"
greeting("World!")  # No error

def bad_greeting(name: str) -> str:
    return 'Hello ' * name  # Unsupported operand types for * ("str" and "str")
```

함수를 동적 타입으로 할지 정적 타입으로 할지 선택할 수 있다는 점은 매우 유용할 수 있습니다. 예를 들어 기존 Python 코드 베이스를 정적 타입으로 옮길 때는 타입 힌트를 한꺼번에 추가하기보다 코드에 점진적으로 추가하며 옮기는 편이 대개 더 쉽습니다. 마찬가지로 새 기능의 프로토타입을 만들 때는 처음에 동적 타이핑으로 코드를 구현하고, 코드가 더 안정된 뒤에 타입 힌트를 추가하는 편이 편리할 수 있습니다.

코드의 이전이나 프로토타입 작성을 마쳤다면, [`--disallow-untyped-defs`](command_line.md#cmdoption-mypy-disallow-untyped-defs) 플래그를 사용하여 실수로 동적 함수를 추가했을 때 mypy가 경고하게 할 수 있습니다. [`--check-untyped-defs`](command_line.md#cmdoption-mypy-check-untyped-defs) 플래그를 사용하면 동적 타입 함수도 mypy가 제한적으로 검사하게 할 수 있습니다. mypy 설정에 대한 자세한 내용은 [mypy 명령줄](command_line.md#command-line)을 참고하세요.

## 엄격 모드와 설정

Mypy에는 [`--disallow-untyped-defs`](command_line.md#cmdoption-mypy-disallow-untyped-defs) 같은 여러 추가 검사를 활성화하는 *엄격 모드(strict mode)*가 있습니다.

[`--strict`](command_line.md#cmdoption-mypy-strict) 플래그로 mypy를 실행하면, 어떤 식으로든 mypy를 명시적으로 우회하지 않는 한 대응하는 mypy 오류 없이 런타임에 타입 관련 오류가 발생하는 일은 기본적으로 없습니다.

그러나 크고 오래된 코드 베이스에 정적 타입을 추가하려는 경우에는 이 플래그가 지나치게 엄격할 것입니다. 그런 경우를 처리하는 방법에 대한 제안은 [기존 코드 베이스에서 mypy 사용하기](existing_code.md#existing-code)를 참고하세요.

Mypy는 설정의 폭이 매우 넓으므로, `--strict`로 시작한 다음 개별 검사를 끌 수 있습니다. 예를 들어 타입이 없는 서드 파티 라이브러리를 많이 사용한다면 [`--ignore-missing-imports`](command_line.md#cmdoption-mypy-ignore-missing-imports)가 유용할 수 있습니다. `--strict`까지 단계적으로 나아가는 방법은 [더 엄격한 옵션 도입하기](existing_code.md#getting-to-strict)를 참고하세요.

설정 옵션의 전체 레퍼런스는 [mypy 명령줄](command_line.md#command-line)과 [mypy 설정 파일](config_file.md#config-file)을 참고하세요.

## 더 복잡한 타입

지금까지는 `str`과 `float` 같은 기본적인 구체 타입만 사용하는 타입 힌트를 추가했습니다. “문자열의 리스트”나 “int의 이터러블”처럼 더 복잡한 타입을 표현하려면 어떻게 해야 할까요?

예를 들어 어떤 함수가 문자열 리스트를 받을 수 있음을 나타내려면 `list[str]` 타입을 사용하세요(Python 3.9 이상).

```python
def greet_all(names: list[str]) -> None:
    for name in names:
        print('Hello ' + name)

names = ["Alice", "Bob", "Charlie"]
ages = [10, 20, 30]

greet_all(names)   # Ok!
greet_all(ages)    # Error due to incompatible types
```

[`list`](../python/builtins/stdtypes.md#list "(in Python v3.15)") 타입은 *제네릭 타입(generic type)*이라고 하는 것의 한 예입니다. 제네릭 타입은 하나 이상의 *타입 매개변수(type parameter)*를 받을 수 있습니다. 여기서는 `list[str]`이라고 써서 [`list`](../python/builtins/stdtypes.md#list "(in Python v3.15)")를 *매개변수화*했습니다. 이로써 mypy는 `greet_all`이 정수나 다른 타입을 담은 리스트가 아니라 문자열을 담은 리스트만 받는다는 것을 알게 됩니다.

위 예제의 타입 시그니처는 조금 지나치게 엄격할 수 있습니다. 사실 이 함수가 *반드시* 리스트를 받아야 할 이유는 없습니다. 튜플이나 집합, 그 밖의 사용자 정의 이터러블을 넘겨도 문제없이 실행됩니다.

이 생각은 [`collections.abc.Iterable`](../python/library/collections.abc.md#collections.abc.Iterable "(in Python v3.15)")을 사용해 표현할 수 있습니다.

```python
from collections.abc import Iterable  # or "from typing import Iterable"

def greet_all(names: Iterable[str]) -> None:
    for name in names:
        print('Hello ' + name)
```

이 동작은 사실 PEP 484 타입 시스템의 근본적인 특성입니다. 어떤 변수에 타입 `T`를 어노테이션하면, 그 변수에 `T`의 인스턴스나 `T`의 *서브타입(subtype)*의 인스턴스를 할당할 수 있다고 mypy에 알려 주는 것입니다. 즉, `list[str]`은 `Iterable[str]`의 서브타입입니다.

이는 상속에도 적용됩니다. 따라서 `Parent`를 상속하는 `Child` 클래스가 있다면 `Child` 타입의 값을 `Parent` 타입의 변수에 할당할 수 있습니다. 예를 들어 `RuntimeError` 인스턴스는 `Exception`을 받는다고 어노테이션된 함수에 넘길 수 있습니다.

또 다른 예로, int나 문자열 중 *어느 쪽이든* 받을 수 있지만 다른 타입은 받지 않는 함수를 작성하고 싶다고 합시다. 이는 유니언 타입으로 표현할 수 있습니다. 예를 들어 `int`는 `int | str`의 서브타입입니다.

```python
def normalize_id(user_id: int | str) -> str:
    if isinstance(user_id, int):
        return f'user-{100_000 + user_id}'
    else:
        return user_id
```

[`typing`](../python/library/typing.md#module-typing "(in Python v3.15)") 모듈에는 이 밖에도 유용한 타입이 많이 들어 있습니다.

간단히 훑어보려면 [mypy 치트 시트](cheat_sheet_py3.md#cheat-sheet-py3)를 살펴보세요.

자세한 개요(직접 제네릭 타입이나 타입 별칭을 만드는 방법 포함)는 [타입 시스템 레퍼런스](index.md#overview-type-system-reference)를 살펴보세요.

참고

타입을 추가할 때는 관례적으로 `from typing import <name>` 형태로 타입을 임포트합니다(`import typing`이나 `import typing as t`, `from typing import *`만 쓰는 대신).

코드 예제에서는 간결함을 위해 [`typing`](../python/library/typing.md#module-typing "(in Python v3.15)")이나 [`collections.abc`](../python/library/collections.abc.md#module-collections.abc "(in Python v3.15)")의 임포트를 자주 생략합니다. 하지만 [`Iterable`](../python/library/collections.abc.md#collections.abc.Iterable "(in Python v3.15)") 같은 타입을 먼저 임포트하지 않고 사용하면 mypy가 오류를 냅니다.

참고

일부 예제에서는 `List`처럼 대문자로 시작하는 타입을 사용하고, 때로는 그냥 `list`를 사용합니다. 둘은 동등하지만 Python 3.8 이하를 사용한다면 앞의 형태가 필요합니다.

## 지역 타입 추론

함수에 타입 힌트를 추가하면(즉, 정적 타입으로 만들면) mypy가 그 함수의 본문을 자동으로 타입 검사합니다. 이때 mypy는 가능한 한 많은 세부 사항을 *추론*하려고 합니다.

위의 `normalize_id` 함수에서 그 예를 보았습니다. mypy는 기본적인 [`isinstance`](../python/builtins/functions.md#isinstance "(in Python v3.15)") 검사를 이해하므로, `user_id` 변수가 if 분기에서는 `int` 타입이고 else 분기에서는 `str` 타입이라고 추론할 수 있습니다.

또 다른 예로 다음 함수를 살펴보세요. Mypy는 이 함수를 문제없이 타입 검사할 수 있습니다. 사용할 수 있는 문맥을 이용하여 `output`은 `list[float]` 타입이어야 하고 `num`은 `float` 타입이어야 한다고 추론합니다.

```python
def nums_below(numbers: Iterable[float], limit: float) -> list[float]:
    output = []
    for num in numbers:
        if num < limit:
            output.append(num)
    return output
```

자세한 내용은 [타입 추론과 타입 어노테이션](type_inference_and_annotations.md#type-inference-and-annotations)를 참고하세요.

## 라이브러리의 타입

Mypy는 사용하는 라이브러리의 타입을 다루는 방법도 이해할 수 있습니다.

예를 들어 mypy는 Python 표준 라이브러리에 대한 상세한 지식을 기본으로 갖추고 있습니다. 다음은 [표준 라이브러리 pathlib 모듈](../python/library/pathlib.md "(in Python v3.15)")의 `Path` 객체를 사용하는 함수입니다.

```python
from pathlib import Path

def load_template(template_path: Path, name: str) -> str:
    # Mypy knows that `template_path` has a `read_text` method that returns a str
    template = template_path.read_text()
    # ...so it understands this line type checks
    return template.replace('USERNAME', name)
```

사용하는 서드 파티 라이브러리가 [타입 검사 지원을 선언](installed_packages.md#installed-packages)하면, mypy는 라이브러리에 포함된 타입 힌트를 바탕으로 라이브러리 사용을 타입 검사합니다.

그러나 서드 파티 라이브러리에 타입 힌트가 없으면 mypy는 타입 정보가 없다고 불평합니다.

```text
prog.py:1: error: Library stubs not installed for "yaml"
prog.py:1: note: Hint: "python3 -m pip install types-PyYAML"
prog.py:2: error: Library stubs not installed for "requests"
prog.py:2: note: Hint: "python3 -m pip install types-requests"
...
```

이런 경우에는 *스텁(stub)* 패키지를 설치하여 mypy에 다른 타입 정보 원천을 제공할 수 있습니다. 스텁 패키지는 다른 라이브러리의 타입 힌트만 담고 실제 코드는 담지 않은 패키지입니다.

```shell
$ python3 -m pip install types-PyYAML types-requests
```

어떤 배포판의 스텁 패키지는 흔히 `types-<distribution>`이라는 이름을 가집니다. 배포판 이름은 임포트하는 패키지 이름과 다를 수 있다는 점에 유의하세요. 예를 들어 `types-PyYAML`에는 `yaml` 패키지의 스텁이 들어 있습니다.

타입 정보가 없는 라이브러리에 대한 오류를 처리하는 전략은 [누락된 임포트](running_mypy.md#fix-missing-imports)를 참고하세요.

스텁에 대한 자세한 내용은 [스텁 파일](stubs.md#stub-files)를 참고하세요.

## 다음 단계

시작하기 전에 많은 문서를 읽을 시간이 없다면, 빠르게 배울 수 있는 다음 자료를 참고하세요.

- [mypy 치트 시트](cheat_sheet_py3.md#cheat-sheet-py3)를 읽어 보세요.
- 타입 어노테이션이 별로 없는 상당한 규모의 기존 코드 베이스가 있다면 [기존 코드 베이스에서 mypy 사용하기](existing_code.md#existing-code)를 읽어 보세요.
- Zulip 프로젝트의 mypy 도입 경험을 다룬 [블로그 글](https://blog.zulip.org/2016/10/13/static-types-in-python-oh-mypy/) 을 읽어 보세요.
- 글보다 발표 영상을 선호한다면 다음을 추천합니다.

  - Carl Meyer:
    [Type Checked Python in the Real World](https://www.youtube.com/watch?v=pMgmKJyWKn8)
    (PyCon 2018)
  - Greg Price:
    [Clearer Code at Scale: Static Types at Zulip and Dropbox](https://www.youtube.com/watch?v=0c46YHS3RY8)
    (PyCon 2018)
- 문제가 생기면 mypy의 [흔한 문제와 해결책](common_issues.md#common-issues)을 살펴보세요.
- mypy에 대한 질문은 [mypy 이슈 트래커](https://github.com/python/mypy/issues) 와 typing [Gitter 채팅](https://gitter.im/python/typing) 에서 할 수 있습니다.
- Python 타이핑에 대한 일반적인 질문은 [typing 토론 게시판](https://github.com/python/typing/discussions) 에 올려 보세요.

이 문서를 계속 읽으면서 관련 없는 절은 건너뛰어도 됩니다. 절을 순서대로 읽을 필요는 없습니다.
