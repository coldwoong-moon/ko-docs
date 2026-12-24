<!-- 원문: https://numpy.org/doc/stable/f2py/f2py-examples.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# F2PY 예제

아래는 F2PY 사용 예제 몇 가지입니다. 이 목록은 포괄적이지 않지만, 자신의 코드를 래핑할 때 출발점으로 사용할 수 있습니다.

참고

예제를 찾기에 가장 좋은 곳은 [NumPy issue tracker](https://github.com/numpy/numpy/issues?q=is%3Aissue+label%3A%22component%3A+numpy.f2py%22+is%3Aclosed) 나 `f2py`의 테스트 케이스입니다. 더 많은 사용 사례는 [상용구 축소와 템플릿화](advanced/boilerplating.md#f2py-boilerplating)에 있습니다.

## F2PY 따라 하기: 기본 확장 모듈

### 기본 확장 모듈의 소스 만들기

`add.f`라는 파일에 들어 있는 다음 서브루틴을 살펴보세요

```fortran
C
      SUBROUTINE ZADD(A,B,C,N)
C
      DOUBLE COMPLEX A(*)
      DOUBLE COMPLEX B(*)
      DOUBLE COMPLEX C(*)
      INTEGER N
      DO 20 J = 1, N
         C(J) = A(J)+B(J)
 20   CONTINUE
      END
```

이 루틴은 단순히 두 연속 배열의 요소를 더해 결과를 세 번째 배열에 넣습니다. 세 배열의 메모리는 모두 호출하는 루틴이 제공해야 합니다. f2py로 이 루틴에 대한 매우 기본적인 인터페이스를 자동으로 생성할 수 있습니다:

```python
python -m numpy.f2py -m add add.f
```

이 명령은 현재 디렉터리에 `addmodule.c`라는 확장 모듈을 만듭니다. 이제 이 확장 모듈을 컴파일하여 다른 확장 모듈과 똑같이 Python에서 사용할 수 있습니다.

### 컴파일된 확장 모듈 만들기

f2py가 만들어 낸 확장 모듈과 함께 `add.f`까지 컴파일하게 하여, Python에서 임포트할 수 있는 공유 라이브러리 확장 파일만 남길 수도 있습니다:

```python
python -m numpy.f2py -c -m add add.f
```

이 명령은 사용 중인 플랫폼과 호환되는 Python 확장 모듈을 만듭니다. 그런 다음 이 모듈을 Python에서 임포트할 수 있습니다. 모듈에는 `add`의 각 서브루틴에 대한 메서드가 들어 있습니다. 각 메서드의 독스트링에는 모듈 메서드를 호출하는 방법에 대한 정보가 있습니다.

```python
>>> import add
>>> print(add.zadd.__doc__)
zadd(a,b,c,n)

Wrapper for ``zadd``.

Parameters
----------
a : input rank-1 array('D') with bounds (*)
b : input rank-1 array('D') with bounds (*)
c : input rank-1 array('D') with bounds (*)
n : input int
```

### 기본 인터페이스 개선하기

기본 인터페이스는 Fortran 코드를 Python으로 매우 문자 그대로 옮긴 것입니다. Fortran 배열 인수는 NumPy 배열로 변환되며, 정수 인수는 `C` 정수에 매핑되어야 합니다. 인터페이스는 모든 인수를 필요한 타입(과 형상)으로 변환하려고 시도하고, 실패하면 오류를 냅니다. 그러나 `f2py`는 인수의 의미(`C`는 출력이며 `n`은 실제로 배열 크기와 일치해야 한다는 것)에 대해 아무것도 모르기 때문에, Python이 비정상 종료될 수 있는 방식으로 이 함수를 잘못 사용할 수 있습니다. 예를 들면 다음과 같은 코드는

```python
>>> add.zadd([1, 2, 3], [1, 2], [3, 4], 1000)
```

대부분의 시스템에서 프로그램이 비정상 종료되게 합니다. 내부적으로 리스트는 배열로 변환되지만, 그다음 기반 `add` 함수는 할당된 메모리의 경계를 훨씬 넘어서까지 반복하도록 지시받습니다.

인터페이스를 개선하기 위해 `f2py`는 지시문을 지원합니다. 이는 시그니처 파일을 구성하여 이루어집니다. 보통은 `f2py`가 그 파일에 만들어 내는, 기본 동작에 해당하는 인터페이스에서 시작하는 것이 가장 좋습니다. `f2py`가 인터페이스 파일을 생성하게 하려면 `-h` 옵션을 사용하세요:

```python
python -m numpy.f2py -h add.pyf -m add add.f
```

이 명령은 현재 디렉터리에 `add.pyf` 파일을 만듭니다. 이 파일에서 `zadd`에 해당하는 부분은 다음과 같습니다.

```fortran
subroutine zadd(a,b,c,n) ! in :add:add.f
   double complex dimension(*) :: a
   double complex dimension(*) :: b
   double complex dimension(*) :: c
   integer :: n
end subroutine zadd
```

intent 지시문과 검사 코드를 넣으면 인터페이스를 상당히 정리할 수 있어, Python 모듈 메서드를 사용하기가 더 쉬워지고 잘못된 형식의 입력에도 더 견고해집니다.

```fortran
subroutine zadd(a,b,c,n) ! in :add:add.f
   double complex dimension(n) :: a
   double complex dimension(n) :: b
   double complex intent(out),dimension(n) :: c
   integer intent(hide),depend(a) :: n=len(a)
end subroutine zadd
```

intent 지시문인 intent(out)은 `c`가 출력 변수이며 기반 코드에 전달되기 전에 인터페이스가 만들어야 한다는 것을 f2py에 알려 줍니다. intent(hide) 지시문은 사용자가 변수 `n`을 지정하지 못하게 하고 대신 `a`의 크기에서 이를 얻도록 f2py에 지시합니다. depend( `a` ) 지시문은 n의 값이 입력 a에 의존한다는 것을 f2py에 알려 주는 데 필요합니다(변수 a가 만들어지기 전에 변수 n을 만들려고 하지 않게 됩니다).

`add.pyf`를 수정한 뒤에는 `add.f`와 `add.pyf`를 모두 컴파일하여 새 Python 모듈 파일을 생성할 수 있습니다:

```python
python -m numpy.f2py -c add.pyf add.f
```

새 인터페이스의 독스트링은 다음과 같습니다.

```python
>>> import add
>>> print(add.zadd.__doc__)
c = zadd(a,b)

Wrapper for ``zadd``.

Parameters
----------
a : input rank-1 array('D') with bounds (n)
b : input rank-1 array('D') with bounds (n)

Returns
-------
c : rank-1 array('D') with bounds (n)
```

이제 함수를 훨씬 더 견고한 방식으로 호출할 수 있습니다.

```python
>>> add.zadd([1, 2, 3], [4, 5, 6])
array([5.+0.j, 7.+0.j, 9.+0.j])
```

올바른 형식으로 자동 변환이 일어난 점에 주목하세요.

### Fortran 소스에 지시문 넣기

앞 절의 견고한 인터페이스는 원래 Fortran 코드에 변수 지시문을 특수 주석으로 넣어 자동으로 생성할 수도 있습니다.

참고

Fortran 코드가 활발하게 개발되는 프로젝트에서는 이 방법이 더 나을 수 있습니다.

따라서 소스 코드를 다음을 포함하도록 수정하면

```fortran
C
      SUBROUTINE ZADD(A,B,C,N)
C
CF2PY INTENT(OUT) :: C
CF2PY INTENT(HIDE) :: N
CF2PY DOUBLE COMPLEX :: A(N)
CF2PY DOUBLE COMPLEX :: B(N)
CF2PY DOUBLE COMPLEX :: C(N)
      DOUBLE COMPLEX A(*)
      DOUBLE COMPLEX B(*)
      DOUBLE COMPLEX C(*)
      INTEGER N
      DO 20 J = 1, N
         C(J) = A(J) + B(J)
 20   CONTINUE
      END
```

다음과 같이 확장 모듈을 컴파일할 수 있습니다:

```python
python -m numpy.f2py -c -m add add.f
```

결과로 만들어진 함수 add.zadd의 시그니처는 앞서 만든 것과 정확히 같습니다. 원래 소스 코드에 `A(*)` 대신 `A(N)`이 있고 `B`와 `C`도 마찬가지였다면, 소스 코드에 `INTENT(OUT) :: C` 주석 줄을 넣는 것만으로 거의 같은 인터페이스를 얻을 수 있습니다. 유일한 차이점은 `N`이 기본값으로 `A`의 길이를 갖는 선택적 입력이 된다는 것입니다.

## 필터링 예제

이 예제는 고정 평균 필터를 사용해 배정밀도 부동소수점 숫자의 2차원 배열을 필터링하는 함수를 보여 줍니다. 다차원 배열을 인덱싱하는 데 Fortran을 사용하는 장점이 이 예제에서 분명하게 드러납니다.

```fortran
C
      SUBROUTINE DFILTER2D(A,B,M,N)
C
      DOUBLE PRECISION A(M,N)
      DOUBLE PRECISION B(M,N)
      INTEGER N, M
CF2PY INTENT(OUT) :: B
CF2PY INTENT(HIDE) :: N
CF2PY INTENT(HIDE) :: M
      DO 20 I = 2,M-1
         DO 40 J = 2,N-1
            B(I,J) = A(I,J) +
     &           (A(I-1,J)+A(I+1,J) +
     &           A(I,J-1)+A(I,J+1) )*0.5D0 +
     &           (A(I-1,J-1) + A(I-1,J+1) +
     &           A(I+1,J-1) + A(I+1,J+1))*0.25D0
 40      CONTINUE
 20   CONTINUE
      END
```

이 코드는 다음과 같이 filter라는 확장 모듈로 컴파일하고 링크할 수 있습니다:

```python
python -m numpy.f2py -c -m filter filter.f
```

그러면 입력을 필터링한 결과를 반환하는 `dfilter2d`라는 메서드를 가진 확장 모듈이 현재 디렉터리에 만들어집니다.

## `depends` 키워드 예제

`myroutine.f90` 파일에 저장된 다음 코드를 살펴보세요.

```fortran
subroutine s(n, m, c, x)
	implicit none
  	integer, intent(in) :: n, m
  	real(kind=8), intent(out), dimension(n,m) :: x
  	real(kind=8), intent(in) :: c(:)

	x = 0.0d0
	x(1, 1) = c(1)

end subroutine s
```

`python -m numpy.f2py -c myroutine.f90 -m myroutine`으로 이를 래핑하면 Python에서 다음과 같이 할 수 있습니다:

```python
>>> import numpy as np
>>> import myroutine
>>> x = myroutine.s(2, 3, np.array([5, 6, 7]))
>>> x
array([[5., 0., 0.],
   [0., 0., 0.]])
```

이제 확장 모듈을 직접 생성하는 대신, 먼저 이 서브루틴의 시그니처 파일을 만들겠습니다. 이는 여러 단계로 확장 모듈을 생성할 때 흔히 쓰는 패턴입니다. 이 경우 다음을 실행하면

```python
python -m numpy.f2py myroutine.f90 -m myroutine -h myroutine.pyf
```

다음 시그니처 파일이 생성됩니다.

```fortran
!    -*- f90 -*-
! Note: the context of this file is case sensitive.

python module myroutine ! in 
    interface  ! in :myroutine
        subroutine s(n,m,c,x) ! in :myroutine:myroutine.f90
            integer intent(in) :: n
            integer intent(in) :: m
            real(kind=8) dimension(:),intent(in) :: c
            real(kind=8) dimension(n,m),intent(out),depend(m,n) :: x
        end subroutine s
    end interface 
end python module myroutine

! This file was auto-generated with f2py (version:1.23.0.dev0+120.g4da01f42d).
! See:
! https://web.archive.org/web/20140822061353/http://cens.ioc.ee/projects/f2py2e
```

이제 `python -m numpy.f2py -c myroutine.pyf myroutine.f90`을 실행하면 오류가 발생합니다. 시그니처 파일에 `x`에 대한 불필요한 `depend(m,n)` 문이 포함되어 있다는 점에 유의하세요. 실제로 위의 파일을 다음과 같이 수정하고

```fortran
!    -*- f90 -*-
! Note: the context of this file is case sensitive.

python module myroutine ! in 
    interface  ! in :myroutine
        subroutine s(n,m,c,x) ! in :myroutine:myroutine.f90
            integer intent(in) :: n
            integer intent(in) :: m
            real(kind=8) dimension(:),intent(in) :: c
            real(kind=8) dimension(n,m),intent(out) :: x
        end subroutine s
    end interface 
end python module myroutine

! This file was auto-generated with f2py (version:1.23.0.dev0+120.g4da01f42d).
! See:
! https://web.archive.org/web/20140822061353/http://cens.ioc.ee/projects/f2py2e
```

`f2py -c myroutine.pyf myroutine.f90`을 실행하면 올바른 결과가 나옵니다.

## 더 읽을거리

- [f2py를 사용한 C 코드 래핑](https://scipy.github.io/old-wiki/pages/Cookbook/f2py_and_NumPy.html)
- [SciPy Cookbook의 F2py 절](https://scipy-cookbook.readthedocs.io/items/F2Py.html)
- [SciPy Cookbook의 “Interfacing With Other Languages” 절](https://scipy-cookbook.readthedocs.io/items/idx_interfacing_with_other_languages.html)
