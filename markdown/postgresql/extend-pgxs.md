<!-- 원문: https://www.postgresql.org/docs/19/extend-pgxs.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 36.18. 확장 빌드 인프라 {#EXTEND-PGXS}

PostgreSQL 확장 모듈을 배포하려는 경우, 모듈을 위한 이식 가능한 빌드 시스템을 설정하는 것은 상당히 어려울 수 있습니다. 그래서 PostgreSQL 설치본은 PGXS라고 하는 확장용 빌드 인프라를 제공하여, 단순한 확장 모듈을 이미 설치된 서버에 대해 간단히 빌드할 수 있게 합니다. PGXS는 순수 SQL 확장에도 사용할 수 있지만, 주로 C 코드가 포함된 확장을 위한 것입니다. PGXS는 PostgreSQL과 상호작용하는 모든 소프트웨어를 빌드하는 데 사용할 수 있는 범용 빌드 시스템 프레임워크로 만들어진 것이 아니라는 점에 유의하세요. PGXS는 단순한 서버 확장 모듈에 대한 공통 빌드 규칙을 자동화할 뿐입니다. 더 복잡한 패키지의 경우 자체 빌드 시스템을 작성해야 할 수 있습니다.

확장에 PGXS 인프라를 사용하려면 간단한 makefile을 작성해야 합니다. makefile에서 몇 가지 변수를 설정하고 전역 PGXS makefile을 포함해야 합니다. 다음은 이름이 `isbn_issn`인 확장 모듈을 빌드하는 예입니다. 이 모듈은 C 코드가 들어 있는 공유 라이브러리, 확장 제어 파일, SQL 스크립트, 인클루드 파일(다른 모듈이 SQL을 거치지 않고 확장 함수에 접근해야 하는 경우에만 필요), 문서 텍스트 파일로 이루어져 있습니다.

```text
MODULES = isbn_issn
EXTENSION = isbn_issn
DATA = isbn_issn--1.0.sql
DOCS = README.isbn_issn
HEADERS_isbn_issn = isbn_issn.h

PG_CONFIG = pg_config
PGXS := $(shell $(PG_CONFIG) --pgxs)
include $(PGXS)
```

마지막 세 줄은 항상 같아야 합니다. 파일의 앞부분에서 변수를 할당하거나 사용자 정의 make 규칙을 추가합니다.

다음 세 변수 가운데 하나를 설정하여 무엇을 빌드할지 지정합니다.

<a id="EXTEND-PGXS-MODULES"></a>`MODULES`
:   어간이 같은 소스 파일에서 빌드할 공유 라이브러리 객체의 목록(이 목록에는 라이브러리 접미사를 포함하지 마세요)

<a id="EXTEND-PGXS-MODULE-BIG"></a>`MODULE_big`
:   여러 소스 파일에서 빌드할 공유 라이브러리(`OBJS`에 오브젝트 파일을 나열하세요)

<a id="EXTEND-PGXS-PROGRAM"></a>`PROGRAM`
:   빌드할 실행 프로그램(`OBJS`에 오브젝트 파일을 나열하세요)

다음 변수도 설정할 수 있습니다.

<a id="EXTEND-PGXS-EXTENSION"></a>`EXTENSION`
:   확장 이름. 각 이름마다 `extension.control` 파일을 제공해야 하며, 이 파일은 `prefix/share/extension`에 설치됩니다

<a id="EXTEND-PGXS-MODULEDIR"></a>`MODULEDIR`
:   DATA와 DOCS 파일을 설치할 `prefix/share`의 하위 디렉터리(설정하지 않으면 `EXTENSION`이 설정된 경우 기본값은 `extension`이고, 그렇지 않으면 `contrib`입니다)

<a id="EXTEND-PGXS-DATA"></a>`DATA`
:   `prefix/share/$MODULEDIR`에 설치할 임의의 파일

<a id="EXTEND-PGXS-DATA-BUILT"></a>`DATA_built`
:   먼저 빌드해야 하는, `prefix/share/$MODULEDIR`에 설치할 임의의 파일

<a id="EXTEND-PGXS-DATA-TSEARCH"></a>`DATA_TSEARCH`
:   `prefix/share/tsearch_data` 아래에 설치할 임의의 파일

<a id="EXTEND-PGXS-DOCS"></a>`DOCS`
:   `prefix/doc/$MODULEDIR` 아래에 설치할 임의의 파일

<a id="EXTEND-PGXS-HEADERS"></a>`HEADERS`
`HEADERS_built`
:   (선택적으로 빌드하여) `prefix/include/server/$MODULEDIR/$MODULE_big` 아래에 설치할 파일입니다.

    `DATA_built`와 달리 `HEADERS_built`의 파일은 `clean` 타깃으로 제거되지 않습니다. 제거하려면 `EXTRA_CLEAN`에도 추가하거나 이를 수행하는 자체 규칙을 추가하세요.

