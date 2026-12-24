<!-- 원문: https://docs.python.org/3.15/howto/annotations.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 어노테이션 모범 사례

요약

이 문서는 어노테이션 딕셔너리로 작업하기 위한 모범 사례를 담기 위해 만들어졌습니다. 파이썬 객체의 `__annotations__`를 검사하는 파이썬 코드를 작성한다면, 아래에 설명된 지침을 따를 것을 권장합니다.

이 문서는 네 개의 절로 구성되어 있습니다: 파이썬 버전 3.10 이상에서 객체의 어노테이션에 액세스하는 모범 사례, 파이썬 버전 3.9 이하에서 객체의 어노테이션에 액세스하는 모범 사례, 모든 파이썬 버전에 적용되는 `__annotations__`에 대한 기타 모범 사례, `__annotations__`의 특이한 점.

이 문서는 어노테이션의 *용도*가 아니라, 구체적으로 `__annotations__`로 작업하는 것에 관한 것임에 유의하세요. 코드에서 “형 힌트”를 사용하는 방법에 대한 정보를 찾고 있다면, [`typing`](../library/typing.md#module-typing "typing: Support for type hints (see :pep:`484`).") 모듈을 참조하세요.

## 파이썬 3.10 이상에서 객체의 어노테이션 딕셔너리에 액세스하기

파이썬 3.10은 표준 라이브러리에 새 함수 [`inspect.get_annotations()`](../library/inspect.md#inspect.get_annotations "inspect.get_annotations")를 추가합니다. 파이썬 버전 3.10에서 3.13까지는, 이 함수를 호출하는 것이 어노테이션을 지원하는 모든 객체의 어노테이션 딕셔너리에 액세스하는 모범 사례입니다. 이 함수는 문자열화된 어노테이션을 “문자열이 아닌 상태로 되돌려” 줄 수도 있습니다.

파이썬 3.14에는 어노테이션 작업을 위한 기능을 갖춘 새로운 [`annotationlib`](../library/annotationlib.md#module-annotationlib "annotationlib: Functionality for introspecting annotations") 모듈이 있습니다. 여기에는 [`inspect.get_annotations()`](../library/inspect.md#inspect.get_annotations "inspect.get_annotations")를 대체하는 [`annotationlib.get_annotations()`](../library/annotationlib.md#annotationlib.get_annotations "annotationlib.get_annotations") 함수가 포함됩니다.

어떤 이유로 [`inspect.get_annotations()`](../library/inspect.md#inspect.get_annotations "inspect.get_annotations")가 여러분의 사용 사례에 적합하지 않으면, `__annotations__` 데이터 멤버에 수동으로 액세스할 수 있습니다. 이에 대한 모범 사례도 파이썬 3.10에서 변경되었습니다: 파이썬 3.10부터, `o.__annotations__`는 파이썬 함수, 클래스, 모듈에서 *항상* 작동함이 보장됩니다. 검사하는 객체가 이 세 가지 *특정* 객체 중 하나임이 확실하면, 단순히 `o.__annotations__`를 사용하여 객체의 어노테이션 딕셔너리를 얻을 수 있습니다.

하지만, 다른 유형의 콜러블, 예를 들어 [`functools.partial()`](../library/functools.md#functools.partial "functools.partial")로 만든 콜러블에는 `__annotations__` 어트리뷰트가 정의되어 있지 않을 수 있습니다. 알려지지 않은 것일 수 있는 객체의 `__annotations__`에 액세스할 때, 파이썬 버전 3.10 이상에서의 모범 사례는 세 개의 인자로 [`getattr()`](../builtins/functions.md#getattr "getattr")을 호출하는 것입니다. 예를 들어 `getattr(o, '__annotations__', None)`과 같이 합니다.

파이썬 3.10 이전에는, 어노테이션을 정의하지 않지만 어노테이션이 있는 부모 클래스를 가진 클래스의 `__annotations__`에 액세스하면 부모의 `__annotations__`가 반환되었습니다. 파이썬 3.10 이상에서는, 대신 자식 클래스의 어노테이션이 빈 딕셔너리가 됩니다.

## 파이썬 3.9 이하에서 객체의 어노테이션 딕셔너리에 액세스하기

파이썬 3.9 이하에서, 객체의 어노테이션 딕셔너리에 액세스하는 것은 최신 버전에서보다 훨씬 더 복잡합니다. 문제는 이러한 이전 버전 파이썬의 설계 결함이며, 구체적으로는 클래스 어노테이션과 관련이 있습니다.

함수, 다른 콜러블, 모듈과 같은 다른 객체의 어노테이션 딕셔너리에 액세스하는 모범 사례는, [`inspect.get_annotations()`](../library/inspect.md#inspect.get_annotations "inspect.get_annotations")를 호출하지 않는다고 가정할 때, 3.10의 모범 사례와 같습니다: 세 개의 인자를 사용하는 [`getattr()`](../builtins/functions.md#getattr "getattr")로 객체의 `__annotations__` 어트리뷰트에 액세스해야 합니다.

불행히도, 이것은 클래스에 대해서는 모범 사례가 아닙니다. 문제는, `__annotations__`가 클래스에서 선택적이고, 클래스가 베이스 클래스에서 어트리뷰트를 상속할 수 있기 때문에, 클래스의 `__annotations__` 어트리뷰트에 액세스하면 의도치 않게 *베이스 클래스*의 어노테이션 딕셔너리가 반환될 수 있다는 것입니다. 예를 들면:

```python
class Base:
    a: int = 3
    b: str = 'abc'

class Derived(Base):
    pass

print(Derived.__annotations__)
```

이것은 `Derived`가 아니라 `Base`의 어노테이션 딕셔너리를 인쇄합니다.

검사하는 객체가 클래스이면(`isinstance(o, type)`) 코드에 별도의 코드 경로가 있어야 합니다. 이 경우, 모범 사례는 파이썬 3.9 이하의 구현 세부 사항에 의존합니다: 클래스에 어노테이션이 정의되어 있으면, 클래스의 [`__dict__`](../reference/datamodel.md#type.__dict__ "type.__dict__") 딕셔너리에 저장됩니다. 클래스에 어노테이션이 정의되어 있을 수도 있고 그렇지 않을 수도 있으므로, 모범 사례는 클래스 딕셔너리에서 [`get()`](../builtins/stdtypes.md#dict.get "dict.get") 메서드를 호출하는 것입니다.

종합하면, 다음은 파이썬 3.9 이하에서 임의의 객체의 `__annotations__` 어트리뷰트에 안전하게 액세스하는 예제 코드입니다:

```python
if isinstance(o, type):
    ann = o.__dict__.get('__annotations__', None)
else:
    ann = getattr(o, '__annotations__', None)
```

이 코드를 실행한 후, `ann`은 딕셔너리이거나 `None`이어야 합니다. 더 검사하기 전에 [`isinstance()`](../builtins/functions.md#isinstance "isinstance")를 사용하여 `ann`의 형을 다시 확인할 것을 권장합니다.

일부 이색적이거나 잘못된 형 객체에는 [`__dict__`](../reference/datamodel.md#type.__dict__ "type.__dict__") 어트리뷰트가 없을 수 있으므로, 안전을 더하기 위해 [`getattr()`](../builtins/functions.md#getattr "getattr")를 사용하여 `__dict__`에 액세스하는 것이 좋을 수 있습니다.

## 문자열화된 어노테이션을 수동으로 되돌리기

일부 어노테이션이 “문자열화”되었을 수 있고, 그 문자열을 평가하여 그것이 나타내는 파이썬 값을 만들고 싶은 상황에서는, 이 작업을 대신 수행하도록 [`inspect.get_annotations()`](../library/inspect.md#inspect.get_annotations "inspect.get_annotations")를 호출하는 것이 정말로 가장 좋습니다.

파이썬 3.9 이하를 사용하거나, 어떤 이유로 [`inspect.get_annotations()`](../library/inspect.md#inspect.get_annotations "inspect.get_annotations")를 사용할 수 없으면, 그 논리를 복제해야 합니다. 현재 파이썬 버전의 `inspect.get_annotations()` 구현을 살펴보고 비슷한 접근 방식을 따를 것을 권장합니다.

간단히 말해서, 임의의 객체 `o`에 있는 문자열화된 어노테이션을 평가하려면:

- `o`가 모듈이면, [`eval()`](../builtins/functions.md#eval "eval")을 호출할 때 `o.__dict__`를 `globals`로 사용하세요.
- `o`가 클래스이면, [`eval()`](../builtins/functions.md#eval "eval")을 호출할 때 `sys.modules[o.__module__].__dict__`를 `globals`로, `dict(vars(o))`를 `locals`로 사용하세요.
- `o`가 [`functools.update_wrapper()`](../library/functools.md#functools.update_wrapper "functools.update_wrapper"), [`@functools.wraps`](../library/functools.md#functools.wraps "functools.wraps") 또는 [`functools.partial()`](../library/functools.md#functools.partial "functools.partial")을 사용하여 래핑된 콜러블이면, 래핑되지 않은 근본 함수를 찾을 때까지 `o.__wrapped__`나 `o.func` 중 적절한 것에 액세스하여 반복적으로 래핑을 벗기세요.
- `o`가 콜러블이면(하지만 클래스는 아니면), [`eval()`](../builtins/functions.md#eval "eval")을 호출할 때 [`o.__globals__`](../reference/datamodel.md#function.__globals__ "function.__globals__")를 전역으로 사용하세요.

하지만, 어노테이션으로 사용되는 모든 문자열 값을 [`eval()`](../builtins/functions.md#eval "eval")로 성공적으로 파이썬 값으로 바꿀 수 있는 것은 아닙니다. 문자열 값은 이론적으로 어떤 유효한 문자열이든 포함할 수 있으며, 실제로 *평가할 수 없는* 문자열 값으로 어노테이트 해야 하는 형 힌트의 유효한 사용 사례가 있습니다. 예를 들면:

- `|`를 사용하는 [**PEP 604**](https://peps.python.org/pep-0604/) 공용체 형, 파이썬 3.10에 이에 대한 지원이 추가되기 전의 경우.
- 실행 시간에는 필요하지 않고, [`typing.TYPE_CHECKING`](../library/typing.md#typing.TYPE_CHECKING "typing.TYPE_CHECKING")이 참일 때만 임포트 되는 정의.

[`eval()`](../builtins/functions.md#eval "eval")이 이러한 값을 평가하려고 하면, 실패하고 예외를 발생시킵니다. 따라서, 어노테이션으로 작업하는 라이브러리 API를 설계할 때는, 호출자가 명시적으로 요청할 때만 문자열 값을 평가하려고 시도하는 것이 좋습니다.

## 모든 파이썬 버전에서의 `__annotations__` 모범 사례

- 객체의 `__annotations__` 멤버에 직접 대입하는 것을 피해야 합니다. 파이썬이 `__annotations__` 설정을 관리하도록 하세요.
- 객체의 `__annotations__` 멤버에 직접 대입한다면, 항상 `dict` 객체로 설정해야 합니다.
- 어떤 객체에서든 `__annotations__`에 직접 액세스하는 것을 피해야 합니다. 대신, [`annotationlib.get_annotations()`](../library/annotationlib.md#annotationlib.get_annotations "annotationlib.get_annotations")(파이썬 3.14 이상)나 [`inspect.get_annotations()`](../library/inspect.md#inspect.get_annotations "inspect.get_annotations")(파이썬 3.10 이상)를 사용하세요.
- 객체의 `__annotations__` 멤버에 직접 액세스한다면, 내용을 검사하려고 시도하기 전에 그것이 딕셔너리인지 확인해야 합니다.
- `__annotations__` 딕셔너리를 수정하는 것을 피해야 합니다.
- 객체의 `__annotations__` 어트리뷰트를 삭제하는 것을 피해야 합니다.

## `__annotations__`의 특이한 점

모든 버전의 파이썬 3에서, 함수 객체는 그 객체에 어노테이션이 정의되어 있지 않으면 어노테이션 딕셔너리를 느긋하게 만듭니다. `del fn.__annotations__`를 사용하여 `__annotations__` 어트리뷰트를 삭제할 수 있지만, 그런 다음 `fn.__annotations__`에 액세스하면 객체는 새 빈 딕셔너리를 만들어 저장하고 자신의 어노테이션으로 반환합니다. 어노테이션 딕셔너리를 느긋하게 만들기 전에 함수의 어노테이션을 삭제하면 `AttributeError`가 발생합니다. `del fn.__annotations__`를 연속으로 두 번 사용하면 항상 `AttributeError`가 발생하는 것이 보장됩니다.

위 문단의 모든 내용은 파이썬 3.10 이상의 클래스와 모듈 객체에도 적용됩니다.

모든 버전의 파이썬 3에서, 함수 객체의 `__annotations__`를 `None`으로 설정할 수 있습니다. 하지만, 이후에 `fn.__annotations__`를 사용하여 그 객체의 어노테이션에 액세스하면 이 절의 첫 번째 문단에 따라 빈 딕셔너리를 느긋하게 만듭니다. 이것은 어떤 파이썬 버전에서도 모듈과 클래스에는 해당하지 *않습니다*. 이 객체들은 `__annotations__`를 임의의 파이썬 값으로 설정하는 것을 허용하며, 설정된 값을 그대로 유지합니다.

파이썬이 (`from __future__ import annotations`를 사용하여) 어노테이션을 문자열화하고, 여러분이 문자열을 어노테이션으로 지정하면, 그 문자열 자체가 따옴표로 묶입니다. 결과적으로 어노테이션이 *두 번* 따옴표로 묶입니다. 예를 들면:

```python
from __future__ import annotations
def foo(a: "str"): pass

print(foo.__annotations__)
```

이것은 `{'a': "'str'"}`를 인쇄합니다. 이것을 사실 “특이한 점”으로 간주해서는 안 됩니다. 단지 놀라울 수 있기 때문에 여기에서 언급합니다.

사용자 정의 메타 클래스가 있는 클래스를 사용하고 그 클래스의 `__annotations__`에 액세스하면, 예기치 않은 동작을 보게 될 수 있습니다. 몇 가지 예는 [**749**](https://peps.python.org/pep-0749/#pep749-metaclasses)를 참조하세요. 파이썬 3.14 이상에서는 [`annotationlib.get_annotations()`](../library/annotationlib.md#annotationlib.get_annotations "annotationlib.get_annotations")를, 파이썬 3.10 이상에서는 [`inspect.get_annotations()`](../library/inspect.md#inspect.get_annotations "inspect.get_annotations")를 사용하여 이러한 특이한 점을 피할 수 있습니다.

참고

파이썬 3.14 이상에서, 어노테이션은 느긋하게 평가되며([**PEP 649**](https://peps.python.org/pep-0649/)와 [**PEP 749**](https://peps.python.org/pep-0749/)를 참조하세요), 어노테이션 딕셔너리가 클래스의 [`__dict__`](../reference/datamodel.md#type.__dict__ "type.__dict__")에 저장되는 방식은 비공개 구현 세부 사항입니다. 따라서 `cls.__dict__.get('__annotations__', None)`을 읽으면 클래스에 어노테이션이 있더라도 `None`이 반환될 수 있습니다. 이 버전들에서는, `__dict__`에 직접 액세스하지 말고 항상 [`annotationlib.get_annotations()`](../library/annotationlib.md#annotationlib.get_annotations "annotationlib.get_annotations")(또는 [`inspect.get_annotations()`](../library/inspect.md#inspect.get_annotations "inspect.get_annotations"))를 사용하세요.

두 함수를 모두 사용할 수 없는 파이썬 3.9 이하에서만 클래스의 [`__dict__`](../reference/datamodel.md#type.__dict__ "type.__dict__")에서 어노테이션을 읽어서(예를 들어, `cls.__dict__.get('__annotations__', None)`) 이러한 버그를 피할 수 있습니다.

일부 파이썬 버전에서는, 클래스의 인스턴스에 `__annotations__` 어트리뷰트가 있을 수 있습니다. 하지만, 이것은 지원되는 기능이 아닙니다. 인스턴스의 어노테이션이 필요하면, [`type()`](../builtins/functions.md#type "type")을 사용하여 인스턴스의 클래스에 액세스할 수 있습니다 (예를 들어, 파이썬 3.14 이상에서는 `annotationlib.get_annotations(type(myinstance))`).
