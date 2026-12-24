<!-- 원문: https://docs.python.org/3.15/using/mac.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 5. macOS 에서 파이썬 사용하기

이 문서는 Mac 컴퓨터에서 파이썬을 시작하기 위해 알아야 하는 macOS 특정 동작의 개요를 제공하는 것을 목표로 합니다. macOS를 실행하는 Mac에서의 파이썬은 다른 유닉스 파생 플랫폼에서의 파이썬과 매우 비슷하지만, 설치와 일부 기능에 몇 가지 차이가 있습니다.

macOS용 파이썬을 얻고 설치하는 방법에는 여러 가지가 있습니다. 가장 최신 파이썬 버전의 미리 빌드된 버전을 여러 배포자로부터 얻을 수 있습니다. 이 문서의 대부분은 CPython 릴리스 팀이 [python.org 웹 사이트](https://www.python.org/downloads/)에서 내려받을 수 있도록 제공하는 파이썬의 사용을 설명합니다. 다른 옵션은 [대체 배포판](#alternative-bundles)를 참조하세요.

## 5.1. `python.org`에서 제공하는 macOS용 파이썬 사용하기

### 5.1.1. 설치 단계

(`security` 상태인 버전을 제외한) [현재 파이썬 버전](https://www.python.org/downloads/)에 대해, 릴리스 팀은 새 릴리스마다 **Python for macOS** 설치 프로그램 패키지를 만듭니다. 사용 가능한 설치 프로그램의 목록은 [macOS 다운로드 페이지](https://www.python.org/downloads/macos/)에서 제공됩니다. 가능하면 지원되는 가장 최신 파이썬 버전을 사용하기를 권합니다. 현재 설치 프로그램은 다양한 macOS 버전(현재 일반적으로 최소 **macOS 10.15 Catalina** 이상)이 지원하는 모든 Mac(Apple Silicon과 Intel)에서 네이티브로 실행되는 파이썬의 [universal2 바이너리](https://en.wikipedia.org/wiki/Universal_binary) 빌드를 제공합니다.

내려받은 파일은 표준 macOS 설치 프로그램 패키지 파일(`.pkg`)입니다. 각 파일의 파일 무결성 정보(가령 체크섬, 크기 및 Sigstore 서명)는 릴리스 다운로드 페이지에 포함되어 있습니다. 설치 프로그램 패키지와 그 내용은 [macOS Gatekeeper 요구 사항](https://support.apple.com/en-us/102445)을 충족하기 위해 `Python Software Foundation` Apple Developer ID 인증서로 서명되고 공증됩니다.

기본 설치를 하려면, 내려받은 설치 프로그램 패키지 파일을 두 번 클릭하세요. 그러면 표준 macOS 설치 프로그램 앱이 실행되고 여러 설치 단계 중 첫 번째 단계가 표시됩니다.

![../../../../python/_images/mac_installer_01_introduction.png.webp](../../../python/_images/mac_installer_01_introduction.png.webp)

**Continue** 버튼을 클릭하면 이 설치 프로그램의 **Read Me**가 나타납니다. 다른 중요한 정보 외에도, **Read Me**는 어떤 파이썬 버전이 설치될 것인지와 어떤 버전의 macOS에서 지원되는지를 설명합니다. 전체 파일을 읽으려면 스크롤 해야 할 수도 있습니다. 기본적으로, 이 **Read Me**는 `/Applications/Python 3.15/`에도 설치되어 언제든지 읽을 수 있습니다.

![../../../../python/_images/mac_installer_02_readme.png.webp](../../../python/_images/mac_installer_02_readme.png.webp)

**Continue**를 클릭하면 파이썬과 포함된 다른 소프트웨어의 라이선스가 표시됩니다. 그런 다음 다음 단계로 진행하기 전에 라이선스 조건에 **Agree** 해야 합니다. 이 라이선스 파일도 설치되어 나중에 읽을 수 있습니다.

![../../../../python/_images/mac_installer_03_license.png.webp](../../../python/_images/mac_installer_03_license.png.webp)

라이선스 조건에 동의한 후, 다음 단계는 **Installation Type** 화면입니다. 대부분의 용도에는 표준 설치 작업 집합이 적절합니다.

![../../../../python/_images/mac_installer_04_installation_type.png.webp](../../../python/_images/mac_installer_04_installation_type.png.webp)

**Customize** 버튼을 누르면, 설치 프로그램의 특정 패키지 구성 요소를 생략하거나 선택할 수 있습니다. 각 패키지 이름을 클릭하면 무엇을 설치하는지에 대한 설명을 볼 수 있습니다. 기본적으로 설치되는 선택적인 자유 스레드 기능에 대한 자세한 내용은 [자유 스레드 바이너리 설치하기](#install-freethreaded-macos)를 참조하세요.

![../../../../python/_images/mac_installer_05_custom_install.png.webp](../../../python/_images/mac_installer_05_custom_install.png.webp)

어느 경우든, **Install**을 클릭하면 새 소프트웨어를 설치할 권한을 요청하면서 설치 과정이 시작됩니다. 설치된 파이썬은 Mac의 모든 사용자가 사용할 수 있으므로 `Administrator` 권한이 있는 macOS 사용자 이름이 필요합니다.

설치가 완료되면, **Summary** 창이 나타납니다.

![../../../../python/_images/mac_installer_06_summary.png.webp](../../../python/_images/mac_installer_06_summary.png.webp)

설치를 마치려면 `/Applications/Python 3.15/` 창에서 **Install Certificates.command** 아이콘이나 파일을 두 번 클릭하세요.

![../../../../python/_images/mac_installer_07_applications.png.webp](../../../python/_images/mac_installer_07_applications.png.webp)

그러면 임시 **Terminal** 셸 창이 열리며, 새 파이썬을 사용하여 파이썬이 사용할 SSL 루트 인증서를 내려받아 설치합니다.

![../../../../python/_images/mac_installer_08_install_certificates.png.webp](../../../python/_images/mac_installer_08_install_certificates.png.webp)

터미널 창에 `Successfully installed certifi`와 `update complete`가 나타나면, 설치가 완료된 것입니다. 이 터미널 창과 설치 프로그램 창을 닫으세요.

기본 설치에는 다음이 포함됩니다:

- `Applications` 폴더에 있는 `Python 3.15` 폴더. 여기에는 공식 파이썬 배포판의 표준 부분인 개발 환경 **IDLE**과, macOS [Finder](https://support.apple.com/en-us/HT201732)에서 파이썬 스크립트를 두 번 클릭하는 것을 처리하는 **Python Launcher**가 있습니다.
- 파이썬 실행 파일과 라이브러리를 포함하는 프레임워크 `/Library/Frameworks/Python.framework`. 설치기는 이 위치를 셸 경로에 추가합니다. 파이썬을 제거하려면, 이 세 가지를 지우면 됩니다. 파이썬 실행 파일에 대한 심볼릭 링크는 `/usr/local/bin/`에 있습니다.

참고

최신 버전의 macOS에는 `/usr/bin/python3`에 **python3** 명령이 포함되어 있으며, 이 명령은 Apple 개발 도구인 **Xcode**나 **Command Line Tools for Xcode**가 자체 사용을 위해 제공하는, 보통 더 오래되고 불완전한 버전의 파이썬으로 연결됩니다. 이 설치는 Apple이 제어하며 Apple이 제공하는 소프트웨어나 제삼자 소프트웨어가 사용하므로, 절대로 수정하거나 삭제하려고 해서는 안 됩니다. `python.org`에서 더 최신 파이썬 버전을 설치하기로 선택하면, 컴퓨터에 서로 다르지만 제대로 작동하며 공존할 수 있는 두 개의 파이썬 설치가 있게 됩니다. 기본 설치 프로그램 옵션은 시스템 **python3** 대신 새로 설치한 **python3**가 사용되도록 보장합니다.

### 5.1.2. 파이썬 스크립트를 실행하는 방법

파이썬 인터프리터를 호출하는 방법은 두 가지입니다. 터미널 창에서 유닉스 셸을 사용하는 데 익숙하다면, `python3.15`이나 `python3` 다음에 선택적으로 하나 이상의 명령 줄 옵션([명령 줄과 환경](cmdline.md#using-on-general)에서 설명합니다)을 붙여 호출할 수 있습니다. 파이썬 자습서에는 [셸에서 파이썬을 대화형으로 사용하기](../tutorial/appendix.md#tut-interac)에 대한 유용한 섹션도 있습니다.

통합 개발 환경을 통해 인터프리터를 호출할 수도 있습니다. [IDLE — 파이썬 편집기와 셸](../library/idle.md#idle)은 파이썬 표준 배포판에 포함된 기본적인 편집기 및 인터프리터 환경입니다. **IDLE**에는 파이썬 설명서에 접근할 수 있는 도움말 메뉴가 있습니다. 파이썬을 완전히 처음 접한다면, 그 문서에서 자습서 소개를 읽을 수 있습니다.

사용할 수 있는 다른 편집기와 IDE가 많이 있습니다. 자세한 정보는 [편집기와 IDE](editors.md#editors)를 참조하세요.

터미널 창에서 파이썬 스크립트 파일을 실행하려면, 스크립트 파일의 이름과 함께 인터프리터를 호출하면 됩니다:

> `python3.15` `myscript.py`

Finder에서 스크립트를 실행하려면, 두 가지 방법이 있습니다:

- 스크립트를 **Python Launcher**로 드래그하십시오.
- Finder 정보 창을 통해 여러분의 스크립트(또는 모든 `.py` 스크립트)를 여는 기본 응용 프로그램으로 **Python Launcher**를 선택하고 스크립트를 더블 클릭하십시오. **Python Launcher**에는 스크립트를 시작하는 방법을 제어하는 다양한 설정이 있습니다. Option-드래그하면 하나의 호출에 대해 이를 변경할 수 있으며, `Preferences` 메뉴를 사용하여 전역적으로 변경할 수 있습니다.

macOS Finder에서 스크립트를 직접 실행하면, 셸 프로필의 환경 변수 설정을 포함한 일반적인 셸 환경에서 스크립트가 실행되지 않으므로, 터미널 창에서 실행할 때와 다른 결과가 나올 수 있음에 유의하세요. 그리고, 다른 스크립트나 프로그램과 마찬가지로, 무엇을 실행하려고 하는지 확실히 알고 있어야 합니다.

## 5.2. 대체 배포판

표준 `python.org` macOS용 설치 프로그램 외에도, 추가 기능을 포함할 수 있는 macOS용 제삼자 배포판이 있습니다. 인기 있는 몇 가지 배포판과 주요 특징은 다음과 같습니다:

**[ActivePython](https://www.activestate.com/products/python/)**
  다중 플랫폼 호환성을 갖춘 설치 프로그램, 설명서

**[Anaconda](https://www.anaconda.com/download/)**
  (numpy, scipy 및 pandas와 같은) 인기 있는 과학 모듈과 `conda` 패키지 관리자.

**[Homebrew](https://brew.sh)**
  여러 버전의 파이썬과 많은 제삼자 파이썬 기반 패키지(numpy, scipy 및 pandas 포함)를 포함하는 macOS용 패키지 관리자.

**[MacPorts](https://www.macports.org)**
  여러 버전의 파이썬과 많은 제삼자 파이썬 기반 패키지를 포함하는 또 다른 macOS용 패키지 관리자. 오래된 macOS 버전을 위한 미리 빌드된 버전의 파이썬과 많은 패키지를 포함할 수 있습니다.

배포판에는 최신 버전의 파이썬이나 다른 라이브러리가 포함되지 않을 수 있으며, 핵심 파이썬 팀이 유지 관리하거나 지원하지 않음에 유의하세요.

## 5.3. 추가 파이썬 패키지 설치하기

자세한 정보는 [Python Packaging User Guide](https://packaging.python.org/en/latest/tutorials/installing-packages/) 를 참조하세요.

## 5.4. GUI 프로그래밍

Mac에서 파이썬으로 GUI 응용 프로그램을 작성하기 위한 몇 가지 옵션이 있습니다.

표준 파이썬 GUI 툴킷은 크로스 플랫폼 Tk 툴킷(<https://www.tcl-lang.org/>)을 기반으로 하는 [`tkinter`](../library/tkinter.md#module-tkinter "tkinter: Interface to Tcl/Tk for graphical user interfaces")입니다. macOS 네이티브 버전의 Tk가 설치 프로그램에 포함되어 있습니다.

*PyObjC*는 애플의 Objective-C/Cocoa 프레임워크에 대한 파이썬 바인딩입니다. PyObjC에 대한 정보는 [pyobjc](https://pypi.org/project/pyobjc/) 에서 얻을 수 있습니다.

다음을 포함하여 여러 대체 macOS GUI 툴킷을 사용할 수 있습니다:

- [PySide](https://www.qt.io/qt-for-python): [Qt GUI 툴킷](https://wiki.qt.io/Qt_for_Python)에 대한 공식 파이썬 바인딩.
- [PyQt](https://riverbankcomputing.com/software/pyqt/): Qt에 대한 대체 파이썬 바인딩.
- [Kivy](https://kivy.org): 데스크톱과 모바일 플랫폼을 지원하는 크로스 플랫폼 GUI 툴킷.
- [Toga](https://toga.readthedocs.io): [BeeWare 프로젝트](https://beeware.org)의 일부. 데스크톱, 모바일, 웹 및 콘솔 앱을 지원합니다.
- [wxPython](https://wxpython.org): 데스크톱 운영 체제를 지원하는 크로스 플랫폼 툴킷.
- [Flet](https://flet.dev/): 파이썬으로 크로스 플랫폼 데스크톱, 모바일 및 웹 응용 프로그램을 빌드하기 위한 프레임워크.

## 5.5. 고급 주제

### 5.5.1. 자유 스레드 바이너리 설치하기

버전 3.13에 추가.

버전 3.15에서 변경: 이제 자유 스레딩 지원이 기본적으로 설치됩니다.

`python.org` [macOS용 파이썬](#getting-and-installing-macpython) 설치 프로그램 패키지는 기본적으로 [자유 스레딩](../glossary.md#term-free-threading)([전역 인터프리터 록](../glossary.md#term-global-interpreter-lock)을 비활성화한 채 실행)을 지원하는 파이썬 3.15의 추가 빌드를 설치합니다. 업데이트된 정보가 있는지 `python.org`의 릴리스 페이지를 확인하세요.

자유 스레드 모드는 작동하며 계속 개선되고 있지만, 일반 빌드와 비교하면 단일 스레드 작업 부하에서 약간의 추가 오버헤드가 있습니다. 또한, 제삼자 패키지, 특히 [확장 모듈](../glossary.md#term-extension-module)이 있는 패키지는 자유 스레드 빌드에서 사용할 준비가 되어 있지 않을 수 있으며, [GIL](../glossary.md#term-GIL)을 다시 활성화합니다. 파이썬 3.15부터, 자유 스레딩 지원이 기본적으로 설치됩니다. 이것은 별도의 설치 옵션으로 패키징되어 있으며, 위에서 설명한 대로 설치 프로그램의 **Installation Type** 단계에서 **Customize** 버튼을 클릭하여 선택을 해제할 수 있습니다.

![../../../../python/_images/mac_installer_09_custom_install_free_threaded.png.webp](../../../python/_images/mac_installer_09_custom_install_free_threaded.png.webp)

**Free-threaded Python** 패키지 이름 옆의 상자가 선택되어 있으면 (기본값입니다), `/Library/Frameworks`에 일반 `Python.framework`와 함께 별도의 `PythonT.framework`도 설치됩니다. 이 구성을 사용하면 설치하거나 테스트하는 동안 위험을 최소화하면서 자유 스레드 파이썬 3.15 빌드가 전통적인 (GIL 전용) 파이썬 3.15 빌드와 시스템에 공존할 수 있습니다. 이 설치 배치는 향후 릴리스에서 변경될 수 있습니다.

알려진 주의 사항과 한계:

- 기본적으로 선택되는 **UNIX command-line tools** 패키지는 자유 스레드 인터프리터인 `python3.15t`과 패키지 빌더에게 유용할 수 있는 구성 유틸리티인 `python3.15t-config`에 대한 링크를 `/usr/local/bin`에 설치합니다. `/usr/local/bin`은 일반적으로 셸 `PATH`에 포함되어 있으므로, 대부분의 경우 `python3.15t`을 사용하기 위해 `PATH` 환경 변수를 변경할 필요가 없습니다.
- 이 릴리스에서, **Shell profile updater** 패키지와 `/Applications/Python 3.15/`에 있는 `Update Shell Profile.command`는 자유 스레드 패키지를 지원하지 않습니다.
- 자유 스레드 빌드와 전통적인 빌드는 별도의 검색 경로와 별도의 `site-packages` 디렉터리를 가지므로, 기본적으로 두 빌드 모두에서 사용할 수 있는 패키지가 필요하면 둘 다에 설치해야 할 수 있습니다. 자유 스레드 패키지는 `python3.15t`과 함께 사용할 별도의 **pip** 인스턴스를 설치합니다.

  - **venv** 없이 **pip**을 사용하여 패키지를 설치하려면:

    ```
    python3.15t -m pip install <package_name>
    ```
- 여러 파이썬 환경으로 작업할 때는, 보통 [가상 환경을 만들어 사용하는 것](../tutorial/venv.md#tut-venv)이 가장 안전하고 쉽습니다. 이렇게 하면 발생할 수 있는 명령 이름 충돌과 어떤 파이썬이 사용 중인지에 대한 혼란을 피할 수 있습니다:

  ```
  python3.15t -m venv <venv_name>
  ```

  그런 다음 **activate**를 실행하세요.
- 자유 스레드 버전의 IDLE을 실행하려면:

  ```
  python3.15t -m idlelib
  ```
- 두 빌드의 인터프리터는 같은 [PYTHON 환경 변수](cmdline.md#using-on-envvars)에 반응하며, 이로 인해 예기치 않은 결과가 발생할 수 있습니다. 예를 들어 셸 프로필에 `PYTHONPATH`가 설정된 경우가 그렇습니다. 필요하면, 이러한 환경 변수를 무시하는 `-E`와 같은 [명령 줄 옵션](cmdline.md#using-on-interface-options)이 있습니다.
- 자유 스레드 빌드는 전통적인 프레임워크에 설치된 `OpenSSL`과 `Tk`같은 제삼자 공유 라이브러리에 링크합니다. 이는 두 빌드가 **Install Certificates.command** 스크립트로 설치된 한 벌의 신뢰 인증서도 공유하므로 이 스크립트를 한 번만 실행하면 된다는 의미입니다.
- `python.org` 자유 스레드 `python3.15t`을 가리키는 `/usr/local/bin`의 링크에 의존할 수 없으면 (예를 들어, 거기에 자신의 버전을 설치하려고 하거나 다른 배포판이 그렇게 하는 경우), `PythonT` 프레임워크의 `bin` 디렉터리를 포함하도록 셸 `PATH` 환경 변수를 명시적으로 설정할 수 있습니다:

  ```
  export PATH="/Library/Frameworks/PythonT.framework/Versions/3.15/bin":"$PATH"
  ```

  전통적인 프레임워크 설치는 기본적으로 `Python.framework`에 대해 이와 비슷한 일을 합니다. `PATH`에 두 프레임워크의 `bin` 디렉터리가 모두 있으면, `python3.15`처럼 양쪽에 중복된 이름이 있을 때 혼란이 생길 수 있음에 유의하세요. 실제로 어느 것이 사용되는지는 `PATH`에 나타나는 순서에 따라 다릅니다. `which python3.x`나 `which python3.xt` 명령은 어떤 경로가 사용되고 있는지 보여줄 수 있습니다. 가상 환경을 사용하면 이러한 모호함을 피하는 데 도움이 됩니다. 또 다른 방법은 다음과 같이 원하는 인터프리터에 대한 셸 **alias**를 만드는 것입니다:

  ```
  alias py3.15="/Library/Frameworks/Python.framework/Versions/3.15/bin/python3.15"
  alias py3.15t="/Library/Frameworks/PythonT.framework/Versions/3.15/bin/python3.15t"
  ```

### 5.5.2. 명령 줄을 사용하여 설치하기

(익숙한 macOS **Installer** GUI 앱을 사용하는 대신) 자동화를 사용하여 `python.org` 설치 프로그램 패키지를 설치하려는 경우, macOS 명령 줄 **installer** 유틸리티로도 기본값이 아닌 옵션을 선택할 수 있습니다. **installer**에 익숙하지 않다면, 다소 난해할 수 있습니다 (자세한 정보는 **man installer**를 참조하세요). 예를 들어, 다음 셸 스니펫은 `3.15.0b2` 릴리스를 사용하고 자유 스레드 인터프리터 옵션을 선택 해제하여 이를 수행하는 한 가지 방법을 보여줍니다:

```
RELEASE="python-3.15.0b2-macos11.pkg"

# download installer pkg
curl -O https://www.python.org/ftp/python/3.15.0/${RELEASE}

# create installer choicechanges to customize the install:
#    disable the PythonTFramework-3.15 package
#    while accepting the other defaults (install all other packages)
cat > ./choicechanges.plist <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<array>
        <dict>
                <key>attributeSetting</key>
                <integer>0</integer>
                <key>choiceAttribute</key>
                <string>selected</string>
                <key>choiceIdentifier</key>
                <string>org.python.Python.PythonTFramework-3.15</string>
        </dict>
</array>
</plist>
EOF

sudo installer -pkg ./${RELEASE} -applyChoiceChangesXML ./choicechanges.plist -target /
```

기본 설치 후, 다음과 같이 두 빌드를 모두 사용할 수 있는지 테스트할 수 있습니다:

```
$ # test that the free-threaded interpreter was installed if the Unix Command Tools package was enabled
$ /usr/local/bin/python3.15t -VV
Python 3.15.0b2 free-threading build (v3.15.0b2:3a83b172af, Jun  5 2024, 12:57:31) [Clang 15.0.0 (clang-1500.3.9.4)]
$ #    and the traditional interpreter
$ /usr/local/bin/python3.15 -VV
Python 3.15.0b2 (v3.15.0b2:3a83b172af, Jun  5 2024, 12:50:24) [Clang 15.0.0 (clang-1500.3.9.4)]
$ # test that they are also available without the prefix if /usr/local/bin is on $PATH
$ python3.15t -VV
Python 3.15.0b2 free-threading build (v3.15.0b2:3a83b172af, Jun  5 2024, 12:57:31) [Clang 15.0.0 (clang-1500.3.9.4)]
$ python3.15 -VV
Python 3.15.0b2 (v3.15.0b2:3a83b172af, Jun  5 2024, 12:50:24) [Clang 15.0.0 (clang-1500.3.9.4)]
```

참고

현재 `python.org` 설치 프로그램은 `/Library/Frameworks/`, `/Applications` 및 `/usr/local/bin`과 같은 고정된 위치에만 설치합니다. **installer** `-domain` 옵션을 사용하여 다른 위치에 설치할 수 없습니다.

### 5.5.3. 파이썬 응용 프로그램 배포하기

파이썬 코드를 독립 실행형 배포 가능 응용 프로그램으로 변환하기 위한 다양한 도구가 있습니다:

- [py2app](https://pypi.org/project/py2app/): 파이썬 프로젝트에서 macOS `.app` 번들을 만드는 것을 지원합니다.
- [Briefcase](https://briefcase.readthedocs.io): [BeeWare 프로젝트](https://beeware.org)의 일부. macOS에서 `.app` 번들을 만드는 것뿐만 아니라 서명과 공증 관리도 지원하는 크로스 플랫폼 패키징 도구.
- [PyInstaller](https://pyinstaller.org/): 단일 파일이나 폴더를 배포 가능한 결과물로 만드는 크로스 플랫폼 패키징 도구.

### 5.5.4. 앱 스토어 준수

macOS 앱 스토어를 통해 배포하기 위해 제출된 앱은 Apple의 앱 심사 과정을 통과해야 합니다. 이 과정에는 제출된 응용 프로그램 번들에 문제가 있는 코드가 있는지 검사하는 자동화된 유효성 검사 규칙 집합이 포함됩니다.

파이썬 표준 라이브러리에는 이러한 자동화된 규칙을 위반하는 것으로 알려진 코드가 일부 포함되어 있습니다. 이러한 위반은 거짓 양성으로 보이지만, Apple의 심사 규칙에는 이의를 제기할 수 없습니다. 따라서, 앱이 앱 스토어 심사를 통과하려면 파이썬 표준 라이브러리를 수정해야 합니다.

파이썬 소스 트리에는 앱 스토어 심사 과정에서 문제를 일으키는 것으로 알려진 모든 코드를 제거하는 [패치 파일](https://github.com/python/cpython/tree/3.15/Mac/Resources/app-store-compliance.patch)이 포함되어 있습니다. 이 패치는 CPython이 [`--with-app-store-compliance`](configure.md#cmdoption-with-app-store-compliance) 옵션으로 구성될 때 자동으로 적용됩니다.

이 패치는 일반적으로 Mac에서 CPython을 사용하는 데 필요하지 않으며, macOS 앱 스토어 *외부에서* 앱을 배포하는 경우에도 필요하지 않습니다. *오직* macOS 앱 스토어를 배포 채널로 사용하는 경우에만 필요합니다.

## 5.6. 기타 자료

[python.org 도움말 페이지](https://www.python.org/about/help/)에는 많은 유용한 자료에 대한 링크가 있습니다. [Pythonmac-SIG 메일링 리스트](https://www.python.org/community/sigs/current/pythonmac-sig/)는 특히 Mac의 파이썬 사용자와 개발자를 위한 또 다른 지원 자료입니다.
