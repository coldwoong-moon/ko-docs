<!-- 원문: https://www.postgresql.org/docs/19/app-initdb.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# initdb {#APP-INITDB}

initdb: 새 PostgreSQL 데이터베이스 클러스터를 만듭니다

## 개요

```text
initdb [option]... [--pgdata | -D] datadir
```

## 설명 {#R1-APP-INITDB-1}

`initdb`는 새 PostgreSQL *데이터베이스 클러스터*를 만듭니다.

데이터베이스 클러스터를 만드는 작업은 클러스터 데이터가 위치할 *디렉터리*를 만들고, 공유 카탈로그 테이블(특정 데이터베이스가 아니라 전체 클러스터에 속하는 테이블)을 생성하고, `postgres`, `template1`, `template0` 데이터베이스를 만드는 것으로 이루어집니다. `postgres` 데이터베이스는 사용자, 유틸리티, 서드 파티 애플리케이션이 사용하기 위한 기본 데이터베이스입니다. `template1`과 `template0`은 이후의 `CREATE DATABASE` 명령이 복사할 원본 데이터베이스입니다. `template0`은 결코 수정해서는 안 되지만, `template1`에는 객체를 추가할 수 있으며 기본적으로 이 객체는 나중에 만드는 데이터베이스에 복사됩니다. 자세한 내용은 [22.3절](manage-ag-templatedbs.md)을 참고하세요.

`initdb`는 지정한 데이터 디렉터리를 만들려고 시도하지만, 원하는 데이터 디렉터리의 상위 디렉터리를 root가 소유하고 있으면 권한이 없을 수 있습니다. 그러한 구성에서 초기화하려면 root로 빈 데이터 디렉터리를 만든 다음 `chown`을 사용하여 그 디렉터리의 소유권을 데이터베이스 사용자 계정에 할당하고, `su`로 데이터베이스 사용자가 되어 `initdb`를 실행하세요.

서버는 `initdb`가 만드는 파일과 디렉터리에 접근할 수 있어야 하므로, `initdb`는 서버 프로세스를 소유할 사용자로 실행해야 합니다. 서버는 root로 실행할 수 없으므로 `initdb`도 root로 실행해서는 안 됩니다. (실제로 실행을 거부합니다.)

보안상의 이유로 `initdb`가 만든 새 클러스터는 기본적으로 클러스터 소유자만 접근할 수 있습니다. `--allow-group-access` 옵션은 클러스터 소유자와 같은 그룹에 속한 모든 사용자가 클러스터의 파일을 읽을 수 있게 합니다. 이는 권한이 없는 사용자로 백업을 수행하는 데 유용합니다.

`initdb`는 데이터베이스 클러스터의 기본 로케일과 문자 집합 인코딩을 초기화합니다. 이들은 데이터베이스를 만들 때 각 데이터베이스마다 따로 설정할 수도 있습니다. `initdb`는 다른 모든 데이터베이스의 기본값이 될 템플릿 데이터베이스에 대해 이 설정을 결정합니다.

