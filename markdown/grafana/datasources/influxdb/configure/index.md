<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/influxdb/configure/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# InfluxDB 데이터 소스 설정하기

이 문서에서는 InfluxDB 데이터 소스를 설정하는 방법과 사용 가능한 설정 옵션을 설명합니다.

## 주요 개념

InfluxDB를 처음 사용하는 경우 다음 용어가 설정 전반에서 사용됩니다.

| 용어 | 설명 |
| -------------------- | ------------------------------------------------------------------------------------------------------------ |
| **버킷(Bucket)** | InfluxDB 2.x와 3.x에서 시계열 데이터가 저장되는 이름이 지정된 위치로, 1.x의 데이터베이스에 해당합니다. |
| **조직(Organization)** | 사용자, 버킷, 대시보드를 그룹화하는 InfluxDB 2.x 작업 영역입니다. |
| **DBRP 매핑** | InfluxQL 쿼리가 InfluxDB 2.x 버킷에서 작동하게 하는 데이터베이스 및 보존 정책(Database and Retention Policy) 매핑입니다. |
| **측정값(Measurement)** | InfluxDB에서 필드, 태그, 타임스탬프를 논리적으로 그룹화한 것으로, 관계형 데이터베이스의 테이블과 비슷합니다. |
| **보존 정책(Retention policy)** | 데이터를 자동으로 삭제하기 전까지 보관하는 기간을 정의하는 InfluxDB 1.x 설정입니다. |
| **토큰(Token)** | 2.x와 3.x에서 InfluxDB API에 접근하는 데 사용되는 인증 자격 증명입니다. |

## 시작하기 전에

InfluxDB 데이터 소스를 설정하려면 `Administrator` 역할이 있어야 합니다.

Grafana와 Grafana Cloud는 호스팅되는 InfluxDB 서비스를 제공하지 않습니다. 데이터 소스는 직접 실행하고 관리하는 InfluxDB 인스턴스나 InfluxData의 클라우드 제품 중 하나에 연결합니다. 데이터 소스를 설정하기 전에 실행 중인 InfluxDB 인스턴스가 있어야 합니다.

InfluxData는 세 가지 쿼리 언어를 제공합니다.

