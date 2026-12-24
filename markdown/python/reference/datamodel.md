<!-- 원문: https://docs.python.org/3.15/reference/datamodel.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 3. 데이터 모델

## 3.1. 객체, 값, 형

*객체(Objects)*는 데이터에 대한 파이썬의 추상화입니다. 파이썬 프로그램의 모든 데이터는 객체나 객체 간의 관계로 표현됩니다. 코드조차도 객체로 표현됩니다.

모든 객체는 아이덴티티, 형, 값을 가집니다. 객체의 *아이덴티티*는 한 번 만들어진 후에는 절대 변하지 않습니다. 메모리상에서의 객체의 주소로 생각해도 좋습니다. [`is`](expressions.md#is) 연산자는 두 객체의 아이덴티티를 비교합니다. [`id()`](../builtins/functions.md#id "id") 함수는 아이덴티티를 나타내는 정수를 반환합니다.

CPython 의 경우, `id(x)` 는 `x` 가 저장된 메모리의 주소입니다.

객체의 형은 객체가 지원하는 연산들을 정의하고 (예를 들어, “길이를 갖고 있나?”) 그 형의 객체들이 가질 수 있는 가능한 값들을 정의합니다. [`type()`](../builtins/functions.md#type "type") 함수는 객체의 형(이것 역시 객체다)을 돌려줍니다. 아이덴티티와 마찬가지로, 객체의 *형 (type)* 역시 변경되지 않습니다. [[1]](#id20)

어떤 객체들의 *값* 은 변경할 수 있습니다. 값을 변경할 수 있는 객체들을 *가변(mutable)* 이라고 합니다. 일단 만들어진 후에 값을 변경할 수 없는 객체들을 *불변(immutable)* 이라고 합니다. (가변 객체에 대한 참조를 저장하고 있는 불변 컨테이너의 값은 가변 객체의 값이 변할 때 변경된다고 볼 수도 있습니다; 하지만 저장하고 있는 객체들의 집합이 바뀔 수 없으므로 컨테이너는 여전히 불변이라고 여겨집니다. 따라서 불변성은 엄밀하게는 변경 불가능한 값을 갖는 것과는 다릅니다. 좀 더 미묘합니다.) 객체의 가변성(mutability)은 그것의 형에 의해 결정됩니다; 예를 들어 숫자, 문자열, 튜플(tuple)은 불변이지만, 딕셔너리(dictionary) 와 리스트(list)는 가변입니다.

객체는 결코 명시적으로 파괴되지 않습니다; 더 참조되지 않을 때(unreachable) 가비지 수거(garbage collect)됩니다. 구현이 가비지 수거를 지연시키거나 아예 생략하는 것이 허락됩니다 — 아직 참조되는 객체들을 수거하지 않는 이상 가비지 수거가 어떤 식으로 구현되는지는 구현의 품질 문제입니다.

CPython 은 현재 참조 횟수 계산(reference-counting) 방식을 사용하는데, (선택 사항으로) 순환적으로 연결된 가비지의 지연된 감지가 추가됩니다. 이 방법으로 대부분 객체를 참조가 제거되자마자 수거할 수 있습니다. 하지만 순환 참조가 있는 가비지들을 수거한다는 보장은 없습니다. 순환적 가비지 수거의 제어에 관한 정보는 [`gc`](../library/gc.md#module-gc "gc: Interface to the cycle-detecting garbage collector.") 모듈 문서를 참조하면 됩니다. 다른 구현들은 다른 식으로 동작하고, CPython 도 변경될 수 있습니다. 참조가 제거될 때 즉각적으로 파이널리제이션(finalization)되는 것에 의존하지 말아야 합니다 (그래서 항상 파일을 명시적으로 닫아주어야 합니다).

구현이 제공하는 추적이나 디버깅 기능을 사용하면 평소라면 수거될 수 있는 객체가 계속 살아 있을 수 있음에 유의하세요. 또한 [`try`](compound_stmts.md#try)…[`except`](compound_stmts.md#except) 문으로 예외를 잡는 것도 객체를 계속 살아 있게 할 수 있습니다.

어떤 객체들은 열린 파일이나 창과 같은 “외부” 자원에 대한 참조를 포함합니다. 이 자원들은 객체가 가비지 수거될 때 해제되는 것으로 이해되지만, 가비지 수거가 반드시 일어난다고 보장되지는 않으므로, 그런 객체들은 외부 자원을 해제하는 명시적인 방법도 제공합니다. 보통 `close()` 메서드입니다. 프로그램에서는 그런 객체를 명시적으로 닫을 것을 강력히 권장합니다. [`try`](compound_stmts.md#try)…[`finally`](compound_stmts.md#finally) 문과 [`with`](compound_stmts.md#with) 문은 이렇게 하는 편리한 방법을 제공합니다.

어떤 객체들은 다른 객체에 대한 참조를 포함하고 있습니다. 이런 것들을 *컨테이너(container)* 라고 부릅니다. 튜플, 리스트, 딕셔너리등이 컨테이너의 예입니다. 이 참조들은 컨테이너의 값의 일부입니다. 대부분은, 우리가 컨테이너의 값을 논할 때는, 들어있는 객체들의 아이덴티티 보다는 값을 따집니다. 하지만, 컨테이너의 가변성에 대해 논할 때는 직접 가진 객체들의 아이덴티티만을 따집니다. 그래서, (튜플 같은) 불변 컨테이너가 가변 객체로의 참조를 하고 있다면, 그 가변 객체가 변경되면 컨테이너의 값도 변경됩니다.

형은 객체가 동작하는 거의 모든 면에 영향을 줍니다. 객체 아이덴티티의 중요성조차도 어떤 면에서는 영향을 받습니다. 불변형의 경우, 새 값을 계산하는 연산은 실제로는 형과 값이 같은 기존 객체에 대한 참조를 반환할 수 있지만, 가변 객체에서는 이것이 허용되지 않습니다. 예를 들어, `a = 1; b = 1` 다음에 *a*와 *b*는 구현에 따라 값이 1인 같은 객체를 가리킬 수도 있고 아닐 수도 있습니다. [`int`](../builtins/functions.md#int "int")가 불변형이라서 `1`에 대한 참조를 재사용할 수 있기 때문입니다. 이 동작은 사용하는 구현에 따라 다르므로 의존해서는 안 되지만, 객체 아이덴티티 검사를 사용할 때 알고 있어야 하는 사항입니다. 하지만 `c = []; d = []` 다음에 *c*와 *d*는 새로 만들어진 서로 다른 고유한 빈 리스트 두 개를 가리키는 것이 보장됩니다. (`e = f = []`는 *같은* 객체를 *e*와 *f* 모두에 대입함에 유의하세요.)

## 3.2. 표준형 계층

아래에 파이썬에 내장된 형들의 목록이 있습니다. (구현에 따라 C 나 자바나 다른 언어로 작성된) 확장 모듈들은 추가의 형을 정의할 수 있습니다. 파이썬의 미래 버전 역시 형 계층에 형을 더할 수 있는데 (예를 들어, 유리수, 효율적으로 저장된 정수 배열 등등), 표준 라이브러리를 통해 추가될 가능성이 더 크기는 합니다.

아래에 나오는 몇몇 형에 대한 설명은 ‘특수 어트리뷰트(special attribute)’ 를 나열하는 문단을 포함합니다. 이것들은 구현에 접근할 방법을 제공하는데, 일반적인 사용을 위한 것이 아닙니다. 정의는 앞으로 변경될 수 있습니다.

### 3.2.1. None

이 형은 하나의 값만을 갖습니다. 이 값을 갖는 하나의 객체가 존재합니다. 이 객체에는 내장된 이름 `None` 을 통해 접근합니다. 여러 가지 상황에서 값의 부재를 알리는 데 사용됩니다. 예를 들어, 명시적으로 뭔가를 돌려주지 않는 함수의 반환 값입니다. 논리값은 거짓입니다.

### 3.2.2. NotImplemented

이 형은 하나의 값만 가집니다. 이 값을 가지는 객체는 하나뿐입니다. 이 객체는 내장 이름 [`NotImplemented`](../builtins/constants.md#NotImplemented "NotImplemented")를 통해 접근합니다. 숫자 메서드와 풍부한 비교 메서드는 제공된 피연산자에 대한 연산을 구현하지 않으면 이 값을 반환해야 합니다. (그러면 인터프리터는 연산자에 따라 뒤집힌 연산이나 다른 대안을 시도합니다.) 이 값을 불리언 문맥에서 평가해서는 안 됩니다.

더 자세한 내용은 [산술 연산 구현](../library/numbers.md#implementing-the-arithmetic-operations) 을 참고하십시오.

버전 3.9에서 변경: 불리언 문맥에서 [`NotImplemented`](../builtins/constants.md#NotImplemented "NotImplemented")를 평가하는 것이 폐지되었습니다.

버전 3.14에서 변경: 불리언 문맥에서 [`NotImplemented`](../builtins/constants.md#NotImplemented "NotImplemented")를 평가하면 이제 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")가 발생합니다. 이전에는 [`True`](../builtins/constants.md#True "True")로 평가되었고, 파이썬 3.9부터는 [`DeprecationWarning`](../builtins/exceptions.md#DeprecationWarning "DeprecationWarning")을 냈습니다.

### 3.2.3. Ellipsis

이 형은 하나의 값만을 갖습니다. 이 값을 갖는 하나의 객체가 존재합니다. 이 객체에는 리터럴 `...` 이나 내장된 이름 `Ellipsis` 을 통해 접근합니다. 논리값은 참입니다.

### 3.2.4. [`numbers.Number`](../library/numbers.md#numbers.Number "numbers.Number")

이것들은 숫자 리터럴에 의해 만들어지고, 산술 연산과 내장 산술 함수들이 결과로 돌려줍니다. 숫자 객체는 불변입니다; 한 번 값이 만들어지면 절대 변하지 않습니다. 파이썬의 숫자는 당연히 수학적인 숫자들과 밀접하게 관련되어 있습니다, 하지만 컴퓨터의 숫자 표현상의 제약을 받고 있습니다.

[`__repr__()`](#object.__repr__ "object.__repr__")과 [`__str__()`](#object.__str__ "object.__str__")이 계산하는 숫자 클래스의 문자열 표현은 다음과 같은 성질을 가집니다:

- 클래스 생성자에 전달될 때 원래 숫자 값을 가진 객체를 생성하는 유효한 숫자 리터럴 입니다.
- 가능하면, 표현은 10진법입니다.
- 소수점 앞의 단일 0을 제외하고, 선행 0은 표시되지 않습니다.
- 소수점 뒤의 단일 0을 제외하고, 후행 0은 표시되지 않습니다.
- 부호는 숫자가 음수일 때만 표시됩니다.

파이썬은 정수, 부동 소수점 수, 복소수를 구분합니다:

#### 3.2.4.1. [`numbers.Integral`](../library/numbers.md#numbers.Integral "numbers.Integral")

이것들은 수학적인 정수 집합(양과 음)에 속하는 요소들을 나타냅니다.

참고

정수 표현 규칙은 음수가 포함된 시프트와 마스크 연산에 가장 의미 있는 해석을 제공하기 위한 것입니다.

두 가지 종류의 정수가 있습니다:

**정수 ([`int`](../builtins/functions.md#int "int"))**
  이것은 (가상) 메모리가 허락하는 한, 제약 없는 범위의 숫자를 표현합니다. 시프트(shift)와 마스크(mask) 연산이 목적일 때는 이진 표현이 가정되고, 음수는 일종의 2의 보수(2’s complement)로 표현되는데, 부호 비트가 왼쪽으로 무한히 확장된 것과 같은 효과를 줍니다.

**불린 ([`bool`](../builtins/functions.md#bool "bool"))**
  이것은 논리값 거짓과 참을 나타냅니다. `False` 와 `True` 두 객체만 불린 형 객체입니다. 불린 형은 int 형의 자식형(subtype)이고, 대부분 상황에서 각기 0과1처럼 동작합니다. 예외는 문자열로 변환되는 경우인데, 각기 문자열 `"False"` 와 `"True"` 가 반환됩니다.

#### 3.2.4.2. [`numbers.Real`](../library/numbers.md#numbers.Real "numbers.Real") ([`float`](../builtins/functions.md#float "float"))

기계 수준의 배정밀도 부동 소수점 수를 나타냅니다. 허용되는 범위와 오버플로 처리는 하부 기계의 아키텍처(그리고 C나 Java 구현)에 달려 있습니다. 파이썬은 단정밀도 부동 소수점 수를 지원하지 않습니다. 단정밀도를 사용하는 이유는 보통 프로세서와 메모리 사용량을 절약하기 위한 것이지만, 이 절약은 파이썬에서 객체를 사용하는 오버헤드에 비하면 미미하므로, 두 종류의 부동 소수점 수로 언어를 복잡하게 만들 이유가 없습니다.

#### 3.2.4.3. [`numbers.Complex`](../library/numbers.md#numbers.Complex "numbers.Complex") ([`complex`](../builtins/functions.md#complex "complex"))

기계 수준의 배정밀도 부동 소수점 수의 쌍으로 복소수를 나타냅니다. 부동 소수점 수와 똑같은 주의 사항이 적용됩니다. 복소수 `z`의 실수부와 허수부는 읽기 전용 어트리뷰트 `z.real`과 `z.imag`로 얻을 수 있습니다.

### 3.2.5. 시퀀스들

음이 아닌 정수로 인덱싱되는 유한한 순서 있는 집합을 나타냅니다. 내장 함수 [`len()`](../builtins/functions.md#len "len")은 시퀀스의 항목 수를 반환합니다. 시퀀스의 길이가 *n*일 때, 인덱스 집합은 숫자 0, 1, …, *n*-1을 포함합니다. 시퀀스 *a*의 항목 *i*는 `a[i]`로 선택합니다. 내장 시퀀스를 포함한 일부 시퀀스는 음수 서브스크립트에 시퀀스의 길이를 더해서 해석합니다. 예를 들어, `a[-2]`는 `a[n-2]`와 같고, 길이가 `n`인 시퀀스 a의 끝에서 두 번째 항목입니다.

결괏값은 시퀀스의 항목 수보다 작은 음이 아닌 정수여야 합니다. 그렇지 않으면 [`IndexError`](../builtins/exceptions.md#IndexError "IndexError")가 발생합니다.

시퀀스는 슬라이싱도 지원합니다. `a[start:stop]`은 *start* `<=` *k* `<` *stop*을 만족하는 인덱스 *k*를 가진 모든 항목을 선택합니다. 표현식으로 사용될 때, 슬라이스는 같은 형의 시퀀스입니다. 음수 서브스크립트에 대한 위의 설명은 음수 슬라이스 위치에도 적용됩니다. 슬라이스 위치가 0보다 작거나 시퀀스의 길이보다 커도 에러가 발생하지 않음에 유의하세요.

*start*가 없거나 [`None`](../builtins/constants.md#None "None")이면, 슬라이싱은 *start*가 0인 것처럼 동작합니다. *stop*이 없거나 `None`이면, 슬라이싱은 *stop*이 시퀀스의 길이와 같은 것처럼 동작합니다.

어떤 시퀀스는 세 번째 “스텝(step)” 매개변수를 사용하는 “확장 슬라이싱(extended slicing)”도 지원합니다: `a[i:j:k]` 는 `x = i + n*k`, *n* `>=` `0`, *i* `<=` *x* `<` *j* 를 만족하는 모든 항목 *x* 를 선택합니다.

시퀀스는 불변성에 따라 구분됩니다

#### 3.2.5.1. 불변 시퀀스

불변 시퀀스 형의 객체는 일단 만들어진 후에는 변경될 수 없습니다. (만약 다른 객체로의 참조를 포함하면, 그 객체는 가변일 수 있고, 변경될 수 있습니다; 하지만, 불변 객체로부터 참조되는 객체의 집합 자체는 변경될 수 없습니다.)

다음과 같은 형들은 불변 시퀀스입니다:

**문자열(Strings)**
  문자열([`str`](../builtins/stdtypes.md#str "str"))은 *문자(characters)*, 더 형식적으로는 *유니코드 코드 포인트*를 나타내는 값들의 시퀀스입니다. 문자열에서는 `0`에서 `0x10FFFF` 범위의 모든 코드 포인트를 표현할 수 있습니다.

  파이썬에는 전용 *문자* 형이 없습니다. 대신 문자열의 모든 코드 포인트는 길이가 `1`인 문자열 객체로 표현됩니다.

  내장 함수 [`ord()`](../builtins/functions.md#ord "ord")는 코드 포인트를 문자열 형태에서 `0`에서 `0x10FFFF` 범위의 정수로 변환합니다. [`chr()`](../builtins/functions.md#chr "chr")은 `0`에서 `0x10FFFF` 범위의 정수를 해당하는 길이 `1`의 문자열 객체로 변환합니다. [`str.encode()`](../builtins/stdtypes.md#str.encode "str.encode")는 주어진 텍스트 인코딩을 사용하여 [`str`](../builtins/stdtypes.md#str "str")을 [`bytes`](../builtins/stdtypes.md#bytes "bytes")로 변환하는 데 사용할 수 있고, [`bytes.decode()`](../builtins/stdtypes.md#bytes.decode "bytes.decode")는 그 반대의 일을 하는 데 사용할 수 있습니다.

**튜플(Tuples)**
  [`tuple`](../builtins/stdtypes.md#tuple "tuple")의 항목은 임의의 파이썬 객체입니다. 두 개 이상의 항목으로 구성되는 튜플은 표현식을 쉼표로 구분한 목록으로 만들어집니다. 하나의 항목으로 구성된 튜플(‘싱글톤’)은 표현식에 쉼표를 붙여서 만들 수 있습니다 (괄호는 표현식을 묶는 데 사용할 수 있어야 하므로, 표현식만으로는 튜플이 만들어지지 않습니다). 빈 튜플은 빈 괄호 쌍으로 만들 수 있습니다.

**바이트열(Bytes)**
  [`bytes`](../builtins/stdtypes.md#bytes "bytes") 객체는 불변 배열입니다. 항목은 8비트 바이트이고, 0 <= x < 256 범위의 정수로 표현됩니다. 바이트열 리터럴(`b'abc'` 같은)과 내장 [`bytes()`](../builtins/stdtypes.md#bytes "bytes") 생성자를 사용해서 바이트열 객체를 만들 수 있습니다. 또한, 바이트열 객체는 [`decode()`](../builtins/stdtypes.md#bytes.decode "bytes.decode") 메서드를 통해 문자열로 디코딩할 수 있습니다.

#### 3.2.5.2. 가변 시퀀스

가변 시퀀스는 만들어진 후에 변경될 수 있습니다. 서브스크립션(subscription)과 슬라이싱은 대입문과 [`del`](simple_stmts.md#del) (삭제) 문의 대상으로 사용될 수 있습니다.

참고

[`collections`](../library/collections.md#module-collections "collections: Container datatypes")와 [`array`](../library/array.md#module-array "array: Space efficient arrays of uniformly typed numeric values.") 모듈은 가변 시퀀스 형의 추가적인 예를 제공합니다.

현재 두 개의 내장 가변 시퀀스형이 있습니다:

**리스트(Lists)**
  리스트의 항목은 임의의 파이썬 객체입니다. 리스트는 콤마로 분리된 표현식을 대괄호 안에 넣어서 만들 수 있습니다. (길이 0이나 1의 리스트를 만드는데 별도의 규칙이 필요 없습니다.)

**바이트 배열(Byte Arrays)**
  바이트 배열(bytearray) 객체는 가변 배열입니다. 내장 [`bytearray()`](../builtins/stdtypes.md#bytearray "bytearray") 생성자로 만들어집니다. 가변이라는 것(그래서 해싱 불가능하다는 것)을 제외하고, 바이트 배열은 불변 바이트열( [`bytes`](../builtins/stdtypes.md#bytes "bytes")) 객체와 같은 인터페이스와 기능을 제공합니다.

### 3.2.6. 집합 형들(Set types)

이것들은 중복 없는 불변 객체들의 순서 없고 유한한 집합을 나타냅니다. 인덱싱할 수 없습니다. 하지만 이터레이트할 수 있고, 내장 함수 [`len()`](../builtins/functions.md#len "len") 은 집합 안에 있는 항목들의 개수를 돌려줍니다. 집합의 일반적인 용도는 빠른 멤버십 검사(fast membership testing), 시퀀스에서 중복된 항목 제거, 교집합(intersection), 합집합(union), 차집합(difference), 대칭차집합(symmetric difference)과 같은 집합 연산을 계산하는 것입니다.

집합의 원소들에는 딕셔너리 키와 같은 불변성 규칙이 적용됩니다. 숫자 형의 경우는 숫자 비교에 관한 일반 원칙이 적용된다는 점에 주의해야 합니다: 만약 두 숫자가 같다고 비교되면(예를 들어, `1` 과 `1.0`), 그중 하나만 집합에 들어갈 수 있습니다.

현재 두 개의 내장 집합 형이 있습니다:

**집합(Sets)**
  이것들은 가변 집합을 나타냅니다. 내장 [`set()`](../builtins/stdtypes.md#set "set") 생성자로 만들 수 있고, [`add()`](../builtins/stdtypes.md#set.add "set.add") 같은 메서드들을 사용해서 나중에 수정할 수 있습니다.

**불변 집합(Frozen sets)**
  이것들은 불변 집합을 나타냅니다. 내장 [`frozenset()`](../builtins/stdtypes.md#frozenset "frozenset") 생성자로 만들 수 있습니다. 불변 집합(frozenset)은 불변이고 [해시 가능](../glossary.md#term-hashable) 하므로, 다른 집합의 원소나, 딕셔너리의 키로 사용될 수 있습니다.

### 3.2.7. 매핑(Mappings)

이것들은 임의의 인덱스 집합으로 인덱싱되는 객체들의 유한한 집합을 나타냅니다. 인덱스 표기법(subscript notation) `a[k]` 는 매핑 `a` 에서 `k` 로 인덱스 되는 항목을 선택합니다; 이것은 표현식에 사용될 수도 있고, 대입이나 [`del`](simple_stmts.md#del) 문장의 대상이 될 수도 있습니다. 내장 함수 [`len()`](../builtins/functions.md#len "len") 은 매핑에 포함된 항목들의 개수를 돌려줍니다.

두 가지 내장 매핑 형이 있습니다:

#### 3.2.7.1. 딕셔너리(Dictionaries)

이것들은 거의 임의의 인덱스 집합으로 인덱싱되는 객체들의 유한한 집합을 나타냅니다. 키로 사용할 수 없는 것들은 리스트, 딕셔너리나 그 외의 가변형 중에서 아이덴티티가 아니라 값으로 비교되는 것들뿐입니다. 딕셔너리의 효율적인 구현이, 키의 해시값이 도중에 변경되지 않고 계속 같은 값으로 유지되도록 요구하고 있기 때문입니다. 키로 사용되는 숫자 형의 경우는 숫자 비교에 관한 일반 원칙이 적용됩니다: 만약 두 숫자가 같다고 비교되면(예를 들어, `1` 과 `1.0`), 둘 다 같은 딕셔너리 항목을 인덱싱하는데 사용될 수 있습니다.

딕셔너리는 삽입 순서를 유지합니다, 키가 딕셔너리에 순차적으로 추가된 순서와 같은 순서로 생성됨을 뜻합니다. 기존 키를 교체해도 순서는 변경되지 않지만, 키를 제거했다가 다시 삽입하면 이전 위치를 유지하는 대신 끝에 추가됩니다.

딕셔너리는 가변입니다. `{}` 표기법으로 만들 수 있습니다 ([딕셔너리 디스플레이](expressions.md#dict) 섹션을 참조하세요).

확장 모듈 [`dbm.ndbm`](../library/dbm.md#module-dbm.ndbm "dbm.ndbm: The New Database Manager") 과 [`dbm.gnu`](../library/dbm.md#module-dbm.gnu "dbm.gnu: GNU database manager") 는 추가의 매핑 형을 제공하는데, [`collections`](../library/collections.md#module-collections "collections: Container datatypes") 모듈 역시 마찬가지입니다.

버전 3.7에서 변경: 딕셔너리는 3.6 이전의 파이썬 버전에서 삽입 순서를 유지하지 않았습니다. CPython 3.6에서, 삽입 순서가 유지되었지만, 그 시점에는 언어 보증이 아니라 구현 세부 사항으로 간주하였습니다.

#### 3.2.7.2. 고정 딕셔너리

불변 딕셔너리를 나타냅니다. 내장 [`frozendict()`](../builtins/stdtypes.md#frozendict "frozendict") 생성자로 만들어집니다. frozendict는 모든 키와 값이 해시 가능하면 [해시 가능](../glossary.md#term-hashable)하며, 이 경우 집합의 원소나 다른 매핑의 키로 사용할 수 있습니다. `frozendict`는 [`dict`](../builtins/stdtypes.md#dict "dict")의 서브 클래스가 아니며, [`object`](../builtins/functions.md#object "object")를 직접 상속합니다.

버전 3.15에 추가.

### 3.2.8. 콜러블(Callable types)

이것들은 함수 호출 연산([호출](expressions.md#calls) 섹션 참고)이 적용될 수 있는 형들입니다:

#### 3.2.8.1. 사용자 정의 함수

사용자 정의 함수 객체는 함수 정의를 통해 만들어집니다 ([함수 정의](compound_stmts.md#function) 섹션 참고). 함수의 형식 매개변수(formal parameter) 목록과 같은 개수의 항목을 포함하는 인자(argument) 목록으로 호출되어야 합니다.

##### 3.2.8.1.1. 특수 읽기 전용 어트리뷰트

| 어트리뷰트 | 의미 |
| --- | --- |
| **function.__builtins__** | 함수의 builtins 이름 공간을 담고 있는 [`딕셔너리`](../builtins/stdtypes.md#dict "dict")에 대한 참조.  버전 3.10에 추가. |
| **function.__globals__** | 함수의 [전역 변수](executionmodel.md#naming), 즉 함수가 정의된 모듈의 전역 이름 공간을 담고 있는 [`딕셔너리`](../builtins/stdtypes.md#dict "dict")에 대한 참조. |
| **function.__closure__** | `None` 또는 함수의 [`코드 객체`](#function.__code__ "function.__code__")의 [`co_freevars`](#codeobject.co_freevars "codeobject.co_freevars") 어트리뷰트에 지정된 이름들에 대한 연결을 포함하는 셀들의 [`tuple`](../builtins/stdtypes.md#tuple "tuple").  셀 객체는 `cell_contents` 어트리뷰트를 가지고 있습니다. 셀의 값을 읽을 뿐만 아니라 값을 설정하는 데도 사용할 수 있습니다. |

##### 3.2.8.1.2. 특수 쓰기 가능한 어트리뷰트

이 어트리뷰트 대부분은 대입되는 값의 형을 검사합니다:

| 어트리뷰트 | 의미 |
| --- | --- |
| **function.__doc__** | 함수의 설명 문자열, 또는 없는 경우 `None`. |
| **function.__name__** | 함수의 이름. 참고: [`__name__ 어트리뷰트`](../builtins/stdtypes.md#definition.__name__ "definition.__name__"). |
| **function.__qualname__** | 함수의 [정규화된 이름](../glossary.md#term-qualified-name). 참고: [`__qualname__ 어트리뷰트`](../builtins/stdtypes.md#definition.__qualname__ "definition.__qualname__").  버전 3.3에 추가. |
| **function.__module__** | 함수가 정의된 모듈의 이름 또는 (없는 경우) `None` |
| **function.__defaults__** | 기본값이 있는 매개변수의 기본 [매개변수](../glossary.md#term-parameter) 값을 담은 [`tuple`](../builtins/stdtypes.md#tuple "tuple"), 또는 기본값이 있는 매개변수가 없으면 `None`. |
| **function.__code__** | 컴파일된 함수의 바디를 나타내는 [코드 객체](#code-objects). |
| **function.__dict__** | 임의의 함수 어트리뷰트를 지원하는 이름 공간. 참고: [`__dict__ 어트리뷰트`](#object.__dict__ "object.__dict__"). |
| **function.__annotations__** | [매개변수](../glossary.md#term-parameter)의 어노테이션을 담은 [`딕셔너리`](../builtins/stdtypes.md#dict "dict"). 딕셔너리의 키는 매개변수 이름이고, 반환 어노테이션이 제공되면 `'return'`이 이를 위한 키입니다. 참고: [`object.__annotations__`](#object.__annotations__ "object.__annotations__").  버전 3.14에서 변경: 어노테이션은 이제 [지연 평가됩니다](executionmodel.md#lazy-evaluation). [**PEP 649**](https://peps.python.org/pep-0649/)를 참조하세요. |
| **function.__annotate__** | 이 함수의 [어노테이트 함수](../glossary.md#term-annotate-function), 또는 함수에 어노테이션이 없으면 `None`. [`object.__annotate__`](#object.__annotate__ "object.__annotate__")를 참조하세요.  버전 3.14에 추가. |
| **function.__kwdefaults__** | 키워드 전용 [매개변수](../glossary.md#term-parameter)의 기본값을 담은 [`딕셔너리`](../builtins/stdtypes.md#dict "dict"). |
| **function.__type_params__** | [제네릭 함수](compound_stmts.md#generic-functions)의 [형 매개변수](compound_stmts.md#type-params)를 담은 [`tuple`](../builtins/stdtypes.md#tuple "tuple").  버전 3.12에 추가. |

함수 객체는 임의의 어트리뷰트를 읽고 쓰는 것도 지원합니다. 예를 들어 함수에 메타데이터를 첨부하는 데 사용할 수 있습니다. 이런 어트리뷰트를 읽고 쓰는 데에는 일반적인 어트리뷰트 점 표기법을 사용합니다.

CPython의 현재 구현은 사용자 정의 함수에서만 함수 어트리뷰트를 지원합니다. [내장 함수](#builtin-functions)의 함수 어트리뷰트는 미래에 지원될 수도 있습니다.

함수 정의에 대한 추가적인 정보를 함수의 [코드 객체](#code-objects)([`__code__`](#function.__code__ "function.__code__") 어트리뷰트를 통해 접근할 수 있습니다)에서 얻을 수 있습니다.

#### 3.2.8.2. 인스턴스 메서드(Instance methods)

인스턴스 메서드는 클래스, 클래스 인스턴스와 모든 콜러블 객체 (보통 사용자 정의 함수)을 결합합니다.

특수 읽기 전용 어트리뷰트:

|  |  |
| --- | --- |
| **method.__self__** | 메서드가 [결합](#method-binding)된 클래스 인스턴스 객체를 가리킵니다 |
| **method.__func__** | 원래의 [함수 객체](#user-defined-funcs)를 가리킵니다 |
| **method.__doc__** | 메서드의 설명 문자열 ([`method.__func__.__doc__`](#function.__doc__ "function.__doc__")과 같습니다). 원래 함수에 독스트링이 있으면 [`문자열`](../builtins/stdtypes.md#str "str")이고, 그렇지 않으면 `None`입니다. |
| **method.__name__** | 메서드의 이름 ([`method.__func__.__name__`](#function.__name__ "function.__name__")과 같습니다) |
| **method.__module__** | 메서드가 정의된 모듈의 이름, 또는 없는 경우 `None`. |

메서드는 하부 [함수 객체](#user-defined-funcs)의 임의의 함수 어트리뷰트에 접근하는 것도 지원합니다 (하지만 설정은 지원하지 않습니다).

사용자 정의 메서드 객체는 클래스의 어트리뷰트를 (아마도 그 클래스의 인스턴스를 통해) 얻을 때 그 어트리뷰트가 사용자 정의 [함수 객체](#user-defined-funcs)이거나 [`classmethod`](../builtins/functions.md#classmethod "classmethod") 객체이면 만들어질 수 있습니다.

클래스의 인스턴스 중 하나를 통해 클래스에서 사용자 정의 [함수 객체](#user-defined-funcs)를 조회해서 인스턴스 메서드 객체가 만들어질 때, 그 [`__self__`](#method.__self__ "method.__self__") 어트리뷰트는 그 인스턴스이고, 메서드 객체는 *결합하였다(bound)*고 말합니다. 새 메서드의 [`__func__`](#method.__func__ "method.__func__") 어트리뷰트는 원래의 함수 객체입니다.

클래스나 인스턴스에서 [`classmethod`](../builtins/functions.md#classmethod "classmethod") 객체를 조회해서 인스턴스 메서드 객체가 만들어질 때, 그 [`__self__`](#method.__self__ "method.__self__") 어트리뷰트는 클래스 자신이고, [`__func__`](#method.__func__ "method.__func__") 어트리뷰트는 클래스 메서드의 하부 함수 객체입니다.

인스턴스 메서드 객체가 호출될 때, 하부 함수([`__func__`](#method.__func__ "method.__func__"))가 호출되는데, 인자 목록의 앞에 클래스 인스턴스([`__self__`](#method.__self__ "method.__self__"))가 삽입됩니다. 예를 들어, `C`가 함수 `f()`의 정의를 포함하는 클래스이고 `x`가 `C`의 인스턴스일 때, `x.f(1)`을 호출하는 것은 `C.f(x, 1)`을 호출하는 것과 동등합니다.

인스턴스 메서드 객체가 [`classmethod`](../builtins/functions.md#classmethod "classmethod") 객체에서 파생되었으면, [`__self__`](#method.__self__ "method.__self__")에 저장된 “클래스 인스턴스”는 실제로는 클래스 자신입니다. 그래서 `x.f(1)`이나 `C.f(1)`을 호출하는 것은 모두 `f(C,1)`을 호출하는 것과 동등합니다. 여기서 `f`는 하부 함수입니다.

클래스 인스턴스의 어트리뷰트인 사용자 정의 함수는 결합한 메서드로 변환되지 않는다는 점이 중요합니다. 이 변환은 함수가 클래스의 어트리뷰트일 때*만* 일어납니다.

#### 3.2.8.3. 제너레이터 함수(Generator functions)

[`yield`](simple_stmts.md#yield) 표현식([일드 표현식(Yield expressions)](expressions.md#yieldexpr) 섹션을 참조하세요)을 포함하는 함수나 메서드를 *제너레이터 함수(generator function)*라고 합니다. 이런 함수를 호출하면 항상 [이터레이터](../glossary.md#term-iterator) 객체를 반환하는데, 이것으로 함수의 바디를 실행할 수 있습니다. 이터레이터의 [`iterator.__next__()`](../builtins/stdtypes.md#iterator.__next__ "iterator.__next__") 메서드를 호출하면 함수가 `yield` 표현식으로 값을 제공할 때까지 실행됩니다. 함수가 [`return`](simple_stmts.md#return) 문을 실행하거나 끝에 도달하면, [`StopIteration`](../builtins/exceptions.md#StopIteration "StopIteration") 예외가 발생하고 이터레이터는 반환할 값 집합의 끝에 도달한 것입니다.

#### 3.2.8.4. 코루틴 함수(Coroutine functions)

[`async def`](compound_stmts.md#async-def) 를 사용해서 정의되는 함수나 메서드를 *코루틴 함수 (coroutine function)* 라고 부릅니다. 이런 함수를 호출하면 [코루틴](../glossary.md#term-coroutine) 객체를 돌려줍니다. [`await`](expressions.md#await) 표현식을 비롯해, [`async with`](compound_stmts.md#async-with) 와 [`async for`](compound_stmts.md#async-for) 문을 사용할 수 있습니다. [코루틴 객체(Coroutine Objects)](#coroutine-objects) 섹션을 참조하십시오.

#### 3.2.8.5. 비동기 제너레이터 함수(Asynchronous generator functions)

[`async def`](compound_stmts.md#async-def)를 사용해서 정의되고 [`yield`](simple_stmts.md#yield) 표현식을 포함하는 함수나 메서드를 *비동기 제너레이터 함수(asynchronous generator function)*라고 합니다. 이런 함수를 호출하면 [비동기 이터레이터](../glossary.md#term-asynchronous-iterator) 객체를 반환하는데, [`async for`](compound_stmts.md#async-for) 문에서 함수의 바디를 실행하는 데 사용할 수 있습니다.

비동기 이터레이터의 [`aiterator.__anext__`](#object.__anext__ "object.__anext__") 메서드를 호출하면 [어웨이터블](../glossary.md#term-awaitable)을 반환하는데, 이를 어웨이트하면 [`yield`](simple_stmts.md#yield) 표현식으로 값을 제공할 때까지 실행됩니다. 함수가 빈 [`return`](simple_stmts.md#return) 문을 실행하거나 끝에 도달하면, [`StopAsyncIteration`](../builtins/exceptions.md#StopAsyncIteration "StopAsyncIteration") 예외가 발생하고 비동기 이터레이터는 산출할 값 집합의 끝에 도달한 것입니다.

#### 3.2.8.6. 내장 함수(Built-in functions)

내장 함수 객체는 C 함수를 감싸는 래퍼입니다. 내장 함수의 예로는 [`len()`](../builtins/functions.md#len "len")과 [`math.sin()`](../library/math.md#math.sin "math.sin")([`math`](../library/math.md#module-math "math: Mathematical functions (sin() etc.).")는 표준 내장 모듈입니다)이 있습니다. 인자의 개수와 형은 C 함수가 결정합니다. 특수 읽기 전용 어트리뷰트:

- `__doc__`은 함수의 설명 문자열이고, 없는 경우 `None`입니다. [`function.__doc__`](#function.__doc__ "function.__doc__")을 참조하세요.
- `__name__`은 함수의 이름입니다. [`function.__name__`](#function.__name__ "function.__name__")을 참조하세요.
- `__self__`는 함수가 정의된 모듈 객체이고, 없는 경우 `None`입니다.
- `__module__`은 함수가 정의된 모듈의 이름이고, 없는 경우 `None`입니다. [`function.__module__`](#function.__module__ "function.__module__")을 참조하세요.

#### 3.2.8.7. 내장 메서드(Built-in methods)

이것은 사실 내장 함수의 다른 모습인데, 이번에는 묵시적인 추가 인자로 C 함수에 전달되는 객체를 포함합니다. *alist*가 리스트 객체라고 할 때, 내장 메서드의 예는 `alist.append()`입니다. 이 경우, 특수 읽기 전용 어트리뷰트 `__self__`는 *alist*가 가리키는 객체로 설정됩니다. (이 어트리뷰트의 의미는 [`다른 인스턴스 메서드`](#method.__self__ "method.__self__")의 경우와 같습니다.)

#### 3.2.8.8. 클래스(Classes)

클래스는 콜러블입니다. 이 객체는 보통 자신의 새 인스턴스를 만드는 팩토리로 동작하지만, [`__new__()`](#object.__new__ "object.__new__")를 재정의하는 클래스 형에서는 달라질 수 있습니다. 호출의 인자는 `__new__()`로 전달되고, 일반적인 경우 새 인스턴스를 초기화하기 위해 [`__init__()`](#object.__init__ "object.__init__")으로도 전달됩니다.

#### 3.2.8.9. 클래스 인스턴스(Class Instances)

클래스에 [`__call__()`](#object.__call__ "object.__call__") 메서드를 정의하면 임의의 클래스의 인스턴스를 콜러블로 만들 수 있습니다.

### 3.2.9. 모듈(Modules)

모듈은 파이썬 코드의 기본적인 조직화 단위이고, [`import`](simple_stmts.md#import) 문이나 [`importlib.import_module()`](../library/importlib.md#importlib.import_module "importlib.import_module")과 내장 [`__import__()`](../builtins/functions.md#import__ "__import__") 같은 함수를 호출해서 구동되는 [임포트 시스템](import.md#importsystem)에 의해 만들어집니다. 모듈 객체는 [`딕셔너리`](../builtins/stdtypes.md#dict "dict") 객체로 구현된 이름 공간을 가집니다 (이 딕셔너리는 모듈에서 정의된 함수의 [`__globals__`](#function.__globals__ "function.__globals__") 어트리뷰트가 참조하는 딕셔너리입니다). 어트리뷰트 참조는 이 딕셔너리에 대한 조회로 변환됩니다. 예를 들어, `m.x`는 `m.__dict__["x"]`와 동등합니다. 모듈 객체는 모듈을 초기화하는 데 사용된 코드 객체를 포함하지 않습니다 (일단 초기화가 끝나면 필요 없기 때문입니다).

어트리뷰트 대입은 모듈의 이름 공간 딕셔너리를 갱신합니다. 예를 들어, `m.x = 1` 은 `m.__dict__["x"] = 1` 과 같습니다.

#### 3.2.9.1. 모듈 객체의 임포트 관련 어트리뷰트

모듈 객체는 [임포트 시스템](import.md#importsystem)과 관련된 다음과 같은 어트리뷰트를 가집니다. 임포트 시스템과 연관된 장치를 사용해서 모듈이 만들어질 때, 이 어트리뷰트들은 [로더](../glossary.md#term-loader)가 모듈을 실행하고 로드하기 전에 모듈의 [스펙](../glossary.md#term-module-spec)을 바탕으로 채워집니다.

임포트 시스템을 사용하지 않고 동적으로 모듈을 만들려면 [`importlib.util.module_from_spec()`](../library/importlib.md#importlib.util.module_from_spec "importlib.util.module_from_spec")을 사용할 것을 권장합니다. 이 함수는 임포트가 제어하는 여러 어트리뷰트를 적절한 값으로 설정합니다. [`types.ModuleType`](../library/types.md#types.ModuleType "types.ModuleType") 생성자를 사용해서 직접 모듈을 만들 수도 있지만, 이 방법을 쓰면 모듈 객체를 만든 후에 대부분의 어트리뷰트를 직접 설정해야 하므로 실수하기 더 쉽습니다.

조심

[`__name__`](#module.__name__ "module.__name__")을 제외하고, 이 하위 섹션에 나열된 다른 개별 어트리뷰트 대신 [`__spec__`](#module.__spec__ "module.__spec__")과 그 어트리뷰트에 의존할 것을 **강력히** 권장합니다. `__spec__`의 어트리뷰트를 갱신해도 모듈 자체의 해당 어트리뷰트는 갱신되지 않음에 유의하세요:

```pycon
>>> import typing
>>> typing.__name__, typing.__spec__.name
('typing', 'typing')
>>> typing.__spec__.name = 'spelling'
>>> typing.__name__, typing.__spec__.name
('typing', 'spelling')
>>> typing.__name__ = 'keyboard_smashing'
>>> typing.__name__, typing.__spec__.name
('keyboard_smashing', 'spelling')
```

**module.__name__**
  임포트 시스템에서 모듈을 고유하게 식별하는 데 사용되는 이름. 직접 실행되는 모듈의 경우 `"__main__"`으로 설정됩니다.

  이 어트리뷰트는 모듈의 완전히 정규화된 이름으로 설정되어야 합니다. [`module.__spec__.name`](../library/importlib.md#importlib.machinery.ModuleSpec.name "importlib.machinery.ModuleSpec.name")의 값과 일치할 것으로 기대됩니다.

**module.__spec__**
  모듈의 임포트 시스템 관련 상태에 대한 기록.

  모듈을 임포트할 때 사용된 [`모듈 스펙`](../library/importlib.md#importlib.machinery.ModuleSpec "importlib.machinery.ModuleSpec")으로 설정됩니다. 더 자세한 내용은 [모듈 스펙](import.md#module-specs)를 참조하세요.

  버전 3.4에 추가.

**module.__package__**
  모듈이 속한 [패키지](../glossary.md#term-package).

  모듈이 최상위이면(즉, 특정 패키지의 일부가 아니면) 이 어트리뷰트는 `''`(빈 문자열)로 설정되어야 합니다. 그렇지 않으면, 모듈이 속한 패키지의 이름으로 설정되어야 합니다 (모듈 자체가 패키지이면 [`module.__name__`](#module.__name__ "module.__name__")과 같을 수 있습니다). 더 자세한 내용은 [**PEP 366**](https://peps.python.org/pep-0366/)을 참조하세요.

  이 어트리뷰트는 메인 모듈의 명시적 상대 임포트를 계산하기 위해 [`__name__`](#module.__name__ "module.__name__") 대신 사용됩니다. [`types.ModuleType`](../library/types.md#types.ModuleType "types.ModuleType") 생성자를 사용해서 동적으로 만들어진 모듈에서는 기본값이 `None`입니다. 이 어트리뷰트가 [`str`](../builtins/stdtypes.md#str "str")로 설정되도록 하려면 대신 [`importlib.util.module_from_spec()`](../library/importlib.md#importlib.util.module_from_spec "importlib.util.module_from_spec")을 사용하세요.

  `module.__package__` 대신 [`module.__spec__.parent`](../library/importlib.md#importlib.machinery.ModuleSpec.parent "importlib.machinery.ModuleSpec.parent")를 사용할 것을 **강력히** 권장합니다. [`__package__`](#module.__package__ "module.__package__")는 이제 `__spec__.parent`가 설정되지 않은 경우의 대안으로만 사용되며, 이 대안 경로는 폐지되었습니다.

  버전 3.4에서 변경: 이 어트리뷰트는 이제 [`types.ModuleType`](../library/types.md#types.ModuleType "types.ModuleType") 생성자를 사용해서 동적으로 만들어진 모듈에서 기본값이 `None`입니다. 이전에는 이 어트리뷰트가 선택적이었습니다.

  버전 3.6에서 변경: `__package__`의 값은 [`__spec__.parent`](../library/importlib.md#importlib.machinery.ModuleSpec.parent "importlib.machinery.ModuleSpec.parent")와 같을 것으로 기대됩니다. [`__package__`](#module.__package__ "module.__package__")는 이제 `__spec__.parent`가 정의되지 않은 경우 임포트 결정 중의 대안으로만 사용됩니다.

  버전 3.10에서 변경: 임포트 결정이 [`__spec__.parent`](../library/importlib.md#importlib.machinery.ModuleSpec.parent "importlib.machinery.ModuleSpec.parent") 대신 `__package__`를 대안으로 사용하면 [`ImportWarning`](../builtins/exceptions.md#ImportWarning "ImportWarning")이 발생합니다.

  버전 3.12에서 변경: 임포트 결정 중에 `__package__`를 대안으로 사용하면 [`ImportWarning`](../builtins/exceptions.md#ImportWarning "ImportWarning") 대신 [`DeprecationWarning`](../builtins/exceptions.md#DeprecationWarning "DeprecationWarning")이 발생합니다.

  Deprecated since version 3.13, removed in version 3.15: `__package__`는 더는 임포트 시스템이나 표준 라이브러리에 의해 설정되거나 고려되지 않을 것입니다.

**module.__loader__**
  임포트 장치가 모듈을 로드하는 데 사용한 [로더](../glossary.md#term-loader) 객체.

  이 어트리뷰트는 주로 인트로스펙션에 유용하지만, 로더에 연관된 데이터를 얻는 것과 같은 추가적인 로더별 기능에도 사용할 수 있습니다.

  `__loader__`는 [`types.ModuleType`](../library/types.md#types.ModuleType "types.ModuleType") 생성자를 사용해서 동적으로 만들어진 모듈에서 기본값이 `None`입니다. 이 어트리뷰트가 [로더](../glossary.md#term-loader) 객체로 설정되도록 하려면 대신 [`importlib.util.module_from_spec()`](../library/importlib.md#importlib.util.module_from_spec "importlib.util.module_from_spec")을 사용하세요.

  `module.__loader__` 대신 [`module.__spec__.loader`](../library/importlib.md#importlib.machinery.ModuleSpec.loader "importlib.machinery.ModuleSpec.loader")를 사용할 것을 **강력히** 권장합니다.

  버전 3.4에서 변경: 이 어트리뷰트는 이제 [`types.ModuleType`](../library/types.md#types.ModuleType "types.ModuleType") 생성자를 사용해서 동적으로 만들어진 모듈에서 기본값이 `None`입니다. 이전에는 이 어트리뷰트가 선택적이었습니다.

  Deprecated since version 3.12, will be removed in version 3.16: 모듈에서 `__spec__.loader`는 설정하지 않으면서 `__loader__`를 설정하는 것은 폐지되었습니다. 파이썬 3.16부터 `__loader__`는 더는 임포트 시스템이나 표준 라이브러리에 의해 설정되거나 고려되지 않을 것입니다.

**module.__path__**
  패키지의 서브 모듈을 찾을 위치를 열거하는 (비어 있을 수도 있는) 문자열 [시퀀스](../glossary.md#term-sequence). 패키지가 아닌 모듈은 `__path__` 어트리뷰트를 가져서는 안 됩니다. 더 자세한 내용은 [모듈의 __path__ 어트리뷰트](import.md#package-path-rules)를 참조하세요.

  `module.__path__` 대신 [`module.__spec__.submodule_search_locations`](../library/importlib.md#importlib.machinery.ModuleSpec.submodule_search_locations "importlib.machinery.ModuleSpec.submodule_search_locations")를 사용할 것을 **강력히** 권장합니다.

**module.__file__**
  `__file__`은 설정될 수도 있고 설정되지 않을 수도 있는 선택적 어트리뷰트입니다. 두 어트리뷰트 모두 사용할 수 있을 때는 [`str`](../builtins/stdtypes.md#str "str")이어야 합니다.

  선택적 어트리뷰트인 `__file__`은 모듈이 로드된 파일의 경로명을(파일에서 로드된 경우), 또는 공유 라이브러리에서 동적으로 로드된 확장 모듈의 경우 공유 라이브러리 파일의 경로명을 나타냅니다. 인터프리터에 정적으로 링크된 C 모듈과 같은 특정 유형의 모듈에서는 없을 수 있으며, 의미가 없는 경우(예를 들어, 데이터베이스에서 로드된 모듈) [임포트 시스템](import.md#importsystem)은 이 어트리뷰트를 설정하지 않기로 할 수 있습니다.

버전 3.15에서 변경: `__cached__` 어트리뷰트는 더는 모듈에 설정되지 않으며, 임포트 시스템이나 표준 라이브러리에서 고려되지 않습니다.

#### 3.2.9.2. 모듈 객체의 다른 쓰기 가능한 어트리뷰트

위에 나열된 임포트 관련 어트리뷰트 외에도, 모듈 객체는 다음과 같은 쓰기 가능한 어트리뷰트를 가집니다:

**module.__doc__**
  모듈의 설명 문자열, 또는 없는 경우 `None`. 참고: [`__doc__ 어트리뷰트`](../builtins/stdtypes.md#definition.__doc__ "definition.__doc__").

**module.__annotations__**
  모듈 바디를 실행하는 동안 수집된 [변수 어노테이션](../glossary.md#term-variable-annotation)을 담은 딕셔너리. `__annotations__`를 다루는 모범 사례는 [`annotationlib`](../library/annotationlib.md#module-annotationlib "annotationlib: Functionality for introspecting annotations")를 참조하세요.

  버전 3.14에서 변경: 어노테이션은 이제 [지연 평가됩니다](executionmodel.md#lazy-evaluation). [**PEP 649**](https://peps.python.org/pep-0649/)를 참조하세요.

**module.__annotate__**
  이 모듈의 [어노테이트 함수](../glossary.md#term-annotate-function), 또는 모듈에 어노테이션이 없으면 `None`. 참고: [`__annotate__`](#object.__annotate__ "object.__annotate__") 어트리뷰트.

  버전 3.14에 추가.

**module.__lazy_modules__**
  완전히 정규화된 모듈 이름 문자열의 컨테이너([`__contains__()`](#object.__contains__ "object.__contains__")를 구현하는 객체). 모듈 스코프에서 정의되면, 그 모듈에서 대상 모듈 이름이 이 컨테이너에 있는 모든 일반 [`import`](simple_stmts.md#import) 문은 [`lazy`](simple_stmts.md#lazy) 키워드를 사용한 것처럼 [지연 임포트](simple_stmts.md#lazy-imports)로 취급됩니다. 함수, 클래스 바디, [`try`](compound_stmts.md#try)/[`except`](compound_stmts.md#except)/[`finally`](compound_stmts.md#finally) 블록 안의 임포트는 영향을 받지 않습니다.

  자세한 내용과 예는 [__lazy_modules__를 통한 호환성](simple_stmts.md#lazy-modules-compat)를 참조하세요.

  버전 3.15에 추가.

#### 3.2.9.3. 모듈 딕셔너리

모듈 객체는 다음과 같은 특수 읽기 전용 어트리뷰트도 가집니다:

**module.__dict__**
  딕셔너리 객체인 모듈의 이름 공간. 여기에 나열된 어트리뷰트 중 유일하게, `__dict__`는 모듈 안에서 전역 변수로 접근할 수 없습니다. 모듈 객체의 어트리뷰트로만 접근할 수 있습니다.

  딕셔너리 접근은 [지연 임포트 프락시](simple_stmts.md#lazy-imports)를 결정하지 않습니다. 이는 [`globals()`](../builtins/functions.md#globals "globals")가 반환하는 딕셔너리에도 적용됩니다. 프락시 감지와 명시적 결정은 [`types.LazyImportType`](../library/types.md#types.LazyImportType "types.LazyImportType")을 참조하세요.

  CPython 이 모듈 딕셔너리를 비우는 방법 때문에, 딕셔너리에 대한 참조가 남아있더라도, 모듈이 스코프를 벗어나면 모듈 딕셔너리는 비워집니다. 이것을 피하려면, 딕셔너리를 복사하거나 딕셔너리를 직접 이용하는 동안은 모듈을 잡아두어야 합니다.

### 3.2.10. 사용자 정의 클래스(Custom classes)

사용자 정의 클래스 형은 보통 클래스 정의([클래스 정의](compound_stmts.md#class) 섹션을 참조하세요)로 만들어집니다. 클래스는 딕셔너리 객체로 구현된 이름 공간을 가집니다. 클래스 어트리뷰트 참조는 이 딕셔너리에 대한 조회로 변환됩니다. 예를 들어, `C.x`는 `C.__dict__["x"]`로 변환됩니다 (하지만 어트리뷰트를 찾는 다른 방법을 허용하는 여러 훅이 있습니다). 거기에서 어트리뷰트 이름이 발견되지 않으면, 어트리뷰트 검색은 베이스 클래스에서 계속됩니다. 이 베이스 클래스 검색은 C3 메서드 결정 순서를 사용하는데, 공통 조상으로 거슬러 올라가는 여러 상속 경로가 있는 ‘다이아몬드’ 상속 구조에서도 올바르게 동작합니다. 파이썬이 사용하는 C3 MRO에 대한 추가적인 세부 사항은 [파이썬 2.3 메서드 결정 순서](../howto/mro.md#python-2-3-mro)에서 찾을 수 있습니다.

(가령 클래스 `C`에 대한) 클래스 어트리뷰트 참조가 클래스 메서드 객체를 산출하면, [`__self__`](#method.__self__ "method.__self__") 어트리뷰트가 `C`인 인스턴스 메서드 객체로 변환됩니다. [`staticmethod`](../builtins/functions.md#staticmethod "staticmethod") 객체를 산출하면, 스태틱 메서드 객체가 감싼 객체로 변환됩니다. 클래스에서 조회한 어트리뷰트가 [`__dict__`](#object.__dict__ "object.__dict__")에 실제로 들어 있는 것과 달라질 수 있는 또 다른 방법은 [디스크립터 구현하기](#descriptors) 섹션을 참조하세요.

클래스 어트리뷰트 대입은 클래스의 딕셔너리를 갱신할 뿐, 어떤 경우도 부모 클래스의 딕셔너리를 건드리지는 않습니다.

클래스 객체는 클래스 인스턴스를 돌려주도록(아래를 보십시오) 호출될 수 있습니다(위를 보십시오).

#### 3.2.10.1. 특수 어트리뷰트

| 어트리뷰트 | 의미 |
| --- | --- |
| **type.__name__** | 클래스의 이름. 참고: [`__name__ 어트리뷰트`](../builtins/stdtypes.md#definition.__name__ "definition.__name__"). |
| **type.__qualname__** | 클래스의 [정규화된 이름](../glossary.md#term-qualified-name). 참고: [`__qualname__ 어트리뷰트`](../builtins/stdtypes.md#definition.__qualname__ "definition.__qualname__"). |
| **type.__module__** | 클래스가 정의된 모듈의 이름. |
| **type.__dict__** | 클래스의 이름 공간에 대한 읽기 전용 뷰를 제공하는 [`매핑 프락시`](../library/types.md#types.MappingProxyType "types.MappingProxyType"). 참고: [`__dict__ 어트리뷰트`](#object.__dict__ "object.__dict__"). |
| **type.__bases__** | 클래스의 베이스들을 담은 [`tuple`](../builtins/stdtypes.md#tuple "tuple"). 대부분의 경우, `class X(A, B, C)`로 정의된 클래스에서 `X.__bases__`는 정확히 `\ (A, B, C)`와 같습니다. |
| **type.__base__** | 상속 체인에서 인스턴스의 메모리 배치를 책임지는 하나의 베이스 클래스. 이 어트리뷰트는 C 수준의 [`tp_base`](https://docs.python.org/3.15/c-api/typeobj.html#c.PyTypeObject.tp_base "PyTypeObject.tp_base")에 해당합니다. |
| **type.__doc__** | 클래스의 설명 문자열, 또는 정의되지 않은 경우 `None`. 서브 클래스로 상속되지 않습니다. |
| **type.__annotations__** | 클래스 바디를 실행하는 동안 수집된 [변수 어노테이션](../glossary.md#term-variable-annotation)을 담은 딕셔너리. 참고: [`__annotations__ 어트리뷰트`](#object.__annotations__ "object.__annotations__").  [`__annotations__`](#object.__annotations__ "object.__annotations__")를 다루는 모범 사례는 [`annotationlib`](../library/annotationlib.md#module-annotationlib "annotationlib: Functionality for introspecting annotations")를 참조하세요. 이 어트리뷰트에 직접 접근하는 대신 [`annotationlib.get_annotations()`](../library/annotationlib.md#annotationlib.get_annotations "annotationlib.get_annotations")를 사용하세요.  경고  클래스 객체의 `__annotations__` 어트리뷰트에 직접 접근하면 잘못된 클래스의 어노테이션을 반환할 수 있습니다. 구체적으로는 클래스, 그 베이스 클래스, 메타 클래스가 `from __future__ import annotations` 아래에서 정의된 특정 경우에 그렇습니다. 자세한 내용은 [**749**](https://peps.python.org/pep-0749/#pep749-metaclasses)를 참조하세요.  이 어트리뷰트는 특정 내장 클래스에는 존재하지 않습니다. `__annotations__`가 없는 사용자 정의 클래스에서는 빈 딕셔너리입니다.  버전 3.14에서 변경: 어노테이션은 이제 [지연 평가됩니다](executionmodel.md#lazy-evaluation). [**PEP 649**](https://peps.python.org/pep-0649/)를 참조하세요. |
| **type.__annotate__()** | 이 클래스의 [어노테이트 함수](../glossary.md#term-annotate-function), 또는 클래스에 어노테이션이 없으면 `None`. 참고: [`__annotate__ 어트리뷰트`](#object.__annotate__ "object.__annotate__").  버전 3.14에 추가. |
| **type.__type_params__** | [제네릭 클래스](compound_stmts.md#generic-classes)의 [형 매개변수](compound_stmts.md#type-params)를 담은 [`tuple`](../builtins/stdtypes.md#tuple "tuple").  버전 3.12에 추가. |
| **type.__static_attributes__** | 클래스 바디에 있는 임의의 함수에서 `self.X`를 통해 대입되는 이 클래스의 어트리뷰트 이름들을 담은 [`tuple`](../builtins/stdtypes.md#tuple "tuple").  버전 3.13에 추가. |
| **type.__firstlineno__** | 데코레이터를 포함한, 클래스 정의 첫 줄의 줄 번호. [`__module__`](#type.__module__ "type.__module__") 어트리뷰트를 설정하면 형의 딕셔너리에서 `__firstlineno__` 항목이 제거됩니다.  버전 3.13에 추가. |
| **type.__mro__** | 메서드 결정 중에 베이스 클래스를 찾을 때 고려되는 클래스들의 [`tuple`](../builtins/stdtypes.md#tuple "tuple"). |

#### 3.2.10.2. 특수 메서드

위에서 설명한 특수 어트리뷰트 외에도, 모든 파이썬 클래스는 다음 두 메서드도 사용할 수 있습니다:

**type.mro()**
  이 메서드는 메타 클래스가 인스턴스의 메서드 결정 순서를 사용자 정의하기 위해 재정의할 수 있습니다. 클래스 인스턴스를 만들 때 호출되며, 그 결과는 [`__mro__`](#type.__mro__ "type.__mro__")에 저장됩니다.

**type.__subclasses__()**
  각 클래스는 직계 서브 클래스에 대한 약한 참조의 리스트를 유지합니다. 이 메서드는 아직 살아 있는 모든 참조의 리스트를 반환합니다. 리스트는 정의된 순서를 따릅니다. 예:

  ```pycon
  >>> class A: pass
  >>> class B(A): pass
  >>> A.__subclasses__()
  [<class 'B'>]
  ```

### 3.2.11. 클래스 인스턴스(Class instances)

클래스 인스턴스는 클래스 객체를 호출해서 만들어집니다 (위를 보세요). 클래스 인스턴스는 딕셔너리로 구현된 이름 공간을 가지며, 이는 어트리뷰트 참조가 가장 먼저 검색되는 곳입니다. 거기에서 어트리뷰트가 발견되지 않고 인스턴스의 클래스가 그 이름의 어트리뷰트를 가지고 있으면, 검색은 클래스 어트리뷰트로 계속됩니다. 발견된 클래스 어트리뷰트가 사용자 정의 함수 객체이면, [`__self__`](#method.__self__ "method.__self__") 어트리뷰트가 그 인스턴스인 인스턴스 메서드 객체로 변환됩니다. 스태틱 메서드와 클래스 메서드 객체도 변환됩니다. 위의 “클래스” 부분을 보세요. 인스턴스를 통해 조회한 클래스의 어트리뷰트가 클래스의 [`__dict__`](#object.__dict__ "object.__dict__")에 실제로 저장된 객체와 달라질 수 있는 또 다른 방법은 [디스크립터 구현하기](#descriptors) 섹션을 참조하세요. 클래스 어트리뷰트가 발견되지 않고 객체의 클래스가 [`__getattr__()`](#object.__getattr__ "object.__getattr__") 메서드를 가지고 있으면, 조회를 충족시키기 위해 그 메서드가 호출됩니다.

어트리뷰트 대입과 삭제는 인스턴스의 딕셔너리를 갱신하고, 결코 클래스의 딕셔너리를 갱신하지 않습니다. 클래스가 [`__setattr__()`](#object.__setattr__ "object.__setattr__")이나 [`__delattr__()`](#object.__delattr__ "object.__delattr__") 메서드를 가지고 있으면, 인스턴스 딕셔너리를 직접 갱신하는 대신 그 메서드가 호출됩니다.

어떤 특별한 이름들의 메서드들을 가지면, 클래스 인스턴스는 숫자, 시퀀스, 매핑인 척할 수 있습니다. [특수 메서드 이름들](#specialnames) 섹션을 보십시오.

#### 3.2.11.1. 특수 어트리뷰트

**object.__class__**
  클래스 인스턴스가 속한 클래스.

**object.__dict__**
  객체의 (쓰기 가능한) 어트리뷰트를 저장하는 데 사용되는 딕셔너리나 다른 매핑 객체. 모든 인스턴스가 `__dict__` 어트리뷰트를 갖는 것은 아닙니다. 더 자세한 내용은 [__slots__](#slots)에 관한 섹션을 참조하세요.

### 3.2.12. I/O 객체 (파일 객체라고도 알려져 있습니다)

[파일 객체](../glossary.md#term-file-object) 는 열린 파일을 나타냅니다. 파일 객체를 만드는 여러 가지 단축법이 있습니다: [`open()`](../builtins/functions.md#open "open") 내장 함수, [`os.popen()`](../library/os.md#os.popen "os.popen"), [`os.fdopen()`](../library/os.md#os.fdopen "os.fdopen") 과 소켓 객체의 [`makefile()`](../library/socket.md#socket.socket.makefile "socket.socket.makefile") 메서드 (그리고, 아마도 확장 모듈들이 제공하는 다른 함수들이나 메서드들).

파일 객체는 범용 코드에서 사용하기 쉽도록 아래에 나열된 공통 메서드를 구현합니다. 파일 객체는 [with 문 컨텍스트 관리자](#context-managers)일 것으로 기대됩니다.

`sys.stdin`, `sys.stdout`, `sys.stderr` 는 인터프리터의 표준 입력, 출력, 에러 스트림으로 초기화된 파일 객체들입니다; 모두 텍스트 모드로 열려서 [`io.TextIOBase`](../library/io.md#io.TextIOBase "io.TextIOBase") 추상 클래스에 의해 정의된 인터페이스를 따릅니다.

**file.read(*size=-1*, */*)**
  파일에서 최대 *size*만큼의 데이터를 읽어옵니다. 편의상, *size*가 지정되지 않거나 -1이면 사용할 수 있는 모든 데이터를 읽어옵니다.

**file.write(*data*, */*)**
  *data*를 파일에 저장합니다.

**file.close()**
  모든 버퍼를 플러시하고 하부 파일을 닫습니다.

### 3.2.13. 내부 형(Internal types)

인터프리터가 내부적으로 사용하는 몇몇 형들은 사용자에게 노출됩니다. 인터프리터의 미래 버전에서 이들의 정의는 변경될 수 있지만, 완전함을 위해 여기서 언급합니다.

#### 3.2.13.1. 코드 객체(Code objects)

코드 객체는 *바이트로 컴파일된(byte-compiled)* 실행 가능한 파이썬 코드를 나타내는데, 그냥 [바이트 코드](../glossary.md#term-bytecode) 라고도 부릅니다. 코드 객체와 함수 객체 간에는 차이가 있습니다; 함수 객체는 함수의 전역 공간(globals) (함수가 정의된 모듈)을 명시적으로 참조하고 있지만, 코드 객체는 어떤 문맥(context)도 갖고 있지 않습니다; 또한 기본 인자값들이 함수 객체에 저장되어 있지만 코드 객체에는 들어있지 않습니다 (실행 시간에 계산되는 값들을 나타내기 때문입니다). 함수 객체와는 달리, 코드 객체는 불변이고 가변 객체들에 대한 어떤 참조도 (직접 혹은 간접적으로도) 갖고 있지 않습니다.

##### 3.2.13.1.1. 특수 읽기 전용 어트리뷰트

|  |  |
| --- | --- |
| **codeobject.co_name** | 함수의 이름 |
| **codeobject.co_qualname** | 완전히 정규화된 함수의 이름  버전 3.11에 추가. |
| **codeobject.co_argcount** | 함수가 가진 (위치 전용 매개변수와 기본값이 있는 매개변수를 포함한) 위치 [매개변수](../glossary.md#term-parameter)의 총 개수 |
| **codeobject.co_posonlyargcount** | 함수가 가진 (기본값이 있는 인자를 포함한) 위치 전용 [매개변수](../glossary.md#term-parameter)의 개수 |
| **codeobject.co_kwonlyargcount** | 함수가 가진 (기본값이 있는 인자를 포함한) 키워드 전용 [매개변수](../glossary.md#term-parameter)의 개수 |
| **codeobject.co_nlocals** | 함수가 사용하는 (매개변수를 포함한) [지역 변수](executionmodel.md#naming)의 개수 |
| **codeobject.co_varnames** | 함수의 지역 변수 이름들을 (매개변수 이름부터 시작해서) 담은 [`tuple`](../builtins/stdtypes.md#tuple "tuple") |
| **codeobject.co_cellvars** | 함수 안에 있는 하나 이상의 [중첩된 스코프](../glossary.md#term-nested-scope)에서 참조되는 [지역 변수](executionmodel.md#naming)의 이름들을 담은 [`tuple`](../builtins/stdtypes.md#tuple "tuple") |
| **codeobject.co_freevars** | [중첩된 스코프](../glossary.md#term-nested-scope)가 외부 스코프에서 참조하는 [자유 (클로저) 변수](../glossary.md#term-closure-variable)의 이름들을 담은 [`tuple`](../builtins/stdtypes.md#tuple "tuple"). [`function.__closure__`](#function.__closure__ "function.__closure__")도 참조하세요.  참고: 전역 이름과 내장 이름에 대한 참조는 포함되지 *않습니다*. |
| **codeobject.co_code** | 함수의 [바이트 코드](../glossary.md#term-bytecode) 명령어 시퀀스를 나타내는 문자열 |
| **codeobject.co_consts** | 함수의 [바이트 코드](../glossary.md#term-bytecode)가 사용하는 리터럴들을 담은 [`tuple`](../builtins/stdtypes.md#tuple "tuple") |
| **codeobject.co_names** | 함수의 [바이트 코드](../glossary.md#term-bytecode)가 사용하는 이름들을 담은 [`tuple`](../builtins/stdtypes.md#tuple "tuple") |
| **codeobject.co_filename** | 코드가 컴파일된 파일의 이름 |
| **codeobject.co_firstlineno** | 함수의 첫 줄의 줄 번호 |
| **codeobject.co_linetable** | 인코딩된 소스 위치 정보를 담은 [`bytes`](../builtins/stdtypes.md#bytes "bytes") 객체. 정확한 형식은 구현 세부 사항이며 파이썬 버전 간에 변경될 수 있습니다. 줄과 위치 정보에 지원되는 방식으로 접근하려면 [`co_lines()`](#codeobject.co_lines "codeobject.co_lines")와 [`co_positions()`](#codeobject.co_positions "codeobject.co_positions")를 사용하세요. 코드 객체의 수정된 사본을 만들려면 [`replace()`](#codeobject.replace "codeobject.replace")를 사용하세요.  버전 3.10에 추가. |
| **codeobject.co_stacksize** | 코드 객체에 필요한 스택 크기 |
| **codeobject.co_flags** | 인터프리터를 위한 여러 플래그를 인코딩한 [`정수`](../builtins/functions.md#int "int"). |

다음 플래그 비트가 [`co_flags`](#codeobject.co_flags "codeobject.co_flags")에 정의됩니다. 함수가 임의의 개수의 위치 인자를 받아들이기 위해 `*arguments` 문법을 사용하면 비트 `0x04`가 설정됩니다. 함수가 임의의 키워드 인자를 받아들이기 위해 `**keywords` 문법을 사용하면 비트 `0x08`이 설정됩니다. 함수가 제너레이터이면 비트 `0x20`이 설정됩니다. 있을 수 있는 각 플래그의 의미에 대한 자세한 내용은 [코드 객체 비트 플래그](../library/inspect.md#inspect-module-co-flags)를 참조하세요.

퓨처 기능 선언(예를 들어, `from __future__ import division`)도 [`co_flags`](#codeobject.co_flags "codeobject.co_flags")의 비트를 사용해서 코드 객체가 특정 기능을 활성화한 채로 컴파일되었는지를 나타냅니다. [`compiler_flag`](../library/__future__.md#future__._Feature.compiler_flag "__future__._Feature.compiler_flag")를 참조하세요.

[`co_flags`](#codeobject.co_flags "codeobject.co_flags")의 다른 비트들은 내부 용도로 예약되어 있습니다.

코드 객체가 함수를 나타내고 독스트링이 있으면, [`co_flags`](#codeobject.co_flags "codeobject.co_flags")에 [`CO_HAS_DOCSTRING`](../library/inspect.md#inspect.CO_HAS_DOCSTRING "inspect.CO_HAS_DOCSTRING") 비트가 설정되고 [`co_consts`](#codeobject.co_consts "codeobject.co_consts")의 첫 번째 항목은 함수의 독스트링입니다.

##### 3.2.13.1.2. 코드 객체의 메서드

**codeobject.co_positions()**
  코드 객체에 있는 각 [바이트 코드](../glossary.md#term-bytecode) 명령어의 소스 코드 위치에 대한 이터러블을 반환합니다.

  이 이터레이터는 `(start_line, end_line, start_column, end_column)`을 담은 [`tuple`](../builtins/stdtypes.md#tuple "tuple")을 반환합니다. *i-번째* 튜플은 *i-번째* 코드 단위로 컴파일된 소스 코드의 위치에 해당합니다. 열 정보는 해당 소스 줄에서 0부터 시작하는 utf-8 바이트 오프셋입니다.

  이 위치 정보는 없을 수 있습니다. 이런 일이 일어날 수 있는 경우의 일부는 다음과 같습니다:

  - 인터프리터를 [`-X`](../using/cmdline.md#cmdoption-X) `no_debug_ranges`로 실행하는 경우.
  - [`-X`](../using/cmdline.md#cmdoption-X) `no_debug_ranges`를 사용하면서 컴파일된 pyc 파일을 로드하는 경우.
  - 인위적인 명령어에 해당하는 위치 튜플.
  - 구현별 제약으로 인해 표현할 수 없는 줄 번호와 열 번호.

  이런 일이 일어나면, 튜플의 일부 또는 모든 요소가 [`None`](../builtins/constants.md#None "None")일 수 있습니다.

  버전 3.11에 추가.

  참고

  이 기능은 코드 객체에 열 위치를 저장해야 하므로 컴파일된 파이썬 파일의 디스크 사용량이나 인터프리터의 메모리 사용량이 약간 증가할 수 있습니다. 추가 정보를 저장하지 않거나 추가 트레이스백 정보의 출력을 비활성화하려면, [`-X`](../using/cmdline.md#cmdoption-X) `no_debug_ranges` 명령줄 플래그나 [`PYTHONNODEBUGRANGES`](../using/cmdline.md#envvar-PYTHONNODEBUGRANGES) 환경 변수를 사용할 수 있습니다.

**codeobject.co_lines()**
  연속된 [바이트 코드](../glossary.md#term-bytecode) 범위에 대한 정보를 산출하는 이터레이터를 반환합니다. 산출되는 각 항목은 `(start, end, lineno)` [`tuple`](../builtins/stdtypes.md#tuple "tuple")입니다:

  - `start`([`int`](../builtins/functions.md#int "int"))는 [바이트 코드](../glossary.md#term-bytecode) 범위의 시작 오프셋(포함)을 나타냅니다
  - `end`([`int`](../builtins/functions.md#int "int"))는 [바이트 코드](../glossary.md#term-bytecode) 범위의 끝 오프셋(제외)을 나타냅니다
  - `lineno`는 [바이트 코드](../glossary.md#term-bytecode) 범위의 줄 번호를 나타내는 [`int`](../builtins/functions.md#int "int")이거나, 주어진 범위의 바이트 코드에 줄 번호가 없으면 `None`입니다

  산출되는 항목은 다음과 같은 성질을 가집니다:

  - 산출되는 첫 번째 범위의 `start`는 0입니다.
  - `(start, end)` 범위는 감소하지 않고 연속됩니다. 즉, 임의의 [`tuple`](../builtins/stdtypes.md#tuple "tuple") 쌍에서 두 번째의 `start`는 첫 번째의 `end`와 같습니다.
  - 거꾸로 된 범위는 없습니다. 모든 세 값 쌍에서 `end >= start`입니다.
  - 산출되는 마지막 [`tuple`](../builtins/stdtypes.md#tuple "tuple")의 `end`는 [바이트 코드](../glossary.md#term-bytecode)의 크기와 같습니다.

  `start == end`인 너비가 0인 범위가 허용됩니다. 너비가 0인 범위는 소스 코드에는 있지만 [바이트 코드](../glossary.md#term-bytecode) 컴파일러가 제거한 줄에 사용됩니다.

  버전 3.10에 추가.

  더 보기

  **[PEP 626](https://peps.python.org/pep-0626/) - 디버깅 및 다른 도구를 위한 정확한 줄 번호.**
    `co_lines()` 메서드를 도입한 PEP.

**codeobject.replace(*kwargs*)**
  지정된 필드에 새로운 값을 가지는 코드 객체의 사본을 반환합니다.

  코드 객체는 제네릭 함수 [`copy.replace()`](../library/copy.md#copy.replace "copy.replace")에서도 지원됩니다.

  버전 3.8에 추가.

#### 3.2.13.2. 프레임 객체(Frame objects)

프레임 객체는 실행 프레임을 나타냅니다. [트레이스백 객체](#traceback-objects)에 등장할 수 있고, 등록된 추적 함수로도 전달됩니다.

##### 3.2.13.2.1. 특수 읽기 전용 어트리뷰트

|  |  |
| --- | --- |
| **frame.f_back** | (호출자 방향으로) 이전 스택 프레임을 가리키거나, 이것이 맨 아래 스택 프레임이면 `None`입니다 |
| **frame.f_code** | 이 프레임에서 실행 중인 [코드 객체](#code-objects). 이 어트리뷰트에 접근하면 인자 `obj`와 `"f_code"`로 [감사 이벤트](../library/sys.md#auditing) `object.__getattr__`이 발생합니다. |
| **frame.f_locals** | 프레임이 [지역 변수](executionmodel.md#naming)를 조회하는 데 사용하는 매핑. 프레임이 [최적화된 스코프](../glossary.md#term-optimized-scope)를 가리키면, 연속 기입(write-through) 프락시 객체를 반환할 수 있습니다.  버전 3.13에서 변경: 최적화된 스코프의 경우 프락시를 반환합니다. |
| **frame.f_globals** | 프레임이 [전역 변수](executionmodel.md#naming)를 조회하는 데 사용하는 딕셔너리 |
| **frame.f_builtins** | 프레임이 [내장(내재적) 이름](executionmodel.md#naming)을 조회하는 데 사용하는 딕셔너리 |
| **frame.f_lasti** | 프레임 객체의 “정확한 명령어” ([코드 객체](#code-objects)의 [바이트 코드](../glossary.md#term-bytecode) 문자열에 대한 인덱스입니다) |
| **frame.f_generator** | 이 프레임을 소유하는 [제너레이터](../glossary.md#term-generator)나 [코루틴](../glossary.md#term-coroutine) 객체, 또는 프레임이 일반 함수이면 `None`.  버전 3.14에 추가. |

##### 3.2.13.2.2. 특수 쓰기 가능한 어트리뷰트

|  |  |
| --- | --- |
| **frame.f_trace** | `None`이 아니면, 코드 실행 중 여러 이벤트에 대해 호출되는 함수입니다 (디버거가 사용합니다). 보통 새로운 소스 줄마다 이벤트가 발생합니다 ([`f_trace_lines`](#frame.f_trace_lines "frame.f_trace_lines")를 참조하세요). |
| **frame.f_trace_lines** | 이 어트리뷰트를 [`False`](../builtins/constants.md#False "False")로 설정하면 소스 줄마다 추적 이벤트가 발생하는 것을 비활성화합니다. |
| **frame.f_trace_opcodes** | 이 어트리뷰트를 [`True`](../builtins/constants.md#True "True")로 설정하면 옵코드별 이벤트를 요청할 수 있게 됩니다. 추적 함수가 발생시킨 예외가 추적되는 함수로 빠져나가면 정의되지 않은 인터프리터 동작을 초래할 수 있음에 유의하세요. |
| **frame.f_lineno** | 프레임의 현재 줄 번호. 추적 함수 안에서 이 값을 쓰면 주어진 줄로 점프합니다 (맨 아래 프레임에서만). 디버거는 이 어트리뷰트에 써서 점프(Jump) 명령(다음 문장 설정(Set Next Statement)이라고도 합니다)을 구현할 수 있습니다. |

##### 3.2.13.2.3. 프레임 객체 메서드

프레임 객체는 한가지 메서드를 지원합니다:

**frame.clear()**
  이 메서드는 프레임이 가지고 있는 [지역 변수](executionmodel.md#naming)에 대한 모든 참조를 지웁니다. 또한, 프레임이 [제너레이터](../glossary.md#term-generator)에 속해 있었으면, 제너레이터가 종료됩니다. 이는 프레임 객체와 관련된 참조 순환을 끊는 데 도움이 됩니다 (예를 들어 [예외](../builtins/exceptions.md#bltin-exceptions)를 잡아서 나중에 사용하기 위해 그 [트레이스백](#traceback-objects)을 저장할 때).

  프레임이 현재 실행 중이거나 일시 중단된 상태이면 [`RuntimeError`](../builtins/exceptions.md#RuntimeError "RuntimeError")가 발생합니다.

  버전 3.4에 추가.

  버전 3.13에서 변경: 일시 중단된 프레임을 지우려고 하면 [`RuntimeError`](../builtins/exceptions.md#RuntimeError "RuntimeError")가 발생합니다 (실행 중인 프레임의 경우에는 항상 그래왔습니다).

#### 3.2.13.3. 트레이스백 객체(Traceback objects)

트레이스백 객체는 [예외](../tutorial/errors.md#tut-errors)의 스택 트레이스를 나타냅니다. 트레이스백 객체는 예외가 발생할 때 묵시적으로 만들어지고, [`types.TracebackType`](../library/types.md#types.TracebackType "types.TracebackType")을 호출해서 명시적으로 만들 수도 있습니다.

버전 3.7에서 변경: 이제 파이썬 코드에서 트레이스백 객체의 인스턴스를 명시적으로 만들 수 있습니다.

묵시적으로 만들어진 트레이스백의 경우, 예외 처리기를 찾느라 실행 스택을 되감을 때, 되감는 각 수준에서 현재 트레이스백 앞에 트레이스백 객체가 삽입됩니다. 예외 처리기에 들어가면, 프로그램에서 스택 트레이스를 사용할 수 있게 됩니다. ([try 문](compound_stmts.md#try) 섹션을 참조하세요.) [`sys.exc_info()`](../library/sys.md#sys.exc_info "sys.exc_info")가 반환하는 튜플의 세 번째 항목으로, 그리고 잡힌 예외의 [`__traceback__`](../builtins/exceptions.md#BaseException.__traceback__ "BaseException.__traceback__") 어트리뷰트로 접근할 수 있습니다.

프로그램에 적절한 처리기가 없으면, 스택 트레이스는 (보기 좋게 포맷되어) 표준 에러 스트림으로 기록됩니다. 인터프리터가 대화형이면, [`sys.last_traceback`](../library/sys.md#sys.last_traceback "sys.last_traceback")으로 사용자에게 제공되기도 합니다.

명시적으로 만들어진 트레이스백의 경우, 완전한 스택 트레이스를 만들기 위해 [`tb_next`](#traceback.tb_next "traceback.tb_next") 어트리뷰트를 어떻게 연결할지는 트레이스백을 만드는 쪽이 결정합니다.

특수 읽기 전용 어트리뷰트:

|  |  |
| --- | --- |
| **traceback.tb_frame** | 현재 수준의 실행 [프레임](#frame-objects)을 가리킵니다.  이 어트리뷰트에 접근하면 인자 `obj`와 `"tb_frame"`으로 [감사 이벤트](../library/sys.md#auditing) `object.__getattr__`이 발생합니다. |
| **traceback.tb_lineno** | 예외가 발생한 줄 번호를 제공합니다 |
| **traceback.tb_lasti** | “정확한 명령어”를 나타냅니다. |

예외가 [`try`](compound_stmts.md#try) 문에서 발생했는데 그 문에 일치하는 except 절이 없거나 [`finally`](compound_stmts.md#finally) 절이 있으면, 트레이스백의 줄 번호와 마지막 명령어는 [프레임 객체](#frame-objects)의 줄 번호와 다를 수 있습니다.

**traceback.tb_next**
  특수 쓰기 가능한 어트리뷰트 `tb_next`는 (예외가 발생한 프레임 방향으로) 스택 트레이스의 다음 수준이거나, 다음 수준이 없으면 `None`입니다.

  버전 3.7에서 변경: 이 어트리뷰트는 이제 쓰기 가능합니다

#### 3.2.13.4. 슬라이스 객체(Slice objects)

슬라이스 객체는 [`__getitem__()`](#object.__getitem__ "object.__getitem__") 메서드를 위한 슬라이스를 나타내는 데 사용됩니다. 내장 [`slice()`](../builtins/functions.md#slice "slice") 함수로도 만들어집니다.

버전 3.15에 추가: 이제 [`slice()`](../builtins/functions.md#slice "slice") 형이 [서브스크립션](expressions.md#subscriptions)을 지원합니다. 예를 들어, 형 어노테이션에서 [`float`](../builtins/functions.md#float "float") 객체를 담은 슬라이스를 나타내기 위해 `slice[float]`를 사용할 수 있습니다.

특수 읽기 전용 어트리뷰트들: [`start`](../builtins/functions.md#slice.start "slice.start") 는 하한(lower bound) 입니다; [`stop`](../builtins/functions.md#slice.stop "slice.stop") 은 상한(upper bound) 입니다; [`step`](../builtins/functions.md#slice.step "slice.step") 은 스텝 값입니다; 각 값은 생략될 경우 `None` 입니다. 이 어트리뷰트들은 임의의 형이 될 수 있습니다.

슬라이스 객체는 하나의 메서드를 지원합니다.

**slice.indices(*self*, *length*)**
  이 메서드는 하나의 정수 인자 *length* 를 받아서 슬라이스 객체가 길이 *length* 인 시퀀스에 적용되었을 때 그 슬라이스에 대한 정보를 계산합니다. 세 개의 정수로 구성된 튜플을 돌려줍니다: 이것들은 각각 *start* 와 *stop* 인덱스와, *step* 또는 슬라이스의 스트라이드(stride) 길이입니다. 생략되었거나 범위를 벗어난 인덱스들은 일반적인 슬라이스와 같은 방법으로 다뤄집니다.

#### 3.2.13.5. 스태틱 메서드 객체(Static method objects)

스태틱 메서드 객체는 위에서 설명한 함수 객체에서 메서드 객체로의 변환을 막는 방법을 제공합니다. 스태틱 메서드 객체는 다른 임의의 객체, 보통 사용자 정의 메서드 객체를 감싸는 래퍼입니다. 스태틱 메서드 객체를 클래스나 클래스 인스턴스에서 조회할 때 실제로 반환되는 객체는 감싸진 객체이며, 이 객체는 더 이상의 변환 대상이 아닙니다. 스태틱 메서드 객체는 콜러블이기도 합니다. 스태틱 메서드 객체는 내장 [`staticmethod()`](../builtins/functions.md#staticmethod "staticmethod") 생성자로 만들어집니다.

#### 3.2.13.6. 클래스 메서드 객체(Class method objects)

클래스 메서드 객체는 스태틱 메서드 객체처럼 다른 객체를 감싸는 래퍼인데, 클래스와 클래스 인스턴스에서 그 객체를 조회하는 방식을 바꿉니다. 이런 조회에 대한 클래스 메서드 객체의 동작은 위의 [“인스턴스 메서드”](#instance-methods)에서 설명했습니다. 클래스 메서드 객체는 내장 [`classmethod()`](../builtins/functions.md#classmethod "classmethod") 생성자로 만들어집니다.

## 3.3. 특수 메서드 이름들

클래스는 특수한 이름의 메서드를 정의해서 특수한 문법(산술 연산이나 서브스크립션과 슬라이싱 같은)으로 구동되는 특정 연산을 구현할 수 있습니다. 이것이 *연산자 오버로딩(operator overloading)*에 대한 파이썬의 접근법인데, 클래스가 언어의 연산자에 대해 자신만의 동작을 정의할 수 있게 합니다. 예를 들어, 클래스가 [`__getitem__()`](#object.__getitem__ "object.__getitem__")이라는 이름의 메서드를 정의하고 `x`가 이 클래스의 인스턴스이면, `x[i]`는 대략 `type(x).__getitem__(x, i)`와 동등합니다. 따로 언급된 경우를 제외하고, 적절한 메서드가 정의되지 않았을 때 연산을 실행하려고 하면 예외가 발생합니다 (보통 [`AttributeError`](../builtins/exceptions.md#AttributeError "AttributeError")나 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")).

특수 메서드를 `None`으로 설정하면 해당 연산을 사용할 수 없음을 나타냅니다. 예를 들어, 클래스가 [`__iter__()`](#object.__iter__ "object.__iter__")를 `None`으로 설정하면 그 클래스는 이터러블이 아니므로, 그 인스턴스에 [`iter()`](../builtins/functions.md#iter "iter")를 호출하면 ([`__getitem__()`](#object.__getitem__ "object.__getitem__")을 대안으로 시도하지 않고) [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")가 발생합니다. [[2]](#id21)

내장형을 흉내 내는 클래스를 구현할 때, 모델링하는 객체에 의미가 있는 정도까지만 흉내를 구현하는 것이 중요합니다. 예를 들어, 어떤 시퀀스는 개별 요소를 꺼내는 데는 잘 동작하지만, 슬라이스를 추출하는 것은 의미가 없을 수 있습니다. (이런 예 중 하나는 W3C 문서 객체 모델의 [NodeList](../library/xml.dom.md#dom-nodelist-objects) 인터페이스입니다.)

### 3.3.1. 기본적인 커스터마이제이션

**object.__new__(*cls*[, *...*])**
  클래스 *cls* 의 새 인스턴스를 만들기 위해 호출됩니다. [`__new__()`](#object.__new__ "object.__new__") 는 스태틱 메서드입니다 (그렇게 선언하지 않아도 되는 특별한 경우입니다)인데, 첫 번째 인자로 만들려고 하는 인스턴스의 클래스가 전달됩니다. 나머지 인자들은 객체 생성자 표현(클래스 호출)에 전달된 것들입니다. `__new__()` 의 반환 값은 새 객체 인스턴스이어야 합니다 (보통 *cls* 의 인스턴스).

  일반적인 구현은 적절한 인자로 `super().__new__(cls[, ...])`를 사용해서 슈퍼 클래스의 [`__new__()`](#object.__new__ "object.__new__") 메서드를 호출하여 클래스의 새 인스턴스를 만든 다음, 필요에 따라 새로 만들어진 인스턴스를 수정하고 나서 반환합니다.

  객체 생성 중에 [`__new__()`](#object.__new__ "object.__new__")가 호출되고 *cls*의 인스턴스를 반환하면, 새 인스턴스의 [`__init__()`](#object.__init__ "object.__init__") 메서드가 `__init__(self[, ...])`처럼 호출됩니다. 여기서 *self*는 새 인스턴스이고 나머지 인자들은 객체 생성자로 전달된 것과 같습니다.

  만약 [`__new__()`](#object.__new__ "object.__new__") 가 *cls* 의 인스턴스를 돌려주지 않으면, 새 인스턴스의 [`__init__()`](#object.__init__ "object.__init__") 는 호출되지 않습니다.

  [`__new__()`](#object.__new__ "object.__new__") 는 주로 불변형(int, str, tuple과 같은)의 서브 클래스가 인스턴스 생성을 커스터마이즈할 수 있도록 하는 데 사용됩니다. 또한, 사용자 정의 메타 클래스에서 클래스 생성을 커스터마이즈하기 위해 자주 사용됩니다.

**object.__init__(*self*[, *...*])**
  ([`__new__()`](#object.__new__ "object.__new__") 에 의해) 인스턴스가 만들어진 후에, 하지만 호출자에게 돌려주기 전에 호출됩니다. 인자들은 클래스 생성자 표현으로 전달된 것들입니다. 만약 베이스 클래스가 [`__init__()`](#object.__init__ "object.__init__") 메서드를 갖고 있다면, 서브 클래스의 `__init__()` 메서드는, 있다면, 인스턴스에서 베이스 클래스가 차지하는 부분이 올바르게 초기화됨을 확실히 하기 위해 명시적으로 호출해주어야 합니다; 예를 들어: `super().__init__([args...])`.

  객체를 만드는데 [`__new__()`](#object.__new__ "object.__new__") 와 [`__init__()`](#object.__init__ "object.__init__") 가 협력하고 있으므로 (`__new__()` 는 만들고, `__init__()` 는 그것을 커스터마이즈합니다), `__init__()` 가 `None` 이외의 값을 돌려주면 실행시간에 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError") 를 일으킵니다.

**object.__del__(*self*)**
  인스턴스가 파괴되기 직전에 호출됩니다. 파이널라이저 또는 (부적절하게) 파괴자라고 불립니다. 만약 베이스 클래스가 [`__del__()`](#object.__del__ "object.__del__") 메서드를 갖고 있다면, 자식 클래스의 `__del__()` 메서드는, 정의되어 있다면, 인스턴스에서 베이스 클래스가 차지하는 부분을 적절하게 삭제하기 위해, 명시적으로 베이스 클래스의 메서드를 호출해야 합니다.

  (권장하지는 않지만!) [`__del__()`](#object.__del__ "object.__del__") 메서드는 인스턴스에 대한 새로운 참조를 만듦으로써 인스턴스의 파괴를 지연시킬 수 있습니다. 이것을 객체 *부활* 이라고 부릅니다. 부활한 객체가 파괴될 때 `__del__()` 이 두 번째로 호출될지는 구현에 따라 다릅니다; 현재 [CPython](../glossary.md#term-CPython) 구현은 오직 한 번만 호출합니다.

  인터프리터가 종료할 때 아직 존재하는 객체에 대해 [`__del__()`](#object.__del__ "object.__del__") 메서드가 호출된다는 보장은 없습니다. [`weakref.finalize`](../library/weakref.md#weakref.finalize "weakref.finalize")는 객체가 가비지 수거될 때 호출될 정리 함수를 등록하는 간단한 방법을 제공합니다.

  참고

  `del x` 는 직접 `x.__del__()` 를 호출하지 않습니다 — 앞에 있는 것은 `x` 의 참조 횟수(reference count)를 하나 감소시키고, 뒤에 있는 것은 `x` 의 참조 횟수가 0 이 될 때 호출됩니다.

  참조 순환 때문에 객체의 참조 횟수가 0이 되지 못할 수 있습니다. 이 경우, 순환은 나중에 [순환 가비지 수거기](../glossary.md#term-garbage-collection)가 감지해서 삭제합니다. 참조 순환의 흔한 원인은 예외가 지역 변수에 잡힌 경우입니다. 그러면 프레임의 지역 변수가 예외를 참조하고, 예외는 자신의 트레이스백을 참조하고, 트레이스백은 트레이스백에 잡힌 모든 프레임의 지역 변수를 참조합니다.

  더 보기

  [`gc`](../library/gc.md#module-gc "gc: Interface to the cycle-detecting garbage collector.") 모듈에 대한 문서.

  경고

  [`__del__()`](#object.__del__ "object.__del__") 이 호출되는 불안정한 상황 때문에, 이것이 실행 중에 발생시키는 예외는 무시되고, 대신에 `sys.stderr` 로 경고가 출력됩니다. 특히:

  - [`__del__()`](#object.__del__ "object.__del__") 은 (임의의 스레드에서) 임의의 코드가 실행되는 동안 호출될 수 있습니다. `__del__()` 이 록을 얻어야 하거나 다른 블로킹 자원을 호출하면, `__del__()` 을 실행하기 위해 중단된 코드가 자원을 이미 차지했을 수 있으므로 교착 상태에 빠질 수 있습니다.
  - [`__del__()`](#object.__del__ "object.__del__") 은 인터프리터를 종료할 때 실행될 수 있습니다. 결과적으로, 액세스해야 하는 전역 변수(다른 모듈 포함)가 이미 삭제되었거나 `None` 으로 설정되었을 수 있습니다. 파이썬은 이름이 하나의 밑줄로 시작하는 전역 객체가 다른 전역 객체들보다 먼저 삭제됨을 보장합니다; 이것은, 만약 그 전역 객체들에 대한 다른 참조가 존재하지 않는다면, `__del__()` 메서드가 호출되는 시점에, 임포트된 모듈들이 남아있도록 확실히 하는 데 도움이 될 수 있습니다.

**object.__repr__(*self*)**
  [`repr()`](../builtins/functions.md#repr "repr") 내장 함수에 의해 호출되어 객체의 “형식적인(official)” 문자열 표현을 계산합니다. 만약 가능하다면, 이것은 같은 (적절한 환경이 주어질 때) 값을 갖는 객체를 새로 만들 수 있는 올바른 파이썬 표현식처럼 보여야 합니다. 가능하지 않다면, `<...쓸모있는 설명...>` 형태의 문자열을 돌려줘야 합니다. 반환 값은 반드시 문자열이어야 합니다. 만약 클래스가 [`__str__()`](#object.__str__ "object.__str__") 없이 [`__repr__()`](#object.__repr__ "object.__repr__") 만 정의한다면, `__repr__()` 은 그 클래스 인스턴스의 “비형식적인(informal)” 문자열 표현이 요구될 때 사용될 수 있습니다.

  이것은 보통 디버깅에 사용되므로, 표현이 정보가 풍부하고 모호하지 않은 것이 중요합니다. 기본 구현은 [`object`](../builtins/functions.md#object "object") 클래스 자체가 제공합니다.

**object.__str__(*self*)**
  객체의 “비형식적인(informal)” 또는 보기 좋게 인쇄할 수 있는 문자열 표현을 계산하기 위해 [`str(object)`](../builtins/stdtypes.md#str "str"), 기본 [`__format__()`](#object.__format__ "object.__format__") 구현, 내장 함수 [`print()`](../builtins/functions.md#print "print")가 호출합니다. 반환 값은 반드시 [str](../builtins/stdtypes.md#textseq) 객체여야 합니다.

  이 메서드는 [`__str__()`](#object.__str__ "object.__str__") 이 올바른 파이썬 표현식을 돌려줄 것이라고 기대되지 않는다는 점에서 [`object.__repr__()`](#object.__repr__ "object.__repr__") 과 다릅니다: 더 편리하고 간결한 표현이 사용될 수 있습니다.

  내장형 [`object`](../builtins/functions.md#object "object") 에 정의된 기본 구현은 [`object.__repr__()`](#object.__repr__ "object.__repr__") 을 호출합니다.

**object.__bytes__(*self*)**
  객체의 바이트열 표현을 계산하기 위해 [bytes](../builtins/functions.md#func-bytes)가 호출합니다. [`bytes`](../builtins/stdtypes.md#bytes "bytes") 객체를 반환해야 합니다. [`object`](../builtins/functions.md#object "object") 클래스 자체는 이 메서드를 제공하지 않습니다.

**object.__format__(*self*, *format_spec*)**
  [`format()`](../builtins/functions.md#format "format") 내장 함수, 확대하면, [포맷 문자열 리터럴(formatted string literals)](lexical_analysis.md#f-strings) 의 계산과 [`str.format()`](../builtins/stdtypes.md#str.format "str.format") 메서드에 의해 호출되어, 객체의 “포맷된” 문자열 표현을 만들어냅니다. *format_spec* 인자는 요구되는 포맷 옵션들을 포함하는 문자열입니다. *format_spec* 인자의 해석은 [`__format__()`](#object.__format__ "object.__format__") 을 구현하는 형에 달려있으나, 대부분 클래스는 포매팅을 내향형들의 하나로 위임하거나, 비슷한 포맷 옵션 문법을 사용합니다.

  표준 포매팅 문법에 대해서는 [포맷 명세 미니 언어](../library/string.md#formatspec) 를 참고하면 됩니다.

  반환 값은 반드시 문자열이어야 합니다.

  [`object`](../builtins/functions.md#object "object") 클래스의 기본 구현에는 빈 *format_spec* 문자열이 주어져야 합니다. 이 구현은 [`__str__()`](#object.__str__ "object.__str__")에 위임합니다.

  버전 3.4에서 변경: `object` 의 __format__ 메서드 자신은, 빈 문자열이 아닌 인자가 전달되면 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError") 를 발생시킵니다.

  버전 3.7에서 변경: 이제 `object.__format__(x, '')` 는 `format(str(x), '')` 가 아니라 `str(x)` 와 동등합니다.

**object.__lt__(*self*, *other*)**

**object.__le__(*self*, *other*)**

**object.__eq__(*self*, *other*)**

**object.__ne__(*self*, *other*)**

**object.__gt__(*self*, *other*)**

**object.__ge__(*self*, *other*)**
  이것들은 소위 “풍부한 비교(rich comparison)” 메서드입니다. 연산자 기호와 메서드 이름 간의 관계는 다음과 같습니다: `x<y` 는 `x.__lt__(y)` 를 호출합니다, `x<=y` 는 `x.__le__(y)` 를 호출합니다, `x==y` 는 `x.__eq__(y)` 를 호출합니다, `x!=y` 는 `x.__ne__(y)` 를 호출합니다, `x>y` 는 `x.__gt__(y)` 를 호출합니다, `x>=y` 는 `x.__ge__(y)` 를 호출합니다.

  풍부한 비교 메서드는 주어진 인자 쌍에 대한 연산을 구현하지 않으면 싱글톤 [`NotImplemented`](../builtins/constants.md#NotImplemented "NotImplemented")를 반환할 수 있습니다. 관례상, 성공적인 비교에는 `False`와 `True`를 반환합니다. 하지만 이 메서드들은 어떤 값이든 반환할 수 있으므로, 비교 연산자가 불리언 문맥에서(예를 들어, `if` 문의 조건에서) 사용되면 파이썬은 결과가 참인지 거짓인지 판단하기 위해 그 값에 [`bool()`](../builtins/functions.md#bool "bool")을 호출합니다.

  기본적으로 `object`는 `is`를 사용해서 [`__eq__()`](#object.__eq__ "object.__eq__")를 구현하고, 비교가 거짓이면 [`NotImplemented`](../builtins/constants.md#NotImplemented "NotImplemented")를 반환합니다: `True if x is y else NotImplemented`. [`__ne__()`](#object.__ne__ "object.__ne__")의 경우, 기본적으로 `__eq__()`에 위임하고, 결과가 `NotImplemented`가 아니면 이를 뒤집습니다. 비교 연산자나 기본 구현 간에 다른 암시된 관계는 없습니다. 예를 들어, `(x<y or x==y)`가 참이라고 해서 `x<=y`가 암시되지는 않습니다. 하나의 기본 연산에서 순서 연산을 자동으로 생성하려면 [`@functools.total_ordering`](../library/functools.md#functools.total_ordering "functools.total_ordering")을 참조하세요.

  기본적으로 [`object`](../builtins/functions.md#object "object") 클래스는 [값 비교](expressions.md#expressions-value-comparisons)과 일관된 구현을 제공합니다. 동등성은 객체 아이덴티티에 따라 비교하고, 순서 비교는 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")를 발생시킵니다. 각 기본 메서드는 이런 결과를 직접 만들 수도 있지만, [`NotImplemented`](../builtins/constants.md#NotImplemented "NotImplemented")를 반환할 수도 있습니다.

  사용자 정의 비교 연산자를 지원하고 딕셔너리 키로 사용될 수 있는 [해시 가능](../glossary.md#term-hashable) 객체를 만드는 것에 관한 몇 가지 중요한 내용이 [`__hash__()`](#object.__hash__ "object.__hash__") 에 관한 문단에 나옵니다.

  이 메서드들의 인자를 뒤바꾼 버전(왼쪽 인자가 연산을 지원하지 않지만 오른쪽 인자는 지원할 때 사용하기 위한)은 없습니다. 대신 [`__lt__()`](#object.__lt__ "object.__lt__")와 [`__gt__()`](#object.__gt__ "object.__gt__")는 서로의 뒤집힌 연산이고, [`__le__()`](#object.__le__ "object.__le__")와 [`__ge__()`](#object.__ge__ "object.__ge__")는 서로의 뒤집힌 연산이며, [`__eq__()`](#object.__eq__ "object.__eq__")와 [`__ne__()`](#object.__ne__ "object.__ne__")는 자기 자신의 뒤집힌 연산입니다. 피연산자들이 서로 다른 형이고 오른쪽 피연산자의 형이 왼쪽 피연산자의 형의 직간접적인 서브 클래스이면, 오른쪽 피연산자의 뒤집힌 메서드가 우선권을 가집니다. 그렇지 않으면 왼쪽 피연산자의 메서드가 우선권을 가집니다. 가상 서브 클래싱은 고려되지 않습니다.

  적절한 메서드 중 어느 것도 [`NotImplemented`](../builtins/constants.md#NotImplemented "NotImplemented") 이외의 값을 반환하지 않으면, `==`와 `!=` 연산자는 각각 `is`와 `is not`을 대안으로 사용합니다.

**object.__hash__(*self*)**
  내장 함수 [`hash()`](../builtins/functions.md#hash "hash")와, [`set`](../builtins/stdtypes.md#set "set"), [`frozenset`](../builtins/stdtypes.md#frozenset "frozenset"), [`dict`](../builtins/stdtypes.md#dict "dict"), [`frozendict`](../builtins/stdtypes.md#frozendict "frozendict")를 포함하는 해시된 컬렉션의 멤버에 대한 연산에서 호출됩니다. `__hash__()` 메서드는 정수를 반환해야 합니다. 필요한 유일한 성질은 같다고 비교되는 객체들이 같은 해시값을 가져야 한다는 것입니다. 객체의 비교에 참여하는 구성 요소들의 해시값을 섞되, 구성 요소들을 튜플로 묶고 그 튜플을 해싱하는 방법을 권장합니다. 예:

  ```python
  def __hash__(self):
      return hash((self.name, self.nick, self.color))
  ```

  참고

  [`hash()`](../builtins/functions.md#hash "hash") 는 객체가 정의한 [`__hash__()`](#object.__hash__ "object.__hash__") 메서드가 돌려주는 값을 [`Py_ssize_t`](https://docs.python.org/3.15/c-api/intro.html#c.Py_ssize_t "Py_ssize_t") 의 크기로 자릅니다(truncate). 이것은 보통 64-bit 빌드에서는 8바이트고, 32-bit 빌드에서는 4바이트입니다. 만약 객체의 `__hash__()` 가 서로 다른 비트 크기를 갖는 빌드들 사이에서 함께 사용되어야 한다면, 모든 지원할 빌드들에서의 폭을 검사해야 합니다. 이렇게 하는 쉬운 방법은 `python -c "import sys; print(sys.hash_info.width)"` 입니다.

  클래스가 [`__eq__()`](#object.__eq__ "object.__eq__") 메서드를 정의하지 않으면 [`__hash__()`](#object.__hash__ "object.__hash__") 연산도 정의하지 말아야 합니다. `__eq__()`는 정의하지만 `__hash__()`는 정의하지 않으면, 그 인스턴스는 해시 가능한 컬렉션의 항목으로 사용할 수 없습니다. 클래스가 가변 객체를 정의하면서 `__eq__()` 메서드를 구현하면 `__hash__()`를 구현하지 말아야 합니다. [해시 가능](../glossary.md#term-hashable) 컬렉션의 구현은 키의 해시값이 불변일 것을 요구하기 때문입니다 (객체의 해시값이 변하면, 잘못된 해시 버킷에 있게 됩니다).

  사용자 정의 클래스는 기본적으로 ([`object`](../builtins/functions.md#object "object") 클래스에서 상속한) [`__eq__()`](#object.__eq__ "object.__eq__")와 [`__hash__()`](#object.__hash__ "object.__hash__") 메서드를 가집니다. 이 메서드들을 사용하면, 모든 객체는 (자기 자신을 제외하고) 같지 않다고 비교되며, `x.__hash__()`는 `x == y`가 `x is y`와 `hash(x) == hash(y)`를 모두 암시하는 적절한 값을 반환합니다.

  [`__eq__()`](#object.__eq__ "object.__eq__") 를 재정의하고 [`__hash__()`](#object.__hash__ "object.__hash__") 를 정의하지 않는 클래스는 `__hash__()` 가 `None` 으로 설정됩니다. 클래스의 `__hash__()` 메서드가 `None` 이면, 클래스의 인스턴스는 프로그램이 해시값을 얻으려 시도할 때 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError") 를 일으키고, `isinstance(obj, collections.abc.Hashable)` 로 검사할 때 해시 가능하지 않다고 올바로 감지됩니다.

  만약 [`__eq__()`](#object.__eq__ "object.__eq__") 를 재정의하는 클래스가 부모 클래스로부터 [`__hash__()`](#object.__hash__ "object.__hash__") 의 구현을 물려받고 싶으면 인터프리터에게 명시적으로 이렇게 지정해주어야 합니다: `__hash__ = <ParentClass>.__hash__`.

  만약 [`__eq__()`](#object.__eq__ "object.__eq__") 를 재정의하지 않는 클래스가 해시 지원을 멈추고 싶으면, 클래스 정의에 `__hash__ = None` 을 포함해야 합니다. 자신의 [`__hash__()`](#object.__hash__ "object.__hash__") 을 정의한 후에 직접 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError") 를 일으키는 경우는 `isinstance(obj, collections.abc.Hashable)` 호출이 해시 가능하다고 잘못 인식합니다.

  참고

  기본적으로, str과 bytes 객체들의 [`__hash__()`](#object.__hash__ "object.__hash__") 값은 예측할 수 없는 난수값으로 “솔트되어(salted)” 있습니다. 개별 파이썬 프로세스 내에서는 변하지 않는 값으로 유지되지만, 파이썬을 반복적으로 실행할 때는 예측할 수 없게 됩니다.

  이는 딕셔너리 삽입의 최악의 경우 성능인 *O*(*n*2) 복잡도를 악용하도록 신중하게 선택된 입력으로 인한 서비스 거부 공격을 막기 위한 것입니다. 자세한 내용은 <https://ocert.org/advisories/ocert-2011-003.html> 을 참조하세요.

  해시값의 변경은 집합의 이터레이션 순서에 영향을 줍니다, 파이썬은 이 순서에 대해 어떤 보장도 하지 않습니다 (그리고 보통 32-bit 와 64-bit 빌드 사이에서도 다릅니다).

  [`PYTHONHASHSEED`](../using/cmdline.md#envvar-PYTHONHASHSEED) 를 참고하십시오.

  버전 3.3에서 변경: 해시 난수 화는 기본적으로 활성화됩니다.

**object.__bool__(*self*)**
  논리값 검사와 내장 연산 `bool()`을 구현하기 위해 호출됩니다. `False`나 `True`를 반환해야 합니다. 이 메서드가 정의되지 않았으면, [`__len__()`](#object.__len__ "object.__len__")이 정의되어 있으면 호출되고, 그 결과가 0이 아니면 객체는 참으로 간주됩니다. 클래스가 `__len__()`도 `__bool__()`도 정의하지 않으면([`object`](../builtins/functions.md#object "object") 클래스 자체가 그렇습니다), 모든 인스턴스는 참으로 간주됩니다.

### 3.3.2. 어트리뷰트 액세스 커스터마이제이션

클래스 인스턴스의 어트리뷰트 참조(읽기, 대입하기, `x.name` 을 삭제하기)의 의미를 변경하기 위해 다음과 같은 메서드들이 정의될 수 있습니다.

**object.__getattr__(*self*, *name*)**
  기본 어트리뷰트 접근이 [`AttributeError`](../builtins/exceptions.md#AttributeError "AttributeError")로 실패할 때 호출됩니다 (*name*이 인스턴스 어트리뷰트나 `self`의 클래스 트리에 있는 어트리뷰트가 아니라서 [`__getattribute__()`](#object.__getattribute__ "object.__getattribute__")가 `AttributeError`를 발생시키거나, *name* 프로퍼티의 [`__get__()`](#object.__get__ "object.__get__")이 `AttributeError`를 발생시키는 경우입니다). 이 메서드는 (계산된) 어트리뷰트 값을 반환하거나 `AttributeError` 예외를 발생시켜야 합니다. [`object`](../builtins/functions.md#object "object") 클래스 자체는 이 메서드를 제공하지 않습니다.

  어트리뷰트가 일반적인 메커니즘으로 발견되면 [`__getattr__()`](#object.__getattr__ "object.__getattr__")이 호출되지 않음에 유의하세요. (이것은 `__getattr__()`과 [`__setattr__()`](#object.__setattr__ "object.__setattr__") 간의 의도된 비대칭입니다.) 이렇게 하는 이유는 효율성 때문이기도 하고, 그렇지 않으면 `__getattr__()`이 인스턴스의 다른 어트리뷰트에 접근할 방법이 없기 때문이기도 합니다. 적어도 인스턴스 변수의 경우에는, 인스턴스 어트리뷰트 딕셔너리에 아무런 값도 넣지 않고 (대신 다른 객체에 넣어서) 완전히 제어할 수 있음에 유의하세요. 어트리뷰트 접근을 실제로 완전히 제어하는 방법은 아래의 [`__getattribute__()`](#object.__getattribute__ "object.__getattribute__") 메서드를 참조하세요.

**object.__getattribute__(*self*, *name*)**
  클래스 인스턴스의 어트리뷰트 액세스를 구현하기 위해 조건 없이 호출됩니다. 만약 클래스가 [`__getattr__()`](#object.__getattr__ "object.__getattr__") 도 함께 구현하면, [`__getattribute__()`](#object.__getattribute__ "object.__getattribute__") 가 명시적으로 호출하거나 [`AttributeError`](../builtins/exceptions.md#AttributeError "AttributeError") 를 일으키지 않는 이상 __getattr__ 는 호출되지 않습니다. 이 메서드는 어트리뷰트의 (계산된) 값을 돌려주거나 `AttributeError` 예외를 일으켜야 합니다. 이 메서드에서 무한 재귀(infinite recursion)가 발생하는 것을 막기 위해, 구현은 언제나 필요한 어트리뷰트에 접근하기 위해 같은 이름의 베이스 클래스의 메서드를 호출해야 합니다. 예를 들어, `object.__getattribute__(self, name)`.

  참고

  언어 문법이나 [내장 함수](#builtin-functions)를 통한 묵시적 호출의 결과로 특수 메서드를 조회할 때는 이 메서드가 여전히 우회될 수 있습니다. [특수 메서드 조회](#special-lookup)을 참조하세요.

  특정 민감한 어트리뷰트 액세스의 경우, 인자 `obj`와 `name`으로 [감사 이벤트](../library/sys.md#auditing) `object.__getattr__`을 발생시킵니다.

**object.__setattr__(*self*, *name*, *value*)**
  어트리뷰트 대입이 시도될 때 호출됩니다. 일반적인 메커니즘(즉 인스턴스 딕셔너리에 값을 저장하는 것) 대신에 이것이 호출됩니다. *name* 은 어트리뷰트 이름이고, *value* 는 그것에 대입하려는 값입니다.

  [`__setattr__()`](#object.__setattr__ "object.__setattr__") 에서 인스턴스 어트리뷰트에 대입하려고 할 때는, 같은 이름의 베이스 클래스의 메서드를 호출해야 합니다. 예를 들어 `object.__setattr__(self, name, value)`

  특정 민감한 어트리뷰트 대입의 경우, 인자 `obj`, `name`, `value`로 [감사 이벤트](../library/sys.md#auditing) `object.__setattr__`을 발생시킵니다.

**object.__delattr__(*self*, *name*)**
  [`__setattr__()`](#object.__setattr__ "object.__setattr__") 과 비슷하지만 어트리뷰트를 대입하는 대신에 삭제합니다. 이것은 `del obj.name` 이 객체에 의미가 있는 경우에만 구현되어야 합니다.

  특정 민감한 어트리뷰트 삭제의 경우, 인자 `obj`와 `name`으로 [감사 이벤트](../library/sys.md#auditing) `object.__delattr__`을 발생시킵니다.

**object.__dir__(*self*)**
  객체에 [`dir()`](../builtins/functions.md#dir "dir")을 호출할 때 호출됩니다. 이터러블을 반환해야 합니다. `dir()`은 반환된 이터러블을 리스트로 변환하고 정렬합니다.

#### 3.3.2.1. 모듈 어트리뷰트 액세스 커스터마이제이션

**module.__getattr__()**

**module.__dir__()**

특수한 이름 `__getattr__` 과 `__dir__` 는 모듈 어트리뷰트에 대한 접근을 사용자 정의하는 데 사용될 수도 있습니다. 모듈 수준의 `__getattr__` 함수는 하나의 인자로 어트리뷰트의 이름을 받아서 계산된 값을 돌려주거나 [`AttributeError`](../builtins/exceptions.md#AttributeError "AttributeError") 를 발생시켜야 합니다. 일반적인 조회(즉 [`object.__getattribute__()`](#object.__getattribute__ "object.__getattribute__"))를 통해 어트리뷰트가 모듈 객체에서 발견되지 않으면, `AttributeError` 를 일으키기 전에 모듈 `__dict__` 에서 `__getattr__` 을 검색합니다. 발견되면, 어트리뷰트 이름으로 그 함수를 호출하고 결과를 돌려줍니다.

`__dir__` 함수는 인자를 받아들이지 않아야 하고, 모듈에서 접근할 수 있는 이름들을 나타내는 문자열의 이터러블을 반환해야 합니다. 이 함수가 있으면, 모듈에 대한 표준 [`dir()`](../builtins/functions.md#dir "dir") 검색을 대체합니다.

**module.__class__**

모듈 동작(어트리뷰트 설정, 프로퍼티 등)을 보다 세밀하게 사용자 정의하려면, 모듈 객체의 `__class__` 어트리뷰트를 [`types.ModuleType`](../library/types.md#types.ModuleType "types.ModuleType") 의 서브 클래스로 설정할 수 있습니다. 예를 들면:

```python
import sys
from types import ModuleType

class VerboseModule(ModuleType):
    def __repr__(self):
        return f'Verbose {self.__name__}'

    def __setattr__(self, attr, value):
        print(f'Setting {attr}...')
        super().__setattr__(attr, value)

sys.modules[__name__].__class__ = VerboseModule
```

참고

모듈 `__getattr__` 정의와 모듈 `__class__` 설정은 어트리뷰트 액세스 구문을 사용하는 조회에만 영향을 미칩니다 – 모듈 전역에 대한 직접적인 액세스(모듈 내의 코드에 의한 액세스이거나 모듈의 전역 딕셔너리에 대한 참조를 거치거나)는 영향받지 않습니다.

버전 3.5에서 변경: 이제 `__class__` 모듈 어트리뷰트가 쓰기 가능합니다.

버전 3.7에 추가: `__getattr__` 과 `__dir__` 모듈 어트리뷰트.

더 보기

**[PEP 562](https://peps.python.org/pep-0562/) - 모듈 __getattr__ 과 __dir__**
  모듈에 대한 `__getattr__` 과 `__dir__` 함수를 설명합니다.

#### 3.3.2.2. 디스크립터 구현하기

다음 메서드들은 이 메서드를 포함하는 클래스(소위 *디스크립터(descriptor)* 클래스)의 인스턴스가 *소유자(owner)* 클래스에 등장할 때만 적용됩니다 (디스크립터는 소유자의 클래스 딕셔너리나 그 부모 중 하나의 클래스 딕셔너리에 있어야 합니다). 아래의 예에서, “어트리뷰트”는 이름이 소유자 클래스의 [`__dict__`](#object.__dict__ "object.__dict__")에 있는 프로퍼티의 키인 어트리뷰트를 가리킵니다. [`object`](../builtins/functions.md#object "object") 클래스 자체는 이 프로토콜 중 어느 것도 구현하지 않습니다.

**object.__get__(*self*, *instance*, *owner=None*)**
  소유자 클래스(클래스 어트리뷰트 액세스) 나 그 클래스의 인스턴스(인스턴스 어트리뷰트 액세스)의 어트리뷰트를 취하려고 할 때 호출됩니다. 선택적 *owner* 인자는 소유자 클래스입니다. 반면에 *instance* 는 어트리뷰트 참조가 일어나고 있는 인스턴스이거나, 어트리뷰트가 *owner* 를 통해 액세스 되는 경우 None 입니다.

  이 메서드는 계산된 어트리뷰트 값을 돌려주거나 [`AttributeError`](../builtins/exceptions.md#AttributeError "AttributeError") 예외를 일으켜야 합니다.

  [**PEP 252**](https://peps.python.org/pep-0252/)는 [`__get__()`](#object.__get__ "object.__get__")이 하나나 두 개의 인자를 갖는 콜러블이라고 지정합니다. 파이썬 자신의 내장 디스크립터는 이 명세를 지원합니다; 그러나, 일부 제삼자 도구에는 두 인수를 모두 요구하는 디스크립터가 있을 수 있습니다. 파이썬 자신의 [`__getattribute__()`](#object.__getattribute__ "object.__getattribute__") 구현은 필요한지와 관계없이 항상 두 인자를 모두 전달합니다.

**object.__set__(*self*, *instance*, *value*)**
  소유자 클래스의 인스턴스 *instance* 의 어트리뷰트를 새 값 *value* 로 설정할 때 호출됩니다.

  [`__set__()`](#object.__set__ "object.__set__")이나 [`__delete__()`](#object.__delete__ "object.__delete__")를 추가하면 디스크립터 유형이 “데이터 디스크립터(data descriptor)”로 변경됨에 유의하십시오. 자세한 내용은 [디스크립터 호출하기](#descriptor-invocation)를 참조하십시오.

**object.__delete__(*self*, *instance*)**
  소유자 클래스의 인스턴스 *instance* 의 어트리뷰트를 삭제할 때 호출됩니다.

디스크립터의 인스턴스에는 `__objclass__` 어트리뷰트도 있을 수 있습니다:

**object.__objclass__**
  [`inspect`](../library/inspect.md#module-inspect "inspect: Extract information and source code from live objects.") 모듈은 `__objclass__` 어트리뷰트를 이 객체가 정의된 클래스를 지정하는 것으로 해석합니다 (이를 적절히 설정하면 동적 클래스 어트리뷰트의 실행 시간 인트로스펙션에 도움이 될 수 있습니다). 콜러블의 경우, 첫 번째 위치 인자로 주어진 형(또는 서브 클래스)의 인스턴스가 기대되거나 요구됨을 나타낼 수 있습니다 (예를 들어, CPython은 C로 구현된 결합하지 않은 메서드에 이 어트리뷰트를 설정합니다).

#### 3.3.2.3. 디스크립터 호출하기

일반적으로, 디스크립터는 “결합 동작(binding behavior)”을 가진 객체 어트리뷰트입니다. 즉, 디스크립터 프로토콜의 메서드 [`__get__()`](#object.__get__ "object.__get__"), [`__set__()`](#object.__set__ "object.__set__"), [`__delete__()`](#object.__delete__ "object.__delete__")로 어트리뷰트 접근이 재정의된 어트리뷰트입니다. 객체에 이 메서드 중 하나라도 정의되어 있으면, 디스크립터라고 합니다.

어트리뷰트 액세스의 기본 동작은 객체의 딕셔너리에서 어트리뷰트를 읽고, 쓰고, 삭제하는 것입니다. 예를 들어 `a.x` 는 `a.__dict__['x']` 에서 시작해서 `type(a).__dict__['x']` 를 거쳐 `type(a)` 의 메타 클래스를 제외한 베이스 클래스들을 거쳐 가는 일련의 조회로 구성됩니다.

그러나, 만약 조회한 값이 디스크립터 메서드를 구현한 객체면, 파이썬은 기본 동작 대신에 디스크립터 메서드를 호출할 수 있습니다. 우선순위 목록의 어느 위치에서 이런 일이 일어나는지는 어떤 디스크립터 메서드가 정의되어 있고 어떤 식으로 호출되는지에 따라 다릅니다.

디스크립터 호출의 시작점은 결합(binding)입니다, `a.x`. 어떻게 인자들이 조합되는지는 `a` 에 따라 다릅니다:

**직접 호출**
  가장 간단하면서도 가장 덜 사용되는 호출은 사용자의 코드가 디스크립터 메서드를 직접 호출할 때입니다: `x.__get__(a)`

**인스턴스 결합**
  객체 인스턴스에 결합하면, `a.x` 는 이런 호출로 변환됩니다: `type(a).__dict__['x'].__get__(a, type(a))`.

**클래스 결합**
  클래스에 결합하면, `A.x` 는 이런 호출로 변환됩니다: `A.__dict__['x'].__get__(None, A)`.

**Super 결합**
  `super(A, a).x`와 같은 점으로 구분된 조회는 `a.__class__.__mro__`에서 `A` 다음에 오는 베이스 클래스 `B`를 검색한 다음, `B.__dict__['x'].__get__(a, A)`를 반환합니다. 디스크립터가 아니면, `x`가 변경되지 않은 채로 반환됩니다.

인스턴스 결합의 경우, 디스크립터 호출의 우선순위는 어떤 디스크립터 메서드가 정의되었는지에 따라 다릅니다. 디스크립터는 [`__get__()`](#object.__get__ "object.__get__"), [`__set__()`](#object.__set__ "object.__set__"), [`__delete__()`](#object.__delete__ "object.__delete__")의 어떤 조합이든 정의할 수 있습니다. `__get__()`을 정의하지 않으면, 객체의 인스턴스 딕셔너리에 값이 있지 않은 한 어트리뷰트에 접근하면 디스크립터 객체 자신이 반환됩니다. 디스크립터가 `__set__()`이나 `__delete__()`를 (또는 둘 다) 정의하면 데이터 디스크립터이고, 둘 다 정의하지 않으면 비데이터 디스크립터입니다. 보통 데이터 디스크립터는 `__get__()`과 `__set__()`을 모두 정의하는 반면, 비데이터 디스크립터는 `__get__()` 메서드만 가집니다. `__get__()`과 `__set__()`(그리고/또는 `__delete__()`)이 정의된 데이터 디스크립터는 항상 인스턴스 딕셔너리에서의 재정의에 우선합니다. 반면, 비데이터 디스크립터는 인스턴스가 재정의할 수 있습니다.

파이썬 메서드([`@staticmethod`](../builtins/functions.md#staticmethod "staticmethod")와 [`@classmethod`](../builtins/functions.md#classmethod "classmethod")로 데코레이트된 것을 포함합니다)는 비데이터 디스크립터로 구현됩니다. 따라서 인스턴스는 메서드를 다시 정의하고 재정의할 수 있습니다. 이를 통해 개별 인스턴스가 같은 클래스의 다른 인스턴스와 다른 동작을 가질 수 있습니다.

[`@property`](../builtins/functions.md#property "property") 데코레이터는 데이터 디스크립터로 구현됩니다. 따라서 인스턴스는 프로퍼티의 동작을 재정의할 수 없습니다.

#### 3.3.2.4. __slots__

*__slots__*를 사용하면 (프로퍼티처럼) 데이터 멤버를 명시적으로 선언하고 [`__dict__`](#object.__dict__ "object.__dict__")와 *__weakref__*의 생성을 막을 수 있습니다 (*__slots__*에 명시적으로 선언되었거나 부모에서 사용할 수 있는 경우는 예외입니다).

[`__dict__`](#object.__dict__ "object.__dict__")를 사용할 때에 비해 절약되는 공간은 상당할 수 있습니다. 어트리뷰트 조회 속도도 크게 향상될 수 있습니다.

**object.__slots__**
  이 클래스 변수에는 인스턴스가 사용하는 변수 이름을 담은 문자열, 이터러블, 문자열의 시퀀스를 대입할 수 있습니다. *__slots__*는 선언된 변수를 위한 공간을 예약하고, 각 인스턴스마다 [`__dict__`](#object.__dict__ "object.__dict__")와 *__weakref__*가 자동으로 만들어지는 것을 막습니다.

*__slots__* 사용에 관한 참고 사항:

- *__slots__*가 없는 클래스를 상속할 때, 인스턴스의 [`__dict__`](#object.__dict__ "object.__dict__")와 *__weakref__* 어트리뷰트에 항상 접근할 수 있습니다.
- [`__dict__`](#object.__dict__ "object.__dict__") 변수가 없으면, 인스턴스는 *__slots__* 정의에 나열되지 않은 새 변수를 대입받을 수 없습니다. 나열되지 않은 변수 이름에 대입하려고 하면 [`AttributeError`](../builtins/exceptions.md#AttributeError "AttributeError")가 발생합니다. 새 변수를 동적으로 대입하고 싶으면, *__slots__* 선언의 문자열 시퀀스에 `'__dict__'`를 추가하세요.
- 각 인스턴스에 *__weakref__* 변수가 없으면, *__slots__*를 정의하는 클래스는 인스턴스에 대한 [`약한 참조`](../library/weakref.md#module-weakref "weakref: Support for weak references and weak dictionaries.")를 지원하지 않습니다. 약한 참조 지원이 필요하면, *__slots__* 선언의 문자열 시퀀스에 `'__weakref__'`를 추가하세요.
- *__slots__*는 각 변수 이름에 대해 [디스크립터](#descriptors)를 만들어서 클래스 수준에서 구현됩니다. 그 결과, *__slots__*로 정의된 인스턴스 변수의 기본값을 설정하는 데 클래스 어트리뷰트를 사용할 수 없습니다. 그렇게 하면 클래스 어트리뷰트가 디스크립터 대입을 덮어쓰게 됩니다.
- *__slots__* 선언의 작용은 그것이 정의된 클래스에 한정되지 않습니다. 부모에서 선언된 *__slots__*는 자식 클래스에서도 사용할 수 있습니다. 하지만 자식 서브 클래스의 인스턴스는 서브 클래스도 *__slots__*(*추가적인* 슬롯의 이름만 포함해야 합니다)를 정의하지 않는 한 [`__dict__`](#object.__dict__ "object.__dict__")와 *__weakref__*를 갖게 됩니다.
- 클래스가 베이스 클래스의 *__slots__* 에 정의된 이름과 같은 이름의 변수를 *__slots__* 에 선언한다면, 베이스 클래스가 정의한 변수는 액세스할 수 없는 상태가 됩니다(베이스 클래스로부터 디스크립터를 직접 조회하는 경우는 예외다). 이것은 프로그램을 정의되지 않은 상태로 보내게 됩니다. 미래에는, 이를 방지하기 위한 검사가 추가될 것입니다.
- [`int`](../builtins/functions.md#int "int"), [`bytes`](../builtins/stdtypes.md#bytes "bytes"), [`type`](../builtins/functions.md#type "type")과 같은 [`"가변 길이" 내장형`](https://docs.python.org/3.15/c-api/typeobj.html#c.PyTypeObject.tp_itemsize "PyTypeObject.tp_itemsize")에서 파생된 클래스에 *__dict__*와 *__weakref__* 이외의 *__slots__*를 정의하면 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")가 발생합니다. 단, [`tuple`](../builtins/stdtypes.md#tuple "tuple")은 예외입니다.
- 문자열이 아닌 모든 [이터러블](../glossary.md#term-iterable)을 *__slots__*에 대입할 수 있습니다.
- *__slots__*를 대입하는 데 [`딕셔너리`](../builtins/stdtypes.md#dict "dict")를 사용하면, 딕셔너리의 키가 슬롯 이름으로 사용됩니다. 딕셔너리의 값은 어트리뷰트별 독스트링을 제공하는 데 사용할 수 있으며, 이 독스트링은 [`inspect.getdoc()`](../library/inspect.md#inspect.getdoc "inspect.getdoc")이 인식하고 [`help()`](../builtins/functions.md#help "help")의 출력에 표시됩니다.
- [`__class__`](#object.__class__ "object.__class__") 대입은 두 클래스가 같은 *__slots__*를 가질 때만 동작합니다.
- 슬롯이 있는 여러 부모 클래스를 사용한 [다중 상속](compound_stmts.md#multiple-inheritance)을 할 수 있지만, 슬롯으로 만들어진 어트리뷰트를 가지는 것은 하나의 부모에만 허용됩니다 (다른 베이스들은 빈 슬롯 배치를 가져야 합니다). 위반하면 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")가 발생합니다.
- *__slots__*에 [이터레이터](../glossary.md#term-iterator)를 사용하면 이터레이터의 각 값에 대해 [디스크립터](../glossary.md#term-descriptor)가 만들어집니다. 하지만 *__slots__* 어트리뷰트는 빈 이터레이터가 됩니다.

버전 3.15에서 변경: 모든 클래스에서 *__dict__*와 *__weakref__* *__slots__*를 정의할 수 있게 되었습니다. [`tuple`](../builtins/stdtypes.md#tuple "tuple")에서 파생된 클래스에서 모든 *__slots__*를 정의할 수 있게 되었습니다.

### 3.3.3. 클래스 생성 커스터마이제이션

클래스가 다른 클래스를 상속할 때마다, 부모 클래스의 [`__init_subclass__()`](#object.__init_subclass__ "object.__init_subclass__")가 호출됩니다. 이렇게 해서, 서브 클래스의 동작을 변경하는 클래스를 작성할 수 있습니다. 이는 클래스 데코레이터와 밀접하게 관련되어 있지만, 클래스 데코레이터가 적용된 특정 클래스에만 영향을 주는 반면, `__init_subclass__`는 오직 이 메서드를 정의하는 클래스의 미래의 서브 클래스에만 적용됩니다.

**classmethod object.__init_subclass__(*cls*)**
  이 메서드는 포함하는 클래스의 서브 클래스가 만들어질 때마다 호출됩니다. *cls* 는 새 서브 클래스입니다. 만약 일반적인 인스턴스 메서드로 정의되면, 이 메서드는 묵시적으로 클래스 메서드로 변경됩니다.

  새 클래스에 주어진 키워드 인자는 부모 클래스의 `__init_subclass__`로 전달됩니다. `__init_subclass__`를 사용하는 다른 클래스와의 호환성을 위해, 다음과 같이 필요한 키워드 인자는 꺼내고 나머지는 베이스 클래스로 전달해야 합니다:

  ```python
  class Philosopher:
      def __init_subclass__(cls, /, default_name, **kwargs):
          super().__init_subclass__(**kwargs)
          cls.default_name = default_name

  class AustralianPhilosopher(Philosopher, default_name="Bruce"):
      pass
  ```

  기본 구현 `object.__init_subclass__` 는 아무 일도 하지 않지만, 인자가 포함되어 호출되면 예외를 발생시킵니다.

  참고

  메타 클래스 힌트 `metaclass` 는 나머지 형 절차에 의해 소비되고, `__init_subclass__` 로 전달되지 않습니다. 실제 메타 클래스 (명시적인 힌트 대신에) 는 `type(cls)` 로 액세스할 수 있습니다.

  버전 3.6에 추가.

클래스가 만들어질 때, `type.__new__()`는 클래스 변수를 훑어서 [`__set_name__()`](#object.__set_name__ "object.__set_name__") 훅이 있는 것들을 콜백합니다.

**object.__set_name__(*self*, *owner*, *name*)**
  소유하는 클래스 *owner*가 만들어질 때 자동으로 호출됩니다. 객체는 그 클래스에서 *name*에 대입되었습니다:

  ```python
  class A:
      x = C()  # Automatically calls: x.__set_name__(A, 'x')
  ```

  클래스가 만들어진 후에 클래스 변수가 대입되면, [`__set_name__()`](#object.__set_name__ "object.__set_name__")은 자동으로 호출되지 않습니다. 필요하면, `__set_name__()`을 직접 호출할 수 있습니다:

  ```python
  class A:
     pass

  c = C()
  A.x = c                  # The hook is not called
  c.__set_name__(A, 'x')   # Manually invoke the hook
  ```

  더 자세한 내용은 [클래스 객체 만들기](#class-object-creation) 을 참고하십시오.

  버전 3.6에 추가.

#### 3.3.3.1. 메타 클래스

기본적으로, 클래스는 [`type()`](../builtins/functions.md#type "type") 을 사용해서 만들어집니다. 클래스의 바디는 새 이름 공간에서 실행되고, 클래스 이름은 `type(name, bases, namespace)` 의 결과에 지역적으로 연결됩니다.

클래스를 만드는 과정은 클래스 정의 줄에 `metaclass` 키워드 인자를 전달하거나, 그런 인자를 포함한 이미 존재하는 클래스를 계승함으로써 커스터마이즈될 수 있습니다. 다음 예에서, `MyClass` 와 `MySubclass` 는 모두 `Meta` 의 인스턴스입니다.

```python
class Meta(type):
    pass

class MyClass(metaclass=Meta):
    pass

class MySubclass(MyClass):
    pass
```

클래스 정의에서 지정된 다른 키워드 인자들은 아래에서 설명되는 모든 메타 클래스 연산들로 전달됩니다.

클래스 정의가 실행될 때, 다음과 같은 단계가 수행됩니다.:

- MRO 항목이 결정됩니다;
- 적절한 메타 클래스가 결정됩니다;
- 클래스 이름 공간이 준비됩니다;
- 클래스 바디가 실행됩니다;
- 클래스 객체가 만들어집니다.

#### 3.3.3.2. MRO 항목 결정하기

**object.__mro_entries__(*self*, *bases*)**
  클래스 정의에 나타나는 베이스가 [`type`](../builtins/functions.md#type "type")의 인스턴스가 아니면, 그 베이스에서 `__mro_entries__()` 메서드를 검색합니다. `__mro_entries__()` 메서드가 발견되면, 클래스를 만들 때 베이스는 `__mro_entries__()` 호출의 결과로 치환됩니다. 이 메서드는 원래의 bases 튜플을 *bases* 매개변수로 전달받아 호출되며, 베이스 대신 사용될 클래스들의 튜플을 반환해야 합니다. 반환된 튜플은 비어 있을 수 있습니다. 이 경우 원래의 베이스는 무시됩니다.

더 보기

**[`types.resolve_bases()`](../library/types.md#types.resolve_bases "types.resolve_bases")**
  [`type`](../builtins/functions.md#type "type")의 인스턴스가 아닌 베이스를 동적으로 결정합니다.

**[`types.get_original_bases()`](../library/types.md#types.get_original_bases "types.get_original_bases")**
  [`__mro_entries__()`](#object.__mro_entries__ "object.__mro_entries__")로 수정되기 전의, 클래스의 “원래 베이스”를 조회합니다.

**[PEP 560](https://peps.python.org/pep-0560/)**
  typing 모듈과 제네릭 형에 대한 코어 지원.

#### 3.3.3.3. 적절한 메타 클래스 선택하기

클래스 정의의 적절한 메타 클래스는 다음과 같이 결정됩니다:

- 베이스와 명시적인 메타 클래스를 주지 않는 경우 [`type()`](../builtins/functions.md#type "type") 이 사용됩니다;
- 명시적인 메타 클래스가 지정되고, 그것이 [`type()`](../builtins/functions.md#type "type") 의 인스턴스가 *아니면*, 그것을 메타 클래스로 사용합니다;
- [`type()`](../builtins/functions.md#type "type") 의 인스턴스가 명시적인 메타 클래스로 주어지거나, 베이스가 정의되었으면, 가장 많이 파생된 메타 클래스가 사용됩니다.

가장 많이 파생된 메타 클래스는 명시적으로 지정된 메타 클래스(있다면)와 지정된 모든 베이스 클래스들의 메타 클래스들(즉, `type(cls)`) 중에서 선택됩니다. 가장 많이 파생된 메타 클래스는 이들 *모두* 의 서브 타입(subtype)입니다. 만약 어느 것도 이 조건을 만족하지 못한다면, 클래스 정의는 `TypeError` 를 발생시키며 실패합니다.

#### 3.3.3.4. 클래스 이름 공간 준비하기

적절한 메타 클래스가 식별되면, 클래스 이름 공간이 준비됩니다. 메타 클래스에 `__prepare__` 어트리뷰트가 있으면, `namespace = metaclass.__prepare__(name, bases, **kwds)`로 호출됩니다 (여기서 추가 키워드 인자가 있다면 클래스 정의에서 온 것입니다). `__prepare__` 메서드는 [`classmethod`](../builtins/functions.md#classmethod "classmethod")로 구현되어야 합니다. `__prepare__`가 반환한 이름 공간은 `__new__`로 전달되지만, 최종 클래스 객체가 만들어질 때 이름 공간은 새 `dict`로 복사됩니다.

만약 메타 클래스에 `__prepare__` 어트리뷰트가 없다면, 클래스 이름 공간은 빈 순서 있는 매핑으로 초기화됩니다.

더 보기

**[PEP 3115](https://peps.python.org/pep-3115/) - 파이썬 3000 에서의 메타 클래스**
  `__prepare__` 이름 공간 훅을 도입했습니다

#### 3.3.3.5. 클래스 바디 실행하기

클래스 바디는 (대략) `exec(body, globals(), namespace)` 과같이 실행됩니다. 일반적인 [`exec()`](../builtins/functions.md#exec "exec") 호출과 주된 차이점은 클래스 정의가 함수 내부에서 이루어질 때 어휘 스코핑(lexical scoping) 이 클래스 바디(모든 메서드들을 포함해서)로 하여금 현재와 외부 스코프에 있는 이름들을 참조하도록 허락한다는 것입니다.

하지만, 클래스 정의가 함수 내부에서 이루어질 때조차도, 클래스 내부에서 정의된 메서드들은 클래스 스코프에서 정의된 이름들을 볼 수 없습니다. 클래스 변수는 인스턴스나 클래스 메서드의 첫 번째 매개변수를 통해 액세스하거나 다음 섹션에서 설명하는 묵시적으로 어휘 스코핑된 `__class__` 참조를 통해야 합니다.

#### 3.3.3.6. 클래스 객체 만들기

일단 클래스 이름 공간이 클래스 바디를 실행함으로써 채워지면, 클래스 객체가 `metaclass(name, bases, namespace, **kwds)` 을 통해 만들어집니다(여기에서 전달되는 추가적인 키워드 인자들은 `__prepare__` 에 전달된 것들과 같습니다).

이 클래스 객체는 [`super()`](../builtins/functions.md#super "super") 에 인자를 주지 않는 경우 참조되는 것입니다. `__class__` 는 클래스 바디의 메서드들 중 어느 하나라도 `__class__` 나 `super` 를 참조할 경우 컴파일러에 의해 만들어지는 묵시적인 클로저(closure) 참조입니다. 이것은 인자 없는 형태의 `super()` 가 어휘 스코핑 기반으로 현재 정의되고 있는 클래스를 올바르게 찾을 수 있도록 합니다. 반면에 현재의 호출에 사용된 클래스나 인스턴스는 메서드로 전달된 첫 번째 인자에 기초해서 식별됩니다.

CPython 3.6 이상에서, `__class__` 셀(cell)은 클래스 이름 공간의 `__classcell__` 엔트리로 메타 클래스에 전달됩니다. 만약 존재한다면, 이것은 클래스가 올바르게 초기화되기 위해 `type.__new__` 호출까지 거슬러서 전파되어야 합니다. 이렇게 하지 못하면 파이썬 3.8 에서는 [`RuntimeError`](../builtins/exceptions.md#RuntimeError "RuntimeError")로 이어질 것입니다.

기본 메타 클래스 [`type`](../builtins/functions.md#type "type")이나 궁극적으로 `type.__new__`를 호출하는 메타 클래스를 사용할 때는, 클래스 객체를 만든 후 다음과 같은 추가적인 사용자 정의 단계가 실행됩니다:

1. `type.__new__` 메서드는 [`__set_name__()`](#object.__set_name__ "object.__set_name__") 메서드를 정의하는 클래스 이름 공간의 모든 어트리뷰트를 수집합니다;
2. 이 `__set_name__` 메서드들은 정의되고 있는 클래스와 해당 어트리뷰트에 대입된 이름으로 호출됩니다;
3. [`__init_subclass__()`](#object.__init_subclass__ "object.__init_subclass__") 훅이 메서드 결정 순서에서 새 클래스의 바로 위 부모에 대해 호출됩니다.

클래스 객체가 만들어진 후에, 클래스 정의에 포함된 클래스 데코레이터들에게 (있다면) 클래스를 전달하고, 그 결과를 클래스가 정의되는 지역 이름 공간에 연결합니다.

`type.__new__`로 새 클래스가 만들어질 때, namespace 매개변수로 제공된 객체는 새로운 순서 있는 매핑으로 복사되고 원래 객체는 버려집니다. 새 사본은 읽기 전용 프락시로 감싸지고, 이것이 클래스 객체의 [`__dict__`](#type.__dict__ "type.__dict__") 어트리뷰트가 됩니다.

더 보기

**[PEP 3135](https://peps.python.org/pep-3135/) - 새 super**
  묵시적인 __class__ 클로저 참조를 설명합니다

#### 3.3.3.7. 메타 클래스의 용도

메타 클래스의 잠재적인 용도에는 한계가 없습니다. 탐색 된 몇 가지 아이디어들에는 enum, 로깅, 인터페이스 검사, 자동화된 위임(automatic delegation), 자동화된 프로퍼티(properety) 생성, 프락시(proxy), 프레임웍(framework), 자동화된 자원 로킹/동기화(automatic resource locking/synchronization) 등이 있습니다.

### 3.3.4. 인스턴스 및 서브 클래스 검사 커스터마이제이션

다음 메서드들은 [`isinstance()`](../builtins/functions.md#isinstance "isinstance") 와 [`issubclass()`](../builtins/functions.md#issubclass "issubclass") 내장 함수들의 기본 동작을 재정의하는 데 사용됩니다.

특히, 메타 클래스 [`abc.ABCMeta`](../library/abc.md#abc.ABCMeta "abc.ABCMeta") 는 추상 베이스 클래스(Abstract Base Class, ABC)를 다른 ABC를 포함한 임의의 클래스나 형(내장형을 포함합니다)에 “가상 베이스 클래스(virtual base class)”로 추가할 수 있게 하려고 이 메서드들을 구현합니다.

**type.__instancecheck__(*self*, *instance*)**
  *instance* 가 (직접적이거나 간접적으로) *class* 의 인스턴스로 취급될 수 있으면 참을 돌려줍니다. 만약 정의되면, `isinstance(instance, class)` 를 구현하기 위해 호출됩니다.

**type.__subclasscheck__(*self*, *subclass*)**
  *subclass* 가 (직접적이거나 간접적으로) *class* 의 서브 클래스로 취급될 수 있으면 참을 돌려줍니다. 만약 정의되면, `issubclass(subclass, class)` 를 구현하기 위해 호출됩니다.

이 메서드들은 클래스의 형(메타 클래스)에서 조회된다는 것에 주의해야 합니다. 실제 클래스에서 클래스 메서드로 정의될 수 없습니다. 이것은 인스턴스에 대해 호출되는 특수 메서드들의 조회와 일관성 있습니다. 이 경우 인스턴스는 클래스 자체다.

더 보기

**[PEP 3119](https://peps.python.org/pep-3119/) - 추상 베이스 클래스의 도입**
  [`__instancecheck__()`](#type.__instancecheck__ "type.__instancecheck__")와 [`__subclasscheck__()`](#type.__subclasscheck__ "type.__subclasscheck__")를 통해 [`isinstance()`](../builtins/functions.md#isinstance "isinstance")와 [`issubclass()`](../builtins/functions.md#issubclass "issubclass") 동작을 사용자 정의하는 명세를 포함하고, 언어에 추상 베이스 클래스([`abc`](../library/abc.md#module-abc "abc: Abstract base classes according to :pep:`3119`.") 모듈을 참조하세요)를 추가하는 맥락에서 이 기능의 동기를 설명합니다.

### 3.3.5. 제네릭 형 흉내 내기

[형 어노테이션](../glossary.md#term-annotation)을 사용할 때, 파이썬의 대괄호 표기법을 사용해서 [제네릭 형](../glossary.md#term-generic-type)을 *매개변수화*하는 것이 종종 유용합니다. 예를 들어, 모든 요소가 [`int`](../builtins/functions.md#int "int") 형인 [`list`](../builtins/stdtypes.md#list "list")를 나타내기 위해 어노테이션 `list[int]`를 사용할 수 있습니다.

더 보기

**[PEP 484](https://peps.python.org/pep-0484/) - 형 힌트**
  파이썬의 형 어노테이션 프레임워크를 소개합니다

**[제네릭 에일리어스 형](../builtins/stdtypes.md#types-genericalias)**
  매개변수화된 제네릭 클래스를 나타내는 객체에 대한 문서

**[제네릭](../library/typing.md#generics), [사용자 정의 제네릭](../library/typing.md#user-defined-generics), [`typing.Generic`](../library/typing.md#typing.Generic "typing.Generic")**
  런타임에 매개변수화할 수 있고 정적 형 검사기가 이해할 수 있는 제네릭 클래스를 구현하는 방법에 대한 설명서.

클래스는 *일반적으로* 특수 클래스 메서드 `__class_getitem__()`을 정의할 때만 매개변수화할 수 있습니다.

**classmethod object.__class_getitem__(*cls*, *key*)**
  *key* 에 있는 형 인자에 의한 제네릭 클래스의 특수화를 나타내는 객체를 돌려줍니다.

  클래스에 정의되면, `__class_getitem__()`은 자동으로 클래스 메서드가 됩니다. 따라서 정의할 때 [`@classmethod`](../builtins/functions.md#classmethod "classmethod")로 데코레이트할 필요가 없습니다.

#### 3.3.5.1. *__class_getitem__*의 목적

[`__class_getitem__()`](#object.__class_getitem__ "object.__class_getitem__")의 목적은 표준 라이브러리 제네릭 클래스의 실행 시간 매개변수화를 허용해서, 이 클래스들에 [형 힌트](../glossary.md#term-type-hint)를 더 쉽게 적용할 수 있게 하는 것입니다.

실행 시간에 매개변수화할 수 있고 정적 형 검사기가 이해할 수 있는 사용자 정의 제네릭 클래스를 구현하려면, 이미 [`__class_getitem__()`](#object.__class_getitem__ "object.__class_getitem__")을 구현하는 표준 라이브러리 클래스를 상속하거나, 자체적인 `__class_getitem__()` 구현을 가진 [`typing.Generic`](../library/typing.md#typing.Generic "typing.Generic")을 상속해야 합니다.

표준 라이브러리 밖에서 정의된 클래스의 사용자 정의 [`__class_getitem__()`](#object.__class_getitem__ "object.__class_getitem__") 구현은 mypy와 같은 제삼자 형 검사기가 이해하지 못할 수 있습니다. 형 힌트 이외의 목적으로 클래스에 `__class_getitem__()`을 사용하는 것은 권장하지 않습니다.

#### 3.3.5.2. *__class_getitem__* 대 *__getitem__*

보통, 대괄호를 사용한 객체의 [서브스크립션](expressions.md#subscriptions)은 객체의 클래스에 정의된 [`__getitem__()`](#object.__getitem__ "object.__getitem__") 인스턴스 메서드를 호출합니다. 하지만 서브스크립션되는 객체 자체가 클래스이면, 클래스 메서드 [`__class_getitem__()`](#object.__class_getitem__ "object.__class_getitem__")이 대신 호출될 수 있습니다. `__class_getitem__()`은 제대로 정의되었다면 [GenericAlias](../builtins/stdtypes.md#types-genericalias) 객체를 반환해야 합니다.

[표현식](../glossary.md#term-expression) `obj[x]`가 주어졌을 때, 파이썬 인터프리터는 다음과 같은 과정에 따라 [`__getitem__()`](#object.__getitem__ "object.__getitem__")과 [`__class_getitem__()`](#object.__class_getitem__ "object.__class_getitem__") 중 어느 것을 호출할지 결정합니다:

```python
from inspect import isclass

def subscribe(obj, x):
    """Return the result of the expression 'obj[x]'"""

    class_of_obj = type(obj)

    # If the class of obj defines __getitem__,
    # call class_of_obj.__getitem__(obj, x)
    if hasattr(class_of_obj, '__getitem__'):
        return class_of_obj.__getitem__(obj, x)

    # Else, if obj is a class and defines __class_getitem__,
    # call obj.__class_getitem__(x)
    elif isclass(obj) and hasattr(obj, '__class_getitem__'):
        return obj.__class_getitem__(x)

    # Else, raise an exception
    else:
        raise TypeError(
            f"'{class_of_obj.__name__}' object is not subscriptable"
        )
```

파이썬에서 모든 클래스는 그 자체로 다른 클래스의 인스턴스입니다. 클래스의 클래스를 그 클래스의 [메타 클래스](../glossary.md#term-metaclass)라고 하고, 대부분의 클래스는 [`type`](../builtins/functions.md#type "type") 클래스를 메타 클래스로 가집니다. `type`은 [`__getitem__()`](#object.__getitem__ "object.__getitem__")을 정의하지 않으므로, `list[int]`, `dict[str, float]`, `tuple[str, bytes]`와 같은 표현식은 모두 [`__class_getitem__()`](#object.__class_getitem__ "object.__class_getitem__")이 호출되는 결과를 낳습니다:

```python
>>> # list has class "type" as its metaclass, like most classes:
>>> type(list)
<class 'type'>
>>> type(dict) == type(list) == type(tuple) == type(str) == type(bytes)
True
>>> # "list[int]" calls "list.__class_getitem__(int)"
>>> list[int]
list[int]
>>> # list.__class_getitem__ returns a GenericAlias object:
>>> type(list[int])
<class 'types.GenericAlias'>
```

하지만 클래스에 [`__getitem__()`](#object.__getitem__ "object.__getitem__")을 정의하는 사용자 정의 메타 클래스가 있으면, 클래스를 서브스크립션할 때 다른 동작이 일어날 수 있습니다. 이에 대한 예를 [`enum`](../library/enum.md#module-enum "enum: Implementation of an enumeration class.") 모듈에서 찾을 수 있습니다:

```python
>>> from enum import Enum
>>> class Menu(Enum):
...     """A breakfast menu"""
...     SPAM = 'spam'
...     BACON = 'bacon'
...
>>> # Enum classes have a custom metaclass:
>>> type(Menu)
<class 'enum.EnumType'>
>>> # EnumType defines __getitem__,
>>> # so __class_getitem__ is not called,
>>> # and the result is not a GenericAlias object:
>>> Menu['SPAM']
<Menu.SPAM: 'spam'>
>>> type(Menu['SPAM'])
<enum 'Menu'>
```

더 보기

**[PEP 560](https://peps.python.org/pep-0560/) - typing 모듈과 제네릭 형에 대한 코어 지원**
  [`__class_getitem__()`](#object.__class_getitem__ "object.__class_getitem__")을 소개하고, [서브스크립션](expressions.md#subscriptions)이 언제 [`__getitem__()`](#object.__getitem__ "object.__getitem__") 대신 `__class_getitem__()`을 호출하는 결과를 낳는지 설명합니다

### 3.3.6. 콜러블 객체 흉내 내기

**object.__call__(*self*[, *args...*])**
  인스턴스가 함수처럼 “호출될” 때 호출됩니다. 이 메서드가 정의되어 있으면, `x(arg1, arg2, ...)`는 대략 `type(x).__call__(x, arg1, ...)`로 변환됩니다. [`object`](../builtins/functions.md#object "object") 클래스 자체는 이 메서드를 제공하지 않습니다.

### 3.3.7. 컨테이너형 흉내 내기

컨테이너 객체를 구현하기 위해 다음 메서드들을 정의할 수 있습니다. 이 중 어느 것도 [`object`](../builtins/functions.md#object "object") 클래스 자체가 제공하지 않습니다. 컨테이너는 보통 ([`리스트`](../builtins/stdtypes.md#list "list")나 [`튜플`](../builtins/stdtypes.md#tuple "tuple") 같은) [시퀀스](../glossary.md#term-sequence)나 ([딕셔너리](../glossary.md#term-dictionary) 같은) [매핑](../glossary.md#term-mapping)이지만, 다른 컨테이너를 나타낼 수도 있습니다. 첫 번째 메서드 집합은 시퀀스를 흉내 내거나 매핑을 흉내 내는 데 사용됩니다. 차이점은, 시퀀스의 경우 허용되는 키가 *N*이 시퀀스의 길이일 때 `0 <= k < N`을 만족하는 정수 *k*이거나, 항목의 범위를 정의하는 [`slice`](../builtins/functions.md#slice "slice") 객체여야 한다는 것입니다. 매핑은 파이썬의 표준 [`딕셔너리`](../builtins/stdtypes.md#dict "dict") 객체와 비슷하게 동작하는 메서드 `keys()`, `values()`, `items()`, `get()`, `clear()`, `setdefault()`, `pop()`, `popitem()`, `copy()`, `update()`도 제공할 것을 권장합니다. [`collections.abc`](../library/collections.abc.md#module-collections.abc "collections.abc: Abstract base classes for containers") 모듈은 기본 메서드 집합 [`__getitem__()`](#object.__getitem__ "object.__getitem__"), [`__setitem__()`](#object.__setitem__ "object.__setitem__"), [`__delitem__()`](#object.__delitem__ "object.__delitem__"), `keys()`로부터 이런 메서드를 만드는 데 도움이 되는 [`MutableMapping`](../library/collections.abc.md#collections.abc.MutableMapping "collections.abc.MutableMapping") [추상 베이스 클래스](../glossary.md#term-abstract-base-class)를 제공합니다.

가변 시퀀스는 파이썬 표준 [`list`](../builtins/stdtypes.md#list "list") 객체처럼 메서드 [`append()`](../builtins/stdtypes.md#sequence.append "sequence.append"), [`clear()`](../builtins/stdtypes.md#sequence.clear "sequence.clear"), [`count()`](../builtins/stdtypes.md#sequence.count "sequence.count"), [`extend()`](../builtins/stdtypes.md#sequence.extend "sequence.extend"), [`index()`](../builtins/stdtypes.md#sequence.index "sequence.index"), [`insert()`](../builtins/stdtypes.md#sequence.insert "sequence.insert"), [`pop()`](../builtins/stdtypes.md#sequence.pop "sequence.pop"), [`remove()`](../builtins/stdtypes.md#sequence.remove "sequence.remove"), [`reverse()`](../builtins/stdtypes.md#sequence.reverse "sequence.reverse")를 제공해야 합니다. 마지막으로, 시퀀스 형은 아래에서 설명하는 메서드 [`__add__()`](#object.__add__ "object.__add__"), [`__radd__()`](#object.__radd__ "object.__radd__"), [`__iadd__()`](#object.__iadd__ "object.__iadd__"), [`__mul__()`](#object.__mul__ "object.__mul__"), [`__rmul__()`](#object.__rmul__ "object.__rmul__"), [`__imul__()`](#object.__imul__ "object.__imul__")을 정의해서 덧셈(이어 붙이기를 뜻합니다)과 곱셈(반복을 뜻합니다)을 구현해야 합니다. 다른 숫자 연산자는 정의하지 말아야 합니다.

`in` 연산자를 효율적으로 사용할 수 있도록 매핑과 시퀀스 모두 [`__contains__()`](#object.__contains__ "object.__contains__") 메서드를 구현할 것을 권장합니다. 매핑의 경우 `in`은 매핑의 키를 검색해야 하고, 시퀀스의 경우 값을 검색해야 합니다. 나아가 컨테이너를 효율적으로 이터레이션할 수 있도록 매핑과 시퀀스 모두 [`__iter__()`](#object.__iter__ "object.__iter__") 메서드를 구현할 것을 권장합니다. 매핑의 경우 `__iter__()`는 객체의 키를 이터레이트해야 하고, 시퀀스의 경우 값을 이터레이트해야 합니다.

**object.__len__(*self*)**
  내장 함수 [`len()`](../builtins/functions.md#len "len")을 구현하기 위해 호출됩니다. 객체의 길이를 `>=` 0인 정수로 반환해야 합니다. 또한, [`__bool__()`](#object.__bool__ "object.__bool__") 메서드를 정의하지 않고 `__len__()` 메서드가 0을 반환하는 객체는 불리언 문맥에서 거짓으로 간주됩니다.

  CPython에서는 길이가 최대 [`sys.maxsize`](../library/sys.md#sys.maxsize "sys.maxsize")일 것을 요구합니다. 길이가 `sys.maxsize`보다 크면 ([`len()`](../builtins/functions.md#len "len")과 같은) 일부 기능은 [`OverflowError`](../builtins/exceptions.md#OverflowError "OverflowError")를 발생시킬 수 있습니다. 논리값 검사에서 `OverflowError`가 발생하지 않도록 하려면, 객체는 [`__bool__()`](#object.__bool__ "object.__bool__") 메서드를 정의해야 합니다.

**object.__length_hint__(*self*)**
  [`operator.length_hint()`](../library/operator.md#operator.length_hint "operator.length_hint")를 구현하기 위해 호출됩니다. 객체의 추정 길이(실제 길이보다 크거나 작을 수 있습니다)를 반환해야 합니다. 길이는 `>=` 0인 정수여야 합니다. 반환 값은 [`NotImplemented`](../builtins/constants.md#NotImplemented "NotImplemented")일 수도 있는데, 이는 `__length_hint__` 메서드가 아예 존재하지 않는 것과 똑같이 취급됩니다. 이 메서드는 순전히 최적화이며 정확성을 위해 필요한 경우는 결코 없습니다.

  버전 3.4에 추가.

**object.__getitem__(*self*, *subscript*)**
  *서브스크립션*, 즉 `self[subscript]`를 구현하기 위해 호출됩니다. 문법에 대한 자세한 내용은 [서브스크립션과 슬라이싱](expressions.md#subscriptions)를 참조하세요.

  `__getitem__()`을 통해 서브스크립션을 지원하는 내장 객체에는 두 가지 유형이 있습니다:

  - **시퀀스**. 여기서 *subscript*([인덱스](../glossary.md#term-index)라고도 합니다)는 정수이거나 [`slice`](../builtins/functions.md#slice "slice") 객체여야 합니다. `slice` 객체와 음수 인덱스의 처리를 포함한 기대되는 동작은 [시퀀스 문서](#datamodel-sequences)를 참조하세요.
  - **매핑**. 여기서 *subscript*는 [키](../glossary.md#term-key)라고도 합니다. 기대되는 동작은 [매핑 문서](#datamodel-mappings)를 참조하세요.

  *subscript*의 형이 부적절하면 `__getitem__()`은 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")를 발생시켜야 합니다. *subscript*의 값이 부적절하면 `__getitem__()`은 [`LookupError`](../builtins/exceptions.md#LookupError "LookupError")나 그 서브 클래스 중 하나(시퀀스의 경우 [`IndexError`](../builtins/exceptions.md#IndexError "IndexError"), 매핑의 경우 [`KeyError`](../builtins/exceptions.md#KeyError "KeyError"))를 발생시켜야 합니다.

  참고

  슬라이싱은 `__getitem__()`, [`__setitem__()`](#object.__setitem__ "object.__setitem__"), [`__delitem__()`](#object.__delitem__ "object.__delitem__")이 처리합니다.

  ```python
  a[1:2] = b
  ```

  과 같은 호출은

  ```python
  a[slice(1, 2, None)] = b
  ```

  와 같이 변환되며, 다른 경우도 마찬가지입니다. 빠진 슬라이스 항목은 항상 `None`으로 채워집니다.

  참고

  (예를 들어 [`for`](compound_stmts.md#for) 루프에서 사용되는) 시퀀스 이터레이션 프로토콜은, 시퀀스의 끝을 제대로 감지할 수 있도록 잘못된 인덱스에 대해 [`IndexError`](../builtins/exceptions.md#IndexError "IndexError")가 발생할 것으로 기대합니다.

  참고

  *클래스*를 [서브스크립션할](expressions.md#subscriptions) 때, `__getitem__()` 대신 특수 클래스 메서드 [`__class_getitem__()`](#object.__class_getitem__ "object.__class_getitem__")이 호출될 수 있습니다. 더 자세한 내용은 [__class_getitem__ 대 __getitem__](#classgetitem-versus-getitem)을 참조하세요.

**object.__setitem__(*self*, *key*, *value*)**
  `self[key]` 로의 대입을 구현하기 위해 호출됩니다. [`__getitem__()`](#object.__getitem__ "object.__getitem__") 과 같은 주의가 필요합니다. 매핑의 경우에는, 객체가 키에 대해 값의 변경이나 새 키의 추가를 허락할 경우, 시퀀스의 경우는 항목이 교체될 수 있을 때만 구현되어야 합니다. 잘못된 *key* 값의 경우는 `__getitem__()` 에서와 같은 예외를 일으켜야 합니다.

**object.__delitem__(*self*, *key*)**
  `self[key]` 의 삭제를 구현하기 위해 호출됩니다. [`__getitem__()`](#object.__getitem__ "object.__getitem__") 과 같은 주의가 필요합니다. 매핑의 경우에는, 객체가 키의 삭제를 허락할 경우, 시퀀스의 경우는 항목이 시퀀스로부터 제거될 수 있을 때만 구현되어야 합니다. 잘못된 *key* 값의 경우는 `__getitem__()` 에서와 같은 예외를 일으켜야 합니다.

**object.__missing__(*self*, *key*)**
  [`dict`](../builtins/stdtypes.md#dict "dict").[`__getitem__()`](#object.__getitem__ "object.__getitem__") 이 dict 서브 클래스에서 키가 딕셔너리에 없으면 `self[key]` 를 구현하기 위해 호출합니다.

**object.__iter__(*self*)**
  이 메서드는 컨테이너에 대해 [이터레이터](../glossary.md#term-iterator)가 필요할 때 호출됩니다. 이 메서드는 컨테이너의 모든 객체를 이터레이트할 수 있는 새 이터레이터 객체를 반환해야 합니다. 매핑의 경우, 컨테이너의 키를 이터레이트해야 합니다.

**object.__reversed__(*self*)**
  [`reversed()`](../builtins/functions.md#reversed "reversed") 내장 함수가 역 이터레이션(reverse iteration)을 구현하기 위해 (있다면) 호출합니다. 컨테이너에 있는 객체들을 역 순으로 탐색하는 새 이터레이터 객체를 돌려줘야 합니다.

  [`__reversed__()`](#object.__reversed__ "object.__reversed__") 메서드가 제공되지 않으면, [`reversed()`](../builtins/functions.md#reversed "reversed") 내장함수는 시퀀스 프로토콜([`__len__()`](#object.__len__ "object.__len__") 과 [`__getitem__()`](#object.__getitem__ "object.__getitem__"))을 대안으로 사용합니다. 시퀀스 프로토콜을 지원하는 객체들은 `reversed()` 가 제공하는 것보다 더 효율적인 구현을 제공할 수 있을 때만 `__reversed__()` 를 제공해야 합니다.

멤버십 검사 연산자들([`in`](expressions.md#in) 과 [`not in`](expressions.md#not-in)) 은 보통 컨테이너에 대한 이터레이션으로 구현됩니다. 하지만, 컨테이너 객체는 더 효율적인 구현을 다음과 같은 특수 메서드를 통해 제공할 수 있습니다. 이 경우 객체는 이터러블일 필요도 없습니다.

**object.__contains__(*self*, *item*)**
  멤버십 검사 연산자를 구현하기 위해 호출됩니다. *item* 이 *self* 에 있으면 참을, 그렇지 않으면 거짓을 돌려줘야 합니다. 매핑 객체의 경우, 키-값 쌍이 아니라 매핑의 키가 고려되어야 합니다.

  [`__contains__()`](#object.__contains__ "object.__contains__") 를 정의하지 않는 객체의 경우, 멤버십 검사는 먼저 [`__iter__()`](#object.__iter__ "object.__iter__") 를 통한 이터레이션을 시도한 후, [`__getitem__()`](#object.__getitem__ "object.__getitem__") 을 통한 낡은 시퀀스 이터레이션 프로토콜을 시도합니다. [언어 레퍼런스의 이 절](expressions.md#membership-test-details)을 참고하십시오.

### 3.3.8. 숫자 형 흉내 내기

숫자 형을 흉내 내기 위해 다음과 같은 메서드들을 정의할 수 있습니다. 구현되는 특별한 종류의 숫자에 의해 지원되지 않는 연산들(예를 들어, 정수가 아닌 숫자들에 대한 비트 연산들)에 대응하는 메서드들을 정의되지 않은 채로 남겨두어야 합니다.

**object.__add__(*self*, *other*)**

**object.__sub__(*self*, *other*)**

**object.__mul__(*self*, *other*)**

**object.__matmul__(*self*, *other*)**

**object.__truediv__(*self*, *other*)**

**object.__floordiv__(*self*, *other*)**

**object.__mod__(*self*, *other*)**

**object.__divmod__(*self*, *other*)**

**object.__pow__(*self*, *other*[, *modulo*])**

**object.__lshift__(*self*, *other*)**

**object.__rshift__(*self*, *other*)**

**object.__and__(*self*, *other*)**

**object.__xor__(*self*, *other*)**

**object.__or__(*self*, *other*)**
  이 메서드들은 이항 산술 연산(`+`, `-`, `*`, `@`, `/`, `//`, `%`, [`divmod()`](../builtins/functions.md#divmod "divmod"), [`pow()`](../builtins/functions.md#pow "pow"), `**`, `<<`, `>>`, `&`, `^`, `|`)을 구현하기 위해 호출됩니다. 예를 들어, *x*가 [`__add__()`](#object.__add__ "object.__add__") 메서드가 있는 클래스의 인스턴스일 때, 표현식 `x + y`를 평가하기 위해 `type(x).__add__(x, y)`가 호출됩니다. [`__divmod__()`](#object.__divmod__ "object.__divmod__") 메서드는 [`__floordiv__()`](#object.__floordiv__ "object.__floordiv__")와 [`__mod__()`](#object.__mod__ "object.__mod__")를 사용하는 것과 동등해야 하며, [`__truediv__()`](#object.__truediv__ "object.__truediv__")와 관련되어서는 안 됩니다. 내장 `pow()` 함수의 인자 세 개짜리 버전을 지원하려면, [`__pow__()`](#object.__pow__ "object.__pow__")는 선택적인 세 번째 인자를 받아들이도록 정의되어야 함에 유의하세요.

  이 메서드 중 하나가 제공된 인자에 대한 연산을 지원하지 않으면, [`NotImplemented`](../builtins/constants.md#NotImplemented "NotImplemented")를 반환해야 합니다.

**object.__radd__(*self*, *other*)**

**object.__rsub__(*self*, *other*)**

**object.__rmul__(*self*, *other*)**

**object.__rmatmul__(*self*, *other*)**

**object.__rtruediv__(*self*, *other*)**

**object.__rfloordiv__(*self*, *other*)**

**object.__rmod__(*self*, *other*)**

**object.__rdivmod__(*self*, *other*)**

**object.__rpow__(*self*, *other*[, *modulo*])**

**object.__rlshift__(*self*, *other*)**

**object.__rrshift__(*self*, *other*)**

**object.__rand__(*self*, *other*)**

**object.__rxor__(*self*, *other*)**

**object.__ror__(*self*, *other*)**
  이 메서드들은 뒤집힌(뒤바뀐) 피연산자로 이항 산술 연산(`+`, `-`, `*`, `@`, `/`, `//`, `%`, [`divmod()`](../builtins/functions.md#divmod "divmod"), [`pow()`](../builtins/functions.md#pow "pow"), `**`, `<<`, `>>`, `&`, `^`, `|`)을 구현하기 위해 호출됩니다. 이 함수들은 피연산자들이 서로 다른 형일 때, 왼쪽 피연산자가 해당 연산을 지원하지 않거나 [[3]](#id22), 오른쪽 피연산자의 클래스가 왼쪽 피연산자의 클래스에서 파생된 경우에만 호출됩니다. [[4]](#id23) 예를 들어, *y*가 [`__rsub__()`](#object.__rsub__ "object.__rsub__") 메서드가 있는 클래스의 인스턴스일 때 표현식 `x - y`를 평가하기 위해, `type(x).__sub__(x, y)`가 [`NotImplemented`](../builtins/constants.md#NotImplemented "NotImplemented")를 반환하거나 `type(y)`가 `type(x)`의 서브 클래스이면 `type(y).__rsub__(y, x)`가 호출됩니다. [[5]](#id24)

  내장 [`pow()`](../builtins/functions.md#pow "pow") 함수의 인자 세 개짜리 버전을 지원하려면, [`__rpow__()`](#object.__rpow__ "object.__rpow__")는 선택적인 세 번째 인자를 받아들이도록 정의되어야 함에 유의하세요.

  버전 3.14에서 변경: 인자 세 개짜리 [`pow()`](../builtins/functions.md#pow "pow")는 이제 필요한 경우 [`__rpow__()`](#object.__rpow__ "object.__rpow__")를 호출하려고 합니다. 이전에는 인자 두 개짜리 `pow()`와 이항 거듭제곱 연산자에서만 호출되었습니다.

  참고

  만약 오른쪽 피연산자의 형이 왼쪽 피연산자의 형의 서브 클래스이고, 그 서브 클래스가 연산의 뒤집힌 메서드의 다른 구현을 제공하면, 이 메서드가 왼쪽 연산자의 뒤집히지 않은 메서드보다 먼저 호출됩니다. 이 동작은 서브 클래스가 조상들의 연산을 재정의할 수 있도록 합니다.

**object.__iadd__(*self*, *other*)**

**object.__isub__(*self*, *other*)**

**object.__imul__(*self*, *other*)**

**object.__imatmul__(*self*, *other*)**

**object.__itruediv__(*self*, *other*)**

**object.__ifloordiv__(*self*, *other*)**

**object.__imod__(*self*, *other*)**

**object.__ipow__(*self*, *other*[, *modulo*])**

**object.__ilshift__(*self*, *other*)**

**object.__irshift__(*self*, *other*)**

**object.__iand__(*self*, *other*)**

**object.__ixor__(*self*, *other*)**

**object.__ior__(*self*, *other*)**
  이 메서드들은 증분 산술 대입(`+=`, `-=`, `*=`, `@=`, `/=`, `//=`, `%=`, `**=`, `<<=`, `>>=`, `&=`, `^=`, `|=`)을 구현하기 위해 호출됩니다. 이 메서드들은 연산을 제자리에서 (*self*를 수정해서) 하려고 시도하고 결과(*self*일 수 있지만, 꼭 그래야 하는 것은 아닙니다)를 반환해야 합니다. 특정 메서드가 정의되지 않았거나 그 메서드가 [`NotImplemented`](../builtins/constants.md#NotImplemented "NotImplemented")를 반환하면, 증분 대입은 일반 메서드를 대안으로 사용합니다. 예를 들어, *x*가 [`__iadd__()`](#object.__iadd__ "object.__iadd__") 메서드가 있는 클래스의 인스턴스이면, `x += y`는 `x = x.__iadd__(y)`와 동등합니다. `__iadd__()`가 존재하지 않거나 `x.__iadd__(y)`가 `NotImplemented`를 반환하면, `x + y`를 평가할 때처럼 `x.__add__(y)`와 `y.__radd__(x)`가 고려됩니다. 어떤 상황에서는 증분 대입이 예상치 못한 에러를 낳을 수 있지만([덧셈은 작동하는데, 왜 a_tuple[i] += [‘item’]이 예외를 일으킵니까?](../faq/programming.md#faq-augmented-assignment-tuple-error)를 참조하세요), 이 동작은 사실 데이터 모델의 일부입니다.

**object.__neg__(*self*)**

**object.__pos__(*self*)**

**object.__abs__(*self*)**

**object.__invert__(*self*)**
  일 항 산술 연산(`-`, `+`, [`abs()`](../builtins/functions.md#abs "abs"), `~`)을 구현하기 위해 호출됩니다.

**object.__complex__(*self*)**

**object.__int__(*self*)**

**object.__float__(*self*)**
  내장 함수 [`complex()`](../builtins/functions.md#complex "complex"), [`int()`](../builtins/functions.md#int "int"), [`float()`](../builtins/functions.md#float "float")를 구현하기 위해 호출됩니다. 적절한 형의 값을 돌려줘야 합니다.

**object.__index__(*self*)**
  [`operator.index()`](../library/operator.md#operator.index "operator.index") 를 구현하기 위해 호출되고, 파이썬이 숫자 객체를 정수 객체로 손실 없이 변환해야 할 때(슬라이싱이나 내장 [`bin()`](../builtins/functions.md#bin "bin"), [`hex()`](../builtins/functions.md#hex "hex"), [`oct()`](../builtins/functions.md#oct "oct") 함수들에서와같이)마다 호출됩니다. 이 메서드의 존재는 숫자 객체가 정수 형임을 가리킵니다. 반드시 정수를 돌려줘야 합니다.

  [`__int__()`](#object.__int__ "object.__int__"), [`__float__()`](#object.__float__ "object.__float__") 및 [`__complex__()`](#object.__complex__ "object.__complex__")가 정의되어 있지 않으면, 해당 내장 함수 [`int()`](../builtins/functions.md#int "int"), [`float()`](../builtins/functions.md#float "float") 및 [`complex()`](../builtins/functions.md#complex "complex")는 [`__index__()`](#object.__index__ "object.__index__")를 사용합니다.

**object.__round__(*self*[, *ndigits*])**

**object.__trunc__(*self*)**

**object.__floor__(*self*)**

**object.__ceil__(*self*)**
  내장 함수 [`round()`](../builtins/functions.md#round "round")와 [`math`](../library/math.md#module-math "math: Mathematical functions (sin() etc.).") 함수 [`trunc()`](../library/math.md#math.trunc "math.trunc"), [`floor()`](../library/math.md#math.floor "math.floor"), [`ceil()`](../library/math.md#math.ceil "math.ceil") 을 구현하기 위해 호출됩니다. *ndigits* 가 `__round__()` 로 전달되지 않는 한, 이 메서드들은 모두 [`Integral`](../library/numbers.md#numbers.Integral "numbers.Integral") (보통 [`int`](../builtins/functions.md#int "int")) 로 잘린 객체의 값을 돌려줘야 합니다.

  버전 3.14에서 변경: [`int()`](../builtins/functions.md#int "int")는 더 이상 [`__trunc__()`](#object.__trunc__ "object.__trunc__") 메서드로 위임하지 않습니다.

### 3.3.9. with 문 컨텍스트 관리자

*컨텍스트 관리자 (context manager)* 는 [`with`](compound_stmts.md#with) 문을 실행할 때 자리 잡는 실행 컨텍스트(context)를 정의하는 객체입니다. 코드 블록의 실행을 위해, 컨텍스트 관리자는 원하는 실행시간 컨텍스트로의 진입과 탈출을 처리합니다. 컨텍스트 관리자는 보통 `with` 문([with 문](compound_stmts.md#with) 섹션에서 설명합니다)으로 시작되지만, 그들의 메서드를 호출해서 직접 사용할 수도 있습니다.

컨텍스트 관리자의 전형적인 용도에는 다양한 종류의 전역 상태(global state)를 보관하고 복구하는 것, 자원을 로킹(locking)하고 언로킹(unlocking)하는 것, 열린 파일을 닫는 것 등이 있습니다.

컨텍스트 관리자에 대한 자세한 정보는 [컨텍스트 관리자 형](../builtins/stdtypes.md#typecontextmanager)를 참조하세요. [`object`](../builtins/functions.md#object "object") 클래스 자체는 컨텍스트 관리자 메서드를 제공하지 않습니다.

**object.__enter__(*self*)**
  이 객체와 연관된 실행시간 컨텍스트에 진입합니다. [`with`](compound_stmts.md#with) 문은 `as` 절로 지정된 대상이 있다면, 이 메서드의 반환 값을 연결합니다.

**object.__exit__(*self*, *exc_type*, *exc_value*, *traceback*)**
  이 객체와 연관된 실행시간 컨텍스트를 종료합니다. 매개변수들은 컨텍스트에서 벗어나게 만든 예외를 기술합니다. 만약 컨텍스트가 예외 없이 종료한다면, 세 인자 모두 [`None`](../builtins/constants.md#None "None") 이 됩니다.

  만약 예외가 제공되고, 메서드가 예외를 중지시키고 싶으면 (즉 확산하는 것을 막으려면) 참(true)을 돌려줘야 합니다. 그렇지 않으면 예외는 이 메서드가 종료한 후에 계속 진행됩니다.

  [`__exit__()`](#object.__exit__ "object.__exit__") 메서드는 전달된 예외를 다시 발생시키지 말아야 함에 유의하세요. 이는 호출자의 책임입니다.

더 보기

**[PEP 343](https://peps.python.org/pep-0343/) - “with” 문**
  파이썬 [`with`](compound_stmts.md#with) 문에 대한 규격, 배경, 예.

### 3.3.10. 클래스 패턴 매칭에서 위치 인자를 사용자 정의하기

패턴에서 클래스 이름을 사용할 때, 패턴의 위치 인자는 기본적으로 허용되지 않습니다. 즉, `case MyClass(x, y)`는 `MyClass`의 특별한 지원이 없으면 보통 유효하지 않습니다. 그런 종류의 패턴을 사용할 수 있으려면, 클래스가 *__match_args__* 어트리뷰트를 정의해야 합니다.

**object.__match_args__**
  이 클래스 변수에는 문자열의 튜플을 대입할 수 있습니다. 이 클래스가 위치 인자가 있는 클래스 패턴에서 사용되면, 각 위치 인자는 *__match_args__*에서 대응하는 값을 키워드로 사용하는 키워드 인자로 변환됩니다. 이 어트리뷰트가 없는 것은 `()`로 설정된 것과 동등합니다.

예를 들어, `MyClass.__match_args__`가 `\ ("left", "center", "right")`이면, `case MyClass(x, y)`가 `case MyClass(left=x, center=y)`와 동등함을 뜻합니다. 패턴의 인자 수는 *__match_args__*의 요소 수보다 작거나 같아야 함에 유의하세요. 더 크면, 패턴 매치 시도는 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")를 발생시킵니다.

버전 3.10에 추가.

더 보기

**[PEP 634](https://peps.python.org/pep-0634/) - 구조적 패턴 매칭**
  파이썬 `match` 문의 명세.

### 3.3.11. 버퍼 형 흉내 내기

[버퍼 프로토콜](https://docs.python.org/3.15/c-api/buffer.html#bufferobjects)은 파이썬 객체가 저수준 메모리 배열에 대한 효율적인 접근을 노출하는 방법을 제공합니다. 이 프로토콜은 [`bytes`](../builtins/stdtypes.md#bytes "bytes")와 [`memoryview`](../builtins/stdtypes.md#memoryview "memoryview") 같은 내장형이 구현하며, 제삼자 라이브러리가 추가적인 버퍼 형을 정의할 수 있습니다.

버퍼 형은 보통 C로 구현되지만, 파이썬에서 이 프로토콜을 구현할 수도 있습니다.

**object.__buffer__(*self*, *flags*)**
  *self*에서 버퍼를 요청할 때 (예를 들어, [`memoryview`](../builtins/stdtypes.md#memoryview "memoryview") 생성자에 의해) 호출됩니다. *flags* 인자는 요청된 버퍼의 종류를 나타내는 정수로, 예를 들어 반환된 버퍼가 읽기 전용인지 쓰기 가능한지에 영향을 줍니다. [`inspect.BufferFlags`](../library/inspect.md#inspect.BufferFlags "inspect.BufferFlags")는 플래그를 해석하는 편리한 방법을 제공합니다. 이 메서드는 `memoryview` 객체를 반환해야 합니다.

  **스레드 안전성:** [자유 스레드](../glossary.md#term-free-threading) 파이썬에서, 구현은 모든 내부 내보내기(export) 카운터를 원자적 연산을 사용해서 관리해야 합니다. 이 메서드는 여러 스레드에서 동시에 호출해도 안전해야 하고, 반환된 버퍼의 하부 데이터는 해당하는 [`__release_buffer__()`](#object.__release_buffer__ "object.__release_buffer__") 호출이 완료될 때까지 유효해야 합니다. 자세한 내용은 [memoryview 객체의 스레드 안전](../builtins/threadsafety.md#thread-safety-memoryview)를 참조하세요.

**object.__release_buffer__(*self*, *buffer*)**
  버퍼가 더는 필요 없을 때 호출됩니다. *buffer* 인자는 이전에 [`__buffer__()`](#object.__buffer__ "object.__buffer__")가 반환한 [`memoryview`](../builtins/stdtypes.md#memoryview "memoryview") 객체입니다. 이 메서드는 버퍼와 연관된 모든 자원을 해제해야 합니다. 이 메서드는 `None`을 반환해야 합니다.

  **스레드 안전성:** [자유 스레드](../glossary.md#term-free-threading) 파이썬에서, 모든 내보내기 카운터의 감소는 원자적 연산을 사용해야 합니다. 마지막 해제가 다른 스레드의 동시 해제와 경쟁할 수 있으므로, 자원 정리는 스레드 안전해야 합니다.

  정리를 할 필요가 없는 버퍼 객체는 이 메서드를 구현하지 않아도 됩니다.

버전 3.12에 추가.

더 보기

**[PEP 688](https://peps.python.org/pep-0688/) - 파이썬에서 버퍼 프로토콜에 접근할 수 있게 하기**
  파이썬 `__buffer__`와 `__release_buffer__` 메서드를 소개합니다.

**[`collections.abc.Buffer`](../library/collections.abc.md#collections.abc.Buffer "collections.abc.Buffer")**
  버퍼 형을 위한 ABC.

### 3.3.12. 어노테이션

함수, 클래스, 모듈은 [어노테이션](../glossary.md#term-annotation)을 포함할 수 있는데, 이는 심볼에 정보(보통 [형 힌트](../glossary.md#term-type-hint))를 연관시키는 방법입니다.

**object.__annotations__**
  이 어트리뷰트는 객체의 어노테이션을 담고 있습니다. [지연 평가되므로](executionmodel.md#lazy-evaluation), 이 어트리뷰트에 접근하면 임의의 코드가 실행되고 예외가 발생할 수 있습니다. 평가에 성공하면, 이 어트리뷰트는 변수 이름에서 어노테이션으로의 매핑인 딕셔너리로 설정됩니다.

  버전 3.14에서 변경: 이제 어노테이션이 지연 평가됩니다.

**object.__annotate__(*format*)**
  [어노테이트 함수](../glossary.md#term-annotate-function). 어트리뷰트/매개변수 이름을 그 어노테이션 값에 매핑하는 새 딕셔너리 객체를 반환합니다.

  어노테이션 값이 제공될 형식을 지정하는 format 매개변수를 받습니다. [`annotationlib.Format`](../library/annotationlib.md#annotationlib.Format "annotationlib.Format") 열거형의 멤버이거나, 열거형의 멤버에 해당하는 값을 가진 정수여야 합니다.

  어노테이트 함수가 요청된 형식을 지원하지 않으면 [`NotImplementedError`](../builtins/exceptions.md#NotImplementedError "NotImplementedError")를 발생시켜야 합니다. 어노테이트 함수는 항상 [`VALUE`](../library/annotationlib.md#annotationlib.Format.VALUE "annotationlib.Format.VALUE") 형식을 지원해야 합니다. 이 형식으로 호출될 때 [`NotImplementedError()`](../builtins/exceptions.md#NotImplementedError "NotImplementedError")를 발생시켜서는 안 됩니다.

  [`VALUE`](../library/annotationlib.md#annotationlib.Format.VALUE "annotationlib.Format.VALUE") 형식으로 호출될 때, 어노테이트 함수는 [`NameError`](../builtins/exceptions.md#NameError "NameError")를 발생시킬 수 있습니다. 다른 형식을 요청해서 호출될 때는 `NameError`를 발생시켜서는 안 됩니다.

  객체에 어노테이션이 없으면, [`__annotate__`](#object.__annotate__ "object.__annotate__")는 빈 딕셔너리를 반환하는 함수로 설정하기보다는 `None`으로 설정하는 것이 바람직합니다 (삭제할 수는 없습니다).

  버전 3.14에 추가.

더 보기

**[PEP 649](https://peps.python.org/pep-0649/): 디스크립터를 사용한 어노테이션의 지연된 평가**
  어노테이션의 지연 평가와 `__annotate__` 함수를 소개합니다.

### 3.3.13. 특수 메서드 조회

사용자 정의 클래스의 경우, 묵시적인 특수 메서드의 호출은 객체의 인스턴스 딕셔너리가 아닌 객체의 형에 정의되어 있을 때만 올바르게 동작함이 보장됩니다. 이런 동작은 다음과 같은 코드가 예외를 일으키는 원인입니다:

```python
>>> class C:
...     pass
...
>>> c = C()
>>> c.__len__ = lambda: 5
>>> len(c)
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
TypeError: object of type 'C' has no len()
```

이 동작의 근거는 형 객체를 포함한 모든 객체가 구현하는 [`__hash__()`](#object.__hash__ "object.__hash__")와 [`__repr__()`](#object.__repr__ "object.__repr__") 같은 여러 특수 메서드에 있습니다. 이 메서드들의 묵시적 조회가 일반적인 조회 절차를 사용한다면, 형 객체 자체에 대해 호출될 때 실패할 것입니다:

```python
>>> 1 .__hash__() == hash(1)
True
>>> int.__hash__() == hash(int)
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
TypeError: descriptor '__hash__' of 'int' object needs an argument
```

클래스의 연결되지 않은 메서드를 호출하려는 이런 식의 잘못된 시도는 종종 ‘메타 클래스 혼란(metaclass confusion)’ 이라고 불리고, 특수 메서드를 조회할 때 인스턴스를 우회하는 방법으로 피할 수 있습니다.

```python
>>> type(1).__hash__(1) == hash(1)
True
>>> type(int).__hash__(int) == hash(int)
True
```

정확성을 위해 인스턴스 어트리뷰트를 우회하는 것에 더해, 묵시적 특수 메서드 조회는 일반적으로 객체의 메타 클래스의 [`__getattribute__()`](#object.__getattribute__ "object.__getattribute__") 메서드조차 우회합니다:

```python
>>> class Meta(type):
...     def __getattribute__(*args):
...         print("Metaclass getattribute invoked")
...         return type.__getattribute__(*args)
...
>>> class C(object, metaclass=Meta):
...     def __len__(self):
...         return 10
...     def __getattribute__(*args):
...         print("Class getattribute invoked")
...         return object.__getattribute__(*args)
...
>>> c = C()
>>> c.__len__()                 # Explicit lookup via instance
Class getattribute invoked
10
>>> type(c).__len__(c)          # Explicit lookup via type
Metaclass getattribute invoked
10
>>> len(c)                      # Implicit lookup
10
```

이런 식으로 [`__getattribute__()`](#object.__getattribute__ "object.__getattribute__") 장치를 우회하면 특수 메서드의 처리에서 약간의 유연성을 희생하는 대신 (특수 메서드가 인터프리터에 의해 일관되게 호출되려면 *반드시* 클래스 객체 자체에 설정되어야 합니다), 인터프리터 내부에서 속도를 최적화할 수 있는 상당한 여지를 제공합니다.

## 3.4. 코루틴(Coroutines)

### 3.4.1. 어웨이터블 객체(Awaitable Objects)

[어웨이터블](../glossary.md#term-awaitable) 객체는 일반적으로 [`__await__()`](#object.__await__ "object.__await__") 메서드를 구현합니다. [`async def`](compound_stmts.md#async-def) 함수가 반환하는 [코루틴 객체](../glossary.md#term-coroutine)는 어웨이터블입니다.

참고

[`types.coroutine()`](../library/types.md#types.coroutine "types.coroutine")으로 데코레이트된 제너레이터가 반환하는 [제너레이터 이터레이터](../glossary.md#term-generator-iterator) 객체도 어웨이터블이지만, [`__await__()`](#object.__await__ "object.__await__")를 구현하지는 않습니다.

**object.__await__(*self*)**
  [이터레이터](../glossary.md#term-iterator)를 반환해야 합니다. [어웨이터블](../glossary.md#term-awaitable) 객체를 구현하는 데 사용해야 합니다. 예를 들어, [`asyncio.Future`](../library/asyncio-future.md#asyncio.Future "asyncio.Future")는 [`await`](expressions.md#await) 표현식과 호환되도록 이 메서드를 구현합니다. [`object`](../builtins/functions.md#object "object") 클래스 자체는 어웨이터블이 아니며 이 메서드를 제공하지 않습니다.

  참고

  언어는 `__await__`가 반환한 이터레이터가 산출하는 객체의 형이나 값에 어떤 제한도 두지 않습니다. 이는 [어웨이터블](../glossary.md#term-awaitable) 객체를 관리할 비동기 실행 프레임워크(예를 들어 [`asyncio`](../library/asyncio.md#module-asyncio "asyncio: Asynchronous I/O."))의 구현에 따라 다르기 때문입니다.

버전 3.5에 추가.

더 보기

[**PEP 492**](https://peps.python.org/pep-0492/) 가 어웨이터블 객체에 대한 더 자세한 정보를 포함하고 있습니다.

### 3.4.2. 코루틴 객체(Coroutine Objects)

[코루틴 객체](../glossary.md#term-coroutine)는 [어웨이터블](../glossary.md#term-awaitable) 객체입니다. 코루틴의 실행은 [`__await__()`](#object.__await__ "object.__await__")를 호출하고 그 결과를 이터레이트해서 제어할 수 있습니다. 코루틴이 실행을 마치고 반환하면, 이터레이터는 [`StopIteration`](../builtins/exceptions.md#StopIteration "StopIteration")을 발생시키고, 예외의 [`value`](../builtins/exceptions.md#StopIteration.value "StopIteration.value") 어트리뷰트가 반환 값을 담습니다. 코루틴이 예외를 발생시키면, 이터레이터에 의해 전파됩니다. 코루틴은 처리되지 않은 `StopIteration` 예외를 직접 발생시키지 말아야 합니다.

코루틴은 다음에 나열하는 메서드들 또한 갖고 있는데, 제너레이터([제너레이터 이터레이터](../builtins/stdtypes.md#generator-methods) 를 보십시오)의 것들과 닮았습니다. 하지만, 제너레이터와는 달리, 코루틴은 이터레이션을 직접 지원하지는 않습니다.

코루틴은 각각 산출(yield), 전송(send), 반환(return) 값의 형에 대한 [제네릭](../library/typing.md#generics)입니다.

버전 3.5.2에서 변경: 코루틴을 두 번 await 하면 [`RuntimeError`](../builtins/exceptions.md#RuntimeError "RuntimeError") 를 일으킵니다.

**coroutine.send(*value*)**
  코루틴의 실행을 시작하거나 재개합니다. *value*가 `None`이면, [`__await__()`](#object.__await__ "object.__await__")가 반환한 이터레이터를 전진시키는 것과 동등합니다. *value*가 `None`이 아니면, 이 메서드는 코루틴을 일시 중단시킨 이터레이터의 [`send()`](../builtins/stdtypes.md#generator.send "generator.send") 메서드에 위임합니다. 결과(반환 값, [`StopIteration`](../builtins/exceptions.md#StopIteration "StopIteration"), 또는 다른 예외)는 위에서 설명한 `__await__()` 반환 값을 이터레이트할 때와 같습니다.

**coroutine.throw(*value*)**

**coroutine.throw(*type*[, *value*[, *traceback*]])**
  코루틴에서 지정된 예외를 발생시킵니다. 이 메서드는 코루틴을 일시 중단시킨 이터레이터에 [`throw()`](../builtins/stdtypes.md#generator.throw "generator.throw") 메서드가 있으면 그 메서드에 위임합니다. 그렇지 않으면, 일시 중단 지점에서 예외가 발생합니다. 결과(반환 값, [`StopIteration`](../builtins/exceptions.md#StopIteration "StopIteration"), 또는 다른 예외)는 위에서 설명한 [`__await__()`](#object.__await__ "object.__await__") 반환 값을 이터레이트할 때와 같습니다. 예외가 코루틴에서 잡히지 않으면, 호출자에게 다시 전파됩니다.

  버전 3.12에서 변경: 두 번째 서명 (type[, value[, traceback]])는 폐지되었으며, 향후 파이썬 버전에서 제거될 수 있습니다.

**coroutine.close()**
  코루틴이 자신을 정리하고 종료하도록 만듭니다. 만약 코루틴이 일시 중지 중이면, 이 메서드는 먼저 코루틴이 일시 중지되도록 한 이터레이터의 [`close()`](../builtins/stdtypes.md#generator.close "generator.close") 메서드로 위임합니다(그런 메서드를 가지는 경우). 그런 다음 일시 중지지점에서 [`GeneratorExit`](../builtins/exceptions.md#GeneratorExit "GeneratorExit") 를 발생시키는데, 코루틴이 즉시 자신을 정리하도록 만듭니다. 마지막으로 코루틴에 실행을 종료했다고 표시하는데, 아직 시작하지조차 않았을 때도 그렇다.

  코루틴 객체가 파괴될 때는 위의 프로세스에 따라 자동으로 닫힙니다(closed).

### 3.4.3. 비동기 이터레이터(Asynchronous Iterators)

*비동기 이터레이터* 는 자신의 `__anext__` 메서드에서 비동기 코드를 호출할 수 있습니다.

비동기 이터레이터는 [`async for`](compound_stmts.md#async-for) 문에서 사용될 수 있습니다.

[`object`](../builtins/functions.md#object "object") 클래스 자체는 이 메서드들을 제공하지 않습니다.

**object.__aiter__(*self*)**
  *비동기 이터레이터* 객체를 돌려줘야 합니다.

**object.__anext__(*self*)**
  이터레이터의 다음 값을 주는 *어웨이터블* 을 돌려줘야 합니다. 이터레이션이 끝나면 [`StopAsyncIteration`](../builtins/exceptions.md#StopAsyncIteration "StopAsyncIteration") 에러를 일으켜야 합니다.

비동기 이터러블 객체의 예:

```python
class Reader:
    async def readline(self):
        ...

    def __aiter__(self):
        return self

    async def __anext__(self):
        val = await self.readline()
        if val == b'':
            raise StopAsyncIteration
        return val
```

버전 3.5에 추가.

버전 3.7에서 변경: 파이썬 3.7 이전에는, [`__aiter__()`](#object.__aiter__ "object.__aiter__")가 [비동기 이터레이터](../glossary.md#term-asynchronous-iterator)로 결정되는 *어웨이터블*을 반환할 수 있었습니다.

파이썬 3.7부터, [`__aiter__()`](#object.__aiter__ "object.__aiter__")는 비동기 이터레이터 객체를 반환해야 합니다. 다른 것을 반환하면 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError") 에러가 발생합니다.

### 3.4.4. 비동기 컨텍스트 관리자

*비동기 컨텍스트 관리자(asynchronous context manager)* 는 `__aenter__` 와 `__aexit__` 메서드에서 실행을 일시 중지할 수 있는 *컨텍스트 관리자* 입니다.

비동기 컨텍스트 관리자는 [`async with`](compound_stmts.md#async-with) 문에서 사용될 수 있습니다.

[`object`](../builtins/functions.md#object "object") 클래스 자체는 이 메서드들을 제공하지 않습니다.

**object.__aenter__(*self*)**
  의미상 [`__enter__()`](#object.__enter__ "object.__enter__")와 비슷하지만, 유일한 차이점은 *어웨이터블*을 반환해야 한다는 것입니다.

**object.__aexit__(*self*, *exc_type*, *exc_value*, *traceback*)**
  의미상 [`__exit__()`](#object.__exit__ "object.__exit__")와 비슷하지만, 유일한 차이점은 *어웨이터블*을 반환해야 한다는 것입니다.

비동기 컨텍스트 관리자 클래스의 예:

```python
class AsyncContextManager:
    async def __aenter__(self):
        await log('entering context')

    async def __aexit__(self, exc_type, exc, tb):
        await log('exiting context')
```

버전 3.5에 추가.

각주

[[1](#id1)]

어떤 제한된 조건으로, 어떤 경우에 객체의 형을 변경하는 것이 *가능합니다*. 하지만 잘못 다뤄지면 아주 괴상한 결과로 이어질 수 있으므로 일반적으로 좋은 생각이 아닙니다.

[[2](#id12)]

[`__hash__()`](#object.__hash__ "object.__hash__"), [`__iter__()`](#object.__iter__ "object.__iter__"), [`__reversed__()`](#object.__reversed__ "object.__reversed__"), [`__contains__()`](#object.__contains__ "object.__contains__"), [`__class_getitem__()`](#object.__class_getitem__ "object.__class_getitem__"), [`__fspath__()`](../library/os.md#os.PathLike.__fspath__ "os.PathLike.__fspath__") 메서드는 이를 위한 특별한 처리를 갖고 있습니다. 다른 메서드들도 여전히 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")를 발생시키지만, `None`이 콜러블이 아니라는 동작에 의존해서 그렇게 할 수도 있습니다.

[[3](#id16)]

여기서 “지원하지 않는다”는 것은 클래스에 그런 메서드가 없거나, 메서드가 [`NotImplemented`](../builtins/constants.md#NotImplemented "NotImplemented")를 반환한다는 뜻입니다. 오른쪽 피연산자의 뒤집힌 메서드를 대안으로 사용하도록 강제하고 싶다면 메서드를 `None`으로 설정하지 마세요. 그렇게 하면 반대로 그런 대안 사용을 명시적으로 *차단하는* 효과가 납니다.

[[4](#id17)]

같은 형의 피연산자의 경우, 뒤집히지 않은 메서드([`__add__()`](#object.__add__ "object.__add__") 같은)가 실패하면 그 연산은 지원되지 않는 것으로 가정합니다. 뒤집힌 메서드가 호출되지 않는 이유가 이것입니다.

[[5](#id18)]

오른쪽 피연산자의 형이 왼쪽 피연산자의 형의 서브 클래스이면, 뒤집힌 메서드가 우선권을 가지므로 서브 클래스가 조상의 연산을 재정의할 수 있습니다.
