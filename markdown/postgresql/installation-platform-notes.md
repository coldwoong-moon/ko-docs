<!-- 원문: https://www.postgresql.org/docs/19/installation-platform-notes.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 17.7. 플랫폼별 참고 사항 {#INSTALLATION-PLATFORM-NOTES}

이 절에서는 PostgreSQL 설치와 설정에 관한 추가적인 플랫폼별 문제를 설명합니다. 설치 안내, 특히 [17.1절](install-requirements.md)도 반드시 읽어 보세요. 회귀 테스트 결과의 해석에 관해서는 [31장](regress.md)도 확인하세요.

여기서 다루지 않는 플랫폼에는 알려진 플랫폼별 설치 문제가 없습니다.

## 17.7.1. AIX {#INSTALLATION-NOTES-AIX}

AIX에서 PostgreSQL을 빌드하려면 GCC를 사용해야 합니다. IBM의 네이티브 컴파일러 `xlc`는 지원하지 않습니다.

또한 64비트 빌드만 지원합니다. make 기반 빌드 시스템은 자동으로 64비트 실행 파일과 라이브러리를 만들지만, meson 빌드 시스템에서는 빌드하기 전에 `OBJECT_MODE`를 설정해야 합니다.

```text
export OBJECT_MODE=64
meson setup ...
```

이렇게 하지 않으면 대개 파일의 오브젝트 파일 모드가 잘못되었다는 ar의 불평으로 나타납니다.

7.2 이전의 AIX 버전은 PostgreSQL 커뮤니티에서 더 이상 테스트하거나 지원하지 않습니다.

## 17.7.2. Cygwin {#INSTALLATION-NOTES-CYGWIN}

PostgreSQL은 Windows용 Linux 유사 환경인 Cygwin을 사용하여 빌드할 수 있지만, 이 방법은 네이티브 Windows 빌드보다 못하며 Cygwin에서 서버를 실행하는 것은 더 이상 권장하지 않습니다.

소스에서 빌드할 때는 Unix 방식의 설치 절차(즉 `./configure; make` 등)를 따르되, Cygwin에서 다른 다음 사항에 유의하세요.

-   경로에서 Cygwin bin 디렉터리가 Windows 유틸리티보다 앞에 오도록 설정하세요. 그러면 컴파일 문제를 막는 데 도움이 됩니다.

-   `adduser` 명령은 지원되지 않습니다. Windows의 적절한 사용자 관리 애플리케이션을 사용하세요. 그렇지 않으면 이 단계를 건너뛰세요.

-   `su` 명령은 지원되지 않습니다. Windows에서 su를 흉내 내려면 ssh를 사용하세요. 그렇지 않으면 이 단계를 건너뛰세요.

-   OpenSSL은 지원되지 않습니다.

-   공유 메모리 지원을 위해 `cygserver`를 시작하세요. 이렇게 하려면 `/usr/sbin/cygserver &` 명령을 입력합니다. PostgreSQL 서버를 시작하거나 데이터베이스 클러스터를 초기화(`initdb`)할 때는 항상 이 프로그램이 실행 중이어야 합니다. 시스템 리소스 부족으로 PostgreSQL이 실패하지 않도록 기본 `cygserver` 구성을 변경해야(예: `SEMMNS` 늘리기) 할 수도 있습니다.

-   C가 아닌 로캘을 사용하는 일부 시스템에서는 빌드가 실패할 수 있습니다. 이를 해결하려면 빌드하기 전에 `export LANG=C.utf8`을 실행하여 로캘을 C로 설정하고, PostgreSQL을 설치한 후 이전 설정으로 되돌리세요.

-   병렬 회귀 테스트(`make check`)에서는 `listen()` 백로그 큐가 넘쳐 연결 거부 오류나 멈춤 현상이 발생하면서 거짓 회귀 테스트 실패가 나타날 수 있습니다. 다음과 같이 make 변수 `MAX_CONNECTIONS`를 사용하여 연결 수를 제한할 수 있습니다.

    ```text
    make MAX_CONNECTIONS=5 check
    ```

    (일부 시스템에서는 동시 연결을 약 10개까지 사용할 수 있습니다.)

`cygserver`와 PostgreSQL 서버를 Windows NT 서비스로 설치할 수 있습니다. 방법은 Cygwin의 PostgreSQL 바이너리 패키지에 포함된 `README` 문서를 참고하세요. 이 문서는 `/usr/share/doc/Cygwin` 디렉터리에 설치됩니다.

## 17.7.3. macOS {#INSTALLATION-NOTES-MACOS}

macOS에서 소스로 PostgreSQL을 빌드하려면 Apple의 명령줄 개발자 도구를 설치해야 하며, 다음 명령으로 설치할 수 있습니다.

