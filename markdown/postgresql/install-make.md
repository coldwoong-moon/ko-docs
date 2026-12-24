<!-- 원문: https://www.postgresql.org/docs/19/install-make.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 17.3. Autoconf와 Make를 사용한 빌드 및 설치 {#INSTALL-MAKE}

## 17.3.1. 요약 {#INSTALL-SHORT-MAKE}

```text
./configure
make
su
make install
adduser postgres
mkdir -p /usr/local/pgsql/data
chown postgres /usr/local/pgsql/data
su - postgres
/usr/local/pgsql/bin/initdb -D /usr/local/pgsql/data
/usr/local/pgsql/bin/pg_ctl -D /usr/local/pgsql/data -l logfile start
/usr/local/pgsql/bin/createdb test
/usr/local/pgsql/bin/psql test
```

상세한 설명은 이 절의 나머지 부분에 있습니다.

## 17.3.2. 설치 절차 {#INSTALL-PROCEDURE-MAKE}

1.  <a id="CONFIGURE"></a>설치 절차의 첫 단계는 시스템에 맞게 소스 트리를 구성하고 원하는 옵션을 선택하는 것입니다. 이 작업은 `configure` 스크립트를 실행하여 수행합니다. 기본 설치라면 간단히 다음을 입력합니다.

    ```text
    ./configure
    ```

    이 스크립트는 여러 테스트를 실행하여 다양한 시스템 종속 변수의 값을 결정하고 운영 체제의 특이점을 감지한 다음, 마지막으로 찾아낸 내용을 기록하는 여러 파일을 빌드 트리에 만듭니다.

    빌드 디렉터리를 원본 소스 파일과 분리하고 싶다면, 소스 트리 밖의 디렉터리에서 `configure`를 실행하고 그곳에서 빌드할 수도 있습니다. 이 절차를 *VPATH* 빌드라고 합니다. 방법은 다음과 같습니다.

    ```text
    mkdir build_dir
    cd build_dir
    /path/to/source/tree/configure [options go here]
    make
    ```

    기본 구성은 서버와 유틸리티, 그리고 C 컴파일러만 있으면 되는 모든 클라이언트 애플리케이션과 인터페이스를 빌드합니다. 모든 파일은 기본적으로 `/usr/local/pgsql` 아래에 설치됩니다.

    `configure`에 하나 이상의 명령줄 옵션을 지정하여 빌드와 설치 과정을 사용자 정의할 수 있습니다. 일반적으로 설치 위치나 빌드할 선택적 기능의 집합을 사용자 정의합니다. `configure`에는 많은 옵션이 있으며, [17.3.3절](#CONFIGURE-OPTIONS)에서 설명합니다.

    또한 `configure`는 [17.3.4절](#CONFIGURE-ENVVARS)에서 설명하는 특정 환경 변수에도 반응합니다. 이 환경 변수는 구성을 사용자 정의하는 추가적인 방법을 제공합니다.

2.  <a id="BUILD"></a>빌드를 시작하려면 다음 중 하나를 입력합니다.

    ```text
    make
    make all
    ```

    (GNU make를 사용해야 한다는 점을 기억하세요.) 빌드는 하드웨어에 따라 몇 분 정도 걸립니다.

    문서(HTML과 man 페이지)와 추가 모듈(`contrib`)을 포함하여 빌드할 수 있는 모든 것을 빌드하려면 대신 다음을 입력합니다.

    ```text
    make world
    ```

    문서는 제외하고 추가 모듈(`contrib`)을 포함하여 빌드할 수 있는 모든 것을 빌드하려면 대신 다음을 입력합니다.

    ```text
    make world-bin
    ```

    직접 실행하지 않고 다른 makefile에서 빌드를 호출하려면, 예를 들어 다음과 같이 `MAKELEVEL`을 해제하거나 0으로 설정해야 합니다.

    ```text
    build-postgresql:
            $(MAKE) -C postgresql MAKELEVEL=0 all
    ```

    이렇게 하지 않으면 이상한 오류 메시지가 나타날 수 있으며, 대개 헤더 파일이 없다는 내용입니다.

3.  새로 빌드한 서버를 설치하기 전에 테스트하고 싶다면 이 시점에 회귀 테스트를 실행할 수 있습니다. 회귀 테스트는 PostgreSQL이 개발자가 예상한 방식대로 현재 머신에서 실행되는지 확인하는 테스트 스위트입니다. 다음을 입력합니다.

    ```text
    make check
    ```

    (root로는 작동하지 않습니다. 권한이 없는 사용자로 실행하세요.) 테스트 결과를 해석하는 방법에 대한 자세한 내용은 [31장](regress.md)을 참고하세요. 나중에 언제든지 같은 명령을 실행하여 이 테스트를 반복할 수 있습니다.

4.  <a id="INSTALL"></a>

    !!! note "Note"

        기존 시스템을 업그레이드하는 경우에는 클러스터 업그레이드 방법을 안내하는 [18.6절](upgrading.md)을 반드시 읽으세요.

    PostgreSQL을 설치하려면 다음을 입력합니다.

    ```text
    make install
    ```

    그러면 [1](#CONFIGURE)단계에서 지정한 디렉터리에 파일이 설치됩니다. 해당 영역에 쓸 수 있는 적절한 권한이 있는지 확인하세요. 일반적으로 이 단계는 root로 수행해야 합니다. 또는 대상 디렉터리를 미리 만들고 적절한 권한을 부여해 둘 수도 있습니다.

    문서(HTML과 man 페이지)를 설치하려면 다음을 입력합니다.

    ```text
    make install-docs
    ```

    위에서 world를 빌드했다면 대신 다음을 입력합니다.

    ```text
    make install-world
    ```

    이렇게 하면 문서도 설치됩니다.

    위에서 문서 없이 world를 빌드했다면 대신 다음을 입력합니다.

    ```text
    make install-world-bin
    ```

    `make install` 대신 `make install-strip`을 사용하면 실행 파일과 라이브러리를 설치하면서 스트립할 수 있습니다. 그러면 공간이 약간 절약됩니다. 디버깅 지원을 포함하여 빌드했다면 스트립은 사실상 디버깅 지원을 제거하므로, 디버깅이 더 이상 필요하지 않을 때만 해야 합니다. `install-strip`은 공간을 적절히 절약하려고 하지만 실행 파일에서 불필요한 바이트를 하나도 빠짐없이 스트립하는 방법을 완벽하게 알지는 못하므로, 디스크 공간을 최대한 절약하고 싶다면 직접 작업해야 합니다.

    표준 설치는 클라이언트 애플리케이션 개발에 필요한 모든 헤더 파일뿐만 아니라, C로 작성하는 사용자 정의 함수나 데이터 타입 같은 서버 측 프로그램 개발에 필요한 모든 헤더 파일도 제공합니다.

    **클라이언트만 설치:** 클라이언트 애플리케이션과 인터페이스 라이브러리만 설치하려면 다음 명령을 사용할 수 있습니다.

    ```text
    make -C src/bin install
    make -C src/include install
    make -C src/interfaces install
    make -C doc install
    ```

    `src/bin`에는 서버 전용 바이너리가 몇 개 있지만 크기가 작습니다.

**제거:** 설치를 되돌리려면 `make uninstall` 명령을 사용합니다. 하지만 이 명령은 만들어진 디렉터리를 제거하지 않습니다.

**정리:** 설치한 후 `make clean` 명령으로 소스 트리에서 빌드된 파일을 제거하여 디스크 공간을 확보할 수 있습니다. 이 명령은 `configure` 프로그램이 만든 파일을 보존하므로 나중에 `make`로 모든 것을 다시 빌드할 수 있습니다. 소스 트리를 배포 당시의 상태로 되돌리려면 `make distclean`을 사용합니다. 같은 소스 트리에서 여러 플랫폼용으로 빌드하려면 이 작업을 수행하고 플랫폼마다 다시 구성해야 합니다. (또는 플랫폼마다 별도의 빌드 트리를 사용하여 소스 트리를 수정하지 않은 상태로 유지할 수도 있습니다.)

빌드를 수행한 다음 `configure` 옵션이 잘못되었음을 알게 되었거나, `configure`가 조사하는 무언가를 변경했다면(예: 소프트웨어 업그레이드), 다시 구성하고 빌드하기 전에 `make distclean`을 실행하는 것이 좋습니다. 그렇지 않으면 변경한 구성 선택이 필요한 모든 곳에 전파되지 않을 수 있습니다.

## 17.3.3. `configure` 옵션 {#CONFIGURE-OPTIONS}

`configure`의 명령줄 옵션은 아래에서 설명합니다. 이 목록은 전체 목록이 아닙니다(전체 목록은 `./configure --help`로 확인하세요). 여기서 다루지 않는 옵션은 크로스 컴파일 같은 고급 사용 사례를 위한 것으로, 표준 Autoconf 문서에 설명되어 있습니다.

### 17.3.3.1. 설치 위치 {#CONFIGURE-OPTIONS-LOCATIONS}

이 옵션들은 `make install`이 파일을 둘 위치를 제어합니다. 대부분의 경우 `--prefix` 옵션이면 충분합니다. 특별한 요구가 있다면 이 절에서 설명하는 다른 옵션으로 설치 하위 디렉터리를 사용자 정의할 수 있습니다. 다만 여러 하위 디렉터리의 상대 위치를 변경하면 설치를 재배치할 수 없게 될 수 있다는 점에 주의하세요. 즉 설치 후에 옮길 수 없게 됩니다. (`man`과 `doc` 위치는 이 제한의 영향을 받지 않습니다.) 재배치 가능한 설치를 원한다면 나중에 설명하는 `--disable-rpath` 옵션을 사용하는 것이 좋을 수 있습니다.

<a id="CONFIGURE-OPTION-PREFIX"></a>`--prefix=PREFIX`
:   모든 파일을 `/usr/local/pgsql` 대신 `PREFIX` 디렉터리 아래에 설치합니다. 실제 파일은 여러 하위 디렉터리에 설치되며, `PREFIX` 디렉터리에 직접 설치되는 파일은 없습니다.

<a id="CONFIGURE-OPTION-EXEC-PREFIX"></a>`--exec-prefix=EXEC-PREFIX`
:   아키텍처 종속적인 파일을 `PREFIX`에 설정한 것과 다른 접두사인 `EXEC-PREFIX` 아래에 설치할 수 있습니다. 아키텍처 독립적인 파일을 호스트 간에 공유할 때 유용할 수 있습니다. 이를 생략하면 `EXEC-PREFIX`는 `PREFIX`와 같게 설정되어 아키텍처 종속적인 파일과 독립적인 파일이 모두 같은 트리 아래에 설치되며, 대개 이것이 원하는 동작입니다.

<a id="CONFIGURE-OPTION-BINDIR"></a>`--bindir=DIRECTORY`
:   실행 프로그램의 디렉터리를 지정합니다. 기본값은 `EXEC-PREFIX/bin`이며, 일반적으로 `/usr/local/pgsql/bin`을 의미합니다.

<a id="CONFIGURE-OPTION-SYSCONFDIR"></a>`--sysconfdir=DIRECTORY`
:   여러 구성 파일의 디렉터리를 설정합니다. 기본값은 `PREFIX/etc`입니다.

<a id="CONFIGURE-OPTION-LIBDIR"></a>`--libdir=DIRECTORY`
:   라이브러리와 동적으로 로드할 수 있는 모듈을 설치할 위치를 설정합니다. 기본값은 `EXEC-PREFIX/lib`입니다.

<a id="CONFIGURE-OPTION-INCLUDEDIR"></a>`--includedir=DIRECTORY`
:   C 및 C++ 헤더 파일을 설치할 디렉터리를 설정합니다. 기본값은 `PREFIX/include`입니다.

<a id="CONFIGURE-OPTION-DATAROOTDIR"></a>`--datarootdir=DIRECTORY`
:   여러 종류의 읽기 전용 데이터 파일의 루트 디렉터리를 설정합니다. 이는 이어지는 일부 옵션의 기본값만 설정합니다. 기본값은 `PREFIX/share`입니다.

<a id="CONFIGURE-OPTION-DATADIR"></a>`--datadir=DIRECTORY`
:   설치된 프로그램이 사용하는 읽기 전용 데이터 파일의 디렉터리를 설정합니다. 기본값은 `DATAROOTDIR`입니다. 데이터베이스 파일이 놓일 위치와는 아무 관련이 없다는 점에 유의하세요.

<a id="CONFIGURE-OPTION-LOCALEDIR"></a>`--localedir=DIRECTORY`
:   로캘 데이터, 특히 메시지 번역 카탈로그 파일을 설치할 디렉터리를 설정합니다. 기본값은 `DATAROOTDIR/locale`입니다.

<a id="CONFIGURE-OPTION-MANDIR"></a>`--mandir=DIRECTORY`
:   PostgreSQL에 포함된 man 페이지는 이 디렉터리 아래의 해당 `manx` 하위 디렉터리에 설치됩니다. 기본값은 `DATAROOTDIR/man`입니다.

<a id="CONFIGURE-OPTION-DOCDIR"></a>`--docdir=DIRECTORY`
:   "man" 페이지를 제외한 문서 파일을 설치할 루트 디렉터리를 설정합니다. 이는 이어지는 옵션의 기본값만 설정합니다. 이 옵션의 기본값은 `DATAROOTDIR/doc/postgresql`입니다.

<a id="CONFIGURE-OPTION-HTMLDIR"></a>`--htmldir=DIRECTORY`
:   HTML 형식의 PostgreSQL 문서는 이 디렉터리 아래에 설치됩니다. 기본값은 `DATAROOTDIR`입니다.

!!! note "Note"

    시스템의 나머지 네임스페이스를 방해하지 않으면서 PostgreSQL을 공유 설치 위치(예: `/usr/local/include`)에 설치할 수 있도록 세심하게 처리했습니다. 먼저, 완전히 확장된 디렉터리 이름에 이미 문자열 "`postgres`"나 "`pgsql`"이 포함되어 있지 않다면 `datadir`, `sysconfdir`, `docdir`에 문자열 "`/postgresql`"이 자동으로 붙습니다. 예를 들어 접두사로 `/usr/local`을 선택하면 문서는 `/usr/local/doc/postgresql`에 설치되지만, 접두사가 `/opt/postgres`이면 `/opt/postgres/doc`에 설치됩니다. 클라이언트 인터페이스의 공개 C 헤더 파일은 `includedir`에 설치되며 네임스페이스를 어지럽히지 않습니다. 내부 헤더 파일과 서버 헤더 파일은 `includedir` 아래의 비공개 디렉터리에 설치됩니다. 각 인터페이스의 헤더 파일에 접근하는 방법은 해당 인터페이스의 문서를 참고하세요. 마지막으로, 해당하는 경우 동적으로 로드할 수 있는 모듈을 위한 비공개 하위 디렉터리도 `libdir` 아래에 만들어집니다.

### 17.3.3.2. PostgreSQL 기능 {#CONFIGURE-OPTIONS-FEATURES}

이 절에서 설명하는 옵션은 기본적으로 빌드되지 않는 여러 PostgreSQL 기능을 빌드하도록 활성화합니다. 대부분은 [17.1절](install-requirements.md)에서 설명하는 추가 소프트웨어가 필요하기 때문에 기본값이 아닐 뿐입니다.

<a id="CONFIGURE-OPTION-ENABLE-NLS"></a>`--enable-nls[=LANGUAGES]`
:   NLS(Native Language Support), 즉 프로그램의 메시지를 영어가 아닌 언어로 표시하는 기능을 활성화합니다. `LANGUAGES`는 지원하려는 언어의 코드를 공백으로 구분한 선택적 목록입니다. 예: `--enable-nls='de fr'`. (지정한 목록과 실제로 제공되는 번역 집합의 교집합은 자동으로 계산됩니다.) 목록을 지정하지 않으면 사용 가능한 모든 번역이 설치됩니다.

    이 옵션을 사용하려면 Gettext API의 구현이 필요합니다.

<a id="CONFIGURE-OPTION-WITH-PERL"></a>`--with-perl`
:   PL/Perl 서버 측 언어를 빌드합니다.

<a id="CONFIGURE-OPTION-WITH-PYTHON"></a>`--with-python`
:   PL/Python 서버 측 언어를 빌드합니다.

<a id="CONFIGURE-OPTION-WITH-TCL"></a>`--with-tcl`
:   PL/Tcl 서버 측 언어를 빌드합니다.

<a id="CONFIGURE-OPTION-WITH-TCLCONFIG"></a>`--with-tclconfig=DIRECTORY`
:   Tcl은 Tcl과 인터페이스하는 모듈을 빌드하는 데 필요한 구성 정보가 담긴 `tclConfig.sh` 파일을 설치합니다. 이 파일은 일반적으로 잘 알려진 위치에서 자동으로 찾지만, 다른 버전의 Tcl을 사용하려면 `tclConfig.sh`를 찾을 디렉터리를 지정할 수 있습니다.

<a id="CONFIGURE-WITH-LLVM"></a>`--with-llvm`
:   LLVM 기반 JIT 컴파일([30장](jit.md) 참고)을 지원하도록 빌드합니다. LLVM 라이브러리가 설치되어 있어야 합니다. 현재 필요한 LLVM의 최소 버전은 14입니다.

    필요한 컴파일 옵션을 찾는 데 `llvm-config`를 사용합니다. `llvm-config`는 `PATH`에서 검색합니다. 이렇게 해서 원하는 프로그램을 찾을 수 없다면 `LLVM_CONFIG`로 올바른 `llvm-config`의 경로를 지정하세요. 예를 들면 다음과 같습니다.

    ```text
    ./configure ... --with-llvm LLVM_CONFIG='/path/to/llvm/bin/llvm-config'
    ```

    LLVM을 지원하려면 호환되는 `clang` 컴파일러(필요하면 `CLANG` 환경 변수로 지정)와 작동하는 C++ 컴파일러(필요하면 `CXX` 환경 변수로 지정)가 필요합니다.

<a id="CONFIGURE-OPTION-WITH-LZ4"></a>`--with-lz4`
:   LZ4 압축을 지원하도록 빌드합니다.

<a id="CONFIGURE-OPTION-WITH-ZSTD"></a>`--with-zstd`
:   Zstandard 압축을 지원하도록 빌드합니다.

<a id="CONFIGURE-OPTION-WITH-SSL"></a>`--with-ssl=LIBRARY`
:   SSL(암호화된) 연결을 지원하도록 빌드합니다. 지원되는 `LIBRARY`는 `openssl`뿐이며, OpenSSL과 LibreSSL 모두에 사용합니다. OpenSSL 패키지가 설치되어 있어야 합니다. `configure`는 진행하기 전에 필요한 헤더 파일과 라이브러리를 검사하여 OpenSSL 설치가 충분한지 확인합니다.

<a id="CONFIGURE-OPTION-WITH-OPENSSL"></a>`--with-openssl`
:   `--with-ssl=openssl`에 해당하는 구식 옵션입니다.

<a id="CONFIGURE-OPTION-WITH-GSSAPI"></a>`--with-gssapi`
:   GSSAPI 인증을 지원하도록 빌드합니다. GSSAPI를 사용하려면 MIT Kerberos가 설치되어 있어야 합니다. 많은 시스템에서 GSSAPI 시스템(MIT Kerberos 설치의 일부)은 기본적으로 검색되는 위치(예: `/usr/include`, `/usr/lib`)에 설치되어 있지 않으므로, 이 옵션과 함께 `--with-includes`와 `--with-libraries` 옵션을 사용해야 합니다. `configure`는 진행하기 전에 필요한 헤더 파일과 라이브러리를 검사하여 GSSAPI 설치가 충분한지 확인합니다.

<a id="CONFIGURE-OPTION-WITH-LDAP"></a>`--with-ldap`
:   인증과 연결 매개변수 조회에 LDAP를 지원하도록 빌드합니다(자세한 내용은 [32.18절](https://www.postgresql.org/docs/19/libpq-ldap.html)과 [20.10절](auth-ldap.md) 참고). Unix에서는 OpenLDAP 패키지가 설치되어 있어야 합니다. Windows에서는 기본 WinLDAP 라이브러리를 사용합니다. `configure`는 진행하기 전에 필요한 헤더 파일과 라이브러리를 검사하여 OpenLDAP 설치가 충분한지 확인합니다.

<a id="CONFIGURE-OPTION-WITH-PAM"></a>`--with-pam`
:   PAM(Pluggable Authentication Modules)을 지원하도록 빌드합니다.

<a id="CONFIGURE-OPTION-WITH-BSD-AUTH"></a>`--with-bsd-auth`
:   BSD 인증을 지원하도록 빌드합니다. (BSD 인증 프레임워크는 현재 OpenBSD에서만 사용할 수 있습니다.)

<a id="CONFIGURE-OPTION-WITH-SYSTEMD"></a>`--with-systemd`
:   systemd 서비스 알림을 지원하도록 빌드합니다. 서버를 systemd로 시작하는 경우 통합이 개선되지만 그 외에는 영향이 없습니다. 자세한 내용은 [18.3절](server-start.md)을 참고하세요. 이 옵션을 사용하려면 libsystemd와 관련 헤더 파일이 설치되어 있어야 합니다.

<a id="CONFIGURE-OPTION-WITH-BONJOUR"></a>`--with-bonjour`
:   Bonjour 자동 서비스 검색을 지원하도록 빌드합니다. 운영 체제에서 Bonjour를 지원해야 합니다. macOS에서 권장합니다.

<a id="CONFIGURE-OPTION-WITH-UUID"></a>`--with-uuid=LIBRARY`
:   지정한 UUID 라이브러리를 사용하여 [uuid-ossp](uuid-ossp.md) 모듈(UUID를 생성하는 함수를 제공)을 빌드합니다. `LIBRARY`는 다음 중 하나여야 합니다.

    -   `bsd`: FreeBSD와 일부 다른 BSD 파생 시스템에 있는 UUID 함수를 사용합니다.

    -   `e2fs`: `e2fsprogs` 프로젝트가 만든 UUID 라이브러리를 사용합니다. 이 라이브러리는 대부분의 Linux 시스템과 macOS에 있으며, 다른 플랫폼용으로도 구할 수 있습니다.

    -   `ossp`: [OSSP UUID 라이브러리](http://www.ossp.org/pkg/lib/uuid/)를 사용합니다.

<a id="CONFIGURE-OPTION-WITH-OSSP-UUID"></a>`--with-ossp-uuid`
:   `--with-uuid=ossp`에 해당하는 구식 옵션입니다.

<a id="CONFIGURE-OPTION-WITH-LIBCURL"></a>`--with-libcurl`
:   OAuth 2.0 클라이언트 흐름을 위해 libcurl을 지원하도록 빌드합니다. 이 기능에는 Libcurl 버전 7.61.0 이상이 필요합니다. 이 옵션으로 빌드하면 진행하기 전에 필요한 헤더 파일과 라이브러리를 검사하여 curl 설치가 충분한지 확인합니다.

<a id="CONFIGURE-OPTION-WITH-LIBNUMA"></a>`--with-libnuma`
:   기본적인 NUMA 지원을 위해 libnuma를 지원하도록 빌드합니다. libnuma 라이브러리가 구현된 플랫폼에서만 지원됩니다.

<a id="CONFIGURE-OPTION-WITH-LIBURING"></a>`--with-liburing`
:   liburing을 사용하여 빌드하며, 비동기 I/O에 io_uring 지원을 활성화합니다.

    필요한 컴파일러 및 링커 옵션을 감지하기 위해 PostgreSQL은 `pkg-config`에 질의합니다.

    일반적이지 않은 위치에 있는 liburing 설치를 사용하려면 `pkg-config` 관련 환경 변수를 설정할 수 있습니다(해당 문서 참고).

<a id="CONFIGURE-OPTION-WITH-LIBXML"></a>`--with-libxml`
:   libxml2를 사용하여 빌드하며, SQL/XML 지원을 활성화합니다. 이 기능에는 Libxml2 버전 2.6.23 이상이 필요합니다.

    필요한 컴파일러 및 링커 옵션을 감지하기 위해, `pkg-config`가 설치되어 있고 libxml2를 알고 있다면 PostgreSQL은 `pkg-config`에 질의합니다. 그렇지 않으면 libxml2가 설치하는 `xml2-config` 프로그램을 찾은 경우 이를 사용합니다. `pkg-config`가 다중 아키텍처 설치를 더 잘 처리할 수 있으므로 `pkg-config` 사용을 우선합니다.

    일반적이지 않은 위치에 있는 libxml2 설치를 사용하려면 `pkg-config` 관련 환경 변수를 설정하거나(해당 문서 참고), 환경 변수 `XML2_CONFIG`가 그 libxml2 설치에 속한 `xml2-config` 프로그램을 가리키도록 설정하거나, `XML2_CFLAGS`와 `XML2_LIBS` 변수를 설정할 수 있습니다. (`pkg-config`가 설치되어 있다면, 그것이 판단한 libxml2의 위치를 재정의하려면 `XML2_CONFIG`를 설정하거나 `XML2_CFLAGS`와 `XML2_LIBS`를 모두 비어 있지 않은 문자열로 설정해야 합니다.)

<a id="CONFIGURE-OPTION-WITH-LIBXSLT"></a>`--with-libxslt`
:   libxslt를 사용하여 빌드하며, [xml2](https://www.postgresql.org/docs/19/xml2.html) 모듈이 XML의 XSL 변환을 수행할 수 있게 합니다. `--with-libxml`도 함께 지정해야 합니다.

<a id="CONFIGURE-OPTION-WITH-SEPGSQL"></a>`--with-selinux`
:   SElinux를 지원하도록 빌드하며, [sepgsql](https://www.postgresql.org/docs/19/sepgsql.html) 확장을 활성화합니다.

### 17.3.3.3. 기능 비활성화 {#CONFIGURE-OPTIONS-ANTI-FEATURES}

이 절에서 설명하는 옵션은 기본적으로 빌드되지만, 필요한 소프트웨어나 시스템 기능이 없는 경우 꺼야 할 수도 있는 특정 PostgreSQL 기능을 비활성화합니다. 꼭 필요한 경우가 아니라면 이 옵션을 사용하는 것은 권장하지 않습니다.

<a id="CONFIGURE-OPTION-WITHOUT-ICU"></a>`--without-icu`
:   ICU 라이브러리를 지원하지 않도록 빌드하며, ICU 콜레이션 기능([23.2절](collation.md) 참고)을 사용하지 않게 합니다.

<a id="CONFIGURE-OPTION-WITHOUT-READLINE"></a>`--without-readline`
:   Readline 라이브러리(그리고 libedit도)를 사용하지 않게 합니다. 이 옵션은 psql에서 명령줄 편집과 명령 기록을 비활성화합니다.

<a id="CONFIGURE-OPTION-WITH-LIBEDIT-PREFERRED"></a>`--with-libedit-preferred`
:   GPL 라이선스의 Readline 대신 BSD 라이선스의 libedit 라이브러리를 우선 사용합니다. 이 옵션은 두 라이브러리가 모두 설치된 경우에만 의미가 있습니다. 그 경우 기본적으로는 Readline을 사용합니다.

<a id="CONFIGURE-OPTION-WITHOUT-ZLIB"></a>`--without-zlib`
:   Zlib 라이브러리를 사용하지 않게 합니다. pg_dump와 pg_restore에서 압축된 아카이브를 지원하지 않게 됩니다.

### 17.3.3.4. 빌드 과정 세부 사항 {#CONFIGURE-OPTIONS-BUILD-PROCESS}

<a id="CONFIGURE-OPTION-WITH-INCLUDES"></a>`--with-includes=DIRECTORIES`
:   `DIRECTORIES`는 컴파일러가 헤더 파일을 검색하는 목록에 추가할 디렉터리를 콜론으로 구분한 목록입니다. 선택적 패키지(예: GNU Readline)가 비표준 위치에 설치되어 있다면 이 옵션을 사용해야 하며, 아마 해당하는 `--with-libraries` 옵션도 필요할 것입니다.

    예: `--with-includes=/opt/gnu/include:/usr/sup/include`.

<a id="CONFIGURE-OPTION-WITH-LIBRARIES"></a>`--with-libraries=DIRECTORIES`
:   `DIRECTORIES`는 라이브러리를 검색할 디렉터리를 콜론으로 구분한 목록입니다. 패키지가 비표준 위치에 설치되어 있다면 아마 이 옵션(그리고 해당하는 `--with-includes` 옵션)을 사용해야 할 것입니다.

    예: `--with-libraries=/opt/gnu/lib:/usr/sup/lib`.

<a id="CONFIGURE-OPTION-WITH-SYSTEM-TZDATA"></a>`--with-system-tzdata=DIRECTORY`
:   PostgreSQL에는 날짜 및 시간 연산에 필요한 자체 시간대 데이터베이스가 포함되어 있습니다. 이 시간대 데이터베이스는 사실 FreeBSD, Linux, Solaris 같은 많은 운영 체제가 제공하는 IANA 시간대 데이터베이스와 호환되므로, 다시 설치하는 것은 중복입니다. 이 옵션을 사용하면 PostgreSQL 소스 배포판에 포함된 것 대신 `DIRECTORY`에 있는 시스템 제공 시간대 데이터베이스를 사용합니다. `DIRECTORY`는 절대 경로로 지정해야 합니다. 일부 운영 체제에서는 `/usr/share/zoneinfo`가 유력한 디렉터리입니다. 설치 루틴은 일치하지 않거나 잘못된 시간대 데이터를 감지하지 않는다는 점에 유의하세요. 이 옵션을 사용한다면 회귀 테스트를 실행하여 지정한 시간대 데이터가 PostgreSQL에서 올바르게 작동하는지 확인하는 것이 좋습니다.

    이 옵션은 주로 대상 운영 체제를 잘 아는 바이너리 패키지 배포자를 위한 것입니다. 이 옵션의 주된 장점은 여러 지역의 일광 절약 시간 규칙 중 하나가 바뀔 때마다 PostgreSQL 패키지를 업그레이드하지 않아도 된다는 것입니다. 또 다른 장점은 설치 중에 시간대 데이터베이스 파일을 빌드할 필요가 없으므로 PostgreSQL을 더 간단하게 크로스 컴파일할 수 있다는 것입니다.

<a id="CONFIGURE-OPTION-WITH-EXTRA-VERSION"></a>`--with-extra-version=STRING`
:   PostgreSQL 버전 번호에 `STRING`을 덧붙입니다. 예를 들어 릴리스되지 않은 Git 스냅숏에서 빌드했거나 사용자 정의 패치가 포함된 바이너리를, `git describe` 식별자나 배포판 패키지 릴리스 번호 같은 추가 버전 문자열로 표시하는 데 사용할 수 있습니다.

<a id="CONFIGURE-OPTION-DISABLE-RPATH"></a>`--disable-rpath`
:   PostgreSQL의 실행 파일에 설치 라이브러리 디렉터리(`--libdir` 참고)에서 공유 라이브러리를 검색하라는 표시를 하지 않습니다. 대부분의 플랫폼에서 이 표시는 라이브러리 디렉터리의 절대 경로를 사용하므로, 나중에 설치를 재배치하면 도움이 되지 않습니다. 하지만 이 옵션을 사용하면 실행 파일이 공유 라이브러리를 찾을 다른 방법을 제공해야 합니다. 일반적으로 라이브러리 디렉터리를 검색하도록 운영 체제의 동적 링커를 구성해야 합니다. 자세한 내용은 [17.5.1절](install-post.md#INSTALL-POST-SHLIBS)을 참고하세요.

### 17.3.3.5. 기타 {#CONFIGURE-OPTIONS-MISC}

특히 테스트 빌드에서는 `--with-pgport`로 기본 포트 번호를 조정하는 일이 꽤 흔합니다. 이 절의 다른 옵션은 고급 사용자에게만 권장합니다.

<a id="CONFIGURE-OPTION-WITH-PGPORT"></a>`--with-pgport=NUMBER`
:   `NUMBER`를 서버와 클라이언트의 기본 포트 번호로 설정합니다. 기본값은 5432입니다. 포트는 나중에 언제든지 변경할 수 있지만, 여기서 지정하면 서버와 클라이언트 모두에 같은 기본값이 컴파일되므로 매우 편리할 수 있습니다. 보통 기본값이 아닌 값을 선택할 유일한 합당한 이유는 같은 머신에서 여러 PostgreSQL 서버를 실행하려는 경우입니다.

<a id="CONFIGURE-OPTION-WITH-KRB-SRVNAM"></a>`--with-krb-srvnam=NAME`
:   GSSAPI가 사용하는 Kerberos 서비스 주체의 기본 이름입니다. 기본값은 `postgres`입니다. Windows 환경용으로 빌드하는 경우가 아니라면 보통 이를 변경할 이유가 없으며, Windows 환경용으로 빌드하는 경우에는 대문자 `POSTGRES`로 설정해야 합니다.

<a id="CONFIGURE-OPTION-WITH-SEGSIZE"></a>`--with-segsize=SEGSIZE`
:   *세그먼트 크기*를 기가바이트 단위로 설정합니다. 큰 테이블은 여러 운영 체제 파일로 나뉘며, 각 파일의 크기는 세그먼트 크기와 같습니다. 이렇게 하면 많은 플랫폼에 존재하는 파일 크기 제한 문제를 피할 수 있습니다. 기본 세그먼트 크기인 1기가바이트는 지원되는 모든 플랫폼에서 안전합니다. 운영 체제가 "largefile"을 지원한다면(요즘은 대부분 지원합니다) 더 큰 세그먼트 크기를 사용할 수 있습니다. 매우 큰 테이블을 다룰 때 소비되는 파일 디스크립터 수를 줄이는 데 도움이 될 수 있습니다. 하지만 플랫폼과 사용하려는 파일 시스템이 지원하는 것보다 큰 값을 선택하지 않도록 주의하세요. tar처럼 함께 사용하려는 다른 도구도 사용 가능한 파일 크기에 제한을 둘 수 있습니다. 반드시 필요한 것은 아니지만 이 값은 2의 거듭제곱으로 하는 것을 권장합니다. 이 값을 변경하면 디스크상의 데이터베이스 호환성이 깨진다는 점에 유의하세요. 즉 `pg_upgrade`를 사용하여 세그먼트 크기가 다른 빌드로 업그레이드할 수 없습니다.

<a id="CONFIGURE-OPTION-WITH-BLOCKSIZE"></a>`--with-blocksize=BLOCKSIZE`
:   *블록 크기*를 킬로바이트 단위로 설정합니다. 이는 테이블 내의 저장 및 I/O 단위입니다. 기본값인 8킬로바이트는 대부분의 상황에 적합하지만, 특수한 경우에는 다른 값이 유용할 수 있습니다. 값은 1에서 32(킬로바이트) 사이의 2의 거듭제곱이어야 합니다. 이 값을 변경하면 디스크상의 데이터베이스 호환성이 깨진다는 점에 유의하세요. 즉 `pg_upgrade`를 사용하여 블록 크기가 다른 빌드로 업그레이드할 수 없습니다.

<a id="CONFIGURE-OPTION-WITH-WAL-BLOCKSIZE"></a>`--with-wal-blocksize=BLOCKSIZE`
:   *WAL 블록 크기*를 킬로바이트 단위로 설정합니다. 이는 WAL 로그 내의 저장 및 I/O 단위입니다. 기본값인 8킬로바이트는 대부분의 상황에 적합하지만, 특수한 경우에는 다른 값이 유용할 수 있습니다. 값은 1에서 64(킬로바이트) 사이의 2의 거듭제곱이어야 합니다. 이 값을 변경하면 디스크상의 데이터베이스 호환성이 깨진다는 점에 유의하세요. 즉 `pg_upgrade`를 사용하여 WAL 블록 크기가 다른 빌드로 업그레이드할 수 없습니다.

### 17.3.3.6. 개발자 옵션 {#CONFIGURE-OPTIONS-DEVEL}

이 절의 옵션은 대부분 PostgreSQL을 개발하거나 디버깅할 때만 관심을 가질 만한 것입니다. 운영 빌드에는 권장하지 않지만 `--enable-debug`는 예외로, 불운하게 버그를 만났을 때 자세한 버그 보고를 하는 데 유용할 수 있습니다. DTrace를 지원하는 플랫폼에서는 `--enable-dtrace`를 운영 환경에서 사용하는 것도 합리적일 수 있습니다.

서버 내부의 코드를 개발하는 데 사용할 설치를 빌드할 때는 적어도 `--enable-debug`와 `--enable-cassert` 옵션을 사용하는 것을 권장합니다.

<a id="CONFIGURE-OPTION-ENABLE-DEBUG"></a>`--enable-debug`
:   모든 프로그램과 라이브러리를 디버깅 심볼과 함께 컴파일합니다. 이렇게 하면 디버거에서 프로그램을 실행하여 문제를 분석할 수 있습니다. 설치된 실행 파일의 크기가 상당히 커지며, GCC가 아닌 컴파일러에서는 보통 컴파일러 최적화도 비활성화되어 속도가 느려집니다. 하지만 심볼이 있으면 발생할 수 있는 모든 문제를 처리하는 데 매우 도움이 됩니다. 현재 이 옵션은 GCC를 사용하는 경우에만 운영 설치에 권장합니다. 하지만 개발 작업을 하거나 베타 버전을 실행한다면 항상 켜 두어야 합니다.

<a id="CONFIGURE-OPTION-ENABLE-CASSERT"></a>`--enable-cassert`
:   서버에서 "일어날 수 없는" 여러 조건을 테스트하는 *어설션* 검사를 활성화합니다. 이는 코드 개발에는 매우 귀중하지만, 테스트로 인해 서버가 상당히 느려질 수 있습니다. 또한 테스트를 켠다고 해서 반드시 서버의 안정성이 높아지는 것은 아닙니다! 어설션 검사는 심각도에 따라 분류되어 있지 않으므로, 비교적 해롭지 않은 버그라도 어설션 실패를 유발하면 서버가 재시작됩니다. 이 옵션은 운영 용도로는 권장하지 않지만, 개발 작업이나 베타 버전을 실행할 때는 켜 두어야 합니다.

<a id="CONFIGURE-OPTION-ENABLE-TAP-TESTS"></a>`--enable-tap-tests`
:   Perl TAP 도구를 사용하는 테스트를 활성화합니다. Perl 설치와 Perl 모듈 `IPC::Run`이 필요합니다. 자세한 내용은 [31.4절](regress-tap.md)을 참고하세요.

<a id="CONFIGURE-OPTION-ENABLE-DEPEND"></a>`--enable-depend`
:   자동 의존성 추적을 활성화합니다. 이 옵션을 사용하면 헤더 파일이 변경될 때 영향을 받는 모든 오브젝트 파일이 다시 빌드되도록 makefile이 설정됩니다. 개발 작업을 할 때는 유용하지만, 한 번만 컴파일하고 설치할 생각이라면 낭비되는 오버헤드일 뿐입니다. 현재 이 옵션은 GCC에서만 작동합니다.

<a id="CONFIGURE-OPTION-ENABLE-COVERAGE"></a>`--enable-coverage`
:   GCC를 사용하면 모든 프로그램과 라이브러리가 코드 커버리지 테스트 계측과 함께 컴파일됩니다. 실행하면 빌드 디렉터리에 코드 커버리지 지표가 담긴 파일이 생성됩니다. 자세한 내용은 [31.5절](regress-coverage.md)을 참고하세요. 이 옵션은 GCC를 사용하여 개발 작업을 할 때만 사용하기 위한 것입니다.

<a id="CONFIGURE-OPTION-ENABLE-PROFILING"></a>`--enable-profiling`
:   GCC를 사용하면 모든 프로그램과 라이브러리가 프로파일링할 수 있도록 컴파일됩니다. 백엔드가 종료될 때 프로파일 데이터가 담긴 `gmon.out` 파일이 있는 하위 디렉터리가 만들어집니다. 이 옵션은 GCC를 사용하여 개발 작업을 할 때만 사용하기 위한 것입니다.

<a id="CONFIGURE-OPTION-ENABLE-DTRACE"></a>`--enable-dtrace`
:   동적 추적 도구 DTrace를 지원하도록 PostgreSQL을 컴파일합니다. 자세한 내용은 [27.5절](dynamic-trace.md)을 참고하세요.

    `dtrace` 프로그램을 가리키려면 환경 변수 `DTRACE`를 설정할 수 있습니다. `dtrace`는 보통 `/usr/sbin` 아래에 설치되고 이 디렉터리가 `PATH`에 없을 수 있으므로, 이 설정이 필요한 경우가 많습니다.

    `dtrace` 프로그램의 추가 명령줄 옵션은 환경 변수 `DTRACEFLAGS`로 지정할 수 있습니다. Solaris에서 64비트 바이너리에 DTrace 지원을 포함하려면 `DTRACEFLAGS="-64"`를 지정해야 합니다. 예를 들어 GCC 컴파일러를 사용하는 경우는 다음과 같습니다.

    ```text
    ./configure CC='gcc -m64' --enable-dtrace DTRACEFLAGS='-64' ...
    ```

<a id="CONFIGURE-OPTION-ENABLE-INJECTION-POINTS"></a>`--enable-injection-points`
:   서버에서 주입 지점(injection point)을 지원하도록 PostgreSQL을 컴파일합니다. 주입 지점을 사용하면 미리 정의된 코드 경로에서 사용자 정의 코드를 서버 내부에서 실행할 수 있습니다. 이는 테스트와, 동시성 시나리오를 통제된 방식으로 조사하는 데 도움이 됩니다. 이 옵션은 기본적으로 비활성화되어 있습니다. 자세한 내용은 [36.10.14절](xfunc-c.md#XFUNC-ADDIN-INJECTION-POINTS)을 참고하세요. 이 옵션은 개발자가 테스트할 때만 사용하기 위한 것입니다.

<a id="CONFIGURE-OPTION-WITH-SEGSIZE-BLOCKS"></a>`--with-segsize-blocks=SEGSIZE_BLOCKS`
:   릴레이션 세그먼트 크기를 블록 단위로 지정합니다. `--with-segsize`와 이 옵션을 모두 지정하면 이 옵션이 우선합니다. 이 옵션은 세그먼트 관련 코드를 테스트하려는 개발자만을 위한 것입니다.

## 17.3.4. `configure` 환경 변수 {#CONFIGURE-ENVVARS}

위에서 설명한 일반적인 명령줄 옵션 외에도 `configure`는 여러 환경 변수에 반응합니다. 환경 변수는 `configure` 명령줄에서 지정할 수 있습니다. 예를 들면 다음과 같습니다.

```text
./configure CC=/opt/bin/gcc CFLAGS='-O2 -pipe'
```

이렇게 사용하면 환경 변수는 명령줄 옵션과 거의 다르지 않습니다. 이런 변수를 미리 설정해 둘 수도 있습니다.

```text
export CC=/opt/bin/gcc
export CFLAGS='-O2 -pipe'
./configure
```

많은 프로그램의 구성 스크립트가 이 변수들에 비슷하게 반응하므로 이 방법이 편리할 수 있습니다.

이 환경 변수 중 가장 흔히 사용하는 것은 `CC`와 `CFLAGS`입니다. `configure`가 고르는 것과 다른 C 컴파일러를 선호한다면 `CC` 변수를 원하는 프로그램으로 설정할 수 있습니다. 기본적으로 `configure`는 `gcc`를 사용할 수 있으면 이를 고르고, 그렇지 않으면 플랫폼의 기본값(보통 `cc`)을 고릅니다. 마찬가지로 필요하면 `CFLAGS` 변수로 기본 컴파일러 플래그를 재정의할 수 있습니다.

이 방식으로 설정할 수 있는 중요한 변수의 목록은 다음과 같습니다.

<a id="CONFIGURE-ENVVARS-BISON"></a>`BISON`
:   Bison 프로그램

<a id="CONFIGURE-ENVVARS-CC"></a>`CC`
:   C 컴파일러

<a id="CONFIGURE-ENVVARS-CFLAGS"></a>`CFLAGS`
:   C 컴파일러에 전달할 옵션

<a id="CONFIGURE-ENVVARS-CLANG"></a>`CLANG`
:   `--with-llvm`으로 컴파일할 때 인라인을 위해 소스 코드를 처리하는 데 사용하는 `clang` 프로그램의 경로

<a id="CONFIGURE-ENVVARS-CPP"></a>`CPP`
:   C 전처리기

<a id="CONFIGURE-ENVVARS-CPPFLAGS"></a>`CPPFLAGS`
:   C 전처리기에 전달할 옵션

<a id="CONFIGURE-ENVVARS-CXX"></a>`CXX`
:   C++ 컴파일러

<a id="CONFIGURE-ENVVARS-CXXFLAGS"></a>`CXXFLAGS`
:   C++ 컴파일러에 전달할 옵션

<a id="CONFIGURE-ENVVARS-DTRACE"></a>`DTRACE`
:   `dtrace` 프로그램의 위치

<a id="CONFIGURE-ENVVARS-DTRACEFLAGS"></a>`DTRACEFLAGS`
:   `dtrace` 프로그램에 전달할 옵션

<a id="CONFIGURE-ENVVARS-FLEX"></a>`FLEX`
:   Flex 프로그램

<a id="CONFIGURE-ENVVARS-LDFLAGS"></a>`LDFLAGS`
:   실행 파일이나 공유 라이브러리를 링크할 때 사용할 옵션

<a id="CONFIGURE-ENVVARS-LDFLAGS-EX"></a>`LDFLAGS_EX`
:   실행 파일을 링크할 때만 사용할 추가 옵션

<a id="CONFIGURE-ENVVARS-LDFLAGS-SL"></a>`LDFLAGS_SL`
:   공유 라이브러리를 링크할 때만 사용할 추가 옵션

<a id="CONFIGURE-ENVVARS-LLVM-CONFIG"></a>`LLVM_CONFIG`
:   LLVM 설치를 찾는 데 사용하는 `llvm-config` 프로그램

<a id="CONFIGURE-ENVVARS-MSGFMT"></a>`MSGFMT`
:   NLS에 사용하는 `msgfmt` 프로그램

<a id="CONFIGURE-ENVVARS-PERL"></a>`PERL`
:   Perl 인터프리터 프로그램입니다. PL/Perl을 빌드하기 위한 의존성을 결정하는 데 사용합니다. 기본값은 `perl`입니다.

<a id="CONFIGURE-ENVVARS-PYTHON"></a>`PYTHON`
:   Python 인터프리터 프로그램입니다. PL/Python을 빌드하기 위한 의존성을 결정하는 데 사용합니다. 설정하지 않으면 다음 순서로 찾아봅니다. `python3 python`

<a id="CONFIGURE-ENVVARS-TCLSH"></a>`TCLSH`
:   Tcl 인터프리터 프로그램입니다. PL/Tcl을 빌드하기 위한 의존성을 결정하는 데 사용합니다. 설정하지 않으면 다음 순서로 찾아봅니다. `tclsh tcl tclsh8.6 tclsh86 tclsh8.5 tclsh85 tclsh8.4 tclsh84`

<a id="CONFIGURE-ENVVARS-XML2-CONFIG"></a>`XML2_CONFIG`
:   libxml2 설치를 찾는 데 사용하는 `xml2-config` 프로그램

때로는 `configure`가 선택한 집합에 컴파일러 플래그를 나중에 추가하는 것이 유용합니다. 중요한 예로, gcc의 `-Werror` 옵션은 `configure`에 전달하는 `CFLAGS`에 포함할 수 없습니다. `configure`의 내장 테스트가 많이 깨지기 때문입니다. 이런 플래그를 추가하려면 `make`를 실행할 때 `COPT` 환경 변수에 포함하세요. `COPT`의 내용은 `configure`가 설정한 `CFLAGS`, `CXXFLAGS`, `LDFLAGS` 옵션에 추가됩니다. 예를 들어 다음과 같이 할 수 있습니다.

```text
make COPT='-Werror'
```

또는

```text
export COPT='-Werror'
make
```

!!! note "Note"

    GCC를 사용한다면 최소한 `-O1` 최적화 수준으로 빌드하는 것이 가장 좋습니다. 최적화를 사용하지 않으면(`-O0`) 몇 가지 중요한 컴파일러 경고(예: 초기화되지 않은 변수 사용)가 비활성화되기 때문입니다. 하지만 0이 아닌 최적화 수준에서는 컴파일된 코드를 한 단계씩 실행할 때 보통 소스 코드 줄과 일대일로 대응하지 않으므로 디버깅이 복잡해질 수 있습니다. 최적화된 코드를 디버깅하다가 혼란스러워지면 관심 있는 특정 파일을 `-O0`으로 다시 컴파일하세요. 쉬운 방법은 make에 옵션을 전달하는 것입니다. `make PROFILE=-O0 file.o`

    `COPT`와 `PROFILE` 환경 변수는 사실 PostgreSQL makefile에서 똑같이 처리됩니다. 어느 것을 사용할지는 취향의 문제이지만, 개발자 사이에서는 일회성 플래그 조정에는 `PROFILE`을 사용하고 `COPT`는 항상 설정해 두는 습관이 흔합니다.
