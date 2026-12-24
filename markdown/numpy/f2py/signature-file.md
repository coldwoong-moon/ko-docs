<!-- 원문: https://numpy.org/doc/stable/f2py/signature-file.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 시그니처 파일

인터페이스 정의 파일(.pyf)은 Python과 Fortran 사이의 인터페이스를 세밀하게 조정하는 수단입니다. 시그니처 파일(`.pyf` 파일)의 구문 명세는 Fortran 90/95 언어 명세를 본떠 만들어졌습니다. 자유 형식과 고정 형식 모두에서 거의 모든 Fortran 표준 구문을 이해합니다(Fortran 77은 Fortran 90/95의 부분 집합이라는 점을 떠올려 보세요). F2PY는 Fortran과 Python 사이의 인터페이스를 설계하는 데 도움이 되고 이를 더 “파이썬답게” 만들어 주는 몇 가지 확장을 Fortran 90/95 언어 명세에 도입합니다.

시그니처 파일에는 임의의 Fortran 코드가 들어갈 수 있으므로, 어떤 Fortran 90/95 코드든 시그니처 파일로 취급할 수 있습니다. F2PY는 인터페이스를 만드는 데 관련이 없는 Fortran 구문을 조용히 무시합니다. 그러나 이는 구문 오류를 F2PY가 잡아내지 못하며 라이브러리를 빌드할 때에야 발견된다는 뜻이기도 합니다.

참고

