<!-- 원문: https://docs.python.org/3.15/using/ios.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 7. iOS에서 파이썬 사용하기

**저자:**
  Russell Keith-Magee (2024-03)

iOS에서의 파이썬은 데스크톱 플랫폼에서의 파이썬과 다릅니다. 데스크톱 플랫폼에서, 파이썬은 일반적으로 그 컴퓨터의 모든 사용자가 사용할 수 있는 시스템 자원으로 설치됩니다. 그런 다음 사용자는 **python** 실행 파일을 실행하고 대화형 프롬프트에 명령을 입력하거나, 파이썬 스크립트를 실행하여 파이썬과 상호 작용합니다.

iOS에는 시스템 자원으로 설치한다는 개념이 없습니다. 유일한 소프트웨어 배포 단위는 “앱”입니다. **python** 실행 파일을 실행하거나 파이썬 REPL과 상호 작용할 수 있는 콘솔도 없습니다.

그 결과, iOS에서 파이썬을 사용할 수 있는 유일한 방법은 임베디드 모드입니다. 즉, 네이티브 iOS 응용 프로그램을 작성하고, `libPython`을 사용하여 파이썬 인터프리터를 내장하고, [파이썬 임베딩 API](https://docs.python.org/3.15/extending/embedding.html#embedding)를 사용하여 파이썬 코드를 호출하는 것입니다. 그런 다음 전체 파이썬 인터프리터, 표준 라이브러리 및 모든 파이썬 코드가 iOS App Store를 통해 배포할 수 있는 독립형 번들로 패키징됩니다.

파이썬으로 iOS 앱을 작성하는 것을 처음 실험해 보려는 경우, [BeeWare](https://beeware.org), [Kivy](https://kivy.org) 및 [Flet](https://flet.dev/)과 같은 프로젝트가 훨씬 더 접근하기 쉬운 사용자 경험을 제공할 것입니다. 이러한 프로젝트는 iOS 프로젝트를 실행하는 데 관련된 복잡성을 관리하므로, 파이썬 코드 자체만 다루면 됩니다.

## 7.1. iOS에서 런타임의 파이썬

### 7.1.1. iOS 버전 호환성

지원되는 최소 iOS 버전은 컴파일 시점에 `configure`에 대한 [`--host`](configure.md#cmdoption-host) 옵션을 사용하여 지정합니다. 기본적으로, iOS용으로 컴파일할 때 파이썬은 지원되는 최소 iOS 버전 13.0으로 컴파일됩니다. 다른 최소 iOS 버전을 사용하려면, `--host` 인자의 일부로 버전 번호를 제공하세요. 예를 들어, `--host=arm64-apple-ios15.4-simulator`는 배포 대상이 15.4인 ARM64 시뮬레이터 빌드를 컴파일합니다.

### 7.1.2. 플랫폼 식별

iOS에서 실행할 때, `sys.platform`은 `ios`로 보고됩니다. 이 값은 앱이 시뮬레이터에서 실행 중인지 실제 장치에서 실행 중인지와 관계없이 iPhone이나 iPad에서 반환됩니다.

iOS 버전, 장치 모델, 장치가 시뮬레이터인지를 포함하여 특정 런타임 환경에 대한 정보는 [`platform.ios_ver()`](../library/platform.md#platform.ios_ver "platform.ios_ver")를 사용하여 얻을 수 있습니다. [`platform.system()`](../library/platform.md#platform.system "platform.system")은 장치에 따라 `iOS`나 `iPadOS`를 보고합니다.

[`os.uname()`](../library/os.md#os.uname "os.uname")은 커널 수준의 세부 사항을 보고합니다. 이름으로 `Darwin`을 보고합니다.

### 7.1.3. 표준 라이브러리 가용성

파이썬 표준 라이브러리는 iOS에서 몇 가지 주목할 만한 누락과 제한이 있습니다. 자세한 내용은 [iOS용 API 가용성 안내서](../library/intro.md#mobile-availability)를 참조하세요.

### 7.1.4. 바이너리 확장 모듈

플랫폼으로서 iOS의 한 가지 주목할 만한 차이점은 App Store 배포가 응용 프로그램의 패키징에 엄격한 요구 사항을 부과한다는 것입니다. 이러한 요구 사항 중 하나는 바이너리 확장 모듈이 배포되는 방법을 규정합니다.

iOS App Store는 iOS 앱의 *모든* 바이너리 모듈이 동적 라이브러리여야 하고, 적절한 메타데이터가 있는 프레임워크에 포함되어, 패키징된 앱의 `Frameworks` 폴더에 저장되어야 한다고 요구합니다. 프레임워크당 하나의 바이너리만 있을 수 있으며, `Frameworks` 폴더 외부에는 실행 가능한 바이너리 자료가 있을 수 없습니다.

이것은 바이너리 확장 모듈을 `sys.path`의 어떤 위치에서든 로드할 수 있게 하는, 바이너리를 배포하는 일반적인 파이썬 접근 방식과 충돌합니다. App Store 정책을 준수하려면, iOS 프로젝트는 모든 파이썬 패키지를 후처리하여, `.so` 바이너리 모듈을 적절한 메타데이터와 서명이 있는 개별 독립형 프레임워크로 변환해야 합니다. 이 후처리를 수행하는 방법에 대한 자세한 내용은 [프로젝트에 파이썬 추가하기](#adding-ios)에 대한 안내서를 참조하세요.

파이썬이 새 위치에 있는 바이너리를 발견하도록 돕기 위해, `sys.path`에 있는 원래 `.so` 파일은 `.fwork` 파일로 대체됩니다. 이 파일은 앱 번들에 상대적인 프레임워크 바이너리의 위치를 담은 텍스트 파일입니다. 프레임워크가 원래 위치로 다시 해석될 수 있도록, 프레임워크는 앱 번들에 상대적인 `.fwork` 파일의 위치를 담은 `.origin` 파일을 포함해야 합니다.

예를 들어, 임포트 `from foo.bar import _whiz`의 경우를 생각해 봅시다. 여기서 `_whiz`는 바이너리 모듈 `sources/foo/bar/_whiz.abi3.so`로 구현되고, `sources`는 애플리케이션 번들을 기준으로 `sys.path`에 등록된 위치입니다. 이 모듈은 *반드시* `Frameworks/foo.bar._whiz.framework/foo.bar._whiz`로 배포되어야 하며 (모듈의 전체 임포트 경로에서 프레임워크 이름을 만듭니다), `.framework` 디렉터리에 바이너리를 프레임워크로 식별하는 `Info.plist` 파일이 있어야 합니다. `foo.bar._whiz` 모듈은 원래 위치에서 `Frameworks/foo.bar._whiz/foo.bar._whiz` 경로가 들어 있는 `sources/foo/bar/_whiz.abi3.fwork` 표시 파일로 표현됩니다. 프레임워크에는 `.fwork` 파일의 경로가 들어 있는 `Frameworks/foo.bar._whiz.framework/foo.bar._whiz.origin`도 포함됩니다.

iOS에서 실행할 때, 파이썬 인터프리터는 `.fwork` 파일을 읽고 임포트할 수 있는 [`AppleFrameworkLoader`](../library/importlib.md#importlib.machinery.AppleFrameworkLoader "importlib.machinery.AppleFrameworkLoader")를 설치합니다. 임포트되면, 바이너리 모듈의 `__file__` 어트리뷰트는 `.fwork` 파일의 위치로 보고됩니다. 그러나, 로드된 모듈의 [`ModuleSpec`](../library/importlib.md#importlib.machinery.ModuleSpec "importlib.machinery.ModuleSpec")은 `origin`을 프레임워크 폴더에 있는 바이너리의 위치로 보고합니다.

### 7.1.5. 컴파일러 스텁 바이너리

Xcode는 iOS용 명시적 컴파일러를 노출하지 않습니다. 대신, 전체 컴파일러 경로로 해석되는 `xcrun` 스크립트를 사용합니다 (예를 들어, iPhone 장치용 `clang`을 얻으려면 `xcrun --sdk iphoneos clang`). 그러나, 이 스크립트를 사용하면 두 가지 문제가 발생합니다:

- `xcrun`의 출력에는 기계별 경로가 포함되어 있어, 사용자 간에 공유할 수 없는 sysconfig 모듈이 만들어집니다; 그리고
- 공백이 포함된 `CC`/`CPP`/`LD`/`AR` 정의가 만들어집니다. 명령 줄을 첫 번째 공백에서 분할하여 컴파일러 실행 파일의 경로를 얻을 수 있다고 가정하는 C 생태계 도구가 많이 있습니다. `xcrun`을 사용할 때는 그렇지 않습니다.

이러한 문제를 피하기 위해, 파이썬은 이러한 도구에 대한 스텁을 제공합니다. 이 스텁은 하부 `xcrun` 도구를 감싸는 셸 스크립트 래퍼로, 컴파일된 iOS 프레임워크와 함께 배포되는 `bin` 폴더에 들어 있습니다. 이 스크립트들은 재배치할 수 있으며, 항상 적절한 로컬 시스템 경로로 해석됩니다. 프레임워크에 딸린 bin 폴더에 이 스크립트들을 포함함으로써, `sysconfig` 모듈의 내용은 최종 사용자가 자신의 모듈을 컴파일하는 데 유용해집니다. iOS용 제삼자 파이썬 모듈을 컴파일할 때는, 이 스텁 바이너리가 경로에 있는지 확인해야 합니다.

## 7.2. iOS에 파이썬 설치하기

### 7.2.1. iOS 앱을 빌드하기 위한 도구

iOS용으로 빌드하려면 Apple의 Xcode 도구를 사용해야 합니다. Xcode의 가장 최신 안정 릴리스를 사용할 것을 강력히 권장합니다. Apple은 이전 macOS 버전용 Xcode를 유지 관리하지 않으므로, 가장 최근에 (또는 두 번째로 최근에) 릴리스된 macOS 버전을 사용해야 합니다. Xcode Command Line Tools는 iOS 개발에 충분하지 않습니다. *전체* Xcode 설치가 필요합니다.

iOS 시뮬레이터에서 코드를 실행하려면, iOS Simulator Platform도 설치해야 합니다. Xcode를 처음 실행할 때 iOS Simulator Platform을 선택하라는 메시지가 표시됩니다. 또는, Xcode Settings 패널의 Platforms 탭에서 선택하여 iOS Simulator Platform을 추가할 수 있습니다.

### 7.2.2. iOS 프로젝트에 파이썬 추가하기

파이썬은 Swift나 Objective C를 사용하는 모든 iOS 프로젝트에 추가할 수 있습니다. 다음 예에서는 Objective C를 사용합니다. Swift를 사용하는 경우, [PythonKit](https://github.com/pvieito/PythonKit)과 같은 라이브러리가 도움이 될 수 있습니다.

iOS Xcode 프로젝트에 파이썬을 추가하려면:

1. 파이썬 `XCFramework`를 빌드하거나 구하세요. 파이썬 `XCFramework`를 빌드하는 방법에 대한 자세한 내용은 (CPython 소스 배포판에 있는) [Platforms/Apple/iOS/README.md](https://github.com/python/cpython/tree/3.15/Platforms/Apple/iOS/README.md)의 지침을 참조하세요. 최소한, `arm64-apple-ios`를 지원하는 빌드와, `arm64-apple-ios-simulator`나 `x86_64-apple-ios-simulator` 중 하나를 지원하는 빌드가 필요합니다.
2. `XCframework`를 iOS 프로젝트로 드래그하세요. 다음 지침에서는, `XCframework`를 프로젝트의 루트에 놓았다고 가정합니다. 그러나, 필요에 따라 경로를 조정하여 원하는 다른 위치를 사용할 수 있습니다.
3. 응용 프로그램 코드를 Xcode 프로젝트에 폴더로 추가하세요. 다음 지침에서는, 사용자 코드가 프로젝트의 루트에 있는 `app`이라는 폴더에 있다고 가정합니다. 필요에 따라 경로를 조정하여 다른 위치를 사용할 수 있습니다. 이 폴더가 앱 타깃과 연결되어 있는지 확인하세요.
4. 제삼자 의존성(예를 들어, PyPI에서 설치한 패키지)을 저장할 폴더를 만드세요. iOS 장치와 iOS 시뮬레이터에 대해 별도의 의존성 폴더가 필요합니다. 다음 지침에서는, 프로젝트의 루트에 있는 `app_packages.iphoneos`와 `app_packages.iphonesimulator`라는 폴더를 사용했다고 가정합니다. 필요에 따라 경로를 조정하여 다른 위치를 사용할 수 있습니다. 이 폴더들은 앱 타깃과 연결되어서는 *안 됩니다*.
5. Xcode 프로젝트의 루트 노드를 선택한 다음, 나타나는 사이드바에서 타깃 이름을 선택하여 앱 타깃을 선택하세요.
6. “General” 설정의 “Frameworks, Libraries and Embedded Content” 아래에서, “Embed & Sign”을 선택한 상태로 `Python.xcframework`를 추가하세요.
7. “Build Settings” 탭에서, 다음을 수정하세요:

   - 빌드 옵션(Build Options)

     - User Script Sandboxing: No
     - Enable Testability: Yes
   - 검색 경로(Search Paths)

     - Framework Search Paths: `$(PROJECT_DIR)`
     - Header Search Paths: `"$(BUILT_PRODUCTS_DIR)/Python.framework/Headers"`
   - Apple Clang - Warnings - All languages

     - Quoted Include In Framework Header: No
8. 파이썬 표준 라이브러리와 자신의 파이썬 바이너리 의존성을 처리하는 빌드 단계를 추가하세요. “Build Phases” 탭에서, “Embed Frameworks” 단계 *앞*, “Copy Bundle Resources” 단계 *뒤*에 새 “Run Script” 빌드 단계를 추가하세요. 단계의 이름을 “Process Python libraries”로 지정하고, “Based on dependency analysis” 체크 박스를 비활성화하고, 스크립트 내용을 다음과 같이 설정하세요:

   ```bash
   set -e
   source "$PROJECT_DIR/Python.xcframework/build/utils.sh"
   install_python Python.xcframework app
   if [ "$EFFECTIVE_PLATFORM_NAME" = "-iphonesimulator" ]; then
     APP_PACKAGES_DIR="$PROJECT_DIR/app_packages.iphonesimulator/"
   else
     APP_PACKAGES_DIR="$PROJECT_DIR/app_packages.iphoneos/"
   fi
   rsync -au --delete "$APP_PACKAGES_DIR" "$CODESIGNING_FOLDER_PATH/app_packages"
   install_site_packages Python.xcframework app_packages
   ```

   XCframework를 프로젝트의 루트가 아닌 다른 곳에 두었으면, 첫 번째 인자의 경로를 수정하세요.
9. 임베디드 모드에서 파이썬 인터프리터를 초기화하고 사용하는 Objective C 코드를 추가하세요. 다음을 확인해야 합니다:

   - UTF-8 모드([`PyPreConfig.utf8_mode`](https://docs.python.org/3.15/c-api/init_config.html#c.PyPreConfig.utf8_mode "PyPreConfig.utf8_mode"))가 *활성화*됩니다;
   - 버퍼 된 stdio([`PyConfig.buffered_stdio`](https://docs.python.org/3.15/c-api/init_config.html#c.PyConfig.buffered_stdio "PyConfig.buffered_stdio"))가 *비활성화*됩니다;
   - 바이트코드 쓰기([`PyConfig.write_bytecode`](https://docs.python.org/3.15/c-api/init_config.html#c.PyConfig.write_bytecode "PyConfig.write_bytecode"))가 *비활성화*됩니다;
   - 시그널 처리기([`PyConfig.install_signal_handlers`](https://docs.python.org/3.15/c-api/init_config.html#c.PyConfig.install_signal_handlers "PyConfig.install_signal_handlers"))가 *활성화*됩니다;
   - 시스템 로깅([`PyConfig.use_system_logger`](https://docs.python.org/3.15/c-api/init_config.html#c.PyConfig.use_system_logger "PyConfig.use_system_logger"))이 *활성화*됩니다 (선택 사항이지만 강력히 권장합니다. 기본적으로 활성화됩니다);
   - 인터프리터의 홈 디렉터리([`PyConfig.home`](https://docs.python.org/3.15/c-api/init_config.html#c.PyConfig.home "PyConfig.home"))가 앱 번들의 `python` 하위 폴더를 가리키도록 구성됩니다; 그리고
   - 인터프리터의 모듈 검색 경로([`PyConfig.home`](https://docs.python.org/3.15/c-api/init_config.html#c.PyConfig.home "PyConfig.home"))에 앱 번들의 `app` 하위 폴더가 포함됩니다.

   앱의 번들 위치는 `[[NSBundle mainBundle] resourcePath]`를 사용하여 확인할 수 있습니다.

### 7.2.3. 파이썬 패키지 테스트하기

CPython 소스 트리에는 iOS 시뮬레이터에서 CPython 테스트 스위트를 실행하는 데 사용되는 [테스트베드 프로젝트](https://github.com/python/cpython/tree/3.15/Platforms/Apple/testbed)가 있습니다. 이 테스트베드는 iOS에서 파이썬 라이브러리의 테스트 스위트를 실행하기 위한 테스트베드 프로젝트로도 사용할 수 있습니다.

iOS XCFramework를 빌드하거나 구한 후 (자세한 내용은 [Platforms/Apple/iOS/README.md](https://github.com/python/cpython/tree/3.15/Platforms/Apple/iOS/README.md)를 참조하세요), 파이썬 iOS 테스트베드 프로젝트의 복제본을 만드세요. `Platforms/Apple` 빌드 스크립트를 사용하여 XCframework를 빌드했다면, 다음을 실행할 수 있습니다:

```bash
$ python cross-build/iOS/testbed clone --app <path/to/module1> --app <path/to/module2> app-testbed
```

또는, 자신만의 XCframework를 구했다면, 다음을 실행하세요:

```bash
$ python Platforms/Apple/testbed clone --platform iOS --framework <path/to/Python.xcframework> --app <path/to/module1> --app <path/to/module2> app-testbed
```

`--app` 플래그로 지정된 모든 폴더는 복제된 테스트베드 프로젝트로 복사됩니다. 결과 테스트베드는 `app-testbed` 폴더에 만들어집니다. 이 예에서, `module1`과 `module2`는 런타임에 임포트할 수 있는 모듈이 됩니다. 프로젝트에 추가 의존성이 있으면, (`pip install --target app-testbed/Testbed/app_packages`나 유사한 방법을 사용하여) `app-testbed/Testbed/app_packages` 폴더에 설치할 수 있습니다.

그런 다음 `app-testbed` 폴더를 사용하여 앱의 테스트 스위트를 실행할 수 있습니다. 예를 들어, `module1.tests`가 테스트 스위트의 진입점이면, 다음을 실행할 수 있습니다:

```bash
$ python app-testbed run -- module1.tests
```

이것은 데스크톱 파이썬 빌드에서 `python -m module1.tests`를 실행하는 것과 동등합니다. `--` 뒤에 오는 모든 인자는 데스크톱 기계에서 `python -m`에 대한 인자인 것처럼 테스트베드에 전달됩니다.

다음을 실행하여 Xcode에서 테스트베드 프로젝트를 열 수도 있습니다:

```bash
$ open app-testbed/iOSTestbed.xcodeproj
```

이렇게 하면 디버깅을 위해 전체 Xcode 도구 모음을 사용할 수 있습니다.

테스트 스위트를 실행하는 데 사용되는 인자는 테스트 계획의 일부로 정의됩니다. 테스트 계획을 수정하려면, 프로젝트 트리의 테스트 계획 노드(루트 노드의 첫 번째 자식이어야 합니다)를 선택하고, “Configurations” 탭을 선택하세요. 테스트 인자를 변경하려면 “Arguments Passed On Launch” 값을 수정하세요.

테스트 계획은 또한 병렬 테스트를 비활성화하고, 디버거의 구성을 제공하기 위해 `Testbed.lldbinit` 파일을 사용하도록 지정합니다. 기본 디버거 구성은 `SIGINT`, `SIGUSR1`, `SIGUSR2` 및 `SIGXFSZ` 시그널에 대한 자동 중단점을 비활성화합니다.

## 7.3. App Store 규정 준수

제삼자 iOS 장치에 앱을 배포하는 유일한 메커니즘은 iOS App Store에 앱을 제출하는 것입니다. 배포를 위해 제출된 앱은 Apple의 앱 심사 프로세스를 통과해야 합니다. 이 프로세스에는 제출된 응용 프로그램 번들에서 문제가 있는 코드를 검사하는 일련의 자동화된 검증 규칙이 포함됩니다. 앱이 이러한 검증 단계를 통과할 수 있도록 하려면 몇 가지 단계를 수행해야 합니다.

### 7.3.1. 표준 라이브러리의 호환되지 않는 코드

파이썬 표준 라이브러리에는 이러한 자동화된 규칙을 위반하는 것으로 알려진 일부 코드가 포함되어 있습니다. 이러한 위반은 거짓 양성인 것으로 보이지만, Apple의 심사 규칙에는 이의를 제기할 수 없습니다. 따라서, 앱이 App Store 심사를 통과하려면 파이썬 표준 라이브러리를 수정해야 합니다.

파이썬 소스 트리에는 App Store 심사 프로세스에서 문제를 일으키는 것으로 알려진 모든 코드를 제거하는 [패치 파일](https://github.com/python/cpython/tree/3.15/Mac/Resources/app-store-compliance.patch)이 포함되어 있습니다. 이 패치는 iOS용으로 빌드할 때 자동으로 적용됩니다.

### 7.3.2. 개인정보 보호 매니페스트

2025년 4월에, Apple은 [특정 제삼자 라이브러리가 개인정보 보호 매니페스트를 제공해야 한다](https://developer.apple.com/support/third-party-SDK-requirements)는 요구 사항을 도입했습니다. 그 결과, 영향을 받는 라이브러리 중 하나를 사용하는 바이너리 모듈이 있으면, 해당 라이브러리에 대한 `.xcprivacy` 파일을 제공해야 합니다. OpenSSL은 이 요구 사항의 영향을 받는 라이브러리 중 하나이지만, 다른 것도 있습니다.

`mymodule.so`라는 이름의 바이너리 모듈을 생성하고, 위의 7단계에서 설명한 Xcode 빌드 스크립트를 사용하는 경우, `mymodule.xcprivacy` 파일을 `mymodule.so` 옆에 둘 수 있으며, 바이너리 모듈이 프레임워크로 변환될 때 개인정보 보호 매니페스트가 필요한 위치에 설치됩니다.
