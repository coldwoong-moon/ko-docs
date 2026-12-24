<!-- 원문: https://www.postgresql.org/docs/19/file-fdw.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# F.15. file_fdw: 서버 파일 시스템의 데이터 파일에 접근 {#FILE-FDW}

`file_fdw` 모듈은 외부 데이터 래퍼 `file_fdw`를 제공합니다. 이는 서버 파일 시스템의 데이터 파일에 접근하거나, 서버에서 프로그램을 실행하고 그 출력을 읽는 데 사용할 수 있습니다. 데이터 파일이나 프로그램 출력은 `COPY FROM`이 읽을 수 있는 형식이어야 합니다. 자세한 내용은 [COPY](sql-copy.md)를 참고하세요. 데이터 파일에 대한 접근은 현재 읽기 전용입니다.

이 래퍼를 사용하여 생성한 외부 테이블에는 다음 옵션이 있을 수 있습니다.

`filename`
:   읽을 파일을 지정합니다. 상대 경로는 데이터 디렉터리를 기준으로 합니다. `filename`이나 `program` 중 하나를 지정해야 하지만 둘 다 지정할 수는 없습니다.

`program`
:   실행할 명령을 지정합니다. `COPY FROM PROGRAM`을 사용한 것처럼 이 명령의 표준 출력을 읽습니다. `program`이나 `filename` 중 하나를 지정해야 하지만 둘 다 지정할 수는 없습니다.

`format`
:   `COPY`의 `FORMAT` 옵션과 같은 데이터 형식을 지정합니다.

`header`
:   `COPY`의 `HEADER` 옵션과 마찬가지로 머리글 줄을 건너뛸지, 또는 몇 개의 머리글 줄을 건너뛸지 지정합니다.

`delimiter`
:   `COPY`의 `DELIMITER` 옵션과 같은 데이터 구분 문자를 지정합니다.

`quote`
:   `COPY`의 `QUOTE` 옵션과 같은 데이터 따옴표 문자를 지정합니다.

`escape`
:   `COPY`의 `ESCAPE` 옵션과 같은 데이터 이스케이프 문자를 지정합니다.

`null`
:   `COPY`의 `NULL` 옵션과 같은 데이터 null 문자열을 지정합니다.

`default`
:   `COPY`의 `DEFAULT` 옵션과 같은, 기본값을 나타내는 문자열을 지정합니다.

`encoding`
:   `COPY`의 `ENCODING` 옵션과 같은 데이터 인코딩을 지정합니다.

`on_error`
:   `COPY`의 `ON_ERROR` 옵션과 마찬가지로, 열의 입력 값을 데이터 타입으로 변환하는 중에 오류가 발생했을 때 어떻게 동작할지 지정합니다.

`reject_limit`
:   `COPY`의 `REJECT_LIMIT` 옵션과 마찬가지로, 열의 입력 값을 데이터 타입으로 변환하는 동안 허용되는 최대 오류 수를 지정합니다. `ANALYZE`가 외부 테이블에서 행을 샘플링할 때는 유효한 행에서 여전히 통계를 수집할 수 있도록 이 제한이 강제되지 않습니다.

`log_verbosity`
:   `COPY`의 `LOG_VERBOSITY` 옵션과 마찬가지로, `file_fdw`가 내보내는 메시지의 양을 지정합니다.

`COPY`는 `HEADER`와 같은 옵션을 해당 값 없이 지정하는 것을 허용하지만, 외부 테이블 옵션 구문에서는 모든 경우에 값이 있어야 한다는 점에 유의하세요. 보통 값 없이 작성하는 `COPY` 옵션을 활성화하려면 값 TRUE를 전달하면 됩니다. 그런 옵션은 모두 불리언을 받기 때문입니다.

이 래퍼를 사용하여 생성한 외부 테이블의 열에는 다음 옵션이 있을 수 있습니다.

`force_not_null`
:   이는 불리언 옵션입니다. true이면 열의 값을 null 문자열(즉 테이블 수준의 `null` 옵션)과 비교하지 않도록 지정합니다. 이는 열을 `COPY`의 `FORCE_NOT_NULL` 옵션에 나열하는 것과 같은 효과가 있습니다.