기본적으로 `initdb`는 로케일 공급자 `libc`를 사용합니다([23.1.4절](locale.md#LOCALE-PROVIDERS) 참고). `libc` 로케일 공급자는 환경에서 로케일 설정을 가져오고, 로케일 설정에서 인코딩을 결정합니다.

클러스터에 다른 로케일을 선택하려면 `--locale` 옵션을 사용하세요. 개별 로케일 범주의 값을 설정하는 개별 옵션 `--lc-*`와 `--icu-locale`(아래 참고)도 있습니다. 로케일 범주마다 일관되지 않은 설정을 사용하면 무의미한 결과가 나올 수 있으므로 주의해서 사용해야 한다는 점에 유의하세요.

또는 `--locale-provider=icu`를 지정하여 `initdb`가 ICU 라이브러리를 사용해 로케일 서비스를 제공하게 할 수 있습니다. 서버가 ICU 지원으로 빌드되어 있어야 합니다. 적용할 특정 ICU 로케일 ID를 선택하려면 `--icu-locale` 옵션을 사용하세요. 구현상의 이유와 레거시 코드 지원을 위해, ICU 로케일 공급자를 사용하더라도 `initdb`는 여전히 libc 로케일 설정을 선택하고 초기화한다는 점에 유의하세요.

`initdb`는 실행될 때 자신이 선택한 로케일 설정을 출력합니다. 요구 사항이 복잡하거나 옵션을 여러 개 지정했으면 결과가 의도한 것과 일치하는지 확인하는 것이 좋습니다.

로케일 설정에 관한 자세한 내용은 [23.1절](locale.md)에서 찾을 수 있습니다.

기본 인코딩을 변경하려면 `--encoding`을 사용하세요. 자세한 내용은 [23.3절](multibyte.md)에서 찾을 수 있습니다.

## 옵션

<a id="APP-INITDB-OPTION-AUTH"></a>`-A authmethod`
`--auth=authmethod`
:   이 옵션은 `pg_hba.conf`(`host`와 `local` 줄)에서 로컬 사용자에게 사용하는 기본 인증 방법을 지정합니다. 유효한 값의 개요는 [20.1절](auth-pg-hba-conf.md)을 참고하세요.

    `initdb`는 복제가 아닌 연결과 복제 연결 모두에 대해, 지정한 인증 방법을 사용하는 `pg_hba.conf` 항목을 미리 채워 넣습니다.

    시스템의 모든 로컬 사용자를 신뢰하지 않는다면 `trust`를 사용하지 마세요. `trust`는 설치를 쉽게 하기 위한 기본값입니다.

<a id="APP-INITDB-OPTION-AUTH-HOST"></a>`--auth-host=authmethod`
:   이 옵션은 `pg_hba.conf`(`host` 줄)에서 TCP/IP 연결을 통한 로컬 사용자에게 사용하는 인증 방법을 지정합니다.

<a id="APP-INITDB-OPTION-AUTH-LOCAL"></a>`--auth-local=authmethod`
:   이 옵션은 `pg_hba.conf`(`local` 줄)에서 유닉스 도메인 소켓 연결을 통한 로컬 사용자에게 사용하는 인증 방법을 지정합니다.

<a id="APP-INITDB-OPTION-PGDATA"></a>`-D datadir`
`--pgdata=datadir`
:   이 옵션은 데이터베이스 클러스터를 저장할 디렉터리를 지정합니다. `initdb`에 필요한 유일한 정보이지만, `PGDATA` 환경 변수를 설정하면 쓰지 않아도 됩니다. 데이터베이스 서버(`postgres`)가 나중에 같은 변수로 데이터 디렉터리를 찾을 수 있으므로 이 방법이 편리할 수 있습니다.

<a id="APP-INITDB-OPTION-ENCODING"></a>`-E encoding`
`--encoding=encoding`
:   템플릿 데이터베이스의 인코딩을 선택합니다. 나중에 재정의하지 않는 한, 이것은 나중에 만드는 모든 데이터베이스의 기본 인코딩이 되기도 합니다. PostgreSQL 서버가 지원하는 문자 집합은 [23.3.1절](multibyte.md#MULTIBYTE-CHARSET-SUPPORTED)에서 설명합니다.

    기본적으로 템플릿 데이터베이스 인코딩은 로케일에서 파생됩니다. [`--no-locale`](#APP-INITDB-OPTION-NO-LOCALE)을 지정하면(또는 이와 동등하게 로케일이 `C`나 `POSIX`이면) 기본값은 ICU 공급자의 경우 `UTF8`이고 `libc` 공급자의 경우 `SQL_ASCII`입니다.

<a id="APP-INITDB-ALLOW-GROUP-ACCESS"></a>`-g`
`--allow-group-access`
:   클러스터 소유자와 같은 그룹에 속한 사용자가 `initdb`가 만든 모든 클러스터 파일을 읽을 수 있게 합니다. Windows는 POSIX 스타일의 그룹 권한을 지원하지 않으므로 Windows에서는 이 옵션이 무시됩니다.

<a id="APP-INITDB-ICU-LOCALE"></a>`--icu-locale=locale`
:   ICU 공급자를 사용할 때 ICU 로케일을 지정합니다. 로케일 지원은 [23.1절](locale.md)에서 설명합니다.

<a id="APP-INITDB-ICU-RULES"></a>`--icu-rules=rules`
:   기본 콜레이션의 동작을 사용자 정의하기 위한 추가 콜레이션 규칙을 지정합니다. ICU에서만 지원됩니다.

<a id="APP-INITDB-DATA-CHECKSUMS"></a>`-k`
`--data-checksums`
:   데이터 페이지에 체크섬을 사용하여, 그렇지 않으면 드러나지 않을 I/O 시스템으로 인한 손상을 감지하는 데 도움을 줍니다. 이는 기본적으로 활성화되어 있습니다. 체크섬을 비활성화하려면 [`--no-data-checksums`](#APP-INITDB-NO-DATA-CHECKSUMS)를 사용하세요.

    체크섬을 활성화하면 성능이 약간 저하될 수 있습니다. 설정하면 모든 데이터베이스의 모든 객체에 대해 체크섬이 계산됩니다. 모든 체크섬 실패는 [`pg_stat_database`](monitoring-stats.md#MONITORING-PG-STAT-DATABASE-VIEW) 뷰에 보고됩니다. 자세한 내용은 [28.2절](checksums.md)을 참고하세요.

<a id="APP-INITDB-OPTION-LOCALE"></a>`--locale=locale`
:   데이터베이스 클러스터의 기본 로케일을 설정합니다. 이 옵션을 지정하지 않으면 `initdb`가 실행되는 환경에서 로케일을 상속받습니다. 로케일 지원은 [23.1절](locale.md)에서 설명합니다.

    `--locale-provider`가 `builtin`이면 `--locale`이나 `--builtin-locale`을 지정해야 하며 `C`, `C.UTF-8`, `PG_UNICODE_FAST` 가운데 하나로 설정해야 합니다.

<a id="APP-INITDB-OPTION-LC-COLLATE"></a>`--lc-collate=locale`
`--lc-ctype=locale`
`--lc-messages=locale`
`--lc-monetary=locale`
`--lc-numeric=locale`
`--lc-time=locale`
:   `--locale`과 같지만 지정한 범주의 로케일만 설정합니다.

<a id="APP-INITDB-OPTION-NO-LOCALE"></a>`--no-locale`
:   `--locale=C`와 동등합니다.

<a id="APP-INITDB-BUILTIN-LOCALE"></a>`--builtin-locale=locale`
:   builtin 공급자를 사용할 때의 로캘 이름을 지정합니다. 로캘 지원은 [23.1절](locale.md)에 설명되어 있습니다.

<a id="APP-INITDB-OPTION-LOCALE-PROVIDER"></a>`--locale-provider={builtin|libc|icu}`
:   이 옵션은 새 클러스터에 만들어지는 데이터베이스의 로케일 공급자를 설정합니다. 이후에 새 데이터베이스를 만들 때 `CREATE DATABASE` 명령에서 재정의할 수 있습니다. 기본값은 `libc`입니다([23.1.4절](locale.md#LOCALE-PROVIDERS) 참고).

<a id="APP-INITDB-NO-DATA-CHECKSUMS"></a>`--no-data-checksums`
:   데이터 체크섬을 활성화하지 않습니다.

<a id="APP-INITDB-OPTION-PWFILE"></a>`--pwfile=filename`
:   `initdb`가 파일에서 부트스트랩 슈퍼유저의 비밀번호를 읽게 합니다. 파일의 첫 번째 줄을 비밀번호로 사용합니다.

<a id="APP-INITDB-OPTION-TEXT-SEARCH-CONFIG"></a>`-T config`
`--text-search-config=config`
:   기본 텍스트 검색 구성을 설정합니다. 자세한 정보는 [default_text_search_config](runtime-config-client.md#GUC-DEFAULT-TEXT-SEARCH-CONFIG)를 참고하세요.

<a id="APP-INITDB-OPTION-USERNAME"></a>`-U username`
`--username=username`
:   *부트스트랩 슈퍼유저*의 사용자 이름을 설정합니다. 기본값은 `initdb`를 실행하는 운영 체제 사용자의 이름입니다.

<a id="APP-INITDB-OPTION-PWPROMPT"></a>`-W`
`--pwprompt`
:   `initdb`가 부트스트랩 슈퍼유저에게 지정할 비밀번호를 입력하라는 프롬프트를 표시하게 합니다. 비밀번호 인증을 사용할 계획이 없으면 중요하지 않습니다. 그렇지 않은 경우 비밀번호를 설정할 때까지 비밀번호 인증을 사용할 수 없습니다.

<a id="APP-INITDB-OPTION-WALDIR"></a>`-X directory`
`--waldir=directory`
:   이 옵션은 미리 쓰기 로그를 저장할 디렉터리를 지정합니다.

<a id="APP-INITDB-OPTION-WAL-SEGSIZE"></a>`--wal-segsize=size`
:   *WAL 세그먼트 크기*를 메가바이트 단위로 설정합니다. 이것은 WAL 로그에 있는 개별 파일의 크기입니다. 기본 크기는 16메가바이트입니다. 값은 1과 1024(메가바이트) 사이의 2의 거듭제곱이어야 합니다. 이 옵션은 초기화 중에만 설정할 수 있으며 나중에 변경할 수 없습니다.

    WAL 로그 전달이나 아카이브의 세분성을 제어하기 위해 이 크기를 조정하는 것이 유용할 수 있습니다. 또한 WAL의 양이 많은 데이터베이스에서는 디렉터리마다 있는 WAL 파일의 수 자체가 성능과 관리상의 문제가 될 수 있습니다. WAL 파일 크기를 늘리면 WAL 파일의 수가 줄어듭니다.

덜 자주 사용되는 다른 옵션도 사용할 수 있습니다.

<a id="APP-INITDB-OPTION-SET"></a>`-c name=value`
`--set name=value`
:   `initdb` 중에 서버 매개변수 `name`을 `value`로 강제로 설정하고, 생성되는 `postgresql.conf` 파일에도 그 설정을 넣어 이후 서버 실행 시 적용되게 합니다. 이 옵션은 여러 매개변수를 설정하기 위해 두 번 이상 지정할 수 있습니다. 주로 환경 때문에 기본 매개변수로는 서버가 전혀 시작되지 않는 경우에 유용합니다.

<a id="APP-INITDB-OPTION-DEBUG"></a>`-d`
`--debug`
:   부트스트랩 백엔드의 디버깅 출력과, 일반 사용자에게는 별로 흥미롭지 않은 몇 가지 다른 메시지를 출력합니다. 부트스트랩 백엔드는 `initdb`가 카탈로그 테이블을 만드는 데 사용하는 프로그램입니다. 이 옵션은 엄청난 양의 극도로 지루한 출력을 생성합니다.

<a id="APP-INITDB-OPTION-DISCARD-CACHES"></a>`--discard-caches`
:   `debug_discard_caches=1` 옵션으로 부트스트랩 백엔드를 실행합니다. 매우 오랜 시간이 걸리며 심층 디버깅에만 유용합니다.

<a id="APP-INITDB-OPTION-L"></a>`-L directory`
:   데이터베이스 클러스터를 초기화하기 위해 `initdb`가 입력 파일을 어디에서 찾아야 하는지 지정합니다. 보통은 필요하지 않습니다. 위치를 명시적으로 지정해야 하면 알려 줍니다.

<a id="APP-INITDB-OPTION-NO-CLEAN"></a>`-n`
`--no-clean`
:   기본적으로 `initdb`는 오류 때문에 데이터베이스 클러스터를 완전히 만들 수 없다고 판단하면, 작업을 끝낼 수 없다는 것을 알기 전에 만들었을 수 있는 파일을 모두 제거합니다. 이 옵션은 정리를 하지 않게 하므로 디버깅에 유용합니다.

<a id="APP-INITDB-OPTION-NO-SYNC"></a>`-N`
`--no-sync`
:   기본적으로 `initdb`는 모든 파일이 디스크에 안전하게 기록되기를 기다립니다. 이 옵션을 사용하면 `initdb`가 기다리지 않고 반환하므로 더 빠르지만, 이후에 운영 체제가 충돌하면 데이터 디렉터리가 손상될 수 있습니다. 일반적으로 이 옵션은 테스트에 유용하지만 운영 설치를 만들 때는 사용해서는 안 됩니다.

<a id="APP-INITDB-OPTION-NO-SYNC-DATA-FILES"></a>`--no-sync-data-files`
:   기본적으로 `initdb`는 모든 데이터베이스 파일을 디스크에 안전하게 기록합니다. 이 옵션은 `initdb`가 개별 데이터베이스 디렉터리의 모든 파일, 데이터베이스 디렉터리 자체, 테이블스페이스 디렉터리, 즉 `base` 하위 디렉터리와 다른 테이블스페이스 디렉터리에 있는 모든 것의 동기화를 건너뛰게 합니다. `pg_wal`과 `pg_xact`에 있는 것과 같은 다른 파일은 `--no-sync` 옵션도 지정하지 않는 한 여전히 동기화됩니다.

    `--no-sync-data-files`를 `--sync-method=syncfs`와 함께 사용하면, `syncfs`는 전체 파일 시스템을 처리하므로 앞에서 언급한 파일과 디렉터리의 일부 또는 전부가 동기화된다는 점에 유의하세요.

    이 옵션은 주로, 건너뛴 파일이 디스크로 동기화되도록 따로 보장하는 도구에서 내부적으로 사용하기 위한 것입니다.

<a id="APP-INITDB-OPTION-NO-INSTRUCTIONS"></a>`--no-instructions`
:   기본적으로 `initdb`는 출력 끝에 클러스터를 시작하는 방법에 관한 안내를 씁니다. 이 옵션을 사용하면 그 안내가 생략됩니다. 이는 주로 `initdb`를 플랫폼별 동작으로 감싸는 도구에서 사용하기 위한 것으로, 그런 경우에는 그 안내가 맞지 않을 가능성이 높습니다.

<a id="APP-INITDB-OPTION-SHOW"></a>`-s`
`--show`
:   내부 설정을 표시하고 다른 작업은 하지 않고 종료합니다. initdb 설치를 디버깅하는 데 사용할 수 있습니다.

<a id="APP-INITDB-OPTION-SYNC-METHOD"></a>`--sync-method=method`
:   기본값인 `fsync`로 설정하면 `initdb`는 데이터 디렉터리의 모든 파일을 재귀적으로 열고 동기화합니다. 파일을 검색할 때 WAL 디렉터리와 구성된 각 테이블스페이스의 심볼릭 링크를 따라갑니다.

    Linux에서는 `syncfs`를 대신 사용하여, 데이터 디렉터리, WAL 파일, 각 테이블스페이스가 들어 있는 전체 파일 시스템을 동기화하도록 운영 체제에 요청할 수 있습니다. `syncfs`를 사용할 때 알아 두어야 할 주의 사항에 관한 정보는 [recovery_init_sync_method](runtime-config-error-handling.md#GUC-RECOVERY-INIT-SYNC-METHOD)를 참고하세요.

    `--no-sync`를 사용하면 이 옵션은 아무 효과가 없습니다.

<a id="APP-INITDB-OPTION-SYNC-ONLY"></a>`-S`
`--sync-only`
:   모든 데이터베이스 파일을 디스크에 안전하게 기록하고 종료합니다. 일반적인 initdb 작업은 전혀 수행하지 않습니다. 일반적으로 이 옵션은 [fsync](runtime-config-wal.md#GUC-FSYNC)를 `off`에서 `on`으로 변경한 후 신뢰할 수 있는 복구를 보장하는 데 유용합니다.

기타 옵션은 다음과 같습니다.

<a id="APP-INITDB-OPTION-VERSION"></a>`-V`
`--version`
:   initdb 버전을 출력하고 종료합니다.

<a id="APP-INITDB-OPTION-HELP"></a>`-?`
`--help`
:   initdb 명령줄 인수에 관한 도움말을 표시하고 종료합니다.

## 환경

<a id="APP-INITDB-ENVIRONMENT-PGDATA"></a>`PGDATA`
:   데이터베이스 클러스터를 저장할 디렉터리를 지정합니다. `-D` 옵션을 사용하여 재정의할 수 있습니다.

<a id="APP-INITDB-ENVIRONMENT-PG-COLOR"></a>`PG_COLOR`
:   진단 메시지에 색상을 사용할지 지정합니다. 가능한 값은 `always`, `auto`, `never`입니다.

<a id="APP-INITDB-ENVIRONMENT-TZ"></a>`TZ`
:   만들어지는 데이터베이스 클러스터의 기본 시간대를 지정합니다. 값은 전체 시간대 이름이어야 합니다([8.5.3절](datatype-datetime.md#DATATYPE-TIMEZONES) 참고).

## 참고

`initdb`는 `pg_ctl initdb`로 호출할 수도 있습니다.

## 함께 보기

-   [pg_ctl](app-pg-ctl.md)
-   [postgres](app-postgres.md)
-   [20.1절](auth-pg-hba-conf.md)