<a id="EXTEND-PGXS-HEADERS-MODULE"></a>`HEADERS_$MODULE`
`HEADERS_built_$MODULE`
:   (지정한 경우 빌드한 후) `prefix/include/server/$MODULEDIR/$MODULE` 아래에 설치할 파일입니다. 여기서 `$MODULE`은 `MODULES`나 `MODULE_big`에 사용된 모듈 이름이어야 합니다.

    `DATA_built`와 달리 `HEADERS_built_$MODULE`의 파일은 `clean` 타깃으로 제거되지 않습니다. 제거하려면 `EXTRA_CLEAN`에도 추가하거나 이를 수행하는 자체 규칙을 추가하세요.

    같은 모듈에 두 변수를 모두 사용하거나 어떤 조합으로든 사용할 수 있습니다. 단, `MODULES` 목록에 접두사 `built_`의 유무만 다른 두 모듈 이름이 있으면 모호해지므로 예외입니다. 그러한 (일어나지 않기를 바라는) 경우에는 `HEADERS_built_$MODULE` 변수만 사용해야 합니다.

<a id="EXTEND-PGXS-SCRIPTS"></a>`SCRIPTS`
:   `prefix/bin`에 설치할 스크립트 파일(바이너리가 아님)

<a id="EXTEND-PGXS-SCRIPTS-BUILT"></a>`SCRIPTS_built`
:   먼저 빌드해야 하는, `prefix/bin`에 설치할 스크립트 파일(바이너리가 아님)

<a id="EXTEND-PGXS-REGRESS"></a>`REGRESS`
:   회귀 테스트 케이스의 목록(접미사 없음), 아래 참고

<a id="EXTEND-PGXS-REGRESS-OPTS"></a>`REGRESS_OPTS`
:   pg_regress에 전달할 추가 스위치

<a id="EXTEND-PGXS-ISOLATION"></a>`ISOLATION`
:   격리 테스트 케이스의 목록, 자세한 내용은 아래 참고

<a id="EXTEND-PGXS-ISOLATION-OPTS"></a>`ISOLATION_OPTS`
:   pg_isolation_regress에 전달할 추가 스위치

<a id="EXTEND-PGXS-TAP-TESTS"></a>`TAP_TESTS`
:   TAP 테스트를 실행해야 하는지 정의하는 스위치, 아래 참고

<a id="EXTEND-PGXS-NO-INSTALL"></a>`NO_INSTALL`
:   `install` 타깃을 정의하지 않음. 빌드 결과물을 설치할 필요가 없는 테스트 모듈에 유용함

<a id="EXTEND-PGXS-NO-INSTALLCHECK"></a>`NO_INSTALLCHECK`
:   `installcheck` 타깃을 정의하지 않음. 예를 들어 테스트에 특별한 구성이 필요하거나 pg_regress를 사용하지 않는 경우에 유용함

<a id="EXTEND-PGXS-EXTRA-CLEAN"></a>`EXTRA_CLEAN`
:   `make clean`에서 제거할 추가 파일

<a id="EXTEND-PGXS-PG-CPPFLAGS"></a>`PG_CPPFLAGS`
:   `CPPFLAGS` 앞에 추가됨

<a id="EXTEND-PGXS-PG-CFLAGS"></a>`PG_CFLAGS`
:   `CFLAGS` 뒤에 추가됨

<a id="EXTEND-PGXS-PG-CXXFLAGS"></a>`PG_CXXFLAGS`
:   `CXXFLAGS` 뒤에 추가됨

<a id="EXTEND-PGXS-PG-LDFLAGS"></a>`PG_LDFLAGS`
:   `LDFLAGS` 앞에 추가됨

<a id="EXTEND-PGXS-PG-LIBS"></a>`PG_LIBS`
:   `PROGRAM` 링크 줄에 추가됨

<a id="EXTEND-PGXS-SHLIB-LINK"></a>`SHLIB_LINK`
:   `MODULE_big` 링크 줄에 추가됨

<a id="EXTEND-PGXS-PG-CONFIG"></a>`PG_CONFIG`
:   빌드 대상 PostgreSQL 설치본의 pg_config 프로그램 경로(일반적으로 `PATH`에서 첫 번째로 찾은 것을 사용하도록 그냥 `pg_config`로 지정)

이 makefile을 확장이 들어 있는 디렉터리에 `Makefile`로 두세요. 그러면 `make`를 실행하여 컴파일한 다음 `make install`을 실행하여 모듈을 설치할 수 있습니다. 기본적으로 확장은 `PATH`에서 첫 번째로 찾은 `pg_config` 프로그램에 해당하는 PostgreSQL 설치본에 맞게 컴파일되고 설치됩니다. makefile 안에서나 `make` 명령줄에서 `PG_CONFIG`가 다른 설치본의 `pg_config` 프로그램을 가리키도록 설정하여 그 설치본을 사용할 수 있습니다.

다음과 같이 `make install`을 실행할 때 `make` 변수 `prefix`를 설정하여 확장의 파일을 설치할 별도의 디렉터리 접두사를 선택할 수 있습니다.

```text
make install prefix=/usr/local/postgresql
```