`force_null`
:   이는 불리언 옵션입니다. true이면 null 문자열과 일치하는 열의 값이 따옴표로 묶여 있더라도 `NULL`로 반환되도록 지정합니다. 이 옵션이 없으면 null 문자열과 일치하는, 따옴표로 묶이지 않은 값만 `NULL`로 반환됩니다. 이는 열을 `COPY`의 `FORCE_NULL` 옵션에 나열하는 것과 같은 효과가 있습니다.

`COPY`의 `FORCE_QUOTE` 옵션은 현재 `file_fdw`에서 지원되지 않습니다.

이 옵션들은 외부 테이블이나 그 열에 대해서만 지정할 수 있으며, `file_fdw` 외부 데이터 래퍼의 옵션이나, 이 래퍼를 사용하는 서버 또는 사용자 매핑의 옵션에서는 지정할 수 없습니다.

테이블 수준 옵션을 변경하려면 보안상의 이유로 슈퍼유저이거나 `pg_read_server_files` 역할(파일 이름을 사용하는 경우) 또는 `pg_execute_server_program` 역할(프로그램을 사용하는 경우)의 권한을 가져야 합니다. 특정 사용자만 어떤 파일을 읽을지 또는 어떤 프로그램을 실행할지 제어할 수 있어야 하기 때문입니다. 원칙적으로는 일반 사용자가 다른 옵션을 변경하도록 허용할 수도 있지만, 현재는 지원되지 않습니다.

`program` 옵션을 지정할 때는 옵션 문자열이 셸에서 실행된다는 점을 염두에 두세요. 신뢰할 수 없는 출처에서 온 인수를 명령에 전달해야 하는 경우, 셸에 특별한 의미가 있을 수 있는 문자를 제거하거나 이스케이프하도록 주의해야 합니다. 보안상의 이유로 고정된 명령 문자열을 사용하거나, 적어도 사용자 입력을 전달하지 않는 것이 가장 좋습니다.

`file_fdw`를 사용하는 외부 테이블의 경우, `EXPLAIN`은 읽을 파일이나 실행할 프로그램의 이름을 보여 줍니다. 파일의 경우 `COSTS OFF`를 지정하지 않으면 (바이트 단위의) 파일 크기도 표시됩니다.

**예제 F.1. PostgreSQL CSV 로그에 대한 외부 테이블 생성하기**

`file_fdw`의 분명한 용도 중 하나는 PostgreSQL 활동 로그를 쿼리할 수 있는 테이블로 제공하는 것입니다. 이렇게 하려면 먼저 [CSV 파일에 로깅하고](runtime-config-logging.md#RUNTIME-CONFIG-LOGGING-CSVLOG) 있어야 하며, 여기에서는 그 파일을 `pglog.csv`라고 하겠습니다. 먼저 `file_fdw`를 확장으로 설치합니다.

```sql
CREATE EXTENSION file_fdw;
```

그런 다음 외부 서버를 생성합니다.

```sql
CREATE SERVER pglog FOREIGN DATA WRAPPER file_fdw;
```

이제 외부 데이터 테이블을 생성할 준비가 되었습니다. `CREATE FOREIGN TABLE` 명령을 사용하여 테이블의 열, CSV 파일 이름, 그 형식을 정의해야 합니다.

```sql
CREATE FOREIGN TABLE pglog (
  log_time timestamp(3) with time zone,
  user_name text,
  database_name text,
  process_id integer,
  connection_from text,
  session_id text,
  session_line_num bigint,
  command_tag text,
  session_start_time timestamp with time zone,
  virtual_transaction_id text,
  transaction_id bigint,
  error_severity text,
  sql_state_code text,
  message text,
  detail text,
  hint text,
  internal_query text,
  internal_query_pos integer,
  context text,
  query text,
  query_pos integer,
  location text,
  application_name text,
  backend_type text,
  leader_pid integer,
  query_id bigint
) SERVER pglog
OPTIONS ( filename 'log/pglog.csv', format 'csv' );
```

이것으로 끝입니다. 이제 로그를 직접 쿼리할 수 있습니다. 물론 프로덕션에서는 로그 교체를 처리하는 방법을 정의해야 합니다.

**예제 F.2. 열에 옵션이 있는 외부 테이블 생성하기**

열에 대해 `force_null` 옵션을 설정하려면 `OPTIONS` 키워드를 사용하세요.

```sql
CREATE FOREIGN TABLE films (
 code char(5) NOT NULL,
 title text NOT NULL,
 rating text OPTIONS (force_null 'true')
) SERVER film_server
OPTIONS ( filename 'films/db.csv', format 'csv' );
```
