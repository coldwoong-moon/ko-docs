<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/mysql/configure/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# MySQL 데이터 소스 설정하기

이 문서에서는 MySQL 데이터 소스를 설정하는 지침을 제공하고 사용할 수 있는 설정 옵션을 설명합니다. 데이터 소스 관리에 대한 일반적인 정보는 [데이터 소스 관리](../../../administration/data-source-management/index.md)를 참고하세요.

## 시작하기 전에

MySQL 데이터 소스를 설정하기 전에 다음이 있는지 확인합니다.

- **Grafana 권한:** 데이터 소스를 설정하려면 Organization administrator 역할이 있어야 합니다. 조직 관리자는 Grafana 프로비저닝 시스템을 사용하여 [YAML로 데이터 소스를 설정](#provision-the-data-source)할 수도 있습니다.

- **실행 중인 MySQL 인스턴스:** MySQL 5.7 이상, MariaDB 10.5 이상, 또는 Percona Server 같은 호환되는 MySQL 기반 데이터베이스.

- **네트워크 접근:** Grafana가 MySQL 서버에 연결할 수 있어야 합니다. 기본 포트는 `3306`입니다.

- **인증 자격 증명:** 쿼리하려는 데이터베이스와 테이블에 최소한 `SELECT` 권한이 있는 MySQL 사용자.

- **보안 인증서:** 암호화된 연결을 사용하는 경우 필요한 TLS/SSL 인증서를 준비합니다.

!!! note

    MySQL 데이터 소스 플러그인은 Grafana에 미리 설치되어 있으므로 추가 설치가 필요하지 않습니다. Grafana 13.2부터는 Grafana 릴리스와 독립적으로 업데이트되는 독립형 플러그인으로 패키징됩니다. 자세한 내용은 [플러그인 업데이트](../index.md#plugin-updates)를 참고하세요.

!!! tip

    **Grafana Cloud 사용자:** Grafana Cloud는 데이터 소스 연결에 고정 아웃바운드 IP 주소를 제공하지 않으므로 IP 허용 목록은 지원되는 연결 방법이 아닙니다. MySQL 서버가 비공개 네트워크에 있는 경우 데이터베이스를 공용 인터넷에 노출하지 않고 보안 연결을 설정하도록 [Private data source connect(PDC)](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/)를 설정하세요.

### 데이터베이스 사용자 권한

데이터 소스를 추가할 때 지정하는 데이터베이스 사용자에게 관련 데이터베이스와 테이블에 대한 `SELECT` 권한만 있는지 확인하세요. Grafana는 쿼리의 안전성을 검증하지 않으므로 `USE otherdb;`나 `DROP TABLE user;` 같은 잠재적으로 유해한 SQL 문이 쿼리에 포함되어 실행될 수 있습니다.

이 위험을 최소화하려면 권한이 제한된 전용 MySQL 사용자를 만드는 것을 Grafana에서 강력히 권장합니다.

```sql
CREATE USER 'grafanaReader' IDENTIFIED BY 'password';
GRANT SELECT ON mydatabase.mytable TO 'grafanaReader';
```

더 많은 데이터베이스와 테이블에 대한 접근 권한을 부여하려면 데이터베이스나 테이블 대신 와일드카드(`*`)를 사용합니다.

## MySQL 데이터 소스 추가하기

MySQL 데이터 소스를 추가하려면 다음 단계를 완료합니다.

1. 왼쪽 메뉴에서 **Connections**를 클릭합니다.
1. **Add new connection**을 클릭하고 검색창에 `MySQL`을 입력합니다.
1. **MySQL data source** 옵션을 선택합니다.
1. 오른쪽 위에서 **Add new data source**를 클릭합니다.

데이터 소스를 설정하는 **Settings** 탭으로 이동합니다.

## MySQL 설정 옵션

다음은 MySQL 설정 옵션 목록입니다.

- **Name** - 패널과 쿼리에서 데이터 소스를 참조할 때 사용하는 이름을 설정합니다. 예:
    `mysql-assets-1`, `mysqldb1`.
- **Default** - 이 MySQL 데이터 소스를 패널과 시각화에서 미리 선택되는 기본 데이터 소스로 만들려면 토글합니다.

**Connection:**

- **Host URL** - MySQL 인스턴스의 IP 주소/호스트 이름과 선택적인 포트를 입력합니다. 포트를 생략하면 Grafana는 기본 `3306` 포트를 사용합니다.
- **Database** - MySQL 데이터베이스의 이름을 입력합니다.

**Authentication:**

MySQL 데이터 소스는 사용자 이름과 비밀번호 인증을 지원하며, 암호화된 연결을 위해 선택적으로 TLS를 사용할 수 있습니다. Kerberos, gMSA 및 기타 외부 인증 메커니즘은 지원되지 않습니다. 대신 Grafana 전용 MySQL 사용자를 만드세요.

- **Username** - MySQL 데이터베이스에 연결하는 데 사용하는 사용자 이름을 입력합니다.
- **Password** - MySQL 데이터베이스에 연결하는 데 사용하는 비밀번호를 입력합니다.
- **Use TLS Client Auth** - 보안 JSON 설정에 지정된 클라이언트 인증서를 사용하는 TLS 인증을 활성화하려면 토글합니다. TLS와 MySQL의 암호화된 연결 설정에 대한 자세한 내용은 [TLS 연결 사용하기](https://dev.mysql.com/doc/refman/8.4/en/mysql-cluster-tls-using.html)와 [암호화된 연결을 사용하도록 MySQL 설정하기](https://dev.mysql.com/doc/refman/8.4/en/using-encrypted-connections.html)를 참고하세요. **TLS/SSL Client Certificate** 아래에 클라이언트 인증서를 입력합니다. **TLS/SSL Client Key** 아래에 키를 입력합니다.
- **With CA Cert** - CA 인증서를 사용하여 인증하려면 토글합니다. 자체 서명된 TLS 인증서를 검증하는 데 필요합니다. CA(인증 기관)의 지침에 따라 인증서 파일을 다운로드합니다. TLS/SSL 모드에서 필요한 경우 **TLS/SSL Root Certificate** 아래에 루트 인증서를 입력합니다.
- **Skip TLS Verification** - MySQL 서버의 TLS 인증서 체인과 호스트 이름 검증을 건너뛰려면 토글합니다.
- **Allow Cleartext Passwords** - [PAM 인증 플러그인](https://dev.mysql.com/doc/refman/8.4/en/pam-pluggable-authentication.html)으로 정의된 계정처럼 특정 유형의 계정에 필요한 경우 [일반 텍스트 클라이언트 측 플러그인](https://dev.mysql.com/doc/en/cleartext-pluggable-authentication.html) 사용을 허용하려면 토글합니다. 비밀번호를 일반 텍스트로 전송하면 특정 설정에서 보안 위험이 될 수 있습니다. 비밀번호 관련 문제를 방지하려면 클라이언트가 비밀번호를 보호하는 안전한 방법으로 MySQL 서버에 연결하는 것이 좋습니다. [TLS/SSL](https://github.com/go-sql-driver/mysql#tls), IPsec 또는 비공개 네트워크를 사용할 수 있습니다.

## 추가 설정

다음은 추가 MySQL 설정입니다.

**MySQL options:**

- **Session Timezone** - `Europe/Berlin` 또는 `+02:00`처럼 데이터베이스 세션에서 사용하는 시간대를 지정합니다. 데이터베이스(또는 데이터베이스의 호스트)의 시간대가 UTC가 아닌 값으로 설정되어 있으면 필요합니다. Grafana가 시간을 제대로 처리할 수 있도록 `+00:00`으로 설정합니다. 세션에서 사용하는 값은 `SET time_zone='...'`으로 설정합니다. 이 필드를 비워 두면 시간대가 업데이트되지 않습니다. 자세한 내용은 [MySQL 서버 시간대 지원](https://dev.mysql.com/doc/en/time-zone-support.html)을 참고하세요.
- **Min time interval** - [`$__interval`](../../../visualizations/dashboards/variables/add-template-variables.md#__interval) 및 [`$__interval_ms`](../../../visualizations/dashboards/variables/add-template-variables.md#__interval_ms) 변수의 하한을 정의합니다. Grafana에서는 이 설정을 데이터 쓰기 빈도에 맞추는 것을 권장합니다. 예를 들어 데이터가 1분마다 기록된다면 `1m`으로 설정합니다. 형식 예제는 [Min time interval](#min-time-interval)을 참고하세요.

**Connection limits:**

- **Max open** - 데이터베이스에 대한 최대 열린 연결 수이며, 기본값은 `100`입니다.
- **Max idle** - 유휴 연결 풀의 최대 연결 수이며, 기본값은 `100`입니다.
- **Auto (max idle)** - 최대 유휴 연결 수를 최대 열린 연결 수로 설정하려면 토글합니다. 기본값은 `true`입니다.
- **Max lifetime** - 연결을 재사용할 수 있는 최대 시간(초)입니다. 이 값은 항상 MySQL에 설정된 [wait_timeout](https://dev.mysql.com/doc/en/server-system-variables.html#sysvar_wait_timeout)보다 낮아야 합니다. 기본값은 `14400`, 즉 4시간입니다.

**Private data source connect:**

**Private data source connect** - *Grafana Cloud 사용자 전용입니다.* Private data source connect(PDC)를 사용하면 Grafana Cloud 인스턴스(스택)와 비공개 네트워크 안에서 보호되는 데이터 소스 사이에 비공개 보안 연결을 설정할 수 있습니다. 드롭다운을 클릭하여 PDC의 URL을 찾습니다. Grafana PDC에 대한 자세한 내용은 [Private data source connect(PDC)](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/)를 참고하세요.

**Manage private data source connect**를 클릭하면 PDC 설정 세부 정보를 확인할 수 있는 PDC 연결 페이지로 이동합니다.

**Secure SOCKS proxy:**

!!! note

    이 섹션은 Grafana 서버에 보안 SOCKS 프록시 기능이 활성화된 경우에만 표시됩니다.

- **Enabled** - 보안 SOCKS 프록시를 통해 MySQL 인스턴스로 요청을 라우팅하려면 토글합니다.

MySQL 연결 설정을 추가한 후 **Save & test**를 클릭하여 데이터 소스 연결을 테스트하고 저장합니다.

### Min time interval

**Min time interval** 설정은 [`$__interval`](../../../visualizations/dashboards/variables/add-template-variables.md#__interval)과 [`$__interval_ms`](../../../visualizations/dashboards/variables/add-template-variables.md#__interval_ms) 변수의 하한을 정의합니다.

이 값은 숫자 뒤에 유효한 시간 식별자가 오는 형식이어야 합니다.

| 식별자 | 설명 |
| ---------- | ----------- |
| `y` | 년 |
| `M` | 월 |
| `w` | 주 |
| `d` | 일 |
| `h` | 시간 |
| `m` | 분 |
| `s` | 초 |
| `ms` | 밀리초 |

대시보드 패널의 데이터 소스 옵션에서 이 설정을 재정의할 수 있습니다.

## 데이터 소스 프로비저닝하기

Grafana 프로비저닝 시스템의 일부로 YAML 파일에서 데이터 소스를 정의하고 설정할 수 있습니다.
프로비저닝과 사용할 수 있는 설정 옵션에 대한 자세한 내용은 [Grafana 프로비저닝하기](../../../administration/provisioning/index.md#data-sources)를 참고하세요.

### MySQL 프로비저닝 예제

**기본 프로비저닝:**

```yaml
apiVersion: 1

datasources:
  - name: MySQL
    type: mysql
    url: localhost:3306
    user: grafana
    jsonData:
      database: grafana
      maxOpenConns: 100
      maxIdleConns: 100
      maxIdleConnsAuto: true
      connMaxLifetime: 14400
    secureJsonData:
      password: ${GRAFANA_MYSQL_PASSWORD}
```

**TLS 검증 사용:**

```yaml
apiVersion: 1

datasources:
  - name: MySQL
    type: mysql
    url: localhost:3306
    user: grafana
    jsonData:
      tlsAuth: true
      database: grafana
      maxOpenConns: 100
      maxIdleConns: 100
      maxIdleConnsAuto: true
      connMaxLifetime: 14400
    secureJsonData:
      password: ${GRAFANA_MYSQL_PASSWORD}
      tlsClientCert: ${GRAFANA_TLS_CLIENT_CERT}
      tlsCACert: ${GRAFANA_TLS_CA_CERT}
```

**TLS를 사용하고 인증서 검증 건너뛰기:**

```yaml
apiVersion: 1

datasources:
  - name: MySQL
    type: mysql
    url: localhost:3306
    user: grafana
    jsonData:
      tlsAuth: true
      tlsSkipVerify: true
      database: grafana
      maxOpenConns: 100
      maxIdleConns: 100
      maxIdleConnsAuto: true
      connMaxLifetime: 14400
    secureJsonData:
      password: ${GRAFANA_MYSQL_PASSWORD}
      tlsClientCert: ${GRAFANA_TLS_CLIENT_CERT}
      tlsCACert: ${GRAFANA_TLS_CA_CERT}
```

## Terraform으로 설정하기

[Grafana Terraform 프로바이더](https://registry.terraform.io/providers/grafana/grafana/latest/docs)와 함께 [Terraform](https://www.terraform.io/)을 사용하여 MySQL 데이터 소스를 설정할 수 있습니다.

Terraform으로 리소스를 프로비저닝하는 방법에 대한 자세한 내용은 [Terraform을 사용한 코드형 Grafana](https://grafana.com/docs/grafana-cloud/developer-resources/infrastructure-as-code/terraform/) 문서를 참고하세요.

### Terraform 예제

다음 예제는 기본 MySQL 데이터 소스를 만듭니다.

```hcl
resource "grafana_data_source" "mysql" {
  name = "MySQL"
  type = "mysql"
  url  = "localhost:3306"
  user = "grafana"

  json_data_encoded = jsonencode({
    database         = "grafana"
    maxOpenConns     = 100
    maxIdleConns     = 100
    maxIdleConnsAuto = true
    connMaxLifetime  = 14400
  })

  secure_json_data_encoded = jsonencode({
    password = "password"
  })
}
```

사용 가능한 모든 설정 옵션은 [Grafana 프로바이더 데이터 소스 리소스 문서](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/data_source)를 참고하세요.

## 다음 단계

MySQL 데이터 소스를 설정한 후 다음을 수행할 수 있습니다.

- 쿼리 편집기로 [쿼리를 작성](https://grafana.com/docs/grafana/latest/datasources/mysql/query-editor/)하여 데이터를 탐색하고 시각화합니다.
- [템플릿 변수를 사용](../template-variables/index.md)하여 재사용할 수 있는 동적 대시보드를 만듭니다.
- [어노테이션을 추가](../annotations/index.md)하여 그래프에 MySQL 이벤트를 겹쳐 표시합니다.
- [경보를 설정](../alerting/index.md)하여 MySQL 데이터를 기반으로 경보 규칙을 만듭니다.
- 데이터 소스에 문제가 발생하면 [문제를 해결](https://grafana.com/docs/grafana/latest/datasources/mysql/troubleshooting/)합니다.
