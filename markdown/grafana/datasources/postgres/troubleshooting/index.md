<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/postgres/troubleshooting/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# PostgreSQL 데이터 소스 문제 해결하기

이 문서에서는 Grafana에서 PostgreSQL 데이터 소스를 사용할 때 발생할 수 있는 일반적인 오류의 문제 해결 정보를 제공합니다.

## 연결 오류

다음 오류는 Grafana가 PostgreSQL에 대한 연결을 설정하거나 유지할 수 없을 때 발생합니다.

### PostgreSQL에 연결하지 못함

**오류 메시지:** `failed to connect to ... : connect: connection refused` 또는 `dial tcp: connect: connection refused`

**원인:** Grafana가 PostgreSQL 서버에 네트워크 연결을 설정할 수 없습니다.

**해결 방법:**

1. 데이터 소스 설정의 Host URL이 올바른지 확인합니다.
1. PostgreSQL이 실행 중이고 Grafana 서버에서 접근할 수 있는지 확인합니다.
1. 포트가 올바른지 확인합니다(PostgreSQL 기본 포트는 `5432`입니다).
1. 연결을 차단하는 방화벽 규칙이 없는지 확인합니다.
1. PostgreSQL이 `pg_hba.conf`에서 Grafana 서버의 연결을 허용하도록 설정되어 있는지 확인합니다.
1. Grafana Cloud의 경우 PostgreSQL 인스턴스에 공개적으로 접근할 수 없으면 [Private data source connect](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/)를 설정했는지 확인합니다.

### Grafana Cloud가 사설 데이터베이스에 도달할 수 없음

**오류 메시지:** 사설 네트워크의 데이터베이스를 Grafana Cloud에서 사용할 때 `dial tcp: connect: connection refused`, `i/o timeout` 또는 `context deadline exceeded`.

**원인:** Grafana Cloud는 호스팅된 환경에서 실행되므로 `localhost`, `127.0.0.1` 또는 사설 IP 범위(`10.x`, `172.16.x`, `192.168.x`)의 데이터베이스에 직접 도달할 수 없습니다. 자체 관리형 Grafana에서 Grafana Cloud로 마이그레이션할 때 가장 흔한 문제입니다.

**해결 방법:**

1. [Private data source connect(PDC)](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/)를 설정하여 Grafana Cloud와 사설 네트워크 사이에 안전한 터널을 만듭니다.
1. PostgreSQL 인스턴스에 네트워크로 접근할 수 있는 머신에 PDC 에이전트를 설치합니다.
1. Docker 기반 PDC 에이전트에서 간헐적으로 연결이 끊어지면 바이너리 기반 에이전트를 사용해 보세요. 일부 환경에서는 이 방법으로 안정성 문제가 해결되었습니다.
1. 데이터 소스 설정의 **Host URL**을 (`localhost`가 아니라) PDC 에이전트의 네트워크에서 보이는 호스트 이름으로 업데이트합니다.

### 요청 타임아웃

**오류 메시지:** "context deadline exceeded" 또는 "i/o timeout"

**원인:** 응답을 받기 전에 PostgreSQL에 대한 연결이 타임아웃되었습니다.

**해결 방법:**

1. Grafana와 PostgreSQL 사이의 네트워크 지연 시간을 확인합니다.
1. PostgreSQL에 과부하가 걸렸거나 성능 문제가 발생하고 있지 않은지 확인합니다.
1. 데이터 소스 설정의 **Connection limits**에서 **Max lifetime** 설정을 늘립니다.
1. 쿼리의 시간 범위나 복잡성을 줄입니다.
1. 네트워크 장치(로드 밸런서, 프록시)가 연결을 타임아웃시키는지 확인합니다.

### 호스트를 찾을 수 없음

**오류 메시지:** `failed to connect to ... : hostname resolving error` 또는 `lookup hostname: no such host`

**원인:** 데이터 소스 설정에 지정된 호스트 이름을 확인(resolve)할 수 없습니다.

**해결 방법:**

