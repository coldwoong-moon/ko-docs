<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-security/configure-database-encryption/integrate-with-hashicorp-vault/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana를 Hashicorp Vault와 통합하기

[Hashicorp Vault](https://www.hashicorp.com/products/vault)로 시크릿을 관리하는 경우 [설정](../../../configure-grafana/index.md)과 [프로비저닝](../../../../administration/provisioning/index.md)에 그 시크릿을 사용할 수 있습니다.

!!! note

    [Grafana Enterprise](../../../../introduction/grafana-enterprise.md)에서 사용할 수 있습니다.

!!! note

    Grafana가 [고가용성으로 설정](../../../set-up-for-high-availability.md)되어 있다면 프로비저닝 파일에 동적 시크릿을 사용하지 않는 것이 좋습니다.
    각 Grafana 인스턴스는 자신의 임대를 갱신할 책임이 있습니다. Grafana 서버 중 하나가 종료되면 데이터 소스 임대가 만료될 수 있습니다.

## 설정

Vault를 사용하기 전에 URL, 인증 방법(현재는 토큰만 가능),
Vault 서비스용 토큰을 제공하여 활성화해야 합니다. 서비스 토큰이 갱신 가능하고 수명이 제한되도록
설정되어 있으면 Grafana가 자동으로 갱신합니다.

수명이 짧은 임대를 사용하는 경우 Grafana가 임대를 얼마나 자주, 얼마 동안 갱신해야 하는지도 설정할 수 있습니다. 문제가 발생하지 않는 한 기본값을 유지하는 것이 좋습니다.

```ini
[keystore.vault]
# Location of the Vault server
;url =
# Vault namespace if using Vault with multi-tenancy
;namespace =
# Method for authenticating towards Vault. Vault is inactive if this option is not set
# Possible values: token
;auth_method =
# Secret token to connect to Vault when auth_method is token
;token =
# Time between checking if there are any secrets which needs to be renewed.
;lease_renewal_interval = 5m
# Time until expiration for tokens which are renewed. Should have a value higher than lease_renewal_interval
;lease_renewal_expires_within = 15m
# New duration for renewed tokens. Vault may be configured to ignore this value and impose a stricter limit.
;lease_renewal_increment = 1h
```

`vault server -dev`의 예:

```ini
[keystore.vault]
url = http://127.0.0.1:8200 # HTTP should only be used for local testing
auth_method = token
token = s.sAZLyI0r7sFLMPq6MWtoOhAN # replace with your key
```

## Vault 확장기 사용하기

Vault를 설정한 후에는 Vault를 사용하려는 설정 파일이나 프로비저닝 파일을 설정해야 합니다.
Vault 설정은 설정의 [변수 확장](../../../configure-grafana/index.md#variable-expansion)을 확장한 것이며
`$__vault{<argument>}` 구문을 따릅니다.

Vault에 대한 인수는 콜론으로 구분된 세 부분으로 구성됩니다.

- 첫 번째 부분은 어떤 시크릿 엔진을 사용할지 지정합니다.
- 두 번째 부분은 어떤 시크릿에 접근할지 지정합니다.
- 세 번째 부분은 그 시크릿의 어떤 필드를 사용할지 지정합니다.

예를 들어 Grafana 관리자 사용자의 키/값 시크릿을 *secret/grafana/admin_defaults*에 두는 경우
그 *password* 필드에 접근하는 구문은 `$__vault{kv:secret/grafana/admin_defaults:password}`입니다.

### 시크릿 엔진

Vault는 권한이 있는 사용자가 요청할 때 시크릿을 저장하거나 생성하는 서로 다른 방법을 나타내는 많은 시크릿 엔진을
지원합니다. Grafana는 그중 Grafana 설치와 관련이 있을 가능성이 가장 높은 일부를 지원합니다.

#### 키/값

Grafana는 임의의 시크릿을 저장하고 가져오는 데 사용되는 Vault의 [K/V 버전 2](https://www.vaultproject.io/docs/secrets/kv/kv-v2) 스토리지 엔진을
`kv`로 지원합니다.

```ini
$__vault{kv:secret/grafana/smtp:username}
```

#### 데이터베이스

Vault [데이터베이스 시크릿 엔진](https://www.vaultproject.io/docs/secrets/databases)은 비슷한 구문을 공유하며
사용자에게 데이터베이스에 대한 동적 접근 권한을 부여하는 시크릿 엔진 제품군입니다.
Grafana 자체의 데이터베이스 접근을 설정하는 데도, 데이터 소스를 프로비저닝하는 데도 사용할 수 있습니다.

```ini
$__vault{database:database/creds/grafana:username}
```

### 예제

다음 예제는 Vault를 사용하여 설정 값을 가져오도록 [설정](../../../configure-grafana/index.md) 파일이나 [프로비저닝](../../../../administration/provisioning/index.md) 파일을 설정하는 방법을 보여 줍니다.

#### 설정

다음은 Vault를 사용하여 Grafana 설정 파일의 이메일 및 데이터베이스 자격 증명을 설정하는 부분 예제입니다.
자세한 내용은 [설정](../../../configure-grafana/index.md)을 참고하세요.

```ini
[smtp]
enabled = true
host = $__vault{kv:secret/grafana/smtp:hostname}:587
user = $__vault{kv:secret/grafana/smtp:username}
password = $__vault{kv:secret/grafana/smtp:password}

[database]
type = mysql
host = mysqlhost:3306
name = grafana
user = $__vault{database:database/creds/grafana:username}
password = $__vault{database:database/creds/grafana:password}
```

#### 프로비저닝

다음은 Vault의 데이터베이스 시크릿 엔진을 사용하여 MySQL 데이터 소스를 설정하는
프로비저닝 YAML 파일의 전체 예제입니다.
자세한 내용은 [프로비저닝](../../../../administration/provisioning/index.md)을 참고하세요.

**provisioning/custom.yaml**

```ini
apiVersion: 1

datasources:
  - name: statistics
    type: mysql
    url: localhost:3306
    database: stats
    user: $__vault{database:database/creds/ro/stats:username}
    secureJsonData:
      password: $__vault{database:database/creds/ro/stats:password}
```