```text
xcode-select --install
```

(확인을 위한 GUI 대화 상자가 나타납니다.) Xcode도 함께 설치할지는 원하는 대로 결정하면 됩니다.

최근 macOS 릴리스에서는 일부 시스템 헤더 파일을 찾는 데 사용하는 include 스위치에 "sysroot" 경로를 넣어야 합니다. 그 결과 configure 스크립트의 출력은 configure 중에 어떤 SDK 버전을 사용했는지에 따라 달라집니다. 단순한 시나리오에서는 문제가 되지 않지만, 서버 코드를 빌드한 머신과 다른 머신에서 확장을 빌드하는 것 같은 작업을 하려면 다른 sysroot 경로를 사용하도록 강제해야 할 수도 있습니다. 이렇게 하려면 예를 들어 다음과 같이 `PG_SYSROOT`를 설정합니다.

```text
make PG_SYSROOT=/desired/path all
```

자신의 머신에 맞는 경로를 알아내려면 다음을 실행합니다.

```text
xcrun --show-sdk-path
```

코어 서버를 빌드할 때 사용한 것과 다른 sysroot 버전으로 확장을 빌드하는 것은 그다지 권장하지 않습니다. 최악의 경우 디버깅하기 어려운 ABI 불일치가 생길 수 있습니다.

configure에 `PG_SYSROOT`를 지정하여 구성할 때 기본값이 아닌 sysroot 경로를 선택할 수도 있습니다.

```text
./configure ... PG_SYSROOT=/desired/path
```

이는 주로 다른 macOS 버전용으로 크로스 컴파일할 때 유용합니다. 결과로 만들어진 실행 파일이 현재 호스트에서 실행된다는 보장은 없습니다.

`-isysroot` 옵션을 아예 사용하지 않으려면 다음을 사용합니다.

```text
./configure ... PG_SYSROOT=none
```

(존재하지 않는 경로 이름이면 무엇이든 됩니다.) Apple이 아닌 컴파일러로 빌드하려는 경우 유용할 수 있지만, 이런 경우는 PostgreSQL 개발자가 테스트하거나 지원하지 않는다는 점에 주의하세요.

macOS의 "시스템 무결성 보호"(System Integrity Protection, SIP) 기능은 필요한 `DYLD_LIBRARY_PATH` 설정이 테스트 대상 실행 파일에 전달되지 않게 하므로 `make check`가 작동하지 않습니다. `make check` 전에 `make install`을 실행하면 이 문제를 우회할 수 있습니다. 다만 대부분의 PostgreSQL 개발자는 그냥 SIP를 끕니다.

## 17.7.4. MinGW {#INSTALLATION-NOTES-MINGW}

