<!-- 원문: https://numpy.org/doc/stable/f2py/f2py.getting-started.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 래핑하는 세 가지 방법 - 시작하기

F2PY를 사용해 Fortran이나 C 함수를 Python으로 래핑하는 과정은 다음 단계로 이루어집니다.

- Fortran이나 C 함수에 대한 래퍼의 설명, 즉 함수의 시그니처를 담은 이른바 [시그니처 파일](signature-file.md)을 만듭니다. Fortran 루틴의 경우 F2PY는 Fortran 소스 코드를 스캔하고 래퍼 함수를 만드는 데 필요한 모든 관련 정보를 추적하여 초기 시그니처 파일을 만들 수 있습니다.

  - 선택적으로, F2PY가 만든 시그니처 파일을 편집하여 래퍼 함수를 최적화할 수 있습니다. 이렇게 하면 래퍼 함수가 “더 똑똑하고” 더 “파이썬답게” 될 수 있습니다.
- F2PY가 시그니처 파일을 읽고 Fortran/C/Python 바인딩을 담은 Python C/API 모듈을 작성합니다.
- F2PY가 모든 소스를 컴파일하고 래퍼를 담은 확장 모듈을 빌드합니다.

  - 확장 모듈을 빌드할 때 F2PY는 `meson`을 사용합니다. 다른 빌드 시스템은 [F2PY와 빌드 시스템](buildtools/index.md#f2py-bldsys)를 참고하세요.

참고

- 운영 체제에 따라 (`Python.h` 파일을 제공하는) Python 개발용 헤더를 따로 설치해야 할 수 있습니다. Debian 기반 Linux 배포판에서는 이 패키지의 이름이 `python3-dev`이고, Fedora 기반 배포판에서는 `python3-devel`입니다. macOS에서는 Python을 설치한 방식에 따라 다를 수 있습니다. Windows에서는 보통 헤더가 이미 설치되어 있습니다. [F2PY와 Windows](windows/index.md#f2py-windows)를 참고하세요.

참고

F2PY는 SciPy가 테스트되는 모든 운영 체제를 지원하므로 SciPy의 [system dependencies panel](https://scipy.github.io/devdocs/building/index.html#system-level-dependencies) 이 좋은 참고 자료입니다.

상황에 따라 이 단계들을 하나의 복합 명령으로 수행하거나 단계별로 수행할 수 있습니다. 단계별로 수행할 때는 일부 단계를 생략하거나 다른 단계와 합칠 수 있습니다.

아래에서는 Fortran 77에서 F2PY를 사용하는 전형적인 접근 방식 세 가지를 설명합니다. 노력이 적게 드는 순서대로 읽을 수 있으며, Fortran 코드를 자유롭게 수정할 수 있는지에 따른 서로 다른 접근 수준에도 대응합니다.

설명에는 다음 예제 Fortran 77 코드를 사용합니다. `fib1.f`로 저장하세요.

```fortran
C FILE: FIB1.F
      SUBROUTINE FIB(A,N)
C
C     CALCULATE FIRST N FIBONACCI NUMBERS
C
      INTEGER N
      REAL*8 A(N)
      DO I=1,N
         IF (I.EQ.1) THEN
            A(I) = 0.0D0
         ELSEIF (I.EQ.2) THEN
            A(I) = 1.0D0
         ELSE 
            A(I) = A(I-1) + A(I-2)
         ENDIF
      ENDDO
      END
C END FILE FIB1.F
```

참고

F2PY는 Fortran/C 시그니처를 파싱하여 Python에서 사용할 래퍼 함수를 만듭니다. 그러나 컴파일러가 아니므로 소스 코드의 추가 오류를 검사하지 않으며, 언어 표준 전체를 구현하지도 않습니다. 일부 오류는 조용히(또는 경고로) 지나갈 수 있으므로 사용자가 확인해야 합니다.

## 빠른 방법

Python에서 사용하기 위해 Fortran 서브루틴 `FIB`를 래핑하는 가장 빠른 방법은 다음을 실행하는 것입니다

```python
python -m numpy.f2py -c fib1.f -m fib1
```

또는 `f2py` 명령줄 도구를 사용할 수 있다면 다음과 같이 할 수도 있습니다.

```python
f2py -c fib1.f -m fib1
```

참고

특히 Windows를 비롯해 모든 시스템에서 `f2py` 명령을 사용할 수 있는 것은 아니므로, 이 안내서 전체에서 `python -m numpy.f2py` 명령을 사용합니다.

이 명령은 `fib1.f`를 컴파일하고 래핑하여(`-c`) 현재 디렉터리에 확장 모듈 `fib1.so`를 만듭니다(`-m`). `python -m numpy.f2py`를 실행하면 명령줄 옵션 목록을 볼 수 있습니다. 이제 Python에서 `fib1.fib`를 통해 Fortran 서브루틴 `FIB`에 접근할 수 있습니다:

```python
>>> import numpy as np
>>> import fib1
>>> print(fib1.fib.__doc__)
fib(a,[n])

Wrapper for ``fib``.

Parameters
----------
a : input rank-1 array('d') with bounds (n)

Other parameters
----------------
n : input int, optional
    Default: len(a)

>>> a = np.zeros(8, 'd')
>>> fib1.fib(a)
>>> print(a)
[  0.   1.   1.   2.   3.   5.   8.  13.]
```

참고

- F2PY가 두 번째 인수 `n`이 첫 번째 배열 인수 `a`의 차원임을 인식했다는 점에 유의하세요. 기본적으로 모든 인수는 입력 전용 인수이므로, F2PY는 `n`이 기본값 `len(a)`를 가진 선택적 인수일 수 있다고 결론짓습니다.
- 선택적 `n`에 다른 값을 사용할 수 있지만:

  ```python
  >>> a1 = np.zeros(8, 'd')
  >>> fib1.fib(a1, 6)
  >>> print(a1)
  [ 0.  1.  1.  2.  3.  5.  0.  0.]
  ```

  입력 배열 `a`와 호환되지 않으면 예외가 발생합니다:

  ```python
  >>> fib1.fib(a, 10)
  Traceback (most recent call last):
    File "<stdin>", line 1, in <module>
  fib.error: (len(a)>=n) failed for 1st keyword n: fib:n=10
  >>>
  ```

  F2PY는 예기치 않은 비정상 종료를 피하기 위해 관련된 인수 사이의 기본적인 호환성 검사를 구현합니다.
- [Fortran](../glossary.md#term-Fortran-order) [연속](../glossary.md#term-contiguous)이고 `dtype`이 추정된 Fortran 타입에 대응하는 NumPy 배열을 입력 배열 인수로 사용하면, 그 C 포인터가 Fortran에 직접 전달됩니다.

  그렇지 않으면 F2PY는 (적절한 `dtype`으로) 입력 배열의 연속적인 사본을 만들고 그 사본의 C 포인터를 Fortran 서브루틴에 전달합니다. 그 결과 아래에서 볼 수 있듯이 입력 배열(의 사본)에 대한 변경은 원래 인수에 아무런 영향을 미치지 않습니다:

  ```python
  >>> a = np.ones(8, 'i')
  >>> fib1.fib(a)
  >>> print(a)
  [1 1 1 1 1 1 1 1]
  ```

  Fortran은 일반적으로 참조로 전달하므로, 이는 분명히 예상 밖의 결과입니다. 위 예제가 `dtype=float`에서 동작한 것은 우연으로 간주됩니다.

  F2PY는 변경 사항이 입력 인수로 다시 복사되도록 보장하는 `intent(inplace)` 어트리뷰트를 제공합니다. 예를 들어 `intent(inplace) a` 지시문을 지정하면(자세한 내용은 [어트리뷰트](signature-file.md#f2py-attributes)를 참고하세요) 위의 예제는 다음과 같이 됩니다:

  ```python
  >>> a = np.ones(8, 'i')
  >>> fib1.fib(a)
  >>> print(a)
  [  0.   1.   1.   2.   3.   5.   8.  13.]
  ```

  그러나 Fortran 서브루틴이 변경한 내용을 Python으로 전달하는 권장 방법은 `intent(out)` 어트리뷰트를 사용하는 것입니다. 이 방식이 더 효율적이고 깔끔합니다.
- Python에서 `fib1.fib`를 사용하는 방법은 Fortran에서 `FIB`를 사용하는 방법과 매우 비슷합니다. 그러나 Python에는 잘못된 인수 타입으로부터 보호하는 안전 메커니즘이 없으므로, Python에서 *제자리* 출력 인수를 사용하는 것은 좋지 않은 스타일입니다. Fortran이나 C를 사용할 때는 컴파일러가 컴파일 과정에서 타입 불일치를 발견하지만, Python에서는 런타임에 타입을 검사해야 합니다. 따라서 Python에서 *제자리* 출력 인수를 사용하면 찾기 어려운 버그가 생길 수 있으며, 필요한 타입 검사를 모두 구현하면 코드의 가독성도 떨어집니다.

지금까지 설명한 Fortran 루틴을 Python용으로 래핑하는 방식은 매우 간단하지만, 몇 가지 단점이 있습니다(위의 설명을 참고하세요). 이러한 단점은 F2PY가 인수의 실제 의도를 판단할 방법이 없기 때문에 생깁니다. 즉 입력 인수와 출력 인수를 구별하는 데 모호함이 있습니다. 따라서 F2PY는 기본적으로 모든 인수가 입력 인수라고 가정합니다.

F2PY에 함수 인수의 진짜 의도를 “가르쳐” 이 모호함을 없애는 방법이 있으며(아래 참고), 그러면 F2PY는 Fortran 함수에 대해 더 명시적이고 사용하기 쉬우며 오류가 적은 래퍼를 생성할 수 있습니다.

## 똑똑한 방법

F2PY가 Fortran 코드에 대한 인터페이스를 처리하는 방식을 더 세밀하게 제어하고 싶다면 래핑 단계를 하나씩 적용할 수 있습니다.

- 먼저 다음을 실행하여 `fib1.f`에서 시그니처 파일을 만듭니다.

  ```python
  python -m numpy.f2py fib1.f -m fib2 -h fib1.pyf
  ```

  시그니처 파일은 `fib1.pyf`에 저장되며(`-h` 플래그 참고), 그 내용은 아래와 같습니다.

  ```fortran
  !    -*- f90 -*-
  python module fib2 ! in 
      interface  ! in :fib2
          subroutine fib(a,n) ! in :fib2:fib1.f
              real*8 dimension(n) :: a
              integer optional,check(len(a)>=n),depend(a) :: n=len(a)
          end subroutine fib
      end interface 
  end python module fib2

  ! This file was auto-generated with f2py (version:2.28.198-1366).
  ! See http://cens.ioc.ee/projects/f2py2e/
  ```
- 다음으로 인수 `n`이 입력 인수라는 것(`intent(in)` 어트리뷰트 사용)과, 결과 즉 Fortran 함수 `FIB`를 호출한 뒤의 `a`의 내용이 Python에 반환되어야 한다는 것(`intent(out)` 어트리뷰트 사용)을 F2PY에 가르칩니다. 또한 배열 `a`는 입력 인수 `n`으로 결정되는 크기를 사용해 동적으로 만들어져야 합니다(`depend(n)` 어트리뷰트를 사용해 이 의존 관계를 나타냅니다).

  적절히 수정한 `fib1.pyf`(`fib2.pyf`로 저장)의 내용은 다음과 같습니다.

  ```fortran
  !    -*- f90 -*-
  python module fib2 
      interface
          subroutine fib(a,n)
              real*8 dimension(n),intent(out),depend(n) :: a
              integer intent(in) :: n
          end subroutine fib
      end interface 
  end python module fib2
  ```
- 마지막으로 다음을 실행하여 확장 모듈을 빌드합니다.

  ```python
  python -m numpy.f2py -c fib2.pyf fib1.f
  ```

Python에서는 다음과 같습니다:

```python
>>> import fib2
>>> print(fib2.fib.__doc__)
a = fib(n)

Wrapper for ``fib``.

Parameters
----------
n : input int

Returns
-------
a : rank-1 array('d') with bounds (n)

>>> print(fib2.fib(8))
[  0.   1.   1.   2.   3.   5.   8.  13.]
```

참고

- 이제 `fib2.fib`의 시그니처는 Fortran 서브루틴 `FIB`의 의도에 더 가깝습니다. 숫자 `n`이 주어지면 `fib2.fib`는 처음 `n`개의 피보나치 수를 NumPy 배열로 반환합니다. 새 Python 시그니처 `fib2.fib`는 `fib1.fib`의 예상 밖 동작도 배제합니다.
- 기본적으로 `intent(out)` 하나만 사용하면 `intent(hide)`도 함께 적용된다는 점에 유의하세요. `intent(hide)` 어트리뷰트가 지정된 인수는 래퍼 함수의 인수 목록에 나타나지 않습니다.

자세한 내용은 [시그니처 파일](signature-file.md)을 참고하세요.

## 빠르고 똑똑한 방법

위에서 설명한 Fortran 함수 래핑의 “똑똑한 방법”은 소스 코드를 수정하는 것이 바람직하지 않거나 아예 불가능한 (예: 서드 파티) Fortran 코드를 래핑하는 데 적합합니다.

그러나 Fortran 코드를 편집해도 된다면 대부분의 경우 중간 시그니처 파일 생성을 건너뛸 수 있습니다. F2PY 지시문을 사용해 F2PY 전용 어트리뷰트를 Fortran 소스 코드에 직접 넣을 수 있습니다. F2PY 지시문은 (예를 들어 `Cf2py`나 `!f2py`로 시작하는) 특수 주석 줄로 이루어지며, Fortran 컴파일러는 이를 무시하지만 F2PY는 일반 줄로 해석합니다.

이전 Fortran 코드를 F2PY 지시문으로 수정한 버전을 살펴보세요. `fib3.f`로 저장합니다.

```fortran
C FILE: FIB3.F
      SUBROUTINE FIB(A,N)
C
C     CALCULATE FIRST N FIBONACCI NUMBERS
C
      INTEGER N
      REAL*8 A(N)
Cf2py intent(in) n
Cf2py intent(out) a
Cf2py depend(n) a
      DO I=1,N
         IF (I.EQ.1) THEN
            A(I) = 0.0D0
         ELSEIF (I.EQ.2) THEN
            A(I) = 1.0D0
         ELSE 
            A(I) = A(I-1) + A(I-2)
         ENDIF
      ENDDO
      END
C END FILE FIB3.F
```

이제 명령 하나로 확장 모듈을 빌드할 수 있습니다:

```python
python -m numpy.f2py -c -m fib3 fib3.f
```

결과로 만들어진 `FIB` 래퍼가 이전의 경우만큼 “똑똑하다”(모호하지 않다)는 점에 주목하세요:

```python
>>> import fib3
>>> print(fib3.fib.__doc__)
a = fib(n)

Wrapper for ``fib``.

Parameters
----------
n : input int

Returns
-------
a : rank-1 array('d') with bounds (n)

>>> print(fib3.fib(8))
[  0.   1.   1.   2.   3.   5.   8.  13.]
```
