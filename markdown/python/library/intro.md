<!-- 원문: https://docs.python.org/3.15/library/intro.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 소개

파이썬 표준 라이브러리는 모듈의 모음으로 구성됩니다. 이 모음을 나누는 방법에는 여러 가지가 있습니다. 대부분의 모듈은 파이썬으로 작성되었지만, 일부는 C로 작성되었습니다. 모두 프로그램으로 임포트 하여 기능을 추가할 수 있습니다. 어떤 모듈은 스택 트레이스 인쇄와 같이 파이썬에 매우 특화된 인터페이스를 제공합니다; 어떤 것은 특정 하드웨어에 대한 액세스와 같이 특정 운영 체제에 특화된 인터페이스를 제공합니다; 다른 것은 웹 개발과 같이 특정 응용 분야에 특화된 인터페이스를 제공합니다. 어떤 모듈은 파이썬의 모든 버전과 이식에서 사용할 수 있습니다; 다른 것은 하부 시스템이 지원하거나 요구할 때만 사용할 수 있습니다; 또 다른 것은 파이썬이 컴파일되고 설치될 때 특정 구성 옵션을 선택한 경우에만 사용할 수 있습니다.

이 설명서를 처음부터 읽기 시작해서 지루해질 때 다음 장으로 건너뛰면, 파이썬 라이브러리가 지원하는 사용 가능한 모듈과 응용 분야에 대한 합리적인 개요를 얻게 될 것입니다. 물론, 소설처럼 읽어야 *하는* 것은 아닙니다. (설명서 앞에 있는) 목차를 훑어보거나, (뒤에 있는) 색인에서 특정 함수, 모듈 또는 용어를 찾아볼 수도 있습니다. 마지막으로, 무작위 주제에 대해 배우는 것을 즐긴다면, 임의의 페이지를 골라 한두 섹션을 읽으십시오. 이 설명서의 섹션들을 읽는 순서와 관계없이, [내장 함수(Built-in functions)](../builtins/functions.md#built-in-funcs)를 먼저 읽는 것이 도움이 됩니다. 이 섹션의 나머지 부분은 이 자료에 익숙하다고 가정하기 때문입니다.

더 보기

([`import`](../reference/simple_stmts.md#import) 문 없이 사용할 수 있는) 내장 함수와 클래스는 [파이썬 내장 객체 레퍼런스](../builtins/index.md#builtins-index)에 설명되어 있습니다.

## 가용성에 대한 참고 사항

- “가용성: 유닉스” 참고 사항은 이 기능이 유닉스 시스템에서 일반적으로 발견된다는 것을 뜻합니다. 특정 운영 체제에 이 기능이 존재하는지에 관한 어떠한 주장도 하지 않습니다.
- 별도로 언급되지 않은 경우, “가용성: 유닉스”를 주장하는 모든 기능은 유닉스 코어를 기반으로 하는 맥 OS, iOS 및 안드로이드에서 지원됩니다.
- 가용성 참고에 최소 커널 버전과 최소 libc 버전이 모두 포함되어 있으면, 두 조건이 모두 충족되어야 합니다. 예를 들어 *가용성: 리눅스 >= 3.17 with glibc >= 2.27*라는 참고가 있는 기능은 리눅스 3.17 이상과 glibc 2.27 이상이 모두 필요합니다.

### 웹어셈블리 플랫폼

[WebAssembly](https://webassembly.org/) 플랫폼 `wasm32-emscripten`([Emscripten](https://emscripten.org/))과 `wasm32-wasi`([WASI](https://wasi.dev/))는 POSIX API의 부분 집합을 제공합니다. WebAssembly 런타임과 브라우저는 샌드박스화되어 있으며 호스트와 외부 자원에 대한 액세스가 제한됩니다. 프로세스, 스레딩, 네트워킹, 시그널 또는 다른 형태의 프로세스 간 통신(IPC)을 사용하는 모든 파이썬 표준 라이브러리 모듈은 사용할 수 없거나 다른 유닉스류 시스템에서처럼 작동하지 않을 수 있습니다. 파일 I/O, 파일 시스템 및 유닉스 권한 관련 함수도 제한됩니다. Emscripten은 블로킹 I/O를 허용하지 않습니다. [`sleep()`](time.md#time.sleep "time.sleep")과 같은 다른 블로킹 연산은 브라우저 이벤트 루프를 블록합니다.

WebAssembly 플랫폼에서 파이썬의 속성과 동작은 [Emscripten](https://emscripten.org/)-SDK나 [WASI](https://wasi.dev/)-SDK 버전, WASM 런타임(브라우저, NodeJS, [wasmtime](https://wasmtime.dev/)) 및 파이썬 빌드 시간 플래그에 따라 다릅니다. WebAssembly, Emscripten 및 WASI는 발전하는 표준입니다; 네트워킹과 같은 일부 기능은 향후 지원될 수 있습니다.

브라우저에서 파이썬을 사용하려는 사용자는 [Pyodide](https://pyodide.org/)나 [PyScript](https://pyscript.net/)를 고려해야 합니다. PyScript는 Pyodide를 기반으로 하며, Pyodide 자체는 CPython과 Emscripten을 기반으로 합니다. Pyodide는 브라우저의 JavaScript와 DOM API에 대한 액세스뿐만 아니라 JavaScript의 `XMLHttpRequest`와 `Fetch` API를 사용하는 제한된 네트워킹 기능을 제공합니다.

- 프로세스 관련 API는 사용할 수 없거나 항상 에러와 함께 실패합니다. 여기에는 새 프로세스를 스폰 하거나([`fork()`](os.md#os.fork "os.fork"), [`execve()`](os.md#os.execve "os.execve")), 프로세스를 기다리거나([`waitpid()`](os.md#os.waitpid "os.waitpid")), 시그널을 보내거나([`kill()`](os.md#os.kill "os.kill")), 그 외에 프로세스와 상호 작용하는 API가 포함됩니다. [`subprocess`](subprocess.md#module-subprocess "subprocess: Subprocess management.")는 임포트 할 수 있지만 작동하지 않습니다.
- [`socket`](socket.md#module-socket "socket: Low-level networking interface.") 모듈을 사용할 수 있지만, 제한적이며 다른 플랫폼과 다르게 동작합니다. Emscripten에서, 소켓은 항상 비 블로킹이며 웹소켓을 통해 TCP를 프락시 하기 위해 추가적인 JavaScript 코드와 서버의 도우미가 필요합니다; 자세한 정보는 [Emscripten Networking](https://emscripten.org/docs/porting/networking.html)을 참조하세요. WASI 스냅숏 프리뷰 1은 기존 파일 기술자로부터의 소켓만 허용합니다.
- 일부 함수는 아무것도 하지 않고 항상 하드 코딩된 값을 반환하는 스텁입니다.
- 파일 기술자, 파일 권한, 파일 소유권 및 링크와 관련된 함수는 제한적이며 일부 연산을 지원하지 않습니다. 예를 들어, WASI는 절대 파일 이름을 가진 심볼릭 링크를 허용하지 않습니다.

### 모바일 플랫폼

안드로이드와 iOS는 대부분의 측면에서 POSIX 운영 체제입니다. 파일 I/O, 소켓 처리 및 스레딩은 모두 여느 POSIX 운영 체제에서와 같이 동작합니다. 그러나, 몇 가지 주요 차이점이 있습니다:

- 모바일 플랫폼은 “내장(embedded)” 모드로만 파이썬을 사용할 수 있습니다. 파이썬 REPL이 없으며, **python**이나 **pip**와 같은 별도의 실행 파일을 사용할 수 없습니다. 모바일 앱에 파이썬 코드를 추가하려면, [파이썬 내장 API](https://docs.python.org/3.15/extending/embedding.html#embedding)를 사용해야 합니다. 자세한 내용은 [안드로이드에서 파이썬 사용하기](../using/android.md#using-android)와 [iOS에서 파이썬 사용하기](../using/ios.md#using-ios)를 참조하세요.
- 자식 프로세스(subprocess):

  - 안드로이드에서, 자식 프로세스를 만드는 것은 가능하지만 [공식적으로 지원되지 않습니다](https://issuetracker.google.com/issues/128554619#comment4). 특히, 안드로이드는 System V IPC API의 어떤 부분도 지원하지 않으므로, [`multiprocessing`](multiprocessing.md#module-multiprocessing "multiprocessing: Process-based parallelism.")을 사용할 수 없습니다.
  - iOS 앱은 어떤 형태의 자식 프로세스 생성, 다중 프로세싱 또는 프로세스 간 통신도 사용할 수 없습니다. iOS 앱이 자식 프로세스를 만들려고 하면, 자식 프로세스를 만드는 프로세스는 멈추거나 충돌합니다. iOS 앱은 실행 중인 다른 응용 프로그램을 볼 수 없으며, 이 목적을 위해 존재하는 iOS 전용 API를 제외하면, 실행 중인 다른 응용 프로그램과 통신할 수도 없습니다.
- 모바일 앱은 (시스템 시계와 같은) 시스템 자원을 수정하기 위한 액세스가 제한됩니다. 이러한 자원은 흔히 *읽을 수* 있지만, 그 자원을 수정하려는 시도는 보통 실패합니다.
- 콘솔 입력과 출력:

  - 안드로이드에서, 네이티브 `stdout`과 `stderr`는 아무것에도 연결되어 있지 않으므로, 파이썬은 메시지를 시스템 로그로 리디렉션하는 자체 스트림을 설치합니다. 이들은 각각 `python.stdout`과 `python.stderr` 태그 아래에서 볼 수 있습니다.
  - iOS 앱은 콘솔 출력에 대한 개념이 제한적입니다. `stdout`과 `stderr`는 *존재하며*, `stdout`과 `stderr`에 기록된 내용은 Xcode에서 실행할 때 로그에서 볼 수 있지만, 이 내용은 시스템 로그에 기록되지 *않습니다*. 앱을 설치한 사용자가 진단을 돕기 위해 앱 로그를 제공하더라도, `stdout`이나 `stderr`에 기록된 자세한 내용은 포함되지 않습니다.
  - 모바일 앱에는 사용할 수 있는 `stdin`이 전혀 없습니다. 앱이 화면 키보드를 표시할 수 있지만, 이는 소프트웨어 기능이며 `stdin`에 연결된 것이 아닙니다.

    결과적으로, 콘솔 조작과 관련된 파이썬 모듈(가령 [`curses`](curses.md#module-curses "curses: An interface to the curses library, providing portable terminal handling.")와 [`readline`](readline.md#module-readline "readline: GNU readline support for Python."))은 모바일 플랫폼에서 사용할 수 없습니다.
