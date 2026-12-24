<!-- 원문: https://mypy.readthedocs.io/en/stable/extending_mypy.html | mypy 2.5.0 | 라이선스: MIT | 번역 상태: 완료 -->

# mypy 확장과 통합

## 다른 Python 애플리케이션에 mypy 통합하기

`mypy.api`를 임포트하고, 보통 mypy에 명령줄 인자로 넘겼을 내용을 담은 `list[str]` 타입의 매개변수로 `run` 함수를 호출하면 mypy를 다른 Python 3 애플리케이션에 통합할 수 있습니다.

`run` 함수는 `tuple[str, str, int]`, 즉 `(<normal_report>, <error_report>, <exit_status>)`를 반환합니다. 여기서 `<normal_report>`는 mypy가 보통 [`sys.stdout`](../python/library/sys.md#sys.stdout "(in Python v3.15)")에 쓰는 내용이고, `<error_report>`는 mypy가 보통 [`sys.stderr`](../python/library/sys.md#sys.stderr "(in Python v3.15)")에 쓰는 내용이며, `exit_status`는 mypy가 보통 운영 체제에 반환하는 종료 상태입니다.

api를 사용하는 간단한 예는 다음과 같습니다

```python
import sys
from mypy import api

result = api.run(sys.argv[1:])

if result[0]:
    print('\nType checking report:\n')
    print(result[0])  # stdout

if result[1]:
    print('\nError report:\n')
    print(result[1])  # stderr

print('\nExit status:', result[2])
```

## 플러그인으로 mypy 확장하기

Python은 매우 동적인 언어이며 광범위한 메타프로그래밍 기능을 갖추고 있습니다. 많은 인기 라이브러리가 이를 사용하여 사람에게는 더 유연하고 자연스럽지만 정적 타입으로는 표현하기 어려운 API를 만듭니다. 기존의 모든 동적 패턴을 수용하도록 [**PEP 484**](https://peps.python.org/pep-0484/) 타입 시스템을 확장하는 것은 비현실적이며, 그냥 불가능한 경우도 많습니다.

Mypy는 mypy가 코드를 타입 검사하는 방식을 사용자 정의할 수 있는 플러그인 시스템을 지원합니다. 이는 [**PEP 484**](https://peps.python.org/pep-0484/) 타입만으로는 표현하기 어려운 라이브러리를 사용하는 코드를 타입 검사할 수 있도록 mypy를 확장하고 싶을 때 유용할 수 있습니다.

플러그인 시스템은 서드 파티 프레임워크의 *의미 체계*에 대한 mypy의 이해를 높이는 데 초점을 맞춥니다. 현재 새로운 일급 타입 종류를 정의하는 방법은 없습니다.

참고

플러그인 시스템은 실험적이며 변경될 수 있습니다. mypy 플러그인을 작성하고 싶다면 먼저 [gitter](https://gitter.im/python/typing) 에서 mypy 핵심 개발자에게 연락하기를 권장합니다. 특히 하위 호환성에 대한 보장은 없습니다.

하위 호환되지 않는 변경이 사용 중단 기간 없이 이루어질 수 있지만, [플러그인 API 변경 공지 이슈](https://github.com/python/mypy/issues/6617) 에서 알릴 것입니다.

## 플러그인을 사용하도록 mypy 설정하기

플러그인은 mypy [설정 파일](config_file.md#config-file)에서 [`plugins`](config_file.md#confval-plugins) 옵션으로 지정할 수 있는 Python 파일입니다. 플러그인 파일의 상대 경로나 절대 경로, 또는 모듈 이름(mypy가 실행되는 것과 같은 가상 환경에 `pip install`로 플러그인을 설치한 경우)의 두 가지 형식 중 하나를 사용합니다. 두 형식을 섞어 쓸 수도 있습니다. 예를 들면 다음과 같습니다.

```ini
[mypy]
plugins = /one/plugin.py, other.plugin
```

Mypy는 플러그인을 임포트하려고 시도하고 `plugin`이라는 이름의 진입점 함수를 찾습니다. 플러그인 진입점 함수의 이름이 다르면 콜론 뒤에 지정할 수 있습니다.

```ini
[mypy]
plugins = custom_plugin:custom_entry_point
```

다음 절에서는 몇 가지 예와 함께 플러그인 시스템의 기초를 설명합니다. 더 기술적인 세부 사항은 mypy 소스 코드에 있는 [mypy/plugin.py](https://github.com/python/mypy/blob/master/mypy/plugin.py) 의 독스트링을 읽어 보세요. [mypy/plugins](https://github.com/python/mypy/tree/master/mypy/plugins) 에 있는 번들 플러그인에서도 좋은 예를 찾을 수 있습니다.

## 개략적인 개요

모든 진입점 함수는 전체 mypy 버전을 나타내는 문자열 인자 하나를 받고 `mypy.plugin.Plugin`의 서브클래스를 반환해야 합니다.

```python
from mypy.plugin import Plugin

class CustomPlugin(Plugin):
    def get_type_analyze_hook(self, fullname: str):
        # see explanation below
        ...

def plugin(version: str):
    # ignore version argument if the plugin works with all mypy versions.
    return CustomPlugin
```

코드를 분석하는 여러 단계(먼저 의미 분석, 그다음 타입 검사)에서 mypy는 사용자 플러그인의 `get_type_analyze_hook()` 같은 플러그인 메서드를 호출합니다. 예를 들어 이 메서드는 주어진 전체 이름을 가진 바인딩되지 않은 타입을 분석하는 데 mypy가 사용할 콜백을 반환할 수 있습니다. 전체 플러그인 훅 메서드 목록은 [아래](#plugin-hooks)를 참고하세요.

Mypy는 설정 파일에서 얻은 플러그인 목록과 항상 활성화되는 기본(내장) 플러그인을 유지합니다. Mypy는 메서드 중 하나가 `None`이 아닌 값을 반환할 때까지 목록의 각 플러그인에 대해 메서드를 한 번씩 호출합니다. 그런 다음 이 콜백을 사용하여 현재 추상 구문 트리 노드를 분석하거나 검사하는 해당 측면을 사용자 정의합니다.

`get_xxx` 메서드가 반환한 콜백에는 자세한 현재 컨텍스트와 함께 새 노드와 새 타입을 만들고 오류 메시지를 내는 등의 API가 주어지며, 그 결과는 이후 처리에 사용됩니다.

플러그인 개발자는 플러그인이 증분 모드와 데몬 모드에서 잘 작동하도록 해야 합니다. 특히 플러그인 훅 결과가 캐싱되므로 플러그인은 전역 상태를 가져서는 안 됩니다.

## 현재 플러그인 훅 목록

**get_type_analyze_hook()**은 타입 분석기의 동작을 사용자 정의합니다. 예를 들어 [**PEP 484**](https://peps.python.org/pep-0484/)는 가변 길이 제네릭 타입 정의를 지원하지 않습니다.

```python
from lib import Vector

a: Vector[int, int]
b: Vector[int, int, int]
```

이 코드를 분석할 때 mypy는 `get_type_analyze_hook("lib.Vector")`를 호출하므로, 플러그인은 각 변수에 대해 유효한 타입을 반환할 수 있습니다.

**get_function_hook()**은 함수 호출의 반환 타입을 조정하는 데 사용합니다. 이 훅은 클래스를 인스턴스화할 때도 호출됩니다. 반환 타입이 너무 복잡하여 일반적인 python 타이핑으로 표현할 수 없을 때 좋은 선택입니다.

**get_function_signature_hook()**은 함수의 시그니처를 조정하는 데 사용합니다.

**get_method_hook()**은 `get_function_hook()`과 같지만 모듈 수준 함수가 아니라 메서드를 대상으로 합니다.

**get_method_signature_hook()**은 메서드의 시그니처를 조정하는 데 사용합니다. 여기에는 [`__init__()`](../python/reference/datamodel.md#object.__init__ "(in Python v3.15)")과 [`__new__()`](../python/reference/datamodel.md#object.__new__ "(in Python v3.15)")를 제외한 특수 Python 메서드도 포함됩니다. 예를 들어 다음 코드에서

```python
from ctypes import Array, c_int

x: Array[c_int]
x[0] = 42
```

mypy는 `get_method_signature_hook("ctypes.Array.__setitem__")`을 호출하므로, 플러그인이 [`ctypes`](../python/library/ctypes.md#module-ctypes "(in Python v3.15)")의 자동 변환 동작을 흉내 낼 수 있습니다.

**get_attribute_hook()**은 인스턴스 멤버 필드 조회와 프로퍼티 접근(메서드 호출은 제외)을 재정의합니다. 이 훅은 클래스에 이미 존재하는 필드에 대해서만 호출됩니다. *예외:* 클래스에 [`__getattr__`](../python/reference/datamodel.md#object.__getattr__ "(in Python v3.15)") 또는 [`__getattribute__`](../python/reference/datamodel.md#object.__getattribute__ "(in Python v3.15)") 메서드가 있으면, 메서드를 가리키지 않는 모든 필드에 대해 훅이 호출됩니다.

**get_class_attribute_hook()**은 위와 비슷하지만 인스턴스가 아니라 클래스의 어트리뷰트를 대상으로 합니다. 위와 달리 [`__getattr__`](../python/reference/datamodel.md#object.__getattr__ "(in Python v3.15)")이나 [`__getattribute__`](../python/reference/datamodel.md#object.__getattribute__ "(in Python v3.15)")에 대한 특별한 처리는 없습니다.

**get_class_decorator_hook()**은 주어진 클래스 데코레이터에 대한 클래스 정의를 갱신하는 데 사용할 수 있습니다. 예를 들어 런타임 동작에 맞게 클래스에 어트리뷰트를 추가할 수 있습니다.

```python
from dataclasses import dataclass

@dataclass  # built-in plugin adds `__init__` method here
class User:
    name: str

user = User(name='example')  # mypy can understand this using a plugin
```

**get_metaclass_hook()**은 위와 비슷하지만 메타클래스를 대상으로 합니다.

**get_base_class_hook()**은 위와 비슷하지만 기반 클래스를 대상으로 합니다.

**get_dynamic_class_hook()**은 mypy에서 동적 클래스 정의를 허용하는 데 사용할 수 있습니다. 이 플러그인 훅은 오른쪽이 함수 호출인 단순한 이름에 대한 모든 할당에서 호출됩니다.

```python
from lib import dynamic_class

X = dynamic_class('X', [])
```

이런 정의에 대해 mypy는 `get_dynamic_class_hook("lib.dynamic_class")`를 호출합니다. 플러그인은 대응하는 `mypy.nodes.TypeInfo` 객체를 만들어 관련 심벌 테이블에 넣어야 합니다. (이 클래스의 인스턴스는 mypy에서 클래스를 나타내며, 정규화된 이름, 메서드 결정 순서 등 필수 정보를 담고 있습니다.)

**get_customize_class_mro_hook()**은 클래스 본문을 분석하기 전에 클래스 MRO를 수정하는 데(예를 들어 항목을 삽입하는 데) 사용할 수 있습니다.

**get_additional_deps()**는 모듈에 새 의존성을 추가하는 데 사용할 수 있습니다. 의미 분석 전에 호출됩니다. 예를 들어 라이브러리에 설정 정보를 바탕으로 동적으로 로드되는 의존성이 있을 때 사용할 수 있습니다.

**report_config_data()**는 플러그인에 타입 검사에 영향을 줄 수 있는 모듈별 설정이 있을 때 사용할 수 있습니다. 이 경우 모듈의 설정이 바뀌면 모듈을 다시 검사할 수 있도록 그 모듈에 대한 mypy의 캐시를 무효화해야 합니다. 이 훅을 사용하여 관련 설정 데이터를 mypy에 보고해야 하며, 그러면 설정이 바뀔 때 mypy가 모듈을 다시 검사해야 한다는 것을 알게 됩니다. 훅은 JSON으로 인코딩할 수 있는 데이터를 반환해야 합니다.

## 유용한 도구

Mypy에는 플러그인 작성자에게 유용할 수 있는 `mypy.plugins.proper_plugin` 플러그인이 함께 들어 있습니다. 이 플러그인은 꽤 흔한 실수인 `get_proper_type()` 호출 누락을 찾아냅니다.

플러그인 CI의 일부로 이를 활성화하기를 권장합니다.
