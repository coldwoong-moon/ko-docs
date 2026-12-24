<!-- 원문: https://www.postgresql.org/docs/19/postgres-fdw.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# F.40. postgres_fdw: 외부 PostgreSQL 서버에 저장된 데이터에 접근 {#POSTGRES-FDW}

`postgres_fdw` 모듈은 외부 PostgreSQL 서버에 저장된 데이터에 접근하는 데 사용할 수 있는 외부 데이터 래퍼 `postgres_fdw`를 제공합니다.

이 모듈이 제공하는 기능은 더 오래된 [dblink](https://www.postgresql.org/docs/19/dblink.html) 모듈의 기능과 상당 부분 겹칩니다. 하지만 `postgres_fdw`는 원격 테이블에 접근하는 데 더 투명하고 표준을 준수하는 구문을 제공하며, 많은 경우 성능이 더 좋을 수 있습니다.

`postgres_fdw`를 사용하여 원격으로 접근하도록 준비하려면 다음과 같이 합니다.

1.  [CREATE EXTENSION](sql-createextension.md)을 사용하여 `postgres_fdw` 확장을 설치합니다.

2.  [CREATE SERVER](sql-createserver.md)를 사용하여, 연결하려는 각 원격 데이터베이스를 나타내는 외부 서버 객체를 만듭니다. `user`와 `password`를 제외한 연결 정보를 서버 객체의 옵션으로 지정합니다.

3.  [CREATE USER MAPPING](sql-createusermapping.md)을 사용하여, 각 외부 서버에 접근할 수 있게 하려는 각 데이터베이스 사용자마다 사용자 매핑을 만듭니다. 사용할 원격 사용자 이름과 비밀번호를 사용자 매핑의 `user`와 `password` 옵션으로 지정합니다.

4.  [CREATE FOREIGN TABLE](sql-createforeigntable.md)이나 [IMPORT FOREIGN SCHEMA](sql-importforeignschema.md)를 사용하여, 접근하려는 각 원격 테이블마다 외부 테이블을 만듭니다. 외부 테이블의 열은 참조하는 원격 테이블과 일치해야 합니다. 하지만 올바른 원격 이름을 외부 테이블 객체의 옵션으로 지정하면 원격 테이블과 다른 테이블 이름이나 열 이름을 사용할 수 있습니다.

이제 외부 테이블에서 `SELECT`하기만 하면 기반 원격 테이블에 저장된 데이터에 접근할 수 있습니다. `INSERT`, `UPDATE`, `DELETE`, `COPY`, `TRUNCATE`를 사용하여 원격 테이블을 수정할 수도 있습니다. (물론 사용자 매핑에 지정한 원격 사용자에게 이러한 작업을 할 권한이 있어야 합니다.)

`SELECT`, `UPDATE`, `DELETE`, `TRUNCATE`에 지정한 `ONLY` 옵션은 원격 테이블에 접근하거나 수정할 때 아무 효과가 없다는 점에 유의하세요.

`postgres_fdw`는 현재 `ON CONFLICT DO SELECT/UPDATE` 절이 있는 `INSERT` 문을 지원하지 않는다는 점에 유의하세요. 하지만 고유 인덱스 추론 지정을 생략하면 `ON CONFLICT DO NOTHING` 절은 지원됩니다. 또한 `postgres_fdw`는 파티션된 테이블에서 실행한 `UPDATE` 문이 일으키는 행 이동을 지원하지만, 이동한 행을 삽입할 대상으로 선택된 원격 파티션이 같은 명령의 다른 곳에서 업데이트될 `UPDATE` 대상 파티션이기도 한 경우는 현재 처리하지 못한다는 점에도 유의하세요.

일반적으로 외부 테이블의 열은 원격 테이블의 참조되는 열과 정확히 같은 데이터 타입으로, 그리고 해당하는 경우 정확히 같은 콜레이션으로 선언하는 것이 좋습니다. `postgres_fdw`는 현재 필요에 따라 데이터 타입 변환을 수행하는 데 상당히 관대하지만, 타입이나 콜레이션이 일치하지 않으면 원격 서버가 쿼리 조건을 로컬 서버와 다르게 해석하기 때문에 놀라운 의미상의 이상 현상이 발생할 수 있습니다.

외부 테이블은 기반 원격 테이블보다 열이 적거나 열 순서가 다르게 선언할 수 있다는 점에 유의하세요. 원격 테이블의 열과는 위치가 아니라 이름으로 대응시킵니다.

## F.40.1. postgres_fdw의 FDW 옵션 {#POSTGRES-FDW-OPTIONS}

### F.40.1.1. 연결 옵션 {#POSTGRES-FDW-OPTIONS-CONNECTION}

`postgres_fdw` 외부 데이터 래퍼를 사용하는 외부 서버는 [32.1.2절](https://www.postgresql.org/docs/19/libpq-connect.html#LIBPQ-PARAMKEYWORDS)에 설명된, libpq가 연결 문자열에서 받아들이는 것과 같은 옵션을 가질 수 있습니다. 단, 다음 옵션은 허용되지 않거나 특별하게 처리됩니다.

-   `user`, `password`, `sslpassword`(대신 사용자 매핑에 지정하거나 서비스 파일을 사용하세요)

-   `client_encoding`(로컬 서버 인코딩에서 자동으로 설정됩니다)

-   `application_name` - 연결과 [postgres_fdw.application_name](#GUC-PGFDW-APPLICATION-NAME) 가운데 *어느 한쪽 또는 양쪽 모두*에 나타날 수 있습니다. 둘 다 있으면 `postgres_fdw.application_name`이 연결 설정을 재정의합니다. libpq와 달리 `postgres_fdw`에서는 `application_name`에 "이스케이프 시퀀스"를 포함할 수 있습니다. 자세한 내용은 [postgres_fdw.application_name](#GUC-PGFDW-APPLICATION-NAME)을 참고하세요.

-   `fallback_application_name`(항상 `postgres_fdw`로 설정됩니다)

-   `sslkey`와 `sslcert` - 연결과 사용자 매핑 가운데 *어느 한쪽 또는 양쪽 모두*에 나타날 수 있습니다. 둘 다 있으면 사용자 매핑 설정이 연결 설정을 재정의합니다.

슈퍼유저만 `sslcert`나 `sslkey` 설정이 있는 사용자 매핑을 만들거나 수정할 수 있습니다.

슈퍼유저가 아닌 사용자는 비밀번호 인증이나 GSSAPI 위임된 자격 증명을 사용하여 외부 서버에 연결할 수 있으므로, 비밀번호 인증이 필요한 경우 슈퍼유저가 아닌 사용자에게 속한 사용자 매핑에 `password` 옵션을 지정하세요.

슈퍼유저는 사용자 매핑 옵션 `password_required 'false'`를 설정하여 사용자 매핑별로 이 검사를 재정의할 수 있습니다. 예를 들면 다음과 같습니다.

```sql
ALTER USER MAPPING FOR some_non_superuser SERVER loopback_nopw
OPTIONS (ADD password_required 'false');
```

권한이 없는 사용자가 postgres 서버를 실행하는 유닉스 사용자의 인증 권한을 악용하여 슈퍼유저 권한으로 상승하는 것을 막기 위해, 슈퍼유저만 사용자 매핑에 이 옵션을 설정할 수 있습니다.

CVE-2007-3278과 CVE-2007-6601에 따라, 이 때문에 매핑된 사용자가 매핑된 데이터베이스에 슈퍼유저로 연결할 수 있게 되지 않도록 주의해야 합니다. `public` 역할에는 `password_required=false`를 설정하지 마세요. 매핑된 사용자는 postgres 서버를 실행하는 시스템 사용자의 유닉스 홈 디렉터리에 있는 모든 클라이언트 인증서, `.pgpass`, `.pg_service.conf` 등을 잠재적으로 사용할 수 있다는 점을 염두에 두세요. (홈 디렉터리를 찾는 방법에 관한 자세한 내용은 [32.16절](https://www.postgresql.org/docs/19/libpq-pgpass.html)을 참고하세요.) 또한 `peer`나 `ident` 인증과 같은 인증 모드가 부여한 모든 신뢰 관계도 사용할 수 있습니다.

### F.40.1.2. 객체 이름 옵션 {#POSTGRES-FDW-OPTIONS-OBJECT-NAME}

이 옵션을 사용하여 원격 PostgreSQL 서버로 보내는 SQL 문에서 사용하는 이름을 제어할 수 있습니다. 기반 원격 테이블의 이름과 다른 이름으로 외부 테이블을 만들 때 이 옵션이 필요합니다.

`schema_name` (`string`)
:   외부 테이블에 지정할 수 있는 이 옵션은 원격 서버에서 외부 테이블에 사용할 스키마 이름을 지정합니다. 이 옵션을 생략하면 외부 테이블이 속한 스키마의 이름이 사용됩니다.

`table_name` (`string`)
:   외부 테이블에 지정할 수 있는 이 옵션은 원격 서버에서 외부 테이블에 사용할 테이블 이름을 지정합니다. 이 옵션을 생략하면 외부 테이블의 이름이 사용됩니다.

`column_name` (`string`)
:   외부 테이블의 열에 지정할 수 있는 이 옵션은 원격 서버에서 그 열에 사용할 열 이름을 지정합니다. 이 옵션을 생략하면 열의 이름이 사용됩니다.

### F.40.1.3. 비용 추정 옵션 {#POSTGRES-FDW-OPTIONS-COST-ESTIMATION}

`postgres_fdw`는 원격 서버에 쿼리를 실행하여 원격 데이터를 가져오므로, 이상적으로 외부 테이블 스캔의 추정 비용은 원격 서버에서 수행하는 데 드는 비용에 약간의 통신 오버헤드를 더한 값이어야 합니다. 그러한 추정치를 얻는 가장 신뢰할 수 있는 방법은 원격 서버에 물어본 다음 오버헤드를 위해 얼마를 더하는 것입니다. 하지만 간단한 쿼리에서는 비용 추정치를 얻기 위해 추가 원격 쿼리의 비용을 들일 가치가 없을 수 있습니다. 그래서 `postgres_fdw`는 비용 추정 방법을 제어하는 다음 옵션을 제공합니다.

`use_remote_estimate` (`boolean`)
:   외부 테이블이나 외부 서버에 지정할 수 있는 이 옵션은 `postgres_fdw`가 비용 추정치를 얻기 위해 원격 `EXPLAIN` 명령을 실행할지 제어합니다. 외부 테이블의 설정은 그 서버의 설정을 재정의하지만 해당 테이블에 대해서만 재정의합니다. 기본값은 `false`입니다.

`fdw_startup_cost` (`floating point`)
:   외부 서버에 지정할 수 있는 이 옵션은 그 서버의 모든 외부 테이블 스캔의 추정 시작 비용에 더하는 부동소수점 값입니다. 이는 연결을 맺고, 원격 쪽에서 쿼리를 구문 분석하고 계획을 수립하는 등의 추가 오버헤드를 나타냅니다. 기본값은 `100`입니다.

`fdw_tuple_cost` (`floating point`)
:   외부 서버에 지정할 수 있는 이 옵션은 그 서버의 외부 테이블 스캔에서 튜플당 추가 비용으로 사용하는 부동소수점 값입니다. 이는 서버 간 데이터 전송의 추가 오버헤드를 나타냅니다. 원격 서버에 대한 네트워크 지연이 더 높거나 낮은 것을 반영하기 위해 이 숫자를 늘리거나 줄일 수 있습니다. 기본값은 `0.2`입니다.

`use_remote_estimate`가 참이면 `postgres_fdw`는 원격 서버에서 행 수와 비용 추정치를 얻은 다음 비용 추정치에 `fdw_startup_cost`와 `fdw_tuple_cost`를 더합니다. `use_remote_estimate`가 거짓이면 `postgres_fdw`는 로컬에서 행 수와 비용을 추정한 다음 비용 추정치에 `fdw_startup_cost`와 `fdw_tuple_cost`를 더합니다. 원격 테이블 통계의 로컬 사본을 사용할 수 없으면 이 로컬 추정은 그다지 정확하지 않을 가능성이 높습니다. 로컬 통계를 갱신하는 방법은 외부 테이블에 [ANALYZE](sql-analyze.md)를 실행하는 것입니다. 그러면 원격 테이블을 스캔한 다음 마치 로컬 테이블인 것처럼 통계를 계산하고 저장합니다. 로컬 통계를 유지하는 것은 원격 테이블에 대한 쿼리별 계획 수립 오버헤드를 줄이는 유용한 방법일 수 있지만, 원격 테이블이 자주 업데이트되면 로컬 통계는 곧 쓸모없어집니다.

다음 옵션은 그러한 `ANALYZE` 작업이 어떻게 동작하는지 제어합니다.

`analyze_sampling` (`string`)
:   외부 테이블이나 외부 서버에 지정할 수 있는 이 옵션은 외부 테이블에 대한 `ANALYZE`가 원격 쪽에서 데이터를 샘플링할지, 아니면 모든 데이터를 읽어 전송하고 로컬에서 샘플링을 수행할지 결정합니다. 지원되는 값은 `off`, `random`, `system`, `bernoulli`, `auto`입니다. `off`는 원격 샘플링을 비활성화하므로 모든 데이터가 전송되어 로컬에서 샘플링됩니다. `random`은 `random()` 함수를 사용하여 반환되는 행을 선택하는 방식으로 원격 샘플링을 수행하고, `system`과 `bernoulli`는 같은 이름의 내장 `TABLESAMPLE` 방법을 사용합니다. `random`은 모든 원격 서버 버전에서 동작하지만 `TABLESAMPLE`은 9.5부터만 지원됩니다. `auto`(기본값)는 권장되는 샘플링 방법을 자동으로 고릅니다. 현재는 원격 서버 버전에 따라 `bernoulli`나 `random`을 의미합니다.

`import_stats` (`boolean`)
:   외부 테이블이나 외부 서버에 지정할 수 있는 이 옵션은, 외부 테이블에 대한 `ANALYZE`가 대신 원격 테이블의 기존 통계를 가져와 (외부 테이블 열의 `n_distinct` 옵션을 적용하지 않고) 그 통계를 로컬 서버로 직접 임포트하려고 시도할지 결정합니다. 시도가 실패하면 외부 테이블에 대한 행 샘플링으로 통계를 수집합니다. 이 옵션은 원격 테이블이 일반 통계를 가질 수 있는 것(상속되지 않은 테이블과 구체화된 뷰)인 경우에만 유용합니다. 이 옵션을 사용할 때 원격 테이블의 기존 통계가 최신 상태인지 확인하는 것은 *사용자의 책임입니다*. 기본값은 `false`입니다.

    외부 테이블이 파티션된 테이블의 파티션이면, 이 설정과 관계없이 파티션된 테이블을 분석할 때는 여전히 외부 테이블에 대한 행 샘플링이 이루어집니다. 반면 이 옵션이 활성화된 상태에서 외부 테이블을 직접 분석하면 먼저 원격 통계를 가져와 임포트하려고 시도합니다.

    이 옵션은 현재 원격 테이블이 상속된(또는 한때 상속되었던) 경우를 지원하지 않는다는 점에 유의하세요. 이는 구현상의 제한이며 향후 릴리스에서 수정될 수 있습니다.

### F.40.1.4. 원격 실행 옵션 {#POSTGRES-FDW-OPTIONS-REMOTE-EXECUTION}

기본적으로 내장 연산자와 함수를 사용하는 `WHERE` 절만 원격 서버에서 실행하는 것이 고려됩니다. 내장되지 않은 함수가 포함된 절은 행을 가져온 후 로컬에서 검사합니다. 그러한 함수를 원격 서버에서 사용할 수 있고 로컬에서와 같은 결과를 생성한다고 믿을 수 있으면, 그러한 `WHERE` 절을 원격 실행을 위해 보내서 성능을 향상시킬 수 있습니다. 이 동작은 다음 옵션을 사용하여 제어할 수 있습니다.

`extensions` (`string`)
:   이 옵션은 로컬 서버와 원격 서버 모두에 호환되는 버전으로 설치된 PostgreSQL 확장 이름의 쉼표로 구분된 목록입니다. 불변이고 목록에 있는 확장에 속하는 함수와 연산자는 원격 서버로 보낼 수 있는 것으로 간주됩니다. 이 옵션은 외부 서버에만 지정할 수 있으며 테이블별로는 지정할 수 없습니다.

    `extensions` 옵션을 사용할 때, 목록에 있는 확장이 로컬 서버와 원격 서버 모두에 존재하고 동일하게 동작하도록 하는 것은 *사용자의 책임입니다*. 그렇지 않으면 원격 쿼리가 실패하거나 예기치 않게 동작할 수 있습니다.

`fetch_size` (`integer`)
:   이 옵션은 `postgres_fdw`가 각 가져오기 작업에서 가져와야 하는 행 수를 지정합니다. 외부 테이블이나 외부 서버에 지정할 수 있습니다. 테이블에 지정한 옵션은 서버에 지정한 옵션을 재정의합니다. 기본값은 `100`입니다.

`batch_size` (`integer`)
:   이 옵션은 `postgres_fdw`가 각 삽입 작업에서 삽입해야 하는 행 수를 지정합니다. 외부 테이블이나 외부 서버에 지정할 수 있습니다. 테이블에 지정한 옵션은 서버에 지정한 옵션을 재정의합니다. 기본값은 `1`입니다.

    `postgres_fdw`가 한 번에 삽입하는 실제 행 수는 열의 수와 제공된 `batch_size` 값에 따라 달라진다는 점에 유의하세요. 배치는 하나의 쿼리로 실행되며, (`postgres_fdw`가 원격 서버에 연결하는 데 사용하는) libpq 프로토콜은 하나의 쿼리에 있는 매개변수의 수를 65535개로 제한합니다. 열의 수 \* `batch_size`가 이 제한을 초과하면 오류를 피하기 위해 `batch_size`가 조정됩니다.

    이 옵션은 외부 테이블로 복사할 때도 적용됩니다. 그 경우 `postgres_fdw`가 한 번에 복사하는 실제 행 수는 삽입의 경우와 비슷한 방식으로 결정되지만, `COPY` 명령의 구현상 제한 때문에 최대 1000개로 제한됩니다.

### F.40.1.5. 비동기 실행 옵션 {#POSTGRES-FDW-OPTIONS-ASYNCHRONOUS-EXECUTION}

`postgres_fdw`는 비동기 실행을 지원하며, 성능을 향상시키기 위해 `Append` 노드의 여러 부분을 순차적으로가 아니라 동시에 실행합니다. 이 실행은 다음 옵션을 사용하여 제어할 수 있습니다.

`async_capable` (`boolean`)
:   이 옵션은 `postgres_fdw`가 비동기 실행을 위해 외부 테이블을 동시에 스캔하도록 허용할지 제어합니다. 외부 테이블이나 외부 서버에 지정할 수 있습니다. 테이블 수준 옵션은 서버 수준 옵션을 재정의합니다. 기본값은 `false`입니다.

    외부 서버에서 반환되는 데이터가 일관되도록 보장하기 위해, `postgres_fdw`는 지정한 외부 서버에 대해 연결을 하나만 열고, 여러 외부 테이블이 관련되어 있더라도 그 테이블들에 서로 다른 사용자 매핑이 적용되지 않는 한 그 서버에 대한 모든 쿼리를 순차적으로 실행합니다. 그러한 경우 이 옵션을 비활성화하여 쿼리를 비동기적으로 실행하는 것과 관련된 오버헤드를 없애는 것이 성능에 더 좋을 수 있습니다.

    비동기 실행은 `Append` 노드에 비동기적으로 실행되는 하위 계획뿐만 아니라 동기적으로 실행되는 하위 계획이 들어 있는 경우에도 적용됩니다. 그러한 경우 비동기 하위 계획이 `postgres_fdw`를 사용하여 처리되는 것이면, 적어도 하나의 동기 하위 계획이 모든 튜플을 반환한 후에야 비동기 하위 계획의 튜플이 반환됩니다. 비동기 하위 계획이 외부 서버로 보낸 비동기 쿼리의 결과를 기다리는 동안 그 동기 하위 계획이 실행되기 때문입니다. 이 동작은 향후 릴리스에서 변경될 수 있습니다.

### F.40.1.6. 트랜잭션 관리 옵션 {#POSTGRES-FDW-OPTIONS-TRANSACTION-MANAGEMENT}

트랜잭션 관리 절에 설명된 것처럼 `postgres_fdw`에서 트랜잭션은 해당하는 원격 트랜잭션을 만들어 관리하고, 서브트랜잭션은 해당하는 원격 서브트랜잭션을 만들어 관리합니다. 여러 원격 트랜잭션이 현재 로컬 트랜잭션에 관련되어 있으면, 기본적으로 `postgres_fdw`는 로컬 트랜잭션이 커밋되거나 중단될 때 그 원격 트랜잭션들을 순차적으로 커밋하거나 중단합니다. 여러 원격 서브트랜잭션이 현재 로컬 서브트랜잭션에 관련되어 있으면, 기본적으로 `postgres_fdw`는 로컬 서브트랜잭션이 커밋되거나 중단될 때 그 원격 서브트랜잭션들을 순차적으로 커밋하거나 중단합니다. 다음 옵션으로 성능을 향상시킬 수 있습니다.

`parallel_commit` (`boolean`)
:   이 옵션은 로컬 트랜잭션이 커밋될 때, 로컬 트랜잭션에서 외부 서버에 연 원격 트랜잭션들을 `postgres_fdw`가 병렬로 커밋할지 제어합니다. 이 설정은 원격 및 로컬 서브트랜잭션에도 적용됩니다. 이 옵션은 외부 서버에만 지정할 수 있으며 테이블별로는 지정할 수 없습니다. 기본값은 `false`입니다.

`parallel_abort` (`boolean`)
:   이 옵션은 로컬 트랜잭션이 중단될 때, 로컬 트랜잭션에서 외부 서버에 연 원격 트랜잭션들을 `postgres_fdw`가 병렬로 중단할지 제어합니다. 이 설정은 원격 및 로컬 서브트랜잭션에도 적용됩니다. 이 옵션은 외부 서버에만 지정할 수 있으며 테이블별로는 지정할 수 없습니다. 기본값은 `false`입니다.

이 옵션이 활성화된 여러 외부 서버가 하나의 로컬 트랜잭션에 관련되어 있으면, 로컬 트랜잭션이 커밋되거나 중단될 때 그 외부 서버들의 여러 원격 트랜잭션이 외부 서버 전체에 걸쳐 병렬로 커밋되거나 중단됩니다.

이 옵션을 활성화하면 원격 트랜잭션이 많은 외부 서버는 로컬 트랜잭션이 커밋되거나 중단될 때 성능에 부정적인 영향을 받을 수 있습니다.

### F.40.1.7. 업데이트 가능 여부 옵션 {#POSTGRES-FDW-OPTIONS-UPDATABILITY}

기본적으로 `postgres_fdw`를 사용하는 모든 외부 테이블은 업데이트할 수 있는 것으로 가정합니다. 이는 다음 옵션을 사용하여 재정의할 수 있습니다.

`updatable` (`boolean`)
:   이 옵션은 `postgres_fdw`가 `INSERT`, `UPDATE`, `DELETE` 명령을 사용하여 외부 테이블을 수정하는 것을 허용할지 제어합니다. 외부 테이블이나 외부 서버에 지정할 수 있습니다. 테이블 수준 옵션은 서버 수준 옵션을 재정의합니다. 기본값은 `true`입니다.

    물론 원격 테이블이 실제로 업데이트할 수 없는 것이면 어차피 오류가 발생합니다. 이 옵션을 사용하면 주로 원격 서버에 쿼리하지 않고 로컬에서 오류를 발생시킬 수 있습니다. 하지만 `information_schema` 뷰는 원격 서버를 확인하지 않고 이 옵션의 설정에 따라 `postgres_fdw` 외부 테이블을 업데이트할 수 있는(또는 없는) 것으로 보고한다는 점에 유의하세요.

### F.40.1.8. 비우기 가능 여부 옵션 {#POSTGRES-FDW-OPTIONS-TRUNCATABILITY}

기본적으로 `postgres_fdw`를 사용하는 모든 외부 테이블은 비울 수 있는 것으로 가정합니다. 이는 다음 옵션을 사용하여 재정의할 수 있습니다.

`truncatable` (`boolean`)
:   이 옵션은 `postgres_fdw`가 `TRUNCATE` 명령을 사용하여 외부 테이블을 비우는 것을 허용할지 제어합니다. 외부 테이블이나 외부 서버에 지정할 수 있습니다. 테이블 수준 옵션은 서버 수준 옵션을 재정의합니다. 기본값은 `true`입니다.

    물론 원격 테이블이 실제로 비울 수 없는 것이면 어차피 오류가 발생합니다. 이 옵션을 사용하면 주로 원격 서버에 쿼리하지 않고 로컬에서 오류를 발생시킬 수 있습니다.

### F.40.1.9. 임포트 옵션 {#POSTGRES-FDW-OPTIONS-IMPORTING}

`postgres_fdw`는 [IMPORT FOREIGN SCHEMA](sql-importforeignschema.md)를 사용하여 외부 테이블 정의를 임포트할 수 있습니다. 이 명령은 원격 서버에 있는 테이블이나 뷰와 일치하는 외부 테이블 정의를 로컬 서버에 만듭니다. 임포트할 원격 테이블에 사용자 정의 데이터 타입의 열이 있으면 로컬 서버에 같은 이름의 호환되는 타입이 있어야 합니다.

임포트 동작은 (`IMPORT FOREIGN SCHEMA` 명령에서 지정하는) 다음 옵션으로 사용자 정의할 수 있습니다.

`import_collate` (`boolean`)
:   이 옵션은 외부 서버에서 임포트한 외부 테이블의 정의에 열의 `COLLATE` 옵션을 포함할지 제어합니다. 기본값은 `true`입니다. 원격 서버의 콜레이션 이름 집합이 로컬 서버와 다르면 이 옵션을 꺼야 할 수 있으며, 원격 서버가 다른 운영 체제에서 실행 중이면 그럴 가능성이 높습니다. 하지만 그렇게 하면 임포트한 테이블 열의 콜레이션이 기반 데이터와 일치하지 않아 비정상적인 쿼리 동작이 발생할 매우 심각한 위험이 있습니다.

    이 매개변수를 `true`로 설정하더라도 콜레이션이 원격 서버의 기본값인 열을 임포트하는 것은 위험할 수 있습니다. 이러한 열은 `COLLATE "default"`로 임포트되며, 이는 로컬 서버의 기본 콜레이션을 선택하는데 원격 서버와 다를 수 있습니다.

`import_default` (`boolean`)
:   이 옵션은 외부 서버에서 임포트한 외부 테이블의 정의에 열의 `DEFAULT` 표현식을 포함할지 제어합니다. 기본값은 `false`입니다. 이 옵션을 활성화하면 로컬 서버에서 원격 서버와 다르게 계산될 수 있는 기본값에 주의하세요. `nextval()`이 흔한 문제의 원인입니다. 임포트한 기본값 표현식이 로컬에 존재하지 않는 함수나 연산자를 사용하면 `IMPORT` 전체가 실패합니다.

`import_generated` (`boolean`)
:   이 옵션은 외부 서버에서 임포트한 외부 테이블의 정의에 열의 `GENERATED` 표현식을 포함할지 제어합니다. 기본값은 `true`입니다. 임포트한 생성 표현식이 로컬에 존재하지 않는 함수나 연산자를 사용하면 `IMPORT` 전체가 실패합니다.

`import_not_null` (`boolean`)
:   이 옵션은 외부 서버에서 임포트한 외부 테이블의 정의에 열의 `NOT NULL` 제약을 포함할지 제어합니다. 기본값은 `true`입니다.

`NOT NULL` 이외의 제약은 원격 테이블에서 결코 임포트되지 않는다는 점에 유의하세요. PostgreSQL은 외부 테이블의 검사 제약을 지원하지만, 제약 표현식이 로컬 서버와 원격 서버에서 다르게 평가될 위험이 있으므로 이를 자동으로 임포트하는 기능은 없습니다. 검사 제약의 동작에 그러한 불일치가 있으면 쿼리 최적화에서 감지하기 어려운 오류로 이어질 수 있습니다. 따라서 검사 제약을 임포트하려면 수동으로 해야 하며, 각각의 의미를 주의 깊게 확인해야 합니다. 외부 테이블의 검사 제약 처리에 관한 자세한 내용은 [CREATE FOREIGN TABLE](sql-createforeigntable.md)을 참고하세요.

다른 테이블의 파티션인 테이블이나 외부 테이블은 `LIMIT TO` 절에 명시적으로 지정한 경우에만 임포트됩니다. 그렇지 않으면 [IMPORT FOREIGN SCHEMA](sql-importforeignschema.md)에서 자동으로 제외됩니다. 파티셔닝 계층의 루트인 파티션된 테이블을 통해 모든 데이터에 접근할 수 있으므로, 파티션된 테이블만 임포트하면 추가 객체를 만들지 않고도 모든 데이터에 접근할 수 있습니다.

### F.40.1.10. 연결 관리 옵션 {#POSTGRES-FDW-OPTIONS-CONNECTION-MANAGEMENT}

기본적으로 `postgres_fdw`가 외부 서버에 맺은 모든 연결은 재사용을 위해 로컬 세션에서 열린 상태로 유지됩니다.

<a id="POSTGRES-FDW-OPTION-KEEP-CONNECTIONS"></a>`keep_connections` (`boolean`)
:   이 옵션은 이후의 쿼리가 재사용할 수 있도록 `postgres_fdw`가 외부 서버에 대한 연결을 열어 둘지 제어합니다. 외부 서버에만 지정할 수 있습니다. 기본값은 `on`입니다. `off`로 설정하면 이 외부 서버에 대한 모든 연결이 각 트랜잭션이 끝날 때 버려집니다.

<a id="POSTGRES-FDW-OPTION-USE-SCRAM-PASSTHROUGH"></a>`use_scram_passthrough` (`boolean`)
:   이 옵션은 `postgres_fdw`가 외부 서버에 연결할 때 SCRAM 패스스루 인증을 사용할지 제어합니다. 외부 서버나 사용자 매핑에 지정할 수 있습니다. 사용자 매핑 설정은 외부 서버 설정을 재정의합니다. SCRAM 패스스루 인증을 사용하면 `postgres_fdw`는 원격 서버에 연결할 때 평문 사용자 비밀번호 대신 SCRAM으로 해시된 비밀 정보를 사용합니다. 이렇게 하면 평문 사용자 비밀번호를 PostgreSQL 시스템 카탈로그에 저장하지 않아도 됩니다.

    SCRAM 패스스루 인증을 사용하려면 다음 조건을 충족해야 합니다.

    -   원격 서버가 `scram-sha-256` 인증 방법을 요청해야 합니다. 그렇지 않으면 연결이 실패합니다.

    -   원격 서버는 SCRAM을 지원하는 모든 PostgreSQL 버전일 수 있습니다. `use_scram_passthrough` 지원은 클라이언트 쪽(FDW 쪽)에만 필요합니다.

    -   사용자 매핑의 비밀번호는 사용되지 않습니다.

    -   `postgres_fdw`를 실행하는 서버와 원격 서버에는, `postgres_fdw`에서 외부 서버에 인증하는 데 사용하는 사용자에 대해 동일한 SCRAM 비밀 정보(암호화된 비밀번호)가 있어야 합니다(단순히 같은 비밀번호가 아니라 솔트와 반복 횟수가 같아야 합니다).

        따라서 예를 들어 파티션된 외부 테이블/샤딩을 위해 여러 호스트에 FDW 연결을 맺으려면, 관련된 사용자에 대해 모든 호스트에 동일한 SCRAM 비밀 정보가 있어야 합니다.

    -   외부로 나가는 FDW 연결을 맺는 PostgreSQL 인스턴스의 현재 세션도 들어오는 클라이언트 연결에 SCRAM 인증을 사용해야 합니다. (그래서 "패스스루"입니다. 들어올 때와 나갈 때 모두 SCRAM을 사용해야 합니다.) 이는 SCRAM 프로토콜의 기술적 요구 사항입니다.

    -   외부 서버를 구독 연결에 사용해서는 안 됩니다([F.40.4절](#POSTGRES-FDW-SERVER-SUBSCRIPTION) 참고).

## F.40.2. 함수 {#POSTGRES-FDW-FUNCTIONS}

`postgres_fdw_get_connections( IN check_conn boolean DEFAULT false, OUT server_name text, OUT user_name text, OUT valid boolean, OUT used_in_xact boolean, OUT closed boolean, OUT remote_backend_pid int4) returns setof record`
:   이 함수는 postgres_fdw가 로컬 세션에서 외부 서버에 맺은 모든 열린 연결에 관한 정보를 반환합니다. 열린 연결이 없으면 레코드가 반환되지 않습니다.

    `check_conn`을 `true`로 설정하면 함수는 각 연결의 상태를 확인하고 결과를 `closed` 열에 표시합니다. 이 기능은 현재 Linux를 포함하여 `poll` 시스템 호출의 비표준 `POLLRDHUP` 확장을 지원하는 시스템에서만 사용할 수 있습니다. 이는 트랜잭션 안에서 사용한 모든 연결이 아직 열려 있는지 확인하는 데 유용합니다. 닫힌 연결이 하나라도 있으면 트랜잭션을 성공적으로 커밋할 수 없으므로, 끝까지 계속하는 것보다 닫힌 연결이 감지되는 즉시 롤백하는 것이 더 좋습니다. 함수가 `used_in_xact`와 `closed`가 모두 `true`인 연결을 보고하면 사용자는 즉시 트랜잭션을 롤백할 수 있습니다.

    함수의 사용 예는 다음과 같습니다.

    ```text
    postgres=# SELECT * FROM postgres_fdw_get_connections(true);
     server_name | user_name | valid | used_in_xact | closed | remote_backend_pid
    -------------+-----------+-------+--------------+-----------------------------
     loopback1   | postgres  | t     | t            | f      |            1353340
     loopback2   | public    | t     | t            | f      |            1353120
     loopback3   |           | f     | t            | f      |            1353156
    ```

    출력 열은 [표 F.29](#POSTGRES-FDW-GET-CONNECTIONS-COLUMNS)에 설명되어 있습니다.

    <a id="POSTGRES-FDW-GET-CONNECTIONS-COLUMNS"></a>**표 F.29. `postgres_fdw_get_connections` 출력 열**

    | 열 | 타입 | 설명 |
    | --- | --- | --- |
    | `server_name` | `text` | 이 연결의 외부 서버 이름. 서버가 삭제되었지만 연결이 열린 상태로 남아 있으면(즉 유효하지 않은 것으로 표시되면) `NULL`입니다. |
    | `user_name` | `text` | 이 연결의 외부 서버에 매핑된 로컬 사용자의 이름. public 매핑을 사용하는 경우에는 `public`. 사용자 매핑이 삭제되었지만 연결이 열린 상태로 남아 있으면(즉 유효하지 않은 것으로 표시되면) `NULL`입니다. |
    | `valid` | `boolean` | 이 연결이 유효하지 않으면 거짓. 즉 연결이 현재 트랜잭션에서 사용되고 있지만 외부 서버나 사용자 매핑이 변경되거나 삭제된 경우입니다. 유효하지 않은 연결은 트랜잭션이 끝날 때 닫힙니다. 그렇지 않으면 참이 반환됩니다. |
    | `used_in_xact` | `boolean` | 이 연결이 현재 트랜잭션에서 사용되고 있으면 참. |
    | `closed` | `boolean` | 이 연결이 닫혀 있으면 참, 그렇지 않으면 거짓. `check_conn`이 `false`로 설정되어 있거나 이 플랫폼에서 연결 상태 확인을 사용할 수 없으면 `NULL`이 반환됩니다. |
    | `remote_backend_pid` | `int4` | 외부 서버에서 연결을 처리하는 원격 백엔드의 프로세스 ID. 원격 백엔드가 종료되고 연결이 닫혔더라도(`closed`가 `true`로 설정됨) 종료된 백엔드의 프로세스 ID를 계속 표시합니다. |

`postgres_fdw_disconnect(server_name text) returns boolean`
:   이 함수는 `postgres_fdw`가 로컬 세션에서 지정한 이름의 외부 서버에 맺은 열린 연결을 버립니다. 서로 다른 사용자 매핑을 사용하여 지정한 서버에 여러 연결이 있을 수 있다는 점에 유의하세요. 연결이 현재 로컬 트랜잭션에서 사용되고 있으면 연결이 끊어지지 않고 경고 메시지가 보고됩니다. 이 함수는 연결을 하나 이상 끊으면 `true`를, 그렇지 않으면 `false`를 반환합니다. 지정한 이름의 외부 서버를 찾을 수 없으면 오류가 보고됩니다. 함수의 사용 예는 다음과 같습니다.

    ```text
    postgres=# SELECT postgres_fdw_disconnect('loopback1');
     postgres_fdw_disconnect
    -------------------------
     t
    ```

`postgres_fdw_disconnect_all() returns boolean`
:   이 함수는 `postgres_fdw`가 로컬 세션에서 외부 서버에 맺은 모든 열린 연결을 버립니다. 연결이 현재 로컬 트랜잭션에서 사용되고 있으면 연결이 끊어지지 않고 경고 메시지가 보고됩니다. 이 함수는 연결을 하나 이상 끊으면 `true`를, 그렇지 않으면 `false`를 반환합니다. 함수의 사용 예는 다음과 같습니다.

    ```text
    postgres=# SELECT postgres_fdw_disconnect_all();
     postgres_fdw_disconnect_all
    -----------------------------
     t
    ```

## F.40.3. 연결 관리 {#POSTGRES-FDW-CONNECTION-MANAGEMENT}

`postgres_fdw`는 외부 서버와 연관된 외부 테이블을 사용하는 첫 번째 쿼리 중에 외부 서버에 대한 연결을 맺습니다. 기본적으로 이 연결은 유지되어 같은 세션의 이후 쿼리에 재사용됩니다. 이 동작은 외부 서버의 `keep_connections` 옵션을 사용하여 제어할 수 있습니다. 여러 사용자 ID(사용자 매핑)를 사용하여 외부 서버에 접근하면 각 사용자 매핑마다 연결이 맺어집니다.

외부 서버나 사용자 매핑의 정의를 변경하거나 제거하면 연관된 연결이 닫힙니다. 하지만 현재 로컬 트랜잭션에서 사용 중인 연결이 있으면 그 연결은 트랜잭션이 끝날 때까지 유지된다는 점에 유의하세요. 닫힌 연결은 외부 테이블을 사용하는 이후 쿼리에서 필요할 때 다시 맺어집니다.

외부 서버에 대한 연결이 맺어지면 기본적으로 로컬 세션이나 해당하는 원격 세션이 종료될 때까지 유지됩니다. 연결을 명시적으로 끊으려면 외부 서버의 `keep_connections` 옵션을 비활성화하거나 `postgres_fdw_disconnect`와 `postgres_fdw_disconnect_all` 함수를 사용할 수 있습니다. 예를 들어 이는 더 이상 필요하지 않은 연결을 닫아 외부 서버의 연결을 해제하는 데 유용합니다.

## F.40.4. 구독 관리 {#POSTGRES-FDW-SERVER-SUBSCRIPTION}

`postgres_fdw`는 [F.40.1.1절](#POSTGRES-FDW-OPTIONS-CONNECTION)에 설명된 것과 같은 옵션을 사용하여 구독 연결을 지원합니다.

예를 들어 원격 서버 `foreign-host`에 발행물 `testpub`이 있다고 가정하면 다음과 같이 합니다.

```sql
CREATE SERVER subscription_server FOREIGN DATA WRAPPER postgres_fdw OPTIONS (host 'foreign-host', dbname 'foreign_db');
CREATE USER MAPPING FOR local_user SERVER subscription_server OPTIONS (user 'foreign_user', password 'password');
CREATE SUBSCRIPTION my_subscription SERVER subscription_server PUBLICATION testpub;
```

구독을 만들려면 사용자가 [pg_create_subscription](predefined-roles.md#PREDEFINED-ROLE-PG-CREATE-SUBSCRIPTION) 역할의 멤버이고 서버에 대한 `USAGE` 권한이 있어야 합니다.

## F.40.5. 트랜잭션 관리 {#POSTGRES-FDW-TRANSACTION-MANAGEMENT}

외부 서버의 원격 테이블을 참조하는 쿼리를 실행하는 동안, `postgres_fdw`는 현재 로컬 트랜잭션에 해당하는 트랜잭션이 아직 열려 있지 않으면 원격 서버에서 트랜잭션을 엽니다. 로컬 트랜잭션이 커밋되거나 중단되면 원격 트랜잭션도 커밋되거나 중단됩니다. 세이브포인트도 해당하는 원격 세이브포인트를 만들어 비슷하게 관리합니다.

로컬 트랜잭션의 격리 수준이 `SERIALIZABLE`이면 원격 트랜잭션은 `SERIALIZABLE` 격리 수준을 사용하고, 그렇지 않으면 `REPEATABLE READ` 격리 수준을 사용합니다. 이 선택은 쿼리가 원격 서버에서 여러 테이블 스캔을 수행하는 경우 모든 스캔에 대해 스냅샷이 일관된 결과를 얻도록 보장합니다. 그 결과 다른 활동 때문에 원격 서버에서 동시 업데이트가 일어나더라도, 하나의 트랜잭션 안에서 이어지는 쿼리들은 원격 서버에서 같은 데이터를 보게 됩니다. 로컬 트랜잭션이 `SERIALIZABLE`이나 `REPEATABLE READ` 격리 수준을 사용하면 어차피 예상되는 동작이지만, `READ COMMITTED` 로컬 트랜잭션에서는 놀라울 수 있습니다. 향후 PostgreSQL 릴리스에서 이 규칙이 수정될 수 있습니다.

로컬 `READ ONLY` 트랜잭션은 읽기 전용 모드를 원격 세션에 전파합니다. (이 규칙은 로컬 서브트랜잭션에도 적용됩니다.) 이렇게 해도 원격 서버에서 실행되는 로그인 트리거가 쓰기를 하는 것은 막지 못한다는 점에 유의하세요.

또한 로컬 `DEFERRABLE` 트랜잭션은 지연 가능 모드를 원격 세션에 전파합니다. (이 규칙은 9.1 이상의 원격 서버에만 적용됩니다.)

`postgres_fdw`는 현재 2단계 커밋을 위해 원격 트랜잭션을 준비하는 것을 지원하지 않는다는 점에 유의하세요.

## F.40.6. 원격 쿼리 최적화 {#POSTGRES-FDW-REMOTE-QUERY-OPTIMIZATION}

`postgres_fdw`는 외부 서버에서 전송되는 데이터의 양을 줄이기 위해 원격 쿼리를 최적화하려고 시도합니다. 이를 위해 쿼리의 `WHERE` 절을 원격 서버로 보내 실행하게 하고, 현재 쿼리에 필요하지 않은 테이블 열은 가져오지 않습니다. 쿼리가 잘못 실행될 위험을 줄이기 위해, 내장되어 있거나 외부 서버의 `extensions` 옵션 목록에 있는 확장에 속하는 데이터 타입, 연산자, 함수만 사용하는 경우가 아니면 `WHERE` 절은 원격 서버로 전송되지 않습니다. 그러한 절의 연산자와 함수는 `IMMUTABLE`이기도 해야 합니다. `UPDATE`나 `DELETE` 쿼리의 경우, 원격 서버로 보낼 수 없는 쿼리 `WHERE` 절이 없고, 쿼리에 로컬 조인이 없고, 대상 테이블에 행 수준 로컬 `BEFORE`나 `AFTER` 트리거 또는 저장된 생성 열이 없고, 상위 뷰의 `CHECK OPTION` 제약이 없으면 `postgres_fdw`는 전체 쿼리를 원격 서버로 보내 쿼리 실행을 최적화하려고 시도합니다. `UPDATE`에서 대상 열에 할당하는 표현식은 쿼리가 잘못 실행될 위험을 줄이기 위해 내장 데이터 타입, `IMMUTABLE` 연산자, `IMMUTABLE` 함수만 사용해야 합니다.

`postgres_fdw`는 같은 외부 서버에 있는 외부 테이블 사이의 조인을 만나면, 어떤 이유로 각 테이블에서 개별적으로 행을 가져오는 것이 더 효율적일 것이라고 판단하거나 관련된 테이블 참조에 서로 다른 사용자 매핑이 적용되는 경우가 아니면 전체 조인을 외부 서버로 보냅니다. `JOIN` 절을 보낼 때는 `WHERE` 절에 대해 위에서 언급한 것과 같은 예방 조치를 취합니다.

실행을 위해 실제로 원격 서버로 보내는 쿼리는 `EXPLAIN VERBOSE`를 사용하여 살펴볼 수 있습니다.

## F.40.7. 원격 쿼리 실행 환경 {#POSTGRES-FDW-REMOTE-QUERY-EXECUTION-ENVIRONMENT}

`postgres_fdw`가 여는 원격 세션에서는 [search_path](runtime-config-client.md#GUC-SEARCH-PATH) 매개변수가 `pg_catalog`로만 설정되므로, 스키마로 한정하지 않으면 내장 객체만 보입니다. `postgres_fdw` 자체가 생성하는 쿼리는 항상 그러한 한정을 제공하므로 문제가 되지 않습니다. 하지만 원격 테이블의 트리거나 규칙을 통해 원격 서버에서 실행되는 함수에는 위험이 될 수 있습니다. 예를 들어 원격 테이블이 실제로 뷰이면, 그 뷰에서 사용하는 모든 함수가 제한된 검색 경로로 실행됩니다. 그러한 함수에서는 모든 이름을 스키마로 한정하거나, 그러한 함수에 `SET search_path` 옵션([CREATE FUNCTION](sql-createfunction.md) 참고)을 붙여 예상되는 검색 경로 환경을 설정하는 것이 좋습니다.

`postgres_fdw`는 마찬가지로 여러 매개변수에 대해 원격 세션 설정을 지정합니다.

-   [TimeZone](runtime-config-client.md#GUC-TIMEZONE)은 `UTC`로 설정됩니다

-   [DateStyle](runtime-config-client.md#GUC-DATESTYLE)은 `ISO`로 설정됩니다

-   [IntervalStyle](runtime-config-client.md#GUC-INTERVALSTYLE)은 `postgres`로 설정됩니다

-   [extra_float_digits](runtime-config-client.md#GUC-EXTRA-FLOAT-DIGITS)는 9.0 이상의 원격 서버에서는 `3`으로 설정되고 이전 버전에서는 `2`로 설정됩니다

이들은 `search_path`보다 문제가 될 가능성이 낮지만, 필요하면 함수의 `SET` 옵션으로 처리할 수 있습니다.

이 매개변수들의 세션 수준 설정을 변경하여 이 동작을 재정의하는 것은 권장하지 *않습니다*. 그렇게 하면 `postgres_fdw`가 오작동할 가능성이 높습니다.

## F.40.8. 버전 간 호환성 {#POSTGRES-FDW-CROSS-VERSION-COMPATIBILITY}

`postgres_fdw`는 PostgreSQL 8.3까지 거슬러 올라가는 원격 서버와 함께 사용할 수 있습니다. 읽기 전용 기능은 8.1까지 사용할 수 있습니다.

하지만 한 가지 제한은, 불변 내장 함수와 연산자가 외부 테이블에 대한 `WHERE` 절에 나타나면 `postgres_fdw`가 일반적으로 이를 원격 서버로 보내 실행해도 안전하다고 가정한다는 것입니다. 따라서 원격 서버의 릴리스 이후에 추가된 내장 함수가 실행을 위해 원격 서버로 전송되어 "function does not exist"나 비슷한 오류가 발생할 수 있습니다. 이런 유형의 실패는 쿼리를 다시 작성하여 해결할 수 있습니다. 예를 들어 외부 테이블 참조를 최적화 울타리로 `OFFSET 0`이 있는 하위 `SELECT` 안에 넣고, 문제가 되는 함수나 연산자를 하위 `SELECT` 밖에 둘 수 있습니다.

또 다른 제한은 외부 테이블에 `ON CONFLICT DO NOTHING` 절이 있는 `INSERT` 문을 실행할 때 원격 서버가 PostgreSQL 9.5 이상을 실행하고 있어야 한다는 것입니다. 이전 버전은 이 기능을 지원하지 않기 때문입니다.

## F.40.9. 대기 이벤트 {#POSTGRES-FDW-WAIT-EVENTS}

`postgres_fdw`는 대기 이벤트 유형 `Extension` 아래에서 다음 대기 이벤트를 보고할 수 있습니다.

`PostgresFdwCleanupResult`
:   원격 서버에서 트랜잭션이 중단되기를 기다리는 중입니다.

`PostgresFdwConnect`
:   원격 서버에 대한 연결을 맺기를 기다리는 중입니다.

`PostgresFdwGetResult`
:   원격 서버에서 쿼리 결과를 받기를 기다리는 중입니다.

## F.40.10. 구성 매개변수 {#POSTGRES-FDW-CONFIGURATION-PARAMETERS}

<a id="GUC-PGFDW-APPLICATION-NAME"></a>`postgres_fdw.application_name` (`string`)
:   `postgres_fdw`가 외부 서버에 연결을 맺을 때 사용하는 [application_name](runtime-config-logging.md#GUC-APPLICATION-NAME) 구성 매개변수의 값을 지정합니다. 이는 서버 객체의 `application_name` 옵션을 재정의합니다. 이 매개변수를 변경해도 기존 연결은 다시 맺어질 때까지 영향을 받지 않는다는 점에 유의하세요.

    `postgres_fdw.application_name`은 길이에 관계없이 어떤 문자열이든 될 수 있으며 ASCII가 아닌 문자도 들어갈 수 있습니다. 하지만 외부 서버에 전달되어 `application_name`으로 사용될 때는 `NAMEDATALEN`자 미만으로 잘린다는 점에 유의하세요. 출력 가능한 ASCII 문자 이외의 문자는 [C 스타일 16진수 이스케이프](sql-syntax-lexical.md#SQL-SYNTAX-STRINGS-ESCAPE)로 대체됩니다. 자세한 내용은 [application_name](runtime-config-logging.md#GUC-APPLICATION-NAME)을 참고하세요.

    `%` 문자는 아래에 설명된 상태 정보로 대체되는 "이스케이프 시퀀스"를 시작합니다. 인식되지 않는 이스케이프는 무시됩니다. 다른 문자는 애플리케이션 이름에 그대로 복사됩니다. 정렬과 패딩을 위해 `%` 뒤와 옵션 앞에 더하기/빼기 기호나 숫자 리터럴을 지정하는 것은 허용되지 않는다는 점에 유의하세요.

    | 이스케이프 | 효과 |
    | --- | --- |
    | `%a` | 로컬 서버의 애플리케이션 이름 |
    | `%c` | 로컬 서버의 세션 ID(자세한 내용은 [log_line_prefix](runtime-config-logging.md#GUC-LOG-LINE-PREFIX) 참고) |
    | `%C` | 로컬 서버의 클러스터 이름(자세한 내용은 [cluster_name](runtime-config-logging.md#GUC-CLUSTER-NAME) 참고) |
    | `%u` | 로컬 서버의 사용자 이름 |
    | `%d` | 로컬 서버의 데이터베이스 이름 |
    | `%p` | 로컬 서버의 백엔드 프로세스 ID |
    | `%%` | 리터럴 % |

    예를 들어 사용자 `local_user`가 데이터베이스 `local_db`에서 `foreign_db`로 사용자 `foreign_user`로서 연결을 맺는다고 가정하면, 설정 `'db=%d, user=%u'`는 `'db=local_db, user=local_user'`로 대체됩니다.

## F.40.11. 예제 {#POSTGRES-FDW-EXAMPLES}

다음은 `postgres_fdw`로 외부 테이블을 만드는 예입니다. 먼저 확장을 설치합니다.

```sql
CREATE EXTENSION postgres_fdw;
```

그런 다음 [CREATE SERVER](sql-createserver.md)를 사용하여 외부 서버를 만듭니다. 이 예에서는 호스트 `192.83.123.89`에서 포트 `5432`로 수신 대기하는 PostgreSQL 서버에 연결하려고 합니다. 연결 대상 데이터베이스의 이름은 원격 서버에서 `foreign_db`입니다.

```sql
CREATE SERVER foreign_server
        FOREIGN DATA WRAPPER postgres_fdw
        OPTIONS (host '192.83.123.89', port '5432', dbname 'foreign_db');
```

원격 서버에서 사용할 역할을 식별하기 위해 [CREATE USER MAPPING](sql-createusermapping.md)으로 정의하는 사용자 매핑도 필요합니다.

```sql
CREATE USER MAPPING FOR local_user
        SERVER foreign_server
        OPTIONS (user 'foreign_user', password 'password');
```

이제 [CREATE FOREIGN TABLE](sql-createforeigntable.md)로 외부 테이블을 만들 수 있습니다. 이 예에서는 원격 서버의 `some_schema.some_table`이라는 테이블에 접근하려고 합니다. 그 로컬 이름은 `foreign_table`입니다.

```sql
CREATE FOREIGN TABLE foreign_table (
        id integer NOT NULL,
        data text
)
        SERVER foreign_server
        OPTIONS (schema_name 'some_schema', table_name 'some_table');
```

`CREATE FOREIGN TABLE`에서 선언하는 열의 데이터 타입과 다른 속성이 실제 원격 테이블과 일치하는 것이 필수적입니다. 열 이름도 일치해야 합니다. 단, 개별 열에 `column_name` 옵션을 붙여 원격 테이블에서 열의 이름이 무엇인지 나타내는 경우는 예외입니다. 많은 경우 외부 테이블 정의를 수동으로 만드는 것보다 [`IMPORT FOREIGN SCHEMA`](sql-importforeignschema.md)를 사용하는 것이 더 좋습니다.

## F.40.12. 저자 {#POSTGRES-FDW-AUTHOR}

Shigeru Hanada [shigeru.hanada@gmail.com](mailto:shigeru.hanada@gmail.com)
