<!-- 원문: https://docs.python.org/3.15/library/rlcompleter.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `rlcompleter` — GNU readline을 위한 완성 함수

**소스 코드:** [Lib/rlcompleter.py](https://github.com/python/cpython/tree/3.15/Lib/rlcompleter.py)

---

`rlcompleter` 모듈은 [`readline`](readline.md#module-readline "readline: GNU readline support for Python.") 모듈의 [`set_completer()`](readline.md#readline.set_completer "readline.set_completer")로 전달하기에 적합한 완성 함수를 정의합니다.

[`readline`](readline.md#module-readline "readline: GNU readline support for Python.") 모듈을 사용할 수 있는 유닉스 플랫폼에서 이 모듈이 임포트될 때, [`Completer`](#rlcompleter.Completer "rlcompleter.Completer") 클래스의 인스턴스가 자동으로 만들어지고, [`complete()`](#rlcompleter.Completer.complete "rlcompleter.Completer.complete") 메서드가 [readline 완성기](readline.md#readline-completion)로 설정됩니다. 이 메서드는 유효한 파이썬 [식별자외 키워드](../reference/lexical_analysis.md#identifiers)의 완성을 제공합니다.

예제:

```python
>>> import rlcompleter
>>> import readline
>>> readline.parse_and_bind("tab: complete")
>>> readline. <TAB PRESSED>
readline.__doc__          readline.get_line_buffer(  readline.read_init_file(
readline.__file__         readline.insert_text(      readline.set_completer(
readline.__name__         readline.parse_and_bind(
>>> readline.
```

`rlcompleter` 모듈은 파이썬의 [대화형 모드](../tutorial/interpreter.md#tut-interactive)와 함께 사용하도록 설계되었습니다. 파이썬이 [`-S`](../using/cmdline.md#cmdoption-S) 옵션으로 실행되지 않는 한, 모듈은 자동으로 임포트되고 구성됩니다 ([Readline 구성](site.md#rlcompleter-config)를 보세요).

[`readline`](readline.md#module-readline "readline: GNU readline support for Python.")이 없는 플랫폼에서, 이 모듈이 정의하는 [`Completer`](#rlcompleter.Completer "rlcompleter.Completer") 클래스는 여전히 사용자 정의 목적에 사용될 수 있습니다.

**class rlcompleter.Completer**
  Completer 객체는 다음과 같은 메서드를 가집니다:

  **complete(*text*, *state*)**
    *text*에 대한 가능한 다음 완성을 반환합니다.

    [`readline`](readline.md#module-readline "readline: GNU readline support for Python.") 모듈이 호출할 때, 이 메서드는 `None`을 반환할 때까지 `state == 0, 1, 2, ...`로 연속해서 호출됩니다.

    마침표(`'.'`)가 포함되지 않은 *text*로 호출되면, [`__main__`](__main__.md#module-__main__ "__main__: The environment where top-level code is run. Covers command-line interfaces, import-time behavior, and ``__name__ == '__main__'``."), [`builtins`](builtins.md#module-builtins "builtins: The module that provides the built-in namespace.") 및 키워드([`keyword`](keyword.md#module-keyword "keyword: Test whether a string is a keyword in Python.") 모듈에서 정의한 대로)에 현재 정의된 이름으로 완성됩니다.

    점으로 구분된 이름으로 호출하면, 명백한 부작용(함수는 평가되지 않지만 [`__getattr__()`](../reference/datamodel.md#object.__getattr__ "object.__getattr__")에 대한 호출을 만들 수 있습니다)없이 마지막 부분까지 평가하려고 시도하고, 나머지는 [`dir()`](../builtins/functions.md#dir "dir") 함수를 통해 일치하는 것을 찾습니다. 표현식을 평가하는 동안 발생하는 모든 예외는 잡히고, 억제하며 [`None`](../builtins/constants.md#None "None")을 반환합니다.
