<!-- 원문: https://docs.python.org/3.15/builtins/constants.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 내장 상수

작은 개수의 상수가 내장 이름 공간에 있습니다. 그것들은:

**False**
  [`bool`](functions.md#bool "bool") 형의 거짓 값. `False` 에 대입할 수 없고 [`SyntaxError`](exceptions.md#SyntaxError "SyntaxError") 를 일으킵니다.

**True**
  [`bool`](functions.md#bool "bool") 형의 참값. `True` 에 대입할 수 없고 [`SyntaxError`](exceptions.md#SyntaxError "SyntaxError") 를 일으킵니다.

**None**
  기본 인자가 함수에 전달되지 않을 때처럼, 값의 부재를 나타내는 데 자주 사용되는 객체. `None`에 대한 대입은 허용되지 않으며 [`SyntaxError`](exceptions.md#SyntaxError "SyntaxError")를 발생시킵니다. `None`은 [`NoneType`](../library/types.md#types.NoneType "types.NoneType") 형의 유일한 인스턴스입니다.

**NotImplemented**
  연산이 다른 형에 대해 구현되지 않았음을 나타내기 위해 이항 특수 메서드(예를 들어, [`__eq__()`](../reference/datamodel.md#object.__eq__ "object.__eq__"), [`__lt__()`](../reference/datamodel.md#object.__lt__ "object.__lt__"), [`__add__()`](../reference/datamodel.md#object.__add__ "object.__add__"), [`__rsub__()`](../reference/datamodel.md#object.__rsub__ "object.__rsub__") 등)가 반환해야 하는 특수 값. 같은 목적으로 제자리 이항 특수 메서드(예를 들어, [`__imul__()`](../reference/datamodel.md#object.__imul__ "object.__imul__"), [`__iand__()`](../reference/datamodel.md#object.__iand__ "object.__iand__") 등)가 반환할 수도 있습니다. 불리언 문맥에서 평가해서는 안 됩니다. `NotImplemented`는 [`types.NotImplementedType`](../library/types.md#types.NotImplementedType "types.NotImplementedType") 형의 유일한 인스턴스입니다.

  참고

  이 항 (또는 증분) 메서드가 `NotImplemented` 를 반환하면 인터프리터는 다른 형(또는 연산자에 따라 다른 폴백)에서 뒤집힌 연산을 시도합니다. 모든 시도가 `NotImplemented` 를 반환하면, 인터프리터는 적절한 예외를 발생시킵니다. 부정확하게 `NotImplemented` 를 반환하면 오해의 소지가 있는 에러 메시지가 나오거나 파이썬 코드에 `NotImplemented` 값이 반환됩니다.

  예는 [산술 연산 구현](../library/numbers.md#implementing-the-arithmetic-operations)을 보세요.

  조심

  `NotImplementedError` 와 `NotImplemented` 는 바꿔쓸 수 없습니다. 이 상수는 위에서 설명한 대로만 사용해야 합니다; 이 예외의 올바른 사용법에 대한 자세한 내용은 [`NotImplementedError`](exceptions.md#NotImplementedError "NotImplementedError")를 참조하세요.

  버전 3.9에서 변경: 불리언 문맥에서 `NotImplemented`를 평가하는 것이 폐지되었습니다.

  버전 3.14에서 변경: 이제 불리언 문맥에서 `NotImplemented`를 평가하면 [`TypeError`](exceptions.md#TypeError "TypeError")가 발생합니다. 이전에는 [`True`](#True "True")로 평가되었으며 파이썬 3.9부터는 [`DeprecationWarning`](exceptions.md#DeprecationWarning "DeprecationWarning")을 방출했습니다.

**Ellipsis**
  Ellipsis 리터럴 “`...`”과 같으며, 무언가가 생략되었음을 나타내는 데 자주 사용되는 객체. `Ellipsis`에 대한 대입은 가능하지만, `...`에 대한 대입은 [`SyntaxError`](exceptions.md#SyntaxError "SyntaxError")를 발생시킵니다. `Ellipsis`는 [`types.EllipsisType`](../library/types.md#types.EllipsisType "types.EllipsisType") 형의 유일한 인스턴스입니다.

**__debug__**
  이 상수는 파이썬이 [`-O`](../using/cmdline.md#cmdoption-O) 옵션으로 시작되지 않았다면 참이 됩니다. [`assert`](../reference/simple_stmts.md#assert) 문도 볼 필요가 있습니다.

참고

[`None`](#None "None"), [`False`](#False "False"), [`True`](#True "True") 그리고 [`__debug__`](#debug__ "__debug__") 은 다시 대입할 수 없습니다 (이것들을 대입하면, 설사 어트리뷰트 이름으로 사용해도, [`SyntaxError`](exceptions.md#SyntaxError "SyntaxError") 를 일으킵니다). 그래서 이것들은 “진짜” 상수로 간주 될 수 있습니다.

## [`site`](../library/site.md#module-site "site: Module responsible for site-specific configuration.") 모듈에 의해 추가된 상수들

[`site`](../library/site.md#module-site "site: Module responsible for site-specific configuration.") 모듈([`-S`](../using/cmdline.md#cmdoption-S) 명령행 옵션이 주어진 경우를 제외하고는, 시작할 때 자동으로 임포트 됩니다)은 내장 이름 공간에 여러 상수를 추가합니다. 대화형 인터프리터 셸에 유용하고 프로그램에서 사용해서는 안 됩니다.

**quit(*code=None*)**

**exit(*code=None*)**
  인쇄될 때는 “Use quit() or Ctrl-D (i.e. EOF) to exit”과 같은 메시지를 인쇄하고, 대화형 인터프리터에서 직접 액세스하거나 함수로 호출될 때는 지정된 종료 코드로 [`SystemExit`](exceptions.md#SystemExit "SystemExit")를 발생시키는 객체.

**help**
  인쇄될 때는 “Type help() for interactive help, or help(object) for help about object.” 메시지를 인쇄하고, 대화형 인터프리터에서 직접 액세스할 때는 내장 도움말 시스템을 호출하는 객체 ([`help()`](functions.md#help "help")를 참조하세요).

**copyright**

**credits**
  인쇄하거나 호출할 때, 각각 저작권 또는 크레딧 텍스트를 인쇄하는 객체입니다.

**license**
  인쇄될 때 “Type license() to see the full license text”와 같은 메시지를 인쇄하고, 호출될 때 전체 라이센스 텍스트를 페이지 생성기와 같은 방식(한 번에 한 화면씩)으로 표시하는 객체입니다.
