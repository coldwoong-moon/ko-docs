<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/mysql/troubleshooting/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# MySQL 데이터 소스 문제 해결하기

이 문서에서는 Grafana에서 MySQL 데이터 소스를 설정하거나 사용할 때 발생할 수 있는 일반적인 문제의 해결 방법을 제공합니다.

## 연결 오류

이러한 오류는 Grafana가 MySQL 서버에 대한 연결을 설정하거나 유지할 수 없을 때 발생합니다.

### 서버에 연결할 수 없음

**오류 메시지:** "dial tcp: connection refused" 또는 "Could not connect to MySQL"

**원인:** Grafana가 MySQL 서버에 네트워크 연결을 설정할 수 없습니다.

**해결 방법:**

1. MySQL 서버가 실행 중이고 접근할 수 있는지 확인합니다.
1. 데이터 소스 설정에서 호스트와 포트가 올바른지 확인합니다. 기본 MySQL 포트는 `3306`입니다.
1. Grafana와 MySQL 간의 연결을 차단하는 방화벽 규칙이 없는지 확인합니다.
1. MySQL 설정에서 `bind-address` 설정을 확인하여 MySQL이 원격 연결을 허용하도록 설정되어 있는지 확인합니다.
1. Grafana Cloud의 경우 MySQL 인스턴스에 공개적으로 접근할 수 없다면 [Private data source connect](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/)를 설정했는지 확인합니다.

### 연결 타임아웃

**오류 메시지:** "Connection timed out" 또는 "I/O timeout"

**원인:** 응답을 받기 전에 MySQL 연결이 타임아웃되었습니다.

**해결 방법:**

1. Grafana와 MySQL 간의 네트워크 지연 시간을 확인합니다.
1. MySQL에 과부하가 걸리거나 성능 문제가 발생하지 않았는지 확인합니다.
1. 네트워크 장치(로드 밸런서, 프록시)가 연결을 타임아웃시키는지 확인합니다.
1. 유휴 기간 동안 연결이 타임아웃되면 MySQL에서 `wait_timeout` 설정을 늘립니다.

### TLS/SSL 연결 실패

TLS 오류는 MySQL 서버가 암호화된 연결을 요구하거나 예상하지만 Grafana 데이터 소스가 이에 맞게 설정되지 않았을 때 발생합니다. 일반적인 오류 메시지는 다음과 같습니다.

- "TLS handshake failed" 또는 "x509: certificate verify failed"
- "Connection refused" 또는 연결이 즉시 끊어짐
- "Error 3159: Connections using insecure transport are prohibited while --require_secure_transport=ON"

**가능한 원인과 해결 방법:**

| 원인 | 해결 방법 |
| -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| MySQL에 `require_secure_transport`가 활성화되어 있거나 AWS RDS Proxy가 TLS를 강제함 | 데이터 소스 설정에서 **With CA Cert** 또는 **Skip TLS Verification**을 활성화합니다. 두 옵션 모두 TLS 연결을 설정합니다. |
| 자체 서명되거나 비공개 CA 인증서를 신뢰하지 않음 | **With CA Cert**를 활성화하고 **TLS/SSL Root Certificate** 아래에 루트 인증서를 제공합니다. |
| 인증서가 만료되었거나 호스트 이름과 일치하지 않음 | 인증서를 갱신하거나, 개발 환경에서만 **Skip TLS Verification**을 활성화합니다. |
| AWS RDS 또는 RDS Proxy에 대한 TLS 핸드셰이크가 실패함 | **With CA Cert**를 활성화한 상태에서 **TLS/SSL Root Certificate** 아래에 [Amazon RDS 루트 CA 인증서](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/UsingWithRDS.SSL.html)를 제공합니다. |
| 조직에서 상호 TLS(mTLS)를 요구함 | **Use TLS Client Auth**를 활성화하고 CA 인증서와 함께 클라이언트 인증서와 키를 모두 제공합니다. |