1. 호스트 이름의 철자가 올바른지 확인합니다.
1. Grafana 서버에서 DNS 확인이 작동하는지 확인합니다.
1. 호스트 이름 대신 데이터베이스의 공인 IP 주소를 사용해 봅니다. 이것은 유용한 진단 단계이며 DNS 확인이 문제인 경우 임시 해결책이 될 수 있습니다.
1. Grafana 서버의 네트워크에서 PostgreSQL 서버에 접근할 수 있는지 확인합니다.
1. Grafana Cloud의 경우 DNS 확인 동작이 스택 리전과 클라우드 제공업체에 따라 다를 수 있습니다. 한 스택에서는 호스트 이름이 확인되지만 다른 스택에서는 확인되지 않으면 IP 주소를 직접 사용해 보고 [Grafana 지원팀](https://grafana.com/docs/grafana-cloud/account-management/support/)에 문의하세요.

## 인증 오류

다음 오류는 인증 자격 증명이나 권한에 문제가 있을 때 발생합니다.

### PostgreSQL 사용자 이름이 지정되지 않음

**오류 메시지:** `FATAL: no PostgreSQL user name specified in startup packet (SQLSTATE 28000)`

**원인:** 사용자 이름 없이 PostgreSQL에 연결을 시도했습니다. 일반적으로 데이터 소스 설정의 **Username** 필드가 비어 있거나 지워졌음을 의미합니다.

**해결 방법:**

1. 데이터 소스 설정을 열고 **Username** 필드에 유효한 PostgreSQL 사용자가 있는지 확인합니다.
1. **Save & test**를 클릭하고 연결에 성공하는지 확인합니다.
1. 저장 후 사용자 이름이 사라지면 Grafana 버전을 확인합니다. 빠른 릴리스 채널의 Grafana v13.1에 있던 버그로 인해 저장할 때 사용자 이름 필드가 지워졌습니다. 패치된 릴리스로 업그레이드하거나 안정 릴리스 채널로 전환하면 이 문제가 해결됩니다.

### 비밀번호 인증 실패

**오류 메시지:** `failed to connect to ... : server error: FATAL: password authentication failed for user "username" (SQLSTATE 28P01)`

**원인:** 사용자 이름이나 비밀번호가 올바르지 않습니다.

**해결 방법:**

1. 데이터 소스 설정의 사용자 이름과 비밀번호가 올바른지 확인합니다.
1. PostgreSQL에 사용자가 존재하는지 확인합니다.
1. 비밀번호가 만료되지 않았는지 확인합니다.
1. 비밀번호를 지정하지 않았다면 [PostgreSQL 비밀번호 파일](https://www.postgresql.org/docs/current/static/libpq-pgpass.html)이 존재하고 `forward_host_env_vars` 설정 옵션에 `grafana-postgresql-datasource`가 포함되어 있는지 확인합니다. [PostgreSQL 클라이언트 파일 사용하기](../configure/index.md#use-postgresql-client-files)를 참고하세요.

### 권한 거부됨

**오류 메시지:** `ERROR: permission denied for table table_name (SQLSTATE 42501)` 또는 `ERROR: permission denied for schema schema_name (SQLSTATE 42501)`

**원인:** 데이터베이스 사용자에게 요청한 테이블이나 스키마에 접근할 권한이 없습니다.

**해결 방법:**

1. 사용자에게 필요한 테이블에 대한 `SELECT` 권한이 있는지 확인합니다.
1. 필요한 권한을 부여합니다.

    ```sql
    GRANT USAGE ON SCHEMA schema_name TO grafanareader;
    GRANT SELECT ON schema_name.table_name TO grafanareader;
    ```

1. 사용자가 올바른 데이터베이스에 접근할 수 있는지 확인합니다.
1. 검색 경로에 테이블이 포함된 스키마가 있는지 확인합니다.

### pg_hba.conf 항목 없음

**오류 메시지:** `failed to connect to ... : server error: FATAL: no pg_hba.conf entry for host "ip_address", user "username", database "database_name" (SQLSTATE 28000)`

**원인:** PostgreSQL이 Grafana 서버의 연결을 허용하도록 설정되어 있지 않습니다.

**해결 방법:**

1. PostgreSQL 서버에서 `pg_hba.conf` 파일을 편집합니다.
1. Grafana 서버의 연결을 허용하는 항목을 추가합니다.

    ```text
    host    database_name    username    grafana_ip/32    md5
    ```

1. PostgreSQL 설정을 다시 로드합니다. `SELECT pg_reload_conf();`
1. SSL을 사용하는 경우 올바른 인증 방법이 지정되어 있는지 확인합니다(예: `host` 대신 `hostssl`).

## TLS 및 인증서 오류

다음 오류는 TLS 설정에 문제가 있을 때 발생합니다.

### 인증서 검증 실패

**오류 메시지:** "x509: certificate signed by unknown authority" 또는 "certificate verify failed"

**원인:** Grafana가 PostgreSQL이 제시한 TLS 인증서를 검증할 수 없습니다.

**해결 방법:**

1. **TLS/SSL Mode**를 적절한 수준(`require`, `verify-ca`, `verify-full`)으로 설정합니다.
1. 자체 서명 인증서를 사용하는 경우 **TLS/SSL Auth Details**에 CA 인증서를 추가합니다.
1. 인증서 체인이 완전하고 유효한지 확인합니다.
1. 인증서가 만료되지 않았는지 확인합니다.
1. 테스트 용도로만 **TLS/SSL Mode**를 `disable`로 설정합니다(프로덕션에는 권장하지 않음).

### SSL이 지원되지 않음

**오류 메시지:** `failed to connect to ... : server refused TLS connection` 또는 `server does not support SSL`

**원인:** PostgreSQL 서버는 SSL 연결을 사용하도록 설정되어 있지 않지만 데이터 소스는 SSL을 요구합니다.

**해결 방법:**

1. SSL이 필요하지 않으면 **TLS/SSL Mode**를 `disable`로 설정합니다.
1. 또는 `postgresql.conf`에서 `ssl = on`을 설정하여 PostgreSQL 서버에서 SSL을 활성화합니다.
1. 서버에 유효한 SSL 인증서가 설정되어 있는지 확인합니다.

### 클라이언트 인증서 오류

**오류 메시지:** "TLS: failed to find any PEM data in certificate input" 또는 "could not load client certificate"

**원인:** 클라이언트 인증서나 키가 유효하지 않거나 형식이 올바르지 않습니다.

**해결 방법:**

1. 인증서와 키가 PEM 형식인지 확인합니다.
1. 인증서 파일 경로가 올바르고 Grafana 프로세스가 읽을 수 있는지 확인합니다.
1. 인증서와 키가 일치하는지(같은 키 쌍에 속하는지) 확인합니다.
1. 인증서 내용을 사용하는 경우 헤더를 포함한 전체 인증서를 붙여 넣었는지 확인합니다.

## 데이터베이스 오류

다음 오류는 데이터베이스 설정에 문제가 있을 때 발생합니다.

### 데이터베이스가 존재하지 않음

**오류 메시지:** `failed to connect to ... : server error: FATAL: database "database_name" does not exist (SQLSTATE 3D000)`

**원인:** 지정된 데이터베이스 이름이 올바르지 않거나 데이터베이스가 존재하지 않습니다.

**해결 방법:**

1. 데이터 소스 설정에서 데이터베이스 이름을 확인합니다.
1. 데이터베이스가 존재하는지 확인합니다. `psql`에서 `\l` 또는 `SELECT datname FROM pg_database;`
1. 데이터베이스 이름은 대소문자를 구분하며 정확히 일치하는지 확인합니다.
1. 사용자에게 데이터베이스에 연결할 권한이 있는지 확인합니다.

### 릴레이션이 존재하지 않음

**오류 메시지:** `ERROR: relation "table_name" does not exist (SQLSTATE 42P01)`

**원인:** 지정된 테이블이나 뷰가 존재하지 않거나 사용자가 접근할 수 없습니다.

**해결 방법:**

1. 테이블 이름이 올바르고 데이터베이스에 존재하는지 확인합니다.
1. 테이블이 public 스키마에 없으면 스키마 이름을 확인합니다.
1. 정규화된 전체 이름을 사용합니다. `schema_name.table_name`.
1. 사용자에게 테이블에 대한 `SELECT` 권한이 있는지 확인합니다.
1. 검색 경로를 확인합니다. `SHOW search_path;`

## 쿼리 오류

다음 오류는 SQL 구문이나 쿼리 실행에 문제가 있을 때 발생합니다.

### 문자열 리터럴의 이중 대시로 인해 쿼리가 잘림

**오류 메시지:** 문자열 값에 `--`(이중 대시)가 포함된 경우 예기치 않은 구문 오류가 발생하거나 결과가 잘립니다.

**원인:** 이전 Grafana 버전에서는 SQL 주석 제거 파서가 작은따옴표로 묶인 문자열 안의 `--`를 올바르게 처리하지 못했습니다. `WHERE name = 'value--suffix'` 같은 쿼리는 `--`에서 잘려 쿼리의 나머지 부분이 조용히 누락되었습니다. 연속된 하이픈이 있는 문자열에도 영향을 주었습니다(예: `'10YDE-VE-------2'`는 `'10YDE-VE`로 잘렸습니다).

이 문제는 따옴표를 인식하는 주석 제거 파서(PR #121772)로 수정되었습니다. 이 수정은 PostgreSQL의 달러 인용 문자열(`$$...$$`)도 처리합니다. Grafana 13.1 이상, Grafana 13.0.2 이상, 그리고 12.x 패치 릴리스 12.1.11, 12.2.9, 12.3.7, 12.4.3에서 사용할 수 있습니다.

**해결 방법:**

1. 수정 사항이 포함된 Grafana 릴리스(13.1 이상, 13.0.2 이상 또는 위에 나열된 12.x 패치 릴리스 중 하나)로 업그레이드합니다.
1. 즉시 업그레이드할 수 없으면 쿼리에서 리터럴 `--`를 피하기 위해 PostgreSQL 문자열 연결을 사용하여 문제를 우회합니다.

    ```sql
    WHERE name = 'value' || '--' || 'suffix'
    ```

1. 또는 값에 템플릿 변수를 사용하는 매개변수화된 방식을 사용합니다.

### 쿼리 구문 오류

**오류 메시지:** `ERROR: syntax error at or near "keyword" (SQLSTATE 42601)`

**원인:** SQL 쿼리에 유효하지 않은 구문이 포함되어 있습니다.

**해결 방법:**

1. 쿼리 구문에 오타나 유효하지 않은 키워드가 있는지 확인합니다.
1. 열과 테이블 이름에 특수 문자가 포함되어 있거나 예약어이면 올바르게 따옴표로 묶여 있는지 확인합니다.
1. 식별자에는 큰따옴표를 사용합니다. `"column_name"`.
1. `psql` 같은 PostgreSQL 클라이언트에서 쿼리를 직접 테스트합니다.

### 열이 존재하지 않음

**오류 메시지:** `ERROR: column "column_name" does not exist (SQLSTATE 42703)`

**원인:** 지정된 열 이름이 올바르지 않거나 테이블에 존재하지 않습니다.

**해결 방법:**

1. 열 이름의 철자가 올바른지 확인합니다.
1. PostgreSQL에서 따옴표로 묶인 열 이름은 대소문자를 구분한다는 점을 확인합니다.
1. 열 이름에 올바른 따옴표를 사용합니다. 대소문자를 구분하는 이름에는 `"Column_Name"`을 사용합니다.
1. 테이블에 열이 존재하는지 확인합니다. `psql`에서 `\d table_name`.

### 시간 열을 찾을 수 없음

**오류 메시지:** "no time column found" 또는 시계열 시각화에 데이터가 표시되지 않음

**원인:** 쿼리 결과에 올바른 형식의 시간 열이 포함되어 있지 않습니다.

**해결 방법:**

1. 쿼리에 타임스탬프나 에포크 값을 반환하는 `time`이라는 열이 포함되어 있는지 확인합니다.
1. 별칭을 사용하여 시간 열의 이름을 바꿉니다. `SELECT created_at AS time`.
1. 시간 열의 유형이 `timestamp`, `timestamptz` 또는 숫자 에포크 값인지 확인합니다.
1. 결과를 시간 열로 정렬합니다. `ORDER BY time ASC`.

### 매크로 확장 오류

**오류 메시지:** "macro '$\_\_timeFilter' not found" 또는 매크로를 사용한 쿼리 결과가 올바르지 않음

**원인:** Grafana 매크로가 제대로 확장되지 않습니다.

**해결 방법:**

1. 매크로 구문이 올바른지 확인합니다. 예: `$\_\_timeFilter(time_column)`.
1. 매크로에 전달된 열 이름이 테이블에 존재하는지 확인합니다.
1. 매크로가 SQL 주석(`--` 또는 `/* */`) 안에 있지 않은지 확인합니다. Grafana는 매크로를 확장하기 전에 주석을 제거하므로 주석 안의 매크로는 조용히 무시됩니다.
1. Builder 모드에서 **Preview** 토글을 사용하여 확장된 쿼리를 확인합니다.
1. [쿼리 검사기](../../../visualizations/panels-visualizations/query-transform-data/index.md#query-inspector)를 열어 매크로 확장 후 PostgreSQL로 전송된 정확한 SQL을 확인합니다.
1. 시간 기반 매크로의 경우 열에 타임스탬프 데이터가 포함되어 있는지 확인합니다.

## 성능 문제

다음 문제는 느린 쿼리 실행이나 리소스 제약과 관련이 있습니다.

### 쿼리 타임아웃

**오류 메시지:** "canceling statement due to statement timeout" 또는 "query timeout"

**원인:** 쿼리가 설정된 타임아웃보다 오래 걸렸습니다.

**해결 방법:**

1. 쿼리의 시간 범위를 줄입니다.
1. WHERE 절과 조인에 사용되는 열에 인덱스를 추가합니다.
1. `$\_\_timeFilter` 매크로를 사용하여 데이터를 대시보드 시간 범위로 제한합니다.
1. 관리자 권한이 있으면 PostgreSQL에서 문 타임아웃을 늘립니다.
1. 쿼리를 최적화하여 복잡도를 줄입니다.

### 연결이 너무 많음

**오류 메시지:** `failed to connect to ... : server error: FATAL: too many connections for role "username" (SQLSTATE 53300)` 또는 `connection pool exhausted`

**원인:** PostgreSQL에 대한 연결이 최대 개수에 도달했습니다.

**해결 방법:**

1. 데이터 소스 설정에서 **Max open** 연결 설정을 줄입니다.
1. 관리자 권한이 있으면 PostgreSQL의 `postgresql.conf`에서 `max_connections`를 늘립니다.
1. 같은 데이터베이스에 연결하는 다른 애플리케이션에 연결 누수가 있는지 확인합니다.
1. **Auto max idle**을 활성화하여 유휴 연결을 자동으로 관리합니다.

### 느린 쿼리 성능

**원인:** 쿼리를 실행하는 데 시간이 오래 걸립니다.

**해결 방법:**

1. 쿼리의 시간 범위를 줄입니다.
1. 테이블에 적절한 인덱스를 추가합니다.
1. `$\_\_timeFilter` 매크로를 사용하여 스캔하는 데이터를 제한합니다.
1. **Min time interval** 설정을 늘려 데이터 포인트의 수를 줄입니다.
1. PostgreSQL에서 `EXPLAIN ANALYZE`를 사용하여 쿼리 병목을 식별합니다.
1. 복잡한 집계에는 구체화된 뷰를 사용하는 것을 고려합니다.

## 프로비저닝 오류

다음 오류는 YAML을 통해 데이터 소스를 프로비저닝할 때 발생합니다.

### 유효하지 않은 프로비저닝 설정

**오류 메시지:** "metric request error" 또는 프로비저닝 후 데이터 소스 테스트 실패

**원인:** 프로비저닝 YAML 파일에 잘못된 설정이 포함되어 있습니다.

**해결 방법:**

1. 매개변수 이름이 예상 형식과 정확히 일치하는지 확인합니다.
1. 데이터베이스 이름이 URL에 포함되어 있지 **않은지** 확인합니다.
1. URL에 올바른 형식을 사용합니다. `hostname:port`.
1. YAML 파일에서 문자열 값이 제대로 따옴표로 묶여 있는지 확인합니다.
1. 올바른 형식은 [프로비저닝 예제](../configure/index.md#provision-the-data-source)를 참고하세요.

올바른 설정 예제는 다음과 같습니다.

```yaml
datasources:
  - name: Postgres
    type: postgres
    url: localhost:5432
    user: grafana
    secureJsonData:
      password: 'Password!'
    jsonData:
      database: grafana
      sslmode: 'disable'
```

## 기타 일반적인 문제

다음 문제는 특정 오류 메시지를 생성하지 않지만 자주 발생합니다.

### 빈 쿼리 결과

**원인:** 쿼리가 데이터를 반환하지 않습니다.

**해결 방법:**

1. 시간 범위에 데이터베이스의 데이터가 포함되어 있는지 확인합니다.
1. 테이블과 열 이름이 올바른지 확인합니다.
1. PostgreSQL에서 쿼리를 직접 테스트합니다.
1. 필터가 모든 데이터를 제외하고 있지 않은지 확인합니다.
1. `$\_\_timeFilter` 매크로가 올바른 시간 열을 사용하고 있는지 확인합니다.

### TimescaleDB 함수를 사용할 수 없음

**원인:** `time_bucket` 같은 TimescaleDB 전용 함수를 쿼리 빌더에서 사용할 수 없습니다.

**해결 방법:**

1. 데이터 소스 설정의 **PostgreSQL Options**에서 **TimescaleDB** 토글을 활성화합니다.
1. PostgreSQL 데이터베이스에 TimescaleDB가 설치되고 활성화되어 있는지 확인합니다.
1. `timescaledb` 확장이 생성되어 있는지 확인합니다. `CREATE EXTENSION IF NOT EXISTS timescaledb;`

### 데이터가 지연되거나 최근 포인트가 누락됨

**원인:** 시각화에 가장 최근 데이터가 표시되지 않습니다.

**해결 방법:**

1. 대시보드 시간 범위와 새로 고침 설정을 확인합니다.
1. **Min time interval**이 너무 높게 설정되어 있지 않은지 확인합니다.
1. 데이터가 데이터베이스에 커밋되었는지(커밋되지 않은 트랜잭션에 있지 않은지) 확인합니다.
1. Grafana와 PostgreSQL 사이에 시계 동기화 문제가 있는지 확인합니다.

## 추가 도움 받기

이 문제 해결 가이드를 따른 후에도 문제가 계속되면 다음과 같이 하세요.

1. 데이터베이스별 안내는 [PostgreSQL 문서](https://www.postgresql.org/docs/)를 확인하세요.
1. [Grafana 커뮤니티 포럼](https://community.grafana.com/)에서 비슷한 문제를 검토합니다.
1. Cloud Pro, Cloud Contracted 또는 Enterprise 사용자라면 Grafana 지원팀에 문의합니다.
1. 문제를 보고할 때는 다음을 포함합니다.
    - Grafana 버전
    - PostgreSQL 버전
    - 오류 메시지(민감한 정보는 가리기)
    - 재현 단계
    - 데이터 소스 설정, TLS 모드, 연결 제한 같은 관련 설정(비밀번호와 기타 자격 증명은 가림)
