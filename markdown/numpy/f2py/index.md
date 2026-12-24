<!-- 원문: https://numpy.org/doc/stable/f2py/index.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# F2PY 사용자 안내서와 레퍼런스 매뉴얼

`F2PY`(*Fortran to Python 인터페이스 생성기*) 유틸리티의 목적은 Python과 Fortran을 연결하는 것입니다. F2PY는 [NumPy](https://www.numpy.org/)의 일부(`numpy.f2py`)로 배포되며, 설치하면 독립적인 명령줄 도구로도 사용할 수 있습니다. 처음에는 Pearu Peterson이 만들었으며, 이전 변경 로그는 [historical reference](https://web.archive.org/web/20140822061353/http://cens.ioc.ee/projects/f2py2e) 에 있습니다.

F2PY를 사용하면 다음을 가능하게 하는 네이티브 [Python C/API extension modules](https://docs.python.org/3/extending/extending.html#extending-python-with-c-or-c) 를 쉽게 만들고 빌드할 수 있습니다

- Fortran 77/90/95 외부 서브루틴과 Fortran 90/95 모듈 서브루틴, C 함수를 호출하는 것
- Fortran 77 `COMMON` 블록과, 할당 가능 배열을 포함한 Fortran 90/95 모듈 데이터에 접근하는 것

이 모든 것을 Python에서 할 수 있습니다.

참고

Fortran 77 기능은 사실상 완전하게 지원되며, F2PY에서 지원하는 현대 Fortran의 범위도 점점 늘고 있습니다. 대부분의 `iso_c_binding` 인터페이스는 `f2py`로 네이티브 확장 모듈로 자동 컴파일할 수 있습니다. 버그 보고를 환영합니다!

F2PY는 명령줄 도구 `f2py`로 사용하거나 Python 모듈 `numpy.f2py`로 사용할 수 있습니다. numpy 설치의 일부로 명령줄 도구를 제공하려고 하지만, Windows 같은 일부 플랫폼에서는 실행 파일을 `PATH`에 안정적으로 넣기가 어렵습니다. 시스템에서 `f2py` 명령을 사용할 수 없다면 모듈로 실행해야 할 수 있습니다:

```python
python -m numpy.f2py
```

시스템에 (가상 환경 밖에) NumPy가 있는 Python이 여러 개 설치되어 있고 특정 버전의 Python/F2PY를 확실히 선택하고 싶을 때도 `python -m` 호출 방식을 사용하는 것이 좋습니다.

`f2py`를 인수 없이 실행했을 때 끝에 나오는 `numpy Version` 줄이 `python -m numpy.f2py`에서 출력되는 NumPy 버전과 일치하면 더 짧은 버전을 사용할 수 있습니다. 일치하지 않거나 `f2py`를 실행할 수 없다면 이 안내서에 나오는 모든 `f2py` 호출을 더 긴 버전으로 바꿔야 합니다.

Meson 빌드 예제는 [F2PY 사용하기](usage.md)를 참고하세요.

- [F2PY 사용자 안내서](f2py-user.md)
  - [래핑하는 세 가지 방법 - 시작하기](f2py.getting-started.md)
    - [빠른 방법](f2py.getting-started.md#the-quick-way)
    - [똑똑한 방법](f2py.getting-started.md#the-smart-way)
    - [빠르고 똑똑한 방법](f2py.getting-started.md#the-quick-and-smart-way)
  - [F2PY 사용하기](usage.md)
    - [`f2py`를 명령줄 도구로 사용하기](usage.md#using-f2py-as-a-command-line-tool)
    - [Python 모듈 `numpy.f2py`](usage.md#python-module-numpy-f2py)
    - [Meson으로 빌드하기(예제)](usage.md#building-with-meson-examples)
  - [F2PY 예제](f2py-examples.md)
    - [F2PY 따라 하기: 기본 확장 모듈](f2py-examples.md#f2py-walkthrough-a-basic-extension-module)
    - [필터링 예제](f2py-examples.md#a-filtering-example)
    - [`depends` 키워드 예제](f2py-examples.md#depends-keyword-example)
    - [더 읽을거리](f2py-examples.md#read-more)
- [F2PY 레퍼런스 매뉴얼](f2py-reference.md)
  - [시그니처 파일](signature-file.md)
    - [시그니처 파일 구문](signature-file.md#signature-files-syntax)
  - [Python에서 F2PY 바인딩 사용하기](python-usage.md)
    - [Fortran 타입 객체](python-usage.md#fortran-type-objects)
    - [스칼라 인수](python-usage.md#scalar-arguments)
    - [문자열 인수](python-usage.md#string-arguments)
    - [배열 인수](python-usage.md#array-arguments)
    - [콜백 인수](python-usage.md#call-back-arguments)
    - [common 블록](python-usage.md#common-blocks)
    - [Fortran 90 모듈 데이터](python-usage.md#fortran-90-module-data)
    - [할당 가능 배열](python-usage.md#allocatable-arrays)
  - [F2PY와 빌드 시스템](buildtools/index.md)
    - [기본 개념](buildtools/index.md#basic-concepts)
    - [빌드 시스템](buildtools/index.md#build-systems)
  - [고급 F2PY 사용 사례](advanced/use_cases.md)
    - [F2PY가 생성한 모듈에 사용자 정의 함수 추가하기](advanced/use_cases.md#adding-user-defined-functions-to-f2py-generated-modules)
    - [사용자 정의 변수 추가하기](advanced/use_cases.md#adding-user-defined-variables)
    - [KIND 지정자 다루기](advanced/use_cases.md#dealing-with-kind-specifiers)
    - [문자열](advanced/use_cases.md#character-strings)
  - [상용구 축소와 템플릿화](advanced/boilerplating.md)
    - [FYPP를 사용한 제네릭 인터페이스 바인딩](advanced/boilerplating.md#using-fypp-for-binding-generic-interfaces)
  - [F2PY 테스트 스위트](f2py-testing.md)
    - [테스트 추가하기](f2py-testing.md#adding-a-test)
- [F2PY와 Windows](windows/index.md)
  - [개요](windows/index.md#overview)
  - [기준 환경](windows/index.md#baseline)
  - [PowerShell과 MSVC](windows/index.md#powershell-and-msvc)
  - [Microsoft Store Python 경로](windows/index.md#microsoft-store-python-paths)
    - [F2PY와 Windows Intel Fortran](windows/intel.md)
    - [F2PY와 MSYS2를 사용하는 Windows](windows/msys2.md)
    - [Windows에서의 F2PY와 Conda](windows/conda.md)
    - [Windows에서의 F2PY와 PGI Fortran](windows/pgi.md)
- [1 `meson`으로 마이그레이션](buildtools/distutils-to-meson.md)
  - [1.1 기준](buildtools/distutils-to-meson.md#baseline)
  - [1.2 컴파일 옵션](buildtools/distutils-to-meson.md#compilation-options)
    - [1.2.1 기본 사용법](buildtools/distutils-to-meson.md#basic-usage)
    - [1.2.2 백엔드 지정](buildtools/distutils-to-meson.md#specify-the-backend)
    - [1.2.3 컴파일러 이름 전달](buildtools/distutils-to-meson.md#pass-a-compiler-name)
    - [1.2.4 의존성](buildtools/distutils-to-meson.md#dependencies)
    - [1.2.5 라이브러리](buildtools/distutils-to-meson.md#libraries)
  - [1.3 빌드 사용자 지정](buildtools/distutils-to-meson.md#customizing-builds)
