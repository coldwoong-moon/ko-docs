<!-- 원문: https://docs.python.org/3.15/library/copy.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `copy` — 얕은 복사와 깊은 복사 연산

**소스 코드:** [Lib/copy.py](https://github.com/python/cpython/tree/3.15/Lib/copy.py)

---

파이썬에서 대입문은 객체를 복사하지 않고, 대상과 객체 사이에 바인딩을 만듭니다.가변(mutable) 컬렉션 또는 가변(mutable) 항목들을 포함한 컬렉션의 경우때로 컬렉션을 변경하지 않고 사본을 변경하기 위해 복사가 필요합니다.이 모듈은 일반적인 얕은 복사와 깊은 복사 연산을 제공합니다. (아래 설명 참고)

인터페이스 요약:

**copy.copy(*obj*)**
  *obj*의 얕은 사본을 반환합니다.

**copy.deepcopy(*obj*[, *memo*])**
  *obj*의 깊은 사본을 반환합니다.

**copy.replace(*obj*, */*, *changes*)**
  *obj*와 같은 형의 새 객체를 만들고, 필드를 *changes*의 값으로 교체합니다.

  버전 3.13에 추가.

**exception copy.Error**
  모듈 특정 에러의 경우 발생됩니다.

얕은 복사와 깊은 복사의 차이점은복합 객체(리스트 또는 클래스 인스턴스들과 같은 다른 객체를 포함한 객체)에만 유효합니다.

- *얕은 복사*는 새로운 복합 객체를 만들고,(가능한 범위까지) 원본 객체를 가리키는 *참조*를 새로운 복합 객체에 삽입합니다.
- *깊은 복사*는 새로운 복합 객체를 만들고,재귀적으로 원본 객체의 *사본*을 새로 만든 복합 객체에 삽입합니다.

깊은 복사 연산은 얕은 복사 연산에는 없는 두 가지 문제가 있습니다:

- 재귀 객체(직접적 또는 간접적으로 자신에 대한 참조를 포함하는 복합 객체)는 순환 루프의 원인이 될 수 있습니다.
- 깊은 복사는 모든 것을 복사하기 때문에, 지나치게 많이 복사할 수 있습니다. 가령, 복사본 간에 공유할 의도가 있는 것까지도.

[`deepcopy()`](#copy.deepcopy "copy.deepcopy") 함수는 다음과 같은 방법으로 이 문제들을 피합니다:

- 현재 복사 패스 중에 이미 복사된 객체의 `memo` 딕셔너리를 가지고 있습니다; 그리고
- 사용자 정의 클래스가 복사 연산 또는 복사된 구성요소 집합을 재정의하도록 합니다.

이 모듈은 모듈, 메서드, 스택 트레이스, 스택 프레임, 파일, 소켓, 윈도우나 그 비슷한 유형들은 복사하지 않습니다. 원래 객체를 변화시키지 않고 반환함으로써 함수와 클래스를 (얕고 깊게) “복사” 합니다; 이것은 [`pickle`](pickle.md#module-pickle "pickle: Convert Python objects to streams of bytes and back.") 모듈로 처리되는 방식과 호환됩니다.

많은 컬렉션의 얕은 사본은 해당하는 `copy()` 메서드(가령 [`list.copy()`](../builtins/stdtypes.md#list.copy "list.copy"), [`dict.copy()`](../builtins/stdtypes.md#dict.copy "dict.copy") 또는 [`set.copy()`](../builtins/stdtypes.md#set.copy "set.copy"))를 사용하여 만들 수 있고, 시퀀스(가령 리스트나 bytearray)의 얕은 사본은 전체 시퀀스의 슬라이스(`sequence[:]`)를 만들어서 만들 수 있습니다. 그러나 이러한 메서드와 슬라이싱은 서브 클래스의 인스턴스를 복사할 때 베이스형의 인스턴스를 만들 수 있지만, [`copy.copy()`](#copy.copy "copy.copy")는 일반적으로 같은 형의 인스턴스를 반환합니다.

클래스는 피클링을 제어하는 데 사용하는 것과 같은 인터페이스를 사용하여 복사를 제어할 수 있습니다. 이러한 메서드에 대한 정보는 모듈 [`pickle`](pickle.md#module-pickle "pickle: Convert Python objects to streams of bytes and back.")의 설명을 참조하세요. 실제로, `copy` 모듈은 [`copyreg`](copyreg.md#module-copyreg "copyreg: Register pickle support functions.") 모듈에서 등록된 피클 함수를 사용합니다.

클래스가 자체적으로 복사 구현을 정의하기 위해선, [`__copy__()`](#object.__copy__ "object.__copy__") 와 [`__deepcopy__()`](#object.__deepcopy__ "object.__deepcopy__") 같은 특수 메서드를 정의할 수 있습니다.

**object.__copy__(*self*)**
  얕은 복사 연산을 실행하기 위해 호출됩니다; 추가적인 인자를 전달 하지 않습니다.

**object.__deepcopy__(*self*, *memo*)**
  깊은 복사 연산을 실행하기 위해 호출됩니다; *memo* 딕셔너리가 하나의 인자로 전달됩니다. `__deepcopy__` 구현에서 구성요소의 깊은 복사를 만들기 위해선, 구성요소를 첫 번째 인자로 하고 *memo* 딕셔너리를 두 번째 인자로 하여 [`deepcopy()`](#copy.deepcopy "copy.deepcopy") 함수를 호출해야 합니다. *memo* 딕셔너리는 불투명 객체로 취급해야 합니다.

함수 `copy.replace()`는 [`copy()`](#copy.copy "copy.copy")와 [`deepcopy()`](#copy.deepcopy "copy.deepcopy")보다 더 제한적이며, [`namedtuple()`](collections.md#collections.namedtuple "collections.namedtuple")로 만든 네임드 튜플, [`dataclasses`](dataclasses.md#module-dataclasses "dataclasses: Generate special methods on user-defined classes.") 및 메서드 [`__replace__()`](#object.__replace__ "object.__replace__")를 정의하는 다른 클래스만 지원합니다.

**object.__replace__(*self*, */*, *changes*)**
  이 메서드는 같은 형의 새 객체를 만들고, 필드를 *changes*의 값으로 교체해야 합니다.

  버전 3.13에 추가.

더 보기

**모듈 [`pickle`](pickle.md#module-pickle "pickle: Convert Python objects to streams of bytes and back.")**
  객체 상태 조회와 복원을 지원하는데 사용되는 특수 메서드에 관한 논의
