<!-- 원문: https://numpy.org/doc/stable/f2py/windows/intel.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# F2PY와 Windows Intel Fortran

NumPy 1.23 기준으로 클래식 Intel 컴파일러(`ifort`)만 지원합니다.

참고

LLVM 기반의 `ifx/icc` 컴파일러 계열로 전환하는 동안 베타 소프트웨어의 라이선스 제한이 완화되었습니다([have been relaxed](https://www.intel.com/content/www/us/en/developer/articles/release-notes/oneapi-fortran-compiler-release-notes.html)). 그러나 이 문서는 구성 요소의 분해와 책임([disassembly of components and liability](https://www.intel.com/content/www/us/en/developer/articles/license/end-user-license-agreement.html))에 관한 문제 때문에 하위 프로젝트에서 Intel을 사용하는 것을 지지하지 않습니다.

Python Intel 설치도 *Classic Intel C/C++ Compiler*도 필요하지 않습니다.

- [Intel Fortran Compilers](https://www.intel.com/content/www/us/en/developer/articles/tool/oneapi-standalone-components.html#inpage-nav-6-1) 는 클래식 버전과 베타 버전을 모두 제공하는 통합 설치 프로그램으로 제공되며, 이것도 약 1.5기가바이트를 차지합니다.

피보나치 수를 생성하는 고전적인 예제인 다음 `fib1.f`를 살펴봅니다.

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

`cmd.exe`를 선호하는 사용자에게는 Intel oneAPI 명령 프롬프트를 사용하는 것이 가장 쉬운 방법입니다. `ifort`와 `msvc` 모두에 필요한 환경을 불러오기 때문입니다. 도우미 배치 스크립트도 제공됩니다.

```bat
# cmd.exe
"C:\Program Files (x86)\Intel\oneAPI\setvars.bat"
python -m numpy.f2py -c fib1.f -m fib1
python -c "import fib1; import numpy as np; a=np.zeros(8); fib1.fib(a); print(a)"
```

Powershell에서의 사용은 조금 덜 쾌적하며, 이 구성은 이제 다음과 같이 MSVC와 함께 동작합니다.

```powershell
# Powershell
python -m numpy.f2py -c fib1.f -m fib1 --f77exec='C:\Program Files (x86)\Intel\oneAPI\compiler\latest\windows\bin\intel64\ifort.exe' --f90exec='C:\Program Files (x86)\Intel\oneAPI\compiler\latest\windows\bin\intel64\ifort.exe' -L'C:\Program Files (x86)\Intel\oneAPI\compiler\latest\windows\compiler\lib\ia32'
python -c "import fib1; import numpy as np; a=np.zeros(8); fib1.fib(a); print(a)"
# Alternatively, set environment and reload Powershell in one line
cmd.exe /k '"C:\Program Files (x86)\Intel\oneAPI\setvars.bat" && powershell'
python -m numpy.f2py -c fib1.f -m fib1
python -c "import fib1; import numpy as np; a=np.zeros(8); fib1.fib(a); print(a)"
```

로컬에 설치된 *ifort*의 실제 경로는 다를 수 있으며, 그에 맞게 위의 명령을 바꿔야 한다는 점에 유의하세요.
