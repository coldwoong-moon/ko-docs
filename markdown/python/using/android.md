<!-- 원문: https://docs.python.org/3.15/using/android.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 6. 안드로이드에서 파이썬 사용하기

안드로이드의 파이썬은 데스크톱 플랫폼의 파이썬과 다릅니다. 데스크톱 플랫폼에서, 파이썬은 일반적으로 그 컴퓨터의 모든 사용자가 사용할 수 있는 시스템 자원으로 설치됩니다. 그런 다음 사용자는 **python** 실행 파일을 실행하고 대화형 프롬프트에 명령을 입력하거나, 파이썬 스크립트를 실행하여 파이썬과 상호 작용합니다.

안드로이드에는 시스템 자원으로 설치한다는 개념이 없습니다. 소프트웨어 배포의 유일한 단위는 “앱”입니다. 또한 **python** 실행 파일을 실행하거나 파이썬 REPL과 상호 작용할 수 있는 콘솔도 없습니다.

결과적으로, 안드로이드에서 파이썬을 사용할 수 있는 유일한 방법은 내장 모드입니다. 즉, 네이티브 안드로이드 응용 프로그램을 작성하고, `libpython`을 사용하여 파이썬 인터프리터를 내장하고, [파이썬 내장 API](https://docs.python.org/3.15/extending/embedding.html#embedding)를 사용하여 파이썬 코드를 호출하는 것입니다. 그러면 전체 파이썬 인터프리터, 표준 라이브러리, 모든 파이썬 코드가 앱 전용으로 사용하도록 앱에 패키징됩니다.

안드로이드에서 파이썬 표준 라이브러리에는 몇 가지 주목할 만한 누락과 제한이 있습니다. 자세한 내용은 [API 가용성 가이드](../library/intro.md#mobile-availability)를 참조하세요.

## 6.1. 안드로이드 앱에 파이썬 추가하기

대부분의 앱 개발자는 훨씬 더 쉬운 경험을 제공하는 다음 도구 중 하나를 사용해야 합니다:

- BeeWare 프로젝트의 [Briefcase](https://briefcase.beeware.org)
- Kivy 프로젝트의 [Buildozer](https://buildozer.readthedocs.io)
- [Chaquopy](https://chaquo.com/chaquopy)
- [Flet](https://flet.dev/)
- [pyqtdeploy](https://www.riverbankcomputing.com/static/Docs/pyqtdeploy/)
- [Termux](https://termux.dev/en/)

이 모든 것을 수동으로 하고 싶은 것이 확실하면, 계속 읽으세요. [테스트베드 앱](https://github.com/python/cpython/tree/3.15/Platforms/Android/testbed)을 가이드로 사용할 수 있으며, 아래 각 단계에는 관련 파일에 대한 링크가 포함되어 있습니다.

- 먼저, 안드로이드용 파이썬 빌드를 구합니다:

  - 가장 쉬운 방법은 [python.org](https://www.python.org/downloads/android/)에서 안드로이드 릴리스를 내려받는 것입니다. 아래에 언급된 `prefix` 디렉터리는 패키지의 최상위에 있습니다.
  - 또는 직접 빌드하려면, [Platforms/Android/README.md](https://github.com/python/cpython/tree/3.15/Platforms/Android/README.md)의 지침을 따르세요. `prefix` 디렉터리는 `cross-build/HOST` 아래에 만들어집니다.
- 다음 항목을 프로젝트로 복사하는 코드를 [build.gradle](https://github.com/python/cpython/tree/3.15/Platforms/Android/testbed/app/build.gradle.kts) 파일에 추가하세요. 직접 작성한 파이썬 코드를 제외한 모든 항목은 `prefix/lib`에서 복사할 수 있습니다:

  - JNI 라이브러리에:

    - `libpython*.*.so`
    - `lib*_python.so` (OpenSSL과 같은 외부 라이브러리)
  - 애셋에:

    - `python*.*` (파이썬 표준 라이브러리)
    - `python*.*/site-packages` (직접 작성한 파이썬 코드)
- [애셋을 파일 시스템으로 추출하는](https://github.com/python/cpython/tree/3.15/Platforms/Android/testbed/app/src/main/java/org/python/testbed/MainActivity.kt) 코드를 앱에 추가하세요.
- [내장 모드로 파이썬을 시작하는](https://github.com/python/cpython/tree/3.15/Platforms/Android/testbed/app/src/main/c/main_activity.c) 코드를 앱에 추가하세요. 이것은 JNI를 통해 호출되는 C 코드여야 합니다.

## 6.2. 안드로이드용 파이썬 패키지 빌드하기

파이썬 패키지는 안드로이드용 휠로 빌드하여 PyPI에 릴리스할 수 있습니다. 이를 위한 권장 도구는 [cibuildwheel](https://cibuildwheel.pypa.io/en/stable/platforms/#android)이며, 크로스 컴파일 환경 설정, 휠 빌드, 에뮬레이터에서의 테스트에 관한 모든 세부 사항을 자동화합니다.
