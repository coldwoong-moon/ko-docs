<!-- 원문: https://numpy.org/doc/stable/user/basics.subclassing.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# ndarray 서브클래싱

## 소개

ndarray를 서브클래싱하는 것은 비교적 간단하지만, 다른 Python 객체에 비하면 몇 가지 복잡한 점이 있습니다. 이 페이지에서는 ndarray를 서브클래싱할 수 있게 하는 메커니즘과 서브클래스를 구현할 때의 영향을 설명합니다.

### ndarray와 객체 생성

ndarray 서브클래싱이 복잡한 이유는 ndarray 클래스의 새 인스턴스가 세 가지 서로 다른 방식으로 생겨날 수 있기 때문입니다. 그 방식은 다음과 같습니다.

1. 명시적 생성자 호출 - `MySubClass(params)`와 같은 형태입니다. Python 인스턴스를 생성하는 일반적인 경로입니다.
2. 뷰 캐스팅(view casting) - 기존 ndarray를 주어진 서브클래스로 캐스팅합니다
3. 템플릿에서 새로 만들기(new from template) - 템플릿 인스턴스에서 새 인스턴스를 생성합니다. 서브클래싱된 배열에서 슬라이스를 반환하는 것, ufunc에서 반환 타입을 생성하는 것, 배열을 복사하는 것이 그 예입니다. 자세한 내용은 [템플릿에서 새로 만들기](#new-from-template)을 참고하세요

마지막 두 가지는 배열 슬라이싱 같은 기능을 지원하기 위한 ndarray의 특성입니다. ndarray 서브클래싱의 복잡함은 이 뒤의 두 가지 인스턴스 생성 경로를 지원하기 위해 numpy가 갖춘 메커니즘에서 비롯됩니다.

### 서브클래싱을 사용할 때

NumPy 배열을 서브클래싱할 때의 추가적인 복잡성 외에도, 일부 함수가 서브클래스를 기본 클래스로 변환하면서 서브클래스와 연관된 추가 정보를 “잊어버릴” 수 있기 때문에 서브클래스는 예상하지 못한 동작을 겪을 수 있습니다. 명시적으로 테스트하지 않은 NumPy 메서드나 함수를 사용하면 뜻밖의 동작이 나타날 수 있습니다.

다른 한편으로 다른 상호 운용 방식과 비교하면, 많은 것이 “그냥 동작”하므로 서브클래싱이 유용할 수 있습니다.

이는 서브클래싱이 편리한 방식일 수 있다는 뜻이며, 오랫동안 사용할 수 있는 유일한 방식인 경우도 많았습니다. 그러나 이제 NumPy는 “[NumPy와의 상호 운용성](basics.interoperability.md#basics-interoperability)”에서 설명하는 추가 상호 운용성 프로토콜을 제공합니다. 많은 사용 사례에서 이제 이러한 상호 운용성 프로토콜이 더 적합하거나 서브클래싱을 보완할 수 있습니다.

다음과 같은 경우 서브클래싱이 적합할 수 있습니다.

- 유지 보수성이나 자신 이외의 사용자를 덜 걱정하는 경우: 서브클래스가 더 빨리 구현할 수 있고 추가 상호 운용성은 “필요할 때” 더할 수 있습니다. 그리고 사용자가 적다면 뜻밖의 동작이 생기더라도 문제가 되지 않습니다.
- 서브클래스 정보가 무시되거나 조용히 사라져도 문제라고 생각하지 않는 경우: 한 예는 `np.memmap`으로, 데이터가 메모리 매핑되었다는 사실을 “잊어버려도” 잘못된 결과로 이어질 수 없습니다. 때때로 사용자를 혼란스럽게 하는 서브클래스의 예는 NumPy의 마스크드 배열입니다. 마스크드 배열이 도입되었을 때는 서브클래싱이 유일한 구현 방식이었습니다. 그러나 오늘날이라면 아마도 서브클래싱을 피하고 상호 운용성 프로토콜에만 의존하려고 할 것입니다.

서브클래스 작성자도 더 복잡한 사용 사례를 지원하거나 뜻밖의 동작을 우회하기 위해 [NumPy와의 상호 운용성](basics.interoperability.md#basics-interoperability)을 살펴보는 것이 좋습니다.

`astropy.units.Quantity`와 `xarray`는 NumPy와 잘 상호 운용되는 배열 유사 객체의 예입니다. Astropy의 `Quantity`는 서브클래싱과 상호 운용성 프로토콜을 모두 사용하는 이중 방식의 예입니다.

## 뷰 캐스팅

*뷰 캐스팅*은 임의의 서브클래스의 ndarray를 받아 그 배열의 뷰를 다른 (지정된) 서브클래스로 반환하는 표준 ndarray 메커니즘입니다.

```python
>>> import numpy as np
>>> # create a completely useless ndarray subclass
>>> class C(np.ndarray): pass
>>> # create a standard ndarray
>>> arr = np.zeros((3,))
>>> # take a view of it, as our useless subclass
>>> c_arr = arr.view(C)
>>> type(c_arr)
<class '__main__.C'>
```

## 템플릿에서 새로 만들기

ndarray 서브클래스의 새 인스턴스는 numpy가 템플릿 인스턴스에서 새 인스턴스를 만들어야 한다고 판단할 때 [뷰 캐스팅](#view-casting)과 매우 비슷한 메커니즘으로도 생겨날 수 있습니다. 이런 일이 일어나야 하는 가장 분명한 경우는 서브클래싱된 배열의 슬라이스를 가져올 때입니다. 예를 들면 다음과 같습니다.

```python
>>> v = c_arr[1:]
>>> type(v) # the view is of type 'C'
<class '__main__.C'>
>>> v is c_arr # but it's a new instance
False
```

이 슬라이스는 원본 `c_arr` 데이터에 대한 *뷰*입니다. 따라서 ndarray에서 뷰를 가져오면, 원본의 데이터를 가리키는 같은 클래스의 새 ndarray를 반환합니다.

ndarray를 사용하면서 이러한 뷰가 필요한 다른 지점도 있습니다. 배열을 복사할 때(`c_arr.copy()`), ufunc 출력 배열을 생성할 때([ufunc과 다른 함수를 위한 __array_wrap__](#array-wrap)도 참고), 그리고 축소 메서드(`c_arr.mean()` 등)를 사용할 때입니다.

## 뷰 캐스팅과 템플릿에서 새로 만들기의 관계

두 경로는 모두 같은 메커니즘을 사용합니다. 여기서 둘을 구분하는 이유는 메서드에 전달되는 입력이 서로 다르기 때문입니다. 구체적으로 [뷰 캐스팅](#view-casting)은 ndarray의 임의의 서브클래스에서 여러분의 배열 타입의 새 인스턴스를 만들었다는 뜻입니다. [템플릿에서 새로 만들기](#new-from-template)은 기존 인스턴스에서 여러분의 클래스의 새 인스턴스를 만들었다는 뜻으로, 예를 들어 여러분의 서브클래스에 고유한 어트리뷰트를 복사해 올 수 있습니다.

## 서브클래싱에 미치는 영향

ndarray를 서브클래싱하면 배열 타입의 명시적 생성뿐만 아니라 [뷰 캐스팅](#view-casting)이나 [템플릿에서 새로 만들기](#new-from-template)도 처리해야 합니다. NumPy에는 이를 위한 메커니즘이 있으며, 서브클래싱을 약간 비표준적으로 만드는 것이 바로 이 메커니즘입니다.

ndarray가 서브클래스에서 뷰와 템플릿에서 새로 만들기를 지원하는 데 사용하는 메커니즘에는 두 가지 측면이 있습니다.

첫 번째는 객체 초기화의 주된 작업에 더 일반적인 `__init__` 메서드 대신 `ndarray.__new__` 메서드를 사용하는 것입니다. 두 번째는 뷰와 템플릿에서 새 인스턴스를 생성한 뒤 서브클래스가 정리 작업을 할 수 있도록 `__array_finalize__` 메서드를 사용하는 것입니다.

### `__new__`와 `__init__`에 대한 간단한 Python 입문

`__new__`는 표준 Python 메서드이며, 존재하는 경우 클래스 인스턴스를 생성할 때 `__init__`보다 먼저 호출됩니다. 자세한 내용은 [Python __new__ 문서](https://docs.python.org/reference/datamodel.html#object.__new__)를 참고하세요.

예를 들어 다음 Python 코드를 살펴보세요.

```python
>>> class C:
...     def __new__(cls, *args):
...         print('Cls in __new__:', cls)
...         print('Args in __new__:', args)
...         # The `object` type __new__ method takes a single argument.
...         return object.__new__(cls)
...     def __init__(self, *args):
...         print('type(self) in __init__:', type(self))
...         print('Args in __init__:', args)
```

그 결과는 다음과 같습니다.

```python
>>> c = C('hello')
Cls in __new__: <class '__main__.C'>
Args in __new__: ('hello',)
type(self) in __init__: <class '__main__.C'>
Args in __init__: ('hello',)
```

`C('hello')`를 호출하면 `__new__` 메서드는 자신의 클래스를 첫 번째 인수로 받고, 이어서 전달된 인수인 문자열 `'hello'`를 받습니다. Python은 `__new__`를 호출한 뒤 보통(아래 참고) `__init__` 메서드를 호출하는데, 이때 `__new__`의 출력(이제 클래스 인스턴스)을 첫 번째 인수로 전달하고 전달받은 인수를 그 뒤에 이어서 전달합니다.

보다시피 객체는 `__new__` 메서드나 `__init__` 메서드, 또는 둘 다에서 초기화할 수 있습니다. 실제로 ndarray에는 `__init__` 메서드가 없는데, 모든 초기화가 `__new__` 메서드에서 이루어지기 때문입니다.

일반적인 `__init__`만 쓰지 않고 왜 `__new__`를 사용할까요? ndarray의 경우처럼 어떤 때에는 다른 클래스의 객체를 반환할 수 있어야 하기 때문입니다. 다음을 살펴보세요.

```python
class D(C):
    def __new__(cls, *args):
        print('D cls is:', cls)
        print('D args in __new__:', args)
        return C.__new__(C, *args)

    def __init__(self, *args):
        # we never get here
        print('In D __init__')
```

그 결과는 다음과 같습니다.

```python
>>> obj = D('hello')
D cls is: <class 'D'>
D args in __new__: ('hello',)
Cls in __new__: <class 'C'>
Args in __new__: ('hello',)
>>> type(obj)
<class 'C'>
```

`C`의 정의는 이전과 같지만, `D`의 경우 `__new__` 메서드가 `D`가 아닌 클래스 `C`의 인스턴스를 반환합니다. `D`의 `__init__` 메서드는 호출되지 않는다는 점에 유의하세요. 일반적으로 `__new__` 메서드가 자신이 정의된 클래스가 아닌 다른 클래스의 객체를 반환하면, 그 클래스의 `__init__` 메서드는 호출되지 않습니다.

이것이 ndarray 클래스의 서브클래스가 클래스 타입을 보존하는 뷰를 반환할 수 있는 방식입니다. 뷰를 가져올 때 표준 ndarray 메커니즘은 다음과 같은 방식으로 새 ndarray 객체를 생성합니다:

```python
obj = ndarray.__new__(subtype, shape, ...
```

여기서 `subtype`은 서브클래스입니다. 따라서 반환된 뷰는 `ndarray` 클래스가 아니라 서브클래스와 같은 클래스입니다.

이것으로 같은 타입의 뷰를 반환하는 문제는 해결되지만, 이제 새로운 문제가 생깁니다. ndarray의 메커니즘은 뷰를 가져오는 표준 메서드에서 이 방식으로 클래스를 설정할 수 있지만, ndarray의 `__new__` 메서드는 우리가 어트리뷰트 설정 등을 위해 자체 `__new__` 메서드에서 한 일을 전혀 알지 못합니다. (여담으로, 그렇다면 왜 `obj = subdtype.__new__(...`를 호출하지 않을까요? 호출 시그니처가 같은 `__new__` 메서드가 없을 수도 있기 때문입니다.)

### `__array_finalize__`의 역할

`__array_finalize__`는 새 인스턴스가 생성되는 여러 가지 방식을 서브클래스가 처리할 수 있도록 numpy가 제공하는 메커니즘입니다.

서브클래스 인스턴스는 다음 세 가지 방식으로 생겨날 수 있다는 점을 기억하세요.

1. 명시적 생성자 호출(`obj = MySubClass(params)`). `MySubClass.__new__`를 호출한 다음 (존재한다면) `MySubClass.__init__`을 호출하는 일반적인 순서로 진행됩니다.
2. [뷰 캐스팅](#view-casting)
3. [템플릿에서 새로 만들기](#new-from-template)

`MySubClass.__new__` 메서드는 명시적 생성자 호출의 경우에만 호출되므로, 뷰 캐스팅과 템플릿에서 새로 만들기를 처리하는 데 `MySubClass.__new__`나 `MySubClass.__init__`에 의존할 수 없습니다. 알고 보면 `MySubClass.__array_finalize__`는 세 가지 객체 생성 방식 *모두에서* 호출되므로, 객체 생성과 관련된 정리 작업은 보통 여기에 둡니다.

- 명시적 생성자 호출의 경우, 서브클래스는 자신의 클래스로 된 새 ndarray 인스턴스를 만들어야 합니다. 실제로는 코드 작성자인 우리가 `ndarray.__new__(MySubClass,...)`를 호출하거나, 클래스 계층 구조에 대비한 `super().__new__(cls, ...)`를 호출하거나, 기존 배열의 뷰 캐스팅(아래 참고)을 해야 한다는 뜻입니다
- 뷰 캐스팅과 템플릿에서 새로 만들기의 경우, `ndarray.__new__(MySubClass,...`에 해당하는 것이 C 수준에서 호출됩니다.

`__array_finalize__`가 받는 인수는 위의 세 가지 인스턴스 생성 방식에 따라 다릅니다.

다음 코드로 호출 순서와 인수를 살펴볼 수 있습니다.

```python
import numpy as np

class C(np.ndarray):
    def __new__(cls, *args, **kwargs):
        print('In __new__ with class %s' % cls)
        return super().__new__(cls, *args, **kwargs)

    def __init__(self, *args, **kwargs):
        # in practice you probably will not need or want an __init__
        # method for your subclass
        print('In __init__ with class %s' % self.__class__)

    def __array_finalize__(self, obj):
        print('In array_finalize:')
        print('   self type is %s' % type(self))
        print('   obj type is %s' % type(obj))
```

이제 다음과 같습니다.

```python
>>> # Explicit constructor
>>> c = C((10,))
In __new__ with class <class 'C'>
In array_finalize:
   self type is <class 'C'>
   obj type is <type 'NoneType'>
In __init__ with class <class 'C'>
>>> # View casting
>>> a = np.arange(10)
>>> cast_a = a.view(C)
In array_finalize:
   self type is <class 'C'>
   obj type is <type 'numpy.ndarray'>
>>> # Slicing (example of new-from-template)
>>> cv = c[:1]
In array_finalize:
   self type is <class 'C'>
   obj type is <class 'C'>
```

`__array_finalize__`의 시그니처는 다음과 같습니다:

```python
def __array_finalize__(self, obj):
```

`ndarray.__new__`로 가는 `super` 호출이 `__array_finalize__`에 우리 클래스의 새 객체(`self`)와 뷰를 가져온 원래 객체(`obj`)를 전달하는 것을 볼 수 있습니다. 위의 출력에서 보듯이 `self`는 항상 서브클래스의 새로 생성된 인스턴스이며, `obj`의 타입은 세 가지 인스턴스 생성 방식에 따라 다릅니다.

- 명시적 생성자에서 호출되면 `obj`는 `None`입니다
- 뷰 캐스팅에서 호출되면 `obj`는 우리 자신의 서브클래스를 포함해 ndarray의 임의의 서브클래스의 인스턴스일 수 있습니다.
- 템플릿에서 새로 만들기로 호출되면 `obj`는 우리 서브클래스의 다른 인스턴스이며, 이를 사용해 새 `self` 인스턴스를 갱신할 수 있습니다.

`__array_finalize__`는 새 인스턴스가 생성되는 것을 항상 볼 수 있는 유일한 메서드이므로, 여러 작업 중에서도 새 객체 어트리뷰트의 인스턴스 기본값을 채우기에 알맞은 곳입니다.

예제를 보면 더 명확할 것입니다.

## 간단한 예제 - ndarray에 어트리뷰트 추가하기

```python
import numpy as np

class InfoArray(np.ndarray):

    def __new__(subtype, shape, dtype=np.float64, buffer=None, offset=0,
                strides=None, order=None, info=None):
        # Create the ndarray instance of our type, given the usual
        # ndarray input arguments.  This will call the standard
        # ndarray constructor, but return an object of our type.
        # It also triggers a call to InfoArray.__array_finalize__
        obj = super().__new__(subtype, shape, dtype,
                              buffer, offset, strides, order)
        # set the new 'info' attribute to the value passed
        obj.info = info
        # Finally, we must return the newly created object:
        return obj

    def __array_finalize__(self, obj):
        # ``self`` is a new object resulting from
        # ndarray.__new__(InfoArray, ...), therefore it only has
        # attributes that the ndarray.__new__ constructor gave it -
        # i.e. those of a standard ndarray.
        #
        # We could have got to the ndarray.__new__ call in 3 ways:
        # From an explicit constructor - e.g. InfoArray():
        #    obj is None
        #    (we're in the middle of the InfoArray.__new__
        #    constructor, and self.info will be set when we return to
        #    InfoArray.__new__)
        if obj is None: return
        # From view casting - e.g arr.view(InfoArray):
        #    obj is arr
        #    (type(obj) can be InfoArray)
        # From new-from-template - e.g infoarr[:3]
        #    type(obj) is InfoArray
        #
        # Note that it is here, rather than in the __new__ method,
        # that we set the default value for 'info', because this
        # method sees all creation of default objects - with the
        # InfoArray.__new__ constructor, but also with
        # arr.view(InfoArray).
        self.info = getattr(obj, 'info', None)
        # We do not need to return anything
```

이 객체는 다음과 같이 사용합니다.

```python
>>> obj = InfoArray(shape=(3,)) # explicit constructor
>>> type(obj)
<class 'InfoArray'>
>>> obj.info is None
True
>>> obj = InfoArray(shape=(3,), info='information')
>>> obj.info
'information'
>>> v = obj[1:] # new-from-template - here - slicing
>>> type(v)
<class 'InfoArray'>
>>> v.info
'information'
>>> arr = np.arange(10)
>>> cast_arr = arr.view(InfoArray) # view casting
>>> type(cast_arr)
<class 'InfoArray'>
>>> cast_arr.info is None
True
```

이 클래스는 버퍼와 형상을 전달하는 것 등을 포함해 순수 ndarray 객체와 같은 생성자를 가지므로 그다지 유용하지 않습니다. 아마도 `np.array`에 대한 일반적인 numpy 호출에서 얻은 이미 만들어진 ndarray를 생성자가 받아 객체를 반환하는 편이 나을 것입니다.

## 조금 더 현실적인 예제 - 기존 배열에 어트리뷰트 추가하기

다음은 이미 존재하는 표준 ndarray를 받아 우리 타입으로 캐스팅하고 어트리뷰트를 추가하는 클래스입니다.

```python
import numpy as np

class RealisticInfoArray(np.ndarray):

    def __new__(cls, input_array, info=None):
        # Input array is an already formed ndarray instance
        # We first cast to be our class type
        obj = np.asarray(input_array).view(cls)
        # add the new attribute to the created instance
        obj.info = info
        # Finally, we must return the newly created object:
        return obj

    def __array_finalize__(self, obj):
        # see InfoArray.__array_finalize__ for comments
        if obj is None: return
        self.info = getattr(obj, 'info', None)
```

따라서 다음과 같습니다.

```python
>>> arr = np.arange(5)
>>> obj = RealisticInfoArray(arr, info='information')
>>> type(obj)
<class 'RealisticInfoArray'>
>>> obj.info
'information'
>>> v = obj[1:]
>>> type(v)
<class 'RealisticInfoArray'>
>>> v.info
'information'
```

## ufunc을 위한 `__array_ufunc__`

서브클래스는 기본 `ndarray.__array_ufunc__` 메서드를 재정의해, 자신에 대해 numpy ufunc을 실행할 때 일어나는 일을 재정의할 수 있습니다. 이 메서드는 ufunc *대신* 실행되며, 연산의 결과를 반환하거나, 요청된 연산이 구현되어 있지 않으면 [`NotImplemented`](../../python/builtins/constants.md#NotImplemented "(in Python v3.15)")를 반환해야 합니다.

`__array_ufunc__`의 시그니처는 다음과 같습니다:

```python
def __array_ufunc__(self, ufunc, method, *inputs, **kwargs):
```

- *ufunc*은 호출된 ufunc 객체입니다.
- *method*는 ufunc이 어떻게 호출되었는지를 나타내는 문자열로, 직접 호출되었음을 나타내는 `"__call__"`이거나 ufunc의 [메서드](https://numpy.org/doc/2.5/reference/ufuncs.html#ufuncs-methods "(numpyref에서)") 중 하나인 `"reduce"`, `"accumulate"`, `"reduceat"`, `"outer"`, `"at"`입니다.
- *inputs*는 `ufunc`에 대한 입력 인수의 튜플입니다
- *kwargs*는 함수에 전달된 선택적 인수나 키워드 인수를 담습니다. 여기에는 모든 `out` 인수가 포함되며, 이는 항상 튜플에 담겨 있습니다.

전형적인 구현은 자기 클래스의 인스턴스인 입력이나 출력을 변환하고, `super()`를 사용해 모든 것을 슈퍼클래스에 전달한 다음, 필요하면 역변환을 거쳐 결과를 반환합니다. `_core/tests/test_umath.py`의 테스트 케이스 `test_ufunc_override_with_super`에서 가져온 예는 다음과 같습니다.

```python
input numpy as np

class A(np.ndarray):
    def __array_ufunc__(self, ufunc, method, *inputs, out=None, **kwargs):
        args = []
        in_no = []
        for i, input_ in enumerate(inputs):
            if isinstance(input_, A):
                in_no.append(i)
                args.append(input_.view(np.ndarray))
            else:
                args.append(input_)

        outputs = out
        out_no = []
        if outputs:
            out_args = []
            for j, output in enumerate(outputs):
                if isinstance(output, A):
                    out_no.append(j)
                    out_args.append(output.view(np.ndarray))
                else:
                    out_args.append(output)
            kwargs['out'] = tuple(out_args)
        else:
            outputs = (None,) * ufunc.nout

        info = {}
        if in_no:
            info['inputs'] = in_no
        if out_no:
            info['outputs'] = out_no

        results = super().__array_ufunc__(ufunc, method, *args, **kwargs)
        if results is NotImplemented:
            return NotImplemented

        if method == 'at':
            if isinstance(inputs[0], A):
                inputs[0].info = info
            return

        if ufunc.nout == 1:
            results = (results,)

        results = tuple((np.asarray(result).view(A)
                         if output is None else output)
                        for result, output in zip(results, outputs))
        if results and isinstance(results[0], A):
            results[0].info = info

        return results[0] if len(results) == 1 else results
```

따라서 이 클래스는 실제로 흥미로운 일을 하지 않습니다. 자신의 인스턴스를 일반 ndarray로 변환하고(그러지 않으면 무한 재귀에 빠집니다!), 어떤 입력과 출력을 변환했는지 알려 주는 `info` 딕셔너리를 추가할 뿐입니다. 따라서 예를 들면 다음과 같습니다.

```python
>>> a = np.arange(5.).view(A)
>>> b = np.sin(a)
>>> b.info
{'inputs': [0]}
>>> b = np.sin(np.arange(5.), out=(a,))
>>> b.info
{'outputs': [0]}
>>> a = np.arange(5.).view(A)
>>> b = np.ones(1).view(A)
>>> c = a + b
>>> c.info
{'inputs': [0, 1]}
>>> a += b
>>> a.info
{'inputs': [0, 1], 'outputs': [0]}
```

`super` 호출 대신 `getattr(ufunc, methods)(*inputs, **kwargs)`를 사용하는 방법도 있다는 점에 유의하세요. 이 예제에서는 결과가 같겠지만, 다른 피연산자도 `__array_ufunc__`를 정의하면 차이가 있습니다. 예를 들어 `np.add(a, b)`를 평가하는데, `b`가 재정의를 가진 다른 클래스 `B`의 인스턴스라고 가정해 봅시다. 예제에서처럼 `super`를 사용하면 `ndarray.__array_ufunc__`는 `b`에 재정의가 있음을 알아차리며, 이는 스스로 결과를 평가할 수 없다는 뜻입니다. 따라서 *NotImplemented*를 반환하고 우리 클래스 `A`도 마찬가지입니다. 그러면 제어가 `b`로 넘어가며, 이쪽에서는 우리를 처리하는 방법을 알아서 결과를 만들거나, 알지 못해 *NotImplemented*를 반환하고 `TypeError`가 발생합니다.

그 대신 `super` 호출을 `getattr(ufunc, method)`로 바꾸면 사실상 `np.add(a.view(np.ndarray), b)`를 수행하는 셈입니다. 이번에도 `B.__array_ufunc__`가 호출되지만, 이제는 다른 인수로 `ndarray`를 보게 됩니다. 아마도 이를 처리하는 방법을 알고 있어 `B` 클래스의 새 인스턴스를 반환할 것입니다. 예제 클래스는 이를 처리하도록 만들어져 있지 않지만, 예를 들어 `__array_ufunc__`를 사용해 `MaskedArray`를 다시 구현한다면 이것이 가장 좋은 방식일 수도 있습니다.

마지막으로, 주어진 클래스에 `super` 경로가 적합하다면 이를 사용하는 장점은 클래스 계층 구조를 구성하는 데 도움이 된다는 것입니다. 예를 들어 다른 클래스 `B`도 `__array_ufunc__` 구현에서 `super`를 사용했고, 둘 모두에 의존하는 클래스 `C`, 즉 `class C(A, B)`를 만들었다고 가정해 봅시다(간단히 하기 위해 또 다른 `__array_ufunc__` 재정의는 없다고 합시다). 그러면 `C`의 인스턴스에 대한 모든 ufunc은 `A.__array_ufunc__`로 전달되고, `A`의 `super` 호출은 `B.__array_ufunc__`로 가며, `B`의 `super` 호출은 `ndarray.__array_ufunc__`로 가므로, `A`와 `B`가 협력할 수 있습니다.

## ufunc과 다른 함수를 위한 `__array_wrap__`

numpy 1.13 이전에는 ufunc의 동작을 `__array_wrap__`과 `__array_prepare__`(후자는 이제 제거됨)를 통해서만 조정할 수 있었습니다. 이 둘은 ufunc의 출력 타입을 변경할 수 있게 했지만, `__array_ufunc__`와 달리 입력은 변경할 수 없었습니다. 궁극적으로는 이들을 사용 중단하기를 바라지만, `__array_wrap__`은 `squeeze` 같은 다른 numpy 함수와 메서드에서도 사용되므로 현재로서는 전체 기능을 위해 여전히 필요합니다.

개념적으로 `__array_wrap__`은 서브클래스가 반환값의 타입을 설정하고 어트리뷰트와 메타데이터를 갱신할 수 있게 한다는 의미에서 “동작을 마무리”합니다. 예제로 어떻게 동작하는지 살펴봅시다. 먼저 더 간단한 예제 서브클래스로 돌아가되, 다른 이름과 몇 가지 print 문을 사용합니다.

```python
import numpy as np

class MySubClass(np.ndarray):

    def __new__(cls, input_array, info=None):
        obj = np.asarray(input_array).view(cls)
        obj.info = info
        return obj

    def __array_finalize__(self, obj):
        print('In __array_finalize__:')
        print('   self is %s' % repr(self))
        print('   obj is %s' % repr(obj))
        if obj is None: return
        self.info = getattr(obj, 'info', None)

    def __array_wrap__(self, out_arr, context=None, return_scalar=False):
        print('In __array_wrap__:')
        print('   self is %s' % repr(self))
        print('   arr is %s' % repr(out_arr))
        # then just call the parent
        return super().__array_wrap__(self, out_arr, context, return_scalar)
```

새 배열의 인스턴스에 ufunc을 실행합니다.

```python
>>> obj = MySubClass(np.arange(5), info='spam')
In __array_finalize__:
   self is MySubClass([0, 1, 2, 3, 4])
   obj is array([0, 1, 2, 3, 4])
>>> arr2 = np.arange(5)+1
>>> ret = np.add(arr2, obj)
In __array_wrap__:
   self is MySubClass([0, 1, 2, 3, 4])
   arr is array([1, 3, 5, 7, 9])
In __array_finalize__:
   self is MySubClass([1, 3, 5, 7, 9])
   obj is MySubClass([0, 1, 2, 3, 4])
>>> ret
MySubClass([1, 3, 5, 7, 9])
>>> ret.info
'spam'
```

ufunc(`np.add`)이 `__array_wrap__` 메서드를 호출하면서 `self`를 `obj`로, 덧셈의 (ndarray) 결과를 `out_arr`로 전달했다는 점에 유의하세요. 이어서 기본 `__array_wrap__`(`ndarray.__array_wrap__`)은 결과를 `MySubClass` 클래스로 캐스팅하고 `__array_finalize__`를 호출했습니다. 그래서 `info` 어트리뷰트가 복사되었습니다. 이 모든 일은 C 수준에서 일어났습니다.

하지만 원하는 것은 무엇이든 할 수 있습니다.

```python
class SillySubClass(np.ndarray):

    def __array_wrap__(self, arr, context=None, return_scalar=False):
        return 'I lost your data'
```

```python
>>> arr1 = np.arange(5)
>>> obj = arr1.view(SillySubClass)
>>> arr2 = np.arange(5)
>>> ret = np.multiply(obj, arr2)
>>> ret
'I lost your data'
```

따라서 서브클래스에 특정한 `__array_wrap__` 메서드를 정의해 ufunc의 출력을 조정할 수 있습니다. `__array_wrap__` 메서드에는 `self`와 그다음 인수(ufunc이나 다른 NumPy 함수의 결과), 그리고 선택적 매개변수 *context*가 필요합니다. ufunc은 이 매개변수를 3요소 튜플(ufunc의 이름, ufunc의 인수, ufunc의 도메인)로 전달하지만, 다른 numpy 함수는 전달하지 않습니다. 위에서 보았듯이 다르게 할 수도 있지만, `__array_wrap__`은 자신을 포함하는 클래스의 인스턴스를 반환해야 합니다. 구현 예는 마스크드 배열 서브클래스를 참고하세요. `__array_wrap__`에는 항상 NumPy 배열이 전달되며, 이 배열은 (보통 호출자의) 서브클래스일 수도 있고 아닐 수도 있습니다.

## 추가 주의 사항 - 사용자 정의 `__del__` 메서드와 ndarray.base

ndarray가 해결하는 문제 중 하나는 ndarray와 그 뷰의 메모리 소유권을 추적하는 것입니다. ndarray `arr`를 생성하고 `v = arr[1:]`로 슬라이스를 가져온 경우를 생각해 봅시다. 두 객체는 같은 메모리를 보고 있습니다. NumPy는 특정 배열이나 뷰의 데이터가 어디에서 왔는지를 `base` 어트리뷰트로 추적합니다.

```python
>>> # A normal ndarray, that owns its own data
>>> arr = np.zeros((4,))
>>> # In this case, base is None
>>> arr.base is None
True
>>> # We take a view
>>> v1 = arr[1:]
>>> # base now points to the array that it derived from
>>> v1.base is arr
True
>>> # Take a view of a view
>>> v2 = v1[1:]
>>> # base points to the original array that it was derived from
>>> v2.base is arr
True
```

일반적으로 이 경우의 `arr`처럼 배열이 자체 메모리를 소유하면 `arr.base`는 None입니다. 여기에는 몇 가지 예외가 있으며, 자세한 내용은 numpy 책을 참고하세요.

`base` 어트리뷰트는 우리가 가진 것이 뷰인지 원본 배열인지 구별하는 데 유용합니다. 이는 서브클래싱된 배열이 삭제될 때 특정 정리 작업을 해야 하는지 알아야 할 경우에 유용할 수 있습니다. 예를 들어 원본 배열이 삭제될 때만 정리 작업을 하고 뷰가 삭제될 때는 하지 않으려 할 수 있습니다. 이것이 어떻게 동작할 수 있는지에 대한 예는 `numpy._core`의 `memmap` 클래스를 살펴보세요.

## 서브클래싱과 다운스트림 호환성

`ndarray`를 서브클래싱하거나 `ndarray` 인터페이스를 흉내 내는 덕 타입(duck-type)을 만들 때, API를 numpy의 API와 얼마나 일치시킬지 결정하는 것은 여러분의 책임입니다. 편의를 위해, 대응하는 `ndarray` 메서드가 있는 많은 numpy 함수(예: `sum`, `mean`, `take`, `reshape`)는 함수의 첫 번째 인수에 같은 이름의 메서드가 있는지 확인하는 방식으로 동작합니다. 메서드가 있으면 인수를 numpy 배열로 강제 변환하는 대신 그 메서드를 호출합니다.

예를 들어 서브클래스나 덕 타입을 numpy의 `sum` 함수와 호환되게 하려면, 이 객체의 `sum` 메서드의 시그니처는 다음과 같아야 합니다.

```python
def sum(self, axis=None, dtype=None, out=None, keepdims=False):
...
```

이는 `np.sum`과 정확히 같은 메서드 시그니처이므로, 이제 사용자가 이 객체에 대해 `np.sum`을 호출하면 numpy는 객체 자체의 `sum` 메서드를 호출하면서 위 시그니처에 열거된 인수를 전달합니다. 시그니처가 서로 완전히 호환되므로 오류는 발생하지 않습니다.

그러나 이 시그니처에서 벗어나 다음과 같이 하기로 했다고 합시다.

```python
def sum(self, axis=None, dtype=None):
...
```

이 객체는 더 이상 `np.sum`과 호환되지 않습니다. `np.sum`을 호출하면 예상하지 못한 인수 `out`과 `keepdims`가 전달되어 TypeError가 발생하기 때문입니다.

numpy 및 (새 키워드 인수가 추가될 수도 있는) 이후 버전과의 호환성을 유지하고 싶지만 numpy의 모든 인수를 드러내고 싶지는 않다면, 함수의 시그니처가 `**kwargs`를 받아야 합니다. 예를 들면 다음과 같습니다.

```python
def sum(self, axis=None, dtype=None, **unused_kwargs):
...
```

이제 불필요한 인수(즉 `axis`나 `dtype`이 아닌 키워드)는 모두 `**unused_kwargs` 매개변수에 숨겨지므로 이 객체는 다시 `np.sum`과 호환됩니다.
