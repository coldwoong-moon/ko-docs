<!-- 원문: https://numpy.org/doc/stable/f2py/windows/pgi.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Windows에서의 F2PY와 PGI Fortran

이들의 변형은 이른바 “클래식” Flang의 일부입니다. 그러나 클래식 Flang에는 사용자 정의 LLVM과 소스 컴파일이 필요합니다.

경고

독점 컴파일러는 더 이상 사용할 수 없으므로 권장하지 않으며, 새 `f2py` CLI로 이식되지 않을 것입니다.

참고

**2021년 11월 기준**

29-01-2022 기준으로 [PGI compiler toolchains](https://www.pgroup.com/index.html) 는 네이티브 Windows 지원이 없는([native Windows support](https://developer.nvidia.com/nvidia-hpc-sdk-downloads#collapseFour) 참고) Nvidia HPC SDK로 대체되었습니다.
