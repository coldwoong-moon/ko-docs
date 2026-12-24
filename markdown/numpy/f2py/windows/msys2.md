<!-- 원문: https://numpy.org/doc/stable/f2py/windows/msys2.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# F2PY와 MSYS2를 사용하는 Windows

표준 설치 안내([installation instructions](https://www.msys2.org/))를 따르세요. 그런 다음 필요한 Fortran 컴파일러를 `MVSC`와 함께 가져옵니다.

```bash
# Assuming a fresh install
pacman -Syu # Restart the terminal
pacman -Su  # Update packages
# Get the toolchains
pacman -S --needed base-devel gcc-fortran
pacman -S mingw-w64-x86_64-toolchain
```
