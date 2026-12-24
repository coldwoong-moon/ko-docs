<!-- 원문: https://grafana.com/docs/grafana/latest/administration/provisioning/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana 프로비저닝하기

Grafana에는 설정 파일을 사용하는 활성 프로비저닝 시스템이 있습니다. 버전 관리가 가능한 파일을 사용하여 데이터 소스와 대시보드를 정의할 수 있으므로 GitOps를 더 자연스럽게 적용할 수 있습니다.

!!! note

    코드형 인프라, Git Sync, 온프레미스 파일 프로비저닝 같은 고급 코드형 옵션은 [코드형 워크플로로 Grafana 배포, 설정, 프로비저닝하기](https://grafana.com/docs/grafana/latest/as-code/)를 참고하세요.

## 설정 파일

`grafana.ini`에서 설정할 수 있는 항목에 대한 자세한 내용은 [설정](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/)을 참고하세요.

### 설정 파일 위치

Grafana는 `<WORKING DIRECTORY>/conf/defaults.ini`에서 기본 설정을 읽습니다.

Grafana는 `<WORKING DIRECTORY>/conf/custom.ini`에서 사용자 지정 설정을 읽습니다. `--config` 옵션으로 사용자 지정 설정 경로를 재정의할 수 있습니다.

!!! note

    Deb와 RPM 패키지는 설정 파일을 `/etc/grafana/grafana.ini`에 설치합니다.
    Grafana init.d 스크립트는 `--config` 옵션을 해당 경로로 설정합니다.

## 환경 변수 사용하기

모든 프로비저닝 설정에서 환경 변수 조회를 사용할 수 있습니다. 환경 변수의 구문은 `$ENV_VAR_NAME` 또는 `${ENV_VAR_NAME}`입니다.

다음 사항이 적용됩니다.

- 환경 변수는 설정 값에만 사용하세요. 키나 설정 파일 구조의 더 큰 부분에는 사용하지 마세요.
- 환경 변수는 대시보드 프로비저닝 설정에 사용하되 대시보드 정의 파일 자체에는 사용하지 마세요.

다음 예제는 환경 변수를 사용하여 데이터 소스 URL 포트, 사용자, 비밀번호를 조회합니다.

```yaml
datasources:
  - name: Graphite
    url: http://localhost:$PORT
    user: $USER
    secureJsonData:
      password: $PASSWORD
```

### 특수 문자 `$` 사용하기

Grafana의 프로비저닝 시스템은 `$` 뒤의 모든 문자 집합을 변수 이름으로 간주합니다.

대체 과정에서 Grafana는 다음을 수행합니다.

1. `${ENV_VAR_NAME}` 구문을 사용하는 변수를 대체합니다.
1. 그다음 `$ENV_VAR_NAME` 구문을 사용하는 변수를 대체합니다.

데이터에 `Pa$sw0rd`처럼 `$` 문자가 포함되어 있고 환경 변수를 사용하는 경우 이중 확장을 방지하려면 `$ENV_VAR_NAME` 구문을 사용하세요. `${ENV_VAR_NAME}` 구문을 사용하면 `$sw0rd`가 다른 변수로 간주되므로 값이 먼저 `Pa$sw0rd`로 대체된 다음 다시 `Pa`로 대체됩니다.

리터럴 값 `Pa$sw0rd`를 사용하려면 이중 `$$`를 사용하여 `$` 문자를 이스케이프해야 합니다(`Pa$$sw0rd`).

다음 예제는 `PASSWORD=Pa$sw0rd`라고 가정할 때 변수가 대체되는 방식을 보여 줍니다.

```yaml
datasources:
  - name: Graphite
    secureJsonData:
      password1: $PASSWORD # Resolved as Pa$sw0rd
      password2: ${PASSWORD} # Resolved as Pa
      password3: 'Pa$$sw0rd' # Resolved as Pa$sw0rd
      password4: 'Pa$sw0rd' # Resolved as Pa
```

## 데이터 소스

[`provisioning/datasources`](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#provisioning) 디렉터리에 YAML 설정 파일을 추가하여 Grafana의 데이터 소스를 관리할 수 있습니다.
각 설정 파일에는 시작 중에 추가하거나 업데이트할 데이터 소스 목록이 `datasources` 키 아래에 포함됩니다.
데이터 소스가 이미 존재하면 Grafana는 프로비저닝된 설정 파일과 일치하도록 다시 설정합니다.

`deleteDatasources` 키를 사용하여 자동으로 삭제할 데이터 소스를 나열할 수도 있습니다.
Grafana는 `datasources` 목록의 데이터 소스를 추가하거나 업데이트하기 *전에* `deleteDatasources`에 나열된 데이터 소스를 삭제합니다.

프로비저닝 파일에서 데이터 소스가 제거되면 프로비저닝된 데이터 소스를 자동으로 삭제하도록 Grafana를 설정할 수 있습니다.
이를 위해 데이터 소스 프로비저닝 파일의 루트에 `prune: true`를 추가합니다.
이렇게 설정하면 프로비저닝 파일을 완전히 제거하는 경우에도 Grafana가 프로비저닝된 데이터 소스를 제거합니다.

### 여러 Grafana 인스턴스 실행하기

여러 Grafana 인스턴스를 실행하는 경우 설정의 각 데이터 소스에 버전 번호를 추가하고 설정을 업데이트할 때 버전 번호를 높이세요.
Grafana는 설정 파일에 지정된 것과 버전 번호가 같거나 더 낮은 데이터 소스만 업데이트합니다.
이를 통해 버전 번호를 정의하지 않은 서로 다른 버전의 `datasource.yaml` 파일이 있고 인스턴스를 동시에 다시 시작하는 경우 이전 설정이 새 설정을 덮어쓰는 것을 방지합니다.

### 데이터 소스 설정 파일 예제

이 예제는 [Graphite 데이터 소스](https://grafana.com/docs/grafana/latest/datasources/graphite/)를 프로비저닝합니다.

```yaml
# Configuration file version
apiVersion: 1

# List of data sources to delete from the database.
deleteDatasources:
  - name: Graphite
    orgId: 1

# Mark provisioned data sources for deletion if they are no longer in a provisioning file.
# It takes no effect if data sources are already listed in the deleteDatasources section.
prune: true

# List of data sources to insert/update depending on what's
# available in the database.
datasources:
  # <string, required> Sets the name you use to refer to
  # the data source in panels and queries.
  - name: Graphite
    # <string, required> Sets the data source type.
    type: graphite
    # <string, required> Sets the access mode, either
    # proxy or direct (Server or Browser in the UI).
    # Some data sources are incompatible with any setting
    # but proxy (Server).
    access: proxy
    # <int> Sets the organization id. Defaults to orgId 1.
    orgId: 1
    # <string> Sets a custom UID to reference this
    # data source in other parts of the configuration.
    # If not specified, Grafana generates one.
    uid: my_unique_uid
    # <string> Sets the data source's URL, including the
    # port.
    url: http://localhost:8080
    # <string> Sets the database user, if necessary.
    user:
    # <string> Sets the database name, if necessary.
    database:
    # <bool> Enables basic authorization.
    basicAuth:
    # <string> Sets the basic authorization username.
    basicAuthUser:
    # <bool> Enables credential headers.
    withCredentials:
    # <bool> Toggles whether the data source is pre-selected
    # for new panels. You can set only one default
    # data source per organization.
    isDefault:
    # <map> Fields to convert to JSON and store in jsonData.
    jsonData:
      # <string> Defines the Graphite service's version.
      graphiteVersion: '1.1'
      # <bool> Enables TLS authentication using a client
      # certificate configured in secureJsonData.
      tlsAuth: true
      # <bool> Enables TLS authentication using a CA
      # certificate.
      tlsAuthWithCACert: true
    # <map> Fields to encrypt before storing in jsonData.
    secureJsonData:
      # <string> Defines the CA cert, client cert, and
      # client key for encrypted authentication.
      tlsCACert: '...'
      tlsClientCert: '...'
      tlsClientKey: '...'
      # <string> Sets the database password, if necessary.
      password:
      # <string> Sets the basic authorization password.
      basicAuthPassword:
    # <int> Sets the version. Used to compare versions when
    # updating. Ignored when creating a new data source.
    version: 1
    # <bool> Allows users to edit data sources from the
    # Grafana UI.
    editable: false
```

특정 데이터 소스의 프로비저닝 예제는 해당 [데이터 소스의 문서](../../datasources/index.md)를 참고하세요.

#### JSON 데이터

모든 데이터 소스의 설정이 같은 것은 아니며, 가장 일반적인 설정만 데이터 소스 프로비저닝 파일의 필드입니다.
데이터 소스의 나머지 설정을 프로비저닝하려면 `jsonData` 필드에 JSON으로 포함합니다.

[내장 핵심 데이터 소스](../../datasources/index.md#built-in-core-data-sources)의 일반적인 설정은 다음과 같습니다.

| 이름 | 유형 | 데이터 소스 | 설명 |
| ------------------------------- | ------- | ---------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tlsAuth` | boolean | _HTTP\*_, MySQL | 보안 JSON 데이터에 설정된 클라이언트 인증서를 사용하여 TLS 인증을 활성화합니다. |
| `tlsAuthWithCACert` | boolean | _HTTP\*_, MySQL, PostgreSQL | CA 인증서를 사용하여 TLS 인증을 활성화합니다. |
| `tlsSkipVerify` | boolean | _HTTP\*_, MySQL, PostgreSQL, MSSQL | 클라이언트가 서버의 인증서 체인과 호스트 이름을 확인할지 여부를 제어합니다. |
| `serverName` | string | _HTTP\*_, MSSQL | 선택 사항. 인증서 일반 이름/주체 대체 이름 확인에 사용되는 서버 이름을 제어합니다. 기본값은 데이터 소스 URL 사용입니다. |
| `timeout` | string | _HTTP\*_ | 초 단위의 요청 타임아웃입니다. `dataproxy.timeout` 옵션을 재정의합니다. |
| `graphiteVersion` | string | Graphite | Graphite 버전입니다. |
| `timeInterval` | string | Prometheus, Elasticsearch, InfluxDB, MySQL, PostgreSQL, MSSQL | 이 데이터 소스에 사용해야 하는 가장 낮은 간격/단계 값입니다. |
| `httpMode` | string | InfluxDB | HTTP 메서드입니다. 'GET', 'POST'이며 기본값은 GET입니다. |
| `maxSeries` | number | InfluxDB | Grafana가 처리하는 시리즈/테이블의 최대 수입니다. |
| `httpMethod` | string | Prometheus | HTTP 메서드입니다. 'GET', 'POST'이며 기본값은 POST입니다. |
| `customQueryParameters` | string | Prometheus | 추가할 쿼리 매개변수로, URL로 인코딩된 문자열입니다. |
| `manageAlerts` | boolean | Prometheus와 Loki | 경보 UI를 통해 경보를 관리합니다. |
| `alertmanagerUid` | string | Prometheus와 Loki | 이 데이터 소스의 경보를 관리하는 Alertmanager의 UID입니다. |
| `timeField` | string | Elasticsearch | 타임스탬프로 사용할 필드입니다. |
| `interval` | string | Elasticsearch | 인덱스 날짜 시간 형식입니다. nil(No Pattern), 'Hourly', 'Daily', 'Weekly', 'Monthly' 또는 'Yearly'입니다. |
| `logMessageField` | string | Elasticsearch | 로그 메시지로 사용할 필드입니다. |
| `logLevelField` | string | Elasticsearch | 로그 메시지의 우선순위를 나타내는 데 사용할 필드입니다. |
| `maxConcurrentShardRequests` | number | Elasticsearch | 각 하위 검색 요청이 노드당 실행하는 동시 샤드 요청의 최대 수입니다. |
| `sigV4Auth` | boolean | Elasticsearch와 Prometheus | SigV4 사용을 활성화합니다. |
| `sigV4AuthType` | string | Elasticsearch와 Prometheus | SigV4 인증 공급자입니다. default/credentials/keys |
| `sigV4ExternalId` | string | Elasticsearch와 Prometheus | 선택적 SigV4 외부 ID입니다. |
| `sigV4AssumeRoleArn` | string | Elasticsearch와 Prometheus | 맡을 선택적 SigV4 ARN 역할입니다. |
| `sigV4Region` | string | Elasticsearch와 Prometheus | SigV4 AWS 리전입니다. |
| `sigV4Profile` | string | Elasticsearch와 Prometheus | 선택적 SigV4 자격 증명 프로필입니다. |
| `authType` | string | Amazon CloudWatch | 인증 공급자입니다. default/credentials/keys |
| `externalId` | string | Amazon CloudWatch | 선택적 외부 ID입니다. |
| `assumeRoleArn` | string | Amazon CloudWatch | 맡을 선택적 ARN 역할입니다. |
| `defaultRegion` | string | Amazon CloudWatch | 선택적 기본 AWS 리전입니다. |
| `customMetricsNamespaces` | string | Amazon CloudWatch | 사용자 지정 메트릭의 네임스페이스입니다. |
| `profile` | string | Amazon CloudWatch | 선택적 자격 증명 프로필입니다. |
| `tsdbVersion` | string | OpenTSDB | 버전입니다. |
| `tsdbResolution` | string | OpenTSDB | 해상도입니다. |
| `sslmode` | string | PostgreSQL | SSL 모드입니다. 'disable', 'require', 'verify-ca' 또는 'verify-full'입니다. |
| `tlsConfigurationMethod` | string | PostgreSQL | SSL 인증서 설정으로, 'file-path' 또는 'file-content' 중 하나입니다. |
| `sslRootCertFile` | string | PostgreSQL, MSSQL | SSL 서버 루트 인증서 파일이며 Grafana 사용자가 읽을 수 있어야 합니다. |
| `sslCertFile` | string | PostgreSQL | SSL 클라이언트 인증서 파일이며 Grafana 사용자가 읽을 수 있어야 합니다. |
| `sslKeyFile` | string | PostgreSQL | SSL 클라이언트 키 파일이며 Grafana 사용자*만* 읽을 수 있어야 합니다. |
| `encrypt` | string | MSSQL | SSL 암호화 처리를 결정합니다. 옵션은 다음과 같습니다. `disable` - 클라이언트와 서버 사이에 전송되는 데이터가 암호화되지 않습니다. `false` - 클라이언트와 서버 사이에 전송되는 데이터가 로그인 패킷 이후로는 암호화되지 않습니다. `true` - 클라이언트와 서버 사이에 전송되는 데이터가 암호화됩니다. 기본값은 `false`입니다. |
| `postgresVersion` | number | PostgreSQL | 숫자(903/904/905/906/1000)로 나타낸 Postgres 버전으로, v9.3, v9.4, ..., v10을 의미합니다. |
| `timescaledb` | boolean | PostgreSQL | TimescaleDB 확장 사용을 활성화합니다. |
| `maxOpenConns` | number | MySQL, PostgreSQL, MSSQL | 데이터베이스에 대한 열린 연결의 최대 수입니다(Grafana v5.4+). |
| `maxIdleConns` | number | MySQL, PostgreSQL, MSSQL | 유휴 연결 풀의 최대 연결 수입니다(Grafana v5.4+). |
| `connMaxLifetime` | number | MySQL, PostgreSQL, MSSQL | 연결을 재사용할 수 있는 최대 시간(초)입니다(Grafana v5.4+). |
| `keepCookies` | array | _HTTP\*_ | 데이터 소스와 통신하는 동안 전달해야 하는 쿠키입니다. |
| `prometheusVersion` | string | Prometheus | `2.37.0`, `2.24.0` 같은 Prometheus 데이터 소스의 버전입니다. |
| `prometheusType` | string | Prometheus | Prometheus 데이터베이스 유형입니다. 옵션은 `Prometheus`, `Cortex`, `Mimir`, `Thanos`입니다. |
| `cacheLevel` | string | Prometheus | 브라우저 캐시의 기간을 결정합니다. 유효한 값은 `Low`, `Medium`, `High`, `None`입니다. |
| `incrementalQuerying` | string | Prometheus | 실험적: 느린 데이터 소스에서 대시보드 다시 로드 성능을 향상하기 위해 증분 쿼리를 켭니다. |
| `incrementalQueryOverlapWindow` | string | Prometheus | 실험적: 증분 쿼리 겹침 창을 설정합니다. `180s`나 `15m` 같은 유효한 기간 문자열이 필요합니다. 기본값은 `10m`(10분)입니다. |
| `disableRecordingRules` | boolean | Prometheus | 실험적: Prometheus 기록 규칙을 끕니다. |
| `seriesEndpoint` | boolean | Prometheus | Prometheus `/api/v1/series` 엔드포인트를 사용합니다. |
| `implementation` | string | Alertmanager | `prometheus`, `cortex`, `mimir` 같은 Alertmanager 데이터 소스의 구현입니다. |
| `handleGrafanaManagedAlerts` | boolean | Alertmanager | 활성화하면 Grafana 관리형 경보가 이 Alertmanager로 전송됩니다. |

!!! note

    *HTTP\** 태그가 붙은 데이터 소스는 HTTP 프로토콜을 사용하여 통신하며, MySQL, PostgreSQL, MSSQL을 제외한 모든 핵심 데이터 소스 플러그인이 포함됩니다.

특정 데이터 소스의 JSON 데이터 예제는 해당 [데이터 소스의 문서](../../datasources/index.md)를 참고하세요.

#### 보안 JSON 데이터

보안 JSON 데이터는 [시크릿 키](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#secret_key)로 암호화된 설정의 맵입니다.
암호화는 Grafana 사용자에게 JSON 데이터를 숨깁니다.
데이터 소스 HTTP 요청의 TLS 인증서와 비밀번호를 저장하려면 보안 JSON 데이터를 사용해야 합니다.
이러한 설정은 모두 선택 사항입니다.

| 이름 | 유형 | 데이터 소스 | 설명 |
| ------------------- | ------ | ---------------------------------- | -------------------------------------------------------- |
| `tlsCACert` | string | _HTTP\*_, MySQL, PostgreSQL | 나가는 요청의 CA 인증서 |
| `tlsClientCert` | string | _HTTP\*_, MySQL, PostgreSQL | 나가는 요청의 TLS 클라이언트 인증서 |
| `tlsClientKey` | string | _HTTP\*_, MySQL, PostgreSQL | 나가는 요청의 TLS 클라이언트 키 |
| `password` | string | _HTTP\*_, MySQL, PostgreSQL, MSSQL | 비밀번호 |
| `basicAuthPassword` | string | _HTTP\*_ | 기본 인증의 비밀번호 |
| `accessKey` | string | Amazon CloudWatch | Amazon CloudWatch에 연결하기 위한 접근 키 |
| `secretKey` | string | Amazon CloudWatch | Amazon CloudWatch에 연결하기 위한 시크릿 키 |
| `sigV4AccessKey` | string | Elasticsearch와 Prometheus | SigV4 접근 키. keys 인증 공급자를 사용할 때 필수 |
| `sigV4SecretKey` | string | Elasticsearch와 Prometheus | SigV4 시크릿 키. keys 인증 공급자를 사용할 때 필수 |

!!! note

    *HTTP\** 태그는 HTTP 프로토콜을 사용하여 통신하는 데이터 소스를 나타내며, MySQL, PostgreSQL, MSSQL을 제외한 모든 핵심 데이터 소스 플러그인이 포함됩니다.

#### 데이터 소스의 사용자 지정 HTTP 헤더

Grafana 프로비저닝으로 관리되는 데이터 소스에 보내는 모든 요청에 HTTP 헤더를 추가할 수 있습니다.
헤더 이름은 `jsonData` 필드에, 헤더 값은 `secureJsonData`에 설정합니다.
다음 예제는 `HeaderName` 헤더의 값을 `HeaderValue`로, `Authorization` 헤더의 값을 `Bearer XXXXXXXXX`로 설정합니다.

```yaml
apiVersion: 1

datasources:
  - name: Graphite
    jsonData:
      httpHeaderName1: 'HeaderName'
      httpHeaderName2: 'Authorization'
    secureJsonData:
      httpHeaderValue1: 'HeaderValue'
      httpHeaderValue2: 'Bearer XXXXXXXXX'
```

## 플러그인

[`provisioning/plugins`](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#provisioning) 디렉터리에 하나 이상의 YAML 설정 파일을 추가하여 Grafana의 플러그인 애플리케이션을 관리할 수 있습니다.
각 설정 파일에는 Grafana가 시작 중에 설정하는 `apps` 목록이 포함됩니다.
Grafana는 파일의 설정을 사용하도록 각 앱을 설정합니다.

!!! note

    이 기능을 사용하면 플러그인 자체가 아니라 플러그인 설정을 프로비저닝할 수 있습니다.
    플러그인 설정 프로비저닝을 사용하려면 플러그인이 이미 설치되어 있어야 합니다.

### 플러그인 설정 파일 예제

```yaml
apiVersion: 1

apps:
  # <string> the type of app, plugin identifier. Required
  - type: raintank-worldping-app
    # <int> Org ID. Default to 1, unless org_name is specified
    org_id: 1
    # <string> Org name. Overrides org_id unless org_id not specified
    org_name: Main Org.
    # <bool> disable the app. Default to false.
    disabled: false
    # <map> fields that will be converted to json and stored in jsonData. Custom per app.
    jsonData:
      # key/value pairs of string to object
      key: value
    # <map> fields that will be converted to json, encrypted and stored in secureJsonData. Custom per app.
    secureJsonData:
      # key/value pairs of string to string
      key: value
```

## 대시보드

[`provisioning/dashboards`](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#dashboards) 디렉터리에 하나 이상의 YAML 설정 파일을 추가하여 Grafana의 대시보드를 관리할 수 있습니다.
각 설정 파일에는 Grafana가 로컬 파일 시스템에서 대시보드를 로드하는 데 사용하는 `providers` 목록이 포함됩니다.

### 대시보드 설정 파일 예제

```yaml
apiVersion: 1

providers:
  # <string> an unique provider name. Required
  - name: 'a unique provider name'
    # <int> Org id. Default to 1
    orgId: 1
    # <string> name of the dashboard folder.
    folder: ''
    # <string> folder UID. will be automatically generated if not specified
    folderUid: ''
    # <string> provider type. Default to 'file'
    type: file
    # <bool> disable dashboard deletion
    disableDeletion: false
    # <int> how often Grafana will scan for changed dashboards
    updateIntervalSeconds: 10
    # <bool> allow updating provisioned dashboards from the UI
    allowUiUpdates: false
    options:
      # <string, required> path to dashboard files on disk. Required when using the 'file' type
      path: /var/lib/grafana/dashboards
      # <bool> use folder names from filesystem to create folders in Grafana
      foldersFromFilesStructure: true
```

Grafana가 시작되면 설정된 경로에서 찾은 모든 대시보드를 업데이트하거나 만듭니다.
이러한 파일은 대시보드 JSON을 사용하여 대시보드를 정의할 수 있습니다.

```json
{
  "dashboard": {
    "id": null,
    "uid": "example-dashboard",
    "title": "Production Overview",
    "tags": ["production", "monitoring"],
    "timezone": "browser",
    "schemaVersion": 16,
    "version": 0,
    "refresh": "30s"
  },
  "folderUid": "monitoring-folder",
  "overwrite": true
}
```

또는 `kubernetes-dashboard.json`처럼 Kubernetes 형식을 사용할 수 있습니다.

```json
{
  "kind": "Dashboard",
  "apiVersion": "dashboard.grafana.app/v1",
  "metadata": {
    "name": "dashboard-uid"
  },
  "spec": {
    "title": "Dashboard title",
    "panels": [
      {
        "gridPos": {
          "h": 13,
          "w": 24,
          "x": 0,
          "y": 0
        },
        "options": {
          "content": "<div><h1>Example panel</h1></div>",
          "mode": "html"
        },
        "transparent": true,
        "type": "text"
      }
    ]
  }
}
```

대시보드 v2/동적 대시보드를 프로비저닝하려면 *반드시* Kubernetes 리소스 형식을 사용해야 합니다.

!!! note

    `folder` 필드를 설정하지 않으면 Grafana는 루트 수준에 대시보드를 설치합니다.

#### 프로비저닝된 대시보드 파일의 업데이트 감지하기

Grafana는 대시보드를 프로비저닝한 후 파일 시스템의 변경 사항을 확인하고 필요에 따라 대시보드를 업데이트합니다.

Grafana가 이를 위해 사용하는 메커니즘은 `updateIntervalSeconds` 값에 따라 다릅니다.

- **10초 초과**: Grafana가 해당 간격으로 경로를 폴링합니다.
- **10초 이하**: Grafana가 파일 시스템의 변경 사항을 감시하고 감지하면 대시보드를 업데이트합니다.

!!! note

    `updateIntervalSeconds`가 10 이하이면 Grafana는 파일 시스템 감시 이벤트에 의존하여 변경 사항을 감지합니다.
    파일 시스템과 대시보드 파일을 마운트하거나 동기화하는 방법(예: Docker 바인드 마운트나 일부 네트워크 파일 시스템)에 따라 이러한 이벤트가 Grafana에 도달하지 않을 수 있습니다.
    이를 해결하려면 `updateIntervalSeconds`를 10보다 크게 설정하여 폴링을 강제하거나 파일 시스템 감시 이벤트가 전파되도록 구성을 업데이트하세요.

#### 프로비저닝된 대시보드 변경하기

Grafana UI에서 프로비저닝된 대시보드를 변경할 수 있지만 변경 사항을 프로비저닝 소스에 자동으로 다시 저장할 수는 없습니다.
`allowUiUpdates`가 `true`로 설정되어 있고 프로비저닝된 대시보드를 변경하면 대시보드를 저장할 때 Grafana가 변경 사항을 데이터베이스에 유지합니다.

!!! caution

    UI에서 프로비저닝된 대시보드를 저장한 다음 나중에 프로비저닝 소스를 업데이트하면 Grafana는 항상 프로비저닝 파일의 대시보드로 데이터베이스의 대시보드를 덮어씁니다.
    Grafana는 데이터베이스의 대시보드보다 낮더라도 JSON 파일의 `version` 프로퍼티를 무시합니다.

!!! caution

    UI에서 프로비저닝된 대시보드를 저장하고 프로비저닝 소스를 제거하면 `disableDeletion` 옵션을 `true`로 설정하지 않은 한 Grafana는 데이터베이스의 대시보드를 삭제합니다.

`allowUiUpdates`를 `false`로 설정하면 프로비저닝된 대시보드의 변경 사항을 저장할 수 없습니다.
프로비저닝된 대시보드의 변경 사항을 저장하려고 하면 Grafana가 *Cannot save provisioned dashboard* 대화 상자를 표시합니다.

Grafana는 이 옵션을 각 프로비저닝된 리소스에 `grafana.app/managerAllowsEdits` 어노테이션으로 저장합니다.
다른 코드형 도구가 편집을 처리하는 방법과 비교하려면 [관리되는 리소스 다루기](https://grafana.com/docs/grafana/latest/as-code/resources/manage-resources/)를 참고하세요.

Grafana는 대시보드의 JSON 정의를 내보내는 옵션을 제공합니다.
대시보드 JSON 정의를 내보내려면 다음 단계를 따르세요.

1. 저장할 때 **Advanced options**를 클릭하여 섹션을 펼친 다음 다음을 선택합니다.
    - **Model**: **Classic** 또는 **V2 Resource** 중에서 선택합니다. Grafana v12.4 이하에서 대시보드를 사용하려면 **Classic**을 선택합니다.
    - **Format**: V2 Resource에만 해당하며, **JSON** 또는 **YAML** 중에서 선택합니다

1. **Copy JSON to Clipboard** 또는 **Save JSON to file**을 클릭합니다.

다음 스크린샷은 이 동작을 보여 줍니다.

[Image: provisioning_cannot_save_dashboard.png](https://grafana.com/static/img/docs/v51/provisioning_cannot_save_dashboard.png)

Grafana는 프로비저닝 워크플로를 돕기 위해 대시보드 JSON에서 `id` 필드를 제거합니다.
이제 대시보드 변경 사항을 프로비저닝 소스에 다시 동기화합니다.

### 재사용할 수 있는 대시보드 URL

JSON 파일의 대시보드에 [UID](../../visualizations/dashboards/build-dashboards/view-dashboard-json-model/index.md)가 포함되어 있으면 Grafana는 데이터베이스에서 해당 UID의 대시보드를 업데이트합니다.
이를 통해 Grafana 인스턴스 간에 대시보드를 마이그레이션하고 일관된 대시보드 URL을 유지할 수 있습니다.
Grafana가 시작되면 설정된 폴더에서 사용할 수 있는 모든 대시보드를 만들거나 업데이트합니다.

!!! caution

    프로비저닝으로 기존 대시보드를 덮어쓸 수 있습니다.

    일관되지 않은 동작을 피하려면 폴더 안에서 같은 `title`을, 또는 같은 Grafana 인스턴스 안에서 같은 `uid`를 여러 번 재사용하지 않도록 주의하세요.

### 파일 시스템의 폴더 구조를 Grafana에 프로비저닝하기

이미 Git 저장소나 파일 시스템에서 폴더를 사용하여 대시보드를 저장하고 있고 Grafana 메뉴에서 같은 폴더 이름을 사용하려면 `foldersFromFilesStructure` 옵션을 사용합니다.

예를 들어 파일 시스템의 다음 대시보드 구조를 Grafana에 복제하려면 다음과 같이 합니다.

```
/etc/dashboards
├── /server
│   ├── /common_dashboard.json
│   └── /network_dashboard.json
└── /application
    ├── /requests_dashboard.json
    └── /resources_dashboard.json
```

다음 프로비저닝 설정 파일을 사용합니다.

```yaml
apiVersion: 1

providers:
  - name: dashboards
    type: file
    updateIntervalSeconds: 30
    options:
      path: /etc/dashboards
      foldersFromFilesStructure: true
```

Grafana는 UI에 `server`와 `application` 폴더를 만듭니다.

`foldersFromFilesStructure`를 사용하려면 `folder`와 `folderUid` 옵션을 설정 해제해야 합니다.

대시보드를 루트 수준에 프로비저닝하려면 `path`의 루트에 저장합니다.

!!! note

    중첩된 폴더 구조가 지원됩니다. 디스크의 폴더 계층이 Grafana에 다시 만들어집니다.

    예를 들어 `folderTwo/folderThree/dashboard3.json`은 대시보드가 들어 있는 `folderThree` 폴더를 포함하는 `folderTwo` 폴더를 만듭니다.

    폴더 깊이는 `4`단계로 제한됩니다.

## 경보

Grafana 경보 프로비저닝에 대한 정보는 [Grafana 경보 리소스 프로비저닝하기](https://grafana.com/docs/grafana/latest/alerting/set-up/provision-alerting-resources/)를 참고하세요.

### 지원되는 설정

다음 절에서는 각 경보 알림 유형에서 지원되는 설정과 보안 설정을 자세히 설명합니다.
프로비저닝 YAML에서 설정에는 `settings`를, 보안 설정에는 `secure_settings`를 사용합니다.
Grafana는 데이터베이스에서 보안 설정을 암호화합니다.

#### 경보 알림 `pushover`

| 이름         | 보안 설정 |
| ------------ | -------------- |
| `apiToken`   | 예            |
| `userKey`    | 예            |
| `device`     |                |
| `priority`   |                |
| `okPriority` |                |
| `retry`      |                |
| `expire`     |                |
| `sound`      |                |
| `okSound`    |                |

#### 경보 알림 `discord`

| 이름                   | 보안 설정 |
| ---------------------- | -------------- |
| `url`                  | 예            |
| `avatar_url`           |                |
| `content`              |                |
| `use_discord_username` |                |

#### 경보 알림 `slack`

| 이름             | 보안 설정 |
| ---------------- | -------------- |
| `url`            | 예            |
| `recipient`      |                |
| `username`       |                |
| `icon_emoji`     |                |
| `icon_url`       |                |
| `uploadImage`    |                |
| `mentionUsers`   |                |
| `mentionGroups`  |                |
| `mentionChannel` |                |
| `token`          | 예            |
| `color`          |                |

#### 경보 알림 `victorops`

| 이름          |
| ------------- |
| `url`         |
| `autoResolve` |

#### 경보 알림 `kafka`

| 이름             |
| ---------------- |
| `kafkaRestProxy` |
| `kafkaTopic`     |

#### 경보 알림 `LINE`

| 이름    | 보안 설정 |
| ------- | -------------- |
| `token` | 예            |

#### 경보 알림 `MQTT`

| 이름            | 보안 설정 |
| --------------- | -------------- |
| `brokerUrl`     |                |
| `clientId`      |                |
| `topic`         |                |
| `messageFormat` |                |
| `username`      |                |
| `password`      | 예            |
| `retain`        |                |
| `qos`           |                |
| `tlsConfig`     |                |

##### TLS 설정

| 이름                 | 보안 설정 |
| -------------------- | -------------- |
| `insecureSkipVerify` |                |
| `clientCertificate`  | 예            |
| `clientKey`          | 예            |
| `caCertificate`      | 예            |

#### 경보 알림 `pagerduty`

| 이름             | 보안 설정 |
| ---------------- | -------------- |
| `integrationKey` | 예            |
| `autoResolve`    |                |

#### 경보 알림 `sensu`

| 이름       | 보안 설정 |
| ---------- | -------------- |
| `url`      |                |
| `source`   |                |
| `handler`  |                |
| `username` |                |
| `password` | 예            |

#### 경보 알림 `sensugo`

| 이름        | 보안 설정 |
| ----------- | -------------- |
| `url`       |                |
| `apikey`    | 예            |
| `entity`    |                |
| `check`     |                |
| `handler`   |                |
| `namespace` |                |

#### 경보 알림 `prometheus-alertmanager`

| 이름                | 보안 설정 |
| ------------------- | -------------- |
| `url`               |                |
| `basicAuthUser`     |                |
| `basicAuthPassword` | 예            |

#### 경보 알림 `teams`

| 이름  | 보안 설정 |
| ----- | -------------- |
| `url` |                |

#### 경보 알림 `dingding`

| 이름  | 보안 설정 |
| ----- | -------------- |
| `url` |                |

#### 경보 알림 `email`

| 이름          | 보안 설정 |
| ------------- | -------------- |
| `singleEmail` |                |
| `addresses`   |                |

#### 경보 알림 `opsgenie`

| 이름               | 보안 설정 |
| ------------------ | -------------- |
| `apiKey`           | 예            |
| `apiUrl`           |                |
| `autoClose`        |                |
| `overridePriority` |                |
| `sendTagsAs`       |                |

#### 경보 알림 `telegram`

| 이름          | 보안 설정 |
| ------------- | -------------- |
| `bottoken`    | 예            |
| `chatid`      |                |
| `uploadImage` |                |

#### 경보 알림 `threema`

| 이름           | 보안 설정 |
| -------------- | -------------- |
| `gateway_id`   |                |
| `recipient_id` |                |
| `api_secret`   | 예            |

#### 경보 알림 `webhook`

| 이름          | 보안 설정 |
| ------------- | -------------- |
| `url`         |                |
| `http_method` |                |
| `username`    |                |
| `password`    | 예            |
| `tls_config`  |                |
| `hmac_config` |                |

##### TLS 설정

| 이름                 | 보안 설정 |
| -------------------- | -------------- |
| `insecureSkipVerify` |                |
| `clientCertificate`  | 예            |
| `clientKey`          | 예            |
| `caCertificate`      | 예            |

##### HMAC 서명 설정

| 이름              | 보안 설정 |
| ----------------- | -------------- |
| `secret`          | 예            |
| `header`          |                |
| `timestampHeader` |                |

#### 경보 알림 `googlechat`

| 이름  | 보안 설정 |
| ----- | -------------- |
| `url` |                |

#### 경보 알림 `Cisco Webex Teams`

| 이름        | 보안 설정 |
| ----------- | -------------- |
| `message`   |                |
| `room_id`   |                |
| `api_url`   |                |
| `bot_token` | 예            |

## Grafana Enterprise

Grafana Enterprise는 다음을 지원합니다.

- [Grafana로 역할 기반 접근 제어 프로비저닝하기](https://grafana.com/docs/grafana/latest/administration/roles-and-permissions/access-control/rbac-grafana-provisioning/)
- [Terraform으로 역할 기반 접근 제어 프로비저닝하기](https://grafana.com/docs/grafana/latest/administration/roles-and-permissions/access-control/rbac-terraform-provisioning/)

## 구성 관리 도구

Grafana 커뮤니티는 널리 사용되는 많은 구성 관리 도구의 라이브러리를 유지 관리합니다.

| 도구    | 프로젝트                                                                                                                           |
| ------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Puppet  | <https://forge.puppet.com/puppet/grafana>                                                                                         |
| Ansible | <https://github.com/grafana/grafana-ansible-collection>                                                                           |
| Chef    | <https://github.com/sous-chefs/chef-grafana>                                                                                      |
| NixOS   | [`services.grafana.provision` 모듈](https://github.com/NixOS/nixpkgs/blob/master/nixos/modules/services/monitoring/grafana.nix) |
