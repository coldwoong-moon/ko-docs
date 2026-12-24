<!-- 원문: https://www.postgresql.org/docs/19/install-meson.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 17.4. Meson을 사용한 빌드 및 설치 {#INSTALL-MESON}

## 17.4.1. 요약 {#INSTALL-SHORT-MESON}

```text
meson setup build --prefix=/usr/local/pgsql
cd build
ninja
su
ninja install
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

## 17.4.2. 설치 절차 {#INSTALL-PROCEDURE-MESON}

1.  <a id="MESON-CONFIGURE"></a>설치 절차의 첫 단계는 시스템에 맞게 빌드 트리를 구성하고 원하는 옵션을 선택하는 것입니다. 빌드 디렉터리를 만들고 구성하려면 `meson setup` 명령으로 시작하면 됩니다.

    ```text
    meson setup build
    ```

    setup 명령은 `builddir`과 `srcdir` 인수를 받습니다. `srcdir`을 지정하지 않으면 Meson은 현재 디렉터리와 `meson.build`의 위치를 바탕으로 `srcdir`을 추론합니다. `builddir`은 필수입니다.

    `meson setup`을 실행하면 빌드 구성 파일을 로드하고 빌드 디렉터리를 설정합니다. 추가로 여러 빌드 옵션을 Meson에 전달할 수도 있습니다. 흔히 사용하는 옵션 몇 가지는 이어지는 절에서 언급합니다. 예를 들면 다음과 같습니다.

    ```bash
    # configure with a different installation prefix
    meson setup build --prefix=/home/user/pg-install

    # configure to generate a debug build
    meson setup build --buildtype=debug

    # configure to build with OpenSSL support
    meson setup build -Dssl=openssl
    ```

    빌드 디렉터리 설정은 한 번만 하면 되는 단계입니다. 새로 빌드하기 전에 다시 구성하려면 간단히 `meson configure` 명령을 사용하면 됩니다.

    ```text
    meson configure -Dcassert=true
    ```

    `meson configure`에서 흔히 사용하는 명령줄 옵션은 [17.4.3절](#MESON-OPTIONS)에서 설명합니다.

2.  <a id="MESON-BUILD"></a>기본적으로 Meson은 [Ninja](https://ninja-build.org/) 빌드 도구를 사용합니다. Meson을 사용하여 소스에서 PostgreSQL을 빌드하려면 빌드 디렉터리에서 간단히 `ninja` 명령을 사용하면 됩니다.

    ```text
    ninja
    ```

    Ninja는 컴퓨터의 CPU 수를 자동으로 감지하고 그에 맞게 병렬로 실행합니다. 명령줄 인수 `-j`로 사용할 병렬 프로세스 수를 재정의할 수 있습니다.

    처음 구성 단계를 마친 후에는 컴파일하기 위해 입력해야 하는 명령이 `ninja`뿐이라는 점을 알아 두세요. 소스 트리를 어떻게 변경하든(완전히 새로운 위치로 옮기는 경우는 제외) Meson이 변경을 감지하고 그에 맞게 스스로를 다시 생성합니다. 빌드 디렉터리가 여러 개일 때 특히 편리합니다. 흔히 그중 하나는 개발에 사용하고("debug" 빌드) 다른 것은 가끔씩만 사용합니다(예: "정적 분석" 빌드). 해당 디렉터리로 cd하여 Ninja를 실행하기만 하면 어떤 구성이든 빌드할 수 있습니다.

    ninja가 아닌 백엔드로 빌드하려면 configure에 `--backend` 옵션을 사용하여 원하는 것을 선택한 다음 `meson compile`로 빌드할 수 있습니다. 이런 백엔드와 ninja에 제공할 수 있는 다른 인수에 대해 자세히 알아보려면 [Meson 문서](https://mesonbuild.com/Running-Meson.html#building-from-the-source)를 참고하세요.

3.  새로 빌드한 서버를 설치하기 전에 테스트하고 싶다면 이 시점에 회귀 테스트를 실행할 수 있습니다. 회귀 테스트는 PostgreSQL이 개발자가 예상한 방식대로 현재 머신에서 실행되는지 확인하는 테스트 스위트입니다. 다음을 입력합니다.

    ```text
    meson test
    ```

    (root로는 작동하지 않습니다. 권한이 없는 사용자로 실행하세요.) 테스트 결과를 해석하는 방법에 대한 자세한 내용은 [31장](regress.md)을 참고하세요. 나중에 언제든지 같은 명령을 실행하여 이 테스트를 반복할 수 있습니다.

    실행 중인 postgres 인스턴스에 대해 pg_regress와 pg_isolation_regress 테스트를 실행하려면 `meson test`의 인수로 `--setup running`을 지정하세요.

4.  <a id="MESON-INSTALL"></a>

    !!! note "Note"

        기존 시스템을 업그레이드하는 경우에는 클러스터 업그레이드 방법을 안내하는 [18.6절](upgrading.md)을 반드시 읽으세요.

    PostgreSQL이 빌드되면 간단히 `ninja install` 명령을 실행하여 설치할 수 있습니다.

    ```text
    ninja install
    ```

    그러면 [1](#MESON-CONFIGURE)단계에서 지정한 디렉터리에 파일이 설치됩니다. 해당 영역에 쓸 수 있는 적절한 권한이 있는지 확인하세요. 이 단계는 root로 수행해야 할 수도 있습니다. 또는 대상 디렉터리를 미리 만들고 적절한 권한을 부여해 둘 수도 있습니다. 표준 설치는 클라이언트 애플리케이션 개발에 필요한 모든 헤더 파일뿐만 아니라, C로 작성하는 사용자 정의 함수나 데이터 타입 같은 서버 측 프로그램 개발에 필요한 모든 헤더 파일도 제공합니다.

    대부분의 경우 `ninja install`이면 되지만, 더 많은 옵션(예: 추가 출력을 억제하는 `--quiet`)을 사용하려면 `meson install`을 대신 사용할 수도 있습니다. [meson install](https://mesonbuild.com/Commands.html#install)과 그 옵션에 대한 자세한 내용은 Meson 문서에서 확인할 수 있습니다.

**제거:** 설치를 되돌리려면 `ninja uninstall` 명령을 사용할 수 있습니다.

**정리:** 설치한 후 `ninja clean` 명령으로 소스 트리에서 빌드된 파일을 제거하여 디스크 공간을 확보할 수 있습니다.

## 17.4.3. `meson setup` 옵션 {#MESON-OPTIONS}

`meson setup`의 명령줄 옵션은 아래에서 설명합니다. 이 목록은 전체 목록이 아닙니다(전체 목록은 `meson configure --help`로 확인하세요). 여기서 다루지 않는 옵션은 고급 사용 사례를 위한 것으로, 표준 [Meson 문서](https://mesonbuild.com/Commands.html#configure)에 설명되어 있습니다. 이 인수들은 `meson setup`에도 사용할 수 있습니다.

### 17.4.3.1. 설치 위치 {#MESON-OPTIONS-LOCATIONS}

이 옵션들은 `ninja install`(또는 `meson install`)이 파일을 둘 위치를 제어합니다. 대부분의 경우 `--prefix` 옵션(예제는 [17.4.1절](#INSTALL-SHORT-MESON))이면 충분합니다. 특별한 요구가 있다면 이 절에서 설명하는 다른 옵션으로 설치 하위 디렉터리를 사용자 정의할 수 있습니다. 다만 여러 하위 디렉터리의 상대 위치를 변경하면 설치를 재배치할 수 없게 될 수 있다는 점에 주의하세요. 즉 설치 후에 옮길 수 없게 됩니다. (`man`과 `doc` 위치는 이 제한의 영향을 받지 않습니다.) 재배치 가능한 설치를 원한다면 나중에 설명하는 `-Drpath=false` 옵션을 사용하는 것이 좋을 수 있습니다.

<a id="CONFIGURE-PREFIX-MESON"></a>`--prefix=PREFIX`
:   모든 파일을 `/usr/local/pgsql`(Unix 기반 시스템) 또는 `current drive letter:/usr/local/pgsql`(Windows) 대신 `PREFIX` 디렉터리 아래에 설치합니다. 실제 파일은 여러 하위 디렉터리에 설치되며, `PREFIX` 디렉터리에 직접 설치되는 파일은 없습니다.

<a id="CONFIGURE-BINDIR-MESON"></a>`--bindir=DIRECTORY`
:   실행 프로그램의 디렉터리를 지정합니다. 기본값은 `PREFIX/bin`입니다.

<a id="CONFIGURE-SYSCONFDIR-MESON"></a>`--sysconfdir=DIRECTORY`
:   여러 구성 파일의 디렉터리를 설정합니다. 기본값은 `PREFIX/etc`입니다.

<a id="CONFIGURE-LIBDIR-MESON"></a>`--libdir=DIRECTORY`
:   라이브러리와 동적으로 로드할 수 있는 모듈을 설치할 위치를 설정합니다. 기본값은 `PREFIX/lib`입니다.

<a id="CONFIGURE-INCLUDEDIR-MESON"></a>`--includedir=DIRECTORY`
:   C 및 C++ 헤더 파일을 설치할 디렉터리를 설정합니다. 기본값은 `PREFIX/include`입니다.

<a id="CONFIGURE-DATADIR-MESON"></a>`--datadir=DIRECTORY`
:   설치된 프로그램이 사용하는 읽기 전용 데이터 파일의 디렉터리를 설정합니다. 기본값은 `PREFIX/share`입니다. 데이터베이스 파일이 놓일 위치와는 아무 관련이 없다는 점에 유의하세요.

<a id="CONFIGURE-LOCALEDIR-MESON"></a>`--localedir=DIRECTORY`
:   로캘 데이터, 특히 메시지 번역 카탈로그 파일을 설치할 디렉터리를 설정합니다. 기본값은 `DATADIR/locale`입니다.

<a id="CONFIGURE-MANDIR-MESON"></a>`--mandir=DIRECTORY`
:   PostgreSQL에 포함된 man 페이지는 이 디렉터리 아래의 해당 `manx` 하위 디렉터리에 설치됩니다. 기본값은 `DATADIR/man`입니다.

!!! note "Note"

    시스템의 나머지 네임스페이스를 방해하지 않으면서 PostgreSQL을 공유 설치 위치(예: `/usr/local/include`)에 설치할 수 있도록 세심하게 처리했습니다. 먼저, 완전히 확장된 디렉터리 이름에 이미 문자열 "`postgres`"나 "`pgsql`"이 포함되어 있지 않다면 `datadir`, `sysconfdir`, `docdir`에 문자열 "`/postgresql`"이 자동으로 붙습니다. 예를 들어 접두사로 `/usr/local`을 선택하면 문서는 `/usr/local/doc/postgresql`에 설치되지만, 접두사가 `/opt/postgres`이면 `/opt/postgres/doc`에 설치됩니다. 클라이언트 인터페이스의 공개 C 헤더 파일은 `includedir`에 설치되며 네임스페이스를 어지럽히지 않습니다. 내부 헤더 파일과 서버 헤더 파일은 `includedir` 아래의 비공개 디렉터리에 설치됩니다. 각 인터페이스의 헤더 파일에 접근하는 방법은 해당 인터페이스의 문서를 참고하세요. 마지막으로, 해당하는 경우 동적으로 로드할 수 있는 모듈을 위한 비공개 하위 디렉터리도 `libdir` 아래에 만들어집니다.

### 17.4.3.2. PostgreSQL 기능 {#MESON-OPTIONS-FEATURES}

이 절에서 설명하는 옵션은 여러 선택적 PostgreSQL 기능을 빌드하도록 활성화합니다. 대부분은 [17.1절](install-requirements.md)에서 설명하는 추가 소프트웨어가 필요하며, 필요한 소프트웨어가 발견되면 자동으로 활성화됩니다. 이 기능들을 직접 `enabled`로 설정하여 필수로 만들거나 `disabled`로 설정하여 빌드하지 않게 함으로써 이 동작을 변경할 수 있습니다.

PostgreSQL 전용 옵션을 지정하려면 옵션 이름 앞에 `-D`를 붙여야 합니다.

<a id="CONFIGURE-WITH-NLS-MESON"></a>`-Dnls={ auto | enabled | disabled }`
:   NLS(Native Language Support), 즉 프로그램의 메시지를 영어가 아닌 언어로 표시하는 기능을 활성화하거나 비활성화합니다. 기본값은 auto이며, Gettext API의 구현이 발견되면 자동으로 활성화됩니다.

<a id="CONFIGURE-WITH-PLPERL-MESON"></a>`-Dplperl={ auto | enabled | disabled }`
:   PL/Perl 서버 측 언어를 빌드합니다. 기본값은 auto입니다.

<a id="CONFIGURE-WITH-PLPYTHON-MESON"></a>`-Dplpython={ auto | enabled | disabled }`
:   PL/Python 서버 측 언어를 빌드합니다. 기본값은 auto입니다.

<a id="CONFIGURE-WITH-PLTCL-MESON"></a>`-Dpltcl={ auto | enabled | disabled }`
:   PL/Tcl 서버 측 언어를 빌드합니다. 기본값은 auto입니다.

<a id="CONFIGURE-WITH-TCL-VERSION-MESON"></a>`-Dtcl_version=TCL_VERSION`
:   PL/Tcl을 빌드할 때 사용할 Tcl 버전을 지정합니다.

<a id="CONFIGURE-WITH-ICU-MESON"></a>`-Dicu={ auto | enabled | disabled }`
:   ICU 라이브러리를 지원하도록 빌드하며, ICU 콜레이션 기능([23.2절](collation.md) 참고)을 사용할 수 있게 합니다. 기본값은 auto이며 ICU4C 패키지가 설치되어 있어야 합니다. 현재 필요한 ICU4C의 최소 버전은 4.2입니다.

<a id="CONFIGURE-WITH-LLVM-MESON"></a>`-Dllvm={ auto | enabled | disabled }`
:   LLVM 기반 JIT 컴파일([30장](jit.md) 참고)을 지원하도록 빌드합니다. LLVM 라이브러리가 설치되어 있어야 합니다. 현재 필요한 LLVM의 최소 버전은 14입니다. 기본적으로 비활성화되어 있습니다.

    필요한 컴파일 옵션을 찾는 데 `llvm-config`를 사용합니다. `PATH`에서 `llvm-config`를 검색하고, 이어서 지원되는 모든 버전에 대해 `llvm-config-$version`을 검색합니다. 이렇게 해서 원하는 프로그램을 찾을 수 없다면 `LLVM_CONFIG`로 올바른 `llvm-config`의 경로를 지정하세요.

<a id="CONFIGURE-WITH-LZ4-MESON"></a>`-Dlz4={ auto | enabled | disabled }`
:   LZ4 압축을 지원하도록 빌드합니다. 기본값은 auto입니다.

<a id="CONFIGURE-WITH-ZSTD-MESON"></a>`-Dzstd={ auto | enabled | disabled }`
:   Zstandard 압축을 지원하도록 빌드합니다. 기본값은 auto입니다.

<a id="CONFIGURE-WITH-SSL-MESON"></a>`-Dssl={ auto | LIBRARY }`
:   SSL(암호화된) 연결을 지원하도록 빌드합니다. 지원되는 `LIBRARY`는 `openssl`뿐입니다. OpenSSL 패키지가 설치되어 있어야 합니다. 이 옵션으로 빌드하면 진행하기 전에 필요한 헤더 파일과 라이브러리를 검사하여 OpenSSL 설치가 충분한지 확인합니다. 이 옵션의 기본값은 auto입니다.

<a id="CONFIGURE-WITH-GSSAPI-MESON"></a>`-Dgssapi={ auto | enabled | disabled }`
:   GSSAPI 인증을 지원하도록 빌드합니다. GSSAPI를 사용하려면 MIT Kerberos가 설치되어 있어야 합니다. 많은 시스템에서 GSSAPI 시스템(MIT Kerberos 설치의 일부)은 기본적으로 검색되는 위치(예: `/usr/include`, `/usr/lib`)에 설치되어 있지 않습니다. 그런 경우 PostgreSQL은 필요한 컴파일러 및 링커 옵션을 감지하기 위해 `pkg-config`에 질의합니다. 기본값은 auto입니다. `meson configure`는 진행하기 전에 필요한 헤더 파일과 라이브러리를 검사하여 GSSAPI 설치가 충분한지 확인합니다.

<a id="CONFIGURE-WITH-LDAP-MESON"></a>`-Dldap={ auto | enabled | disabled }`
:   인증과 연결 매개변수 조회에 LDAP를 지원하도록 빌드합니다(자세한 내용은 [32.18절](https://www.postgresql.org/docs/19/libpq-ldap.html)과 [20.10절](auth-ldap.md) 참고). Unix에서는 OpenLDAP 패키지가 설치되어 있어야 합니다. Windows에서는 기본 WinLDAP 라이브러리를 사용합니다. 기본값은 auto입니다. `meson configure`는 진행하기 전에 필요한 헤더 파일과 라이브러리를 검사하여 OpenLDAP 설치가 충분한지 확인합니다.

<a id="CONFIGURE-WITH-PAM-MESON"></a>`-Dpam={ auto | enabled | disabled }`
:   PAM(Pluggable Authentication Modules)을 지원하도록 빌드합니다. 기본값은 auto입니다.

<a id="CONFIGURE-WITH-BSD-AUTH-MESON"></a>`-Dbsd_auth={ auto | enabled | disabled }`
:   BSD 인증을 지원하도록 빌드합니다. (BSD 인증 프레임워크는 현재 OpenBSD에서만 사용할 수 있습니다.) 기본값은 auto입니다.

<a id="CONFIGURE-WITH-SYSTEMD-MESON"></a>`-Dsystemd={ auto | enabled | disabled }`
:   systemd 서비스 알림을 지원하도록 빌드합니다. 서버를 systemd로 시작하는 경우 통합이 개선되지만 그 외에는 영향이 없습니다. 자세한 내용은 [18.3절](server-start.md)을 참고하세요. 기본값은 auto입니다. 이 옵션을 사용하려면 libsystemd와 관련 헤더 파일이 설치되어 있어야 합니다.

<a id="CONFIGURE-WITH-BONJOUR-MESON"></a>`-Dbonjour={ auto | enabled | disabled }`
:   Bonjour 자동 서비스 검색을 지원하도록 빌드합니다. 기본값은 auto이며 운영 체제에서 Bonjour를 지원해야 합니다. macOS에서 권장합니다.

<a id="CONFIGURE-WITH-UUID-MESON"></a>`-Duuid=LIBRARY`
:   지정한 UUID 라이브러리를 사용하여 [uuid-ossp](uuid-ossp.md) 모듈(UUID를 생성하는 함수를 제공)을 빌드합니다. `LIBRARY`는 다음 중 하나여야 합니다.

    -   `none`: uuid 모듈을 빌드하지 않습니다. 이것이 기본값입니다.

    -   `bsd`: FreeBSD와 일부 다른 BSD 파생 시스템에 있는 UUID 함수를 사용합니다.

    -   `e2fs`: `e2fsprogs` 프로젝트가 만든 UUID 라이브러리를 사용합니다. 이 라이브러리는 대부분의 Linux 시스템과 macOS에 있으며, 다른 플랫폼용으로도 구할 수 있습니다.

    -   `ossp`: [OSSP UUID 라이브러리](http://www.ossp.org/pkg/lib/uuid/)를 사용합니다.

<a id="CONFIGURE-WITH-LIBCURL-MESON"></a>`-Dlibcurl={ auto | enabled | disabled }`
:   OAuth 2.0 클라이언트 흐름을 위해 libcurl을 지원하도록 빌드합니다. 이 기능에는 Libcurl 버전 7.61.0 이상이 필요합니다. 이 옵션으로 빌드하면 진행하기 전에 필요한 헤더 파일과 라이브러리를 검사하여 Curl 설치가 충분한지 확인합니다. 이 옵션의 기본값은 auto입니다.

<a id="CONFIGURE-WITH-LIBURING-MESON"></a>`-Dliburing={ auto | enabled | disabled }`
:   liburing을 사용하여 빌드하며, 비동기 I/O에 io_uring 지원을 활성화합니다. 기본값은 auto입니다.

    일반적이지 않은 위치에 있는 liburing 설치를 사용하려면 `pkg-config` 관련 환경 변수를 설정할 수 있습니다(해당 문서 참고).

<a id="CONFIGURE-WITH-LIBNUMA-MESON"></a>`-Dlibnuma={ auto | enabled | disabled }`
:   기본적인 NUMA 지원을 위해 libnuma를 지원하도록 빌드합니다. libnuma 라이브러리가 구현된 플랫폼에서만 지원됩니다. 이 옵션의 기본값은 auto입니다.

<a id="CONFIGURE-WITH-LIBXML-MESON"></a>`-Dlibxml={ auto | enabled | disabled }`
:   libxml2를 사용하여 빌드하며, SQL/XML 지원을 활성화합니다. 기본값은 auto입니다. 이 기능에는 Libxml2 버전 2.6.23 이상이 필요합니다.

    일반적이지 않은 위치에 있는 libxml2 설치를 사용하려면 `pkg-config` 관련 환경 변수를 설정할 수 있습니다(해당 문서 참고).

<a id="CONFIGURE-WITH-LIBXSLT-MESON"></a>`-Dlibxslt={ auto | enabled | disabled }`
:   libxslt를 사용하여 빌드하며, [xml2](https://www.postgresql.org/docs/19/xml2.html) 모듈이 XML의 XSL 변환을 수행할 수 있게 합니다. `-Dlibxml`도 함께 지정해야 합니다. 기본값은 auto입니다.

<a id="CONFIGURE-WITH-SEPGSQL-MESON"></a>`-Dselinux={ auto | enabled | disabled }`
:   SElinux를 지원하도록 빌드하며, [sepgsql](https://www.postgresql.org/docs/19/sepgsql.html) 확장을 활성화합니다. 기본값은 auto입니다.

### 17.4.3.3. 기능 비활성화 {#MESON-OPTIONS-ANTI-FEATURES}

<a id="CONFIGURE-READLINE-MESON"></a>`-Dreadline={ auto | enabled | disabled }`
:   Readline 라이브러리(그리고 libedit도)를 사용할 수 있게 합니다. 이 옵션의 기본값은 auto이며, psql에서 명령줄 편집과 명령 기록을 활성화하므로 사용을 강력히 권장합니다.

<a id="CONFIGURE-LIBEDIT-PREFERRED-MESON"></a>`-Dlibedit_preferred={ true | false }`
:   true로 설정하면 GPL 라이선스의 Readline 대신 BSD 라이선스의 libedit 라이브러리를 우선 사용합니다. 이 옵션은 두 라이브러리가 모두 설치된 경우에만 의미가 있습니다. 기본값은 false, 즉 Readline을 사용하는 것입니다.

<a id="CONFIGURE-ZLIB-MESON"></a>`-Dzlib={ auto | enabled | disabled }`
:   Zlib 라이브러리를 사용할 수 있게 합니다. 기본값은 auto이며, pg_dump, pg_restore, pg_basebackup에서 압축된 아카이브 지원을 활성화하므로 사용을 권장합니다.

### 17.4.3.4. 빌드 과정 세부 사항 {#MESON-OPTIONS-BUILD-PROCESS}

<a id="CONFIGURE-AUTO-FEATURES-MESON"></a>`--auto-features={ auto | enabled | disabled }`
:   이 옵션을 설정하면 모든 "auto" 기능(필요한 소프트웨어가 발견되면 자동으로 활성화되는 기능)의 값을 재정의할 수 있습니다. 각 기능을 직접 설정하지 않고 모든 "선택적" 기능을 한꺼번에 비활성화하거나 활성화하려는 경우 유용할 수 있습니다. 이 매개변수의 기본값은 auto입니다.

<a id="CONFIGURE-BACKEND-MESON"></a>`--backend=BACKEND`
:   Meson이 사용하는 기본 백엔드는 ninja이며 대부분의 사용 사례에는 이것으로 충분합니다. 하지만 Visual Studio와 완전히 통합하고 싶다면 `BACKEND`를 `vs`로 설정할 수 있습니다.

<a id="CONFIGURE-C-ARGS-MESON"></a>`-Dc_args=OPTIONS`
:   이 옵션은 C 컴파일러에 추가 옵션을 전달하는 데 사용할 수 있습니다.

<a id="CONFIGURE-C-LINK-ARGS-MESON"></a>`-Dc_link_args=OPTIONS`
:   이 옵션은 C 링커에 추가 옵션을 전달하는 데 사용할 수 있습니다.

<a id="CONFIGURE-DEFAULT-LIBRARY-MESON"></a>`-Ddefault_library={ both | shared }`
:   이 옵션은 공유 라이브러리와 정적 라이브러리를 모두 빌드할지(기본값), 공유 라이브러리만 빌드할지 선택합니다. (정적 라이브러리만 빌드하는 세 번째 변형은 현재 지원하지 않습니다.)

<a id="CONFIGURE-EXTRA-INCLUDE-DIRS-MESON"></a>`-Dextra_include_dirs=DIRECTORIES`
:   `DIRECTORIES`는 컴파일러가 헤더 파일을 검색하는 목록에 추가할 디렉터리를 쉼표로 구분한 목록입니다. 선택적 패키지(예: GNU Readline)가 비표준 위치에 설치되어 있다면 이 옵션을 사용해야 하며, 아마 해당하는 `-Dextra_lib_dirs` 옵션도 필요할 것입니다.

    예: `-Dextra_include_dirs=/opt/gnu/include,/usr/sup/include`.

<a id="CONFIGURE-EXTRA-LIB-DIRS-MESON"></a>`-Dextra_lib_dirs=DIRECTORIES`
:   `DIRECTORIES`는 라이브러리를 검색할 디렉터리를 쉼표로 구분한 목록입니다. 패키지가 비표준 위치에 설치되어 있다면 아마 이 옵션(그리고 해당하는 `-Dextra_include_dirs` 옵션)을 사용해야 할 것입니다.

    예: `-Dextra_lib_dirs=/opt/gnu/lib,/usr/sup/lib`.

<a id="CONFIGURE-SYSTEM-TZDATA-MESON"></a>`-Dsystem_tzdata=DIRECTORY`
:   PostgreSQL에는 날짜 및 시간 연산에 필요한 자체 시간대 데이터베이스가 포함되어 있습니다. 이 시간대 데이터베이스는 사실 FreeBSD, Linux, Solaris 같은 많은 운영 체제가 제공하는 IANA 시간대 데이터베이스와 호환되므로, 다시 설치하는 것은 중복입니다. 이 옵션을 사용하면 PostgreSQL 소스 배포판에 포함된 것 대신 `DIRECTORY`에 있는 시스템 제공 시간대 데이터베이스를 사용합니다. `DIRECTORY`는 절대 경로로 지정해야 합니다. 일부 운영 체제에서는 `/usr/share/zoneinfo`가 유력한 디렉터리입니다. 설치 루틴은 일치하지 않거나 잘못된 시간대 데이터를 감지하지 않는다는 점에 유의하세요. 이 옵션을 사용한다면 회귀 테스트를 실행하여 지정한 시간대 데이터가 PostgreSQL에서 올바르게 작동하는지 확인하는 것이 좋습니다.

    이 옵션은 주로 대상 운영 체제를 잘 아는 바이너리 패키지 배포자를 위한 것입니다. 이 옵션의 주된 장점은 여러 지역의 일광 절약 시간 규칙 중 하나가 바뀔 때마다 PostgreSQL 패키지를 업그레이드하지 않아도 된다는 것입니다. 또 다른 장점은 설치 중에 시간대 데이터베이스 파일을 빌드할 필요가 없으므로 PostgreSQL을 더 간단하게 크로스 컴파일할 수 있다는 것입니다.

<a id="CONFIGURE-EXTRA-VERSION-MESON"></a>`-Dextra_version=STRING`
:   PostgreSQL 버전 번호에 `STRING`을 덧붙입니다. 예를 들어 릴리스되지 않은 Git 스냅숏에서 빌드했거나 사용자 정의 패치가 포함된 바이너리를, `git describe` 식별자나 배포판 패키지 릴리스 번호 같은 추가 버전 문자열로 표시하는 데 사용할 수 있습니다.

<a id="CONFIGURE-RPATH-MESON"></a>`-Drpath={ true | false }`
:   이 옵션은 기본적으로 true로 설정됩니다. false로 설정하면 PostgreSQL의 실행 파일에 설치 라이브러리 디렉터리(`--libdir` 참고)에서 공유 라이브러리를 검색하라는 표시를 하지 않습니다. 대부분의 플랫폼에서 이 표시는 라이브러리 디렉터리의 절대 경로를 사용하므로, 나중에 설치를 재배치하면 도움이 되지 않습니다. 하지만 그렇게 하면 실행 파일이 공유 라이브러리를 찾을 다른 방법을 제공해야 합니다. 일반적으로 라이브러리 디렉터리를 검색하도록 운영 체제의 동적 링커를 구성해야 합니다. 자세한 내용은 [17.5.1절](install-post.md#INSTALL-POST-SHLIBS)을 참고하세요.

<a id="CONFIGURE-BINARY-NAME-MESON"></a>`-DBINARY_NAME=PATH`
:   PostgreSQL을 빌드하는 데 필요한 프로그램(선택적 플래그가 있든 없든)이 비표준 경로에 있다면 `meson configure`에 직접 지정할 수 있습니다. 이 기능이 지원되는 프로그램의 전체 목록은 `meson configure`를 실행하여 확인할 수 있습니다. 예를 들면 다음과 같습니다.

    ```text
    meson configure -DBISON=PATH_TO_BISON
    ```

### 17.4.3.5. 문서 {#MESON-OPTIONS-DOCS}

문서를 빌드하는 데 필요한 도구는 [J.2절](https://www.postgresql.org/docs/19/docguide-toolsets.html)을 참고하세요.

<a id="CONFIGURE-DOCS-MESON"></a>`-Ddocs={ auto | enabled | disabled }`
:   HTML과 man 형식의 문서를 빌드하도록 활성화합니다. 기본값은 auto입니다.

<a id="CONFIGURE-DOCS-PDF-MESON"></a>`-Ddocs_pdf={ auto | enabled | disabled }`
:   PDF 형식의 문서를 빌드하도록 활성화합니다. 기본값은 auto입니다.

<a id="CONFIGURE-DOCS-HTML-STYLE"></a>`-Ddocs_html_style={ simple | website }`
:   어떤 CSS 스타일시트를 사용할지 제어합니다. 기본값은 `simple`입니다. `website`로 설정하면 HTML 문서가 [postgresql.org](https://www.postgresql.org/docs/current/)의 스타일시트를 참조합니다.

### 17.4.3.6. 기타 {#MESON-OPTIONS-MISC}

<a id="CONFIGURE-PGPORT-MESON"></a>`-Dpgport=NUMBER`
:   `NUMBER`를 서버와 클라이언트의 기본 포트 번호로 설정합니다. 기본값은 5432입니다. 포트는 나중에 언제든지 변경할 수 있지만, 여기서 지정하면 서버와 클라이언트 모두에 같은 기본값이 컴파일되므로 매우 편리할 수 있습니다. 보통 기본값이 아닌 값을 선택할 유일한 합당한 이유는 같은 머신에서 여러 PostgreSQL 서버를 실행하려는 경우입니다.

<a id="CONFIGURE-KRB-SRVNAM-MESON"></a>`-Dkrb_srvnam=NAME`
:   GSSAPI가 사용하는 Kerberos 서비스 주체의 기본 이름입니다. 기본값은 `postgres`입니다. Windows 환경용으로 빌드하는 경우가 아니라면 보통 이를 변경할 이유가 없으며, Windows 환경용으로 빌드하는 경우에는 대문자 `POSTGRES`로 설정해야 합니다.

<a id="CONFIGURE-SEGSIZE-MESON"></a>`-Dsegsize=SEGSIZE`
:   *세그먼트 크기*를 기가바이트 단위로 설정합니다. 큰 테이블은 여러 운영 체제 파일로 나뉘며, 각 파일의 크기는 세그먼트 크기와 같습니다. 이렇게 하면 많은 플랫폼에 존재하는 파일 크기 제한 문제를 피할 수 있습니다. 기본 세그먼트 크기인 1기가바이트는 지원되는 모든 플랫폼에서 안전합니다. 운영 체제가 "largefile"을 지원한다면(요즘은 대부분 지원합니다) 더 큰 세그먼트 크기를 사용할 수 있습니다. 매우 큰 테이블을 다룰 때 소비되는 파일 디스크립터 수를 줄이는 데 도움이 될 수 있습니다. 하지만 플랫폼과 사용하려는 파일 시스템이 지원하는 것보다 큰 값을 선택하지 않도록 주의하세요. tar처럼 함께 사용하려는 다른 도구도 사용 가능한 파일 크기에 제한을 둘 수 있습니다. 반드시 필요한 것은 아니지만 이 값은 2의 거듭제곱으로 하는 것을 권장합니다.

<a id="CONFIGURE-BLOCKSIZE-MESON"></a>`-Dblocksize=BLOCKSIZE`
:   *블록 크기*를 킬로바이트 단위로 설정합니다. 이는 테이블 내의 저장 및 I/O 단위입니다. 기본값인 8킬로바이트는 대부분의 상황에 적합하지만, 특수한 경우에는 다른 값이 유용할 수 있습니다. 값은 1에서 32(킬로바이트) 사이의 2의 거듭제곱이어야 합니다.

<a id="CONFIGURE-WAL-BLOCKSIZE-MESON"></a>`-Dwal_blocksize=BLOCKSIZE`
:   *WAL 블록 크기*를 킬로바이트 단위로 설정합니다. 이는 WAL 로그 내의 저장 및 I/O 단위입니다. 기본값인 8킬로바이트는 대부분의 상황에 적합하지만, 특수한 경우에는 다른 값이 유용할 수 있습니다. 값은 1에서 64(킬로바이트) 사이의 2의 거듭제곱이어야 합니다.

### 17.4.3.7. 개발자 옵션 {#MESON-OPTIONS-DEVEL}

이 절의 옵션은 대부분 PostgreSQL을 개발하거나 디버깅할 때만 관심을 가질 만한 것입니다. 운영 빌드에는 권장하지 않지만 `--debug`는 예외로, 불운하게 버그를 만났을 때 자세한 버그 보고를 하는 데 유용할 수 있습니다. DTrace를 지원하는 플랫폼에서는 `-Ddtrace`를 운영 환경에서 사용하는 것도 합리적일 수 있습니다.

서버 내부의 코드를 개발하는 데 사용할 설치를 빌드할 때는 적어도 `--buildtype=debug`와 `-Dcassert` 옵션을 사용하는 것을 권장합니다.

<a id="CONFIGURE-BUILDTYPE-MESON"></a>`--buildtype=BUILDTYPE`
:   이 옵션은 사용할 빌드 타입을 지정하는 데 사용할 수 있습니다. 기본값은 `debugoptimized`입니다. 이 옵션이 제공하는 것보다 디버그 심볼과 최적화 수준을 더 세밀하게 제어하고 싶다면 `--debug`와 `--optimization` 플래그를 참고하세요.

    일반적으로 `plain`, `debug`, `debugoptimized`, `release` 빌드 타입을 사용합니다. 이에 대한 자세한 내용은 [Meson 문서](https://mesonbuild.com/Running-Meson.html#configuring-the-build-directory)에서 확인할 수 있습니다.

<a id="CONFIGURE-DEBUG-MESON"></a>`--debug`
:   모든 프로그램과 라이브러리를 디버깅 심볼과 함께 컴파일합니다. 이렇게 하면 디버거에서 프로그램을 실행하여 문제를 분석할 수 있습니다. 설치된 실행 파일의 크기가 상당히 커지며, GCC가 아닌 컴파일러에서는 보통 컴파일러 최적화도 비활성화되어 속도가 느려집니다. 하지만 심볼이 있으면 발생할 수 있는 모든 문제를 처리하는 데 매우 도움이 됩니다. 현재 이 옵션은 GCC를 사용하는 경우에만 운영 설치에 권장합니다. 하지만 개발 작업을 하거나 베타 버전을 실행한다면 항상 켜 두어야 합니다.

<a id="CONFIGURE-OPTIMIZATION-MESON"></a>`--optimization`=`LEVEL`
:   최적화 수준을 지정합니다. `LEVEL`은 {0,g,1,2,3,s} 중 하나로 설정할 수 있습니다.

<a id="CONFIGURE-WERROR-MESON"></a>`--werror`
:   이 옵션을 설정하면 경고를 오류로 취급하도록 컴파일러에 요청합니다. 코드 개발에 유용할 수 있습니다.

<a id="CONFIGURE-CASSERT-MESON"></a>`-Dcassert={ true | false }`
:   서버에서 "일어날 수 없는" 여러 조건을 테스트하는 *어설션* 검사를 활성화합니다. 이는 코드 개발에는 매우 귀중하지만, 테스트로 인해 서버가 상당히 느려집니다. 또한 테스트를 켠다고 해서 반드시 서버의 안정성이 높아지는 것은 아닙니다! 어설션 검사는 심각도에 따라 분류되어 있지 않으므로, 비교적 해롭지 않은 버그라도 어설션 실패를 유발하면 서버가 재시작됩니다. 이 옵션은 운영 용도로는 권장하지 않지만, 개발 작업이나 베타 버전을 실행할 때는 켜 두어야 합니다.

<a id="CONFIGURE-TAP-TESTS-MESON"></a>`-Dtap_tests={ auto | enabled | disabled }`
:   Perl TAP 도구를 사용하는 테스트를 활성화합니다. 기본값은 auto이며 Perl 설치와 Perl 모듈 `IPC::Run`이 필요합니다. 자세한 내용은 [31.4절](regress-tap.md)을 참고하세요.

<a id="CONFIGURE-PG-TEST-EXTRA-MESON"></a>`-DPG_TEST_EXTRA=TEST_SUITES`
:   다중 사용자 시스템에서 실행하기에 안전하지 않거나, 실행하는 데 특별한 소프트웨어가 필요하거나, 리소스를 많이 사용하기 때문에 기본적으로 실행되지 않는 추가 테스트 스위트를 활성화합니다. 인수는 활성화할 테스트를 공백으로 구분한 목록입니다. 자세한 내용은 [31.1.4절](regress-run.md#REGRESS-ADDITIONAL)을 참고하세요. 테스트를 실행할 때 `PG_TEST_EXTRA` 환경 변수가 설정되어 있으면 이 설정 시점의 옵션을 재정의합니다.

<a id="CONFIGURE-B-COVERAGE-MESON"></a>`-Db_coverage={ true | false }`
:   GCC를 사용하면 모든 프로그램과 라이브러리가 코드 커버리지 테스트 계측과 함께 컴파일됩니다. 실행하면 빌드 디렉터리에 코드 커버리지 지표가 담긴 파일이 생성됩니다. 자세한 내용은 [31.5절](regress-coverage.md)을 참고하세요. 이 옵션은 GCC를 사용하여 개발 작업을 할 때만 사용하기 위한 것입니다.

<a id="CONFIGURE-DTRACE-MESON"></a>`-Ddtrace={ auto | enabled | disabled }`
:   이 옵션을 활성화하면 동적 추적 도구 DTrace를 지원하도록 PostgreSQL을 컴파일합니다. 자세한 내용은 [27.5절](dynamic-trace.md)을 참고하세요.

    `dtrace` 프로그램을 가리키려면 `DTRACE` 옵션을 설정할 수 있습니다. `dtrace`는 보통 `/usr/sbin` 아래에 설치되고 이 디렉터리가 `PATH`에 없을 수 있으므로, 이 설정이 필요한 경우가 많습니다.

<a id="CONFIGURE-INJECTION-POINTS-MESON"></a>`-Dinjection_points={ true | false }`
:   서버에서 주입 지점(injection point)을 지원하도록 PostgreSQL을 컴파일합니다. 주입 지점을 사용하면 미리 정의된 코드 경로에서 사용자 정의 코드를 서버 내부에서 실행할 수 있습니다. 이는 테스트와, 동시성 시나리오를 통제된 방식으로 조사하는 데 도움이 됩니다. 이 옵션은 기본적으로 비활성화되어 있습니다. 자세한 내용은 [36.10.14절](xfunc-c.md#XFUNC-ADDIN-INJECTION-POINTS)을 참고하세요. 이 옵션은 개발자가 테스트할 때만 사용하기 위한 것입니다.

<a id="CONFIGURE-SEGSIZE-BLOCKS-MESON"></a>`-Dsegsize_blocks=SEGSIZE_BLOCKS`
:   릴레이션 세그먼트 크기를 블록 단위로 지정합니다. `-Dsegsize`와 이 옵션을 모두 지정하면 이 옵션이 우선합니다. 이 옵션은 세그먼트 관련 코드를 테스트하려는 개발자만을 위한 것입니다.

## 17.4.4. `meson` 빌드 대상 {#TARGETS-MESON}

개별 빌드 대상은 `ninja target`을 사용하여 빌드할 수 있습니다. 대상을 지정하지 않으면 문서를 제외한 모든 것을 빌드합니다. 경로/파일 이름을 `target`으로 사용하여 개별 빌드 산출물을 빌드할 수 있습니다.

### 17.4.4.1. 코드 대상 {#TARGETS-MESON-CODE}

<a id="MESON-TARGET-ALL"></a>`all`
:   문서를 제외한 모든 것을 빌드합니다

<a id="MESON-TARGET-BACKEND"></a>`backend`
:   백엔드와 관련 모듈을 빌드합니다

<a id="MESON-TARGET-BIN"></a>`bin`
:   프런트엔드 바이너리를 빌드합니다

<a id="MESON-TARGET-CONTRIB"></a>`contrib`
:   contrib 모듈을 빌드합니다

<a id="MESON-TARGET-PL"></a>`pl`
:   절차적 언어를 빌드합니다

### 17.4.4.2. 개발자 대상 {#TARGETS-MESON-DEVELOPER}

<a id="MESON-TARGET-REFORMAT-DAT-FILES"></a>`reformat-dat-files`
:   카탈로그 데이터 파일을 표준 형식으로 다시 씁니다

<a id="MESON-TARGET-EXPAND-DAT-FILES"></a>`expand-dat-files`
:   기본값을 포함하도록 모든 데이터 파일을 확장합니다

<a id="MESON-TARGET-UPDATE-UNICODE"></a>`update-unicode`
:   유니코드 데이터를 새 버전으로 업데이트합니다

<a id="MESON-TARGET-HEADERSCHECK"></a>`headerscheck`
:   모든 헤더가 독립적으로 컴파일되는지 확인합니다

<a id="MESON-TARGET-CPLUSPLUSCHECK"></a>`cpluspluscheck`
:   모든 헤더가 C++로 컴파일되는지 확인합니다

### 17.4.4.3. 문서 대상 {#TARGETS-MESON-DOCUMENTATION}

<a id="MESON-TARGET-HTML"></a>`html`
:   여러 페이지 HTML 형식으로 문서를 빌드합니다

<a id="MESON-TARGET-MAN"></a>`man`
:   man 페이지 형식으로 문서를 빌드합니다

<a id="MESON-TARGET-DOCS"></a>`docs`
:   여러 페이지 HTML과 man 페이지 형식으로 문서를 빌드합니다

<a id="MESON-TARGET-DOC-SRC-SGML-POSTGRES-A4.PDF"></a>`doc/src/sgml/postgres-A4.pdf`
:   A4 페이지의 PDF 형식으로 문서를 빌드합니다

<a id="MESON-TARGET-DOC-SRC-SGML-POSTGRES-US.PDF"></a>`doc/src/sgml/postgres-US.pdf`
:   US 레터 페이지의 PDF 형식으로 문서를 빌드합니다

<a id="MESON-TARGET-DOC-SRC-SGML-POSTGRES.HTML"></a>`doc/src/sgml/postgres.html`
:   단일 페이지 HTML 형식으로 문서를 빌드합니다

<a id="MESON-TARGET-ALLDOCS"></a>`alldocs`
:   지원되는 모든 형식으로 문서를 빌드합니다

### 17.4.4.4. 설치 대상 {#TARGETS-MESON-INSTALLATION}

<a id="MESON-TARGET-INSTALL"></a>`install`
:   문서를 제외하고 postgres를 설치합니다

<a id="MESON-TARGET-INSTALL-DOCS"></a>`install-docs`
:   여러 페이지 HTML과 man 페이지 형식의 문서를 설치합니다

<a id="MESON-TARGET-INSTALL-HTML"></a>`install-html`
:   여러 페이지 HTML 형식의 문서를 설치합니다

<a id="MESON-TARGET-INSTALL-MAN"></a>`install-man`
:   man 페이지 형식의 문서를 설치합니다

<a id="MESON-TARGET-INSTALL-QUIET"></a>`install-quiet`
:   "install"과 같지만 설치된 파일을 표시하지 않습니다

<a id="MESON-TARGET-INSTALL-WORLD"></a>`install-world`
:   여러 페이지 HTML과 man 페이지 문서를 포함하여 postgres를 설치합니다

<a id="MESON-TARGET-UNINSTALL"></a>`uninstall`
:   설치된 파일을 제거합니다

### 17.4.4.5. 기타 대상 {#TARGETS-MESON-OTHER}

<a id="MESON-TARGET-CLEAN"></a>`clean`
:   모든 빌드 산출물을 제거합니다

<a id="MESON-TARGET-TEST"></a>`test`
:   활성화된 모든 테스트를 실행합니다(contrib 포함)

<a id="MESON-TARGET-WORLD"></a>`world`
:   문서를 포함하여 모든 것을 빌드합니다

<a id="MESON-TARGET-HELP"></a>`help`
:   중요한 대상을 나열합니다