현재 F2PY는 일부 유효한 Fortran 구문에서 실패할 수 있습니다. 이런 일이 생기면 [NumPy GitHub 이슈 트래커](https://github.com/numpy/numpy/issues) 에서 가능한 우회 방법이나 진행 중인 아이디어를 확인할 수 있습니다.

일반적으로 시그니처 파일의 내용은 대소문자를 구분합니다. Fortran 코드를 스캔하여 시그니처 파일을 생성할 때, F2PY는 여러 줄 블록 안이거나 `--no-lower` 옵션을 사용하는 경우를 제외하고 모든 문자를 자동으로 소문자로 바꿉니다.

시그니처 파일의 구문은 아래와 같습니다.

## 시그니처 파일 구문

### Python 모듈 블록

시그니처 파일에는 하나(권장) 이상의 `python module` 블록이 들어갈 수 있습니다. `python module` 블록은 F2PY가 생성하는 Python/C 확장 모듈 `<modulename>module.c`의 내용을 기술합니다.

경고

예외: `<modulename>`에 부분 문자열 `__user__`가 포함되어 있으면, 해당 `python module` 블록은 콜백 함수의 시그니처를 기술합니다([콜백 인수](python-usage.md#call-back-arguments) 참고).

`python module` 블록의 구조는 다음과 같습니다:

```python
python module <modulename>
  [<usercode statement>]...
  [
  interface
    <usercode statement>
    <Fortran block data signatures>
    <Fortran/C routine signatures>
  end [interface]
  ]...
  [
  interface
    module <F90 modulename>
      [<F90 module data type declarations>]
      [<F90 module routine signatures>]
    end [module [<F90 modulename>]]
  end [interface]
  ]...
end [python module [<modulename>]]
```

여기서 대괄호 `[]`는 선택적인 부분을 나타내고, 점 `...`은 앞부분이 하나 이상임을 나타냅니다. 따라서 `[]...`은 앞부분이 0개 이상이라는 뜻으로 읽습니다.

### Fortran/C 루틴 시그니처

Fortran 루틴의 시그니처 구조는 다음과 같습니다:

```python
[<typespec>] function | subroutine <routine name> \
              [ ( [<arguments>] ) ] [ result ( <entityname> ) ]
  [<argument/variable type declarations>]
  [<argument/variable attribute statements>]
  [<use statements>]
  [<common block statements>]
  [<other statements>]
end [ function | subroutine [<routine name>] ]
```

F2PY는 Fortran 루틴 시그니처로부터 다음 시그니처를 가진 Python/C 확장 함수를 생성합니다:

```python
def <routine name>(<required arguments>[,<optional arguments>]):
     ...
     return <return variables>
```

Fortran 블록 데이터의 시그니처 구조는 다음과 같습니다:

```python
block data [ <block data name> ]
  [<variable type declarations>]
  [<variable attribute statements>]
  [<use statements>]
  [<common block statements>]
  [<include statements>]
end [ block data [<block data name>] ]
```

### 타입 선언

`<argument/variable type declaration>` 부분의 정의는 다음과 같습니다

```python
<typespec> [ [<attrspec>] :: ] <entitydecl>
```

여기서

```python
<typespec> := byte | character [<charselector>]
           | complex [<kindselector>] | real [<kindselector>]
           | double complex | double precision
           | integer [<kindselector>] | logical [<kindselector>]

<charselector> := * <charlen>
               | ( [len=] <len> [ , [kind=] <kind>] )
               | ( kind= <kind> [ , len= <len> ] )
<kindselector> := * <intlen> | ( [kind=] <kind> )

<entitydecl> := <name> [ [ * <charlen> ] [ ( <arrayspec> ) ]
                      | [ ( <arrayspec> ) ] * <charlen> ]
                     | [ / <init_expr> / | = <init_expr> ] \
                       [ , <entitydecl> ]
```

다음 코드의 결과에 유의하세요.

- `<attrspec>`은 쉼표로 구분된 [attributes](#attributes)(어트리뷰트)의 목록입니다.
- `<arrayspec>`은 쉼표로 구분된 차원 경계의 목록입니다.
- `<init_expr>`은 [C 표현식](#c-expressions)입니다.
- `<intlen>`은 `integer` 타입 지정에서 음의 정수일 수 있습니다. 이 경우 `integer*<negintlen>`은 부호 없는 C 정수를 나타냅니다.

인수에 `<argument type declaration>`이 없으면, 그 이름에 `implicit` 규칙을 적용하여 타입을 결정합니다.

### 문

#### 어트리뷰트 문

`<argument/variable attribute statement>`는 `<argument/variable type declaration>`과 비슷하지만 `<typespec>`이 없습니다.

어트리뷰트 문에는 다른 어트리뷰트가 들어갈 수 없으며, `<entitydecl>`은 이름 목록만 될 수 있습니다. F2PY에서 사용할 수 있는 어트리뷰트에 대한 자세한 내용은 [어트리뷰트](#f2py-attributes)를 참고하세요.

#### use 문

- `<use statement>` 부분의 정의는 다음과 같습니다

  ```python
  use <modulename> [ , <rename_list> | , ONLY : <only_list> ]
  ```

  여기서

  ```python
  <rename_list> := <local_name> => <use_name> [ , <rename_list> ]
  ```
- 현재 F2PY는 `use` 문을 콜백 모듈과 `external` 인수(콜백 함수)를 연결하는 데에만 사용합니다. [콜백 인수](python-usage.md#call-back-arguments)를 참고하세요.

#### common 블록 문

- `<common block statement>` 부분의 정의는 다음과 같습니다

  ```python
  common / <common name> / <shortentitydecl>
  ```

  여기서

  ```python
  <shortentitydecl> := <name> [ ( <arrayspec> ) ] [ , <shortentitydecl> ]
  ```
- `python module` 블록에 이름이 같은 `common` 블록이 두 개 이상 있으면 추가 선언의 변수가 덧붙여집니다. `<shortentitydecl>`에 있는 변수의 타입은 `<argument type declarations>`를 사용해 정의합니다. 해당 `<argument type declarations>`에 배열 지정이 포함될 수 있으며, 그런 경우 `<shortentitydecl>`에서 이를 지정할 필요가 없다는 점에 유의하세요.

#### 기타 문

- `<other statement>` 부분은 위에서 설명하지 않은 다른 모든 Fortran 언어 구문을 가리킵니다. F2PY는 다음을 제외하고 대부분을 무시합니다.

  - `call` 문과 `external` 인수의 함수 호출([external 인수에 대한 자세한 내용](#external) 참고)
  - **`include` 문**
      ```python
      include '<filename>'
      include "<filename>"
      ```

      `<filename>` 파일이 존재하지 않으면 `include` 문은 무시됩니다. 존재하면 `<filename>` 파일이 시그니처 파일에 포함됩니다. `include` 문은 시그니처 파일의 어느 부분에서나 사용할 수 있으며, Fortran/C 루틴 시그니처 블록 밖에서도 사용할 수 있습니다.
  - **`implicit` 문**
      ```python
      implicit none
      implicit <list of implicit maps>
      ```

      여기서

      ```python
      <implicit map> := <typespec> ( <list of letters or range of letters> )
      ```

      변수가 `<variable type declaration>`으로 정의되지 않은 경우, 암시적 규칙을 사용해 (이름의 첫 글자로부터) 변수의 타입 지정을 결정합니다. 기본 암시적 규칙은 다음과 같습니다.

      ```python
      implicit real (a-h,o-z,$_), integer (i-m)
      ```
  - **`entry` 문**
      ```python
      entry <entry name> [([<arguments>])]
      ```

      F2PY는 루틴 블록의 시그니처를 사용해 모든 entry 이름에 대한 래퍼를 생성합니다.

      참고

      `entry` 문을 사용해 임의의 서브루틴이나 함수의 시그니처를 기술하면, F2PY가 하나의 루틴 블록 시그니처만으로 여러 래퍼를 생성할 수 있습니다. 이때 몇 가지 제약이 있습니다. `fortranname`은 사용할 수 없고, `callstatement`와 `callprotoargument`는 모든 entry 루틴에서 유효한 경우에만 사용할 수 있는 등의 제약입니다.

#### F2PY 문

또한 F2PY는 다음 문을 도입합니다.

**`threadsafe`**
  Fortran/C 함수 호출을 `Py_BEGIN_ALLOW_THREADS .. Py_END_ALLOW_THREADS` 블록으로 감쌉니다.

**`callstatement <C-expr|multi-line block>`**
  F2PY가 생성한 Fortran/C 함수 호출문을 `<C-expr|multi-line block>`으로 바꿉니다. 래핑된 Fortran/C 함수는 `(*f2py_func)`로 사용할 수 있습니다.

  예외를 발생시키려면 `<C-expr|multi-line block>`에서 `f2py_success = 0`으로 설정하세요.

**`callprotoargument <C-typespecs>`**
  `callstatement` 문을 사용하면 F2PY가 Fortran/C 함수의 올바른 프로토타입을 생성하지 못할 수 있습니다(`<C-expr>`에 함수 호출이 포함될 수 있고, F2PY는 무엇이 올바른 프로토타입이어야 하는지 판단할 방법이 없기 때문입니다).

  이 문을 사용하면 해당 프로토타입의 인수를 명시적으로 지정할 수 있습니다:

  ```python
  extern <return type> FUNC_F(<routine name>,<ROUTINE NAME>)(<callprotoargument>);
  ```

**`fortranname [<actual Fortran/C routine name>]`**
  F2PY에서는 주어진 Fortran/C 함수에 임의의 `<routine name>`을 사용할 수 있습니다. 그런 경우 이 문을 `<actual Fortran/C routine name>`에 사용합니다.

  `<actual Fortran/C routine name>` 없이 `fortranname` 문을 사용하면 더미 래퍼가 생성됩니다.

**`usercode <multi-line block>`**
  이 문을 `python module` 블록 안에서 사용하면, 주어진 C 코드가 생성된 C/API 소스에서 래퍼 함수 정의 바로 앞에 삽입됩니다.

  여기서 선택적 인수의 초기화에 사용할 임의의 C 함수를 정의할 수 있습니다.

  예를 들어 `python module` 블록 안에서 `usercode`를 두 번 사용하면, 두 번째 여러 줄 블록은 외부 루틴의 정의 뒤에 삽입됩니다.

  `<routine signature>` 안에서 사용하면, 주어진 C 코드는 해당 래퍼 함수에서 변수 선언 바로 뒤, 그리고 모든 C 문 앞에 삽입됩니다. 따라서 `usercode` 뒤에는 선언과 C 문이 모두 올 수 있습니다.

  첫 번째 `interface` 블록 안에서 사용하면, 주어진 C 코드는 확장 모듈의 초기화 함수 끝에 삽입됩니다. 이렇게 하면 확장 모듈의 딕셔너리를 수정할 수 있으며, 예를 들어 추가 변수를 정의하는 등 쓰임새가 많습니다.

**`pymethoddef <multiline block>`**
  모듈 메서드 `PyMethodDef` 배열의 정의에 삽입될 여러 줄 블록입니다. 쉼표로 구분된 C 배열의 목록이어야 합니다(자세한 내용은 Python 문서 [Extending and Embedding](https://docs.python.org/extending/index.html) 을 참고하세요). `pymethoddef` 문은 `python module` 블록 안에서만 사용할 수 있습니다.

### 어트리뷰트

F2PY에서는 다음 어트리뷰트를 사용할 수 있습니다.

**`optional`**
  해당 인수가 `<optional arguments>` 목록의 끝으로 이동합니다. 선택적 인수의 기본값은 `<init_expr>`을 통해 지정할 수 있습니다(`entitydecl` [정의](#type-declarations) 참고)

  참고

  - 기본값은 유효한 C 표현식으로 지정해야 합니다.
  - `<init_expr>`을 사용할 때마다 F2PY가 `optional` 어트리뷰트를 자동으로 설정합니다.
  - 선택적 배열 인수의 경우 모든 차원에 경계가 있어야 합니다.

**`required`**
  이 어트리뷰트를 가진 해당 인수는 필수로 간주됩니다. 이것이 기본값입니다. `required`는 `<init_expr>`을 사용할 때 이루어지는 자동 `optional` 설정을 비활성화해야 하는 경우에만 지정해야 합니다.

  필수 인수로 Python `None` 객체를 사용하면 그 인수는 선택적 인수로 취급됩니다. 즉 배열 인수의 경우 메모리가 할당됩니다. `<init_expr>`이 지정되어 있으면 해당 초기화가 수행됩니다.

**`dimension(<arrayspec>)`**
  해당 변수는 `<arrayspec>`에 지정된 차원을 가진 배열로 간주됩니다.

**`intent(<intentspec>)`**
  해당 인수의 “의도”를 지정합니다. `<intentspec>`은 다음 키를 쉼표로 구분한 목록입니다.

  - **`in`**
      해당 인수는 입력 전용으로 간주됩니다. 즉 인수의 값이 Fortran/C 함수에 전달되며, 함수가 이 인수의 값을 변경하지 않을 것으로 예상합니다.
  - **`inout`**
      해당 인수가 입출력 인수 또는 *제자리* 출력 인수로 표시됩니다. `intent(inout)` 인수는 적절한 타입과 크기를 가진 (Fortran 또는 C 의미에서) [연속](../glossary.md#term-contiguous) NumPy 배열만 될 수 있습니다. 후자는 NumPy에서 사용하는 기본 연속 개념과 일치하며 `intent(c)`를 사용할 때만 유효합니다. F2PY는 기본적으로 인수가 Fortran 연속이라고 가정합니다.

      참고

      `intent(inout)`은 예상치 못한 결과를 일으킬 수 있으므로 일반적으로 권장하지 않습니다. 예를 들어 `intent(inout)`을 사용하는 스칼라 인수는 *제자리* 변경이 효과를 가질 수 있도록 배열 객체라고 가정합니다. 대신 `intent(in,out)`을 사용하세요.

      `intent(inplace)` 어트리뷰트도 참고하세요.
  - **`inplace`**
      해당 인수는 입출력 인수 또는 *제자리* 출력 인수로 간주됩니다. `intent(inplace)` 인수는 적절한 크기의 NumPy 배열이어야 합니다. 배열의 크기가 “적절”하지 않거나 배열이 연속적이지 않으면, 종료할 때 결과가 원래 배열로 다시 복사되도록 [`NPY_ARRAY_WRITEBACKIFCOPY`](../reference/c-api/array.md#c.NPY_ARRAY_WRITEBACKIFCOPY "NPY_ARRAY_WRITEBACKIFCOPY") 플래그가 설정된 배열의 고정된 사본이 루틴에 전달됩니다.

      참고

      사본이 만들어질 수 있으므로 `intent(inplace)`는 예상보다 느릴 수 있습니다. `inout`보다는 권장하지만 `in,out`보다는 권장하지 않습니다.
  - **`out`**
      해당 인수는 반환 변수로 간주됩니다. `<returned variables>` 목록에 덧붙여집니다. `intent(out)`을 사용하면 `intent(in)`이나 `intent(inout)`도 함께 지정하지 않는 한 `intent(hide)`가 자동으로 설정됩니다.

      기본적으로 반환되는 다차원 배열은 Fortran 연속입니다. `intent(c)` 어트리뷰트를 사용하면 반환되는 다차원 배열은 C 연속이 됩니다.
  - **`hide`**
      해당 인수가 필수 또는 선택적 인수 목록에서 제거됩니다. 일반적으로 `intent(hide)`는 `intent(out)`과 함께 사용하거나, 다음 예제처럼 `<init_expr>`이 인수의 값을 완전히 결정할 때 사용합니다:

      ```python
      integer intent(hide),depend(a) :: n = len(a)
      real intent(in),dimension(n) :: a
      ```
  - **`c`**
      해당 인수가 C 스칼라 또는 C 배열 인수로 취급됩니다. 스칼라 인수의 경우 그 값이 C 함수에 C 스칼라 인수로 전달됩니다(Fortran 스칼라 인수는 실제로 C 포인터 인수라는 점을 떠올려 보세요). 배열 인수의 경우 래퍼 함수가 다차원 배열을 C 연속 배열로 취급한다고 가정합니다.

      래핑된 함수가 Fortran이든 C든 관계없이 1차원 배열에는 `intent(c)`를 사용할 필요가 없습니다. 1차원에서는 Fortran 연속과 C 연속의 개념이 겹치기 때문입니다.

      `intent(c)`를 엔티티 선언 목록 없이 문으로 사용하면 F2PY는 모든 인수에 `intent(c)` 어트리뷰트를 추가합니다.

      또한 C 함수를 래핑할 때는 Fortran 전용 `F_FUNC(..,..)` 매크로를 비활성화하기 위해 `<routine name>`에 `intent(c)` 어트리뷰트를 사용해야 합니다.
  - **`cache`**
      해당 인수가 쓰레기 메모리로 취급됩니다. Fortran 연속 검사도 C 연속 검사도 수행하지 않습니다. `intent(cache)`는 배열 인수에 사용할 때만 의미가 있으며, `intent(hide)`나 `optional` 어트리뷰트와 함께 사용할 때도 마찬가지입니다.
  - **`copy`**
      `intent(in)` 인수의 원래 내용이 보존되도록 보장합니다. 일반적으로 `intent(in,out)` 어트리뷰트와 함께 사용합니다. F2PY는 기본값이 `0`인 선택적 인수 `overwrite_<argument name>`을 만듭니다.
  - **`overwrite`**
      `intent(in)` 인수의 원래 내용이 Fortran/C 함수에 의해 변경될 수 있음을 나타냅니다. F2PY는 기본값이 `1`인 선택적 인수 `overwrite_<argument name>`을 만듭니다.
  - **`out=<new name>`**
      래퍼 함수의 `__doc__` 문자열에서 반환되는 이름을 `<new name>`으로 바꿉니다.
  - **`callback`**
      Fortran에서 Python 함수를 호출하는 데 적합한 외부 함수를 구성합니다. `intent(callback)`은 해당 `external` 문 앞에 지정해야 합니다. ‘인수’가 인수 목록에 없으면 Python 래퍼에 추가되지만 외부 함수를 초기화하는 용도로만 추가됩니다.

      참고

      사용자가 주어진 프로토타입의 함수를 구현하여 실행 파일에 링크했다고 Fortran/C 코드가 가정하는 상황에서 `intent(callback)`을 사용하세요. 함수가 Fortran 루틴의 인수 목록에 나타나면 `intent(callback)`을 사용하지 마세요.

      `intent(hide)`나 `optional` 어트리뷰트를 지정하고, 인수 목록에 콜백 인수를 지정하지 않은 채 래퍼 함수를 사용하면, 콜백 함수는 F2PY가 생성한 확장 모듈의 네임스페이스에 있다고 가정합니다. 사용자는 거기에서 콜백 함수를 모듈 어트리뷰트로 설정할 수 있습니다.
  - **`aux`**
      F2PY가 생성한 래퍼 함수에 보조 C 변수를 정의합니다. 다른 변수의 초기화 표현식에서 접근할 수 있도록 매개변수 값을 저장하는 데 유용합니다.

      참고

      `intent(aux)`는 암묵적으로 `intent(c)`를 포함합니다.

  다음 규칙이 적용됩니다.

  - `intent(in | inout | out | hide)` 중 아무것도 지정하지 않으면 `intent(in)`으로 가정합니다.

    - `intent(in,inout)`은 `intent(in)`입니다.
    - `intent(in,hide)` 또는 `intent(inout,hide)`는 `intent(hide)`입니다.
    - `intent(in)`이나 `intent(inout)`을 지정하지 않는 한 `intent(out)`은 `intent(out,hide)`입니다.
  - `intent(copy)`나 `intent(overwrite)`를 사용하면, 이름이 `overwrite_<argument name>`이고 기본값이 각각 0 또는 1인 추가 선택적 인수가 도입됩니다.

    - `intent(inout,inplace)`는 `intent(inplace)`입니다.
    - `intent(in,inplace)`는 `intent(inplace)`입니다.
    - `intent(hide)`는 `optional`과 `required`를 비활성화합니다.

**`check([<C-booleanexpr>])`**
  `<C-booleanexpr>`을 평가하여 인수의 일관성을 검사합니다. `<C-booleanexpr>`이 0을 반환하면 예외가 발생합니다.

  참고

  `check(..)`를 사용하지 않으면 F2PY가 몇 가지 표준 검사를 자동으로 생성합니다(예: 배열 인수의 경우 형상과 크기가 적절한지 검사합니다). F2PY가 생성하는 검사를 비활성화하려면 `check()`를 사용하세요.

**`depend([<names>])`**
  해당 인수가 `<names>` 목록에 있는 변수의 값에 의존함을 선언합니다. 예를 들어 `<init_expr>`은 다른 인수의 값을 사용할 수 있습니다. F2PY는 `depend(..)` 어트리뷰트로 주어진 정보를 사용해 인수가 올바른 순서로 초기화되도록 보장합니다. `depend(..)` 어트리뷰트를 사용하지 않으면 F2PY가 의존 관계를 자동으로 결정합니다. F2PY가 생성하는 의존 관계를 비활성화하려면 `depend()`를 사용하세요.

  F2PY가 처음에 생성한 의존 관계를 편집할 때는 관련된 다른 변수의 의존 관계를 깨뜨리지 않도록 주의하세요. 또 주의해야 할 것은 순환 의존성입니다. F2PY는 래퍼를 구성할 때 순환 의존성을 감지할 수 있으며, 발견하면 이를 알려 줍니다.

**`allocatable`**
  해당 변수는 Fortran 90 모듈 데이터로 정의된 Fortran 90 할당 가능 배열입니다.

**`external`**
  해당 인수는 사용자가 제공하는 함수입니다. 이 콜백 함수의 시그니처는 다음 방법으로 정의할 수 있습니다

  - `__user__` 모듈 블록에서 정의하거나,
  - `<other statements>` 블록에서 예시용(시그니처 파일이 실제 Fortran 코드라면 실제) 호출로 정의합니다.

  예를 들어 F2PY는 다음으로부터

  ```fortran
  external cb_sub, cb_fun
  integer n
  real a(n),r
  call cb_sub(a,n)
  r = cb_fun(4)
  ```

  다음 콜백 시그니처를 생성합니다.

  ```fortran
  subroutine cb_sub(a,n)
      real dimension(n) :: a
      integer optional,check(len(a)>=n),depend(a) :: n=len(a)
  end subroutine cb_sub
  function cb_fun(e_4_e) result (r)
      integer :: e_4_e
      real :: r
  end function cb_fun
  ```

  이에 대응하는 사용자 제공 Python 함수는 다음과 같습니다.

  ```python
  def cb_sub(a,[n]):
      ...
      return
  def cb_fun(e_4_e):
      ...
      return r
  ```

  `intent(callback)` 어트리뷰트도 참고하세요.

**`parameter`**
  해당 변수가 매개변수(parameter)이며 고정된 값을 가져야 함을 나타냅니다. F2PY는 매개변수가 나타나는 모든 곳을 해당 값으로 바꿉니다.

### 확장

#### F2PY 지시문

F2PY 지시문을 사용하면 F2PY 시그니처 파일의 구문을 Fortran 77/90 소스 코드에서 사용할 수 있습니다. 이 기능을 사용하면 중간 시그니처 파일 생성을 (거의) 완전히 건너뛰고 F2PY를 Fortran 소스 코드에 직접 적용할 수 있습니다.

F2PY 지시문의 형식은 다음과 같습니다:

```python
<comment char>f2py ...
```

여기서 고정 형식과 자유 형식 Fortran 코드에 허용되는 주석 문자는 각각 `cC*!#`과 `!`입니다. `<comment char>f2py` 뒤에 오는 모든 것은 컴파일러가 무시하지만, F2PY는 주석이 아닌 일반 Fortran 줄로 읽습니다.

참고

F2PY가 F2PY 지시문이 있는 줄을 찾으면, 먼저 지시문을 공백 5개로 바꾼 다음 그 줄을 다시 읽습니다.

고정 형식 Fortran 코드에서는 물론 `<comment char>`가 파일의 첫 번째 열에 있어야 합니다. 자유 형식 Fortran 코드에서는 F2PY 지시문이 파일의 어디에나 나타날 수 있습니다.

#### C 표현식

C 표현식은 시그니처 파일의 다음 부분에서 사용됩니다.

- 변수 초기화를 위한 `<init_expr>`
- `check` 어트리뷰트의 `<C-booleanexpr>`
- `dimension` 어트리뷰트의 `<arrayspec>`
- `callstatement` 문. 여기서는 C 여러 줄 블록도 사용할 수 있습니다.

C 표현식에는 다음이 들어갈 수 있습니다.

- 표준 C 구문
- `math.h`와 `Python.h`의 함수
- 주어진 의존 관계에 따라 미리 초기화되었을 인수 목록의 변수
- 다음 CPP 매크로:

  **`f2py_rank(<name>)`**
    배열 `<name>`의 랭크를 반환합니다.

  **`f2py_shape(<name>, <n>)`**
    배열 `<name>`의 `<n>`번째 차원을 반환합니다.

  **`f2py_len(<name>)`**
    배열 `<name>`의 길이를 반환합니다.

  **`f2py_size(<name>)`**
    배열 `<name>`의 크기를 반환합니다.

  **`f2py_itemsize(<name>)`**
    배열 `<name>`의 itemsize를 반환합니다.

  **`f2py_slen(<name>)`**
    문자열 `<name>`의 길이를 반환합니다.

배열 `<array name>`을 초기화하기 위해 F2PY는 모든 인덱스와 차원에 걸쳐 다음 의사 문을 실행하는 루프를 생성합니다:

```python
<array name>(_i[0],_i[1],...) = <init_expr>;
```

여기서 `_i[<i>]`는 `<i>`번째 인덱스 값을 가리키며 `0`부터 `shape(<array name>,<i>)-1`까지 진행합니다.

예를 들어 다음 시그니처로 생성된 함수 `myrange(n)`은

```python
subroutine myrange(a,n)
  fortranname        ! myrange is a dummy wrapper
  integer intent(in) :: n
  real*8 intent(c,out),dimension(n),depend(n) :: a = _i[0]
end subroutine myrange
```

`numpy.arange(n,dtype=float)`와 동등합니다.

경고

F2PY는 Fortran 코드를 스캔할 때 C 표현식 안의 문자도 소문자로 바꿀 수 있습니다(`--[no]-lower` 옵션 참고).

#### 여러 줄 블록

여러 줄 블록은 `'''`(작은따옴표 세 개)로 시작하여 *반드시* 그 이후의 어떤 줄에 있는 `'''`로 끝납니다. 여러 줄 블록은 .pyf 파일 안에서만 사용할 수 있습니다. 여러 줄 블록의 내용은 임의로 정할 수 있으며(`'''`를 포함할 수 없다는 점은 제외), 소문자 변환 같은 변환이 적용되지 않습니다.

현재 여러 줄 블록은 다음 구문에서 사용할 수 있습니다.

- `callstatement` 문의 C 표현식
- `callprotoargument` 문의 C 타입 지정
- `usercode` 문의 C 코드 블록
- `pymethoddef` 문의 C 배열 목록

- 문서화 문자열

### 확장 문자 선택자

F2PY는 시그니처 파일이나 F2PY 지시문 안에서 사용할 수 있도록 문자 선택자 지정을 다음과 같이 확장합니다:

```python
<extended-charselector> := <charselector>
                        | (f2py_len= <len>)
```

사용법은 [문자열](advanced/use_cases.md#character-strings)를 참고하세요.