그러면 확장 제어 파일과 SQL 파일은 `/usr/local/postgresql/share`에, 공유 모듈은 `/usr/local/postgresql/lib`에 설치됩니다. 접두사에 문자열 `postgres`나 `pgsql`이 포함되어 있지 않으면, 예를 들어 다음과 같은 경우

```text
make install prefix=/usr/local/extras
```

디렉터리 이름에 `postgresql`이 덧붙어, 제어 파일과 SQL 파일은 `/usr/local/extras/share/postgresql/extension`에, 공유 모듈은 `/usr/local/extras/lib/postgresql`에 설치됩니다. 어느 쪽이든 PostgreSQL 서버가 파일을 찾을 수 있게 하려면 [extension_control_path](runtime-config-client.md#GUC-EXTENSION-CONTROL-PATH)와 [dynamic_library_path](runtime-config-client.md#GUC-DYNAMIC-LIBRARY-PATH)를 설정해야 합니다.

```text
extension_control_path = '/usr/local/extras/share/postgresql:$system'
dynamic_library_path = '/usr/local/extras/lib/postgresql:$libdir'
```

빌드 디렉터리를 분리해 두려면 확장의 소스 트리 밖에 있는 디렉터리에서 `make`를 실행할 수도 있습니다. 이 절차를 *VPATH* 빌드라고도 합니다. 방법은 다음과 같습니다.

```text
mkdir build_dir
cd build_dir
make -f /path/to/extension/source/tree/Makefile
make -f /path/to/extension/source/tree/Makefile install
```

또는 코어 코드에서 하는 것과 비슷한 방식으로 VPATH 빌드용 디렉터리를 설정할 수 있습니다. 이렇게 하는 한 가지 방법은 코어 스크립트 `config/prep_buildtree`를 사용하는 것입니다. 이 작업이 끝나면 다음과 같이 `make` 변수 `VPATH`를 설정하여 빌드할 수 있습니다.

```text
make VPATH=/path/to/extension/source/tree
make VPATH=/path/to/extension/source/tree install
```

이 절차는 더 다양한 디렉터리 구조에서 동작할 수 있습니다.

`REGRESS` 변수에 나열된 스크립트는 모듈의 회귀 테스트에 사용되며, `make install`을 실행한 후 `make installcheck`로 호출할 수 있습니다. 이것이 동작하려면 PostgreSQL 서버가 실행 중이어야 합니다. `REGRESS`에 나열된 스크립트 파일은 확장 디렉터리의 `sql/`이라는 하위 디렉터리에 있어야 합니다. 이 파일들의 확장자는 `.sql`이어야 하며, makefile의 `REGRESS` 목록에는 확장자를 포함하지 않아야 합니다. 각 테스트마다 예상 출력이 들어 있는 파일도 `expected/`라는 하위 디렉터리에 어간이 같고 확장자가 `.out`인 이름으로 있어야 합니다. `make installcheck`는 psql로 각 테스트 스크립트를 실행하고, 결과 출력을 대응하는 예상 파일과 비교합니다. 차이가 있으면 `diff -c` 형식으로 `regression.diffs` 파일에 기록됩니다. 예상 파일이 없는 테스트를 실행하려고 하면 "문제"로 보고되므로 모든 예상 파일이 있는지 확인하세요.

`ISOLATION` 변수에 나열된 스크립트는 모듈과 동시 세션의 동작을 집중적으로 시험하는 테스트에 사용되며, `make install`을 실행한 후 `make installcheck`로 호출할 수 있습니다. 이것이 동작하려면 PostgreSQL 서버가 실행 중이어야 합니다. `ISOLATION`에 나열된 스크립트 파일은 확장 디렉터리의 `specs/`라는 하위 디렉터리에 있어야 합니다. 이 파일들의 확장자는 `.spec`이어야 하며, makefile의 `ISOLATION` 목록에는 확장자를 포함하지 않아야 합니다. 각 테스트마다 예상 출력이 들어 있는 파일도 `expected/`라는 하위 디렉터리에 어간이 같고 확장자가 `.out`인 이름으로 있어야 합니다. `make installcheck`는 각 테스트 스크립트를 실행하고, 결과 출력을 대응하는 예상 파일과 비교합니다. 차이가 있으면 `diff -c` 형식으로 `output_iso/regression.diffs` 파일에 기록됩니다. 예상 파일이 없는 테스트를 실행하려고 하면 "문제"로 보고되므로 모든 예상 파일이 있는지 확인하세요.

`TAP_TESTS`는 TAP 테스트의 사용을 활성화합니다. 각 실행의 데이터는 `tmp_check/`라는 하위 디렉터리에 있습니다. 자세한 내용은 [31.4절](regress-tap.md)도 참고하세요.

!!! tip "Tip"

    예상 파일을 만드는 가장 쉬운 방법은 빈 파일을 만든 다음 테스트를 실행하는 것입니다(물론 차이가 보고됩니다). `results/` 디렉터리(`REGRESS`의 테스트의 경우)나 `output_iso/results/` 디렉터리(`ISOLATION`의 테스트의 경우)에 있는 실제 결과 파일을 검토한 다음, 테스트에서 예상하는 것과 일치하면 `expected/`에 복사하세요.
