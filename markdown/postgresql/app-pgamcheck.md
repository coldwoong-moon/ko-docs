<!-- 원문: https://www.postgresql.org/docs/19/app-pgamcheck.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# pg_amcheck {#APP-PGAMCHECK}

pg_amcheck: 하나 이상의 PostgreSQL 데이터베이스에서 손상을 검사합니다

## 개요

```text
pg_amcheck [option]... [dbname]
```

## 설명

pg_amcheck는 하나 이상의 데이터베이스에 대해 [amcheck](amcheck.md)의 손상 검사 함수를 실행하는 것을 지원합니다. 검사할 스키마, 테이블, 인덱스와 수행할 검사의 종류, 검사를 병렬로 수행할지 여부, 병렬로 수행하는 경우 맺고 사용할 병렬 연결의 수를 선택하는 옵션이 있습니다.

현재 일반 테이블과 TOAST 테이블 릴레이션, 구체화된 뷰, 시퀀스, btree 인덱스만 지원됩니다. 다른 릴레이션 유형은 조용히 건너뜁니다.

`dbname`을 지정하는 경우 검사할 데이터베이스 하나의 이름이어야 하며, 다른 데이터베이스 선택 옵션이 없어야 합니다. 그렇지 않고 데이터베이스 선택 옵션이 있으면 일치하는 모든 데이터베이스가 검사됩니다. 그러한 옵션이 없으면 기본 데이터베이스가 검사됩니다. 데이터베이스 선택 옵션에는 `--all`, `--database`, `--exclude-database`가 포함됩니다. `--relation`, `--exclude-relation`, `--table`, `--exclude-table`, `--index`, `--exclude-index`도 포함되지만, 세 부분으로 된 패턴(예: `mydb*.myschema*.myrel*`)과 함께 사용하는 경우에만 포함됩니다. 마지막으로 `--schema`와 `--exclude-schema`를 두 부분으로 된 패턴(예: `mydb*.myschema*`)과 함께 사용하는 경우도 포함됩니다.

