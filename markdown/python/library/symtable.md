<!-- 원문: https://docs.python.org/3.15/library/symtable.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `symtable` — 컴파일러 심볼 테이블 액세스

**소스 코드:** [Lib/symtable.py](https://github.com/python/cpython/tree/3.15/Lib/symtable.py)

---

심볼 테이블은 바이트 코드가 생성되기 직전에 컴파일러가 AST에서 생성합니다. 심볼 테이블은 코드에 있는 모든 식별자의 스코프를 계산하는 역할을 합니다. `symtable`은 이 테이블을 검사하는 인터페이스를 제공합니다.

## 심볼 테이블 생성하기

**symtable.symtable(*code*, *filename*, *compile_type*, *, *module=None*)**
  파이썬 소스 *code*에 대한 최상위 [`SymbolTable`](#symtable.SymbolTable "symtable.SymbolTable")을 반환합니다. *filename*은 코드가 들어 있는 파일의 이름입니다. *compile_type*은 [`compile()`](../builtins/functions.md#compile "compile")의 *mode* 인자와 같습니다. 선택적 인자 *module*은 모듈 이름을 지정합니다. 이는 모듈 이름으로 문법 경고를 모호하지 않게 [필터링](warnings.md#warning-filter)하는 데 필요합니다.

  버전 3.15에 추가: *module* 매개 변수를 추가했습니다.

## 심볼 테이블 검사하기

**class symtable.SymbolTableType**
  [`SymbolTable`](#symtable.SymbolTable "symtable.SymbolTable") 객체의 유형을 나타내는 열거형.

  **MODULE = "module"**
    모듈의 심볼 테이블에 사용됩니다.

  **FUNCTION = "function"**
    함수의 심볼 테이블에 사용됩니다.

  **CLASS = "class"**
    클래스의 심볼 테이블에 사용됩니다.

  다음 멤버들은 여러 종류의 [어노테이션 스코프](../reference/executionmodel.md#annotation-scopes)를 가리킵니다.

  **ANNOTATION = "annotation"**
    `from __future__ import annotations`가 활성화되어 있으면 어노테이션에 사용됩니다.

  **TYPE_ALIAS = "type alias"**
    [`type`](../reference/simple_stmts.md#type) 구조물의 심볼 테이블에 사용됩니다.

  **TYPE_PARAMETERS = "type parameters"**
    [제네릭 함수](../reference/compound_stmts.md#generic-functions)나 [제네릭 클래스](../reference/compound_stmts.md#generic-classes)의 심볼 테이블에 사용됩니다.

  **TYPE_VARIABLE = "type variable"**
    형식적인 의미에서 단일 형 변수, 즉 TypeVar, TypeVarTuple, ParamSpec 객체(뒤의 두 가지는 한계나 제약 튜플을 지원하지 않습니다)의 한계(bound), 제약 튜플, 기본값의 심볼 테이블에 사용됩니다.

  버전 3.13에 추가.

**class symtable.SymbolTable**
  블록에 대한 이름 공간 테이블. 생성자는 공개되지 않습니다.

  **get_type()**
    심볼 테이블의 형을 돌려줍니다. 가능한 값은 [`SymbolTableType`](#symtable.SymbolTableType "symtable.SymbolTableType") 열거형의 멤버들입니다.

    버전 3.12에서 변경: 가능한 반환 값으로 `'annotation'`, `'TypeVar bound'`, `'type alias'`, `'type parameter'`가 추가되었습니다.

    버전 3.13에서 변경: 반환 값은 [`SymbolTableType`](#symtable.SymbolTableType "symtable.SymbolTableType") 열거형의 멤버입니다.

    반환되는 문자열의 정확한 값은 미래에 변경될 수 있으므로, 하드 코딩된 문자열 대신 [`SymbolTableType`](#symtable.SymbolTableType "symtable.SymbolTableType") 멤버를 사용할 것을 권장합니다.

  **get_id()**
    테이블의 식별자를 돌려줍니다.

  **get_name()**
    테이블의 이름을 반환합니다. 테이블이 클래스에 대한 것이면 클래스의 이름이고, 테이블이 함수에 대한 것이면 함수의 이름이며, 테이블이 전역이면([`get_type()`](#symtable.SymbolTable.get_type "symtable.SymbolTable.get_type")이 `'module'`을 반환합니다) `'top'`입니다. (제네릭 클래스, 함수, 형 에일리어스에 사용되는) 형 매개변수 스코프의 경우, 하부 클래스, 함수, 형 에일리어스의 이름입니다. 형 에일리어스 스코프의 경우, 형 에일리어스의 이름입니다. [`TypeVar`](typing.md#typing.TypeVar "typing.TypeVar") 한계 스코프의 경우, `TypeVar`의 이름입니다.

  **get_lineno()**
    이 테이블이 나타내는 블록의 첫 번째 줄 번호를 반환합니다.

  **is_optimized()**
    이 테이블의 지역(locals)을 최적화할 수 있으면 `True`를 반환합니다.

  **is_nested()**
    블록이 중첩된 클래스나 함수면 `True`를 반환합니다.

  **has_children()**
    블록에 중첩된 이름 공간이 있으면 `True`를 반환합니다. 이것들은 [`get_children()`](#symtable.SymbolTable.get_children "symtable.SymbolTable.get_children")으로 얻을 수 있습니다.

  **get_identifiers()**
    테이블에 있는 심볼 이름들을 담은 뷰 객체를 반환합니다. [뷰 객체 설명서](../builtins/stdtypes.md#dict-views)를 참조하세요.

  **lookup(*name*)**
    테이블에서 *name*을 찾아서 [`Symbol`](#symtable.Symbol "symtable.Symbol") 인스턴스를 반환합니다.

  **get_symbols()**
    테이블에 있는 이름에 대한 [`Symbol`](#symtable.Symbol "symtable.Symbol") 인스턴스 리스트를 반환합니다.

  **get_children()**
    중첩된 심볼 테이블의 리스트를 반환합니다.

**class symtable.Function**
  함수나 메서드의 이름 공간. 이 클래스는 [`SymbolTable`](#symtable.SymbolTable "symtable.SymbolTable")을 상속합니다.

  **get_parameters()**
    이 함수의 매개 변수 이름을 포함하는 튜플을 반환합니다.

  **get_locals()**
    이 함수의 지역 이름을 포함하는 튜플을 반환합니다.

  **get_globals()**
    이 함수의 전역 이름을 포함하는 튜플을 반환합니다.

  **get_nonlocals()**
    이 함수에서 명시적으로 선언된 nonlocal 이름을 포함하는 튜플을 반환합니다.

  **get_frees()**
    이 함수의 [자유 (클로저) 변수](../glossary.md#term-closure-variable) 이름을 포함하는 튜플을 반환합니다.

  **get_cells()**
    이 테이블에 있는 [셀 변수](../glossary.md#term-closure-variable)의 이름들을 담은 튜플을 반환합니다.

    버전 3.15에 추가.

**class symtable.Class**
  클래스의 이름 공간. 이 클래스는 [`SymbolTable`](#symtable.SymbolTable "symtable.SymbolTable")을 상속합니다.

  **get_methods()**
    클래스에서 선언된 메서드 같은 함수의 이름을 포함하는 튜플을 반환합니다.

    여기서 ‘메서드’라는 용어는 클래스 바디에서 [`def`](../reference/compound_stmts.md#def)나 [`async def`](../reference/compound_stmts.md#async-def)로 정의된 *모든* 함수를 가리킵니다.

    더 깊은 스코프에서(예를 들어, 내부 클래스에서) 정의된 함수는 [`get_methods()`](#symtable.Class.get_methods "symtable.Class.get_methods")가 선택하지 않습니다.

    예를 들면:

    ```pycon
    >>> import symtable
    >>> st = symtable.symtable('''
    ... def outer(): pass
    ...
    ... class A:
    ...    def f():
    ...        def w(): pass
    ...
    ...    def g(self): pass
    ...
    ...    @classmethod
    ...    async def h(cls): pass
    ...
    ...    global outer
    ...    def outer(self): pass
    ... ''', 'test', 'exec')
    >>> class_A = st.get_children()[2]
    >>> class_A.get_methods()
    ('f', 'g', 'h')
    ```

    `A().f()`는 실행 시간에 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")를 발생시키지만, `A.f`는 여전히 메서드와 유사한 함수로 간주됩니다.

    Deprecated since version 3.14, will be removed in version 3.16.

**class symtable.Symbol**
  소스의 식별자에 해당하는 [`SymbolTable`](#symtable.SymbolTable "symtable.SymbolTable")의 항목. 생성자는 공개되지 않습니다.

  **get_name()**
    심볼의 이름을 돌려줍니다.

  **is_referenced()**
    심볼이 블록에서 사용되면 `True`를 반환합니다.

  **is_imported()**
    심볼이 import 문에서 만들어지면 `True`를 반환합니다.

  **is_parameter()**
    심볼이 매개 변수면 `True`를 반환합니다.

  **is_type_parameter()**
    심볼이 형 매개변수이면 `True`를 반환합니다.

    버전 3.14에 추가.

  **is_global()**
    심볼이 전역이면 `True`를 반환합니다.

  **is_nonlocal()**
    심볼이 nonlocal이면 `True`를 반환합니다.

  **is_declared_global()**
    심볼이 global 문으로 전역으로 선언되면 `True`를 반환합니다.

  **is_local()**
    심볼이 블록의 지역이면 `True`를 반환합니다.

  **is_annotated()**
    심볼이 어노테이트 되었으면 `True`를 반환합니다.

    버전 3.6에 추가.

  **is_free()**
    심볼이 블록에서 참조되지만 대입되지 않으면 `True`를 반환합니다.

  **is_cell()**
    심볼이 중첩된 블록에서 참조되지만 대입되지는 않으면 `True`를 반환합니다.

    버전 3.15에 추가.

  **is_free_class()**
    클래스 스코프의 심볼이 메서드의 관점에서 자유로우면 *True*를 반환합니다.

    다음 예제를 고려해보십시오:

    ```python
    def f():
        x = 1  # function-scoped
        class C:
            x = 2  # class-scoped
            def method(self):
                return x
    ```

    이 예에서, 클래스 스코프의 심볼 `x`는 `C.method`의 관점에서 자유로운 것으로 간주되며, 따라서 후자는 실행 시간에 *2*가 아니라 *1*을 반환할 수 있습니다.

    버전 3.14에 추가.

  **is_assigned()**
    심볼이 블록에 대입되면 `True`를 반환합니다.

  **is_comp_iter()**
    심볼이 컴프리헨션 이터레이션 변수이면 `True`를 반환합니다.

    버전 3.14에 추가.

  **is_comp_cell()**
    심볼이 인라인된 컴프리헨션의 셀이면 `True`를 반환합니다.

    버전 3.14에 추가.

  **is_namespace()**
    이름 연결(name binding)이 새로운 이름 공간을 도입하면 `True`를 반환합니다.

    이름이 함수나 클래스 문의 대상으로 사용되면 참입니다.

    예를 들면:

    ```python
    >>> table = symtable.symtable("def some_func(): pass", "string", "exec")
    >>> table.lookup("some_func").is_namespace()
    True
    ```

    하나의 이름을 여러 객체에 연결할 수 있음에 유의하십시오. 결과가 `True` 이면, 이름은 새 이름 공간을 도입하지 않는 int 나 list와 같은 다른 객체에도 연결되어있을 수 있습니다.

  **get_namespaces()**
    이 이름에 연결된 이름 공간의 리스트를 돌려줍니다.

  **get_namespace()**
    이 이름에 연결된 이름 공간을 돌려줍니다. 이 이름에 연결된 이름 공간이 둘 이상이거나 없으면, [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다.

## 명령줄 사용법

버전 3.13에 추가.

`symtable` 모듈은 명령줄에서 스크립트로 실행할 수 있습니다.

```sh
python -m symtable [infile...]
```

지정된 파이썬 소스 파일에 대해 심볼 테이블이 생성되고 stdout으로 덤프됩니다. 입력 파일이 지정되지 않으면, stdin에서 내용을 읽습니다.