!!! note

    **Skip TLS Verification**과 **With CA Cert**는 모두 암호화된 연결을 설정합니다. 설정에 상호 TLS가 필요하지 않으면 **Use TLS Client Auth**가 필요하지 않습니다. 대부분의 AWS RDS 및 RDS Proxy 연결에는 Amazon 루트 CA와 함께 **With CA Cert**를 사용하는 것으로 충분합니다.

프로비저닝된 데이터 소스의 경우 `jsonData`에서 TLS를 활성화합니다.

```yaml
jsonData:
  tlsAuthWithCACert: true
secureJsonData:
  tlsCACert: ${CA_CERT}
```

대신 인증서 유효성 검사를 건너뛰려면 다음을 사용합니다.

```yaml
jsonData:
  tlsSkipVerify: true
```

사용 가능한 모든 TLS 프로비저닝 옵션은 [TLS 프로비저닝 예제](../configure/index.md#mysql-provisioning-examples)를 참고하세요.

### 피어에 의해 연결이 재설정됨

**오류 메시지:** "Connection reset by peer" 또는 "EOF"

**원인:** MySQL 서버가 예기치 않게 연결을 닫았습니다.

**해결 방법:**

1. MySQL 서버의 `max_connections` 설정을 확인하여 초과되지 않았는지 확인합니다.
1. MySQL의 `wait_timeout`과 `interactive_timeout` 설정이 너무 낮게 설정되어 있지 않은지 확인합니다.
1. Grafana 데이터 소스 설정에서 **Max lifetime** 설정을 MySQL `wait_timeout`보다 낮은 값으로 늘립니다.
1. MySQL 서버 로그에서 오류나 연결 관련 메시지를 확인합니다.

## 인증 오류

이러한 오류는 인증 자격 증명이나 권한에 문제가 있을 때 발생합니다.

### 사용자 접근 거부됨

**오류 메시지:** "Access denied for user 'username'@'host'" 또는 "Authentication failed"

**원인:** 인증 자격 증명이 유효하지 않거나 사용자에게 Grafana 서버의 호스트에서 연결할 권한이 없습니다.

**해결 방법:**

1. 사용자 이름과 비밀번호가 올바른지 확인합니다.
1. 사용자가 MySQL에 존재하고 활성화되어 있는지 확인합니다.
1. 사용자에게 Grafana 서버의 IP 주소에서 연결할 권한이 있는지 확인합니다. MySQL은 연결하는 호스트를 기준으로 접근을 제한합니다.

    ```sql
    SELECT user, host FROM mysql.user WHERE user = 'your_user';
    ```

1. 필요하면 Grafana 서버에서 연결할 수 있는 사용자를 만듭니다.

    ```sql
    CREATE USER 'grafana'@'grafana_server_ip' IDENTIFIED BY 'password';
    ```

1. `mysql_native_password` 인증 플러그인을 사용하는 경우 서버에서 활성화되어 있는지 확인합니다.

### 데이터베이스에 접근할 수 없음

**오류 메시지:** "Access denied for user 'username'@'host' to database 'dbname'"

**원인:** 인증된 사용자에게 지정한 데이터베이스에 접근할 권한이 없습니다.

**해결 방법:**

1. 데이터 소스 설정에서 데이터베이스 이름이 올바른지 확인합니다.
1. 사용자에게 데이터베이스에 필요한 권한이 있는지 확인합니다.

    ```sql
    GRANT SELECT ON your_database.* TO 'grafana'@'grafana_server_ip';
    FLUSH PRIVILEGES;
    ```

1. 프로덕션 환경에서는 특정 테이블에 대해서만 권한을 부여합니다.

    ```sql
    GRANT SELECT ON your_database.your_table TO 'grafana'@'grafana_server_ip';
    ```

### PAM 인증 문제

**오류 메시지:** "Authentication plugin 'auth_pam' cannot be loaded" 또는 평문 비밀번호 오류

**원인:** PAM(Pluggable Authentication Modules) 인증에는 평문 비밀번호 전송이 필요합니다.

**해결 방법:**

1. PAM 인증을 사용하는 경우 데이터 소스 설정에서 **Allow Cleartext Passwords**를 활성화합니다.
1. 평문 비밀번호를 사용할 때는 비밀번호 전송을 보호하기 위해 TLS가 활성화되어 있는지 확인합니다.
1. MySQL 서버에 PAM 플러그인이 올바르게 설치되고 설정되어 있는지 확인합니다.

## 쿼리 오류

이러한 오류는 쿼리 구문이나 설정에 문제가 있을 때 발생합니다.

### 시간 열을 찾을 수 없거나 유효하지 않음

**오류 메시지:** "Could not find time column" 또는 시계열 시각화에 데이터가 표시되지 않음

**원인:** 쿼리가 시계열 시각화에 맞는 형식의 `time` 열을 반환하지 않습니다.

**해결 방법:**

1. **Time series** 형식을 사용할 때 쿼리에 `time`이라는 이름의 열이 포함되어 있는지 확인합니다.
1. `$__time()` 매크로를 사용하여 날짜 열을 변환합니다: `$__time(your_date_column)`.
1. 시간 열이 유효한 MySQL 날짜/시간 유형(`DATETIME`, `TIMESTAMP`, `DATE`)이거나 Unix epoch 값을 포함하는지 확인합니다.
1. `ORDER BY`를 사용하여 결과 집합이 시간 열로 정렬되어 있는지 확인합니다.

### 매크로 확장 오류

**오류 메시지:** "Error parsing query" 또는 쿼리에 매크로가 확장되지 않은 채로 나타남

**원인:** Grafana 매크로가 잘못 사용되고 있습니다.

**해결 방법:**

1. 매크로 구문을 확인합니다. `$_timeFilter(column)`이 아니라 `$__timeFilter(column)`을 사용합니다.
1. 매크로에 전달된 열 이름이 테이블에 존재하는지 확인합니다.
1. 쿼리를 실행한 후 **Generated SQL**을 클릭하여 확장된 쿼리를 보고 매크로 확장을 디버깅합니다.
1. 열 이름의 예약어나 특수 문자에 백틱이 사용되었는지 확인합니다: `$__timeFilter(\`time-column\`)`.

### 따옴표로 묶인 문자열의 해시 문자로 인해 쿼리 오류가 발생함

**오류 메시지:** 문자열 값에 `#`이 포함되어 있으면 쿼리가 예기치 않은 결과나 오류를 반환합니다

**원인:** Grafana 13.0 이전 버전에서는 SQL 주석 제거 로직이 따옴표로 묶인 문자열 안의 `#`(예: `WHERE color = '#FF0000'`)을 주석 구분자로 잘못 취급하여 줄의 나머지 부분을 제거했습니다.

**해결 방법:**

1. 따옴표로 묶인 문자열 안의 `#`을 유지하는 Grafana 13.0 이상으로 업그레이드합니다.
1. 이전 버전의 우회 방법으로는 `CONCAT` 함수나 16진수 리터럴을 사용하여 문자열 리터럴에서 `#` 문자를 피합니다.

### 시간대 및 시간 이동 문제

**원인:** 시계열 데이터가 이동되어 보이거나 예상 시간과 맞지 않습니다.

**해결 방법:**

1. 시간대 문제를 피하려면 데이터베이스에 타임스탬프를 UTC로 저장합니다.
1. 시간 매크로(`$__time`, `$__timeFilter` 등)는 항상 UTC 값으로 확장됩니다.
1. 데이터 소스 설정에서 **Session Timezone**을 데이터의 시간대와 일치하도록 설정하거나 UTC의 경우 `+00:00`을 사용합니다.
1. 타임스탬프가 현지 시간으로 저장되어 있으면 쿼리에서 UTC로 변환합니다.

    ```sql
    SELECT
      CONVERT_TZ(your_datetime_column, 'Your/Timezone', 'UTC') AS time,
      value
    FROM your_table
    ```

### 쿼리가 너무 많은 행을 반환함

**오류 메시지:** "Result set too large" 또는 브라우저가 응답하지 않음

**원인:** 쿼리가 효율적으로 처리할 수 있는 것보다 많은 데이터를 반환합니다.

**해결 방법:**

1. `$__timeFilter(column)`을 사용하여 시간 필터를 추가해 데이터를 대시보드 시간 범위로 제한합니다.
1. 원시 행을 반환하는 대신 `GROUP BY`와 함께 집계(`AVG`, `SUM`, `COUNT`)를 사용합니다.
1. `LIMIT` 절을 추가하여 결과를 제한합니다: `SELECT ... LIMIT 1000`.
1. `$__timeGroup()` 매크로를 사용하여 데이터를 시간 간격으로 집계합니다.

### SQL 문의 구문 오류

**오류 메시지:** "You have an error in your SQL syntax"와 그 뒤에 오는 구체적인 오류 세부 정보

**원인:** SQL 쿼리에 유효하지 않은 구문이 포함되어 있습니다.

**해결 방법:**

1. 쉼표, 괄호, 따옴표가 누락되거나 더 들어가지 않았는지 확인합니다.
1. 식별자로 사용되는 예약어가 백틱으로 묶여 있는지 확인합니다: `` `table` ``, `` `select` ``.
1. 템플릿 변수 구문이 올바른지 확인합니다: `$variable` 또는 `${variable}`.
1. MySQL 클라이언트에서 쿼리를 직접 테스트하여 Grafana 관련 문제를 분리합니다.

### 필드 목록에 알 수 없는 열이 있음

**오류 메시지:** "Unknown column 'column_name' in 'field list'"

**원인:** 지정한 열이 테이블에 없거나 철자가 틀렸습니다.

**해결 방법:**

1. 열 이름의 철자가 올바른지 확인합니다.
1. 지정한 테이블에 열이 존재하는지 확인합니다.
1. 열 이름에 특수 문자나 공백이 포함되어 있으면 백틱으로 묶습니다: `` `column-name` ``.
1. 전체 테이블 경로 없이 열을 참조하는 경우 올바른 데이터베이스가 선택되어 있는지 확인합니다.

### 비표준 문자열 열 유형에서 `CASE` 표현식이 실패함

**오류 메시지:** `CASE WHEN`이 있는 쿼리가 Grafana에서는 오류나 예기치 않은 결과를 반환하지만 다른 MySQL 클라이언트에서는 작동합니다

**원인:** Grafana MySQL 드라이버는 `CASE` 표현식에서 모든 MySQL 문자열 하위 유형(`ENUM`, `SET`, `TINYTEXT`, `MEDIUMTEXT` 등)을 처리하지는 않습니다. 드라이버가 결과 유형을 올바르게 추론하지 못할 수 있습니다.

**해결 방법:**

1. `CASE` 표현식에서 사용하기 전에 `CAST()`를 사용하여 열을 `CHAR`로 정규화합니다.

    ```sql
    SELECT
      CASE WHEN CAST(status_column AS CHAR) = 'active' THEN 1 ELSE 0 END AS is_active
    FROM my_table
    ```

1. 이는 Grafana가 사용하는 Go MySQL 드라이버의 알려진 제한 사항입니다. 명시적으로 `CHAR`로 캐스팅하면 일관된 유형 처리가 보장됩니다.

## 성능 문제

이러한 문제는 느린 쿼리나 높은 리소스 사용량과 관련이 있습니다.

### 느린 쿼리 실행

**원인:** 쿼리를 실행하는 데 시간이 오래 걸립니다.

**해결 방법:**

1. 대시보드 시간 범위를 줄여 데이터 양을 제한합니다.
1. `WHERE` 절과 시간 필터에 사용되는 열에 인덱스를 추가합니다.

    ```sql
    CREATE INDEX idx_time ON your_table(time_column);
    ```

1. 개별 행을 반환하는 대신 집계를 사용합니다.
1. **Min time interval** 설정을 늘려 데이터 포인트의 수를 줄입니다.
1. `EXPLAIN`을 사용하여 쿼리 실행 계획을 검토하고 병목을 식별합니다.

    ```sql
    EXPLAIN SELECT * FROM your_table WHERE time_column > NOW() - INTERVAL 1 HOUR;
    ```

### 연결 풀 고갈

**오류 메시지:** "Too many connections" 또는 "Connection pool exhausted"

**원인:** 데이터베이스에 대한 동시 연결이 너무 많습니다.

**해결 방법:**

1. 데이터 소스 설정에서 **Max open** 연결 제한을 늘립니다.
1. **Auto (max idle)**을 활성화하여 유휴 연결을 자동으로 관리합니다.
1. 같은 데이터 소스를 동시에 쿼리하는 패널 수를 줄입니다.
1. 연결을 점유하고 있을 수 있는 장기 실행 쿼리가 있는지 확인합니다.
1. 필요하면 MySQL에서 `max_connections` 설정을 늘립니다.

    ```sql
    SHOW VARIABLES LIKE 'max_connections';
    SET GLOBAL max_connections = 200;
    ```

### 쿼리 타임아웃

**오류 메시지:** "Query execution was interrupted" 또는 "Lock wait timeout exceeded"

**원인:** 쿼리에 너무 오랜 시간이 걸려 설정된 타임아웃을 초과합니다.

**해결 방법:**

1. 적절한 인덱스를 추가하여 쿼리를 최적화합니다.
1. 시간 범위를 좁혀 쿼리하는 데이터 양을 줄입니다.
1. 집계를 사용하여 결과 집합 크기를 줄입니다.
1. 쿼리를 차단하고 있을 수 있는 테이블 잠금을 확인합니다.

## 기타 일반적인 문제

다음 문제는 특정 오류 메시지를 생성하지 않지만 자주 발생합니다.

### 템플릿 변수 쿼리가 실패함

**원인:** 변수 쿼리가 예기치 않은 결과나 오류를 반환합니다.

**해결 방법:**

1. 변수 쿼리 구문이 단일 열을 반환하는 유효한 SQL인지 확인합니다.
1. 데이터 소스 연결이 작동하는지 확인합니다.
1. 사용자에게 변수 쿼리에서 참조하는 테이블에 접근할 권한이 있는지 확인합니다.
1. 변수 쿼리로 사용하기 전에 쿼리 편집기에서 쿼리를 테스트합니다.

### 데이터가 올바르지 않거나 어긋나 보임

**원인:** 데이터 형식이나 유형 변환 문제입니다.

**해결 방법:**

1. 명시적인 열 별칭을 사용하여 일관된 이름을 보장합니다: `SELECT value AS metric`.
1. 숫자 열이 문자열이 아니라 실제로 숫자 유형인지 확인합니다.
1. 집계에 영향을 줄 수 있는 `NULL` 값이 있는지 확인합니다.
1. `$__timeGroup()` 매크로의 `FILL` 옵션을 사용하여 누락된 데이터 포인트를 처리합니다.

### 데이터베이스나 테이블 이름의 특수 문자

**원인:** 테이블이나 데이터베이스에 예약어나 특수 문자가 포함되어 있으면 쿼리가 실패합니다.

**해결 방법:**

1. 특수 문자가 있는 식별자를 백틱으로 묶습니다: `` `my-database`.`my-table` ``.
1. 쿼리 편집기는 선택 항목에 대해 이를 자동으로 처리하지만, 수동 쿼리에는 백틱이 필요합니다.
1. 가능하면 예약어를 식별자로 사용하지 않습니다.

### 프로비저닝된 데이터 소스에서 쿼리 캐싱을 활성화할 수 없음

**원인:** MySQL 데이터 소스가 YAML을 통해 프로비저닝되면 UI의 쿼리 캐싱 토글이 회색으로 비활성화됩니다. YAML 프로비저닝은 현재 캐싱 설정을 지원하지 않습니다.

**해결 방법:**

1. Grafana HTTP API를 사용하여 프로비저닝된 데이터 소스에서 쿼리 캐싱을 활성화합니다. 캐싱을 활성화하여 데이터 소스를 업데이트하는 `PUT` 요청을 보냅니다.

    ```sh
    curl -X PUT -H "Content-Type: application/json" \
      -H "Authorization: Bearer <API_TOKEN>" \
      "https://<GRAFANA_URL>/api/datasources/<DATASOURCE_ID>" \
      -d '{
        "jsonData": {
          "queryCachingTTL": 300
        }
      }'
    ```

    `<API_TOKEN>`을 유효한 Grafana API 토큰으로, `<GRAFANA_URL>`을 Grafana 인스턴스 URL로, `<DATASOURCE_ID>`를 데이터 소스의 숫자 ID로 바꾸세요. `queryCachingTTL`을 원하는 캐시 기간(초)으로 설정합니다.

1. `GET /api/datasources/name/<DATA_SOURCE_NAME>`을 호출하여 데이터 소스 ID를 가져옵니다.
1. YAML 기반 캐싱 설정은 아직 열려 있는 기능 요청입니다. 현재 상태는 [Grafana GitHub 이슈](https://github.com/grafana/grafana/issues)에서 확인합니다.

!!! note

    쿼리 캐싱은 Grafana Enterprise와 Grafana Cloud에서 사용할 수 있습니다. 자세한 내용은 [쿼리 및 리소스 캐싱](../../../administration/data-source-management/index.md#query-and-resource-caching)을 참고하세요.

### 예기치 않은 오류가 발생함

**오류 메시지:** "An unexpected error happened"

**원인:** 구체적인 오류 메시지가 없는 일반 오류가 발생했습니다.

**해결 방법:**

1. 오류에 대한 자세한 내용은 Grafana 서버 로그를 확인합니다.
1. 모든 데이터 소스 설정이 올바른지 확인합니다.
1. **Save & test** 버튼을 사용하여 연결을 테스트합니다.
1. MySQL 서버에 접근할 수 있고 쿼리에 응답하는지 확인합니다.
1. Grafana Cloud 고객인 경우 지원팀에 도움을 요청합니다.

## 추가 도움 받기

이 문제 해결 가이드를 따른 후에도 문제가 계속되면 다음과 같이 하세요.

1. [Grafana 커뮤니티 포럼](https://community.grafana.com/)에서 비슷한 문제를 확인합니다.
1. 알려진 버그가 있는지 [Grafana GitHub 이슈](https://github.com/grafana/grafana/issues)를 검토합니다.
1. Grafana에서 디버그 로깅을 활성화하여 자세한 오류 정보를 캡처합니다.
1. 추가 세부 정보는 MySQL 오류 로그를 확인합니다.
1. Enterprise 또는 Cloud 고객이라면 Grafana 지원팀에 문의합니다.

문제를 보고할 때는 다음을 포함하세요.

- Grafana 버전
- **Administration > Plugins** 페이지에서 찾을 수 있는 MySQL 데이터 소스 플러그인 버전. 이 플러그인은 Grafana 릴리스와 독립적으로 업데이트됩니다.
- MySQL 버전
- 오류 메시지(민감한 정보는 가리기)
- 재현 단계
- 관련 쿼리 예제(민감한 데이터는 가림)