- **SQL** - InfluxDB 3.x와 최신 클라우드 제품(Cloud Serverless, Cloud Dedicated, Clustered)용 표준 SQL 쿼리 언어입니다. InfluxData는 새로운 배포에 SQL을 권장합니다. JOIN, 서브쿼리, 표준 SQL 함수를 지원합니다. 지원되는 문, 연산자, 함수의 전체 목록은 [InfluxDB SQL 레퍼런스](https://docs.influxdata.com/influxdb/cloud-serverless/reference/sql/)를 참고하세요.
- **InfluxQL** - InfluxData가 개발한 SQL과 유사한 쿼리 언어로, 모든 InfluxDB 버전에서 사용할 수 있습니다. InfluxQL은 JOIN 같은 고급 함수를 지원하지 않습니다. 자세한 내용은 [InfluxQL 레퍼런스](https://docs.influxdata.com/influxdb/cloud-serverless/reference/influxql/)를 참고하세요.
- **Flux** - InfluxDB 2.x용 함수형 데이터 스크립팅 언어입니다. Flux는 InfluxDB 3.x에서 지원되지 않습니다. 기본 가이드는 [Flux로 InfluxDB 쿼리하기](https://docs.influxdata.com/influxdb/cloud/query-data/get-started/query-influxdb/)를 참고하세요.

!!! note

    InfluxDB 1.x나 2.x에서 InfluxDB 3.x로 마이그레이션하는 경우 InfluxData는 쿼리 언어로 SQL을 채택할 것을 권장합니다. 데이터와 쿼리를 전환하는 데 도움이 필요하면 InfluxData의 [마이그레이션 가이드](https://docs.influxdata.com/influxdb3/cloud-serverless/guides/migrate-data/)를 참고하세요.

어떤 InfluxDB 제품을 사용하고 있는지 확실하지 않으면 InfluxData의 [InfluxDB 제품 감지 도구](https://docs.influxdata.com/influxdb3/enterprise/visualize-data/grafana/)를 참고하세요.

## InfluxDB 데이터 소스 추가하기

새 InfluxDB 데이터 소스를 설정하려면 다음 단계를 완료합니다.

1. 왼쪽 메뉴에서 **Connections**를 클릭합니다.
1. **Add new connection**을 클릭합니다.
1. 검색창에 `InfluxDB`를 입력합니다.
1. **InfluxDB** 데이터 소스를 선택합니다.
1. 오른쪽 위에서 **Add new data source**를 클릭합니다.

!!! note

    데이터 소스의 이름을 바꾸기 전에 필수 연결 설정을 완료하고 **Save & test**를 클릭하세요. 새 데이터 소스를 저장하기 전에 이름을 바꾸면 Grafana가 전체 설정의 유효성을 검사하고, **URL** 필드가 아직 비어 있으므로 오류를 반환합니다.

Grafana는 데이터 소스를 설정하는 **Settings** 탭을 엽니다. 왼쪽 사이드바에는 각 설정 섹션으로 이동하는 탐색 링크가 표시됩니다.

- URL 및 인증
- 데이터베이스 설정
- Private data source connect(선택 사항, Grafana Cloud 전용)
- 저장 및 테스트

## 설정 옵션

다음 절에서는 사용 가능한 설정 옵션을 설명합니다.

[Image: 사이드바 탐색과 설정을 보여 주는 InfluxDB 데이터 소스 설정 페이지](https://grafana.com/media/docs/influxdb/influxdb-updated-ui-v12.3.png)

먼저 연결의 이름을 설정합니다.

- **Name** - 패널과 쿼리에서 데이터 소스를 참조하는 데 사용할 이름을 설정합니다. 예: `InfluxDB-InfluxQL`, `InfluxDB_SQL`.
- **Default** - 켜면 기본 데이터 소스로 설정됩니다.

### URL 및 인증

이 설정을 사용하여 데이터 소스가 연결할 InfluxDB 인스턴스를 지정합니다.

- **URL** - InfluxDB API의 HTTP 프로토콜, IP 주소, 포트입니다. InfluxDB 기본 API 포트는 `8086`입니다. URL을 입력하면 Grafana는 URL 패턴을 기반으로 InfluxDB 제품을 자동으로 감지하려고 시도합니다. 자세한 내용은 [InfluxDB 감지](https://docs.influxdata.com/influxdb3/enterprise/visualize-data/grafana/)를 참고하세요.
- **Product** - 연결하려는 InfluxDB 제품을 선택합니다. 사용 가능한 쿼리 언어는 선택한 제품에 따라 다릅니다.
- **Query language** - InfluxDB 인스턴스의 쿼리 언어를 선택합니다. 이에 따라 **Database settings**에 필요한 연결 세부 정보가 결정됩니다. 사용 가능한 옵션은 다음과 같습니다.
    - **Flux** - Flux는 데이터를 쿼리하고, 분석하고, 데이터에 따라 조치를 취할 수 있게 하는, InfluxData가 개발한 데이터 스크립팅 언어입니다. Flux 사용 지침은 [Flux 시작하기](https://docs.influxdata.com/influxdb/cloud/query-data/get-started/)를 참고하세요.
    - **InfluxQL** - InfluxDB를 쿼리하기 위한 SQL과 유사한 언어로, SELECT, FROM, WHERE, GROUP BY처럼 SQL 사용자에게 익숙한 문을 사용합니다.
    - **SQL** - **InfluxDB v3.0**부터 지원되는 네이티브 SQL 언어입니다. 지원되는 문, 연산자, 함수의 목록은 InfluxData의 [SQL 레퍼런스 문서](https://docs.influxdata.com/influxdb/cloud-serverless/reference/sql/)를 참고하세요.

다음 표는 각 InfluxDB 제품에서 사용할 수 있는 쿼리 언어를 보여 줍니다.

| 제품 | 지원되는 쿼리 언어 |
| ------------------------- | ------------------------- |
| InfluxDB Cloud Dedicated | SQL, InfluxQL |
| InfluxDB Cloud Serverless | SQL, InfluxQL, Flux |
| InfluxDB Clustered | SQL, InfluxQL |
| InfluxDB Enterprise 1.x | InfluxQL, Flux |
| InfluxDB Enterprise 3.x | SQL, InfluxQL |
| InfluxDB Cloud (TSM) | InfluxQL, Flux |
| InfluxDB Cloud 1 | InfluxQL |
| InfluxDB OSS 1.x | InfluxQL, Flux |
| InfluxDB OSS 2.x | InfluxQL, Flux |
| InfluxDB OSS 3.x | SQL, InfluxQL |

!!! note

    _InfluxQL에만 해당합니다._ 다음 제품에서 데이터를 쿼리하려면 먼저 **데이터베이스 + 보존 정책(DBRP) 매핑**을 설정해야 합니다: _InfluxDB OSS 1.x_, _InfluxDB OSS 2.x_, _InfluxDB Enterprise 1.x_, _InfluxDB Cloud (TSM)_, _InfluxDB Cloud Serverless_.

    CLI나 API를 사용하여 이를 설정하는 지침은 [DBRP 매핑 관리하기](https://docs.influxdata.com/influxdb/cloud/query-data/influxql/dbrp/)를 참고하세요.

#### Advanced HTTP settings

**Advanced HTTP Settings**를 켜서 데이터 소스를 더 세밀하게 제어할 수 있는 선택적 설정을 펼칩니다.

- **Allowed cookies** - 데이터 소스로 전달할 쿠키를 정의합니다. 다른 모든 쿠키는 기본적으로 삭제됩니다.
- **Timeout** - 초 단위로 HTTP 요청 타임아웃을 설정합니다. 값을 설정하지 않으면 Grafana는 [설정 파일](../../../setup-grafana/configure-grafana/index.md#dataproxy)의 `dataproxy` 섹션에 있는 `timeout` 설정을 사용하며, 기본값은 `30`초입니다. 복잡한 쿼리나 큰 결과 집합이 `context deadline exceeded` 같은 타임아웃 오류로 실패하면 이 값을 늘리세요. 경보 규칙 평가도 같은 타임아웃을 사용하므로 값을 늘리면 경보 쿼리를 완료할 시간도 늘어납니다.

**사용자 지정 HTTP 헤더**

**+ Add header**를 클릭하여 HTTP 헤더를 하나 이상 추가합니다. HTTP 헤더는 요청/응답에 대한 추가 컨텍스트와 메타데이터를 전달합니다.

- **Header** - 사용자 지정 HTTP 헤더를 추가합니다. 드롭다운에서 옵션을 선택합니다. InfluxDB 인스턴스의 필요에 따라 사용자 지정 헤더를 전달할 수 있게 합니다.
- **Value** - 헤더의 값입니다.

#### 인증 및 TLS/SSL 설정

**Auth and TLS/SSL Settings**를 켜서 인증 및 보안 옵션을 펼칩니다.

- **No Authentication** - 인증 없이 데이터 소스를 사용할 수 있게 합니다. Grafana는 어떤 형태로든 인증 방법을 사용할 것을 권장합니다.
- **Basic auth** - 가장 일반적인 인증 방법입니다. InfluxDB 인스턴스의 사용자 이름과 비밀번호를 사용하여 인증합니다.
- **Forward OAuth identity** - 데이터 소스를 쿼리하는 사용자의 OAuth 접근 토큰(사용 가능한 경우 OIDC ID 토큰도)을 전달합니다.
- **With credentials** - 켜면 쿠키나 인증 헤더 같은 자격 증명을 교차 사이트 요청과 함께 보낼 수 있습니다.

TLS/SSL 인증서는 암호화되어 Grafana 데이터베이스에 저장됩니다.

- **TLS client auth** - 활성화한 경우 `Server name`, `Client cert`, `Client key`를 추가합니다. 클라이언트는 서버가 클라이언트의 신뢰할 수 있는 신원을 확립하기 위해 검증하는 인증서를 제공합니다. 클라이언트 키는 클라이언트와 서버 간의 데이터를 암호화합니다.
    - **Server name** - 서버의 이름입니다. 예: `server1.domain.com`
    - **Client cert** - 클라이언트 인증서를 추가합니다.
    - **Client key** - 클라이언트 키를 추가합니다.
- **CA cert** - CA 인증서로 인증합니다. 활성화한 경우 CA(인증 기관)의 지침에 따라 인증서 파일을 다운로드합니다.
- **Skip TLS verify** - 켜면 TLS 인증서 유효성 검사를 우회합니다.

### 데이터베이스 설정

!!! note

    이 데이터 소스에 데이터베이스를 설정해도 **다른 데이터베이스에 대한 접근이 거부되지는 않습니다**. InfluxDB 쿼리 구문에서는 쿼리 안에서 데이터베이스를 전환할 수 있습니다. 예: `SHOW MEASUREMENTS ON _internal` 또는 `SELECT * FROM "_internal".."database" LIMIT 10`

    데이터 격리와 보안을 지원하려면 InfluxDB에 적절한 권한이 설정되어 있는지 확인하세요.

이 설정을 사용하여 데이터 소스가 연결할 InfluxDB 데이터베이스를 지정합니다. 필수 필드는 **URL and authentication**에서 선택한 쿼리 언어에 따라 다릅니다.

다음 표는 각 쿼리 언어에 필요한 필드를 보여 줍니다.

| **설정** | **Flux** | **InfluxQL** | **SQL** |
| ------------------ | -------- | ------------ | -------- |
| **Organization** | &#x2713; | | |
| **Default Bucket** | &#x2713; | | |
| **Database** | | &#x2713; | &#x2713; |
| **User** | | &#x2713; | |
| **Password** | | &#x2713; | |
| **Token** | &#x2713; | | &#x2713; |

- **Organization** - Flux 쿼리에 사용되는 [InfluxDB 조직](https://docs.influxdata.com/influxdb/v2/admin/organizations/)을 설정합니다. `v.organization` 쿼리 매크로에도 사용됩니다.
- **Default Bucket** - Flux 쿼리의 `v.defaultBucket` 매크로에 사용되는 [InfluxDB 버킷](https://docs.influxdata.com/influxdb/v2/admin/buckets/)입니다.
- **Database** - 쿼리할 데이터베이스 이름을 설정합니다. 사용 가능한 버킷과 해당 ID의 목록을 찾는 방법은 InfluxData 문서의 [버킷 보기](https://docs.influxdata.com/influxdb/v2/admin/buckets/view-buckets/)를 참고하세요.
- **User** - InfluxDB에 로그인하는 데 사용되는 사용자 이름입니다.
- **Password** - 지정한 사용자의 비밀번호입니다. InfluxQL 쿼리에 사용됩니다.
- **Token** - InfluxDB를 쿼리하는 데 사용되는 인증 토큰입니다. InfluxDB UI의 [Tokens 페이지](https://docs.influxdata.com/influxdb/v2/admin/tokens/view-tokens/)에서 가져옵니다.

**SQL의 경우**

- **Database** 필드는 InfluxDB 3.x 데이터베이스(버킷에 해당)에 매핑됩니다.
- 대상 데이터베이스에 대한 읽기 권한이 있는 [데이터베이스 토큰](https://docs.influxdata.com/influxdb3/cloud-serverless/admin/tokens/database/)을 사용합니다. InfluxDB Cloud Serverless와 Cloud Dedicated의 경우 InfluxDB 관리 콘솔이나 CLI에서 토큰을 생성합니다.
- SQL 쿼리는 FlightSQL(gRPC) 프로토콜을 사용합니다. InfluxDB 인스턴스가 TLS를 사용하지 않으면 **Advanced Database Settings**에서 **Insecure Connection**을 활성화합니다.

**Flux의 경우**

- InfluxDB 2.x 제품에서는 [InfluxDB 인증 토큰](https://docs.influxdata.com/influxdb/v2/admin/tokens/create-token/)을 사용합니다.
- InfluxDB 1.8의 경우 토큰은 `username:password`입니다.

#### 고급 데이터베이스 설정

**Advanced Database Settings**를 켜서 쿼리 경험을 더 세밀하게 제어할 수 있는 선택적 설정을 펼칩니다.

- **Max series** - Grafana가 처리하는 최대 시리즈 또는 테이블 수의 제한을 설정합니다. 시스템 과부하를 방지하려면 더 낮은 제한을 설정하고, 작은 시계열이 많아 더 많이 표시해야 하면 제한을 늘립니다. 기본값은 `1000`입니다.

**Flux와 InfluxQL의 경우**

- **Min time interval** - 자동 group-by의 최소 시간 간격을 설정합니다. Grafana는 데이터 쓰기 빈도에 맞춰 설정할 것을 권장합니다. 예를 들어 데이터가 1분마다 기록되면 각 그룹에 새로 기록된 데이터가 포함되도록 이 간격을 1분으로 설정하는 것이 좋습니다. 기본값은 `10s`입니다. 형식 예제는 [Min time interval](#min-time-interval)을 참고하세요.

**InfluxQL의 경우**

- **HTTP method** - 데이터 소스를 쿼리하는 데 사용되는 HTTP 메서드를 설정합니다. POST 메서드를 사용하면 GET 메서드에서 오류를 반환할 만큼 큰 쿼리도 사용할 수 있습니다. 기본 메서드는 `POST`입니다.
- **Autocomplete range** - 태그 필터 쿼리의 실행 시간을 줄이기 위해 쿼리 편집기 자동 완성의 시간 범위 제한을 설정합니다. 정의된 시간 범위 내에 없는 태그는 제외됩니다. 예를 들어 값을 `12h`로 설정하면 지난 12시간의 태그 키와 값만 포함됩니다. 이 기능은 성능이 크게 개선될 수 있는 매우 큰 데이터베이스에 권장됩니다.

**SQL의 경우**

- **Insecure Connection** - 켜면 gRPC TLS 보안이 비활성화됩니다.

### Private data source connect

_Grafana Cloud 전용입니다._ Private data source connect(PDC)를 사용하면 Grafana Cloud 인스턴스와 프라이빗 네트워크 내에서 보호되는 데이터 소스 간에 비공개 보안 연결을 설정할 수 있습니다. 자세한 내용은 [Private data source connect(PDC)](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/)를 참고하세요.

**Manage private data source connect**를 클릭하여 PDC 설정 세부 정보를 찾을 수 있는 PDC 연결 페이지로 이동합니다.

!!! caution

    PDC를 사용할 때는 InfluxDB URL을 `127.0.0.1`이나 `localhost`로 설정하지 마세요. PDC는 루프백 주소를 확인할 수 없는 SOCKS 프록시를 통해 트래픽을 터널링합니다. 머신의 LAN IP 주소나 PDC 에이전트가 실행되는 네트워크에서 확인할 수 있는 호스트 이름을 사용하세요. 자세한 내용은 [PDC 연결이 "no such host"로 실패함](../troubleshooting/index.md#pdc-connection-fails-with-no-such-host)을 참고하세요.

PDC 에이전트 배포, 프록시 설정, 네트워크 및 토큰 관리는 여기가 아니라 PDC 문서에서 다룹니다. 설정은 [PDC 설정하기](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/configure-pdc/)를, 에이전트 오류, 로그 해석, 실패 모드는 [PDC 문제 해결하기](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/troubleshooting/)를 참고하세요.

### 저장 및 테스트

연결 설정을 구성한 후 **Save & test**를 클릭하여 데이터 소스 연결을 검증합니다.

테스트가 성공하면 쿼리 언어에 따라 다음 메시지 중 하나가 반환됩니다.

| 쿼리 언어 | 성공 메시지 |
| -------------- | --------------------------------------------- |
| Flux | `datasource is working. X buckets found` |
| InfluxQL | `datasource is working. X measurements found` |
| SQL | `OK` |

테스트가 실패하면 일반적인 연결 및 인증 오류를 해결하는 데 도움이 되는 [InfluxDB 데이터 소스 문제 해결하기](../troubleshooting/index.md)를 참고하세요.

### Min time interval

**Min time interval** 설정은 자동 group-by 시간 간격의 하한을 정의합니다.

이 값은 **반드시** 숫자 뒤에 유효한 시간 식별자가 오는 형식이어야 합니다.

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

대시보드 패널의 데이터 소스 옵션에서 이 설정을 재정의할 수도 있습니다.

## InfluxDB 데이터 소스 프로비저닝하기

Grafana 프로비저닝 시스템의 일부로 YAML 파일에 데이터 소스를 정의하고 설정할 수 있습니다.
프로비저닝에 대한 자세한 내용과 사용 가능한 설정 옵션은 [Grafana 프로비저닝](../../../administration/provisioning/index.md#provision-grafana)을 참고하세요.

!!! note

    `database` [필드는 사용 중단되었습니다](https://github.com/grafana/grafana/pull/58647).
    Grafana는 `jsonData`의 `dbName` 필드를 사용할 것을 권장합니다. 기존 프로비저닝 설정을 변경할 필요는 없습니다.

### 프로비저닝 예제

프로비저닝은 쿼리 언어에 따라 다릅니다.

**InfluxDB 1.x 예제:**

```yaml
apiVersion: 1

datasources:
  - name: InfluxDB_v1
    type: influxdb
    access: proxy
    user: grafana
    url: http://localhost:8086
    jsonData:
      dbName: site
      httpMode: GET
    secureJsonData:
      password: grafana
```

**Flux용 InfluxDB 2.x 예제:**

```yaml
apiVersion: 1

datasources:
  - name: InfluxDB_v2_Flux
    type: influxdb
    access: proxy
    url: http://localhost:8086
    jsonData:
      version: Flux
      organization: organization
      defaultBucket: bucket
      tlsSkipVerify: true
    secureJsonData:
      token: token
```

**InfluxQL용 InfluxDB 2.x 예제:**

```yaml
apiVersion: 1

datasources:
  - name: InfluxDB_v2_InfluxQL
    type: influxdb
    access: proxy
    url: http://localhost:8086
    jsonData:
      dbName: site
      httpHeaderName1: 'Authorization'
    secureJsonData:
      httpHeaderValue1: 'Token <token>'
```

**SQL용 InfluxDB 3.x 예제:**

```yaml
apiVersion: 1

datasources:
  - name: InfluxDB_v3_SQL
    type: influxdb
    access: proxy
    url: http://localhost:8086
    jsonData:
      version: SQL
      dbName: site
      httpMode: POST
      insecureGrpc: false
    secureJsonData:
      token: '<api-token>'
```

## Terraform으로 데이터 소스 설정하기

[Grafana Terraform 제공자](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 사용하여 InfluxDB 데이터 소스를 설정할 수 있습니다.

### Terraform 사전 요구 사항

시작하기 전에 다음이 필요합니다.

- 설치된 [Terraform](https://www.terraform.io/downloads)
- 적절한 자격 증명으로 설정된 Grafana Terraform 제공자
- Grafana Cloud의 경우: 데이터 소스 권한이 있는 [Cloud 액세스 정책 토큰](https://grafana.com/docs/grafana-cloud/account-management/authentication-and-permissions/access-policies/)

### 제공자 설정

Grafana 인스턴스에 연결하도록 Grafana 제공자를 설정합니다.

```hcl
terraform {
  required_providers {
    grafana = {
      source  = "grafana/grafana"
      version = ">= 2.0.0"
    }
  }
}

# For Grafana Cloud
provider "grafana" {
  url  = "<YOUR_GRAFANA_CLOUD_STACK_URL>"
  auth = "<YOUR_SERVICE_ACCOUNT_TOKEN>"
}

# For self-hosted Grafana
# provider "grafana" {
#   url  = "http://localhost:3000"
#   auth = "<API_KEY_OR_SERVICE_ACCOUNT_TOKEN>"
# }
```

### Terraform 예제

다음 예제는 각 쿼리 언어에 대해 InfluxDB 데이터 소스를 설정하는 방법을 보여 줍니다.

**Flux를 사용하는 InfluxDB 2.x:**

```hcl
resource "grafana_data_source" "influxdb_flux" {
  type = "influxdb"
  name = "InfluxDB_Flux"
  url  = "http://localhost:8086"

  json_data_encoded = jsonencode({
    version       = "Flux"
    organization  = "<ORGANIZATION>"
    defaultBucket = "<DEFAULT_BUCKET>"
    tlsSkipVerify = false
  })

  secure_json_data_encoded = jsonencode({
    token = "<API_TOKEN>"
  })
}
```

**InfluxQL을 사용하는 InfluxDB 1.x:**

```hcl
resource "grafana_data_source" "influxdb_influxql" {
  type = "influxdb"
  name = "InfluxDB_InfluxQL"
  url  = "http://localhost:8086"

  basic_auth_enabled  = true
  basic_auth_username = "<USERNAME>"

  json_data_encoded = jsonencode({
    dbName   = "<DATABASE>"
    httpMode = "POST"
  })

  secure_json_data_encoded = jsonencode({
    basicAuthPassword = "<PASSWORD>"
  })
}
```

**InfluxQL을 사용하는 InfluxDB 2.x(토큰 인증):**

```hcl
resource "grafana_data_source" "influxdb_v2_influxql" {
  type = "influxdb"
  name = "InfluxDB_v2_InfluxQL"
  url  = "http://localhost:8086"

  json_data_encoded = jsonencode({
    dbName          = "<DATABASE>"
    httpHeaderName1 = "Authorization"
  })

  secure_json_data_encoded = jsonencode({
    httpHeaderValue1 = "Token <API_TOKEN>"
  })
}
```

**SQL을 사용하는 InfluxDB 3.x:**

```hcl
resource "grafana_data_source" "influxdb_sql" {
  type = "influxdb"
  name = "InfluxDB_SQL"
  url  = "http://localhost:8086"

  json_data_encoded = jsonencode({
    version      = "SQL"
    dbName       = "<DATABASE>"
    httpMode     = "POST"
    insecureGrpc = false
  })

  secure_json_data_encoded = jsonencode({
    token = "<API_TOKEN>"
  })
}
```

Grafana Terraform 제공자에 대한 자세한 내용은 [Terraform 제공자 문서](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/data_source)를 참고하세요.