Windows용 PostgreSQL은 Windows용 Unix 유사 빌드 환경인 MinGW를 사용하여 빌드할 수 있습니다. 이를 위해 [MSYS2](https://www.msys2.org/) 환경을 사용하고, 사전에 필요한 패키지도 이 환경으로 설치하는 것을 권장합니다.

### 17.7.4.1. 크래시 덤프 수집 {#MINGW-CRASH-DUMPS}

Windows에서 PostgreSQL이 충돌하면 충돌 원인을 추적하는 데 사용할 수 있는 미니덤프를 생성할 수 있습니다. 이는 Unix의 코어 덤프와 비슷합니다. 이 덤프는 Windows 디버거 도구나 Visual Studio로 읽을 수 있습니다. Windows에서 덤프 생성을 활성화하려면 클러스터 데이터 디렉터리 안에 `crashdumps`라는 하위 디렉터리를 만드세요. 그러면 충돌한 프로세스의 식별자와 충돌 당시의 시각을 바탕으로 한 고유한 이름으로 덤프가 이 디렉터리에 기록됩니다.

## 17.7.5. Solaris {#INSTALLATION-NOTES-SOLARIS}

PostgreSQL은 Solaris에서 잘 지원됩니다. 운영 체제가 최신일수록 겪는 문제가 적습니다.

### 17.7.5.1. 필요한 도구 {#INSTALLATION-NOTES-SOLARIS-REQ-TOOLS}

컴파일러로는 GCC만 지원합니다. Sun의 컴파일러 스위트는 더 이상 지원하지 않습니다.

추가 의존성은 대부분 패키지 관리 시스템으로 설치할 수 있습니다.

### 17.7.5.2. configure가 테스트 프로그램 실패를 보고하는 경우 {#INSTALLATION-NOTES-SOLARIS-CONFIGURE-COMPLAINS}

`configure`가 테스트 프로그램이 실패했다고 불평한다면, 아마도 런타임 링커가 어떤 라이브러리를 찾지 못한 경우일 것입니다. libz, libreadline 또는 libssl 같은 다른 비표준 라이브러리일 가능성이 큽니다. 올바른 위치를 가리키게 하려면 `configure` 명령줄에서 `LDFLAGS` 환경 변수를 설정하세요. 예를 들면 다음과 같습니다.

```text
configure ... LDFLAGS="-R /usr/sfw/lib:/opt/sfw/lib:/usr/local/lib"
```

자세한 내용은 ld(1) 매뉴얼 페이지를 참고하세요.

### 17.7.5.3. DTrace를 사용한 PostgreSQL 추적 {#INSTALLATION-NOTES-SOLARIS-USING-DTRACE}

네, DTrace를 사용할 수 있습니다. 자세한 내용은 [27.5절](dynamic-trace.md)을 참고하세요.

## 17.7.6. Visual Studio {#INSTALLATION-NOTES-VISUAL-STUDIO}

대부분의 사용자에게는 PostgreSQL 웹사이트 [https://www.postgresql.org/download/](https://www.postgresql.org/download/)에서 그래픽 설치 프로그램 패키지로 제공하는 Windows용 바이너리 배포판을 내려받는 것을 권장합니다. 소스에서 빌드하는 방법은 PostgreSQL이나 확장을 개발하는 사람만을 위한 것입니다.

Visual Studio를 사용하는 Windows용 PostgreSQL은 [17.4절](install-meson.md)에서 설명하는 대로 Meson으로 빌드할 수 있습니다. 네이티브 Windows 포트에는 32비트 또는 64비트 버전의 Windows 10 이상이 필요합니다.

네이티브 빌드의 psql은 명령줄 편집을 지원하지 않습니다. Cygwin 빌드는 명령줄 편집을 지원하므로, Windows에서 psql을 대화형으로 사용해야 한다면 Cygwin 빌드를 사용해야 합니다.

PostgreSQL은 Microsoft의 Visual C++ 컴파일러 스위트를 사용하여 빌드할 수 있습니다. 이 컴파일러는 Visual Studio, Visual Studio Express 또는 일부 버전의 Microsoft Windows SDK에 포함된 것일 수 있습니다. 아직 Visual Studio 환경이 설정되어 있지 않다면, 가장 쉬운 방법은 Visual Studio 2022의 컴파일러나 Windows SDK 10의 컴파일러를 사용하는 것입니다. 둘 다 Microsoft에서 무료로 내려받을 수 있습니다.

Microsoft 컴파일러 스위트로 32비트와 64비트 빌드가 모두 가능합니다. 32비트 PostgreSQL 빌드는 Visual Studio 2019부터 Visual Studio 2022까지, 그리고 독립 실행형 Windows SDK 릴리스 10 이상으로 가능합니다. 64비트 PostgreSQL 빌드는 Microsoft Windows SDK 버전 10 이상 또는 Visual Studio 2019 이상에서 지원됩니다.

빌드 환경에 지원되는 버전의 Microsoft Windows SDK가 포함되어 있지 않다면, [https://www.microsoft.com/download](https://www.microsoft.com/download)에서 내려받을 수 있는 최신 버전(현재 버전 10)으로 업그레이드하는 것을 권장합니다.

SDK의 Windows Headers and Libraries 부분은 항상 포함해야 합니다. Visual C++ 컴파일러가 포함된 Windows SDK를 설치하면 빌드하는 데 Visual Studio가 필요하지 않습니다. 버전 8.0a부터는 Windows SDK에 완전한 명령줄 빌드 환경이 더 이상 포함되지 않는다는 점에 유의하세요.

### 17.7.6.1. 요구 사항 {#WINDOWS-REQUIREMENTS}

Windows에서 PostgreSQL을 빌드하려면 다음 제품이 추가로 필요합니다.

Strawberry Perl
:   Strawberry Perl은 빌드 생성 스크립트를 실행하는 데 필요합니다. MinGW나 Cygwin의 Perl은 작동하지 않습니다. 또한 PATH에 있어야 합니다. 바이너리는 [https://strawberryperl.com](https://strawberryperl.com)에서 내려받을 수 있습니다.

Bison과 Flex
:   Bison과 Flex의 바이너리는 [https://github.com/lexxmark/winflexbison](https://github.com/lexxmark/winflexbison)에서 내려받을 수 있습니다.

다음 제품은 시작하는 데에는 필요하지 않지만, 전체 패키지를 빌드하려면 필요합니다.

Magicsplat Tcl
:   PL/Tcl을 빌드하는 데 필요합니다. 바이너리는 [https://www.magicsplat.com/tcl-installer/index.html](https://www.magicsplat.com/tcl-installer/index.html)에서 내려받을 수 있습니다.

Diff
:   Diff는 회귀 테스트를 실행하는 데 필요하며, [http://gnuwin32.sourceforge.net](http://gnuwin32.sourceforge.net)에서 내려받을 수 있습니다.

Gettext
:   Gettext는 NLS를 지원하도록 빌드하는 데 필요하며, [http://gnuwin32.sourceforge.net](http://gnuwin32.sourceforge.net)에서 내려받을 수 있습니다. 바이너리, 의존성, 개발자 파일이 모두 필요하다는 점에 유의하세요.

MIT Kerberos
:   GSSAPI 인증을 지원하는 데 필요합니다. MIT Kerberos는 [https://web.mit.edu/Kerberos/dist/index.html](https://web.mit.edu/Kerberos/dist/index.html)에서 내려받을 수 있습니다.

libxml2와 libxslt
:   XML을 지원하는 데 필요합니다. 바이너리는 [https://zlatkovic.com/pub/libxml](https://zlatkovic.com/pub/libxml)에서, 소스는 [http://xmlsoft.org](http://xmlsoft.org)에서 내려받을 수 있습니다. libxml2에는 iconv가 필요하며, iconv도 같은 다운로드 위치에서 구할 수 있습니다.

LZ4
:   LZ4 압축을 지원하는 데 필요합니다. 바이너리와 소스는 [https://github.com/lz4/lz4/releases](https://github.com/lz4/lz4/releases)에서 내려받을 수 있습니다.

Zstandard
:   Zstandard 압축을 지원하는 데 필요합니다. 바이너리와 소스는 [https://github.com/facebook/zstd/releases](https://github.com/facebook/zstd/releases)에서 내려받을 수 있습니다.

OpenSSL
:   SSL을 지원하는 데 필요합니다. 바이너리는 [https://slproweb.com/products/Win32OpenSSL.html](https://slproweb.com/products/Win32OpenSSL.html)에서, 소스는 [https://www.openssl.org](https://www.openssl.org)에서 내려받을 수 있습니다.

ossp-uuid
:   UUID-OSSP를 지원하는 데 필요합니다(contrib 전용). 소스는 [http://www.ossp.org/pkg/lib/uuid/](http://www.ossp.org/pkg/lib/uuid/)에서 내려받을 수 있습니다.

Python
:   PL/Python을 빌드하는 데 필요합니다. 바이너리는 [https://www.python.org](https://www.python.org)에서 내려받을 수 있습니다.

zlib
:   pg_dump와 pg_restore에서 압축을 지원하는 데 필요합니다. 바이너리는 [https://www.zlib.net](https://www.zlib.net)에서 내려받을 수 있습니다.

### 17.7.6.2. 64비트 Windows의 특별 고려 사항 {#INSTALL-WINDOWS-FULL-64-BIT}

64비트 Windows에서 PostgreSQL은 x64와 AArch64 아키텍처용으로만 빌드됩니다.

같은 빌드 트리에서 32비트와 64비트 버전을 섞는 것은 지원하지 않습니다. 빌드 시스템은 32비트 환경에서 실행 중인지 64비트 환경에서 실행 중인지 자동으로 감지하고 그에 맞게 PostgreSQL을 빌드합니다. 따라서 빌드하기 전에 올바른 명령 프롬프트를 시작하는 것이 중요합니다.

Python이나 OpenSSL 같은 서버 측 서드파티 라이브러리를 사용하려면 그 라이브러리도 *반드시* 64비트여야 합니다. 64비트 서버에서 32비트 라이브러리를 로드하는 것은 지원하지 않습니다. PostgreSQL이 지원하는 서드파티 라이브러리 중 일부는 32비트 버전만 있을 수 있으며, 그런 경우 64비트 PostgreSQL에서는 사용할 수 없습니다.

### 17.7.6.3. 크래시 덤프 수집 {#WINDOWS-CRASH-DUMPS}

Windows에서 PostgreSQL이 충돌하면 충돌 원인을 추적하는 데 사용할 수 있는 미니덤프를 생성할 수 있습니다. 이는 Unix의 코어 덤프와 비슷합니다. 이 덤프는 Windows 디버거 도구나 Visual Studio로 읽을 수 있습니다. Windows에서 덤프 생성을 활성화하려면 클러스터 데이터 디렉터리 안에 `crashdumps`라는 하위 디렉터리를 만드세요. 그러면 충돌한 프로세스의 식별자와 충돌 당시의 시각을 바탕으로 한 고유한 이름으로 덤프가 이 디렉터리에 기록됩니다.