`dbname`은 [연결 문자열](https://www.postgresql.org/docs/19/libpq-connect.html#LIBPQ-CONNSTRING)일 수도 있습니다.

## 옵션

다음 명령줄 옵션은 무엇을 검사할지 제어합니다.

`-a`
`--all`
:   `--exclude-database`로 제외한 데이터베이스를 제외하고 모든 데이터베이스를 검사합니다.

`-d pattern`
`--database=pattern`
:   `--exclude-database`로 제외한 데이터베이스를 제외하고, 지정한 [`pattern`](app-psql.md#APP-PSQL-PATTERNS)과 일치하는 데이터베이스를 검사합니다. 이 옵션은 두 번 이상 지정할 수 있습니다.

`-D pattern`
`--exclude-database=pattern`
:   지정한 [`pattern`](app-psql.md#APP-PSQL-PATTERNS)과 일치하는 데이터베이스를 제외합니다. 이 옵션은 두 번 이상 지정할 수 있습니다.

`-i pattern`
`--index=pattern`
:   다른 방법으로 제외되지 않는 한, 지정한 [`pattern`](app-psql.md#APP-PSQL-PATTERNS)과 일치하는 인덱스를 검사합니다. 이 옵션은 두 번 이상 지정할 수 있습니다.

    이는 `--relation` 옵션과 비슷하지만, 인덱스에만 적용되고 다른 릴레이션 유형에는 적용되지 않습니다.

`-I pattern`
`--exclude-index=pattern`
:   지정한 [`pattern`](app-psql.md#APP-PSQL-PATTERNS)과 일치하는 인덱스를 제외합니다. 이 옵션은 두 번 이상 지정할 수 있습니다.

    이는 `--exclude-relation` 옵션과 비슷하지만, 인덱스에만 적용되고 다른 릴레이션 유형에는 적용되지 않습니다.

`-r pattern`
`--relation=pattern`
:   다른 방법으로 제외되지 않는 한, 지정한 [`pattern`](app-psql.md#APP-PSQL-PATTERNS)과 일치하는 릴레이션을 검사합니다. 이 옵션은 두 번 이상 지정할 수 있습니다.

    패턴은 `myrel*`과 같이 한정되지 않거나, `myschema*.myrel*`과 같이 스키마로 한정되거나, `mydb*.myschema*.myrel*`과 같이 데이터베이스와 스키마로 한정될 수 있습니다. 데이터베이스로 한정된 패턴은 일치하는 데이터베이스를 검사할 데이터베이스 목록에 추가합니다.

`-R pattern`
`--exclude-relation=pattern`
:   지정한 [`pattern`](app-psql.md#APP-PSQL-PATTERNS)과 일치하는 릴레이션을 제외합니다. 이 옵션은 두 번 이상 지정할 수 있습니다.

    `--relation`과 마찬가지로 [`pattern`](app-psql.md#APP-PSQL-PATTERNS)은 한정되지 않거나, 스키마로 한정되거나, 데이터베이스와 스키마로 한정될 수 있습니다.

`-s pattern`
`--schema=pattern`
:   다른 방법으로 제외되지 않는 한, 지정한 [`pattern`](app-psql.md#APP-PSQL-PATTERNS)과 일치하는 스키마의 테이블과 인덱스를 검사합니다. 이 옵션은 두 번 이상 지정할 수 있습니다.

    특정 패턴과 일치하는 스키마의 테이블만 선택하려면 `--table=SCHEMAPAT.* --no-dependent-indexes`와 같은 것을 사용하는 것을 고려하세요. 인덱스만 선택하려면 `--index=SCHEMAPAT.*`와 같은 것을 사용하는 것을 고려하세요.

    스키마 패턴은 데이터베이스로 한정할 수 있습니다. 예를 들어 `mydb*`와 일치하는 데이터베이스에서 `myschema*`와 일치하는 스키마를 선택하려면 `--schema=mydb*.myschema*`를 쓸 수 있습니다.

`-S pattern`
`--exclude-schema=pattern`
:   지정한 [`pattern`](app-psql.md#APP-PSQL-PATTERNS)과 일치하는 스키마의 테이블과 인덱스를 제외합니다. 이 옵션은 두 번 이상 지정할 수 있습니다.

    `--schema`와 마찬가지로 패턴은 데이터베이스로 한정할 수 있습니다.

`-t pattern`
`--table=pattern`
:   다른 방법으로 제외되지 않는 한, 지정한 [`pattern`](app-psql.md#APP-PSQL-PATTERNS)과 일치하는 테이블을 검사합니다. 이 옵션은 두 번 이상 지정할 수 있습니다.

    이는 `--relation` 옵션과 비슷하지만, 테이블, 구체화된 뷰, 시퀀스에만 적용되고 인덱스에는 적용되지 않습니다.

`-T pattern`
`--exclude-table=pattern`
:   지정한 [`pattern`](app-psql.md#APP-PSQL-PATTERNS)과 일치하는 테이블을 제외합니다. 이 옵션은 두 번 이상 지정할 수 있습니다.

    이는 `--exclude-relation` 옵션과 비슷하지만, 테이블, 구체화된 뷰, 시퀀스에만 적용되고 인덱스에는 적용되지 않습니다.

`--no-dependent-indexes`
:   기본적으로 테이블을 검사하면 `--index`나 `--relation`과 같은 옵션으로 명시적으로 선택하지 않았더라도 그 테이블의 모든 btree 인덱스도 검사합니다. 이 옵션은 그 동작을 억제합니다.

`--no-dependent-toast`
:   기본적으로 테이블을 검사하면 `--table`이나 `--relation`과 같은 옵션으로 명시적으로 선택하지 않았더라도 TOAST 테이블이 있는 경우 그것도 검사합니다. 이 옵션은 그 동작을 억제합니다.

`--no-strict-names`
:   기본적으로 `--database`, `--table`, `--index`, `--relation`의 인수와 일치하는 객체가 없으면 치명적인 오류입니다. 이 옵션은 그 오류를 경고로 낮춥니다.

다음 명령줄 옵션은 테이블의 검사를 제어합니다.

`--exclude-toast-pointers`
:   기본적으로 테이블에서 TOAST 포인터를 만날 때마다, TOAST 테이블에서 유효해 보이는 항목을 참조하는지 확인하기 위해 조회를 수행합니다. 이 검사는 상당히 느릴 수 있으며, 이 옵션을 사용하여 건너뛸 수 있습니다.

`--on-error-stop`
:   손상이 발견된 테이블의 첫 번째 페이지에 있는 모든 손상을 보고한 후, 그 테이블 릴레이션의 처리를 중지하고 다음 테이블이나 인덱스로 넘어갑니다.

    인덱스 검사는 항상 첫 번째 손상된 페이지 이후에 중지된다는 점에 유의하세요. 이 옵션은 테이블 릴레이션에 대해서만 의미가 있습니다.

`--skip=option`
:   `all-frozen`을 지정하면 테이블 손상 검사는 모든 테이블에서 모두 동결됨으로 표시된 페이지를 건너뜁니다.

    `all-visible`을 지정하면 테이블 손상 검사는 모든 테이블에서 모두 보임으로 표시된 페이지를 건너뜁니다.

    기본적으로 건너뛰는 페이지는 없습니다. 이는 `none`으로 지정할 수 있지만, 기본값이므로 언급할 필요가 없습니다.

`--startblock=block`
:   지정한 블록 번호에서 검사를 시작합니다. 검사하는 테이블 릴레이션의 블록이 이 수보다 적으면 오류가 발생합니다. 이 옵션은 인덱스에 적용되지 않으며, 아마도 하나의 테이블 릴레이션을 검사할 때만 유용할 것입니다. 추가 주의 사항은 `--endblock`을 참고하세요.

`--endblock=block`
:   지정한 블록 번호에서 검사를 끝냅니다. 검사하는 테이블 릴레이션의 블록이 이 수보다 적으면 오류가 발생합니다. 이 옵션은 인덱스에 적용되지 않으며, 아마도 하나의 테이블 릴레이션을 검사할 때만 유용할 것입니다. 일반 테이블과 TOAST 테이블을 모두 검사하면 이 옵션은 둘 다에 적용되지만, `--exclude-toast-pointers`를 사용하여 억제하지 않는 한 TOAST 포인터를 검증하는 동안 번호가 더 높은 TOAST 블록에 여전히 접근할 수 있습니다.

다음 명령줄 옵션은 B-tree 인덱스의 검사를 제어합니다.

`--checkunique`
:   검사하는, 고유 제약이 있는 각 인덱스에 대해 [amcheck](amcheck.md)의 `checkunique` 옵션을 사용하여 중복 항목 가운데 둘 이상이 인덱스에서 보이지 않는지 확인합니다.

`--heapallindexed`
:   검사하는 각 인덱스에 대해 [amcheck](amcheck.md)의 `heapallindexed` 옵션을 사용하여 모든 힙 튜플이 인덱스에 인덱스 튜플로 존재하는지 확인합니다.

`--parent-check`
:   검사하는 각 btree 인덱스에 대해 [amcheck](amcheck.md)의 `bt_index_parent_check` 함수를 사용합니다. 이 함수는 인덱스 검사 중에 부모/자식 관계에 대한 추가 검사를 수행합니다.

    기본적으로 amcheck의 `bt_index_check` 함수를 사용하지만, `--rootdescend` 옵션을 사용하면 암시적으로 `bt_index_parent_check`가 선택된다는 점에 유의하세요.

`--rootdescend`
:   검사하는 각 인덱스에 대해 [amcheck](amcheck.md)의 `rootdescend` 옵션을 사용하여, 각 튜플마다 루트 페이지에서 새 검색을 수행해 리프 수준에서 튜플을 다시 찾습니다.

    이 옵션을 사용하면 암시적으로 `--parent-check` 옵션도 선택됩니다.

    이 형태의 검증은 원래 btree 인덱스 기능의 개발을 돕기 위해 작성되었습니다. 실제로 발생하는 종류의 손상을 감지하는 데는 제한적으로만 쓸모가 있거나 전혀 쓸모가 없을 수도 있습니다. 또한 손상 검사에 상당히 더 오랜 시간이 걸리고 서버의 자원을 상당히 더 많이 소비하게 할 수 있습니다.

!!! warning "Warning"

    `--parent-check` 옵션이나 `--rootdescend` 옵션을 지정했을 때 B-tree 인덱스에 대해 수행하는 추가 검사에는 상대적으로 강한 릴레이션 수준 잠금이 필요합니다. 이 검사들은 `INSERT`, `UPDATE`, `DELETE` 명령의 동시 데이터 수정을 차단하는 유일한 검사입니다.

다음 명령줄 옵션은 서버에 대한 연결을 제어합니다.

`-h hostname`
`--host=hostname`
:   서버가 실행되고 있는 시스템의 호스트 이름을 지정합니다. 값이 슬래시로 시작하면 Unix 도메인 소켓의 디렉터리로 사용됩니다.

`-p port`
`--port=port`
:   서버가 연결을 수신 대기하는 TCP 포트나 로컬 Unix 도메인 소켓 파일 확장자를 지정합니다.

`-U`
`--username=username`
:   연결할 때 사용할 사용자 이름입니다.

`-w`
`--no-password`
:   비밀번호 프롬프트를 절대 표시하지 않습니다. 서버가 비밀번호 인증을 요구하는데 `.pgpass` 파일과 같은 다른 방법으로 비밀번호를 얻을 수 없으면 연결 시도가 실패합니다. 이 옵션은 비밀번호를 입력할 사용자가 없는 일괄 작업과 스크립트에서 유용할 수 있습니다.

`-W`
`--password`
:   pg_amcheck가 데이터베이스에 연결하기 전에 비밀번호를 묻는 프롬프트를 표시하도록 강제합니다.

    서버가 비밀번호 인증을 요구하면 pg_amcheck가 자동으로 비밀번호를 물으므로 이 옵션이 꼭 필요한 경우는 없습니다. 하지만 pg_amcheck는 서버가 비밀번호를 원한다는 것을 알아내는 데 연결 시도를 한 번 낭비합니다. 추가 연결 시도를 피하기 위해 `-W`를 입력할 만한 경우도 있습니다.

`--maintenance-db=dbname`
:   검사할 데이터베이스의 목록을 알아내는 데 사용할 데이터베이스나 [연결 문자열](https://www.postgresql.org/docs/19/libpq-connect.html#LIBPQ-CONNSTRING)을 지정합니다. `--all`도, 데이터베이스 패턴이 포함된 옵션도 사용하지 않으면 그러한 연결이 필요하지 않으며 이 옵션은 아무 작업도 하지 않습니다. 그렇지 않으면 이 옵션의 값에 포함된, 데이터베이스 이름 이외의 모든 연결 문자열 매개변수가 검사할 데이터베이스에 연결할 때도 사용됩니다. 이 옵션을 생략하면 기본값은 `postgres`이며, 그것이 실패하면 `template1`입니다.

다른 옵션도 사용할 수 있습니다.

`-e`
`--echo`
:   서버로 보내는 모든 SQL을 표준 출력에 에코합니다.

`-j num`
`--jobs=num`
:   서버에 대한 `num`개의 동시 연결과 검사할 객체당 하나씩의 연결 가운데 더 적은 쪽을 사용합니다.

    기본적으로 하나의 연결을 사용합니다.

`-P`
`--progress`
:   진행 상황 정보를 표시합니다. 진행 상황 정보에는 검사가 완료된 릴레이션의 수와 그 릴레이션들의 총크기가 포함됩니다. 최종적으로 검사할 릴레이션의 총수와 그 릴레이션들의 추정 크기도 포함됩니다.

`-v`
`--verbose`
:   더 많은 메시지를 출력합니다. 특히 검사하는 각 릴레이션마다 메시지를 출력하고, 서버 오류에 대해 표시되는 세부 정보의 수준을 높입니다.

`-V`
`--version`
:   pg_amcheck 버전을 출력하고 종료합니다.

`--install-missing`
`--install-missing=schema`
:   데이터베이스를 검사하는 데 필요한 확장 가운데 누락된 것을 설치합니다. 아직 설치되어 있지 않으면 각 확장의 객체가 지정한 `schema`에 설치되며, 지정하지 않으면 스키마 `pg_catalog`에 설치됩니다.

    현재 필요한 확장은 [amcheck](amcheck.md)뿐입니다.

`-?`
`--help`
:   pg_amcheck 명령줄 인수에 관한 도움말을 표시하고 종료합니다.

## 환경

`pg_amcheck`도 대부분의 다른 PostgreSQL 유틸리티와 마찬가지로 libpq가 지원하는 환경 변수를 사용합니다([32.15절](https://www.postgresql.org/docs/19/libpq-envars.html) 참고).

환경 변수 `PG_COLOR`는 진단 메시지에 색을 사용할지 여부를 지정합니다. 가능한 값은 `always`, `auto`, `never`입니다.

## 참고

pg_amcheck는 PostgreSQL 14.0 이상에서 동작하도록 설계되었습니다.

## 함께 보기

-   [amcheck](amcheck.md)
