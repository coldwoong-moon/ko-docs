<!-- 원문: https://numpy.org/doc/stable/f2py/buildtools/distutils-to-meson.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 1 `meson`으로 마이그레이션

[numpy.distutils의 상태와 마이그레이션 조언](../../reference/distutils_status_migration.md#distutils-status-migration)에 제시된 일정에 따라 `distutils`는 제거되었습니다. 이 페이지는 일반적인 워크플로를 모아 둔 것입니다.

참고

이 문서는 **계속 갱신되는** 문서이며, [풀 리퀘스트](https://numpy.org/doc/stable/dev/howto-docs.html) 를 매우 환영합니다!

## 1.1 기준

고전적인 피보나치 수열 생성기를 조금 현대적으로 변형한 것부터 시작합니다.

```fortran
! fib.f90
subroutine fib(a, n)
  use iso_c_binding
   integer(c_int), intent(in) :: n
   integer(c_int), intent(out) :: a(n)
   do i = 1, n
      if (i .eq. 1) then
         a(i) = 0.0d0
      elseif (i .eq. 2) then
         a(i) = 1.0d0
      else
         a(i) = a(i - 1) + a(i - 2)
      end if
   end do
end
```

상을 받을 만한 코드는 아니지만, 적당한 출발점이 될 수 있습니다.

## 1.2 컴파일 옵션

### 1.2.1 기본 사용법

```bash
python -m numpy.f2py -c fib.f90 -m fib
❯ python -c "import fib; print(fib.fib(30))"
[     0      1      1      2      3      5      8     13     21     34
     55     89    144    233    377    610    987   1597   2584   4181
   6765  10946  17711  28657  46368  75025 121393 196418 317811 514229]
```

### 1.2.2 백엔드 지정

```bash
python -m numpy.f2py -c fib.f90 -m fib
```

이것이 유일한 옵션입니다. 예전에는 `distutils` 백엔드가 있었지만 NumPy2.5.0에서 제거되었습니다.

### 1.2.3 컴파일러 이름 전달

```bash
FC=gfortran python -m numpy.f2py -c fib.f90 -m fib
```

네이티브 파일을 사용할 수도 있습니다.

마찬가지로 두 경우 모두 `CC`를 사용해 `C` 컴파일러를 설정할 수 있습니다. 환경 변수는 대체로 양쪽에서 꽤 공통적이므로, 아래에 간단한 예를 싣습니다.

|  |  |
| --- | --- |
| **이름** | **내용** |
| FC | Fortran 컴파일러 |
| CC | C 컴파일러 |
| CFLAGS | C 컴파일러 옵션 |
| FFLAGS | Fortran 컴파일러 옵션 |
| LDFLAGS | 링커 옵션 |
| LD_LIBRARY_PATH | 라이브러리 파일 위치(Unix) |
| LIBS | 링크할 라이브러리 |
| PATH | 실행 파일 검색 경로 |
| CXX | C++ 컴파일러 |
| CXXFLAGS | C++ 컴파일러 옵션 |

참고

Windows에서는 이 변수들이 아주 안정적으로 동작하지 않을 수 있으므로 [네이티브 파일](https://mesonbuild.com/Native-environments.html) 을 사용하거나 [1.3 Customizing builds](#customizing-builds) 에 따라 직접 처리하는 것이 가장 좋을 것입니다.

### 1.2.4 의존성

```bash
python -m numpy.f2py -c fib.f90 -m fib --dep lapack
```

이는 `dependency("lapack")`에 매핑되므로 매우 다양한 의존성에 사용할 수 있습니다. CMake나 다른 시스템을 사용해 의존성을 해석하도록 [추가로 사용자 지정](https://mesonbuild.com/Dependencies.html)할 수 있습니다.

### 1.2.5 라이브러리

`meson`은 라이브러리와 링크할 수 있습니다.

```bash
python -m numpy.f2py -c fib.f90 -m fib -lmylib -L/path/to/mylib
```

## 1.3 빌드 사용자 지정

```bash
python -m numpy.f2py -c fib.f90 -m fib --build-dir blah
```

결과로 만들어진 빌드는 [Meson 빌드 하우투 안내서](https://mesonbuild.com/howtox.html) 를 통해 사용자 지정할 수 있습니다. 사실 결과로 만들어진 파일들을 그대로 커밋하여 별도의 코드베이스에서 meson 하위 프로젝트로 사용할 수도 있습니다.
