<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/postgres/configure/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# PostgreSQL 데이터 소스 설정하기

이 문서에서는 PostgreSQL 데이터 소스를 설정하는 방법을 설명하고 모든 설정 옵션을 나열합니다. 데이터 소스 관리에 대한 일반적인 정보는 [데이터 소스 관리](../../../administration/data-source-management/index.md)를 참고하세요.

## 시작하기 전에

- 데이터 소스를 설정하려면 `Organization administrator` 역할이 필요합니다. Grafana 프로비저닝을 사용하여 [YAML로 설정](#provision-the-data-source)하거나 [Terraform을 사용](#configure-with-terraform)할 수도 있습니다.

- Grafana OSS와 Enterprise에는 PostgreSQL 데이터 소스가 미리 설치되어 있습니다. 플러그인을 설치할 필요가 없습니다. 업데이트 옵션은 [플러그인 업데이트](../index.md#plugin-updates)를 참고하세요.

- PostgreSQL 보안 세부 정보(TLS/SSL을 사용하는 경우 인증서와 클라이언트 키)를 준비합니다.

- PostgreSQL 버전을 적어 둡니다. 설정하는 동안 버전을 입력하라는 메시지가 표시됩니다.

!!! note

    데이터 소스를 추가할 때 지정하는 데이터베이스 사용자에게는 관련 스키마와 테이블에 대한 `SELECT` 권한만 있어야 합니다. Grafana는 쿼리의 안전성을 검증하지 않으므로 사용자가 잠재적으로 해로운 SQL(예: `DROP TABLE`)을 실행할 수 있습니다. 위험을 제한하려면 권한이 제한된 전용 PostgreSQL 사용자를 만드세요.

예:

```sql
CREATE USER grafanareader WITH PASSWORD 'password';
GRANT USAGE ON SCHEMA schema TO grafanareader;
GRANT SELECT ON schema.table TO grafanareader;
```

`schema`와 `table`을 사용하는 스키마와 테이블 이름으로 바꾸세요.

## PostgreSQL 데이터 소스 추가하기

새 PostgreSQL 데이터 소스를 설정하려면 다음 단계를 완료합니다.

1. 왼쪽 메뉴에서 **Connections**를 클릭합니다.
1. **Add new connection**을 클릭합니다.
1. 검색창에 `PostgreSQL`을 입력합니다.
1. **PostgreSQL data source**를 선택합니다.
1. 오른쪽 위에서 **Add new data source**를 클릭합니다.

데이터 소스를 설정하는 **Settings** 탭으로 이동합니다.

## PostgreSQL 설정 옵션

PostgreSQL 설정 옵션은 다음과 같습니다.

| 설정 | 설명 |
| ------- | ------------------------------------------------------------------------------------------------------------------------ |
| Name | 패널과 쿼리에서 데이터 소스를 참조할 때 사용하는 이름을 설정합니다. 예: `PostgreSQL-DB-1`. |
| Default | 이 PostgreSQL 데이터 소스를 패널과 시각화에서 미리 선택되는 기본 데이터 소스로 설정하려면 전환합니다. |

**Connection 섹션:**

!!! note

    **Grafana Cloud 사용자:** Grafana Cloud는 `localhost`, `127.0.0.1` 또는 사설 IP 범위(`10.x`, `172.16.x`, `192.168.x`)의 데이터베이스에 직접 도달할 수 없습니다. PostgreSQL 인스턴스에 공개적으로 접근할 수 없다면 [Private data source connect(PDC)](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/)를 설정하여 Grafana Cloud와 사설 네트워크 사이에 안전한 터널을 만들어야 합니다. Docker 기반 PDC 에이전트에서 간헐적으로 연결이 끊어지면 바이너리 기반 에이전트로 전환해 보세요.

    데이터베이스에 공개적으로 접근할 수 있지만 방화벽으로 보호되는 경우 Grafana Cloud 아웃바운드 IP 주소를 허용 목록에 추가해야 합니다. Grafana Cloud는 스택별 고정 IP 주소를 제공하지 않고 서비스 수준의 IP 범위만 제공합니다. 현재 아웃바운드 IP 주소 목록은 [방화벽에서 Grafana Cloud IP 주소 허용하기](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/allow-grafana-cloud-ips/)를 참고하세요.

| 설정 | 설명 |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Host URL | PostgreSQL 인스턴스의 IP 주소/호스트 이름과 선택적인 포트입니다. 기본 PostgreSQL 포트는 `5432`입니다. IPv6 주소에는 `[::1]:5432` 형식을 사용합니다. Unix 소켓을 통해 연결하려면 소켓 디렉터리 경로(예: `/var/run/postgresql`)를 입력합니다. |
| Database name | PostgreSQL 데이터베이스의 이름입니다. 이 데이터베이스는 [쿼리 편집기](../query-editor/index.md)에서 쿼리의 기본값으로 사용됩니다. |

**Authentication 섹션:**

| 설정 | 설명 |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Username | PostgreSQL 데이터베이스에 연결하는 데 사용하는 사용자 이름을 입력합니다. |
| Password | PostgreSQL 데이터베이스에 연결하는 데 사용하는 비밀번호를 입력합니다. 이 필드는 선택 사항입니다. 비워 두면 PostgreSQL 클라이언트 드라이버가 [PostgreSQL 비밀번호 파일](https://www.postgresql.org/docs/current/static/libpq-pgpass.html)(`.pgpass`)에서 비밀번호를 읽을 수 있습니다. [PostgreSQL 클라이언트 파일 사용하기](#use-postgresql-client-files)를 참고하세요. |
| TLS/SSL Mode | 서버와 안전한 TLS/SSL 연결을 협상할지 여부와 그 방식을 결정합니다. 각 모드에 대한 안내는 [TLS/SSL 모드 참조](#tlsssl-mode-reference)를 참고하세요. `disable`로 설정하면 TLS/SSL Method와 Auth Details 옵션이 표시되지 않습니다. |
| TLS/SSL Method | TLS/SSL 인증서를 설정하는 방식을 결정합니다. |
| - File system path | 이 옵션을 사용하면 Grafana가 실행 중인 로컬 파일 시스템에 있는 기존 인증서의 경로를 지정하여 인증서를 설정할 수 있습니다. Grafana 프로세스를 실행하는 사용자가 이 파일을 읽을 수 있는지 확인하세요. |
| - Certificate content | 이 옵션을 사용하면 인증서의 내용을 지정하여 인증서를 설정할 수 있습니다. 내용은 암호화되어 Grafana 데이터베이스에 저장됩니다. 데이터베이스에 연결할 때 인증서는 로컬 파일 시스템의 Grafana 데이터 경로에 파일로 저장됩니다. |

### TLS/SSL 모드 참조

보안 요구 사항과 데이터베이스가 호스팅되는 위치에 따라 TLS/SSL 모드를 선택하세요.

| 모드 | 암호화 | 서버 신원 검증 | 사용 시기 |
| ------------- | ---------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `disable` | 아니요 | 아니요 | 로컬 개발이나 신뢰할 수 있는 사설 네트워크에서만 사용합니다. 프로덕션에서는 사용하지 마세요. |
| `require` | 예 | 아니요 | Amazon RDS, Azure Database for PostgreSQL, Google Cloud SQL 같은 **클라우드 호스팅 데이터베이스에 권장되는 최소 모드**입니다. 연결을 암호화하지만 서버의 인증서는 검증하지 않습니다. |
| `verify-ca` | 예 | CA만 | 서버 인증서가 신뢰할 수 있는 CA에서 서명되었는지 확인해야 하지만 호스트 이름은 검증할 필요가 없을 때 사용합니다. |
| `verify-full` | 예 | CA + 호스트 이름 | **가장 안전한 옵션입니다.** CA와, 서버 호스트 이름이 인증서와 일치하는지를 모두 검증합니다. 인증서를 직접 제어하는 프로덕션에 권장됩니다. |

!!! note

    대부분의 클라우드 호스팅 PostgreSQL 서비스(Amazon RDS, Azure Database for PostgreSQL, Google Cloud SQL)에는 최소한 `require` 모드가 필요합니다. TLS/SSL Mode를 `disable`로 두면 서버가 연결을 거부할 수 있습니다. 권장되는 `sslmode` 설정은 클라우드 제공업체의 문서를 확인하세요.

**TLS/SSL Auth Details:**

**disable**이 아닌 TLS/SSL Mode를 **file system path** 방식과 함께 선택하면 다음 필드가 나타납니다.

| 설정 | 설명 |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TLS/SSL Root Certificate | 루트 인증서 파일의 경로를 지정합니다. 모드가 **verify-ca** 또는 **verify-full**이면 Grafana가 이를 사용하여 서버 인증서를 검증합니다. **require** 모드에서는 비워 둡니다. |
| TLS/SSL Client Certificate | 선택 사항입니다. 클라이언트 인증서의 경로를 지정합니다. 서버가 상호 TLS를 강제하는 경우에만 필요합니다. Grafana 프로세스를 실행하는 사용자가 파일에 접근할 수 있는지 확인하세요. |
| TLS/SSL Client Key | 선택 사항입니다. 클라이언트 키의 경로를 지정합니다. 서버가 상호 TLS를 강제하는 경우에만 필요합니다. Grafana 프로세스를 실행하는 사용자가 파일에 접근할 수 있는지 확인하세요. |

**certificate content** 방식과 함께 **require** 모드를 선택하면 다음 필드가 나타납니다.

| 설정 | 설명 |
| -------------------------- | ------------------------------------------------------------------------------------------ |
| TLS/SSL Client Certificate | 선택 사항입니다. 클라이언트 인증서를 제공합니다. 서버가 상호 TLS를 강제하는 경우에만 필요합니다. |
| TLS/SSL Client Key | 선택 사항입니다. 클라이언트 키를 제공합니다. 서버가 상호 TLS를 강제하는 경우에만 필요합니다. |

**certificate content** 방식과 함께 **verify-ca** 또는 **verify-full** 모드를 선택하면 다음 필드가 나타납니다.

| 설정 | 설명 |
| -------------------------- | ------------------------------------------------------------------------------------------ |
| TLS/SSL Root Certificate | 루트 인증서를 제공합니다. Grafana가 이를 사용하여 서버 인증서를 검증합니다. |
| TLS/SSL Client Certificate | 선택 사항입니다. 클라이언트 인증서를 제공합니다. 서버가 상호 TLS를 강제하는 경우에만 필요합니다. |
| TLS/SSL Client Key | 선택 사항입니다. 클라이언트 키를 제공합니다. 서버가 상호 TLS를 강제하는 경우에만 필요합니다. |

### PostgreSQL 클라이언트 파일 사용하기

**Password**나 TLS/SSL 인증서 설정을 비워 두면 PostgreSQL 클라이언트 드라이버가 Grafana 서버 프로세스의 홈 디렉터리에 있는 다음 파일을 사용할 수 있습니다.

- `.pgpass`: [비밀번호 파일](https://www.postgresql.org/docs/current/static/libpq-pgpass.html)
- `.postgresql/root.crt`: 루트 인증서
- `.postgresql/postgresql.crt`와 `.postgresql/postgresql.key`: 클라이언트 인증서와 키

Windows에서는 드라이버가 대신 `pgpass.conf`와 `%APPDATA%\postgresql\`에 있는 인증서 파일을 사용합니다.

Grafana는 기본적으로 환경 변수를 데이터 소스에 전달하지 않으므로 드라이버가 이러한 파일을 찾을 수 없습니다. 이 파일을 사용하려면 Grafana 설정 파일의 `forward_host_env_vars`에 `grafana-postgresql-datasource`를 추가하고 Grafana를 다시 시작합니다.

```ini
[plugins]
forward_host_env_vars = grafana-postgresql-datasource
```

드라이버는 `HOME` 환경 변수에 있는 디렉터리에서 파일을 읽습니다. Grafana Docker 이미지에서 `HOME`은 `/usr/share/grafana`입니다. 다른 위치에 있는 비밀번호 파일을 사용하려면 Grafana 서버 프로세스에 `PGPASSFILE` 환경 변수를 설정합니다.

!!! note

    `forward_host_env_vars`는 Grafana 서버 프로세스의 모든 환경 변수를 데이터 소스에 전달합니다. 드라이버는 데이터 소스가 설정하지 않는 항목에 `PGPASSWORD` 같은 `PG*` 변수도 사용합니다.

### 클라우드 호스팅 PostgreSQL 데이터베이스에 연결하기

Amazon RDS, Azure Database for PostgreSQL, DigitalOcean 같은 관리형 PostgreSQL 서비스는 TLS/SSL로 연결을 암호화합니다. 서버의 신원을 검증하려면 **TLS/SSL Mode**를 `verify-full`(또는 `verify-ca`)로 설정하고 **TLS/SSL Root Certificate** 필드에 제공업체의 서버 루트 인증서를 제공합니다. 서비스가 상호 TLS를 강제하도록 설정되어 있지 않으면 클라이언트 인증서나 클라이언트 키를 제공할 필요가 없습니다.

루트 인증서를 얻는 단계는 제공업체마다 다릅니다. 제공업체의 문서에서 현재 인증서를 확인한 다음, **TLS/SSL Root Certificate** 필드가 다운로드한 파일을 가리키게 하거나(파일 시스템 경로 방식) 내용을 붙여 넣습니다(인증서 내용 방식).

!!! note

    Grafana Cloud에서는 **certificate content** 방식을 사용하고 인증서 내용을 붙여 넣습니다. **file system path** 방식에는 Grafana 호스트 파일 시스템에 대한 접근이 필요하며, Grafana Cloud에서는 이를 사용할 수 없습니다.

- **Amazon RDS와 Aurora**: AWS RDS 인증서 번들을 다운로드합니다. 글로벌 번들(`global-bundle.pem`)이나 해당 AWS 리전의 번들 중 하나를 사용합니다. 다운로드 위치와 현재 인증 기관은 AWS 문서의 [SSL/TLS를 사용하여 DB 인스턴스 또는 클러스터 연결 암호화하기](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/UsingWithRDS.SSL.html)를 참고하세요.
- **Azure Database for PostgreSQL**: Azure는 DigiCert Global Root G2, Microsoft RSA Root Certificate Authority 2017 같은 공개 인증 기관으로 연결을 보호합니다. Azure가 권장하는 결합된 루트 인증서를 다운로드합니다. 다운로드 위치와 현재 인증 기관은 Azure 문서의 [TLS/SSL로 연결하기](https://learn.microsoft.com/en-us/azure/postgresql/security/security-tls-how-to-connect)를 참고하세요.
- **DigitalOcean Managed Databases**: DigitalOcean 제어판에서 데이터베이스 클러스터를 연 다음 **Connection details** 섹션에서 CA 인증서를 찾아 다운로드합니다. `doctl databases get-ca` 명령으로도 가져올 수 있습니다. 자세한 내용은 DigitalOcean 문서의 [데이터베이스 클러스터를 보호하는 방법](https://docs.digitalocean.com/products/databases/postgresql/how-to/secure/)을 참고하세요.

루트 인증서를 추가한 후 **Save & test**를 클릭하여 연결을 확인합니다.

`openssl`로 생성한 것과 같은 자체 서명 클라이언트 인증서는 서버가 상호 TLS를 강제하거나 로컬 테스트를 하는 경우에만 필요합니다. 관리형 클라우드 서비스에서는 표준 TLS/SSL 연결에 이를 요구하지 않습니다.

**PostgreSQL Options:**

| 설정 | 설명 |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Version | PostgreSQL 서버 버전입니다. 쿼리 빌더에서 사용할 수 있는 함수를 결정합니다. 기본값은 9.3입니다. 데이터 소스를 저장할 때 연결에 성공하면 Grafana가 서버 버전을 자동으로 감지하여 이 필드를 업데이트합니다. |
| Min time interval | 시간 간격별 자동 그룹화의 하한을 정의합니다. Grafana는 이 설정을 데이터 쓰기 빈도에 맞출 것을 권장합니다. 예를 들어 데이터가 1분마다 기록되면 `1m`으로 설정합니다. 형식 예제는 [Min time interval](#min-time-interval)을 참고하세요. |
| TimescaleDB | PostgreSQL 확장으로 만들어진 시계열 데이터베이스입니다. 활성화하면 Grafana가 `$__timeGroup` 매크로에서 `time_bucket`을 사용하고 쿼리 빌더에 TimescaleDB 전용 집계 함수를 표시합니다. 서버 버전이 9.6 이상이고 확장이 설치되어 있으면 Grafana가 저장할 때 TimescaleDB를 자동으로 감지합니다. 자세한 내용은 [TimescaleDB 문서](https://docs.timescale.com/timescaledb/latest/tutorials/grafana/grafana-timescalecloud/#connect-timescaledb-and-grafana)를 참고하세요. |

**Connection limits:**

이 설정은 Grafana가 PostgreSQL 서버에 대한 연결을 관리하는 방식을 제어합니다. 데이터베이스를 다른 애플리케이션과 공유하거나 PgBouncer 같은 연결 풀링 소프트웨어를 사용하는 경우 이 값을 조정하세요.

| 설정 | 설명 |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Max open | 데이터베이스에 대한 열린 연결의 최대 개수입니다. 기본값은 `100`입니다. PostgreSQL 서버의 `max_connections` 제한이 낮거나 여러 Grafana 인스턴스가 같은 데이터베이스에 연결하는 경우 이 값을 줄이세요. |
| Auto max idle | 유휴 연결의 최대 개수를 열린 연결의 최대 개수로 설정하려면 전환합니다. 이 설정은 기본적으로 켜져 있습니다. |
| Max idle | 유휴 연결 풀에 있는 연결의 최대 개수입니다. 기본값은 `100`입니다. PgBouncer나 비슷한 연결 풀링 소프트웨어를 사용하는 경우 불필요한 연결을 유지하지 않도록 이 값을 낮추는 것을 고려하세요. |
| Max lifetime | 연결을 재사용할 수 있는 최대 시간(초)입니다. 기본값은 `14400`(4시간)입니다. `0`으로 설정하면 연결이 무기한 재사용됩니다. 네트워크나 보안 정책에서 주기적인 재연결을 요구하면 더 낮은 값을 설정하세요. |

**Private data source connect:**

| 설정 | 설명 |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Private data source connect | *Grafana Cloud 사용자 전용입니다.* Private data source connect(PDC)를 사용하면 Grafana Cloud 인스턴스, 즉 스택과 사설 네트워크 안에서 보호되는 데이터 소스 사이에 비공개 보안 연결을 만들 수 있습니다. 드롭다운을 클릭하여 PDC의 URL을 찾습니다. 자세한 내용은 [Private data source connect(PDC)](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/)를 참고하세요. |

**Manage private data source connect**를 클릭하면 PDC 설정 세부 정보를 확인할 수 있는 PDC 연결 페이지로 이동합니다.

**Secure SOCKS proxy:**

Grafana 인스턴스에 Secure SOCKS 프록시 기능이 활성화되어 있으면 데이터 소스 설정에 토글이 나타납니다. 활성화하면 Grafana는 사설 네트워크의 데이터베이스에 안전하게 접근할 수 있도록 PostgreSQL 연결을 SOCKS 프록시를 통해 라우팅합니다. 자세한 내용은 [Secure SOCKS5 프록시 설정하기](../../../setup-grafana/configure-grafana/proxy/index.md)를 참고하세요.

PostgreSQL 연결 설정을 추가한 후 **Save & test**를 클릭하여 데이터 소스 연결을 테스트하고 저장합니다.

### Min time interval

**Min time interval** 설정은 [`$__interval`](../../../visualizations/dashboards/variables/add-template-variables.md#__interval)과 [`$__interval_ms`](../../../visualizations/dashboards/variables/add-template-variables.md#__interval_ms) 변수의 하한을 정의합니다.

이 옵션은 대시보드 패널의 데이터 소스 설정에서도 설정하거나 재정의할 수 있습니다.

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

## 데이터 소스 프로비저닝하기

[프로비저닝](../../../administration/provisioning/index.md#data-sources)을 통해 YAML 파일로 데이터 소스를 정의하고 설정할 수 있습니다. 프로비저닝과 사용할 수 있는 설정 옵션에 대한 자세한 내용은 [Grafana 프로비저닝하기](../../../administration/provisioning/index.md#datasources)를 참고하세요.

플러그인 ID는 `grafana-postgresql-datasource`입니다. 이 문서의 프로비저닝 예제는 계속 지원되는 별칭인 `type: postgres`를 사용합니다.

### 기본 프로비저닝 예제

다음 예제는 비밀번호 인증을 사용하고 SSL이 비활성화된 PostgreSQL 데이터 소스를 프로비저닝합니다.

```yaml
apiVersion: 1

datasources:
  - name: Postgres
    type: postgres
    url: localhost:5432
    user: grafana
    secureJsonData:
      password: 'Password!'
    jsonData:
      database: grafana
      sslmode: 'disable' # disable/require/verify-ca/verify-full
      maxOpenConns: 100
      maxIdleConns: 100
      maxIdleConnsAuto: true
      connMaxLifetime: 14400
      postgresVersion: 903 # 900=9.0 ... 906=9.6, 1000=10, 1100=11, 1200=12, 1300=13, 1400=14, 1500=15
      timescaledb: false
```

### TLS로 프로비저닝하기

다음 예제는 인증서에 파일 시스템 경로를 사용하는 `verify-full` TLS 모드로 PostgreSQL 데이터 소스를 프로비저닝합니다.

```yaml
apiVersion: 1

datasources:
  - name: Postgres-TLS
    type: postgres
    url: db.example.com:5432
    user: grafana
    secureJsonData:
      password: '<PASSWORD>'
    jsonData:
      database: grafana
      sslmode: 'verify-full'
      tlsConfigurationMethod: 'file-path'
      sslRootCertFile: '/etc/grafana/certs/root.crt'
      sslCertFile: '/etc/grafana/certs/client.crt'
      sslKeyFile: '/etc/grafana/certs/client.key'
```

`<PASSWORD>`를 데이터베이스 비밀번호로 바꾸고 인증서 경로를 사용하는 환경에 맞게 업데이트하세요.

### TimescaleDB로 프로비저닝하기

다음 예제는 TimescaleDB 지원을 활성화합니다.

```yaml
apiVersion: 1

datasources:
  - name: Postgres-TimescaleDB
    type: postgres
    url: timescale.example.com:5432
    user: grafana
    secureJsonData:
      password: '<PASSWORD>'
    jsonData:
      database: metrics
      sslmode: 'require'
      postgresVersion: 1000
      timescaledb: true
```

`<PASSWORD>`를 데이터베이스 비밀번호로 바꾸세요.

### Unix 소켓으로 프로비저닝하기

다음 예제는 TCP 대신 Unix 소켓을 통해 연결합니다.

```yaml
apiVersion: 1

datasources:
  - name: Postgres-Socket
    type: postgres
    url: /var/run/postgresql
    user: grafana
    secureJsonData:
      password: '<PASSWORD>'
    jsonData:
      database: grafana
      sslmode: 'disable'
```

`<PASSWORD>`를 데이터베이스 비밀번호로 바꾸세요. Unix 소켓을 사용할 때는 `url`을 소켓 디렉터리 경로로 설정합니다. 포트 번호는 포함하지 마세요.

### 환경 변수로 프로비저닝하기

`$__env{}` 구문을 사용하여 프로비저닝 파일에서 환경 변수를 참조할 수 있습니다. 이렇게 하면 일반 텍스트 YAML에 자격 증명을 저장하지 않아도 됩니다.

```yaml
apiVersion: 1

datasources:
  - name: Postgres
    type: postgres
    url: $__env{PG_HOST}:$__env{PG_PORT}
    user: $__env{PG_USER}
    secureJsonData:
      password: $__env{PG_PASSWORD}
    jsonData:
      database: $__env{PG_DATABASE}
      sslmode: 'require'
```

### 프로비저닝 설정 참조

다음 테이블은 PostgreSQL 데이터 소스를 프로비저닝할 때 지원되는 모든 `jsonData`와 `secureJsonData` 필드를 나열합니다.

| 필드 | 위치 | 설명 |
| ------------------------ | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `database` | `jsonData` | 데이터베이스 이름입니다. |
| `sslmode` | `jsonData` | TLS/SSL 모드: `disable`, `require`, `verify-ca`, `verify-full`. |
| `maxOpenConns` | `jsonData` | 열린 연결의 최대 개수입니다. 기본값: `100`. |
| `maxIdleConns` | `jsonData` | 유휴 연결의 최대 개수입니다. 기본값: `100`. |
| `maxIdleConnsAuto` | `jsonData` | 최대 유휴 연결 수를 최대 열린 연결 수로 자동 설정합니다. 기본값: `true`. |
| `connMaxLifetime` | `jsonData` | 연결의 최대 수명(초)입니다. `0`은 제한이 없음을 의미합니다. 기본값: `14400`. |
| `postgresVersion` | `jsonData` | 쿼리 빌더에 사용되는 서버 버전 코드입니다. 예: `900`(9.0), `903`(9.3), `1000`(10), `1100`(11), `1200`(12), `1300`(13), `1400`(14), `1500`(15). 가능한 경우 Grafana가 저장할 때 이를 자동으로 감지합니다. |
| `timescaledb` | `jsonData` | TimescaleDB 지원을 활성화합니다. 기본값: `false`. |
| `timeInterval` | `jsonData` | `$__interval`과 `$__interval_ms`의 하한입니다. **Min time interval**과 같은 형식입니다(예: `1m`). |
| `tlsConfigurationMethod` | `jsonData` | TLS 인증서 방식: `file-path` 또는 `file-content`. |
| `sslRootCertFile` | `jsonData` | 루트 CA 인증서의 경로입니다(`file-path` 방식을 사용하는 경우). |
| `sslCertFile` | `jsonData` | 클라이언트 인증서의 경로입니다(`file-path` 방식을 사용하는 경우). |
| `sslKeyFile` | `jsonData` | 클라이언트 키의 경로입니다(`file-path` 방식을 사용하는 경우). |
| `password` | `secureJsonData` | 데이터베이스 비밀번호입니다. |
| `tlsCACert` | `secureJsonData` | 루트 CA 인증서의 내용입니다(`file-content` 방식을 사용하는 경우). |
| `tlsClientCert` | `secureJsonData` | 클라이언트 인증서의 내용입니다(`file-content` 방식을 사용하는 경우). |
| `tlsClientKey` | `secureJsonData` | 클라이언트 키의 내용입니다(`file-content` 방식을 사용하는 경우). |

#### 프로비저닝 문제 해결하기

프로비저닝할 때 메트릭 요청 오류나 다른 문제가 발생하면 PostgreSQL 문제 해결 가이드의 [프로비저닝 오류](../troubleshooting/index.md#provisioning-errors)를 참고하세요.

## Terraform으로 설정하기

[Grafana Terraform 프로바이더](https://registry.terraform.io/providers/grafana/grafana/latest/docs)와 함께 [Terraform](https://www.terraform.io/)을 사용하여 PostgreSQL 데이터 소스를 설정할 수 있습니다.

Terraform으로 리소스를 프로비저닝하는 방법에 대한 자세한 내용은 [Terraform을 사용한 코드형 Grafana](https://grafana.com/docs/grafana-cloud/developer-resources/infrastructure-as-code/terraform/)를 참고하세요.

### Terraform 예제

다음 예제는 기본 PostgreSQL 데이터 소스를 만듭니다.

```hcl
resource "grafana_data_source" "postgres" {
  name = "Postgres"
  type = "postgres"
  url  = "localhost:5432"
  user = "grafana"

  json_data_encoded = jsonencode({
    database         = "grafana"
    sslmode          = "disable"
    maxOpenConns     = 100
    maxIdleConns     = 100
    maxIdleConnsAuto = true
    connMaxLifetime  = 14400
    postgresVersion  = 903
    timescaledb      = false
  })

  secure_json_data_encoded = jsonencode({
    password = "Password!"
  })
}
```

사용 가능한 모든 설정 옵션은 [Grafana 프로바이더 데이터 소스 리소스 문서](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/data_source)를 참고하세요.

## 다음 단계

PostgreSQL 데이터 소스를 설정한 후 다음을 수행할 수 있습니다.

- 쿼리 편집기로 [쿼리를 작성](../query-editor/index.md)하여 데이터를 탐색하고 시각화합니다.
- [템플릿 변수를 사용](../template-variables/index.md)하여 재사용할 수 있는 동적 대시보드를 만듭니다.
- [어노테이션을 추가](../annotations/index.md)하여 PostgreSQL 이벤트를 패널에 겹쳐 표시합니다.
- [경보를 설정](../alerting/index.md)하여 PostgreSQL 데이터를 기반으로 경보 규칙을 만듭니다(시계열 형식만).
- 데이터 소스에 문제가 발생하면 [문제를 해결](../troubleshooting/index.md)합니다.
