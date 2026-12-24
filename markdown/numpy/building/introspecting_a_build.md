<!-- 원문: https://numpy.org/doc/stable/building/introspecting_a_build.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 빌드 단계 들여다보기

특정 Python 확장 모듈이나 다른 빌드 대상에 문제가 있을 때 빌드 시스템이 정확히 무엇을 하고 있는지 알아내는 방법은 여러 가지입니다. 관심 있는 대상의 `meson.build` 내용을 살펴보는 것 외에 다음과 같은 방법이 있습니다.

1. 빌드 디렉터리에 생성된 `build.ninja` 파일 읽기,
2. `meson introspect`로 대상에 사용된 빌드 옵션, 의존성, 플래그에 대해 더 알아보기,
3. 발견된 의존성, Meson이 파일을 설치하려는 위치 등에 대한 자세한 내용을 `<build-dir>/meson-info/*.json`에서 읽기.

이 모든 것은 빌드의 구성 단계(즉 `meson setup`)가 실행된 뒤에 사용할 수 있습니다. 일반적으로 빌드를 실행해 전체 빌드 로그를 읽는 것보다 이 정보를 살펴보는 것이 더 효과적입니다.

이 주제에 대한 자세한 내용은 [빌드 들여다보기에 관한 SciPy 문서 페이지](https://scipy.github.io/devdocs/building/introspecting_a_build.html)를 참고하세요.
