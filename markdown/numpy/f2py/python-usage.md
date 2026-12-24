<!-- 원문: https://numpy.org/doc/stable/f2py/python-usage.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Python에서 F2PY 바인딩 사용하기

이 페이지에서는 Python과 다양한 인수 타입에서 F2PY를 사용하는 일반적인 패턴에 대한 전체 설명과 몇 가지 예제를 볼 수 있습니다. 더 많은 예제와 사용 사례는 [F2PY 예제](f2py-examples.md#f2py-examples)를 참고하세요.

## Fortran 타입 객체

F2PY가 생성한 Fortran/C 루틴, common 블록, Fortran 90 모듈 데이터에 대한 모든 래퍼는 Python에 `fortran` 타입 객체로 노출됩니다. 루틴 래퍼는 호출 가능한 `fortran` 타입 객체이며, Fortran 데이터에 대한 래퍼는 데이터 객체를 가리키는 어트리뷰트를 가집니다.

모든 `fortran` 타입 객체에는 C 수준에서 해당 Fortran/C 함수나 변수의 C 포인터를 가리키는 `PyCapsule`을 담은 `_cpointer` 어트리뷰트가 있습니다. 이러한 `PyCapsule` 객체를 F2PY가 생성한 함수의 콜백 인수로 사용하면 Fortran이나 C에서 Python 함수를 호출하는 Python C/API 계층을 우회할 수 있습니다. 이는 그러한 함수의 계산 부분이 C나 Fortran으로 구현되고 F2PY(또는 함수를 담은 `PyCapsule`을 제공할 수 있는 다른 도구)로 래핑된 경우에 유용할 수 있습니다.

Fortran 77 파일 `` `ftype.f ``와

```fortran
C FILE: FTYPE.F
      SUBROUTINE FOO(N)
      INTEGER N
Cf2py integer optional,intent(in) :: n = 13
      REAL A,X
      COMMON /DATA/ A,X(3)
C     PRINT*, "IN FOO: N=",N," A=",A," X=[",X(1),X(2),X(3),"]"
      END
C END OF FTYPE.F
```

`f2py -c ftype.f -m ftype`을 사용해 빌드한 래퍼를 살펴보세요.

Python에서는 `foo`와 `data`의 타입과, 래핑된 Fortran 코드의 개별 객체에 접근하는 방법을 확인할 수 있습니다.

```python
>>> import ftype
>>> print(ftype.__doc__)
This module 'ftype' is auto-generated with f2py (version:2).
Functions:
  foo(n=13)
COMMON blocks:
  /data/ a,x(3)
.
>>> type(ftype.foo), type(ftype.data)
(<class 'fortran'>, <class 'fortran'>)
>>> ftype.foo()
 IN FOO: N= 13 A=  0. X=[  0.  0.  0.]
>>> ftype.data.a = 3
>>> ftype.data.x = [1,2,3]
>>> ftype.foo()
 IN FOO: N= 13 A=  3. X=[  1.  2.  3.]
>>> ftype.data.x[1] = 45  
>>> ftype.foo(24)
 IN FOO: N= 24 A=  3. X=[  1.  45.  3.]
>>> ftype.data.x
array([  1.,  45.,   3.], dtype=float32)
```

## 스칼라 인수

일반적으로 F2PY가 생성한 래퍼 함수의 스칼라 인수는 일반 Python 스칼라(정수, 부동소수점 수, 복소수)일 수도 있고, 스칼라로 이루어진 임의의 시퀀스 객체(리스트, 튜플, 배열, 문자열)일 수도 있습니다. 후자의 경우 시퀀스 객체의 첫 번째 요소가 Fortran 루틴에 스칼라 인수로 전달됩니다.

참고

- 타입 변환이 필요하고 축소 변환으로 정보가 손실될 수 있는 경우(예: 부동소수점 수를 정수로, 복소수를 부동소수점 수로 변환할 때) F2PY는 예외를 *발생시키지 않습니다*.

  - 복소수를 실수로 타입 변환할 때는 복소수의 실수부만 사용합니다.
- `intent(inout)` 스칼라 인수는 *제자리* 변경이 효과를 가질 수 있도록 배열 객체라고 가정합니다. 적절한 타입의 배열을 사용하기를 권장하지만 다른 타입도 동작합니다. [intent 어트리뷰트 자세히 보기](signature-file.md#f2py-attributes).

다음 Fortran 77 코드를 살펴보고

```fortran
C FILE: SCALAR.F
      SUBROUTINE FOO(A,B)
      REAL*8 A, B
Cf2py intent(in) a
Cf2py intent(inout) b
      PRINT*, "    A=",A," B=",B
      PRINT*, "INCREMENT A AND B"
      A = A + 1D0
      B = B + 1D0
      PRINT*, "NEW A=",A," B=",B
      END
C END OF FILE SCALAR.F
```

`f2py -c -m scalar scalar.f`를 사용해 래핑하세요.

Python에서는 다음과 같습니다.

```python
>>> import scalar
>>> print(scalar.foo.__doc__)
foo(a,b)

Wrapper for ``foo``.

Parameters
----------
a : input float
b : in/output rank-0 array(float,'d')
 
>>> scalar.foo(2, 3)   
     A=  2. B=  3.
 INCREMENT A AND B
 NEW A=  3. B=  4.
>>> import numpy
>>> a = numpy.array(2)   # these are integer rank-0 arrays
>>> b = numpy.array(3)
>>> scalar.foo(a, b)
     A=  2. B=  3.
 INCREMENT A AND B
 NEW A=  3. B=  4.
>>> print(a, b)          # note that only b is changed in situ
2 4
```

## 문자열 인수

문자열이 아닌 객체에는 `str`이 적용되므로, F2PY가 생성한 래퍼 함수는 거의 모든 Python 객체를 문자열 인수로 받습니다. 예외는 NumPy 배열로, 문자열 인수로 사용할 때 타입 코드가 `'S1'` 또는 `'b'`여야 합니다(각각 오래된 `'c'`와 `'1'` 타입 코드에 해당합니다). 이 타입 코드에 대한 자세한 내용은 [스칼라](../reference/arrays.scalars.md#arrays-scalars)를 참고하세요.

F2PY가 생성한 래퍼 함수의 문자열 인수로 사용할 때 문자열의 길이는 임의로 정할 수 있습니다. 길이가 예상보다 길면 문자열은 조용히 잘립니다. 길이가 예상보다 짧으면 추가 메모리가 할당되고 `\0`으로 채워집니다.

Python 문자열은 불변이므로, *제자리* 변경이 효과를 가지려면 `intent(inout)` 인수에 문자열의 배열 버전이 필요합니다.

다음 Fortran 77 코드를 살펴보고

```fortran
C FILE: STRING.F
      SUBROUTINE FOO(A,B,C,D)
      CHARACTER*5 A, B
      CHARACTER*(*) C,D
Cf2py intent(in) a,c
Cf2py intent(inout) b,d
      PRINT*, "A=",A
      PRINT*, "B=",B
      PRINT*, "C=",C
      PRINT*, "D=",D
      PRINT*, "CHANGE A,B,C,D"
      A(1:1) = 'A'
      B(1:1) = 'B'
      C(1:1) = 'C'
      D(1:1) = 'D'
      PRINT*, "A=",A
      PRINT*, "B=",B
      PRINT*, "C=",C
      PRINT*, "D=",D
      END
C END OF FILE STRING.F
```

그리고 `f2py -c -m mystring string.f`를 사용해 래핑하세요.

Python 세션:

```python
>>> import mystring
>>> print(mystring.foo.__doc__)
foo(a,b,c,d)

Wrapper for ``foo``.

Parameters
----------
a : input string(len=5)
b : in/output rank-0 array(string(len=5),'c')
c : input string(len=-1)
d : in/output rank-0 array(string(len=-1),'c')

>>> from numpy import array
>>> a = array(b'123\0\0')
>>> b = array(b'123\0\0')
>>> c = array(b'123')
>>> d = array(b'123')
>>> mystring.foo(a, b, c, d)
 A=123
 B=123
 C=123
 D=123
 CHANGE A,B,C,D
 A=A23
 B=B23
 C=C23
 D=D23
>>> a[()], b[()], c[()], d[()]
(b'123', b'B23', b'123', b'D2')
```

## 배열 인수

일반적으로 F2PY가 생성한 래퍼 함수의 배열 인수는 NumPy 배열 객체로 변환할 수 있는 임의의 시퀀스를 받습니다. 두 가지 주목할 만한 예외가 있습니다.

- `intent(inout)` 배열 인수는 항상 [올바른 연속](../glossary.md#term-contiguous) 배열이고 호환되는 `dtype`을 가져야 하며, 그렇지 않으면 예외가 발생합니다.
- `intent(inplace)` 배열 인수는 배열이어야 합니다. 이 배열의 순서나 크기가 호환되지 않으면 변환된 사본이 전달되고, 종료할 때 원래 배열로 다시 복사됩니다(자세한 내용은 `intent(inplace)` [어트리뷰트](signature-file.md#f2py-attributes)를 참고하세요).

일반적으로 NumPy 배열이 [올바른 연속](../glossary.md#term-contiguous) 배열이고 적절한 타입을 가지면 래핑된 Fortran/C 함수에 직접 전달됩니다. 그렇지 않으면 입력 배열의 요소별 사본이 만들어지고, 올바르게 연속적이며 적절한 타입을 가진 그 사본이 배열 인수로 사용됩니다.

보통은 배열이 메모리에 어떻게 저장되는지, 그리고 Fortran 함수든 C 함수든 래핑된 함수가 어떤 저장 순서를 가정하는지 걱정할 필요가 없습니다. F2PY는 래핑된 함수가 올바른 저장 순서의 인수를 받도록 자동으로 보장하며, 기반 알고리즘은 꼭 필요할 때만 배열의 사본을 만들도록 설계되어 있습니다. 그러나 컴퓨터의 물리 메모리 크기에 가까운 매우 큰 다차원 입력 배열을 다룰 때는 올바르게 연속적이고 적절한 타입을 가진 인수를 사용하도록 주의해야 합니다.

Fortran 루틴에 전달하기 전에 입력 배열을 열 우선 저장 순서로 변환하려면 [`numpy.asfortranarray`](https://numpy.org/doc/2.5/reference/generated/numpy.asfortranarray.html#numpy.asfortranarray "(numpyref에서)") 함수를 사용하세요.

다음 Fortran 77 코드를 살펴보고

```fortran
C FILE: ARRAY.F
      SUBROUTINE FOO(A,N,M)
C
C     INCREMENT THE FIRST ROW AND DECREMENT THE FIRST COLUMN OF A
C
      INTEGER N,M,I,J
      REAL*8 A(N,M)
Cf2py intent(in,out,copy) a
Cf2py integer intent(hide),depend(a) :: n=shape(a,0), m=shape(a,1)
      DO J=1,M
         A(1,J) = A(1,J) + 1D0
      ENDDO
      DO I=1,N
         A(I,1) = A(I,1) - 1D0
      ENDDO
      END
C END OF FILE ARRAY.F
```

그리고 `f2py -c -m arr array.f -DF2PY_REPORT_ON_ARRAY_COPY=1`을 사용해 래핑하세요.

Python에서는 다음과 같습니다.

```python
>>> import arr
>>> from numpy import asfortranarray
>>> print(arr.foo.__doc__)
a = foo(a,[overwrite_a])

Wrapper for ``foo``.

Parameters
----------
a : input rank-2 array('d') with bounds (n,m)

Other Parameters
----------------
overwrite_a : input int, optional
    Default: 0

Returns
-------
a : rank-2 array('d') with bounds (n,m)

>>> a = arr.foo([[1, 2, 3],
...              [4, 5, 6]])
created an array from object
>>> print(a)
[[ 1.  3.  4.]
 [ 3.  5.  6.]]
>>> a.flags.c_contiguous
False
>>> a.flags.f_contiguous
True
# even if a is proper-contiguous and has proper type,
# a copy is made forced by intent(copy) attribute
# to preserve its original contents
>>> b = arr.foo(a)
copied an array: size=6, elsize=8
>>> print(a)
[[ 1.  3.  4.]
 [ 3.  5.  6.]]
>>> print(b)
[[ 1.  4.  5.]
 [ 2.  5.  6.]]
>>> b = arr.foo(a, overwrite_a = 1) # a is passed directly to Fortran
...                                 # routine and its contents is discarded
... 
>>> print(a)
[[ 1.  4.  5.]
 [ 2.  5.  6.]]
>>> print(b)
[[ 1.  4.  5.]
 [ 2.  5.  6.]]
>>> a is b                          # a and b are actually the same objects
True
>>> print(arr.foo([1, 2, 3]))       # different rank arrays are allowed
created an array from object
[ 1.  1.  2.]
>>> print(arr.foo([[[1], [2], [3]]]))
created an array from object
[[[ 1.]
  [ 1.]
  [ 2.]]]
>>>
>>> # Creating arrays with column major data storage order:
 ...
>>> s = asfortranarray([[1, 2, 3], [4, 5, 6]])
>>> s.flags.f_contiguous
True
>>> print(s)
[[1 2 3]
 [4 5 6]]
>>> print(arr.foo(s))
>>> s2 = asfortranarray(s)
>>> s2 is s    # an array with column major storage order 
               # is returned immediately
True
>>> # Note that arr.foo returns a column major data storage order array:
 ...
>>> s3 = ascontiguousarray(s)
>>> s3.flags.f_contiguous
False
>>> s3.flags.c_contiguous
True
>>> s3 = arr.foo(s3)
copied an array: size=6, elsize=8
>>> s3.flags.f_contiguous
True
>>> s3.flags.c_contiguous
False
```

## 콜백 인수

F2PY는 Fortran이나 C 코드에서 Python 함수를 호출하는 것을 지원합니다.

다음 Fortran 77 코드를 살펴보고

```fortran
C FILE: CALLBACK.F
      SUBROUTINE FOO(FUN,R)
      EXTERNAL FUN
      INTEGER I
      REAL*8 R, FUN
Cf2py intent(out) r
      R = 0D0
      DO I=-5,5
         R = R + FUN(I)
      ENDDO
      END
C END OF FILE CALLBACK.F
```

그리고 `f2py -c -m callback callback.f`를 사용해 래핑하세요.

Python에서는 다음과 같습니다.

```python
>>> import callback
>>> print(callback.foo.__doc__)
r = foo(fun,[fun_extra_args])

Wrapper for ``foo``.

Parameters
----------
fun : call-back function

Other Parameters
----------------
fun_extra_args : input tuple, optional
    Default: ()

Returns
-------
r : float

Notes
-----
Call-back functions::

  def fun(i): return r
  Required arguments:
    i : input int
  Return objects:
    r : float

>>> def f(i): return i*i
... 
>>> print(callback.foo(f))
110.0
>>> print(callback.foo(lambda i:1))
11.0
```

위 예제에서 F2PY는 콜백 함수의 시그니처를 정확하게 추측할 수 있었습니다. 그러나 때로는 F2PY가 적절한 시그니처를 결정할 수 없으며, 이 경우 콜백 함수의 시그니처를 시그니처 파일에 명시적으로 정의해야 합니다.

이를 돕기 위해 시그니처 파일에는 콜백 함수의 여러 시그니처를 정의하는 특수 모듈(모듈 이름에 특수한 `__user__` 부분 문자열이 포함됩니다)이 들어갈 수 있습니다. 루틴 시그니처의 콜백 인수에는 `external` 어트리뷰트가 있습니다(`intent(callback)` [어트리뷰트](signature-file.md#f2py-attributes)도 참고하세요). 콜백 인수를 `__user__` 모듈 블록의 시그니처와 연결하려면 아래 예시처럼 `use` 문을 활용할 수 있습니다. 콜백 인수의 같은 시그니처를 서로 다른 루틴 시그니처에서 참조할 수 있습니다.

이전 예제와 같은 Fortran 77 코드를 사용하지만, 이번에는 F2PY가 콜백 인수의 시그니처를 올바르게 추측하지 못했다고 가정합니다. 먼저 F2PY를 사용해 초기 시그니처 파일 `callback2.pyf`를 만듭니다:

```python
f2py -m callback2 -h callback2.pyf callback.f
```

그런 다음 다음과 같이 수정합니다

```python
!    -*- f90 -*-
python module __user__routines 
    interface
        function fun(i) result (r)
            integer :: i
            real*8 :: r
        end function fun
    end interface
end python module __user__routines

python module callback2
    interface
        subroutine foo(f,r)
            use __user__routines, f=>fun
            external f
            real*8 intent(out) :: r
        end subroutine foo
    end interface 
end python module callback2
```

마지막으로 `f2py -c callback2.pyf callback.f`를 사용해 확장 모듈을 빌드합니다.

이 코드의 Python 세션 예는 인수 이름이 다르다는 점을 제외하면 이전 예제와 동일합니다.

때로는 Fortran 패키지가 자신이 사용할 루틴을 사용자가 제공하도록 요구할 수 있습니다. F2PY는 Fortran에서 Python 함수를 호출할 수 있도록 그러한 루틴에 대한 인터페이스를 구성할 수 있습니다.

배열을 입력으로 받아 그 요소에 함수 `func`를 적용하는 다음 Fortran 77 서브루틴을 살펴보세요.

```fortran
      subroutine calculate(x,n)
cf2py intent(callback) func
      external func
c     The following lines define the signature of func for F2PY:
cf2py real*8 y
cf2py y = func(y)
c
cf2py intent(in,out,copy) x
      integer n,i
      real*8 x(n), func
      do i=1,n
         x(i) = func(x(i))
      end do
      end
```

Fortran 코드는 함수 `func`가 외부에 정의되어 있을 것으로 예상합니다. `func`에 Python 함수를 사용하려면 `intent(callback)` 어트리뷰트가 있어야 하며, 이는 `external` 문 앞에 지정해야 합니다.

마지막으로 `f2py -c -m foo calculate.f`를 사용해 확장 모듈을 빌드하세요

Python에서는 다음과 같습니다.

```python
>>> import foo
>>> foo.calculate(range(5), lambda x: x*x)
array([  0.,   1.,   4.,   9.,  16.])
>>> import math
>>> foo.calculate(range(5), math.exp)
array([  1.        ,   2.71828183,   7.3890561,  20.08553692,  54.59815003])
```

이 함수는 Fortran 서브루틴의 인수 목록에 *없었는데도* Fortran 서브루틴에 대한 python 함수 호출의 인수로 포함됩니다. “external” 키워드는 Python 함수 자체가 아니라 f2py가 생성한 C 함수를 가리킵니다. python 함수는 본질적으로 C 함수에 제공되는 것입니다.

콜백 함수를 모듈에 명시적으로 설정할 수도 있습니다. 그러면 Fortran 함수의 인수 목록에 함수를 전달할 필요가 없습니다. 이는 Python 콜백 함수를 호출하는 Fortran 함수 자체가 다른 Fortran 함수에서 호출될 때 바람직할 수 있습니다.

다음 Fortran 77 서브루틴을 살펴보세요.

```fortran
      subroutine f1()
         print *, "in f1, calling f2 twice.."
         call f2()
         call f2()
         return
      end
      
      subroutine f2()
cf2py    intent(callback, hide) fpy
         external fpy
         print *, "in f2, calling f2py.."
         call fpy()
         return
      end
```

그리고 `f2py -c -m pfromf extcallback.f`를 사용해 래핑하세요.

Python에서는 다음과 같습니다.

```python
>>> import pfromf
>>> pfromf.f2()
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
pfromf.error: Callback fpy not defined (as an argument or module pfromf attribute).

>>> def f(): print("python f")
... 
>>> pfromf.fpy = f
>>> pfromf.f2()
 in f2, calling f2py..
python f
>>> pfromf.f1()
 in f1, calling f2 twice..
 in f2, calling f2py..
python f
 in f2, calling f2py..
python f
>>>
```

참고

`callstatement`나 다른 지시문을 통해 수정된 Fortran 코드를 사용할 때는 래핑된 Python 함수를 콜백으로 호출해야 하며, 그렇지 않으면 순수 Fortran 루틴만 사용됩니다. 자세한 내용은 <https://github.com/numpy/numpy/issues/26681#issuecomment-2466460943> 을 참고하세요

### 콜백 함수에 대한 인수 해석

F2PY가 생성한 인터페이스는 콜백 인수에 대해 매우 유연합니다. F2PY는 각 콜백 인수마다 추가 선택적 인수 `<name>_extra_args`를 도입합니다. 이 인수를 사용해 사용자가 제공한 콜백 함수에 추가 인수를 전달할 수 있습니다.

F2PY가 생성한 래퍼 함수가 다음 콜백 인수를 기대하는데:

```python
def fun(a_1,...,a_n):
   ...
   return x_1,...,x_k
```

사용자가 다음 Python 함수를

```python
def gun(b_1,...,b_m):
   ...
   return y_1,...,y_l
```

제공하고, 추가로 다음을

```python
fun_extra_args = (e_1,...,e_p)
```

사용하면, Fortran이나 C 함수가 콜백 인수 `gun`을 평가할 때 다음 규칙이 적용됩니다.

- `p == 0`이면 `gun(a_1, ..., a_q)`가 호출됩니다. 여기서 `q = min(m, n)`입니다.
- `n + p <= m`이면 `gun(a_1, ..., a_n, e_1, ..., e_p)`가 호출됩니다.
- `p <= m < n + p`이면 `gun(a_1, ..., a_q, e_1, ..., e_p)`가 호출됩니다. 여기서 `q=m-p`입니다.
- `p > m`이면 `gun(e_1, ..., e_m)`이 호출됩니다.
- `n + p`가 `gun`의 필수 인수 개수보다 작으면 예외가 발생합니다.

함수 `gun`이 임의 개수의 객체를 튜플로 반환할 수 있으면 다음 규칙이 적용됩니다.

- `k < l`이면 `y_{k + 1}, ..., y_l`은 무시됩니다.
- `k > l`이면 `x_1, ..., x_l`만 설정됩니다.

## common 블록

F2PY는 루틴 시그니처 블록에 정의된 `common` 블록에 대한 래퍼를 생성합니다. common 블록은 현재 확장 모듈과 링크된 모든 Fortran 코드에서 볼 수 있지만, 다른 확장 모듈에서는 볼 수 없습니다(이 제약은 Python이 공유 라이브러리를 임포트하는 방식 때문입니다). Python에서 `common` 블록에 대한 F2PY 래퍼는 common 블록의 데이터 멤버와 관련된 (동적) 어트리뷰트를 가진 `fortran` 타입 객체입니다. 이 어트리뷰트에 접근하면 common 블록의 데이터 멤버와 직접 연결된 NumPy 배열 객체(다차원 배열은 Fortran 연속)를 반환합니다. 데이터 멤버는 직접 할당하거나 해당 배열 객체를 제자리에서 변경하여 바꿀 수 있습니다.

다음 Fortran 77 코드를 살펴보고

```fortran
C FILE: COMMON.F
      SUBROUTINE FOO
      INTEGER I,X
      REAL A
      COMMON /DATA/ I,X(4),A(2,3)
      PRINT*, "I=",I
      PRINT*, "X=[",X,"]"
      PRINT*, "A=["
      PRINT*, "[",A(1,1),",",A(1,2),",",A(1,3),"]"
      PRINT*, "[",A(2,1),",",A(2,2),",",A(2,3),"]"
      PRINT*, "]"
      END
C END OF COMMON.F
```

그리고 `f2py -c -m common common.f`를 사용해 래핑하세요.

Python에서는 다음과 같습니다.

```python
>>> import common
>>> print(common.data.__doc__)
i : 'i'-scalar
x : 'i'-array(4)
a : 'f'-array(2,3)

>>> common.data.i = 5
>>> common.data.x[1] = 2 
>>> common.data.a = [[1,2,3],[4,5,6]]
>>> common.foo()
>>> common.foo()
 I=           5
 X=[           0           2           0           0 ]
 A=[
 [   1.00000000     ,   2.00000000     ,   3.00000000     ]
 [   4.00000000     ,   5.00000000     ,   6.00000000     ]
 ]
>>> common.data.a[1] = 45
>>> common.foo()
 I=           5
 X=[           0           2           0           0 ]
 A=[
 [   1.00000000     ,   2.00000000     ,   3.00000000     ]
 [   45.0000000     ,   45.0000000     ,   45.0000000     ]
 ]
>>> common.data.a                 # a is Fortran-contiguous
array([[  1.,   2.,   3.],
       [ 45.,  45.,  45.]], dtype=float32)
>>> common.data.a.flags.f_contiguous
True
```

## Fortran 90 모듈 데이터

Fortran 90 모듈 데이터에 대한 F2PY 인터페이스는 Fortran 77 common 블록을 처리하는 방식과 비슷합니다.

다음 Fortran 90 코드를 살펴보세요.

```fortran
module mod
  integer i
  integer :: x(4)
  real, dimension(2,3) :: a
  real, allocatable, dimension(:,:) :: b 
contains
  subroutine foo
    integer k
    print*, "i=",i
    print*, "x=[",x,"]"
    print*, "a=["
    print*, "[",a(1,1),",",a(1,2),",",a(1,3),"]"
    print*, "[",a(2,1),",",a(2,2),",",a(2,3),"]"
    print*, "]"
    print*, "Setting a(1,2)=a(1,2)+3"
    a(1,2) = a(1,2)+3
  end subroutine foo
end module mod
```

그리고 `f2py -c -m moddata moddata.f90`을 사용해 래핑하세요.

Python에서는 다음과 같습니다.

```python
>>> import moddata
>>> print(moddata.mod.__doc__)
i : 'i'-scalar
x : 'i'-array(4)
a : 'f'-array(2,3)
b : 'f'-array(-1,-1), not allocated
foo()

Wrapper for ``foo``.

>>> moddata.mod.i = 5  
>>> moddata.mod.x[:2] = [1,2]
>>> moddata.mod.a = [[1,2,3],[4,5,6]]
>>> moddata.mod.foo()                
 i=           5
 x=[           1           2           0           0 ]
 a=[
 [   1.000000     ,   2.000000     ,   3.000000     ]
 [   4.000000     ,   5.000000     ,   6.000000     ]
 ]
 Setting a(1,2)=a(1,2)+3
>>> moddata.mod.a               # a is Fortran-contiguous
array([[ 1.,  5.,  3.],
       [ 4.,  5.,  6.]], dtype=float32)
>>> moddata.mod.a.flags.f_contiguous
True
```

## 할당 가능 배열

F2PY는 Fortran 90 모듈의 할당 가능 배열을 기본적으로 지원합니다.

다음 Fortran 90 코드를 살펴보세요.

```fortran
module mod
  real, allocatable, dimension(:,:) :: b 
contains
  subroutine foo
    integer k
    if (allocated(b)) then
       print*, "b=["
       do k = 1,size(b,1)
          print*, b(k,1:size(b,2))
       enddo
       print*, "]"
    else
       print*, "b is not allocated"
    endif
  end subroutine foo
end module mod
```

그리고 `f2py -c -m allocarr allocarr.f90`을 사용해 래핑하세요.

Python에서는 다음과 같습니다.

```python
>>> import allocarr
>>> print(allocarr.mod.__doc__)
b : 'f'-array(-1,-1), not allocated
foo()

Wrapper for ``foo``.

>>> allocarr.mod.foo()  
 b is not allocated
>>> allocarr.mod.b = [[1, 2, 3], [4, 5, 6]]             # allocate/initialize b
>>> allocarr.mod.foo()
 b=[
   1.000000       2.000000       3.000000    
   4.000000       5.000000       6.000000    
 ]
>>> allocarr.mod.b                                      # b is Fortran-contiguous
array([[ 1.,  2.,  3.],
       [ 4.,  5.,  6.]], dtype=float32)
>>> allocarr.mod.b.flags.f_contiguous
True
>>> allocarr.mod.b = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]  # reallocate/initialize b
>>> allocarr.mod.foo()
 b=[
   1.000000       2.000000       3.000000    
   4.000000       5.000000       6.000000    
   7.000000       8.000000       9.000000    
 ]
>>> allocarr.mod.b = None                               # deallocate array
>>> allocarr.mod.foo()
 b is not allocated
```
