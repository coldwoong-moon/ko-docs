<!-- 원문: https://docs.astral.sh/ruff/rules/iter-method-return-iterable/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# iter-method-return-iterable (PYI045)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.271">v0.0.271</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27iter-method-return-iterable%27%20OR%20PYI045)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Fiter_method_return_iterable.rs#L72" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

## 하는 일

`Iterator[T]`가 아니라 `Iterable[T]`를 반환하는 `__iter__` 메서드를 검사합니다.

## 왜 나쁜가요?

`__iter__` 메서드는 `Iterable`이 아니라 항상 어떤 종류의 `Iterator`를 반환해야 합니다.

Python에서 `Iterable`은 `__iter__` 메서드가 있는 객체이고, `Iterator`는 `__iter__`와 `__next__` 메서드가 있는 객체입니다. 모든 `__iter__` 메서드는 `Iterator`를 반환할 것으로 기대됩니다. `__iter__` 메서드가 `Iterator`를 반환하지 않으면 타입 검사기가 객체를 항상 이터러블로 인식하지는 못할 수 있습니다.

모든 `Iterator`는 `Iterable`이지만, 모든 `Iterable`이 `Iterator`인 것은 아닙니다. 예를 들어 `list`는 `Iterable`이지만 `Iterator`는 아닙니다. 리스트를 `iter()`에 전달하면 리스트의 요소에 대한 이터레이터를 얻을 수 있습니다.

```pycon
>>> import collections.abc
>>> x = [42]
>>> isinstance(x, collections.abc.Iterable)
True
>>> isinstance(x, collections.abc.Iterator)
False
>>> next(x)
Traceback (most recent call last):
 File "<stdin>", line 1, in <module>
TypeError: 'list' object is not an iterator
>>> y = iter(x)
>>> isinstance(y, collections.abc.Iterable)
True
>>> isinstance(y, collections.abc.Iterator)
True
>>> next(y)
42
```

`__iter__` 메서드의 반환 타입으로 `Iterator` 대신 `Iterable`을 사용하면 반환된 객체에 `next()`를 반드시 호출할 수 있는 것은 아니라는 뜻이 되어 인터페이스에 대한 기대를 저버리게 됩니다.

## 예제

```python
import collections.abc


class Klass:
    def __iter__(self) -> collections.abc.Iterable[str]: ...
```

다음과 같이 고칩니다.

```python
import collections.abc


class Klass:
    def __iter__(self) -> collections.abc.Iterator[str]: ...
```
