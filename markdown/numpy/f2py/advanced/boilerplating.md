<!-- 원문: https://numpy.org/doc/stable/f2py/advanced/boilerplating.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 상용구 축소와 템플릿화

## FYPP를 사용한 제네릭 인터페이스 바인딩

`f2py`는 현재 인터페이스 블록 바인딩을 지원하지 않습니다. 그러나 사용되는 우회 방법이 있습니다. 아마 가장 잘 알려진 것은 [are part of scipy](https://github.com/scipy/scipy/blob/c93da6f46dbed8b3cc0ccd2495b5678f7b740a03/scipy/linalg/clapack.pyf.src) 바인딩에서처럼 `tempita`를 사용해 `.pyf.src` 파일을 다루는 방법일 것입니다. *tempita* 지원은 제거되었으며 어떤 경우에도 더 이상 권장하지 않습니다.

참고

`f2py` 자체에서 인터페이스를 지원할 수 없는 이유는 인터페이스가 컴파일된 라이브러리의 내보낸 심볼에 대응하지 않기 때문입니다.

```sh
❯ nm gen.o
 0000000000000078 T __add_mod_MOD_add_complex
 0000000000000000 T __add_mod_MOD_add_complex_dp
 0000000000000150 T __add_mod_MOD_add_integer
 0000000000000124 T __add_mod_MOD_add_real
 00000000000000ee T __add_mod_MOD_add_real_dp
```

여기서는 제네릭 인터페이스를 흉내 내고 여러 (비슷한) 함수를 쉽게 바인딩하기 위해 `f2py`를 [fypp](https://fypp.readthedocs.io/en/stable/fypp.html) 와 함께 활용하는 몇 가지 기법을 설명합니다.

### 기본 예제: 덧셈 모듈

두 배열을 받아 그 합을 반환하는 서브루틴 예제(사용자 안내서의 [F2PY 예제](../f2py-examples.md#f2py-examples))를 바탕으로 진행합시다.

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

이를 현대 포트란으로 다시 작성합니다.

```fortran
module adder
    implicit none
contains

    subroutine zadd(a, b, c, n)
        integer, intent(in) :: n
        double complex, intent(in) :: a(n), b(n)
        double complex, intent(out) :: c(n)
        integer :: j
        do j = 1, n
            c(j) = a(j) + b(j)
        end do
    end subroutine zadd

end module adder
```

원래 예제에서처럼 직접 intent를 추가하는 식으로 계속할 수도 있지만, 실무에서는 다른 고려 사항이 있는 경우가 많습니다. 우선 FYPP를 통해 비슷한 함수의 구성을 템플릿화할 수 있습니다.

```python
module adder
    implicit none
contains

#:def add_subroutine(dtype_prefix, dtype)
    subroutine ${dtype_prefix}$add(a, b, c, n)
        integer, intent(in) :: n
        ${dtype}$, intent(in) :: a(n), b(n)
        ${dtype}$ :: c(n)
        integer :: j
        do j = 1, n
            c(j) = a(j) + b(j)
        end do
    end subroutine ${dtype_prefix}$add

#:enddef

#:for dtype_prefix, dtype in [('i', 'integer'), ('s', 'real'), ('d', 'real(kind=8)'), ('c', 'complex'), ('z', 'double complex')]
    @:add_subroutine(${dtype_prefix}$, ${dtype}$)
#:endfor

end module adder
```

이를 전처리하면 전체 포트란 코드를 생성할 수 있습니다.

```sh
❯ fypp gen_adder.f90.fypp > adder.f90
```

예상할 수 있듯이, 이후 이를 `f2py`로 래핑할 수 있습니다.

이제 바인딩을 별도의 파일에서 유지 관리하는 방법을 살펴봅니다. 단일 서브루틴에 대해 `f2py -m adder adder_base.f90 -h adder.pyf`로 생성할 수 있는 다음 기본 `.pyf`를 보세요.

```fortran
!    -*- f90 -*-
! Note: the context of this file is case sensitive.

python module adder ! in
    interface  ! in :adder
        module adder ! in :adder:adder_base.f90
            subroutine zadd(a,b,c,n) ! in :adder:adder_base.f90:adder
                double complex dimension(n),intent(in) :: a
                double complex dimension(n),intent(in),depend(n) :: b
                double complex dimension(n),intent(out),depend(n) :: c
                integer, optional,intent(in),check(shape(a, 0) == n),depend(a) :: n=shape(a, 0)
            end subroutine zadd
        end module adder
    end interface
end python module adder

! This file was auto-generated with f2py (version:2.0.0.dev0+git20240101.bab7280).
! See:
! https://web.archive.org/web/20140822061353/http://cens.ioc.ee/projects/f2py2e
```

독스트링은 다음과 같습니다.

```reST
c = zadd(a,b,[n])

Wrapper for ``zadd``.

Parameters
----------
a : input rank-1 array('D') with bounds (n)
b : input rank-1 array('D') with bounds (n)

Other Parameters
----------------
n : input int, optional
    Default: shape(a, 0)

Returns
-------
c : rank-1 array('D') with bounds (n)
```

이것만으로도 꽤 좋습니다. 그러나 애초에 `n`은 전달되지 않아야 하므로 약간 조정합니다.

```fortran
!    -*- f90 -*-
! Note: the context of this file is case sensitive.

python module adder ! in
    interface  ! in :adder
        module adder ! in :adder:adder_base.f90
            subroutine zadd(a,b,c,n) ! in :adder:adder_base.f90:adder
                integer intent(hide),depend(a) :: n=len(a)
                double complex dimension(n),intent(in) :: a
                double complex dimension(n),intent(in),depend(n) :: b
                double complex dimension(n),intent(out),depend(n) :: c
            end subroutine zadd
        end module adder
    end interface
end python module adder

! This file was auto-generated with f2py (version:2.0.0.dev0+git20240101.bab7280).
! See:
! https://numpy.org/doc/stable/f2py/
```

이는 다음에 해당합니다.

```reST
In [3]: ?adder.adder.zadd
Call signature: adder.adder.zadd(*args, **kwargs)
Type:           fortran
String form:    <fortran function zadd>
Docstring:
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

마지막으로 비슷한 방식으로 이를 템플릿화하여, `f2py` 지시문을 활용하면서 불필요한 반복을 최소화한 바인딩을 만든다는 원래 목표를 달성할 수 있습니다.

```python
!    -*- f90 -*-
! Note: the context of this file is case sensitive.

python module adder ! in
    interface  ! in :adder
        module adder ! in :adder:adder_base.f90
#:def add_subroutine(dtype_prefix, dtype)
            subroutine ${dtype_prefix}$add(a,b,c,n) ! in :adder:adder_base.f90:adder
                integer intent(hide),depend(a) :: n=len(a)
                ${dtype}$ dimension(n),intent(in) :: a
                ${dtype}$ dimension(n),intent(in),depend(n) :: b
                ${dtype}$ dimension(n),intent(out),depend(n) :: c
            end subroutine ${dtype_prefix}$add

#:enddef

#:for dtype_prefix, dtype in [('i', 'integer'), ('s', 'real'), ('d', 'real(kind=8)'), ('c', 'complex'), ('z', 'complex(kind=8)')]
    @:add_subroutine(${dtype_prefix}$, ${dtype}$)
#:endfor
        end module adder
    end interface
end python module adder

! This file was auto-generated with f2py (version:2.0.0.dev0+git20240101.bab7280).
! See:
! https://numpy.org/doc/stable/f2py/
```

사용법은 결국 다음과 같습니다.

```sh
fypp gen_adder.f90.fypp > adder.f90
fypp adder.pyf.fypp > adder.pyf
f2py -m adder -c adder.pyf adder.f90 --backend meson
```
