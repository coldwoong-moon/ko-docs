<!-- 원문: https://docs.python.org/3.15/library/reprlib.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `reprlib` — 대안 [`repr()`](../builtins/functions.md#repr "repr") 구현

**소스 코드:** [Lib/reprlib.py](https://github.com/python/cpython/tree/3.15/Lib/reprlib.py)

---

`reprlib` 모듈은 결과 문자열의 크기에 제한이 있는 객체 표현을 생성하는 수단을 제공합니다. 파이썬 디버거에서 사용되며 다른 문맥에서도 유용할 수 있습니다.

이 모듈은 클래스, 인스턴스 및 함수를 제공합니다.:

**class reprlib.Repr(*, *maxlevel=6*, *maxtuple=6*, *maxlist=6*, *maxarray=5*, *maxdict=4*, *maxset=6*, *maxfrozenset=6*, *maxdeque=6*, *maxstring=30*, *maxlong=40*, *maxother=30*, *fillvalue='...'*, *indent=None*)**
  내장 [`repr()`](../builtins/functions.md#repr "repr")과 유사한 함수를 구현하는 데 유용한 포매팅 서비스를 제공하는 클래스; 과도하게 긴 표현의 생성을 피하고자 객체 형별로 크기 제한이 추가됩니다.

  생성자의 키워드 인자는 [`Repr`](#reprlib.Repr "reprlib.Repr") 인스턴스의 어트리뷰트를 설정하는 지름길로 사용할 수 있습니다. 즉, 다음과 같은 초기화는:

  ```python
  aRepr = reprlib.Repr(maxlevel=3)
  ```

  는 다음과 동등합니다:

  ```python
  aRepr = reprlib.Repr()
  aRepr.maxlevel = 3
  ```

  [`Repr`](#reprlib.Repr "reprlib.Repr") 어트리뷰트에 대한 자세한 내용은 [Repr 객체](#id1) 섹션을 참조하세요.

  버전 3.12에서 변경: 키워드 인자를 통해 어트리뷰트를 설정할 수 있게 되었습니다.

**reprlib.aRepr**
  아래에 설명된 [`repr()`](#reprlib.repr "reprlib.repr")로 함수를 제공하는 데 사용되는 [`Repr`](#reprlib.Repr "reprlib.Repr")의 인스턴스입니다. 이 객체의 어트리뷰트를 변경하면 `repr()`과 파이썬 디버거에서 사용되는 크기 제한에 영향을 줍니다.

**reprlib.repr(*obj*)**
  `aRepr`의 [`repr()`](#reprlib.Repr.repr "reprlib.Repr.repr") 메서드입니다. 같은 이름의 내장 함수에 의해 반환된 것과 비슷한 문자열을 반환하지만, 대부분의 크기에는 제한이 있습니다.

크기 제한 도구 외에도, 모듈은 [`__repr__()`](../reference/datamodel.md#object.__repr__ "object.__repr__")에 대한 재귀 호출을 감지하고 대신 자리 표시자 문자열을 치환하는 데코레이터를 제공합니다.

**@reprlib.recursive_repr(*fillvalue='...'*)**
  같은 스레드 내에서의 재귀 호출을 감지하는 [`__repr__()`](../reference/datamodel.md#object.__repr__ "object.__repr__") 메서드용 데코레이터. 재귀 호출이 이루어지면, *fillvalue*가 반환되고, 그렇지 않으면 평상시의 `__repr__()` 호출이 수행됩니다. 예를 들어:

  ```pycon
  >>> from reprlib import recursive_repr
  >>> class MyList(list):
  ...     @recursive_repr()
  ...     def __repr__(self):
  ...         return '<' + '|'.join(map(repr, self)) + '>'
  ...
  >>> m = MyList('abc')
  >>> m.append(m)
  >>> m.append('x')
  >>> print(m)
  <'a'|'b'|'c'|...|'x'>
  ```

  버전 3.2에 추가.

## Repr 객체

[`Repr`](#reprlib.Repr "reprlib.Repr") 인스턴스는 여러 객체 형의 표현에 대한 크기 제한과 특정 객체 형을 포맷하는 메서드를 제공하는데 사용될 수 있습니다.

**Repr.fillvalue**
  이 문자열은 재귀 참조에 대해 표시됩니다. 기본값은 `...`입니다.

  버전 3.11에 추가.

**Repr.maxlevel**
  재귀적 표현의 생성에 대한 심도 한계. 기본값은 `6`입니다.

**Repr.maxdict**

**Repr.maxlist**

**Repr.maxtuple**

**Repr.maxset**

**Repr.maxfrozenset**

**Repr.maxdeque**

**Repr.maxarray**
  명명된 객체 형을 표현하는 항목 수 제한. 기본값은 [`maxdict`](#reprlib.Repr.maxdict "reprlib.Repr.maxdict")은 `4`, [`maxarray`](#reprlib.Repr.maxarray "reprlib.Repr.maxarray")는 `5` 이고 그 외는 `6`입니다.

**Repr.maxlong**
  정수 표현의 최대 문자 수입니다. 숫자는 가운데에서 삭제됩니다. 기본값은 `40`입니다.

**Repr.maxstring**
  문자열 표현의 문자 수 제한. 문자열의 “통상” 표현이 문자 소스로써 사용되는 것에 주의해 주세요: 표현에 이스케이프 시퀀스가 필요하면, 표현이 짧아질 때 이것이 망가질 수 있습니다. 기본값은 `30`입니다.

**Repr.maxother**
  이 제한은 [`Repr`](#reprlib.Repr "reprlib.Repr") 객체에서 구체적인 포맷 메서드를 사용할 수 없는 객체 형의 크기를 제어하는 데 사용됩니다. [`maxstring`](#reprlib.Repr.maxstring "reprlib.Repr.maxstring")과 비슷한 방식으로 적용됩니다. 기본값은 `20`입니다.

**Repr.indent**
  이 어트리뷰트가 `None`(기본값)으로 설정되면, 출력은 표준 [`repr()`](../builtins/functions.md#repr "repr")처럼 줄 바꿈이나 들여쓰기 없이 포맷됩니다. 예를 들어:

  ```pycon
  >>> example = [
  ...     1, 'spam', {'a': 2, 'b': 'spam eggs', 'c': {3: 4.5, 6: []}}, 'ham']
  >>> import reprlib
  >>> aRepr = reprlib.Repr()
  >>> print(aRepr.repr(example))
  [1, 'spam', {'a': 2, 'b': 'spam eggs', 'c': {3: 4.5, 6: []}}, 'ham']
  ```

  [`indent`](#reprlib.Repr.indent "reprlib.Repr.indent")가 문자열로 설정되면, 각 재귀 수준은 그 문자열로 들여 쓰여 별도의 줄에 놓입니다:

  ```pycon
  >>> aRepr.indent = '-->'
  >>> print(aRepr.repr(example))
  [
  -->1,
  -->'spam',
  -->{
  -->-->'a': 2,
  -->-->'b': 'spam eggs',
  -->-->'c': {
  -->-->-->3: 4.5,
  -->-->-->6: [],
  -->-->},
  -->},
  -->'ham',
  ]
  ```

  [`indent`](#reprlib.Repr.indent "reprlib.Repr.indent")를 양의 정숫값으로 설정하면, 그 개수의 스페이스로 된 문자열로 설정한 것처럼 동작합니다:

  ```pycon
  >>> aRepr.indent = 4
  >>> print(aRepr.repr(example))
  [
      1,
      'spam',
      {
          'a': 2,
          'b': 'spam eggs',
          'c': {
              3: 4.5,
              6: [],
          },
      },
      'ham',
  ]
  ```

  버전 3.12에 추가.

**Repr.repr(*obj*)**
  인스턴스에 의해 부과된 포매팅을 사용하는 내장 [`repr()`](../builtins/functions.md#repr "repr")와 등등합니다.

**Repr.repr1(*obj*, *level*)**
  [`repr()`](#reprlib.Repr.repr "reprlib.Repr.repr")에서 사용되는 재귀적 구현. *obj*의 형을 사용하여 호출할 포매팅 메서드를 결정하고, *obj* 와 *level*을 전달합니다. 형별 메서드는 재귀적 포매팅을 수행하기 위해 [`repr1()`](#reprlib.Repr.repr1 "reprlib.Repr.repr1")을 호출해야 하는데, 재귀 호출에서 *level* 값으로 `level - 1`을 사용합니다.

**Repr.repr_TYPE(*obj*, *level*)**
  특정 형의 포매팅 메서드는 형 이름에 기반하는 이름의 메서드로 구현됩니다. 메서드 이름에서, **TYPE** 은 `'_'.join(type(obj).__name__.split())`으로 치환됩니다. 이 메서드로의 디스패치는 [`repr1()`](#reprlib.Repr.repr1 "reprlib.Repr.repr1")에 의해 처리됩니다. 재귀적으로 값을 포맷해야 하는 형별 메서드는 `self.repr1(subobj, level - 1)`을 호출해야 합니다.

## Repr 객체 서브 클래싱

[`Repr.repr1()`](#reprlib.Repr.repr1 "reprlib.Repr.repr1")에 의한 동적 디스패치의 사용은 [`Repr`](#reprlib.Repr "reprlib.Repr")의 서브 클래스가 추가 내장 객체 형에 대한 지원을 추가하거나 이미 지원되는 형의 처리를 수정할 수 있도록 합니다. 이 예제는 파일 객체에 대한 특별한 지원이 어떻게 추가될 수 있는지 보여줍니다:

```python
import reprlib
import sys

class MyRepr(reprlib.Repr):

    def repr_TextIOWrapper(self, obj, level):
        if obj.name in {'<stdin>', '<stdout>', '<stderr>'}:
            return obj.name
        return repr(obj)

aRepr = MyRepr()
print(aRepr.repr(sys.stdin))         # '<stdin>' 을 인쇄합니다
```

```text
<stdin>
```
