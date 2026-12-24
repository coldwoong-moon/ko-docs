<!-- 원문: https://numpy.org/doc/stable/reference/swig.testing.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.i 타입맵 테스트하기

## 소개

`numpy.i` [SWIG](https://www.swig.org/) 인터페이스 파일에 대한 테스트를 작성하는 것은 조합의 수 때문에 골치 아픈 일입니다. 현재 12가지 데이터 타입이 지원되고 각각 74가지 인수 시그니처가 있어, 총 888개의 타입맵이 “기본으로” 지원됩니다. 그리고 이 타입맵마다 올바른 입력과 잘못된 입력 모두에 대해 예상 동작을 검증하려면 여러 단위 테스트가 필요할 수 있습니다. 현재 `numpy/tools/swig` 하위 디렉터리에서 `make test`를 실행하면 1,000개가 넘는 개별 단위 테스트가 실행됩니다.

이렇게 많은 비슷한 단위 테스트를 쉽게 만들기 위해 C 매크로와 [SWIG](https://www.swig.org/) 매크로, Python 상속을 포함한 몇 가지 고수준 프로그래밍 기법이 사용됩니다. 이 문서의 목적은 `numpy.i` 타입맵이 예상대로 동작하는지 검증하는 데 사용되는 테스트 인프라를 설명하는 것입니다.

## 테스트 구성

1차원, 2차원, 3차원 배열에 대해 각각 독립적인 세 가지 테스트 프레임워크가 지원됩니다. 1차원 배열의 경우 헤더와 소스인 두 개의 C++ 파일이 있으며, 이름은 다음과 같습니다:

```python
Vector.h
Vector.cxx
```

이 파일들에는 1차원 배열을 함수 인수로 갖는 다양한 함수의 프로토타입과 코드가 들어 있습니다. 다음 파일은:

```python
Vector.i
```

C 배열을 올바르게 처리하기 위해 `numpy.i`의 타입맵을 활용하면서 `Vector.h`의 함수를 래핑하는 python 모듈 `Vector`를 정의하는 [SWIG](https://www.swig.org/) 인터페이스 파일입니다.

`Makefile`은 `swig`를 호출해 `Vector.py`와 `Vector_wrap.cxx`를 생성하고, `Vector_wrap.cxx`를 컴파일해 플랫폼에 따라 확장 모듈 `_Vector.so` 또는 `_Vector.dylib`을 링크하는 `setup.py` 스크립트도 실행합니다. 이 확장 모듈과 프록시 파일 `Vector.py`는 모두 `build` 디렉터리 아래의 하위 디렉터리에 놓입니다.

실제 테스트는 다음 이름의 Python 스크립트로 수행됩니다:

```python
testVector.py
```

이 스크립트는 표준 Python 라이브러리 모듈 `unittest`를 사용하며, 지원되는 각 데이터 타입에 대해 `Vector.h`에 정의된 각 함수의 여러 테스트를 수행합니다.

2차원 배열도 정확히 같은 방식으로 테스트합니다. `Vector`를 `Matrix`로 바꾸면 위의 설명이 그대로 적용됩니다. 3차원 테스트에서는 `Vector`를 `Tensor`로 바꾸면 됩니다. 4차원 테스트에서는 `Vector`를 `SuperTensor`로 바꾸면 됩니다. flat 제자리 배열 테스트에서는 `Vector`를 `Flat`으로 바꾸면 됩니다. 이어지는 설명에서는 `Vector` 테스트를 예로 들지만, 같은 내용이 `Matrix`, `Tensor`, `SuperTensor` 테스트에도 적용됩니다.

`make test` 명령은 모든 테스트 소프트웨어가 빌드되었는지 확인한 다음 세 테스트 스크립트를 모두 실행합니다.

## 테스트 헤더 파일

`Vector.h`는 `TEST_FUNC_PROTOS`라는 C 매크로를 정의하는 C++ 헤더 파일입니다. 이 매크로는 두 인수를 받습니다. `TYPE`은 `unsigned int` 같은 데이터 타입 이름이고, `SNAME`은 `uint`처럼 같은 데이터 타입을 공백 없이 짧게 나타낸 이름입니다. 이 매크로는 접두사 `SNAME`이 붙고 `TYPE` 타입의 배열인 인수를 하나 이상 갖는 여러 함수 프로토타입을 정의합니다. 반환 인수가 있는 함수는 `TYPE` 값을 반환합니다.

그런 다음 `numpy.i`가 지원하는 모든 데이터 타입에 대해 `TEST_FUNC_PROTOS`가 구현됩니다.

- `signed char`
- `unsigned char`
- `short`
- `unsigned short`
- `int`
- `unsigned int`
- `long`
- `unsigned long`
- `long long`
- `unsigned long long`
- `float`
- `double`

## 테스트 소스 파일

`Vector.cxx`는 `Vector.h`에 지정된 각 함수 프로토타입에 대해 컴파일 가능한 코드를 구현하는 C++ 소스 파일입니다. 이 파일은 `Vector.h`의 `TEST_FUNC_PROTOS`와 같은 인수를 갖고 같은 방식으로 동작하는 C 매크로 `TEST_FUNCS`를 정의합니다. `TEST_FUNCS`는 위와 같이 12가지 데이터 타입 각각에 대해 구현됩니다.

## 테스트 SWIG 인터페이스 파일

`Vector.i`는 python 모듈 `Vector`를 정의하는 [SWIG](https://www.swig.org/) 인터페이스 파일입니다. 이 파일은 이 장에서 설명하는 `numpy.i` 사용 관례를 따릅니다. 단일 인수 `TYPE`을 갖는 [SWIG](https://www.swig.org/) 매크로 `%apply_numpy_typemaps`를 정의합니다. [SWIG](https://www.swig.org/) 지시문 `%apply`를 사용해 제공된 타입맵을 `Vector.h`에 있는 인수 시그니처에 적용합니다. 그런 다음 이 매크로가 `numpy.i`가 지원하는 모든 데이터 타입에 대해 구현됩니다. 이어서 `%include "Vector.h"`를 수행해 `numpy.i`의 타입맵으로 `Vector.h`의 모든 함수 프로토타입을 래핑합니다.

## 테스트 Python 스크립트

`make`로 테스트용 확장 모듈을 빌드한 뒤 `testVector.py`를 실행해 테스트를 수행할 수 있습니다. `unittest`를 사용해 단위 테스트를 쉽게 만드는 다른 스크립트와 마찬가지로, `testVector.py`는 `unittest.TestCase`를 상속하는 클래스를 정의합니다:

```python
class VectorTestCase(unittest.TestCase):
```

그러나 이 클래스는 직접 실행되지 않습니다. 대신 각각 특정 데이터 타입에 해당하는 여러 다른 python 클래스의 기반 클래스 역할을 합니다. `VectorTestCase` 클래스는 타입 정보를 위해 두 개의 문자열을 저장합니다.

**self.typeStr**
  `Vector.h`와 `Vector.cxx`에서 사용되는 `SNAME` 접두사 중 하나와 일치하는 문자열입니다. 예를 들면 `"double"`입니다.

**self.typeCode**
  numpy의 데이터 타입을 나타내고 `self.typeStr`에 대응하는 짧은(보통 한 글자) 문자열입니다. 예를 들어 `self.typeStr`이 `"double"`이면 `self.typeCode`는 `"d"`여야 합니다.

`VectorTestCase` 클래스에 정의된 각 테스트는 `Vector` 모듈의 딕셔너리에 접근해 테스트하려는 python 함수를 추출합니다:

```python
length = Vector.__dict__[self.typeStr + "Length"]
```

배정밀도 테스트의 경우 이것은 python 함수 `Vector.doubleLength`를 반환합니다.

그런 다음 지원되는 각 데이터 타입에 대해 다음과 같은 짧은 정의로 새 테스트 케이스 클래스를 정의합니다:

```python
class doubleTestCase(VectorTestCase):
    def __init__(self, methodName="runTest"):
        VectorTestCase.__init__(self, methodName)
        self.typeStr  = "double"
        self.typeCode = "d"
```

이 12개의 클래스는 각각 `unittest.TestSuite`에 모인 다음 실행됩니다. 오류와 실패는 합산되어 종료 인수로 반환됩니다. 0이 아닌 결과는 통과하지 못한 테스트가 하나 이상 있음을 나타냅니다.
