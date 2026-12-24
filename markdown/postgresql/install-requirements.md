<!-- 원문: https://www.postgresql.org/docs/19/install-requirements.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 17.1. 요구 사항 {#INSTALL-REQUIREMENTS}

일반적으로 최신 Unix 호환 플랫폼이라면 PostgreSQL을 실행할 수 있습니다. 릴리스 시점에 특별히 테스트를 거친 플랫폼은 아래 [17.6절](supported-platforms.md)에서 설명합니다.

PostgreSQL을 빌드하려면 다음 소프트웨어 패키지가 필요합니다.

-   GNU make 버전 3.81 이상이 필요합니다. 다른 make 프로그램이나 이전 버전의 GNU make는 작동하지 *않습니다*. (GNU make는 때때로 `gmake`라는 이름으로 설치됩니다.) GNU make가 있는지 확인하려면 다음을 입력합니다.

    ```text
    make --version
    ```

-   또는 [Meson](https://mesonbuild.com/)을 사용하여 PostgreSQL을 빌드할 수 있습니다. Windows에서 Visual Studio를 사용하여 PostgreSQL을 빌드하려면 이 방법이 유일한 선택지입니다. 다른 플랫폼에서 Meson을 사용하는 것은 현재 실험적입니다. Meson을 사용하기로 했다면 GNU make는 필요하지 않지만, 아래의 다른 요구 사항은 그대로 적용됩니다.

    필요한 Meson의 최소 버전은 0.57.2입니다.

-   C11 이상을 지원하는 C 컴파일러가 필요합니다. 최신 버전의 GCC를 권장하지만, PostgreSQL은 여러 공급업체의 다양한 컴파일러로 빌드되는 것으로 알려져 있습니다.

-   소스 배포판의 압축을 풀려면 tar가 필요하고, 추가로 gzip 또는 bzip2가 필요합니다.

-   Flex와 Bison이 필요합니다. 다른 lex와 yacc 프로그램은 사용할 수 없습니다. Bison은 버전 2.3 이상이어야 합니다.

-   빌드 과정과 일부 테스트 스위트 실행에 Perl 5.14 이상이 필요합니다. (이 요구 사항은 PL/Perl 빌드에 필요한 요구 사항과는 별개입니다. 아래를 참고하세요.)

-   기본적으로 GNU Readline 라이브러리를 사용합니다. 이 라이브러리 덕분에 psql(PostgreSQL 명령줄 SQL 인터프리터)이 입력한 명령을 모두 기억하고, 화살표 키로 이전 명령을 다시 불러와 편집할 수 있습니다. 매우 유용하므로 사용을 강력히 권장합니다. 사용하지 않으려면 `configure`에 `--without-readline` 옵션을 지정해야 합니다. 대안으로, 원래 NetBSD에서 개발된 BSD 라이선스의 `libedit` 라이브러리를 사용할 수 있는 경우가 많습니다. `libedit` 라이브러리는 GNU Readline과 호환되며, `libreadline`을 찾을 수 없거나 `configure`에 `--with-libedit-preferred` 옵션을 사용한 경우에 쓰입니다. 패키지 기반 Linux 배포판을 사용한다면, 배포판에서 `readline` 패키지와 `readline-devel` 패키지가 나뉘어 있는 경우 두 패키지가 모두 필요하다는 점에 유의하세요.

-   기본적으로 zlib 압축 라이브러리를 사용합니다. 사용하지 않으려면 `configure`에 `--without-zlib` 옵션을 지정해야 합니다. 이 옵션을 사용하면 pg_dump와 pg_restore에서 압축된 아카이브를 지원하지 않게 됩니다.

-   기본적으로 ICU 라이브러리를 사용합니다. 사용하지 않으려면 `configure`에 `--without-icu` 옵션을 지정해야 합니다. 이 옵션을 사용하면 ICU 콜레이션 기능([23.2절](collation.md) 참고)을 지원하지 않게 됩니다.

    ICU를 지원하려면 ICU4C 패키지가 설치되어 있어야 합니다. 현재 필요한 ICU4C의 최소 버전은 4.2입니다.

    기본적으로 필요한 컴파일 옵션을 찾는 데 pkg-config를 사용합니다. 이 방법은 ICU4C 버전 4.6 이상에서 지원됩니다. 이전 버전이거나 pkg-config를 사용할 수 없는 경우에는 다음 예제처럼 `configure`에 `ICU_CFLAGS`와 `ICU_LIBS` 변수를 지정할 수 있습니다.

    ```text
    ./configure ... ICU_CFLAGS='-I/some/where/include' ICU_LIBS='-L/some/where/lib -licui18n -licuuc -licudata'
    ```

    (ICU4C가 컴파일러의 기본 검색 경로에 있더라도, pkg-config를 사용하지 않게 하려면 `ICU_CFLAGS=' '`처럼 비어 있지 않은 문자열을 지정해야 합니다.)

다음 패키지는 선택 사항입니다. 기본 구성에서는 필요하지 않지만, 아래에서 설명하는 것처럼 특정 빌드 옵션을 활성화하면 필요합니다.

-   서버 프로그래밍 언어 PL/Perl을 빌드하려면 `libperl` 라이브러리와 헤더 파일을 포함한 완전한 Perl 설치가 필요합니다. 필요한 최소 버전은 Perl 5.14입니다. PL/Perl은 공유 라이브러리이므로, 대부분의 플랫폼에서 `libperl` 라이브러리도 공유 라이브러리여야 합니다. 최근 Perl 버전에서는 이것이 기본값인 듯하지만 이전 버전에서는 그렇지 않았으며, 어떤 경우든 해당 사이트에 Perl을 설치한 사람의 선택에 달려 있습니다. PL/Perl을 빌드하도록 선택했는데 공유 `libperl`을 찾을 수 없으면 `configure`가 실패합니다. 그런 경우 PL/Perl을 빌드하려면 Perl을 직접 다시 빌드하고 설치해야 합니다. Perl의 구성 과정에서 공유 라이브러리를 요청하세요.

    PL/Perl을 가끔 쓰는 정도 이상으로 사용할 생각이라면, Perl이 `usemultiplicity` 옵션을 활성화한 상태로 빌드되었는지 확인해야 합니다(`perl -V`로 확인할 수 있습니다).

-   서버 프로그래밍 언어 PL/Python을 빌드하려면 헤더 파일과 sysconfig 모듈을 포함한 Python 설치가 필요합니다. 지원되는 최소 버전은 Python 3.6.8입니다.

    PL/Python은 공유 라이브러리이므로, 대부분의 플랫폼에서 `libpython` 라이브러리도 공유 라이브러리여야 합니다. 소스에서 빌드한 기본 Python 설치에서는 그렇지 않지만, 많은 운영 체제 배포판에서 공유 라이브러리를 제공합니다. PL/Python을 빌드하도록 선택했는데 공유 `libpython`을 찾을 수 없으면 `configure`가 실패합니다. 이는 추가 패키지를 설치하거나, 이 공유 라이브러리가 제공되도록 Python 설치(의 일부)를 다시 빌드해야 한다는 뜻일 수 있습니다. 소스에서 빌드할 때는 Python의 configure를 `--enable-shared` 플래그와 함께 실행하세요.

-   PL/Tcl 절차적 언어를 빌드하려면 당연히 Tcl 설치가 필요합니다. 필요한 최소 버전은 Tcl 8.4입니다.

-   NLS(Native Language Support), 즉 프로그램의 메시지를 영어가 아닌 언어로 표시하는 기능을 활성화하려면 Gettext API의 구현이 필요합니다. 일부 운영 체제(예: Linux, NetBSD, Solaris)에는 이것이 내장되어 있으며, 다른 시스템에서는 [https://www.gnu.org/software/gettext/](https://www.gnu.org/software/gettext/)에서 추가 패키지를 내려받을 수 있습니다. GNU C 라이브러리에 있는 Gettext 구현을 사용한다면 일부 유틸리티 프로그램을 위해 GNU Gettext 패키지도 추가로 필요합니다. 그 밖의 구현을 사용한다면 필요하지 않습니다.

-   암호화된 클라이언트 연결을 지원하려면 OpenSSL이 필요합니다. OpenSSL은 `/dev/urandom`이 없는 플랫폼(Windows 제외)에서 난수를 생성하는 데에도 필요합니다. 필요한 최소 버전은 1.1.1입니다.

    또한 OpenSSL 호환 계층을 사용하여 LibreSSL도 지원합니다. 필요한 최소 버전은 3.4(OpenBSD 버전 7.0에 포함)입니다.

-   해당 서비스를 사용한 인증을 지원하려면 MIT Kerberos(GSSAPI용), OpenLDAP, PAM 중 필요한 것이 있어야 합니다.

-   클라이언트 애플리케이션용으로 [OAuth 장치 인가 흐름](https://www.postgresql.org/docs/19/libpq-oauth.html)을 구현하는 선택적 모듈을 빌드하려면 Curl이 필요합니다.

-   LZ4 방법으로 데이터를 압축하는 기능을 지원하려면 LZ4가 필요합니다. [default_toast_compression](runtime-config-client.md#GUC-DEFAULT-TOAST-COMPRESSION)과 [wal_compression](runtime-config-wal.md#GUC-WAL-COMPRESSION)을 참고하세요.

-   Zstandard 방법으로 데이터를 압축하는 기능을 지원하려면 Zstandard가 필요합니다. [wal_compression](runtime-config-wal.md#GUC-WAL-COMPRESSION)을 참고하세요. 필요한 최소 버전은 1.4.0입니다.

-   PostgreSQL 문서를 빌드하기 위한 요구 사항은 따로 있습니다. [J.2절](https://www.postgresql.org/docs/19/docguide-toolsets.html)을 참고하세요.

GNU 패키지를 구해야 한다면 가까운 GNU 미러 사이트(목록은 [https://www.gnu.org/prep/ftp](https://www.gnu.org/prep/ftp) 참고)나 [ftp://ftp.gnu.org/gnu/](ftp://ftp.gnu.org/gnu/)에서 찾을 수 있습니다.
