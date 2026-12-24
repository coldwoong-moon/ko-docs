<!-- 원문: https://docs.python.org/3.15/library/annotationlib.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `annotationlib` — 어노테이션을 인트로스펙션 하기 위한 기능

버전 3.14에 추가.

**소스 코드:** [Lib/annotationlib.py](https://github.com/python/cpython/tree/3.15/Lib/annotationlib.py)

---

`annotationlib` 모듈은 모듈, 클래스 및 함수에 대한 [어노테이션](../glossary.md#term-annotation)을 인트로스펙션 하기 위한 도구를 제공합니다.

어노테이션은 [지연 평가](../reference/executionmodel.md#lazy-evaluation)되며, 어노테이션이 만들어질 때 아직 정의되지 않은 객체에 대한 전방 참조를 포함하는 경우가 많습니다. 이 모듈은 전방 참조와 다른 경계 사례가 있더라도 신뢰할 수 있는 방식으로 어노테이션을 가져오는 데 사용할 수 있는 저수준 도구 집합을 제공합니다.

이 모듈은 세 가지 주요 형식으로 어노테이션을 가져오는 것을 지원하며 ([`Format`](#annotationlib.Format "annotationlib.Format")을 참조하세요), 각 형식은 서로 다른 사용 사례에 가장 적합합니다:

- [`VALUE`](#annotationlib.Format.VALUE "annotationlib.Format.VALUE")는 어노테이션을 평가하고 그 값을 반환합니다. 작업하기에 가장 간단하지만, 예를 들어 어노테이션에 정의되지 않은 이름에 대한 참조가 포함되어 있으면 에러를 발생시킬 수 있습니다.
- [`FORWARDREF`](#annotationlib.Format.FORWARDREF "annotationlib.Format.FORWARDREF")는 해석할 수 없는 어노테이션에 대해 [`ForwardRef`](#annotationlib.ForwardRef "annotationlib.ForwardRef") 객체를 반환하여, 어노테이션을 평가하지 않고도 검사할 수 있게 합니다. 이는 해석되지 않은 전방 참조를 포함할 수 있는 어노테이션으로 작업해야 할 때 유용합니다.
- [`STRING`](#annotationlib.Format.STRING "annotationlib.Format.STRING")은 소스 파일에 나타나는 것과 비슷하게 어노테이션을 문자열로 반환합니다. 이는 어노테이션을 읽기 쉬운 방식으로 표시하려는 설명서 생성기에 유용합니다.

[`get_annotations()`](#annotationlib.get_annotations "annotationlib.get_annotations") 함수는 어노테이션을 가져오기 위한 주 진입점입니다. 함수, 클래스 또는 모듈이 주어지면, 요청된 형식으로 어노테이션 딕셔너리를 반환합니다. 이 모듈은 또한 [`get_annotate_from_class_namespace()`](#annotationlib.get_annotate_from_class_namespace "annotationlib.get_annotate_from_class_namespace")와 [`call_annotate_function()`](#annotationlib.call_annotate_function "annotationlib.call_annotate_function")처럼 어노테이션을 평가하는 데 사용되는 [어노테이트 함수](../glossary.md#term-annotate-function)로 직접 작업하기 위한 기능과, [평가 함수](../glossary.md#term-evaluate-function)로 작업하기 위한 [`call_evaluate_function()`](#annotationlib.call_evaluate_function "annotationlib.call_evaluate_function") 함수도 제공합니다.

조심

이 모듈의 대부분 기능은 임의의 코드를 실행할 수 있습니다. 자세한 정보는 [보안 섹션](#annotationlib-security)을 참조하세요.

더 보기

[**PEP 649**](https://peps.python.org/pep-0649/)는 파이썬에서 어노테이션이 작동하는 현재 모델을 제안했습니다.

[**PEP 749**](https://peps.python.org/pep-0749/)는 [**PEP 649**](https://peps.python.org/pep-0649/)의 다양한 측면을 확장하고 `annotationlib` 모듈을 도입했습니다.

[어노테이션 모범 사례](../howto/annotations.md#annotations-howto)는 어노테이션으로 작업하기 위한 모범 사례를 제공합니다.

[typing-extensions](https://pypi.org/project/typing-extensions/)는 이전 버전의 파이썬에서 작동하는 [`get_annotations()`](#annotationlib.get_annotations "annotationlib.get_annotations")의 백포트를 제공합니다.

## 어노테이션 의미론

어노테이션이 평가되는 방식은 파이썬 3의 역사에서 변화해 왔으며, 현재도 여전히 [퓨처 임포트](../reference/simple_stmts.md#future)에 의존합니다. 어노테이션에는 다음과 같은 실행 모델이 있었습니다:

- *기본 의미론*(파이썬 3.0부터 3.13까지의 기본값입니다. [**PEP 3107**](https://peps.python.org/pep-3107/)과 [**PEP 526**](https://peps.python.org/pep-0526/)을 참조하세요): 어노테이션은 소스 코드에서 만나는 대로 즉시 평가됩니다.
- *문자열화된 어노테이션*(파이썬 3.7 이상에서 `from __future__ import annotations`와 함께 사용됩니다. [**PEP 563**](https://peps.python.org/pep-0563/)을 참조하세요): 어노테이션은 문자열로만 저장됩니다.
- *지연된 평가*(파이썬 3.14 이상의 기본값입니다. [**PEP 649**](https://peps.python.org/pep-0649/)와 [**PEP 749**](https://peps.python.org/pep-0749/)를 참조하세요): 어노테이션은 액세스될 때만 지연 평가됩니다.

예로, 다음 프로그램을 고려해보세요:

```python
def func(a: Cls) -> None:
    print(a)

class Cls: pass

print(func.__annotations__)
```

이는 다음과 같이 동작합니다:

- 기본 의미론(파이썬 3.13 이하)에서는, `func`가 정의되는 줄에서 [`NameError`](../builtins/exceptions.md#NameError "NameError")를 발생시킵니다. 그 시점에 `Cls`가 정의되지 않은 이름이기 때문입니다.
- 문자열화된 어노테이션(`from __future__ import annotations`를 사용하는 경우)에서는, `{'a': 'Cls', 'return': 'None'}`을 인쇄합니다.
- 지연된 평가(파이썬 3.14 이상)에서는, `{'a': <class 'Cls'>, 'return': None}`을 인쇄합니다.

기본 의미론은 파이썬 3.0에서 ([**PEP 3107**](https://peps.python.org/pep-3107/)에 의해) 함수 어노테이션이 처음 도입되었을 때 사용되었는데, 이것이 어노테이션을 구현하는 가장 단순하고 분명한 방법이었기 때문입니다. 파이썬 3.6에서 ([**PEP 526**](https://peps.python.org/pep-0526/)에 의해) 변수 어노테이션이 도입되었을 때도 같은 실행 모델이 사용되었습니다. 그러나 기본 의미론은 어노테이션을 형 힌트로 사용할 때 문제를 일으켰습니다. 가령 어노테이션을 만났을 때 아직 정의되지 않은 이름을 참조해야 하는 경우입니다. 또한, 모듈 임포트 시점에 어노테이션을 실행하는 데 따른 성능 문제가 있었습니다. 따라서 파이썬 3.7에서, [**PEP 563**](https://peps.python.org/pep-0563/)은 `from __future__ import annotations` 문법을 사용하여 어노테이션을 문자열로 저장하는 기능을 도입했습니다. 당시의 계획은 결국 이 동작을 기본값으로 만드는 것이었지만, 문제가 나타났습니다. 문자열화된 어노테이션은 런타임에 어노테이션을 인트로스펙션 하는 사람들이 처리하기 더 어렵습니다. 대안 제안인 [**PEP 649**](https://peps.python.org/pep-0649/)는 세 번째 실행 모델인 지연된 평가를 도입했으며, 파이썬 3.14에서 구현되었습니다. `from __future__ import annotations`가 있으면 여전히 문자열화된 어노테이션이 사용되지만, 이 동작은 결국 제거될 것입니다.

## 클래스(Classes)

**class annotationlib.Format**
  어노테이션을 반환할 수 있는 형식을 설명하는 [`IntEnum`](enum.md#enum.IntEnum "enum.IntEnum"). 이 열거형의 멤버나 그에 해당하는 정숫값은 [`__annotate__`](../reference/datamodel.md#object.__annotate__ "object.__annotate__") 함수뿐만 아니라 [`get_annotations()`](#annotationlib.get_annotations "annotationlib.get_annotations")와 이 모듈의 다른 함수에도 전달할 수 있습니다.

  **VALUE = 1**
    값은 어노테이션 표현식을 평가한 결과입니다.

  **VALUE_WITH_FAKE_GLOBALS = 2**
    어노테이트 함수가 가짜 전역이 있는 특별한 환경에서 평가되고 있음을 알리는 데 사용되는 특수 값. 이 값이 전달되면, 어노테이트 함수는 [`Format.VALUE`](#annotationlib.Format.VALUE "annotationlib.Format.VALUE") 형식과 같은 값을 반환하거나, 이 환경에서의 실행을 지원하지 않음을 알리기 위해 [`NotImplementedError`](../builtins/exceptions.md#NotImplementedError "NotImplementedError")를 발생시켜야 합니다. 이 형식은 내부적으로만 사용되며 이 모듈의 함수에 전달해서는 안 됩니다.

  **FORWARDREF = 3**
    값은 정의된 값의 경우 ([`Format.VALUE`](#annotationlib.Format.VALUE "annotationlib.Format.VALUE") 형식에 따른) 실제 어노테이션 값이고, 정의되지 않은 값의 경우 [`ForwardRef`](#annotationlib.ForwardRef "annotationlib.ForwardRef") 프락시입니다. 실제 객체에는 `ForwardRef` 프락시 객체에 대한 참조가 포함될 수 있습니다.

  **STRING = 4**
    값은 소스 코드에 나타나는 어노테이션의 텍스트 문자열이지만, 공백 정규화와 상숫값 최적화를 포함한 (그러나 이에 국한되지 않는) 수정이 있을 수 있습니다.

    이 문자열의 정확한 값은 향후 버전의 파이썬에서 변경될 수 있습니다.

  버전 3.14에 추가.

**class annotationlib.ForwardRef**
  어노테이션의 전방 참조에 대한 프락시 객체.

  이 클래스의 인스턴스는 [`FORWARDREF`](#annotationlib.Format.FORWARDREF "annotationlib.Format.FORWARDREF") 형식이 사용되고 어노테이션에 해석할 수 없는 이름이 포함되어 있을 때 반환됩니다. 이는 클래스가 정의되기 전에 참조되는 경우처럼, 어노테이션에서 전방 참조가 사용될 때 발생할 수 있습니다.

  **__forward_arg__**
    [`ForwardRef`](#annotationlib.ForwardRef "annotationlib.ForwardRef")를 생성하기 위해 평가된 코드를 담고 있는 문자열. 이 문자열은 원래 소스와 정확히 같지 않을 수 있습니다.

  **evaluate(*, *owner=None*, *globals=None*, *locals=None*, *type_params=None*, *format=Format.VALUE*)**
    전방 참조를 평가하여 그 값을 반환합니다.

    *format* 인자가 [`VALUE`](#annotationlib.Format.VALUE "annotationlib.Format.VALUE")(기본값)이면, 이 메서드는 전방 참조가 해석할 수 없는 이름을 가리킬 때 [`NameError`](../builtins/exceptions.md#NameError "NameError")와 같은 예외를 발생시킬 수 있습니다. 이 메서드의 인자를 사용하여, 그렇지 않으면 정의되지 않을 이름에 대한 연결을 제공할 수 있습니다. *format* 인자가 [`FORWARDREF`](#annotationlib.Format.FORWARDREF "annotationlib.Format.FORWARDREF")이면, 이 메서드는 절대 예외를 발생시키지 않지만, [`ForwardRef`](#annotationlib.ForwardRef "annotationlib.ForwardRef") 인스턴스를 반환할 수 있습니다. 예를 들어, 전방 참조 객체에 `list[undefined]` 코드가 들어 있고, 여기서 `undefined`가 정의되지 않은 이름이라면, `FORWARDREF` 형식으로 평가하면 `list[ForwardRef('undefined')]`를 반환합니다. *format* 인자가 [`STRING`](#annotationlib.Format.STRING "annotationlib.Format.STRING")이면, 이 메서드는 [`__forward_arg__`](#annotationlib.ForwardRef.__forward_arg__ "annotationlib.ForwardRef.__forward_arg__")를 반환합니다.

    *owner* 매개변수는 스코프 정보를 이 메서드에 전달하기 위한 선호되는 메커니즘을 제공합니다. [`ForwardRef`](#annotationlib.ForwardRef "annotationlib.ForwardRef")의 소유자는 모듈 객체, 형 객체 또는 함수 객체와 같이 `ForwardRef`가 파생된 어노테이션을 담고 있는 객체입니다.

    *globals*, *locals* 및 *type_params* 매개변수는 [`ForwardRef`](#annotationlib.ForwardRef "annotationlib.ForwardRef")가 평가될 때 사용할 수 있는 이름에 영향을 주는 더 정밀한 메커니즘을 제공합니다. *globals*와 *locals*는 [`eval()`](../builtins/functions.md#eval "eval")에 전달되며, 이름이 평가되는 전역 이름 공간과 지역 이름 공간을 나타냅니다. *type_params* 매개변수는 [제네릭 클래스](../reference/compound_stmts.md#generic-classes)와 [함수](../reference/compound_stmts.md#generic-functions)를 위한 네이티브 문법을 사용하여 만든 객체와 관련이 있습니다. 이는 전방 참조가 평가되는 동안 스코프에 있는 [형 매개변수](../reference/compound_stmts.md#type-params)의 튜플입니다. 예를 들어, 제네릭 클래스 `C`의 클래스 이름 공간에 있는 어노테이션에서 가져온 `ForwardRef`를 평가한다면, *type_params*는 `C.__type_params__`로 설정되어야 합니다.

    [`get_annotations()`](#annotationlib.get_annotations "annotationlib.get_annotations")가 반환한 [`ForwardRef`](#annotationlib.ForwardRef "annotationlib.ForwardRef") 인스턴스는 자신이 비롯된 스코프에 대한 정보의 참조를 유지하므로, 추가 인자 없이 이 메서드를 호출하는 것만으로 그러한 객체를 평가하기에 충분할 수 있습니다. 다른 방법으로 만든 `ForwardRef` 인스턴스에는 스코프에 대한 정보가 없을 수 있으므로, 성공적으로 평가하려면 이 메서드에 인자를 전달해야 할 수 있습니다.

    *owner*, *globals*, *locals*, *type_params*가 모두 제공되지 않고 [`ForwardRef`](#annotationlib.ForwardRef "annotationlib.ForwardRef")에 그 출처에 대한 정보가 없으면, 빈 전역 딕셔너리와 지역 딕셔너리가 사용됩니다.

  버전 3.14에 추가.

## 함수

**annotationlib.annotations_to_string(*annotations*)**
  런타임 값을 포함하는 어노테이션 딕셔너리를 문자열만 포함하는 딕셔너리로 변환합니다. 값이 아직 문자열이 아니면, [`type_repr()`](#annotationlib.type_repr "annotationlib.type_repr")을 사용하여 변환됩니다. 이는 [`STRING`](#annotationlib.Format.STRING "annotationlib.Format.STRING") 형식을 지원하지만 어노테이션을 만드는 코드에 액세스할 수 없는 사용자 제공 어노테이트 함수를 위한 도우미입니다.

  예를 들어, 이는 함수형 문법을 통해 만들어진 [`typing.TypedDict`](typing.md#typing.TypedDict "typing.TypedDict") 클래스에 대해 [`STRING`](#annotationlib.Format.STRING "annotationlib.Format.STRING") 형식을 구현하는 데 사용됩니다:

  ```pycon
  >>> from typing import TypedDict
  >>> Movie = TypedDict("movie", {"name": str, "year": int})
  >>> get_annotations(Movie, format=Format.STRING)
  {'name': 'str', 'year': 'int'}
  ```

  버전 3.14에 추가.

**annotationlib.call_annotate_function(*annotate*, *format*, *, *owner=None*)**
  주어진 *format*([`Format`](#annotationlib.Format "annotationlib.Format") 열거형의 멤버)으로 [어노테이트 함수](../glossary.md#term-annotate-function) *annotate*를 호출하고, 그 함수가 생성한 어노테이션 딕셔너리를 반환합니다.

  함수, 클래스 및 모듈에 대해 컴파일러가 생성한 어노테이트 함수는 직접 호출될 때 [`VALUE`](#annotationlib.Format.VALUE "annotationlib.Format.VALUE") 형식만 지원하므로 이 도우미 함수가 필요합니다. 다른 형식을 지원하기 위해, 이 함수는 다른 형식으로 어노테이션을 생성할 수 있게 하는 특별한 환경에서 어노테이트 함수를 호출합니다. 이는 클래스가 생성되는 동안 어노테이션을 부분적으로 평가해야 하는 기능을 구현할 때 유용한 구성 요소입니다.

  *owner*는 어노테이션 함수를 소유하는 객체로, 보통 함수, 클래스 또는 모듈입니다. 제공되면, [`FORWARDREF`](#annotationlib.Format.FORWARDREF "annotationlib.Format.FORWARDREF") 형식에서 더 많은 정보를 담은 [`ForwardRef`](#annotationlib.ForwardRef "annotationlib.ForwardRef") 객체를 생성하는 데 사용됩니다.

  더 보기

  [**PEP 649**](https://peps.python.org/pep-0649/#the-stringizer-and-the-fake-globals-environment)에는 이 함수가 사용하는 구현 기법에 대한 설명이 있습니다.

  버전 3.14에 추가.

**annotationlib.call_evaluate_function(*evaluate*, *format*, *, *owner=None*)**
  주어진 *format*([`Format`](#annotationlib.Format "annotationlib.Format") 열거형의 멤버)으로 [평가 함수](../glossary.md#term-evaluate-function) *evaluate*를 호출하고, 그 함수가 생성한 값을 반환합니다. 이는 [`call_annotate_function()`](#annotationlib.call_annotate_function "annotationlib.call_annotate_function")과 비슷하지만, 후자는 항상 문자열을 어노테이션에 매핑하는 딕셔너리를 반환하는 반면, 이 함수는 단일 값을 반환합니다.

  이는 형 에일리어스 및 형 매개변수와 관련된 지연 평가되는 요소에 대해 생성된 평가 함수와 함께 사용하기 위한 것입니다:

  - [`typing.TypeAliasType.evaluate_value()`](typing.md#typing.TypeAliasType.evaluate_value "typing.TypeAliasType.evaluate_value"), 형 에일리어스의 값
  - [`typing.TypeVar.evaluate_bound()`](typing.md#typing.TypeVar.evaluate_bound "typing.TypeVar.evaluate_bound"), 형 변수의 경계
  - [`typing.TypeVar.evaluate_constraints()`](typing.md#typing.TypeVar.evaluate_constraints "typing.TypeVar.evaluate_constraints"), 형 변수의 제약
  - [`typing.TypeVar.evaluate_default()`](typing.md#typing.TypeVar.evaluate_default "typing.TypeVar.evaluate_default"), 형 변수의 기본값
  - [`typing.ParamSpec.evaluate_default()`](typing.md#typing.ParamSpec.evaluate_default "typing.ParamSpec.evaluate_default"), 매개변수 명세의 기본값
  - [`typing.TypeVarTuple.evaluate_default()`](typing.md#typing.TypeVarTuple.evaluate_default "typing.TypeVarTuple.evaluate_default"), 형 변수 튜플의 기본값

  *owner*는 형 에일리어스나 형 변수 객체와 같이 평가 함수를 소유하는 객체입니다.

  *format*은 값이 반환되는 형식을 제어하는 데 사용할 수 있습니다:

  ```pycon
  >>> type Alias = undefined
  >>> call_evaluate_function(Alias.evaluate_value, Format.VALUE)
  Traceback (most recent call last):
  ...
  NameError: name 'undefined' is not defined
  >>> call_evaluate_function(Alias.evaluate_value, Format.FORWARDREF)
  ForwardRef('undefined')
  >>> call_evaluate_function(Alias.evaluate_value, Format.STRING)
  'undefined'
  ```

  버전 3.14에 추가.

**annotationlib.get_annotate_from_class_namespace(*namespace*)**
  클래스 이름 공간 딕셔너리 *namespace*에서 [어노테이트 함수](../glossary.md#term-annotate-function)를 가져옵니다. 이름 공간에 어노테이트 함수가 없으면 `None`을 반환합니다. 이는 주로 클래스가 완전히 만들어지기 전에 (예를 들어, 메타 클래스에서) 유용합니다. 클래스가 존재하게 된 후에는, `cls.__annotate__`로 어노테이트 함수를 가져올 수 있습니다. 메타 클래스에서 이 함수를 사용하는 예는 [아래](#annotationlib-metaclass)를 참조하세요.

  버전 3.14에 추가.

**annotationlib.get_annotations(*obj*, *, *globals=None*, *locals=None*, *eval_str=False*, *format=Format.VALUE*)**
  객체의 어노테이션 딕셔너리를 계산합니다.

  *obj*는 콜러블, 클래스, 모듈 또는 [`__annotate__`](../reference/datamodel.md#object.__annotate__ "object.__annotate__")나 [`__annotations__`](../reference/datamodel.md#object.__annotations__ "object.__annotations__") 어트리뷰트가 있는 다른 객체일 수 있습니다. 다른 객체를 전달하면 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")가 발생합니다.

  *format* 매개변수는 어노테이션이 반환되는 형식을 제어하며, [`Format`](#annotationlib.Format "annotationlib.Format") 열거형의 멤버이거나 그에 해당하는 정수여야 합니다. 각 형식은 다음과 같이 작동합니다:

  - VALUE: `object.__annotations__`를 먼저 시도합니다. 존재하지 않으면, `object.__annotate__` 함수가 존재할 때 이를 호출합니다.
  - FORWARDREF: `object.__annotations__`가 존재하고 성공적으로 평가될 수 있으면, 이를 사용합니다. 그렇지 않으면, `object.__annotate__` 함수를 호출합니다. 이것도 존재하지 않으면, `object.__annotations__`를 다시 시도하고 이에 액세스할 때 발생하는 모든 에러를 다시 발생시킵니다.

    - `object.__annotate__`를 호출할 때는 먼저 [`FORWARDREF`](#annotationlib.Format.FORWARDREF "annotationlib.Format.FORWARDREF")로 호출합니다. 이것이 구현되어 있지 않으면, [`VALUE_WITH_FAKE_GLOBALS`](#annotationlib.Format.VALUE_WITH_FAKE_GLOBALS "annotationlib.Format.VALUE_WITH_FAKE_GLOBALS")가 지원되는지 확인하고 가짜 전역 환경에서 이를 사용합니다. 이 두 형식이 모두 지원되지 않으면, [`VALUE`](#annotationlib.Format.VALUE "annotationlib.Format.VALUE")를 사용하는 것으로 대체합니다. `VALUE`가 실패하면, 이 호출에서 발생한 에러가 발생합니다.
  - STRING: `object.__annotate__`가 존재하면, 먼저 이를 호출합니다. 그렇지 않으면, `object.__annotations__`를 사용하고 [`annotations_to_string()`](#annotationlib.annotations_to_string "annotationlib.annotations_to_string")을 사용하여 문자열화합니다.

    - `object.__annotate__`를 호출할 때는 먼저 [`STRING`](#annotationlib.Format.STRING "annotationlib.Format.STRING")으로 호출합니다. 이것이 구현되어 있지 않으면, [`VALUE_WITH_FAKE_GLOBALS`](#annotationlib.Format.VALUE_WITH_FAKE_GLOBALS "annotationlib.Format.VALUE_WITH_FAKE_GLOBALS")가 지원되는지 확인하고 가짜 전역 환경에서 이를 사용합니다. 이 두 형식이 모두 지원되지 않으면, [`VALUE`](#annotationlib.Format.VALUE "annotationlib.Format.VALUE")를 사용하고 결과를 [`annotations_to_string()`](#annotationlib.annotations_to_string "annotationlib.annotations_to_string")으로 변환하는 것으로 대체합니다. `VALUE`가 실패하면, 이 호출에서 발생한 에러가 발생합니다.

  딕셔너리를 반환합니다. `get_annotations()`는 호출될 때마다 새로운 딕셔너리를 반환합니다. 같은 객체에 대해 두 번 호출하면 서로 다르지만 동등한 두 개의 딕셔너리가 반환됩니다.

  이 함수는 여러분을 위해 몇 가지 세부 사항을 처리합니다:

  - *eval_str*이 참이면, `str` 형의 값은 [`eval()`](../builtins/functions.md#eval "eval")을 사용하여 문자열화를 되돌립니다. 이는 문자열화된 어노테이션(`from __future__ import annotations`)과 함께 사용하기 위한 것입니다. [`Format.VALUE`](#annotationlib.Format.VALUE "annotationlib.Format.VALUE") 이외의 형식에서 *eval_str*을 참으로 설정하는 것은 에러입니다.
  - *obj*에 어노테이션 딕셔너리가 없으면, 빈 딕셔너리를 반환합니다. (함수와 메서드에는 항상 어노테이션 딕셔너리가 있습니다. 클래스, 모듈 및 다른 유형의 콜러블에는 없을 수 있습니다.)
  - 클래스에 상속된 어노테이션과 메타 클래스의 어노테이션을 무시합니다. 클래스에 자체 어노테이션 딕셔너리가 없으면, 빈 딕셔너리를 반환합니다.
  - 객체 멤버와 딕셔너리 값에 대한 모든 액세스는 안전을 위해 `getattr()`과 `dict.get()`을 사용하여 수행됩니다.

  *eval_str*은 `str` 형의 값을 그 값에 대해 [`eval()`](../builtins/functions.md#eval "eval")을 호출한 결과로 대체할지를 제어합니다:

  - eval_str이 참이면, `str` 형의 값에 대해 [`eval()`](../builtins/functions.md#eval "eval")이 호출됩니다. (`get_annotations()`는 예외를 잡지 않는다는 점에 유의하세요. `eval()`이 예외를 발생시키면, `get_annotations()` 호출을 지나 스택을 되감습니다.)
  - *eval_str*이 거짓(기본값)이면, `str` 형의 값은 변경되지 않습니다.

  *globals*와 *locals*는 [`eval()`](../builtins/functions.md#eval "eval")에 전달됩니다. 자세한 정보는 `eval()`의 설명서를 참조하세요. *globals*나 *locals*가 `None`이면, 이 함수는 `type(obj)`에 따라 해당 값을 컨텍스트별 기본값으로 대체할 수 있습니다:

  - *obj*가 모듈이면, *globals*의 기본값은 `obj.__dict__`입니다.
  - *obj*가 클래스이면, *globals*의 기본값은 `sys.modules[obj.__module__].__dict__`이고 *locals*의 기본값은 *obj* 클래스 이름 공간입니다.
  - *obj*가 콜러블이면, *globals*의 기본값은 [`obj.__globals__`](../reference/datamodel.md#function.__globals__ "function.__globals__")입니다. 다만 *obj*가 ([`functools.update_wrapper()`](functools.md#functools.update_wrapper "functools.update_wrapper")를 사용하여) 래핑된 함수이거나 [`functools.partial`](functools.md#functools.partial "functools.partial") 객체이면, 래핑되지 않은 함수를 찾을 때까지 언래핑됩니다.

  `get_annotations()`를 호출하는 것이 모든 객체의 어노테이션 딕셔너리에 액세스하는 모범 사례입니다. 어노테이션 모범 사례에 대한 자세한 정보는 [어노테이션 모범 사례](../howto/annotations.md#annotations-howto)를 참조하세요.

  ```pycon
  >>> def f(a: int, b: str) -> float:
  ...     pass
  >>> get_annotations(f)
  {'a': <class 'int'>, 'b': <class 'str'>, 'return': <class 'float'>}
  ```

  버전 3.14에 추가.

**annotationlib.type_repr(*value*)**
  임의의 파이썬 값을 [`STRING`](#annotationlib.Format.STRING "annotationlib.Format.STRING") 형식에서 사용하기에 적합한 형식으로 변환합니다. 이는 대부분의 객체에 대해 [`repr()`](../builtins/functions.md#repr "repr")을 호출하지만, 형 객체와 같은 일부 객체는 특별하게 처리합니다.

  이는 [`STRING`](#annotationlib.Format.STRING "annotationlib.Format.STRING") 형식을 지원하지만 어노테이션을 만드는 코드에 액세스할 수 없는 사용자 제공 어노테이트 함수를 위한 도우미입니다. 어노테이션에서 흔히 볼 수 있는 값을 포함하는 다른 객체에 대해 사용자 친화적인 문자열 표현을 제공하는 데에도 사용할 수 있습니다.

  버전 3.14에 추가.

## 조리법

### 메타 클래스에서 어노테이션 사용하기

[메타 클래스](../reference/datamodel.md#metaclasses)는 클래스를 만드는 동안 클래스 본문의 어노테이션을 검사하거나 수정하고 싶을 수 있습니다. 그렇게 하려면 클래스 이름 공간 딕셔너리에서 어노테이션을 가져와야 합니다. `from __future__ import annotations`로 만들어진 클래스의 경우, 어노테이션은 딕셔너리의 `__annotations__` 키에 있습니다. 어노테이션이 있는 다른 클래스의 경우, [`get_annotate_from_class_namespace()`](#annotationlib.get_annotate_from_class_namespace "annotationlib.get_annotate_from_class_namespace")를 사용하여 어노테이트 함수를 얻고, [`call_annotate_function()`](#annotationlib.call_annotate_function "annotationlib.call_annotate_function")을 사용하여 이를 호출하고 어노테이션을 가져올 수 있습니다. 보통 [`FORWARDREF`](#annotationlib.Format.FORWARDREF "annotationlib.Format.FORWARDREF") 형식을 사용하는 것이 가장 좋습니다. 클래스가 만들어질 때 아직 해석할 수 없는 이름을 어노테이션이 참조할 수 있게 하기 때문입니다.

어노테이션을 수정하려면, 원래 어노테이트 함수를 호출하고 필요한 조정을 한 다음 결과를 반환하는 래퍼 어노테이트 함수를 만드는 것이 가장 좋습니다.

다음은 클래스에서 모든 [`typing.ClassVar`](typing.md#typing.ClassVar "typing.ClassVar") 어노테이션을 걸러내어 별도의 어트리뷰트에 넣는 메타 클래스의 예입니다:

```python
import annotationlib
import typing

class ClassVarSeparator(type):
   def __new__(mcls, name, bases, ns):
      if "__annotations__" in ns:  # from __future__ import annotations
         annotations = ns["__annotations__"]
         classvar_keys = {
            key for key, value in annotations.items()
            # Use string comparison for simplicity; a more robust solution
            # could use annotationlib.ForwardRef.evaluate
            if value.startswith("ClassVar")
         }
         classvars = {key: annotations[key] for key in classvar_keys}
         ns["__annotations__"] = {
            key: value for key, value in annotations.items()
            if key not in classvar_keys
         }
         wrapped_annotate = None
      elif annotate := annotationlib.get_annotate_from_class_namespace(ns):
         annotations = annotationlib.call_annotate_function(
            annotate, format=annotationlib.Format.FORWARDREF
         )
         classvar_keys = {
            key for key, value in annotations.items()
            if typing.get_origin(value) is typing.ClassVar
         }
         classvars = {key: annotations[key] for key in classvar_keys}

         def wrapped_annotate(format):
            annos = annotationlib.call_annotate_function(annotate, format, owner=typ)
            return {key: value for key, value in annos.items() if key not in classvar_keys}

      else:  # no annotations
         classvars = {}
         wrapped_annotate = None
      typ = super().__new__(mcls, name, bases, ns)

      if wrapped_annotate is not None:
         # Wrap the original __annotate__ with a wrapper that removes ClassVars
         typ.__annotate__ = wrapped_annotate
      typ.classvars = classvars  # Store the ClassVars in a separate attribute
      return typ
```

### 사용자 정의 콜러블 어노테이트 함수 만들기

사용자 정의 [어노테이트 함수](../glossary.md#term-annotate-function)는 함수, 클래스 및 모듈에 대해 자동으로 생성되는 것과 같은 말 그대로의 함수일 수 있습니다. 또는 클래스가 제공하는 캡슐화를 활용하고 싶을 수도 있는데, 이 경우 모든 [콜러블](../glossary.md#term-callable)을 어노테이트 함수로 사용할 수 있습니다.

[`VALUE`](#annotationlib.Format.VALUE "annotationlib.Format.VALUE"), [`STRING`](#annotationlib.Format.STRING "annotationlib.Format.STRING") 또는 [`FORWARDREF`](#annotationlib.Format.FORWARDREF "annotationlib.Format.FORWARDREF") 형식을 직접 제공하려면, [어노테이트 함수](../glossary.md#term-annotate-function)는 다음 어트리뷰트를 제공해야 합니다:

- 지원되는 형식으로 호출될 때 [`NotImplementedError`](../builtins/exceptions.md#NotImplementedError "NotImplementedError")를 발생시키지 않는, 서명이 `__call__(format, /) -> dict`인 콜러블 `__call__`.

[`STRING`](#annotationlib.Format.STRING "annotationlib.Format.STRING")이나 [`FORWARDREF`](#annotationlib.Format.FORWARDREF "annotationlib.Format.FORWARDREF")가 직접 지원되지 않을 때 이를 자동으로 생성하는 데 사용되는 [`VALUE_WITH_FAKE_GLOBALS`](#annotationlib.Format.VALUE_WITH_FAKE_GLOBALS "annotationlib.Format.VALUE_WITH_FAKE_GLOBALS") 형식을 제공하려면, [어노테이트 함수](../glossary.md#term-annotate-function)는 다음 어트리뷰트를 제공해야 합니다:

- [`VALUE_WITH_FAKE_GLOBALS`](#annotationlib.Format.VALUE_WITH_FAKE_GLOBALS "annotationlib.Format.VALUE_WITH_FAKE_GLOBALS")로 호출될 때 [`NotImplementedError`](../builtins/exceptions.md#NotImplementedError "NotImplementedError")를 발생시키지 않는, 서명이 `__call__(format, /) -> dict`인 콜러블 `__call__`.
- 어노테이트 함수의 컴파일된 코드를 담고 있는 [코드 객체](../reference/datamodel.md#code-objects) `__code__`.
- 선택 사항: `__code__`가 나타내는 함수가 위치 기본값을 사용하는 경우, 함수의 위치 기본값 튜플 `__defaults__`.
- 선택 사항: `__code__`가 나타내는 함수가 키워드 기본값을 사용하는 경우, 함수의 키워드 기본값 딕셔너리 `__kwdefaults__`.
- 선택 사항: 다른 모든 [함수 어트리뷰트](inspect.md#inspect-types).

```python
class Annotate:
    called_formats = []

    def __call__(self, format=None, /, *, _self=None):
        # When called with fake globals, `_self` will be the
        # actual self value, and `self` will be the format.
        if _self is not None:
            self, format = _self, self

        self.called_formats.append(format)
        if format <= 2:  # VALUE or VALUE_WITH_FAKE_GLOBALS
            return {"x": MyType}
        raise NotImplementedError

    __code__ = __call__.__code__
    __defaults__ = (None,)
    __kwdefaults__ = property(lambda self: dict(_self=self))

    __globals__ = {}
    __builtins__ = {}
    __closure__ = None
```

그런 다음 이를 다음과 같이 호출할 수 있습니다:

```pycon
>>> from annotationlib import call_annotate_function, Format
>>> call_annotate_function(Annotate(), format=Format.STRING)
{'x': 'MyType'}
```

또는 객체의 어노테이트 함수로 사용할 수 있습니다:

```pycon
>>> from annotationlib import get_annotations, Format
>>> class C:
...   pass
>>> C.__annotate__ = Annotate()
>>> get_annotations(C, format=Format.STRING)
{'x': 'MyType'}
```

## `STRING` 형식의 한계

[`STRING`](#annotationlib.Format.STRING "annotationlib.Format.STRING") 형식은 어노테이션의 소스 코드에 근사하도록 의도되었지만, 사용된 구현 전략 때문에 정확한 소스 코드를 복구하는 것이 항상 가능하지는 않습니다.

첫째, 문자열화기는 당연히 주석, 공백, 괄호 및 컴파일러가 단순화하는 연산을 포함하여, 컴파일된 코드에 없는 정보를 복구할 수 없습니다.

둘째, 문자열화기는 어떤 스코프에서 조회되는 이름과 관련된 거의 모든 연산을 가로챌 수 있지만, 전적으로 상수에 대해 작동하는 연산은 가로챌 수 없습니다. 따라서 이는 신뢰할 수 없는 코드에 `STRING` 형식을 요청하는 것이 안전하지 않다는 뜻이기도 합니다. 파이썬은 전역이나 내장에 액세스할 수 없더라도 임의의 코드 실행을 달성할 수 있을 만큼 강력합니다. 예를 들면:

```pycon
>>> def f(x: (1).__class__.__base__.__subclasses__()[-1].__init__.__builtins__["print"]("Hello world")): pass
...
>>> annotationlib.get_annotations(f, format=annotationlib.Format.STRING)
Hello world
{'x': 'None'}
```

참고

이 특정 예는 작성 시점에는 작동하지만, 구현 세부 사항에 의존하며 앞으로도 작동한다고 보장되지 않습니다.

[`ast`](ast.md#module-ast "ast: Abstract Syntax Tree classes and manipulation.") 모듈로 표현되는, 파이썬에 존재하는 여러 종류의 표현식 중에서 일부 표현식은 지원됩니다. 이는 `STRING` 형식이 일반적으로 원래 소스 코드를 복구할 수 있다는 뜻입니다. 다른 표현식은 지원되지 않으며, 이는 잘못된 출력이나 에러가 발생할 수 있다는 뜻입니다.

다음은 지원됩니다 (때로는 주의 사항이 있습니다):

- [`ast.BinOp`](ast.md#ast.BinOp "ast.BinOp")
- [`ast.UnaryOp`](ast.md#ast.UnaryOp "ast.UnaryOp")

  - [`ast.Invert`](ast.md#ast.Invert "ast.Invert")(`~`), [`ast.UAdd`](ast.md#ast.UAdd "ast.UAdd")(`+`) 및 [`ast.USub`](ast.md#ast.USub "ast.USub")(`-`)는 지원됩니다
  - [`ast.Not`](ast.md#ast.Not "ast.Not")(`not`)은 지원되지 않습니다
- [`ast.Dict`](ast.md#ast.Dict "ast.Dict")(`**` 언패킹을 사용할 때는 제외)
- [`ast.Set`](ast.md#ast.Set "ast.Set")
- [`ast.Compare`](ast.md#ast.Compare "ast.Compare")

  - [`ast.Eq`](ast.md#ast.Eq "ast.Eq")와 [`ast.NotEq`](ast.md#ast.NotEq "ast.NotEq")는 지원됩니다
  - [`ast.Lt`](ast.md#ast.Lt "ast.Lt"), [`ast.LtE`](ast.md#ast.LtE "ast.LtE"), [`ast.Gt`](ast.md#ast.Gt "ast.Gt") 및 [`ast.GtE`](ast.md#ast.GtE "ast.GtE")는 지원되지만, 피연산자가 뒤집힐 수 있습니다
  - [`ast.Is`](ast.md#ast.Is "ast.Is"), [`ast.IsNot`](ast.md#ast.IsNot "ast.IsNot"), [`ast.In`](ast.md#ast.In "ast.In") 및 [`ast.NotIn`](ast.md#ast.NotIn "ast.NotIn")은 지원되지 않습니다
- [`ast.Call`](ast.md#ast.Call "ast.Call")(`**` 언패킹을 사용할 때는 제외)
- [`ast.Constant`](ast.md#ast.Constant "ast.Constant")(다만 상수의 정확한 표현은 아닙니다. 예를 들어, 문자열의 이스케이프 시퀀스는 손실되고, 16진수는 10진수로 변환됩니다)
- [`ast.Attribute`](ast.md#ast.Attribute "ast.Attribute")(값이 상수가 아니라고 가정합니다)
- [`ast.Subscript`](ast.md#ast.Subscript "ast.Subscript")(값이 상수가 아니라고 가정합니다)
- [`ast.Starred`](ast.md#ast.Starred "ast.Starred")(`*` 언패킹)
- [`ast.Name`](ast.md#ast.Name "ast.Name")
- [`ast.List`](ast.md#ast.List "ast.List")
- [`ast.Tuple`](ast.md#ast.Tuple "ast.Tuple")
- [`ast.Slice`](ast.md#ast.Slice "ast.Slice")

다음은 지원되지 않지만, 문자열화기가 만나면 유익한 정보를 담은 에러를 발생시킵니다:

- [`ast.FormattedValue`](ast.md#ast.FormattedValue "ast.FormattedValue")(f-문자열. `!r`과 같은 변환 지정자를 사용하면 에러가 감지되지 않습니다)
- [`ast.JoinedStr`](ast.md#ast.JoinedStr "ast.JoinedStr")(f-문자열)

다음은 지원되지 않으며 잘못된 출력이 생성됩니다:

- [`ast.BoolOp`](ast.md#ast.BoolOp "ast.BoolOp")(`and`와 `or`)
- [`ast.IfExp`](ast.md#ast.IfExp "ast.IfExp")
- [`ast.Lambda`](ast.md#ast.Lambda "ast.Lambda")
- [`ast.ListComp`](ast.md#ast.ListComp "ast.ListComp")
- [`ast.SetComp`](ast.md#ast.SetComp "ast.SetComp")
- [`ast.DictComp`](ast.md#ast.DictComp "ast.DictComp")
- [`ast.GeneratorExp`](ast.md#ast.GeneratorExp "ast.GeneratorExp")

다음은 어노테이션 스코프에서 허용되지 않으므로 관련이 없습니다:

- [`ast.NamedExpr`](ast.md#ast.NamedExpr "ast.NamedExpr") (`:=`)
- [`ast.Await`](ast.md#ast.Await "ast.Await")
- [`ast.Yield`](ast.md#ast.Yield "ast.Yield")
- [`ast.YieldFrom`](ast.md#ast.YieldFrom "ast.YieldFrom")

## `FORWARDREF` 형식의 한계

[`FORWARDREF`](#annotationlib.Format.FORWARDREF "annotationlib.Format.FORWARDREF") 형식은 가능한 한 실제 값을 생성하는 것을 목표로 하며, 해석할 수 없는 것은 [`ForwardRef`](#annotationlib.ForwardRef "annotationlib.ForwardRef") 객체로 대체합니다. 대체로 [`STRING`](#annotationlib.Format.STRING "annotationlib.Format.STRING") 형식과 같은 한계의 영향을 받습니다. 리터럴에 대한 연산을 수행하거나 지원되지 않는 표현식 유형을 사용하는 어노테이션은 `FORWARDREF` 형식을 사용하여 평가될 때 예외를 발생시킬 수 있습니다.

다음은 지원되지 않는 표현식에 대한 동작의 몇 가지 예입니다:

```pycon
>>> from annotationlib import get_annotations, Format
>>> def zerodiv(x: 1 / 0): ...
>>> get_annotations(zerodiv, format=Format.STRING)
Traceback (most recent call last):
  ...
ZeroDivisionError: division by zero
>>> get_annotations(zerodiv, format=Format.FORWARDREF)
Traceback (most recent call last):
  ...
ZeroDivisionError: division by zero
>>> def ifexp(x: 1 if y else 0): ...
>>> get_annotations(ifexp, format=Format.STRING)
{'x': '1'}
```

## 어노테이션 인트로스펙션의 보안상 영향

이 모듈의 많은 기능은 어노테이션과 관련된 코드를 실행하는 것을 수반하며, 그 코드는 임의의 일을 할 수 있습니다. 예를 들어, [`get_annotations()`](#annotationlib.get_annotations "annotationlib.get_annotations")는 임의의 [어노테이트 함수](../glossary.md#term-annotate-function)를 호출할 수 있고, [`ForwardRef.evaluate()`](#annotationlib.ForwardRef.evaluate "annotationlib.ForwardRef.evaluate")는 임의의 문자열에 대해 [`eval()`](../builtins/functions.md#eval "eval")을 호출할 수 있습니다. 어노테이션에 포함된 코드는 임의의 시스템 호출을 하거나, 무한 루프에 들어가거나, 다른 어떤 연산이든 수행할 수 있습니다. 이는 [`__annotations__`](../reference/datamodel.md#object.__annotations__ "object.__annotations__") 어트리뷰트에 대한 모든 액세스와, [`typing.get_type_hints()`](typing.md#typing.get_type_hints "typing.get_type_hints")와 같이 어노테이션으로 작업하는 [`typing`](typing.md#module-typing "typing: Support for type hints (see :pep:`484`).") 모듈의 다양한 함수에도 해당합니다.

이로 인해 발생하는 모든 보안 문제는 신뢰할 수 없는 어노테이션을 포함할 수 있는 코드를 임포트한 직후에도 적용됩니다. 코드를 임포트하면 항상 임의의 연산이 수행될 수 있습니다. 그러나 신뢰할 수 없는 출처의 문자열이나 다른 입력을 받아들여, 예를 들어 `__annotations__` 딕셔너리를 편집하거나 [`ForwardRef`](#annotationlib.ForwardRef "annotationlib.ForwardRef") 객체를 직접 만드는 방식으로, 어노테이션을 인트로스펙션 하기 위한 API에 전달하는 것은 안전하지 않습니다.
