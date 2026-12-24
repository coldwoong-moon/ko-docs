<!-- 원문: https://numpy.org/doc/stable/building/redistributable_binaries.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 재배포 가능한 바이너리 빌드하기

`python -m build`나 `pip wheel`을 사용해 NumPy 휠을 빌드하면 그 휠은 외부 공유 라이브러리(적어도 BLAS/LAPACK과 Fortran 컴파일러 런타임 라이브러리, 경우에 따라 다른 라이브러리도)에 의존합니다. 따라서 그러한 휠은 빌드된 시스템에서만 실행됩니다. 이에 대한 자세한 배경은 [“Building and installing or uploading artifacts” 아래의 pypackaging-native 내용](https://pypackaging-native.github.io/meta-topics/build_steps_conceptual/#building-and-installing-or-uploading-artifacts)을 참고하세요.

따라서 그러한 휠은 배포할 수 있는 바이너리를 만드는 과정의 중간 단계입니다. 최종 바이너리는 휠일 수 있으며, 이 경우 `auditwheel`(Linux), `delocate`(macOS) 또는 `delvewheel`(Windows)을 실행해 필요한 공유 라이브러리를 휠 안에 포함시킵니다.

최종 바이너리는 다른 패키징 형식(예: `.rpm`, `.deb`, `.conda` 패키지)일 수도 있습니다. 이 경우 패키징 생태계별 도구가 있어, 먼저 휠을 스테이징 영역에 설치하고, 그 설치 위치의 확장 모듈을 재배치 가능하게 만든 다음(예: RPATH를 다시 작성), 최종 패키지 형식으로 다시 패키징합니다.
