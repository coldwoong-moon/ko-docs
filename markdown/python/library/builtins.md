<!-- 원문: https://docs.python.org/3.15/library/builtins.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `builtins` — 내장 객체

---

이 모듈은 파이썬의 모든 ‘내장’ 식별자에 대한 직접 액세스를 제공합니다. 예를 들어, `builtins.open` 은 내장 함수 [`open()`](../builtins/functions.md#open "open") 의 완전한 이름입니다.

이 모듈은 일반적으로 대부분의 응용 프로그램에서 명시적으로 액세스하지 않지만, 내장된 값과 이름이 같은 객체를 제공하면서도 그 이름의 내장 객체가 필요한 모듈에서 유용 할 수 있습니다. 예를 들어, 내장 [`open()`](../builtins/functions.md#open "open") 을 감싸는 `open()` 함수를 구현하고자 하는 모듈에서 이 모듈을 직접 사용할 수 있습니다:

```python
import builtins

def open(path):
    f = builtins.open(path, 'r')
    return UpperCaser(f)

class UpperCaser:
    '''출력을 대문자로 변환하도록 파일을 감싸는 래퍼.'''

    def __init__(self, f):
        self._f = f

    def read(self, count=-1):
        return self._f.read(count).upper()

    # ...
```

구현 세부 사항으로, 대부분 모듈은 전역 변수로 `__builtins__` 라는 이름을 가지고 있습니다. `__builtins__` 의 값은, 보통 이 모듈이거나 모듈의 [`__dict__`](../reference/datamodel.md#object.__dict__ "object.__dict__") 어트리뷰트의 값입니다. 이것은 구현 세부 사항이므로, 파이썬의 대안 구현에서는 사용되지 않을 수 있습니다.

더 보기

- [내장 상수](../builtins/constants.md#built-in-consts)
- [내장 예외](../builtins/exceptions.md#bltin-exceptions)
- [내장 함수(Built-in functions)](../builtins/functions.md#built-in-funcs)
- [내장형](../builtins/stdtypes.md#bltin-types)
