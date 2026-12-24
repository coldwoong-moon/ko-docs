<!-- 원문: https://www.postgresql.org/docs/19/plperl-under-the-hood.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 43.8. PL/Perl의 내부 동작 {#PLPERL-UNDER-THE-HOOD}

## 43.8.1. 구성 {#PLPERL-CONFIG}

이 절에서는 PL/Perl에 영향을 주는 구성 매개변수를 나열합니다.

<a id="GUC-PLPERL-ON-INIT"></a>`plperl.on_init` (`string`)
:   Perl 인터프리터를 처음 초기화할 때, `plperl`이나 `plperlu`에서 사용하도록 특화하기 전에 실행할 Perl 코드를 지정합니다. 이 코드를 실행할 때는 SPI 함수를 사용할 수 없습니다. 코드가 오류로 실패하면 인터프리터의 초기화가 중단되고 오류가 호출한 쿼리로 전파되어 현재 트랜잭션이나 서브트랜잭션이 중단됩니다.

    Perl 코드는 단일 문자열로 제한됩니다. 더 긴 코드는 모듈에 넣고 `on_init` 문자열로 로드할 수 있습니다. 예는 다음과 같습니다.

    ```text
    plperl.on_init = 'require "plperlinit.pl"'
    plperl.on_init = 'use lib "/my/app"; use MyApp::PgInit;'
    ```

    `plperl.on_init`이 직접 또는 간접적으로 로드한 모든 모듈은 `plperl`에서 사용할 수 있게 됩니다. 이는 보안 위험을 초래할 수 있습니다. 어떤 모듈이 로드되었는지 보려면 다음을 사용할 수 있습니다.

    ```sql
    DO 'elog(WARNING, join ", ", sort keys %INC)' LANGUAGE plperl;
    ```

    `plperl` 라이브러리가 [shared_preload_libraries](runtime-config-client.md#GUC-SHARED-PRELOAD-LIBRARIES)에 포함되어 있으면 초기화가 postmaster에서 이루어지며, 이 경우 postmaster를 불안정하게 만들 위험을 특별히 고려해야 합니다. 이 기능을 사용하는 주된 이유는 `plperl.on_init`이 로드하는 Perl 모듈을 postmaster 시작 시에만 로드하면 되고, 개별 데이터베이스 세션에서 로딩 부담 없이 즉시 사용할 수 있다는 것입니다. 하지만 이 부담은 데이터베이스 세션이 사용하는 첫 번째 Perl 인터프리터에 대해서만 피할 수 있다는 점을 염두에 두세요. 이는 PL/PerlU이거나, PL/Perl 함수를 호출하는 첫 번째 SQL 역할을 위한 PL/Perl입니다. 데이터베이스 세션에서 추가로 생성되는 Perl 인터프리터는 `plperl.on_init`을 새로 실행해야 합니다. 또한 Windows에서는 postmaster 프로세스에서 생성된 Perl 인터프리터가 자식 프로세스로 전파되지 않으므로 미리 로드해도 절약되는 것이 전혀 없습니다.

    이 매개변수는 `postgresql.conf` 파일이나 서버 명령줄에서만 설정할 수 있습니다.

<a id="GUC-PLPERL-ON-PLPERL-INIT"></a>`plperl.on_plperl_init` (`string`)
`plperl.on_plperlu_init` (`string`)
:   이 매개변수들은 Perl 인터프리터를 각각 `plperl`이나 `plperlu`용으로 특화할 때 실행할 Perl 코드를 지정합니다. 이는 데이터베이스 세션에서 PL/Perl이나 PL/PerlU 함수를 처음 실행할 때나, 다른 언어를 호출하거나 새 SQL 역할이 PL/Perl 함수를 호출하여 추가 인터프리터를 생성해야 할 때 이루어집니다. 이는 `plperl.on_init`이 수행하는 초기화 뒤에 이루어집니다. 이 코드를 실행할 때는 SPI 함수를 사용할 수 없습니다. `plperl.on_plperl_init`의 Perl 코드는 인터프리터를 "잠근" 뒤에 실행되므로 신뢰할 수 있는 작업만 수행할 수 있습니다.

    코드가 오류로 실패하면 초기화가 중단되고 오류가 호출한 쿼리로 전파되어 현재 트랜잭션이나 서브트랜잭션이 중단됩니다. Perl 안에서 이미 수행한 동작은 되돌려지지 않지만, 그 인터프리터는 다시 사용되지 않습니다. 언어를 다시 사용하면 새 Perl 인터프리터 안에서 초기화를 다시 시도합니다.

    슈퍼유저만 이 설정들을 변경할 수 있습니다. 세션 안에서 이 설정을 변경할 수는 있지만, 그 변경은 이미 함수를 실행하는 데 사용된 Perl 인터프리터에 영향을 주지 않습니다.

<a id="GUC-PLPERL-USE-STRICT"></a>`plperl.use_strict` (`boolean`)
:   true로 설정하면 이후의 PL/Perl 함수 컴파일에서 `strict` 프라그마가 활성화됩니다. 이 매개변수는 현재 세션에서 이미 컴파일된 함수에는 영향을 주지 않습니다.

## 43.8.2. 제한 사항과 누락된 기능 {#PLPERL-MISSING}

다음 기능은 현재 PL/Perl에 없지만, 기여해 주면 환영합니다.

-   PL/Perl 함수는 서로 직접 호출할 수 없습니다.

-   SPI는 아직 완전히 구현되지 않았습니다.

-   `spi_exec_query`를 사용하여 매우 큰 데이터 집합을 가져오는 경우 모든 데이터가 메모리에 들어간다는 점을 알고 있어야 합니다. 앞에서 보여 준 것처럼 `spi_query`/`spi_fetchrow`를 사용하면 이를 피할 수 있습니다.

    집합 반환 함수가 `return`을 통해 큰 행 집합을 PostgreSQL에 되돌려 주는 경우에도 비슷한 문제가 발생합니다. 앞에서 보여 준 것처럼 대신 반환할 행마다 `return_next`를 사용하면 이 문제도 피할 수 있습니다.

-   세션이 치명적인 오류 때문이 아니라 정상적으로 끝나면 정의된 모든 `END` 블록이 실행됩니다. 현재 다른 동작은 수행되지 않습니다. 구체적으로 파일 핸들은 자동으로 플러시되지 않으며 객체도 자동으로 파괴되지 않습니다.
