<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana 설정하기

Grafana에는 기본 설정 파일과 사용자 지정 설정 파일이 있습니다.

## Grafana 인스턴스 사용자 지정하기

사용자 지정 설정 파일을 수정하거나 환경 변수를 사용하여 Grafana 인스턴스를 사용자 지정할 수 있습니다.

- Grafana 인스턴스의 설정 목록을 보려면 [서버 설정 보기](../../administration/stats-and-license/index.md#view-server-settings)를 참고하세요.
- 사용자 지정 옵션을 추가한 후 변경 사항을 적용하려면 설정 파일에서 관련 섹션의 [주석을 해제](#remove-comments-in-the-ini-files)하고 Grafana를 다시 시작하세요.

!!! note

    기본적인 설정 프로비저닝은 [Grafana 프로비저닝하기](../../administration/provisioning/index.md)를 참고하세요.

## 데이터베이스에 저장된 인증 설정의 우선 적용

[SSO 설정 API](../../developer-resources/api-reference/http-api/api-legacy/sso-settings.md), SAML 또는 OAuth UI, Terraform, [런타임에 설정 업데이트하기](settings-updates-at-runtime/index.md)를 통해 SAML, OAuth, LDAP 설정을 지정하면 Grafana는 이를 데이터베이스에 저장합니다. 저장된 값은 이 파일을 재정의하며, UI나 파일 어디에도 이 사실이 표시되지 않습니다. 그래서 자격 증명을 교체할 때 당황하는 경우가 가장 많습니다.

이 파일을 변경해도 아무 효과가 없는 것처럼 보이면 [저장된 설정 확인하기](settings-updates-at-runtime/index.md#check-for-stored-settings)를 참고하세요.

## 설정 파일 위치

Grafana 인스턴스의 기본 설정은 `<WORKING DIRECTORY>/conf/defaults.ini` 파일에 저장됩니다.
이 파일은 변경하지 *마세요*.

OS에 따라 사용자 지정 설정 파일은 `<WORKING DIRECTORY>/conf/custom.ini` 파일이거나 `/usr/local/etc/grafana/grafana.ini` 파일입니다.
`--config` 옵션으로 사용자 지정 설정 경로를 사용할 수 있습니다.

### Linux

deb 또는 RPM 패키지를 사용하여 Grafana를 설치했다면 설정 파일은 `/etc/grafana/grafana.ini`에 있으며 별도의 `custom.ini`는 사용되지 않습니다.
이 경로는 Grafana init.d 스크립트에서 `--config` 옵션으로 지정됩니다.

### Docker

환경 변수, 영구 스토리지, 사용자 지정 Docker 이미지 빌드에 대한 내용은 [Grafana Docker 이미지 설정하기](../configure-docker.md)를 참고하세요.

### Windows

Windows에서 `sample.ini` 파일은 `defaults.ini` 파일과 같은 디렉터리에 있습니다.
이 파일에는 모든 설정이 주석 처리된 상태로 들어 있습니다.
`sample.ini`를 복사하고 이름을 `custom.ini`로 지정하세요.

### macOS

기본적으로 설정 파일은 `/opt/homebrew/etc/grafana/grafana.ini` 또는 `/usr/local/etc/grafana/grafana.ini`에 있습니다.
Homebrew로 설치한 Grafana 인스턴스의 경우 `grafana.ini` 파일을 직접 편집합니다.
그렇지 않으면 `conf` 디렉터리에 `custom.ini`라는 설정 파일을 추가하여 `conf/defaults.ini`에 정의된 설정을 재정의합니다.

### Grafana Cloud

Grafana Cloud 스택에는 로컬 설정 파일이 없지만, 이러한 설정 중 상당수는 여전히 구성할 수 있습니다. 구성할 수 있는 설정을 편집하려면 지원 티켓을 여세요.

## .ini 파일의 주석 제거하기

Grafana는 INI 파일에서 줄을 주석 처리하는 데 세미콜론(`;`)을 사용합니다.
줄의 주석을 해제하려면 해당 줄의 시작 부분에서 세미콜론(`;`)을 제거합니다.

Grafana는 세미콜론으로 시작하는 모든 설정 줄을 무시합니다.

예를 들면 다음과 같습니다.

```ini
;http_port = 3000
```

## 환경 변수로 설정 재정의하기

환경 변수를 사용하여 새 설정을 *추가하지* 마세요.
대신 환경 변수를 사용하여 기존 옵션을 *재정의*하세요.

옵션을 재정의하려면 다음과 같이 합니다.

```bash
GF_<SECTION NAME>_<KEY>
```

여기서 _`<SECTION NAME>`_ 부분은 설정 파일에서 대괄호(`[`와 `]`) 안에 있는 텍스트입니다.
모든 문자는 대문자여야 하며, 마침표(`.`)와 대시(`-`)는 밑줄(`_`)로 바꿔야 합니다.
예를 들어 다음과 같은 설정이 있다고 가정합니다.

```ini
# default section
instance_name = ${HOSTNAME}

[security]
admin_user = admin

[auth.google]
client_secret = 0ldS3cretKey

[plugin.grafana-image-renderer]
rendering_ignore_https_errors = true

[feature_toggles]
newNavigation = true
```

Linux 머신에서는 다음과 같이 변수를 재정의할 수 있습니다.

```bash
export GF_DEFAULT_INSTANCE_NAME=my-instance
export GF_SECURITY_ADMIN_USER=owner
export GF_AUTH_GOOGLE_CLIENT_SECRET=newS3cretKey
export GF_PLUGIN_GRAFANA_IMAGE_RENDERER_RENDERING_IGNORE_HTTPS_ERRORS=true
export GF_FEATURE_TOGGLES_newNavigation=true
```

## 변수 확장

옵션에 `$__<PROVIDER>{<ARGUMENT>}` 또는 `${<ENVIRONMENT VARIABLE>}` 표현식이 포함되어 있으면 Grafana가 이를 평가합니다.
평가할 때 제공된 인수로 프로바이더를 실행하여 옵션의 최종 값을 얻습니다.

`env`, `file`, `vault`의 세 가지 프로바이더가 있습니다.

### `env` 프로바이더

`env` 프로바이더는 환경 변수를 확장합니다.
옵션을 `$__env{PORT}`로 설정하면 `PORT` 환경 변수의 값으로 대체됩니다.
환경 변수에는 단축 구문 `${PORT}`도 사용할 수 있습니다.

다음 예시는 로그 디렉터리를 `LOGDIR` 환경 변수의 경로로 설정합니다.

```ini
[paths]
logs = $__env{LOGDIR}/grafana
```

### `file` 프로바이더

`file` 프로바이더는 파일 시스템에서 파일을 읽습니다.
파일의 시작과 끝에 있는 공백은 제거합니다.

다음 예시는 데이터베이스 비밀번호를 `/etc/secrets/gf_sql_password` 파일의 내용으로 설정합니다.

```ini
[database]
password = $__file{/etc/secrets/gf_sql_password}
```

### `vault` 프로바이더

`vault` 프로바이더를 사용하면 [Hashicorp Vault](https://www.hashicorp.com/products/vault)로 비밀을 관리할 수 있습니다.

!!! note

    `vault` 프로바이더는 Grafana Enterprise에서만 사용할 수 있습니다.

    자세한 내용은 [Grafana를 Hashicorp Vault와 통합하기](../configure-security/configure-database-encryption/integrate-with-hashicorp-vault/index.md)를 참고하세요.

## 설정 옵션

다음 제목들은 Grafana 설정 파일의 섹션과 설정 옵션을 설명합니다.

### `app_mode`

옵션은 `production`과 `development`입니다.
기본값은 `production`입니다. Grafana 개발 작업을 하는 경우가 아니라면 이 옵션을 변경하지 *마세요*.

### `instance_name`

Grafana 서버 인스턴스의 이름을 설정합니다.
로깅, 내부 메트릭, 클러스터링 정보에 사용됩니다.
기본값은 환경 변수 `HOSTNAME`의 값을 사용하는 `${HOSTNAME}`입니다. 이 값이 비어 있거나 없으면 Grafana는 시스템 호출로 머신 이름을 가져오려고 시도합니다.

<hr />

### `[paths]`

#### `data`

Grafana가 sqlite3 데이터베이스(사용하는 경우), 파일 기반 세션(사용하는 경우), 기타 데이터를 저장하는 경로입니다.
이 경로는 보통 init.d 스크립트나 systemd 서비스 파일에서 명령줄로 지정합니다.

**macOS:** 기본 SQLite 데이터베이스는 `/usr/local/var/lib/grafana`에 있습니다

#### `temp_data_lifetime`

`data` 디렉터리의 임시 이미지를 보관하는 기간입니다. 기본값은 `24h`입니다. 지원되는 단위는 `h`(시간)와 `m`(분)입니다. 예: `168h`, `30m`, `10h30m`. 임시 파일을 정리하지 않으려면 `0`을 사용합니다.

#### `logs`

Grafana가 로그를 저장하는 경로입니다.
이 경로는 보통 init.d 스크립트나 systemd 서비스 파일에서 명령줄로 지정합니다.
설정 파일이나 기본 환경 변수 파일에서 재정의할 수 있습니다.

!!! note

    설정 파일이나 환경 변수 파일에서 기본 로그 경로를 재정의해도 Grafana는 완전히 시작될 때까지 기본 로그 경로에 로그를 기록합니다.

명령줄 인수 `cfg:default.paths.logs`를 사용하여 로그 경로를 재정의합니다.

```bash
./grafana-server --config /custom/config.ini --homepath /custom/homepath cfg:default.paths.logs=/custom/path
```

**macOS:** 기본적으로 로그 파일은 `/usr/local/var/log/grafana/grafana.log`에 있습니다.

#### `plugins`

Grafana가 자동으로 스캔하여 플러그인을 찾는 디렉터리입니다. 플러그인을 수동 또는 자동으로 설치하는 방법은 [Grafana 플러그인 설치하기](../../administration/plugin-management/index.md#install-grafana-plugins)를 참고하세요.

**macOS:** 기본적으로 Mac 플러그인 위치는 `/usr/local/var/lib/grafana/plugins`입니다.

#### `bundled_plugins`

Prometheus 및 PostgreSQL 데이터 소스처럼 Grafana 배포판과 함께 제공되는 플러그인을 Grafana가 찾는 디렉터리입니다. 기본값은 Grafana 홈 경로를 기준으로 한 `data/plugins-bundled`입니다.

Debian 및 RPM 패키지는 Grafana가 이러한 플러그인을 업데이트할 수 있도록 `/var/lib/grafana/plugins-bundled` 아래에 설치하며, `grafana-server` systemd 유닛은 이와 일치하는 `cfg:default.paths.bundled_plugins` 인수를 전달합니다. 이 옵션을 재정의하거나 systemd 유닛을 편집한다면 두 값을 일치시키세요. 두 값이 다르면 Grafana가 번들 플러그인을 찾지 못하고 해당 플러그인이 제공하는 데이터 소스가 작동을 멈춥니다.

Grafana는 시작할 때 누락된 번들 플러그인을 `grafana.com`에서 다운로드하므로, 인터넷에 접근할 수 있는 호스트에서는 불일치를 놓치기 쉽습니다. 에어갭 호스트에서는 번들 데이터 소스가 작동하는지 여부가 이 디렉터리에 달려 있습니다. 플러그인을 직접 설치하는 방법은 [Grafana 플러그인 설치하기](../../administration/plugin-management/index.md#install-grafana-plugins)를 참고하세요.

#### `provisioning`

Grafana가 시작할 때 적용하는 [프로비저닝](../../administration/provisioning/index.md) 설정 파일이 있는 디렉터리입니다.
JSON 파일이 변경되면 대시보드가 다시 로드됩니다.

<hr />

### `[server]`

#### `protocol`

`http`,`https`,`h2`,`socket` 또는 `socket_h2`

#### `min_tls_version`

TLS 핸드셰이크에는 최소 TLS 버전이 필요합니다. 사용할 수 있는 옵션은 TLS1.2와 TLS1.3입니다.
버전을 지정하지 않으면 시스템은 TLS1.2를 사용합니다.

#### `http_addr`

서버가 수신 대기할 호스트입니다.
머신에 네트워크 인터페이스가 둘 이상 있으면, 이 설정을 사용하여 Grafana 서비스를 한 네트워크 인터페이스에만 노출하고 루프백 인터페이스와 같은 다른 인터페이스에서는 사용할 수 없게 할 수 있습니다.
빈 값은 `0.0.0.0`으로 설정한 것과 같으며, 이는 Grafana 서비스가 모든 인터페이스에 바인딩된다는 뜻입니다.

네트워크 주소 변환(NAT)을 사용하는 환경에서는 최종 공개 주소가 아닌 네트워크 인터페이스 주소를 사용해야 합니다. 그렇지 않으면 로그에 `bind: cannot assign requested address`와 같은 오류가 나타날 수 있습니다.

#### `http_port`

바인딩할 포트이며, 기본값은 `3000`입니다. 포트 80을 사용하려면 다음 예와 같이 Grafana 바이너리에 권한을 부여해야 합니다.

```bash
sudo setcap 'cap_net_bind_service=+ep' /usr/sbin/grafana-server
```

또는 다음을 사용하여 포트 80을 Grafana 포트로 리디렉션합니다.

```bash
sudo iptables -t nat -A PREROUTING -p tcp --dport 80 -j REDIRECT --to-port 3000
```

다른 방법은 Grafana 앞에 Nginx나 Apache 같은 웹 서버를 두고 요청을 Grafana로 프록시하게 하는 것입니다.

#### `domain`

이 설정은 `root_url` 설정(아래 참고)의 일부로만 사용됩니다. GitHub 또는 Google OAuth를 사용한다면 중요합니다.

#### `enforce_domain`

호스트 헤더가 도메인과 일치하지 않으면 올바른 도메인으로 리디렉션합니다. DNS 리바인딩 공격을 방지합니다. 기본값은 `false`입니다.

#### `root_url`

웹 브라우저에서 Grafana에 접근하는 데 사용하는 전체 URL입니다. Google 또는 GitHub OAuth 인증을 사용한다면 (콜백 URL이 올바르도록 하기 위해) 중요합니다.

!!! note

    Grafana 앞에 하위 경로를 통해 Grafana를 노출하는 리버스 프록시가 있는 경우에도 이 설정이 중요합니다.

    이 경우 이 URL 설정의 끝에 하위 경로를 추가합니다.

#### `serve_from_sub_path`

`root_url` 설정에 지정된 하위 경로에서 Grafana를 제공합니다. 호환성을 위해 기본값은 `false`로 설정되어 있습니다.

이 설정을 활성화하고 `root_url`에 `root_url = http://localhost:3000/grafana`와 같이 하위 경로를 사용하면 `http://localhost:3000/grafana`에서 Grafana에 접근할 수 있습니다.
하위 경로 없이 접근하면 Grafana가 요청을 하위 경로로 리디렉션합니다.

#### `router_logging`

Grafana가 (오류뿐만 아니라) 모든 HTTP 요청을 기록하게 하려면 `true`로 설정합니다. 이러한 요청은 Info 수준 이벤트로 Grafana 로그에 기록됩니다.

#### `static_root_path`

프런트엔드 파일(HTML, JS, CSS 파일)이 있는 디렉터리의 경로입니다. 기본값은 `public`이며, 이 때문에 Grafana 바이너리는 작업 디렉터리를 설치 경로로 설정한 상태로 실행해야 합니다.

#### `enable_gzip`

HTTP 압축을 활성화하려면 이 옵션을 `true`로 설정합니다. 전송 속도와 대역폭 활용도를 개선할 수 있습니다. 대부분의 사용자는 기본값인 `true`를 그대로 두는 것이 좋지만, 압축은 리소스가 제한된 환경에서 CPU 사용량을 늘리거나 잘못 설정된 리버스 프록시에서 문제를 일으킬 수 있습니다.

#### `cert_file`

인증서 파일의 경로입니다(`protocol`이 `https` 또는 `h2`로 설정된 경우).

#### `cert_key`

인증서 키 파일의 경로입니다(`protocol`이 `https` 또는 `h2`로 설정된 경우).

#### `cert_pass`

선택 사항입니다. 암호화된 인증서를 복호화하는 비밀번호입니다.

#### `certs_watch_interval`

`cert_key`와 `cert_file`의 변경 사항을 주기적으로 감시할지 제어합니다.
기본적으로 비활성화되어 있습니다. 활성화하면 `cert_key`와 `cert_file`의 변경 사항을 감시합니다. 변경 사항이 있으면 새 인증서가 자동으로 로드됩니다.

!!! warning

    새 인증서가 로드된 후에는 이전 인증서를 사용하는 연결이 작동하지 않습니다.
    이전 인증서를 사용하는 연결이 작동하려면 연결을 다시 로드해야 합니다.

#### `socket_gid`

`protocol=socket`일 때 소켓의 GID입니다.
이 설정을 변경하기 전에 Grafana 프로세스를 실행하는 사용자가 대상 그룹의 구성원이며 파일 소유자인지 확인하세요.
GID를 HTTP 서버 사용자의 GID로 설정하는 것이 좋습니다.
값이 `-1`이면 설정되지 않습니다.

#### `socket_mode`

`protocol=socket`일 때 소켓에 설정할 모드입니다. 이 설정을 변경하기 전에 Grafana 프로세스가 파일 소유자인지 확인하세요.

#### `socket`

`protocol=socket`일 때 소켓을 만들 경로입니다. 이 설정을 변경하기 전에 Grafana에 해당 경로에 대한 적절한 권한이 있는지 확인하세요.

#### `serve_on_socket`

`true`로 설정하고 기본 `protocol`이 `http`, `https` 또는 `h2`이면 Grafana는 `socket`으로 설정된 Unix 도메인 소켓에서도 추가로 서비스를 제공합니다. 기본값은 `false`입니다.

#### `cdn_url`

Grafana CDN 자산의 루트에 대한 전체 HTTP URL 주소를 지정합니다. Grafana가 에디션과 버전 경로를 추가합니다.

예를 들어 `https://cdn.myserver.com`과 같은 CDN URL이 주어지면 Grafana는 `http://cdn.myserver.com/grafana-oss/7.4.0/public/build/app.<HASH>.js`에서 JavaScript 파일을 로드하려고 합니다.

#### `read_timeout`

수신 요청 읽기를 타임아웃하고 유휴 연결을 닫기 전까지의 최대 시간을 기간 형식(5s/5m/5ms)으로 설정합니다.
`0`은 요청 읽기에 타임아웃이 없다는 뜻입니다.

<hr />

### `[server.custom_response_headers]`

이 설정을 사용하면 서버가 HTTP(S) 응답에 추가할 헤더를 지정할 수 있습니다.

```
exampleHeader1 = exampleValue1
exampleHeader2 = exampleValue2
```

<hr />

### `[database]`

Grafana에는 사용자와 대시보드(및 기타 항목)를 저장할 데이터베이스가 필요합니다. 기본적으로 (기본 Grafana 바이너리에 포함된) 내장 데이터베이스인 [`sqlite3`](https://www.sqlite.org/index.html)를 사용하도록 설정되어 있습니다.

!!! caution

    SQLite는 프로덕션 환경에 권장되지 않습니다. 프로덕션 배포에는 MySQL 또는 PostgreSQL을 사용하세요.

#### `type`

`mysql`, `postgres`, `sqlite3` 중에서 선택합니다.

#### `host`

MySQL 또는 Postgres에만 적용됩니다. IP 또는 호스트 이름과 포트를 포함하며, Unix 소켓의 경우 소켓의 경로를 지정합니다.
예를 들어 MySQL이 Grafana와 같은 호스트에서 실행되는 경우 `host = 127.0.0.1:3306`이고, Unix 소켓을 사용하는 경우 `host = /var/run/mysqld/mysqld.sock`입니다

#### `name`

Grafana 데이터베이스의 이름입니다. `grafana`로 두거나 다른 이름으로 설정합니다.

#### `user`

데이터베이스 사용자입니다(`sqlite3`에는 해당하지 않음).

#### `password`

데이터베이스 사용자의 비밀번호입니다(`sqlite3`에는 해당하지 않음). 비밀번호에 `#` 또는 `;`이 포함되어 있으면 큰따옴표 세 개로 감싸야 합니다. 예: `"""#password;"""`

#### `url`

데이터베이스를 설정하려면 URL이나 앞의 필드 중 하나를 사용합니다
예: `type://user:password@host:port/name`

#### `max_idle_conn`

유휴 연결 풀의 최대 연결 수입니다.

#### `max_open_conn`

데이터베이스에 대한 최대 열린 연결 수입니다. MYSQL의 경우 Grafana와 데이터베이스 모두에서 이 설정을 지정합니다. 자세한 내용은 [`sysvar_max_connections`](https://dev.mysql.com/doc/refman/8.0/en/server-system-variables.html#sysvar_max_connections)를 참고하세요.

#### `conn_max_lifetime`

연결을 재사용할 수 있는 최대 시간을 설정합니다. 기본값은 14400입니다(14400초, 즉 4시간). MySQL의 경우 이 설정은 [`wait_timeout`](https://dev.mysql.com/doc/refman/5.7/en/server-system-variables.html#sysvar_wait_timeout) 변수보다 짧아야 합니다.

#### `migration_locking`

마이그레이션 중 데이터베이스 잠금을 비활성화하려면 `false`로 설정합니다. 기본값은 true입니다.

#### `locking_attempt_timeout_sec`

`mysql`과 `postgres`에만 해당합니다.
마이그레이션을 위한 데이터베이스 잠금에 실패하기 전에 기다릴 시간을 초 단위로 지정합니다.
기본값은 `0`입니다.

#### `log_queries`

SQL 호출과 실행 시간을 기록하려면 `true`로 설정합니다.

#### `ssl_mode`

Postgres의 경우 유효한 [`libpq` `sslmode`](https://www.postgresql.org/docs/current/libpq-ssl.html#LIBPQ-SSL-SSLMODE-STATEMENTS) 중 하나를 사용합니다(예: `disable`, `require`, `verify-full` 등).
MySQL의 경우 `true`, `false`, `skip-verify` 중 하나를 사용합니다.

#### `ssl_sni`

Postgres의 경우 [Server Name Indication](https://www.postgresql.org/docs/current/libpq-connect.html#LIBPQ-CONNECT-SSLSNI)을 비활성화하려면 `0`으로 설정합니다.
SSL이 활성화된 연결에서는 기본적으로 활성화됩니다.

#### `isolation_level`

Grafana에서는 MySQL 드라이버만 격리 수준을 지원합니다. 값이 비어 있으면 드라이버의 기본 격리 수준이 적용됩니다. 사용할 수 있는 옵션은 "READ-UNCOMMITTED", "READ-COMMITTED", "REPEATABLE-READ", "SERIALIZABLE"입니다.

#### `ca_cert_path`

사용할 CA 인증서의 경로입니다. 많은 Linux 시스템에서 인증서는 `/etc/ssl/certs`에 있습니다.

#### `client_key_path`

클라이언트 키의 경로입니다. 서버가 클라이언트 인증을 요구하는 경우에만 해당합니다.

#### `client_cert_path`

클라이언트 인증서의 경로입니다. 서버가 클라이언트 인증을 요구하는 경우에만 해당합니다.

#### `server_cert_name`

`mysql` 또는 `postgres` 서버가 사용하는 인증서의 일반 이름(common name) 필드입니다. `ssl_mode`가 `skip-verify`로 설정되어 있으면 필요하지 않습니다.

#### `path`

`sqlite3` 데이터베이스에만 해당합니다.
데이터베이스 파일의 경로입니다.

#### `cache_mode`

"sqlite3"에만 해당합니다. 데이터베이스에 연결하는 데 사용되는 [공유 캐시](https://www.sqlite.org/sharedcache.html) 설정입니다. (private, shared)
기본값은 `private`입니다.

#### `wal`

"sqlite3"에만 해당합니다. [Write-Ahead Logging](https://sqlite.org/wal.html)을 활성화/비활성화하는 설정입니다. 기본값은 `false`(비활성화)입니다.

SQLite는 저널 모드를 데이터베이스 파일에 저장하므로, WAL로 연 데이터베이스는 계속 WAL을 사용합니다. `wal`을 다시 `false`로 설정하면 다음에 시작할 때 데이터베이스가 다시 `DELETE` 저널 모드로 전환됩니다.

#### `query_retries`

이 설정은 `sqlite`에만 적용되며 데이터베이스가 잠겨 있을 때 시스템이 쿼리를 재시도하는 횟수를 제어합니다. 기본값은 `0`(비활성화)입니다.

#### `transaction_retries`

이 설정은 `sqlite`에만 적용되며 데이터베이스가 잠겨 있을 때 시스템이 트랜잭션을 재시도하는 횟수를 제어합니다. 기본값은 `5`입니다.

#### `instrument_queries`

데이터베이스 쿼리에 대한 메트릭과 추적을 추가하려면 `true`로 설정합니다. 기본값은 `false`입니다.

<hr />

### `[unified_storage]`

Grafana의 통합 리소스 저장소를 제어합니다.

#### `key_path_reconciliation_enabled`

롤링 업그레이드 중에 이전 Grafana 인스턴스가 기록한 `resource_history` 행에서 누락된 `key_path` 값을 채우는 백그라운드 작업을 활성화합니다. 기본값은 `true`입니다.

이 설정은 `[unified_storage] enable_sqlkv_backend = true`로 SQL KV 스토리지 백엔드를 활성화한 경우에만 적용됩니다. 파일 또는 원격 스토리지 백엔드에는 영향을 주지 않습니다.

이 작업은 시작 마이그레이션이 완료된 후에 시작되며, 한 번에 한 인스턴스만 조정을 수행합니다. 배치당 최대 100개의 행을 처리하고 배치 사이에 1초간 멈춥니다. 누락된 경로를 찾지 못하면 1시간을 기다린 후 다시 확인합니다. 오류가 발생하거나 다른 인스턴스가 조정 중이면 1분 후에 다시 시도합니다.

검색은 5분마다 영향을 받는 인덱스를 확인합니다. 가져오기와 마찬가지로, 시계 오차나 동시 인덱스 빌드로 인해 다시 빌드할 때까지 검색 결과가 최신이 아닐 수 있습니다.

데이터베이스에 쓰는 모든 Grafana 인스턴스를 업그레이드하고 이후의 작업에서 `Key path reconciliation succeeded; no missing key paths remain`이 로그에 기록된 후에는 선택적으로 이 값을 `false`로 설정할 수 있습니다. 그 전의 작업에서 성공을 보고하더라도 업그레이드가 끝날 때까지 작업을 활성화해 두세요.

<hr />

### `[nats]`

감시(watch)가 데이터베이스를 폴링하지 않도록 Grafana 인스턴스가 통합 저장소의 변경 사항을 서로 알리는 데 사용하는 NATS 메시지 버스를 설정합니다.
이 버스는 Grafana 13.4 이상에서 사용할 수 있으며 기본적으로 꺼져 있습니다.
MySQL 또는 PostgreSQL을 사용하는 고가용성 클러스터에서는 `enabled = true`와 인스턴스 간에 열린 `cluster_port`만 있으면 클러스터를 구성할 수 있습니다.
고가용성 클러스터에서 설정하는 방법은 [고가용성을 위한 NATS 설정하기](../set-up-nats-for-high-availability.md)를 참고하세요.

#### `enabled`

NATS 메시지 버스를 켜려면 `true`로 설정합니다.
그러면 Grafana는 통합 저장소 쓰기마다 알림을 게시하고, `notifier = false`로 설정하지 않은 한 버스에서 통합 저장소 감시를 제공합니다.
기본값은 `false`입니다.

#### `mode`

`embedded` 또는 `external`입니다.
`embedded` 모드에서는 각 Grafana 인스턴스가 Grafana 프로세스 안에서 NATS 서버를 실행하고, 클러스터의 인스턴스들이 서로 연결됩니다.
`external` 모드에서는 Grafana가 `client_urls`의 NATS 서버에 연결합니다.
기본값은 `embedded`입니다.

#### `client_urls`

연결할 NATS 서버 URL의 쉼표로 구분된 목록입니다(예: `tls://nats-1.example.internal:4222,tls://nats-2.example.internal:4222`).
`external` 모드에서는 필수입니다.

#### `listen_address`

내장 서버가 `cluster_port`를 바인딩하는 주소입니다.
Grafana는 인스턴스가 MySQL 또는 PostgreSQL 데이터베이스를 통해 서로를 찾을 수 있거나 `listen_address`를 설정한 경우에만 `cluster_port`를 엽니다.
비어 있으면 다른 호스트의 인스턴스가 연결할 수 있도록 Grafana가 `0.0.0.0`에 바인딩합니다.
인스턴스 간 연결을 보호하려면 [인스턴스 간 트래픽 암호화하기](../set-up-nats-for-high-availability.md#encrypt-traffic-between-instances)를 참고하세요.
기본값은 비어 있습니다.

#### `cluster_port`

내장 서버가 서로 연결하는 데 사용하는 포트입니다.
SQLite를 사용하는 단일 인스턴스는 이 포트를 열지 않습니다.
다른 Grafana 인스턴스에서 이 포트로 들어오는 인바운드 TCP 트래픽을 허용하세요.
기본값은 `6222`입니다.

#### `advertise_address`

다른 인스턴스가 이 인스턴스의 `cluster_port`에 도달하기 위해 접속하는 호스트 이름 또는 IP 주소이며, 포트는 포함하지 않습니다.
비어 있고 `listen_address`가 구체적인 주소이면 Grafana는 `listen_address`를 알립니다.
비어 있고 클러스터 포트가 `0.0.0.0`과 같은 와일드카드 주소에서 수신 대기하면, Grafana는 작동 중이며 루프백 인터페이스가 아닌 네트워크 인터페이스의 첫 번째 IPv4 주소를 알리고 시작할 때 이를 로그에 남깁니다.
네트워크 인터페이스가 여러 개인 호스트이거나, 네트워크 주소 변환 뒤에 있거나, IPv6를 사용하는 경우처럼 잘못된 네트워크가 선택될 때 설정하세요.

#### `cluster_tls_cert_path`

이 인스턴스가 `cluster_port`에서 피어에 제시하는 PEM 인코딩 인증서의 경로입니다.
`cluster_tls_cert_path`, `cluster_tls_key_path`, `cluster_tls_ca_path`를 설정하면 내장 서버 간의 상호 TLS가 켜집니다.
모든 인스턴스에서 세 설정을 모두 함께 지정하세요.

인증서는 서버 인증과 클라이언트 인증을 모두 허용해야 하며, 주체 대체 이름은 인스턴스가 알리는 호스트와 일치해야 합니다.
Grafana는 15초마다 파일을 확인하고 재시작 없이 변경된 인증서를 로드합니다.

#### `cluster_tls_key_path`

`cluster_tls_cert_path`에 대한 PEM 인코딩 개인 키의 경로입니다.
키는 암호로 보호되어 있지 않아야 합니다.

#### `cluster_tls_ca_path`

피어의 인증서를 검증하는 PEM 인코딩 CA 인증서의 경로입니다.
CA를 교체하는 동안처럼 파일에 여러 CA 인증서가 들어 있을 수 있습니다.

#### `notifier`

통합 저장소 감시가 데이터베이스를 폴링하는 대신 버스를 사용할지 제어합니다.
비어 있으면 `enabled`를 따릅니다.
단계적으로 적용하는 동안처럼 알림은 게시하되 폴링을 계속하려면 `false`로 설정하세요.
[실행 중인 클러스터에서 NATS 켜기](../set-up-nats-for-high-availability.md#turn-on-nats-in-a-running-cluster)를 참고하세요.

#### `notifier_watch_max_age`

버스에서 제공하는 감시의 최대 지속 시간이며, 이 시간이 지나면 클라이언트가 목록을 다시 조회하도록 Grafana가 감시를 종료합니다.
`enabled`와 `notifier`가 모두 `true`인 경우에만 적용됩니다.
값이 `0`이면 만료가 꺼집니다.
비어 있으면 `notifier`가 켜져 있는 동안에는 `1h`이고, 그렇지 않으면 `0`입니다.
[NATS를 켜면 달라지는 점](../set-up-nats-for-high-availability.md#what-changes-when-you-turn-on-nats)을 참고하세요.

#### `tls_enabled`

`external` 모드에서 NATS 서버에 대한 연결에 TLS를 사용하려면 `true`로 설정합니다.
`tls_*` 설정은 Grafana가 프로세스 안에서 연결하는 `embedded` 모드에는 적용되지 않습니다.
내장 서버 간의 트래픽을 암호화하려면 `cluster_tls_*` 설정을 사용하세요.
기본값은 `false`입니다.

#### `tls_ca_cert_path`

외부 NATS 서버를 검증하는 CA 인증서의 경로입니다.

#### `tls_cert_path`

외부 NATS 서버가 클라이언트 인증서를 요구하는 경우의 클라이언트 인증서 경로입니다.

#### `tls_key_path`

`tls_cert_path`에 대한 개인 키의 경로입니다.

#### `tls_server_name`

외부 NATS 서버의 인증서에서 검증할 서버 이름이며, `client_urls`의 호스트와 다른 경우에 지정합니다.

#### `tls_insecure_skip_verify`

외부 NATS 서버의 인증서 검증을 건너뛰려면 `true`로 설정합니다.
테스트에만 사용하세요.
기본값은 `false`입니다.

#### `auth_mode`

Grafana가 외부 NATS 서버에 인증하는 방법입니다.
`none`, `token`, `credentials` 중 하나입니다.
`token`이면 Grafana는 `token`을 제시합니다.
`credentials`이면 Grafana는 NATS 자격 증명 파일을 제시합니다.
기본값은 `none`입니다.

#### `token`

`auth_mode = token`일 때 Grafana가 제시하는 토큰입니다.

#### `credentials_file`

`auth_mode = credentials`일 때 Grafana가 제시하는 NATS 자격 증명 파일(`.creds`)의 경로입니다.

#### `publisher_credentials_file`

게시와 구독에 서로 다른 ID를 사용하는 경우 게시 전용 자격 증명 파일의 경로입니다.
비어 있으면 Grafana는 `credentials_file`을 사용합니다.

#### `subscriber_credentials_file`

게시와 구독에 서로 다른 ID를 사용하는 경우 구독 전용 자격 증명 파일의 경로입니다.
비어 있으면 Grafana는 `credentials_file`을 사용합니다.

<hr />

### `[remote_cache]`

인증 토큰과 기타 임시 인증 관련 데이터를 설정된 데이터베이스, Redis 또는 Memcached에 캐시합니다. 이 설정은 [Grafana Enterprise의 쿼리 캐싱](../../administration/data-source-management/index.md#query-and-resource-caching)을 설정하지 않습니다.

!!! note

    이 설정은 사용자 세션 저장소를 제어하지 않습니다. 사용자 세션은 `[remote_cache]` 설정과 관계없이 *항상* `[database]`에 설정된 기본 데이터베이스에 저장됩니다.

#### `type`

`redis`, `memcached`, `database` 중 하나입니다. 기본값은 `database`입니다

#### `connstr`

원격 캐시 연결 문자열입니다. 형식은 원격 캐시의 `type`에 따라 다릅니다. 옵션은 `database`, `redis`, `memcache`입니다.

##### `database`

`database`를 사용할 때는 비워 두세요. 그러면 Grafana가 기본 데이터베이스를 사용합니다.

##### `redis`

연결 문자열 예시: `network=tcp,addr=127.0.0.1:6379,pool_size=100,db=0,username=grafana,password=grafanaRocks,ssl=false`

- `network`(선택 사항)는 `tcp` 또는 `unix`일 수 있습니다.
- `addr`은 Redis 서버의 호스트 `:` 포트입니다.
- `pool_size`(선택 사항)는 Redis에 맺을 수 있는 기반 연결의 수입니다.
- `db`(선택 사항)는 사용하려는 Redis 데이터베이스의 숫자 식별자입니다.
- `username`(선택 사항)은 현재 연결을 인증하는 연결 식별자입니다.
- `password`(선택 사항)는 현재 연결을 인증하는 연결 비밀입니다.
- `ssl`(선택 사항)은 Redis 서버에 연결할 때 SSL을 사용할지 여부입니다. 값은 `true`, `false`, `insecure`일 수 있습니다. 값을 `insecure`로 설정하면 연결할 때 인증서 체인과 호스트 이름의 검증을 건너뜁니다.

##### `memcache`

연결 문자열 예시: `127.0.0.1:11211`

<hr />

### `[dataproxy]`

#### `logging`

데이터 프록시 로깅을 활성화하며, 기본값은 `false`입니다.

#### `timeout`

데이터 프록시가 타임아웃되기 전에 기다리는 시간입니다. 기본값은 30초입니다.

이 설정은 쿼리 요청이 타임아웃이 설정된 HTTP 클라이언트를 사용하는 코어 백엔드 HTTP 데이터 소스에도 적용됩니다.

#### `keep_alive_seconds`

keep-alive 프로브 사이의 간격입니다. 기본값은 `30`초입니다. 자세한 내용은 [`Dialer.KeepAlive`](https://golang.org/pkg/net/#Dialer.KeepAlive) 문서를 참고하세요.

#### `tls_handshake_timeout_seconds`

Grafana가 데이터 소스와의 TLS 핸드셰이크 성공을 기다리는 시간입니다.
기본값은 `10`초입니다.
자세한 내용은 [`Transport.TLSHandshakeTimeout`](https://golang.org/pkg/net/http/#Transport.TLSHandshakeTimeout) 문서를 참고하세요.

#### `expect_continue_timeout_seconds`

요청에 `Expect: 100-continue` 헤더가 있는 경우, 요청 헤더를 완전히 쓴 후 Grafana가 데이터 소스의 첫 응답 헤더를 기다리는 시간입니다.
값이 `0`이면 본문이 즉시 전송됩니다.
기본값은 `1`초입니다.
자세한 내용은 [`Transport.ExpectContinueTimeout`](https://golang.org/pkg/net/http/#Transport.ExpectContinueTimeout) 문서를 참고하세요.

#### `max_conns_per_host`

연결 중, 활성, 유휴 상태의 연결을 포함하여 호스트당 총 연결 수를 제한합니다.
제한을 초과하면 새 연결 시도가 차단됩니다.
값이 `0`이면 제한이 없다는 뜻입니다.
기본값은 `0`입니다.
자세한 내용은 [`Transport.MaxConnsPerHost`](https://golang.org/pkg/net/http/#Transport.MaxConnsPerHost) 문서를 참고하세요.

#### `max_idle_connections`

Grafana가 유지하는 최대 유휴 연결 수입니다. 기본값은 `100`입니다.
자세한 내용은 [`Transport.MaxIdleConns`](https://golang.org/pkg/net/http/#Transport.MaxIdleConns) 문서를 참고하세요.

#### `idle_conn_timeout_seconds`

Grafana가 유휴 연결을 닫기 전에 유지하는 시간입니다. 기본값은 `90`초입니다.
자세한 내용은 [`Transport.IdleConnTimeout`](https://golang.org/pkg/net/http/#Transport.IdleConnTimeout) 문서를 참고하세요.

#### `send_user_header`

활성화되어 있고 사용자가 익명이 아니면 데이터 프록시가 요청에 사용자 이름이 담긴 `X-Grafana-User` 헤더를 추가합니다. 기본값은 `false`입니다.

#### `response_limit`

나가는 HTTP 요청의 응답에서 Grafana가 읽는 바이트 수를 제한합니다. 기본값은 비활성화를 뜻하는 `0`입니다.

#### `row_limit`

Grafana가 SQL 데이터 소스에서 처리하는 행 수를 제한합니다. 기본값은 `1000000`입니다.

#### `series_limit`

Grafana가 하나의 Prometheus 쿼리에서 처리하는 시리즈 수를 제한합니다. 더 많은 시리즈를 반환하는 쿼리는 오류와 함께 실패합니다. 기본값은 제한이 없음을 뜻하는 `0`입니다.

#### `user_agent`

나가는 데이터 프록시 요청의 `User-Agent` 헤더에 사용자 지정 값을 설정합니다. 비어 있으면 기본값은 `Grafana/<BuildVersion>`입니다(예: `Grafana/13.0.0`).

#### `forward_user_agent`

활성화하면 데이터 프록시가 클라이언트의 원래 `User-Agent` 헤더를 프록시의 `User-Agent`에 덧붙여 유지합니다. 업스트림 데이터 소스에서 요청을 시작한 클라이언트(브라우저, CLI, AI 에이전트 등)를 추적하는 데 유용합니다. 기본값은 `false`입니다.

예를 들어 이 설정을 활성화하면 `User-Agent: my-client/1.4`를 담은 클라이언트의 요청이 `User-Agent: Grafana/13.0.0 my-client/1.4`로 전달됩니다.

<hr />

### `[analytics]`

#### `enabled`

이 옵션은 *사용 분석(usage analytics)*이라고도 합니다. `false`이면 Grafana 데이터베이스에 기록하는 작성기와 대시보드 및 데이터 소스 인사이트, 접속 상태 표시기, 고급 대시보드 검색 등 관련 기능이 비활성화됩니다. 기본값은 `true`입니다.

#### `reporting_enabled`

활성화하면 Grafana가 익명 사용 통계를 `stats.grafana.org`로 전송합니다.
Grafana는 IP 주소를 추적하지 않으며, 실행 중인 인스턴스, 버전, 대시보드, 오류의 카운터만 추적합니다.

익명 사용 통계는 향후 Grafana 개발 방향을 정하는 데 도움이 됩니다.
카운터는 24시간마다 전송됩니다.
기본값은 `true`입니다.

#### `check_for_updates`

GitHub에서 Grafana의 새 버전을 확인하는 기능을 비활성화하려면 `false`로 설정합니다.
활성화하면 10분마다 새 버전을 확인합니다.
새 버전을 사용할 수 있으면 UI를 통해 알립니다.
확인 자체로 Grafana 소프트웨어가 자동 업데이트되지는 않으며, 민감한 정보를 전송하지도 않습니다.

#### `check_for_plugin_updates`

https://grafana.com 에서 설치된 플러그인의 새 버전을 확인하는 기능을 비활성화하려면 `false`로 설정합니다.
활성화하면 10분마다 새 플러그인을 확인합니다.
새 플러그인 업데이트가 있으면 UI를 통해 알립니다.
확인 자체로 플러그인이 자동 업데이트되지는 않으며, 민감한 정보를 전송하지도 않습니다.

#### `google_analytics_ua_id`

Google Analytics로 Grafana 사용량을 추적하려면 여기에 *자신의* Universal Analytics ID를 지정합니다.
기본적으로 이 기능은 비활성화되어 있습니다.

#### `google_analytics_4_id`

Google Analytics 4로 Grafana 사용량을 추적하려면 여기에 *자신의* GA4 ID를 지정합니다.
기본적으로 이 기능은 비활성화되어 있습니다.

#### `google_tag_manager_id`

Google Tag Manager ID이며, 여기에 ID를 입력한 경우에만 활성화됩니다.

#### `rudderstack_write_key`

RudderStack을 통해 Grafana 사용량을 추적하려면 여기에 *자신의* RudderStack Write Key를 지정합니다. 이 기능을 활성화하려면 `rudderstack_data_plane_url`도 제공해야 합니다. 기본적으로 이 기능은 비활성화되어 있습니다.

#### `rudderstack_data_plane_url`

RudderStack 이벤트를 받을 RudderStack 데이터 플레인 URL입니다.
이 기능을 활성화하려면 `rudderstack_write_key`도 제공해야 합니다.

#### `rudderstack_sdk_url`

선택 사항입니다.
RudderStack 추적이 활성화되어 있으면 RudderStack SDK를 로드할 사용자 지정 URL을 제공할 수 있습니다.

#### `rudderstack_v3_sdk_url`

선택 사항입니다.
이 옵션은 사용 중단될 이전 설정 옵션을 그대로 옮긴 것입니다.
`rudderstack_sdk_url`과 `rudderstack_v3_sdk_url`이 모두 설정되어 있으면 v3 SDK가 로드됩니다.

#### `rudderstack_config_url`

선택 사항입니다.
RudderStack 추적이 활성화되어 있으면 RudderStack 설정을 로드할 사용자 지정 URL을 제공할 수 있습니다.

#### `rudderstack_integrations_url`

선택 사항입니다.
RudderStack 추적이 활성화되어 있으면 기기 모드로 실행되는 대상의 SDK를 로드할 사용자 지정 URL을 제공할 수 있습니다.
이 설정은 RudderStack 버전 1.1 이상에서만 유효합니다.

#### `application_insights_connection_string`

Azure Application Insights를 통해 Grafana 사용량을 추적하려면 *자신의* Application Insights 연결 문자열을 지정합니다. 연결 문자열에는 세미콜론이 포함되어 있으므로 백틱(`)으로 감싸야 합니다. 기본적으로 사용량 추적은 비활성화되어 있습니다.

#### `application_insights_endpoint_url`

선택적으로 이 옵션을 사용하여 Application Insights 데이터 수집의 기본 엔드포인트 주소를 재정의합니다. 자세한 내용은 [Azure 문서](https://docs.microsoft.com/en-us/azure/azure-monitor/app/custom-endpoints?tabs=js)를 참고하세요.

#### `application_insights_auto_route_tracking`

선택적으로 이 옵션을 사용하여 Azure Application Insights의 `enableAutoRouteTracking`을 설정합니다. 기본값은 `true`입니다. 자세한 내용은 [Azure 문서](https://learn.microsoft.com/en-us/azure/azure-monitor/app/application-insights-faq#is-there-a-way-to-see-fewer-events-per-transaction-when-i-use-the-application-insights-javascript-sdk)를 참고하세요

#### `posthog_token`

PostHog를 통해 Grafana 사용량을 추적하려면 여기에 *자신의* PostHog 프로젝트 API 키를 지정합니다.
기본적으로 이 기능은 비활성화되어 있습니다.

#### `posthog_host`

선택적인 PostHog 인스턴스 호스트 URL입니다. 기본값은 `https://us.i.posthog.com`(PostHog US Cloud)입니다.
PostHog EU Cloud(`https://eu.i.posthog.com`)나 자체 호스팅 인스턴스를 사용한다면 이 값을 설정하세요.

#### `feedback_links_enabled`

UI에서 모든 피드백 링크를 제거하려면 `false`로 설정합니다. 기본값은 `true`입니다.

<hr />

### `[security]`

#### `disable_initial_admin_creation`

Grafana를 처음 시작할 때 Grafana Admin 사용자를 만들지 않도록 합니다. 기본값은 `false`입니다.

#### `admin_user`

전체 권한을 가진 기본 Grafana Admin 사용자의 이름입니다.
기본값은 `admin`입니다.

#### `admin_password`

기본 Grafana Admin의 비밀번호입니다. 처음 실행할 때 한 번 설정됩니다. 기본값은 `admin`입니다.

#### `admin_email`

시작할 때 만들어지는 기본 Grafana Admin의 이메일입니다. 기본값은 `admin@localhost`입니다.

#### `secret_key`

비밀과 비밀번호 같은 일부 데이터 소스 설정에 서명하는 데 사용되며, 사용되는 암호화 형식은 CFB 모드의 AES-256입니다. 변경하면 데이터 소스 설정을 업데이트하여 다시 인코딩해야 합니다.

#### `disable_gravatar`

사용자 프로필 이미지에 Gravatar를 사용하지 않으려면 `true`로 설정합니다.
기본값은 `false`입니다.

#### `gravatar_url`

Gravatar 프로필 이미지를 가져오는 데 사용할 기본 URL입니다. 기본값은 `https://secure.gravatar.com/avatar`입니다.

#### `data_source_proxy_whitelist`

Grafana 데이터 소스 프록시를 사용하는 데이터 소스 URL에 사용할 수 있는, 포트를 포함한 IP 주소 또는 도메인의 허용 목록을 정의합니다.

형식은 공백으로 구분된 `<IP>` 또는 `<DOMAIN>:<PORT>`입니다.
PostgreSQL, MySQL, MSSQL 데이터 소스는 프록시를 사용하지 않으므로 이 설정의 영향을 받지 않습니다.

#### `disable_brute_force_login_protection`

[무차별 대입 로그인 보호](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html#account-lockout)를 비활성화하려면 `true`로 설정합니다.
기본값은 `false`입니다.
5분 이내에 로그인 시도 횟수를 모두 소진하면 5분 동안 로그인이 차단됩니다.

#### `brute_force_login_protection_max_attempts`

차단되기 전에 5분 이내에 시도할 수 있는 로그인 횟수를 설정합니다.
기본값은 `5`입니다.

#### `disable_username_login_protection`

[사용자 이름별 무차별 대입 로그인 보호](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html#account-lockout)를 비활성화하려면 `true`로 설정합니다. 기본값은 `false`입니다. 5분 이내에 로그인 시도 횟수를 모두 소진하면 사용자는 5분 동안 로그인할 수 없습니다.

#### `disable_ip_address_login_protection`

[IP 주소별 무차별 대입 로그인 보호](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html#account-lockout)를 비활성화하려면 `true`로 설정합니다. 기본값은 `true`입니다. 5분 이내에 로그인 시도 횟수를 모두 소진하면 해당 IP 주소의 모든 사용자가 5분 동안 로그인할 수 없습니다.

#### `cookie_secure`

Grafana를 HTTPS 뒤에서 호스팅한다면 `true`로 설정합니다. 기본값은 `false`입니다.

#### `cookie_samesite`

`SameSite` 쿠키 어트리뷰트를 설정하여 브라우저가 교차 사이트 요청과 함께 이 쿠키를 보내지 못하게 합니다. 주된 목표는 교차 출처 정보 유출 위험을 줄이는 것입니다. 이 설정은 교차 사이트 요청 위조 공격(CSRF)도 어느 정도 방지합니다. [SameSite에 대해 자세히 알아보세요](https://owasp.org/www-community/SameSite). 유효한 값은 `lax`, `strict`, `none`, `disabled`입니다. 기본값은 `lax`입니다. `disabled` 값을 사용하면 쿠키에 `SameSite` 어트리뷰트를 추가하지 않습니다.

로그인에 OAuth/SAML을 사용하려면 이 어트리뷰트를 `lax`로 설정해야 합니다.

#### `allow_embedding`

`false`이면 Grafana HTTP 응답에 HTTP 헤더 `X-Frame-Options: deny`가 설정되어, 브라우저가 `<frame>`, `<iframe>`, `<embed>` 또는 `<object>`에서 Grafana를 렌더링하지 못하게 합니다.
주된 목표는 [클릭재킹](https://owasp.org/www-community/attacks/Clickjacking) 위험을 줄이는 것입니다.
기본값은 `false`입니다.

#### `asset_sri_checks_enabled`

Grafana 자체 JavaScript 자산에 대한 [하위 리소스 무결성(SRI)](https://developer.mozilla.org/en-US/docs/Web/Security/Subresource_Integrity) 검사를 활성화하려면 `true`로 설정합니다. 변조되거나 오염된 JavaScript 자산이 사용자에게 제공되는 것을 방지하는 데 도움이 됩니다. 기본값은 `false`입니다.

리버스 프록시, CDN 또는 기타 네트워크 중개자가 JavaScript 응답의 내용을 다시 쓴다면 이 설정을 활성화하지 마세요. 무결성 검사가 실패하여 Grafana가 로드되지 않게 됩니다.

#### `strict_transport_security`

HTTP `Strict-Transport-Security`(HSTS) 응답 헤더를 활성화하려면 `true`로 설정합니다. 설정에서 HTTPS를 활성화했거나, 애플리케이션이 HTTPS를 사용하도록 보장하는 다른 업스트림 시스템(예: 프런트엔드 로드 밸런서)이 있을 때만 사용하세요. HSTS는 HTTPS로만 사이트에 접근해야 한다고 브라우저에 알립니다.

#### `strict_transport_security_max_age_seconds`

브라우저가 HSTS를 캐시할 시간을 초 단위로 설정합니다.
`strict_transport_security`가 활성화된 경우에만 적용됩니다. 기본값은 `86400`입니다.

#### `strict_transport_security_preload`

HSTS `preloading` 옵션을 활성화하려면 `true`로 설정합니다. `strict_transport_security`가 활성화된 경우에만 적용됩니다. 기본값은 `false`입니다.

#### `strict_transport_security_subdomains`

HSTS includeSubDomains 옵션을 활성화하려면 `true`로 설정합니다. `strict_transport_security`가 활성화된 경우에만 적용됩니다. 기본값은 `false`입니다.

#### `x_content_type_options`

X-Content-Type-Options 응답 헤더를 비활성화하려면 `false`로 설정합니다. X-Content-Type-Options 응답 HTTP 헤더는 Content-Type 헤더에 명시된 MIME 타입을 변경하지 말고 따라야 함을 나타내기 위해 서버가 사용하는 표시입니다. 기본값은 `true`입니다.

#### `x_xss_protection`

!!! warning

    이 설정은 향후 메이저 버전에서 제거됩니다. 브라우저에서는 이에 대한 지원이 이미 제거되었습니다. 그동안 이 설정을 비활성화하고 대신 `content_security_policy`를 사용하는 것을 고려하세요.

반사형 교차 사이트 스크립팅(XSS) 공격을 감지하면 페이지 로드를 중지하도록 브라우저에 알리는 X-XSS-Protection 헤더를 비활성화하려면 `false`로 설정합니다. 기본값은 `true`입니다.

#### `content_security_policy`

요청에 `Content-Security-Policy` 헤더를 추가하려면 `true`로 설정합니다.
콘텐츠 보안 정책(CSP)은 사용자 에이전트가 로드할 수 있는 리소스를 제어하며 XSS 공격을 방지하는 데 도움이 됩니다.

#### `content_security_policy_template`

요청에 `Content-Security-Policy` 헤더를 추가하는 데 사용되는 정책 템플릿을 설정합니다.
템플릿의 `$NONCE`에는 무작위 nonce가 포함됩니다.

#### `content_security_policy_report_only`

요청에 `Content-Security-Policy-Report-Only` 헤더를 추가하려면 `true`로 설정합니다.
"Report Only" 모드의 CSP를 사용하면 정책을 강제하지 않고 그 영향을 모니터링하면서 정책을 실험할 수 있습니다.
두 정책을 동시에 활성화할 수 있습니다.

#### `content_security_policy_template`

요청에 `Content-Security-Policy-Report-Only` 헤더를 추가하는 데 사용되는 정책 템플릿을 설정합니다.
템플릿의 `$NONCE`에는 무작위 nonce가 포함됩니다.

#### `actions_allow_post_url`

플러그인 간에 POST 동사로 접근할 수 있는 API 경로를 설정합니다. 값이 비어 있으면 프록시를 통해 원격 요청만 전달할 수 있습니다. 값을 설정하면 인증된 POST 요청을 로컬 서버로 보낼 수도 있습니다. 일반적으로 플러그인 간의 백엔드 통신을 활성화하는 데 사용합니다.

glob 매칭을 사용하는 쉼표로 구분된 목록입니다.

다음 예시는 백엔드가 있는 모든 플러그인에 대한 접근을 허용합니다.

`actions_allow_post_url=/api/plugins/*`

다음 예시는 접근을 단일 플러그인의 백엔드로 제한합니다.

`actions_allow_post_url=/api/plugins/grafana-special-app`

#### `csrf_trusted_origins`

CSRF 검사를 통과할 추가 허용 URL 목록입니다. IdP에서 인증이 이루어지는 경우에 권장됩니다.

#### `csrf_additional_headers`

사용자가 설정할 수 있는 허용 헤더 목록입니다. 리버스 프록시 뒤에서 인증이 이루어지는 경우에 사용하는 것이 좋습니다.

#### `csrf_always_check`

요청에 로그인 쿠키가 없어도 CSRF 검사를 실행하려면 `true`로 설정합니다(기본값 `false`).

### `[snapshots]`

#### `enabled`

스냅샷 기능을 비활성화하려면 `false`로 설정합니다(기본값 `true`).

#### `external_enabled`

외부 스냅샷 게시 엔드포인트를 비활성화하려면 `false`로 설정합니다(기본값 `true`).

#### `external_snapshot_url`

외부 스냅샷을 게시할 Grafana 인스턴스의 루트 URL을 설정합니다(기본값 https://snapshots.raintank.io).

#### `external_snapshot_name`

외부 스냅샷 버튼의 이름을 설정합니다. 기본값은 `Publish to snapshots.raintank.io`입니다.

#### `public_mode`

이 Grafana 인스턴스가 외부 스냅샷 서버로 작동하면서 인증되지 않은 스냅샷 생성 및 삭제 요청을 허용하게 하려면 true로 설정합니다. 기본값은 `false`입니다.

<hr />

### `[dashboards]`

#### `versions_to_keep`

보관할 대시보드 버전 수(대시보드별)입니다. 기본값: `20`, 최솟값: `1`.

#### `min_refresh_interval`

이 기능은 사용자가 대시보드 새로고침 간격을 주어진 간격 값보다 낮게 설정하지 못하게 합니다. 기본 간격 값은 5초입니다.
간격 문자열은 부호가 있을 수 있는 십진수의 나열 뒤에 단위 접미사(`ms`, `s`, `m`, `h`, `d`)가 붙은 것입니다. 예: `30s` 또는 `1m`.

이 설정은 Explore의 새로고침 간격 옵션도 제한합니다.

#### `default_home_dashboard_path`

사용자 지정 기본 홈 대시보드의 경로입니다. Grafana는 사용자, 팀, 조직 수준에서 홈 대시보드 환경설정이 없는 사용자와 해당 환경설정에서 **Grafana home**을 선택한 사용자에게 이 대시보드를 표시합니다. [`home_page`](#home_page)도 설정되어 있으면 `home_page`가 우선합니다. 이 값이 비어 있으면 Grafana는 Grafana 홈 페이지를 표시합니다.

Grafana는 더 이상 번들 `home.json`을 제공하지 않습니다. 디스크의 `public/dashboards/home.json`을 교체하는 방법은 지원되지 않습니다. 이전에 이 방법으로 홈을 사용자 지정했다면 이 옵션을 JSON 파일의 경로로 설정하세요.

파일에는 클래식 대시보드 JSON이나 `dashboard.grafana.app` API에서 내보낸 Kubernetes 형식의 대시보드 리소스(최상위 `apiVersion`, `kind`, `metadata`, `spec` 필드 포함)가 들어 있을 수 있습니다. `v2` 대시보드 스키마에는 Kubernetes 형식이 필요합니다.

#### `default_preload`

새로 만든 대시보드에 지정되는 `preload` 값입니다. `true`이면 새 대시보드는 패널이 화면에 스크롤되어 들어올 때 지연 로드하는 대신, 열리는 즉시 모든 패널을 로드하기 시작합니다. 기본값은 `false`입니다.

이 값은 대시보드를 만들 때 대시보드에 기록되므로, 작성자가 나중에 대시보드 설정에서 변경할 수 있으며 작성자의 선택이 우선합니다.

이 설정은 설정한 이후에 만든 대시보드에만 적용됩니다. 기존 대시보드는 이미 가지고 있는 `preload` 값을 유지하므로, 이 설정을 켜도 기존 대시보드의 동작은 바뀌지 않습니다. UI에서 만든 대시보드에 적용되며, API나 프로비저닝으로 만든 대시보드는 페이로드의 `preload` 값을 사용합니다.

### `[dashboard_cleanup]`

/apis를 통해 대시보드를 삭제한 경우 연결된 대시보드 정보를 정리하는 것과 관련된 설정입니다.

#### `interval`

연결된 리소스를 정리하는 작업을 실행하는 빈도입니다. 기본 간격은 `30s`입니다. 시스템에 과부하가 걸리지 않도록 허용되는 최솟값은 `10s`입니다.

간격 문자열에는 단위 접미사(ms, s, m, h)가 있어야 합니다(예: 30s 또는 1m).

#### `batch_size`

정리 과정에서 배치마다 처리할 삭제된 대시보드의 수입니다.
기본값: `10`, 최솟값: `5`, 최댓값: `200`.

이 값을 늘리면 정리 주기마다 더 많은 대시보드를 처리할 수 있지만 시스템 성능에 영향을 줄 수 있습니다.

<hr />

### `[folder]`

#### `pending_deletion_resource_enabled`

내부 `PendingFolderDeletion` API를 `folder.grafana.app/v1alpha1`에 마운트합니다. 기본값은 `false`입니다. 이 프로세스 전역 설정을 적용하려면 다시 시작해야 합니다. 삭제 대기 작성기나 복구를 활성화하지는 않으며, 접근은 승인된 내부 서비스로 계속 제한됩니다.

대기 항목은 `<folder.metadata.name>-<folder.metadata.uid>`를 이름으로 사용합니다. 이는 표시 제목이 아니라 정확한 폴더 API 이름 뒤에 Kubernetes 인스턴스별 UID가 붙은 것입니다. 기록할 때 Grafana가 지원하는 문자 집합(ASCII 문자, 숫자, `-`, `_`, `:`, `.`)을 벗어난 이름과 253바이트보다 긴 이름은 변경하지 않고 거부합니다. `spec.folderName`과 `spec.folderUID`는 원래의 두 값을 따로 유지합니다.

#### `deleted_resource_cleanup_interval`

폴더가 더 이상 존재하지 않는 리소스(경보 규칙, 라이브러리 패널)를 백그라운드 작업이 삭제하는 빈도입니다. `deletedFolderResourceCleanup` 기능 토글이 필요합니다. 기본값이자 최솟값은 `5m`입니다.

<hr />

### `[datasources]`

#### `default_manage_alerts_ui_toggle`

데이터 소스를 설정할 때 "Manage alerts via Alerting UI" 토글의 기본 동작입니다. 데이터 소스의 `jsonData.manageAlerts` 속성에 이전에 설정된 값이 없는 경우에만 작동합니다.

#### `default_allow_recording_rules_target_alerts_ui_toggle`

데이터 소스를 설정할 때 "Allow as recording rules target" 토글의 기본 동작입니다. 데이터 소스의 `jsonData.allowAsRecordingRulesTarget` 속성에 이전에 설정된 값이 없는 경우에만 작동합니다.

### `[sql_datasources]`

#### `max_open_conns_default`

SQL 데이터 소스(MySql, Postgres, MSSQL)의 기본 최대 열린 연결 수(기본값: 100)를 재정의할 수 있습니다. 데이터 소스 설정에 지정된 값이 기본값보다 우선합니다.

#### `max_idle_conns_default`

SQL 데이터 소스(MySql, Postgres, MSSQL)의 기본 허용 유휴 연결 수(기본값: 100)를 재정의할 수 있습니다. 데이터 소스 설정에 지정된 값이 기본값보다 우선합니다.

#### `max_conn_lifetime_default`

SQL 데이터 소스(MySql, Postgres, MSSQL)의 초 단위 기본 최대 연결 수명(기본값: 14400)을 재정의할 수 있습니다. 데이터 소스 설정에 지정된 값이 기본값보다 우선합니다.

<hr/>

### `[users]`

#### `allow_sign_up`

사용자가 가입하거나 사용자 계정을 만들지 못하게 하려면 `false`로 설정합니다.
기본값은 `false`입니다.
Grafana Admin은 여전히 사용자를 만들 수 있습니다.
사용자 만들기에 대한 자세한 내용은 [사용자 추가하기](../../administration/user-management/server-user-management/index.md#add-a-user)를 참고하세요.

#### `allow_org_create`

사용자가 새 조직을 만들지 못하게 하려면 `false`로 설정합니다.
기본값은 `false`입니다.

#### `auto_assign_org`

새 사용자를 기본 조직(ID `1`)에 자동으로 추가하려면 `true`로 설정합니다.
`false`로 설정하면 새 사용자가 생길 때 해당 사용자를 위한 새 조직이 자동으로 만들어집니다.
`allow_org_create` 설정이 `false`로 설정되어 있어도 조직은 만들어집니다.
기본값은 `true`입니다.

#### `auto_assign_org_id`

새 사용자를 제공된 조직에 자동으로 추가하려면 이 값을 설정합니다.
이렇게 하려면 `auto_assign_org`를 `true`로 설정해야 합니다.
조직이 이미 존재해야 합니다.
기본값은 `1`입니다.

#### `auto_assign_org_role`

`auto_assign_org_role` 설정은 `auto_assign_org` 설정이 `true`로 설정된 경우 기본 조직의 새 사용자에게 할당되는 기본 역할을 결정합니다.
다음 역할 중 하나로 설정할 수 있습니다(`Viewer`(기본값), `Admin`, `Editor`, `None`). 예를 들면 다음과 같습니다.

`auto_assign_org_role = Viewer`

#### `verify_email_enabled`

가입을 완료하기 전이나 사용자 이메일 주소를 업데이트할 때 이메일 검증을 요구합니다. 기본값은 `false`입니다.

#### `login_default_org_id`

사용자가 로그인할 때의 기본 조직을 설정합니다. 기본값은 `-1`입니다.

#### `login_hint`

로그인 페이지의 로그인/사용자 이름 입력란에 자리 표시자로 사용되는 텍스트입니다.

#### `password_hint`

로그인 페이지의 비밀번호 입력란에 자리 표시자로 사용되는 텍스트입니다.

#### `default_theme`

기본 UI 테마를 `dark`, `light` 또는 `system`으로 설정합니다. 기본 테마는 `dark`입니다.

`system`은 사용자의 시스템 테마를 따릅니다.

#### `default_language`

이 옵션은 `en-US`처럼 지원되는 IETF 언어 태그를 사용할 수 있는 경우 기본 UI 언어를 설정합니다.
`detect`로 설정하면 브라우저 환경설정에 따라 기본 UI 언어가 결정됩니다.
기본값은 `en-US`입니다.

#### `home_page`

사용자 지정 홈 페이지의 경로입니다(예: `/a/my-app/home`). 프런트엔드 라우트와 일치하고 슬래시로 시작해야 합니다. 사용자, 팀, 조직 수준에서 홈 대시보드 환경설정이 없거나 해당 환경설정에서 **Grafana home**을 선택한 사용자를 Grafana가 이 경로로 리디렉션합니다. 이 옵션은 [`default_home_dashboard_path`](#default_home_dashboard_path)보다 우선합니다. 전체 순서는 [Grafana가 홈 페이지를 선택하는 방법](../../administration/organization-preferences/index.md#how-grafana-picks-the-home-page)을 참고하세요.

#### `External user management`

사용자를 외부에서 관리한다면 조직의 사용자 초대 버튼을 설명이 있는 외부 사이트 링크로 바꿀 수 있습니다.

#### `viewers_can_edit`

!!! note

    이 옵션은 사용 중단되었습니다. 뷰어를 편집자로 할당하고, RBAC를 사용한다면 사용자에게 데이터 소스 탐색자 역할을 할당하세요.

뷰어가 [Explore](../../visualizations/explore/index.md)에 접근하여 사용하고, 접근 권한이 있는 대시보드의 패널을 임시로 편집할 수 있습니다. 변경 사항은 저장할 수 없습니다. 기본값은 `false`입니다.

#### `user_invite_max_lifetime_duration`

사용자 초대가 만료되기 전까지 유효한 기간입니다.
이 설정은 기간으로 표현해야 합니다. 예: 6h(시간), 2d(일), 1w(주).
기본값은 `24h`(24시간)입니다. 지원되는 최소 기간은 `15m`(15분)입니다.

#### `verification_email_max_lifetime_duration`

사용자의 이메일 주소를 업데이트하는 데 사용되는 확인 이메일이 만료되기 전까지 유효한 기간입니다.
이 설정은 기간으로 표현해야 합니다. 예: 6h(시간), 2d(일), 1w(주).
기본값은 1h(1시간)입니다.

#### `last_seen_update_interval`

사용자의 마지막 접속 시간을 업데이트하는 빈도입니다.
이 설정은 기간으로 표현해야 합니다. 예: 1h(시간), 15m(분)
기본값은 `15m`(15분)입니다. 지원되는 최소 기간은 `5m`(5분)입니다. 지원되는 최대 기간은 `1h`(1시간)입니다.

#### `hidden_users`

쉼표로 구분된 사용자 이름 목록입니다. 여기에 지정된 사용자는 Grafana UI에서 숨겨집니다. Grafana 관리자와 해당 사용자 자신에게는 계속 표시됩니다.

<hr>

### `[service_accounts]`

#### `token_expiration_day_limit`

새 서비스 계정 토큰이 유효할 수 있는 최대 일수입니다. 설정하면 Grafana는 만료 날짜가 없거나 이 제한보다 늦게 만료되는 새 토큰을 거부합니다. 기존 토큰은 영향을 받지 않습니다. 기본적으로 제한이 없습니다.

자세한 내용은 [서비스 계정 토큰 만료 날짜](../../administration/service-accounts/index.md#service-account-token-expiration-dates)를 참고하세요.

<hr>

### `[auth]`

Grafana는 사용자를 인증하는 여러 방법을 제공합니다. 인증을 설정하는 방법에 대한 자세한 안내는 Grafana [인증 개요](../configure-access/configure-authentication/index.md)와 기타 인증 문서를 참고하세요.

#### `login_cookie_name`

인증 토큰을 저장하는 쿠키 이름입니다. 기본값은 `grafana_session`입니다.

#### `login_maximum_inactive_lifetime_duration`

인증된 사용자가 비활성 상태로 있을 수 있는 최대 수명(기간)이며, 이 기간이 지나면 다음 방문 시 로그인해야 합니다. 기본값은 7일(7d)입니다.
이 설정은 `5m`(분), `6h`(시간), `10d`(일), `2w`(주), `1M`(월)과 같은 기간으로 표현해야 합니다.
토큰 교체가 성공할 때마다 수명이 재설정됩니다(`token_rotation_interval_minutes`).

#### `login_maximum_lifetime_duration`

인증된 사용자가 로그인한 시점부터 로그인 상태를 유지할 수 있는 최대 수명(기간)이며, 이 기간이 지나면 다시 로그인해야 합니다. 기본값은 30일(30d)입니다.
이 설정은 `5m`(분), `6h`(시간), `10d`(일), `2w`(주), `1M`(월)과 같은 기간으로 표현해야 합니다.

#### `token_rotation_interval_minutes`

사용자가 활성 상태일 때 인증된 사용자의 인증 토큰을 교체하는 빈도입니다. 기본값은 10분마다입니다.

#### `disable_login_form`

로그인 양식을 비활성화(숨김)하려면 `true`로 설정합니다. OAuth 2.0을 사용할 때 유용합니다. 기본값은 `false`입니다.

#### `disable_signout_menu`

사이드 메뉴의 로그아웃 링크를 비활성화하려면 `true`로 설정합니다. `auth.proxy`를 사용할 때 유용합니다. 기본값은 `false`입니다.

#### `signout_redirect_url`

로그아웃할 때 사용자가 리디렉션되는 URL입니다. [OpenID Connect RP-Initiated Logout](https://openid.net/specs/openid-connect-rpinitiated-1_0.html)을 지원하려면 `signout_redirect_url`에 `post_logout_redirect_uri`를 추가해야 합니다.

예:

```ini
signout_redirect_url = http://localhost:8087/realms/grafana/protocol/openid-connect/logout?post_logout_redirect_uri=http%3A%2F%2Flocalhost%3A3000%2Flogin
```

#### `oauth_auto_login`

!!! note

    이 옵션은 사용 중단되었습니다. 대신 특정 OAuth 공급자의 `auto_login` 옵션을 사용하세요.

로그인 화면을 건너뛰고 OAuth로 자동 로그인을 시도하려면 `true`로 설정합니다.
OAuth 공급자가 여러 개 설정되어 있으면 이 설정은 무시됩니다. 기본값은 `false`입니다.

#### `oauth_state_cookie_max_age`

OAuth 상태 쿠키가 삭제되기 전까지 유지되는 시간(초)입니다. 기본값은 `600`(초)입니다
OAuth 로그인 상태 불일치 오류가 발생하면 관리자가 이 값을 늘릴 수 있습니다.

#### `oauth_login_error_message`

사용자에게 권한이 없을 때의 사용자 지정 오류 메시지입니다. 기본값은 프런트엔드에서 국제화된 문구의 키인 `Login provider denied login request`입니다.

#### `oauth_refresh_token_server_lock_min_wait_ms`

서버 잠금 재시도 메커니즘의 최소 대기 시간(밀리초)입니다. 기본값은 `1000`(밀리초)입니다. 서버 잠금 재시도 메커니즘은 여러 Grafana 인스턴스가 OAuth 토큰을 동시에 새로 고치지 못하게 하는 데 사용됩니다. 이 메커니즘은 서버 잠금 획득을 다시 시도하기 전에 최소한 이 시간만큼 기다립니다.

재시도 사이의 대기 시간은 `random(n, n * 1.5)`로 계산됩니다. `100`보다 작은 값은 `100`으로 처리됩니다. [`oauth_refresh_token_server_lock_wait_budget_ms`](#oauth_refresh_token_server_lock_wait_budget_ms)를 모두 사용하면 재시도가 중지됩니다. 값을 낮추면 다른 인스턴스가 토큰 새로 고침을 끝낸 후 요청이 더 빨리 계속될 수 있지만, 기다리는 동안 잠금을 더 자주 확인하게 됩니다.

#### `oauth_refresh_token_server_lock_wait_budget_ms`

요청이 OAuth 토큰 새로 고침 서버 잠금을 획득하기 위해 기다리는 최대 총 시간(밀리초)입니다. 기본값은 `5000`(밀리초)입니다. 이 시간을 모두 사용했는데도 다른 인스턴스가 여전히 잠금을 보유하고 있으면 요청이 실패합니다.

ID 공급자가 토큰을 느리게 새로 고치는 등의 이유로 OAuth 토큰 새로 고침 메커니즘에 문제가 있다면, 이 값을 늘려 토큰 새로 고침이 완료될 시간을 더 줄 수 있습니다.

#### `oauth_skip_org_role_update_sync`

!!! note

    이 옵션은 OAuth 공급자별 `skip_org_role_sync` 설정으로 대체되어 G11에서 제거되었습니다. 다음 섹션에서는 각 공급자의 설정을 설명합니다.

`oauth_skip_org_role_update_sync` 설정을 `true`에서 `false`로 변경하려면, 설정한 각 공급자에 대해 `skip_org_role_sync` 설정을 사용하여 동기화를 건너뛸지 지정합니다.

!!! warning

    현재 사용자에 대한 조직 역할 매핑을 찾을 수 없으면 Grafana는 사용자의 조직 역할을 업데이트하지 않습니다.

    `oauth_skip_org_role_update_sync` 옵션이 `false`로 설정되어 있으면, 매핑이 없는 사용자는 로그인할 때마다 기본 조직 역할로 재설정됩니다.

    자세한 내용은 [`auto_assign_org_role` 옵션](#auto_assign_org_role)을 참고하세요.

#### `skip_org_role_sync`

`skip_org_role_sync`는 특정 OAuth 통합의 조직 역할 동기화를 막는 반면, 사용 중단된 설정인 `oauth_skip_org_role_update_sync`는 설정된 모든 OAuth 공급자에 영향을 줍니다.

`skip_org_role_sync`의 기본값은 `false`입니다.

`skip_org_role_sync`를 `false`로 설정하면 새로 로그인할 때마다 외부 공급자의 역할에 따라 사용자의 조직과 역할이 재설정됩니다. 아래 표에서 해당 공급자를 확인하세요.

`skip_org_role_sync`를 `true`로 설정하면 사용자가 처음 로그인할 때 Grafana가 `auto_assign_org_role`에 지정된 값에 따라 조직 역할을 설정하고, `auto_assign_org_id`가 지정된 경우 조직을 해당 값으로 강제하며, 그렇지 않으면 OrgID `1`을 사용합니다.

!!! note

    `skip_org_role_sync`를 활성화하면 외부 공급자의 Grafana Admin 동기화도 비활성화되므로 `allow_assign_grafana_admin`은 무시됩니다.

Grafana 안에서 사용자의 조직 역할을 관리하고 사용자를 여러 조직에 수동으로 할당하려는 경우, 또는 다른 공급자에서 동기화할 수 있을 때 동기화 충돌을 방지하려는 경우에 이 설정을 사용하세요.

`oauth_skip_org_role_update_sync`와 `skip_org_role_sync`의 동작은 아래 표에서 확인할 수 있습니다.

`[auth.grafana_com]`

| `oauth_skip_org_role_update_sync` | `skip_org_role_sync` | 결과 조직 역할 | 수정 가능 |
| --------------------------------- | -------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| false | false | 사용자 조직 역할을 Grafana.com 역할과 동기화합니다. 역할이 제공되지 않으면 `auto_assign_org_role`이 설정됩니다. | false |
| true | false | 모든 OAuth 공급자 사용자의 조직 역할 동기화를 건너뜁니다. 역할은 `auto_assign_org_role`로 설정됩니다. | true |
| false | true | Grafana.com 사용자의 조직 역할 동기화를 건너뜁니다. 역할은 `auto_assign_org_role`로 설정됩니다. | true |
| true | true | Grafana.com 사용자와 다른 모든 OAuth 공급자의 조직 역할 동기화를 건너뜁니다. 역할은 `auto_assign_org_role`로 설정됩니다. | true |

`[auth.azuread]`

| `oauth_skip_org_role_update_sync` | `skip_org_role_sync` | 결과 조직 역할 | 수정 가능 |
| --------------------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| false | false | 사용자 조직 역할을 AzureAD 역할과 동기화합니다. 역할이 제공되지 않으면 `auto_assign_org_role`이 설정됩니다. | false |
| true | false | 모든 OAuth 공급자 사용자의 조직 역할 동기화를 건너뜁니다. 역할은 `auto_assign_org_role`로 설정됩니다. | true |
| false | true | AzureAD 사용자의 조직 역할 동기화를 건너뜁니다. 역할은 `auto_assign_org_role`로 설정됩니다. | true |
| true | true | AzureAD 사용자와 다른 모든 OAuth 공급자의 조직 역할 동기화를 건너뜁니다. 역할은 `auto_assign_org_role`로 설정됩니다. | true |

`[auth.google]`

| `oauth_skip_org_role_update_sync` | `skip_org_role_sync` | 결과 조직 역할 | 수정 가능 |
| --------------------------------- | -------------------- | -------------------------------------------------------------------------------------- | ---------- |
| false | false | 사용자 조직 역할은 `auto_assign_org_role`로 설정되며 변경할 수 없습니다. | false |
| true | false | 사용자 조직 역할은 `auto_assign_org_role`로 설정되며 Grafana에서 변경할 수 있습니다. | true |
| false | true | 사용자 조직 역할은 `auto_assign_org_role`로 설정되며 Grafana에서 변경할 수 있습니다. | true |
| true | true | 사용자 조직 역할은 `auto_assign_org_role`로 설정되며 Grafana에서 변경할 수 있습니다. | true |

!!! note

    GitLab, GitHub, Okta, Generic OAuth 공급자의 경우 Grafana는 조직 역할을 동기화하고 Grafana Admin을 설정합니다. 외부 공급자에서 Grafana Admin 역할을 설정하는 것을 허용할지 여부를 정하기 위해 `allow_assign_grafana_admin` 설정도 고려됩니다.

`[auth.github]`

| `oauth_skip_org_role_update_sync` | `skip_org_role_sync` | 결과 조직 역할 | 수정 가능 |
| --------------------------------- | -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| false | false | 사용자 조직 역할을 GitHub 역할과 동기화합니다. 역할이 제공되지 않으면 `auto_assign_org_role`이 설정됩니다. | false |
| true | false | 모든 OAuth 공급자 사용자의 조직 역할 동기화를 건너뜁니다. 역할은 `auto_assign_org_role`로 설정됩니다. | true |
| false | true | GitHub 사용자의 조직 역할 및 Grafana Admin 동기화를 건너뜁니다. 역할은 `auto_assign_org_role`로 설정됩니다. | true |
| true | true | 모든 OAuth 공급자의 조직 역할 동기화를 건너뛰고 GitHub 사용자의 Grafana Admin 동기화를 건너뜁니다. 역할은 `auto_assign_org_role`로 설정됩니다. | true |

`[auth.gitlab]`

| `oauth_skip_org_role_update_sync` | `skip_org_role_sync` | 결과 조직 역할 | 수정 가능 |
| --------------------------------- | -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| false | false | 사용자 조직 역할을 GitLab 역할과 동기화합니다. 역할이 제공되지 않으면 `auto_assign_org_role`이 설정됩니다. | false |
| true | false | 모든 OAuth 공급자 사용자의 조직 역할 동기화를 건너뜁니다. 역할은 `auto_assign_org_role`로 설정됩니다. | true |
| false | true | GitLab 사용자의 조직 역할 및 Grafana Admin 동기화를 건너뜁니다. 역할은 `auto_assign_org_role`로 설정됩니다. | true |
| true | true | 모든 OAuth 공급자의 조직 역할 동기화를 건너뛰고 GitLab 사용자의 Grafana Admin 동기화를 건너뜁니다. 역할은 `auto_assign_org_role`로 설정됩니다. | true |

`[auth.generic_oauth]`

| `oauth_skip_org_role_update_sync` | `skip_org_role_sync` | 결과 조직 역할 | 수정 가능 |
| --------------------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------- |
| false | false | 사용자 조직 역할을 공급자의 역할과 동기화합니다. 역할이 제공되지 않으면 `auto_assign_org_role`이 설정됩니다. | false |
| true | false | 모든 OAuth 공급자 사용자의 조직 역할 동기화를 건너뜁니다. 역할은 `auto_assign_org_role`로 설정됩니다. | true |
| false | true | 공급자 사용자의 조직 역할 및 Grafana Admin 동기화를 건너뜁니다. 역할은 `auto_assign_org_role`로 설정됩니다. | true |
| true | true | 모든 OAuth 공급자의 조직 역할 동기화를 건너뛰고 해당 공급자 사용자의 Grafana Admin 동기화를 건너뜁니다. 역할은 `auto_assign_org_role`로 설정됩니다. | true |

`[auth.okta]`

| `oauth_skip_org_role_update_sync` | `skip_org_role_sync` | 결과 조직 역할 | 수정 가능 |
| --------------------------------- | -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| false | false | 사용자 조직 역할을 Okta 역할과 동기화합니다. 역할이 제공되지 않으면 `auto_assign_org_role`이 설정됩니다. | false |
| true | false | 모든 OAuth 공급자 사용자의 조직 역할 동기화를 건너뜁니다. 역할은 `auto_assign_org_role`로 설정됩니다. | true |
| false | true | Okta 사용자의 조직 역할 및 Grafana Admin 동기화를 건너뜁니다. 역할은 `auto_assign_org_role`로 설정됩니다. | true |
| true | true | 모든 OAuth 공급자의 조직 역할 동기화를 건너뛰고 Okta 사용자의 Grafana Admin 동기화를 건너뜁니다. 역할은 `auto_assign_org_role`로 설정됩니다. | true |

##### `skip_org_role_sync` 예시

`[auth.google]`

| `oauth_skip_org_role_update_sync` | `skip_org_role_sync` | 결과 조직 역할 | 예시 시나리오 |
| --------------------------------- | -------------------- | --------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| false | false | Google Auth 조직 역할과 동기화됨 | 사용자가 Google 계정으로 Grafana에 로그인하면 Google에서의 역할에 따라 조직 역할이 자동으로 설정됩니다. |
| true | false | 모든 OAuth 공급자의 조직 역할 동기화를 건너뜀 | 사용자가 Google 계정으로 Grafana에 로그인해도 역할에 따라 조직 역할이 설정되지 *않습니다*. 하지만 Grafana 관리자가 UI에서 역할을 수정할 수 있습니다. |
| false | true | Google의 조직 역할 동기화를 건너뜀 | 사용자가 Google 계정으로 Grafana에 로그인해도 Google에서의 역할에 따라 조직 역할이 설정되지 *않습니다*. 하지만 Grafana 관리자가 UI에서 역할을 수정할 수 있습니다. |
| true | true | Google을 포함한 모든 OAuth 공급자의 조직 역할 동기화를 건너뜀 | 사용자가 Google 계정으로 Grafana에 로그인해도 Google에서의 역할에 따라 조직 역할이 설정되지 *않습니다*. 하지만 Grafana 관리자가 UI에서 역할을 수정할 수 있습니다. |

#### `api_key_max_seconds_to_live`

API 키가 만료되기 전까지 유효할 수 있는 시간(초)의 제한입니다. 기본값은 -1(무제한)입니다.

#### `sigv4_auth_enabled`

HTTP 기반 데이터 소스에 AWS Signature Version 4 인증 옵션을 활성화하려면 `true`로 설정합니다. 기본값은 `false`입니다.

#### `sigv4_verbose_logging`

AWS Signature Version 4 인증이 활성화된 경우 요청 서명의 상세 로깅을 활성화하려면 `true`로 설정합니다. 기본값은 `false`입니다.

<hr />

#### `managed_service_accounts_enabled`

> Grafana 11.3 이상에서만 사용할 수 있습니다.

플러그인 인증에 관리형 서비스 계정을 사용하려면 `true`로 설정합니다. 기본값은 `false`입니다.

!!! note

    이 기능은 단일 조직 배포만 지원합니다.
    플러그인의 서비스 계정은 기본 조직에 자동으로 만들어집니다.
    따라서 플러그인은 해당 조직 안의 데이터와 리소스에만 접근할 수 있습니다.

### `[auth.anonymous]`

자세한 안내는 [익명 인증](../configure-access/configure-authentication/grafana/index.md#anonymous-authentication)을 참고하세요.

<hr />

### `[auth.github]`

자세한 안내는 [GitHub OAuth2 인증](../configure-access/configure-authentication/github/index.md)을 참고하세요.

<hr />

### `[auth.gitlab]`

자세한 안내는 [GitLab OAuth 2.0 인증](../configure-access/configure-authentication/gitlab/index.md)을 참고하세요.

<hr />

### `[auth.google]`

자세한 안내는 [Google OAuth2 인증](../configure-access/configure-authentication/google/index.md)을 참고하세요.

<hr />

### `[auth.grafananet]`

레거시 키 이름이며, 환경 변수에서 작동하도록 설정 파일에 여전히 남아 있습니다.

<hr />

### `[auth.grafana_com]`

레거시 키 이름이며, 환경 변수에서 작동하도록 설정 파일에 여전히 남아 있습니다.

<hr />

### `[auth.azuread]`

자세한 안내는 [Entra ID OAuth2 인증](../configure-access/configure-authentication/entraid/index.md)을 참고하세요.

<hr />

### `[auth.okta]`

자세한 안내는 [Okta OAuth2 인증](../configure-access/configure-authentication/okta/index.md)을 참고하세요.

<hr />

### `[auth.generic_oauth]`

자세한 안내는 [Generic OAuth 인증](../configure-access/configure-authentication/generic-oauth/index.md)을 참고하세요.

<hr />

### `[auth.basic]`

자세한 안내는 [기본 인증](../configure-access/configure-authentication/index.md#basic-authentication)을 참고하세요.

<hr />

### `[auth.proxy]`

자세한 안내는 [인증 프록시 인증](../configure-access/configure-authentication/auth-proxy/index.md)을 참고하세요.

<hr />

### `[auth.ldap]`

자세한 안내는 [LDAP 인증](../configure-access/configure-authentication/ldap/index.md)을 참고하세요.

### `[aws]`

코어 및 외부 AWS 플러그인을 설정할 수 있습니다.

#### `allowed_auth_providers`

AWS 플러그인이 허용하는 인증 공급자를 지정합니다. 허용되는 공급자 목록은 해당 플러그인의 데이터 소스 설정 페이지를 참고하세요. 프로비저닝으로 플러그인을 설정하면 `allowed_auth_providers`에 지정된 공급자만 허용됩니다.

옵션: `default`(AWS SDK 기본값), `keys`(액세스 키 및 비밀 키), `credentials`(자격 증명 파일), `ec2_iam_role`(EC2 IAM 역할)

#### `assume_role_enabled`

AWS 인증에서 임시 보안 자격 증명이 있는 위임된 역할을 사용하지 않도록 하려면 `false`로 설정합니다. 역할 위임에 대한 자세한 내용은 [AssumeRole](https://docs.aws.amazon.com/STS/latest/APIReference/API_AssumeRole.html) 작업에 대한 AWS API 레퍼런스 문서를 참고하세요.

이 옵션을 비활성화하면 AWS 데이터 소스 설정 페이지에서 **Assume Role** 및 **External Id** 필드가 제거됩니다. 프로비저닝으로 플러그인을 설정한 경우에는 `assume_role_enabled`가 `true`로 설정되어 있는 한 위임된 역할을 사용할 수 있습니다.

#### `list_metrics_page_limit`

Amazon CloudWatch 데이터 소스에서 사용자 지정 네임스페이스의 메트릭을 로드하려면 [List Metrics API](https://docs.aws.amazon.com/AmazonCloudWatch/latest/APIReference/API_ListMetrics.html) 옵션을 사용합니다. 기본적으로 페이지 제한은 500입니다.

<hr />

### `[azure]`

Grafana는 Azure Cloud에서 호스팅될 때 Azure 서비스와의 추가 통합을 지원합니다.

#### `cloud`

Grafana가 호스팅되는 Azure 클라우드 환경은 다음과 같습니다.

| Azure 클라우드 | 값 |
| ------------------------------------------------ | ---------------------- |
| Microsoft Azure 퍼블릭 클라우드 | AzureCloud(*기본값*) |
| Microsoft 중국 국가 클라우드 | AzureChinaCloud |
| 미국 정부 클라우드 | AzureUSGovernment |
| Microsoft 독일 국가 클라우드("Black Forest") | AzureGermanCloud |

#### `clouds_config`

이 JSON 설정은 사용자 지정 Azure 환경에서 호스팅될 때의 Azure 클라우드 목록과 관련 속성을 정의합니다.

예를 들면 다음과 같습니다.

```ini
clouds_config = `[
		{
			"name":"CustomCloud1",
			"displayName":"Custom Cloud 1",
			"aadAuthority":"https://login.cloud1.contoso.com/",
			"properties":{
				"azureDataExplorerSuffix": ".kusto.windows.cloud1.contoso.com",
				"logAnalytics":            "https://api.loganalytics.cloud1.contoso.com",
				"portal":                  "https://portal.azure.cloud1.contoso.com",
				"prometheusResourceId":    "https://prometheus.monitor.azure.cloud1.contoso.com",
				"resourceManager":         "https://management.azure.cloud1.contoso.com"
			}
		}]`
```

#### `managed_identity_enabled`

Grafana가 관리 ID가 설정된 Azure에서 실행되는지 지정합니다(예: Azure Virtual Machines 인스턴스에서 실행). 기본적으로 비활성화되어 있으며 명시적으로 활성화해야 합니다.

활성화하면 Grafana는 Azure 플랫폼의 관리 ID 검색 환경 변수(`IDENTITY_ENDPOINT`, `IDENTITY_HEADER`, `IDENTITY_SERVER_THUMBPRINT`, `IMDS_ENDPOINT`, `MSI_ENDPOINT`, `MSI_SECRET`)를 [`forward_settings_to_plugins`](#forward_settings_to_plugins)에 나열된 Grafana 소유 Azure 플러그인에 자동으로 전달합니다. 이는 IMDS를 통해 관리 ID 엔드포인트에 도달할 수 없는 Azure App Service, Azure Container Apps, Azure Arc, Service Fabric에서 플러그인 프로세스 안의 Azure SDK가 토큰을 얻는 데 필요합니다.

#### `managed_identity_client_id`

사용자 할당 관리 ID에 사용할 클라이언트 ID입니다.

사용자 할당 ID의 경우 설정해야 하고, 시스템 할당 ID의 경우 비워 두어야 합니다.

#### `workload_identity_enabled`

지원하는 데이터 소스에서 Entra ID 워크로드 ID 인증을 활성화할지 지정합니다.

Entra ID 워크로드 ID에 대한 자세한 문서는 [Entra ID 워크로드 ID](https://azure.github.io/azure-workload-identity/docs/) 문서를 확인하세요.

기본적으로 비활성화되어 있으며 명시적으로 활성화해야 합니다.

활성화하면 Grafana는 AKS `azure-workload-identity` 웹훅이 주입한 워크로드 ID 환경 변수(`AZURE_TENANT_ID`, `AZURE_CLIENT_ID`, `AZURE_FEDERATED_TOKEN_FILE`, `AZURE_AUTHORITY_HOST`)를 [`forward_settings_to_plugins`](#forward_settings_to_plugins)에 나열된 Grafana 소유 Azure 플러그인에 자동으로 전달합니다. 이는 플러그인 프로세스 안의 Azure SDK가 페더레이션 토큰 교환을 수행하는 데 필요합니다.

#### `workload_identity_tenant_id`

Entra ID 워크로드 ID의 테넌트 ID입니다.

Kubernetes 서비스 계정과 연결된 Entra ID 신원의 기본 테넌트 ID를 재정의할 수 있습니다.

#### `workload_identity_client_id`

Entra ID 워크로드 ID의 클라이언트 ID입니다.

Kubernetes 서비스 계정과 연결된 Entra ID 신원의 기본 클라이언트 ID를 재정의할 수 있습니다.

#### `workload_identity_token_file`

Entra ID 워크로드 ID의 토큰 파일에 대한 사용자 지정 경로입니다.

프로젝션된 서비스 계정 토큰 파일의 사용자 지정 경로를 설정할 수 있습니다.

#### `user_identity_enabled`

지원하는 데이터 소스에서 (현재 로그인한 사용자를 대신하는) 사용자 ID 인증을 활성화할지 지정합니다(AAD 인증 필요).

기본적으로 비활성화되어 있으며 명시적으로 활성화해야 합니다.

#### `user_identity_fallback_credentials_enabled`

데이터 소스에서 사용자 ID 인증의 대체 자격 증명을 활성화할지 지정합니다. 활성화하면 데이터 소스 작성자가 경보, 기록된 쿼리 등 백엔드에서 시작하는 요청에 대한 대체 자격 증명을 제공할 수 있습니다.

기본적으로 활성화되어 있으며 명시적으로 비활성화해야 합니다. 사용자 ID 인증이 비활성화되어 있으면 아무 효과가 없습니다.

#### `user_identity_token_url`

Azure Active Directory의 토큰 URL을 재정의합니다.

기본값은 AAD 인증 설정에 지정된 토큰 URL과 같습니다.

### `user_identity_client_authentication`

Azure Active Directory의 클라이언트 인증 방법을 재정의합니다. 현재 지원되는 값은 `client_secret_post`와 `managed_identity`입니다.

기본값은 AAD 인증 설정에 지정된 클라이언트 인증 방법과 같습니다.

### `user_identity_client_id`

사용자 토큰을 데이터 소스의 액세스 토큰으로 교환하는 데 사용할 ADD 애플리케이션 ID를 재정의합니다.

기본값은 AAD 인증에 사용되는 것과 같으며, (OBO 흐름을 위해) 다른 애플리케이션으로 설정할 수 있습니다.

#### `user_identity_client_secret`

AAD 애플리케이션 클라이언트 비밀을 재정의합니다.

기본값은 AAD 인증에 사용되는 것과 같으며, (OBO 흐름을 위해) 다른 애플리케이션으로 설정할 수 있습니다.

### `user_identity_managed_identity_client_id`

사용자 할당 관리 ID로 설정된 페더레이션 자격 증명의 AAD 애플리케이션 관리 ID 클라이언트 ID를 재정의합니다.

기본값은 AAD 인증에 사용되는 것과 같으며, (OBO 흐름을 위해) 다른 관리 ID로 설정할 수 있습니다.

### `user_identity_federated_credential_audience`

사용자 할당 관리 ID로 설정된 페더레이션 자격 증명의 AAD 페더레이션 자격 증명 대상(audience)을 재정의합니다.

기본값은 AAD 인증에 사용되는 것과 같으며, (OBO 흐름을 위해) 다른 대상으로 설정할 수 있습니다.

### `forward_settings_to_plugins`

플러그인 컨텍스트를 통해 Azure 설정을 받을 플러그인을 설정합니다.

기본적으로 Grafana Labs가 소유한 모든 Azure 플러그인 또는 Azure 설정을 사용하는 플러그인(Azure Monitor, Azure Data Explorer, Prometheus, MSSQL)이 포함됩니다.

#### `azure_entra_password_credentials_enabled`

MSSQL 데이터 소스에 Entra 비밀번호 인증을 사용할 수 있는지 지정합니다. 이 인증은 권장되지 않으며 활성화하기 전에 신중하게 고려해야 합니다.

기본적으로 비활성화되어 있으며 명시적으로 활성화해야 합니다.

### `[auth.jwt]`

자세한 내용은 [JWT 인증](../configure-access/configure-authentication/jwt/index.md)을 참고하세요.

<hr />

### `[smtp]`

이메일 서버 설정입니다.

#### `enabled`

Grafana가 이메일을 보낼 수 있게 하려면 활성화합니다. 기본값은 `false`입니다.

#### `host`

기본값은 `localhost:25`입니다. 암시적 TLS에는 포트 465를 사용하세요.

#### `user`

SMTP 인증을 사용하는 경우에 지정하며, 기본값은 `empty`입니다.

#### `password`

SMTP 인증을 사용하는 경우에 지정하며, 기본값은 `empty`입니다. 비밀번호에 `#` 또는 `;`이 포함되어 있으면 큰따옴표 세 개로 감싸야 합니다. 예: """#password;"""

#### `cert_file`

인증서 파일의 파일 경로이며, 기본값은 `empty`입니다.

#### `key_file`

키 파일의 파일 경로이며, 기본값은 `empty`입니다.

#### `skip_verify`

SMTP 서버의 SSL을 검증하며, 기본값은 `false`입니다.

#### `from_address`

이메일을 보낼 때 사용하는 주소이며, 기본값은 `admin@grafana.localhost`입니다.

#### `from_name`

이메일을 보낼 때 사용할 이름이며, 기본값은 `Grafana`입니다.

#### `ehlo_identity`

SMTP 대화의 EHLO에서 클라이언트 ID로 사용할 이름이며, 기본값은 `<instance_name>`입니다.

#### `startTLS_policy`

`OpportunisticStartTLS`, `MandatoryStartTLS`, `NoStartTLS`, `empty` 중 하나입니다. 기본값은 `empty`입니다.

#### `enable_tracing`

`traceparent`, `tracestate`, (선택적으로) `baggage` 필드를 사용하여 이메일 헤더에서 트레이스 전파를 활성화합니다. 기본값은 `false`입니다. 활성화하려면 먼저 `tracing.opentelemetry.*` 섹션 중 하나에서 추적을 설정해야 합니다.

<hr>

### `[smtp.static_headers]`

나가는 이메일에 헤더로 포함할 키-값 쌍을 한 줄에 하나씩 입력합니다. 모든 키는 표준 메일 헤더 형식이어야 합니다.
예: `Foo=bar`, `Foo-Header=bar`.

<hr>

### `[emails]`

#### `welcome_email_on_sign_up`

기본값은 `false`입니다.

#### `templates_pattern`

쉼표로 구분된 템플릿 패턴 목록을 입력합니다. 기본값은 `emails/*.html, emails/*.txt`입니다.

#### `content_types`

전송되는 이메일에 포함할 콘텐츠 타입의 쉼표로 구분된 목록을 입력합니다. 콘텐츠 타입은 선호도가 높은 순서로 나열합니다.
예를 들어 HTML을 가장 선호하면 `text/html, text/plain`입니다.
메일 클라이언트는 지원되는 미디어 타입 중 발신자가 가장 선호하는 것을 사용하므로 각 부분의 순서가 중요합니다.
지원되는 콘텐츠 타입은 `text/html`과 `text/plain`입니다. 기본값은 `text/html`입니다.

<hr>

### `[log]`

Grafana 로깅 옵션입니다.

#### `mode`

옵션은 `console`, `file`, `syslog`입니다. 기본값은 `console`과 `file`입니다.
여러 모드는 `console file`과 같이 공백으로 구분합니다.

#### `level`

옵션은 `debug`, `info`, `warn`, `error`입니다. `critical`은 `error`의 별칭입니다. 기본값은 `info`입니다.

#### `filters`

특정 로거에 다른 수준을 설정하는 선택적 설정입니다.
예: `filters = sqlstore:debug`

쉼표로 구분된 목록으로 여러 필터를 사용할 수 있습니다.
예: `filters = sqlstore:debug,plugins:info`

`docker-compose.yaml`에서는 다음과 같습니다.

```
GF_LOG_FILTERS: sqlstore:debug,plugins:info
GF_LOG_LEVEL: error
```

#### `user_facing_default_error`

이 설정 옵션을 사용하여 사용자에게 표시되는 기본 오류 메시지를 설정합니다. 이 메시지는 드러나지 않아야 하는 민감한 백엔드 오류 대신 표시됩니다. 기본 메시지는 `Please inspect the Grafana server log for details.`입니다.

<hr>

### `[log.console]`

`[log]` 모드에서 `console`을 사용하는 경우에만 해당합니다.

#### `level`

값은 [`[log] level`](#level)을 참고하세요. 기본값은 `[log]` 수준에서 상속됩니다.

#### `format`

로그 줄 형식이며, 유효한 옵션은 `text`, `console`, `json`입니다. 기본값은 `console`입니다.

<hr>

### `[log.file]`

`[log]` 모드에서 `file`을 사용하는 경우에만 해당합니다.

#### `level`

값은 [`[log] level`](#level)을 참고하세요. 기본값은 `[log]` 수준에서 상속됩니다.

#### `format`

로그 줄 형식이며, 유효한 옵션은 `text`, `console`, `json`입니다. 기본값은 `text`입니다.

#### `log_rotate`

자동 로그 순환을 활성화하며, 유효한 옵션은 `false` 또는 `true`입니다. 기본값은 `true`입니다.
활성화하면 `max_lines`, `max_size_shift`, `daily_rotate`, `max_days`를 사용하여 로그 순환의 동작을 설정합니다.

#### `max_lines`

순환하기 전 파일당 최대 줄 수입니다. 기본값은 `1000000`입니다.

#### `max_size_shift`

순환하기 전 파일의 최대 크기입니다. 기본값은 `28`이며, 이는 `1 << 28`, 즉 `256MB`를 뜻합니다.

#### `daily_rotate`

파일의 일일 순환을 활성화하며, 유효한 옵션은 `false` 또는 `true`입니다. 기본값은 `true`입니다.

#### `max_days`

로그 파일을 보관할 최대 일수입니다. 기본값은 `7`입니다.

<hr>

### `[log.syslog]`

`[log]` 모드에서 `syslog`를 사용하는 경우에만 해당합니다.

#### `level`

값은 [`[log] level`](#level)을 참고하세요. 기본값은 `[log]` 수준에서 상속됩니다.

#### `format`

로그 줄 형식이며, 유효한 옵션은 `text`, `console`, `json`입니다. 기본값은 `text`입니다.

#### `network and address`

Syslog 네트워크 유형과 주소입니다. UDP, TCP, UNIX일 수 있습니다. 비워 두면 기본 UNIX 엔드포인트가 사용됩니다.

#### `facility`

Syslog facility입니다. 유효한 옵션은 `user`, `daemon`, `local0`~`local7`입니다. 기본값은 비어 있습니다.

#### `tag`

Syslog 태그입니다. 기본적으로 프로세스의 `argv[0]`이 사용됩니다.

<hr>

### `[log.frontend]`

#### `enabled`

Grafana Faro 계측을 초기화합니다. 기본값은 `false`입니다. `getWebInstrumentations`의 기본 계측 모음을 활성화합니다. 일부를 선택적으로 비활성화하려면 아래 옵션을 참고하세요.

#### `custom_endpoint`

Grafana Faro 에이전트가 캡처한 이벤트를 보낼 사용자 지정 HTTP 엔드포인트입니다. 기본값인 `/log-grafana-javascript-agent`는 이벤트를 표준 출력에 기록합니다.

#### `api_key`

`custom_endpoint`에 인증이 필요하다면 여기에서 API 키를 설정할 수 있습니다. Grafana JavaScript Agent 공급자에만 해당합니다.

#### `instrumentations_console_enabled`

Grafana Faro의 [콘솔 계측](https://grafana.com/docs/grafana-cloud/monitor-applications/frontend-observability/instrument/console-instrumentation/)을 활성화하며, 기본값은 `true`입니다.

#### `instrumentations_performance_enabled`

Grafana Faro의 [성능 계측](https://grafana.com/docs/grafana-cloud/monitor-applications/frontend-observability/instrument/performance-instrumentation/)을 활성화하며, 기본값은 `true`입니다.

#### `instrumentations_csp_enabled`

Grafana Faro의 [콘텐츠 보안 정책 위반 계측](https://grafana.com/docs/grafana-cloud/monitor-applications/frontend-observability/instrument/csp-violation-tracking/)을 활성화하며, 기본값은 `true`입니다.

#### `instrumentations_tracing_enabled`

Grafana Faro의 [추적 계측](https://grafana.com/docs/grafana-cloud/monitor-applications/frontend-observability/instrument/tracing-instrumentation/)을 활성화하며, 기본값은 `true`입니다.

#### `log_endpoint_requests_per_second_limit`

Grafana 백엔드 로그 수집 엔드포인트 `/log-grafana-javascript-agent`에 장기간에 걸쳐 적용되는 초당 요청 수 제한입니다. 기본값은 `3`입니다.

#### `log_endpoint_burst_limit`

Grafana 백엔드 로그 수집 엔드포인트 `/log-grafana-javascript-agent`가 짧은 시간 동안 받아들이는 최대 요청 수입니다. 기본값은 `15`입니다.

#### `bot_filter_enabled`

Grafana Faro JavaScript 에이전트 통합의 봇 필터를 활성화합니다. 기본값은 `false`입니다. 활성화하면 알려진 봇과 크롤러의 요청을 걸러냅니다.

#### `track_resources`

Grafana Faro JavaScript 에이전트가 추적하는 리소스 타이밍을 제어합니다. `fetch`와 `xhr` 리소스 타이밍만 추적하려면 기본값인 빈 값으로 둡니다. 이미지, 스타일시트, 글꼴을 포함한 모든 리소스를 추적하려면 `true`로 설정합니다. 리소스 타이밍을 전혀 추적하지 않으려면 `false`로 설정합니다.

<hr>

### `[quota]`

할당량을 무제한으로 하려면 `-1`로 설정합니다.

#### `enabled`

사용 할당량을 활성화합니다. 기본값은 `false`입니다.

#### `org_user`

조직당 허용되는 사용자 수를 제한합니다. 기본값은 10입니다.

#### `org_dashboard`

조직당 허용되는 대시보드 수를 제한합니다. 기본값은 100입니다.

#### `org_data_source`

조직당 허용되는 데이터 소스 수를 제한합니다. 기본값은 10입니다.

#### `org_api_key`

조직당 입력할 수 있는 API 키 수를 제한합니다. 기본값은 10입니다.

#### `org_alert_rule`

조직당 입력할 수 있는 경보 규칙 수를 제한합니다. 기본값은 100입니다.

#### `user_org`

사용자가 만들 수 있는 조직 수를 제한합니다. 기본값은 10입니다.

#### `global_user`

사용자 수의 전역 제한을 설정합니다. 기본값은 -1(무제한)입니다.

#### `global_org`

만들 수 있는 조직 수의 전역 제한을 설정합니다. 기본값은 -1(무제한)입니다.

#### `global_dashboard`

만들 수 있는 대시보드 수의 전역 제한을 설정합니다. 기본값은 -1(무제한)입니다.

#### `global_api_key`

입력할 수 있는 API 키 수의 전역 제한을 설정합니다. 기본값은 -1(무제한)입니다.

#### `global_session`

동시에 로그인할 수 있는 사용자 수의 전역 제한을 설정합니다. 기본값은 -1(무제한)입니다.

#### `global_alert_rule`

만들 수 있는 경보 규칙 수의 전역 제한을 설정합니다. 기본값은 -1(무제한)입니다.

#### `global_correlations`

만들 수 있는 상관관계 수의 전역 제한을 설정합니다. 기본값은 -1(무제한)입니다.

#### `alerting_rule_evaluation_results`

경보 규칙당 쿼리 평가 결과 수를 제한합니다. 경보 규칙의 조건 쿼리가 이 제한보다 많은 결과를 생성하면 평가 결과가 오류가 됩니다. 기본값은 -1(무제한)입니다.

<hr>

### `[unified_alerting]`

Grafana 경보에 대한 자세한 내용은 [Grafana Alerting](../../alerting/index.md)을 참고하세요.

#### `enabled`

Grafana Alerting을 활성화하거나 비활성화합니다. 기본값은 `true`입니다.

대시보드와 패널에서 마이그레이션된 경보 규칙에는 `annotations`를 통해 원래 위치로 돌아가는 링크가 포함됩니다.

#### `allowed_integrations`

허용할 연락 지점 통합 유형의 쉼표로 구분된 목록입니다. 비어 있으면 모든 유형이 허용됩니다.

유효한 유형은 다음과 같습니다.

```
prometheus-alertmanager, dingding, discord, email, googlechat, jira, kafka,
mqtt, oncall, opsgenie, pagerduty, pushover, sensugo, slack, sns, teams,
telegram, threema, victorops, webex, webhook, wecom
```

이 설정을 변경해도 이제 허용되지 않는 유형의 기존 통합에는 영향을 주지 않습니다. 기존 통합은 Alertmanager 설정에 남아 계속 알림을 전달합니다. 하지만 UI나 API로 이러한 연락 지점을 만들거나 수정하려고 하면 유효성 검사 오류가 반환되므로, 유형이 다시 허용되거나 연락 지점이 삭제될 때까지 사실상 읽기 전용이 됩니다. 프로비저닝 파일은 시작할 때 검증되므로, 프로비저닝 파일에 허용되지 않는 유형이 있으면 Grafana가 시작되지 않습니다.

#### `disabled_orgs`

Grafana 8 통합 Alerting을 비활성화할 조직 ID의 쉼표로 구분된 목록입니다.

#### `admin_config_poll_interval`

설정 변경을 폴링하는 빈도를 지정합니다. 기본값은 `60s`입니다.

간격 문자열은 부호가 있을 수 있는 십진수의 나열 뒤에 단위 접미사(ms, s, m, h, d)가 붙은 것입니다(예: 30s 또는 1m).

#### `alertmanager_config_poll_interval`

Alertmanager 설정 변경을 폴링하는 빈도를 지정합니다. 기본값은 `60s`입니다.

간격 문자열은 부호가 있을 수 있는 십진수의 나열 뒤에 단위 접미사(ms, s, m, h, d)가 붙은 것입니다(예: 30s 또는 1m).

#### `alertmanager_max_template_output_bytes`

알림을 렌더링하는 동안 단일 템플릿 표현식(예: {{ .CommonAnnotations.description }}, {{ .ExternalURL }} 등)의 확장 결과가 도달할 수 있는 최대 크기(바이트)입니다.
이 제한은 템플릿이 적용된 필드마다 템플릿을 실행한 후, 수신자에게 보내는 최종 알림 페이로드에 값을 삽입하기 전에 확인합니다.
초과하면 알림에는 제한까지 잘린 출력이 포함되고 경고가 로그에 기록됩니다.
기본값은 10,485,760바이트(10Mb)입니다.

#### `ha_redis_address`

Redis 서버의 주소(하나 이상)입니다. 독립 실행형 Redis를 사용한다면 단일 Redis 주소일 수 있고, Redis Cluster/Sentinel을 사용한다면 쉼표로 구분된 주소 목록일 수 있습니다.

!!! note

    Redis에 대한 자세한 내용은 [Redis를 사용하여 Alerting 고가용성 활성화하기](../../alerting/set-up/configure-high-availability/index.md#enable-alerting-high-availability-using-redis)를 참고하세요.

#### `ha_redis_cluster_mode_enabled`

Redis를 클러스터 모드로 사용할 때 `true`로 설정합니다. `ha_redis_sentinel_mode_enabled`와 함께 사용할 수 없습니다.

#### `ha_redis_sentinel_mode_enabled`

Redis를 Sentinel 모드로 사용할 때 `true`로 설정합니다. `ha_redis_cluster_mode_enabled`와 함께 사용할 수 없습니다.

#### `ha_redis_sentinel_master_name`

Redis Sentinel 마스터 이름입니다. `ha_redis_sentinel_mode_enabled`가 `true`로 설정된 경우에만 해당합니다.

#### `ha_redis_username`

Redis에 인증하는 데 사용할 사용자 이름입니다.

#### `ha_redis_password`

Redis에 인증하는 데 사용할 비밀번호입니다.

#### `ha_redis_sentinel_username`

Redis Sentinel에 인증하는 데 사용할 사용자 이름입니다. `ha_redis_sentinel_mode_enabled`가 `true`로 설정된 경우에만 해당합니다.

#### `ha_redis_sentinel_password`

Redis Sentinel에 인증하는 데 사용할 비밀번호입니다. `ha_redis_sentinel_mode_enabled`가 `true`로 설정된 경우에만 해당합니다.

#### `ha_redis_db`

Redis 데이터베이스입니다. 기본값은 `0`입니다.

#### `ha_redis_prefix`

Alerting의 HA를 위해 Redis 서버에 만들어지는 모든 키 또는 채널에 사용되는 접두사입니다. 여러 Grafana 인스턴스가 Redis를 공유할 계획이라면 유용합니다.

#### `ha_redis_peer_name`

식별자로 사용할 클러스터 피어의 이름입니다. 제공하지 않으면 무작위로 생성됩니다.

#### `ha_redis_max_conns`

최대 동시 Redis 연결 수입니다.

#### `ha_redis_tls_enabled`

Redis 서버와 통신하는 데 사용되는 클라이언트에서 TLS를 활성화합니다. 다른 `ha_redis_tls_*` 필드 중 하나라도 사용한다면 `true`로 설정해야 합니다.

#### `ha_redis_tls_cert_path`

Redis 서버에 인증하는 데 사용되는 PEM 인코딩 TLS 클라이언트 인증서 파일의 경로입니다. 상호 TLS를 사용하는 경우 필수입니다.

#### `ha_redis_tls_key_path`

PEM 인코딩 TLS 개인 키 파일의 경로입니다. 클라이언트 인증서도 설정해야 합니다. 상호 TLS를 사용하는 경우 필수입니다.

#### `ha_redis_tls_ca_path`

PEM 인코딩 CA 인증서 파일의 경로입니다. 설정하지 않으면 호스트의 루트 CA 인증서를 사용합니다.

#### `ha_redis_tls_server_name`

Redis 서버 인증서에서 기대하는 이름을 재정의합니다.

#### `ha_redis_tls_insecure_skip_verify`

Redis 서버 인증서의 검증을 건너뜁니다.

#### `ha_redis_tls_cipher_suites`

기본 TLS 암호 스위트 목록을 재정의합니다.

#### `ha_redis_tls_min_version`

기본 최소 TLS 버전을 재정의합니다. 허용되는 값: `VersionTLS10`, `VersionTLS11`, `VersionTLS12`, `VersionTLS13`

#### `ha_listen_address`

다른 Grafana 인스턴스의 통합 Alerting 메시지를 받기 위해 수신 대기하는 IP 주소와 포트입니다. 이 포트는 TCP와 UDP 모두에 사용됩니다. 다른 Grafana 인스턴스도 같은 포트에서 실행 중이라고 가정합니다. 기본값은 `0.0.0.0:9094`입니다.

#### `ha_advertise_address`

다른 Grafana 인스턴스에 알릴 명시적 IP 주소와 포트입니다. 이 포트는 TCP와 UDP 모두에 사용됩니다.

#### `ha_peers`

HA 클러스터를 구성하는 초기 인스턴스의 쉼표로 구분된 목록(`<HOST>:<PORT>` 형식)입니다. 이 설정을 지정하면 Alerting의 고가용성 모드가 활성화됩니다.

#### `ha_peer_timeout`

인스턴스가 Alertmanager를 통해 알림을 보낼 때까지 기다리는 시간입니다.
HA에서는 각 Grafana 인스턴스에 위치(예: `0`, `1`)가 할당됩니다.
그런 다음 이 위치에 타임아웃을 곱하여, 복제 지연을 고려해 각 인스턴스가 알림을 보내기 전에 얼마나 기다려야 하는지 나타냅니다.
기본값은 `15s`입니다.

간격 문자열은 부호가 있을 수 있는 십진수의 나열 뒤에 단위 접미사(ms, s, m, h, d)가 붙은 것입니다(예: 30s 또는 1m).

#### `ha_label`

레이블은 각 패킷과 스트림에 포함할 선택적 문자열입니다. 클러스터를 고유하게 식별하며, 여러 클러스터가 있는 환경에서 가십 메시지를 보낼 때 클러스터 간 통신이 섞이는 문제를 방지합니다.

#### `ha_gossip_interval`

가십 메시지를 보내는 간격입니다. 이 값을 낮추면(더 자주 보내면) 대역폭 사용량이 늘어나는 대신 가십 메시지가 클러스터 전체에 더 빠르게 전파됩니다. 기본값은 `200ms`입니다.

간격 문자열은 부호가 있을 수 있는 십진수의 나열 뒤에 단위 접미사(ms, s, m, h, d)가 붙은 것입니다(예: 30s 또는 1m).

#### `ha_reconnect_timeout`

연결이 끊긴 피어에 다시 연결을 시도하는 기간입니다. Kubernetes 클러스터에서 Grafana를 실행할 때는 이 기간을 `15m`보다 짧게 설정하세요.

이 문자열은 부호가 있을 수 있는 십진수의 나열 뒤에 단위 접미사(ms, s, m, h, d)가 붙은 것입니다(예: `30s` 또는 `1m`).

#### `ha_push_pull_interval`

가십 전체 상태 동기화 사이의 간격입니다. 이 간격을 낮추면(더 자주 동기화하면) 대역폭 사용량이 늘어나는 대신 큰 클러스터에서 수렴 속도가 빨라집니다.
기본값은 `60s`입니다.

간격 문자열은 부호가 있을 수 있는 십진수의 나열 뒤에 단위 접미사(ms, s, m, h, d)가 붙은 것입니다(예: 30s 또는 1m).

#### `ha_single_node_evaluation`

고가용성에서 경보의 단일 노드 평가 모드를 활성화합니다. 활성화하면 모든 인스턴스가 모든 규칙을 평가하는 대신 클러스터에서 하나의 Grafana 인스턴스만 경보 규칙을 평가합니다. 이렇게 하면 데이터 소스의 쿼리 부하가 N배에서 1배로 줄어듭니다. 기본값은 `false`입니다.

고가용성 클러스터링(Memberlist 또는 Redis)이 설정되어 있어야 합니다.

자세한 내용은 [단일 노드 평가 모드](../../alerting/set-up/configure-high-availability/index.md#single-node-evaluation-mode)를 참고하세요.

#### `ha_single_evaluation_alert_broadcast_queue_size`

단일 노드 평가 모드에서 기본 인스턴스가 다른 인스턴스로 경보를 브로드캐스트하는 데 사용하는 메시지 큐의 크기입니다. 경보 규칙이 많고 브로드캐스트 메시지가 삭제되는 것이 보이면 이 값을 늘리세요. 기본값은 `200`입니다. `ha_single_node_evaluation`이 `true`일 때만 사용됩니다.

#### `execute_alerts`

경보 규칙 실행을 활성화하거나 비활성화합니다. 기본값은 `true`입니다. Alerting UI는 계속 표시됩니다.

#### `evaluation_timeout`

데이터 소스에서 데이터를 가져올 때의 경보 평가 타임아웃을 설정합니다. 기본값은 `30s`입니다.

타임아웃 문자열은 부호가 있을 수 있는 십진수의 나열 뒤에 단위 접미사(ms, s, m, h, d)가 붙은 것입니다(예: 30s 또는 1m).

#### `max_attempts`

Grafana가 경보 규칙의 평가를 포기하기 전에 재시도하는 최대 횟수입니다. 기본값은 `3`입니다.

재시도 메커니즘은 다음과 같습니다.

- 여러 규칙이 동시에 실패할 때 요청이 한꺼번에 몰리는 문제(thundering herd)를 방지하기 위해 재시도 지연에 지터를 추가합니다.
- `max_attempts`에 도달하거나 규칙의 평가 간격을 초과하면 중지합니다.

`initial_retry_delay`, `max_retry_delay`, `randomization_factor`로 재시도 동작을 사용자 지정할 수 있습니다.

#### `initial_retry_delay`

실패한 경보 평가를 재시도하기 전의 초기 지연입니다. 기본값은 `1s`입니다.

이 값은 지수 백오프의 시작점입니다.

#### `initialization_timeout`

`AlertNG` 서비스의 컨텍스트 기한을 설정할 수 있게 합니다. 기본 타임아웃은 30s입니다.

#### `max_retry_delay`

지수 백오프 중 재시도 사이의 최대 지연입니다. 기본값은 `4s`입니다.

재시도 지연이 `max_retry_delay`에 도달하면 이후의 모든 재시도는 이 지연을 사용합니다.

재시도가 예약된 평가와 겹치지 않게 하려면 `max_retry_delay`가 규칙의 평가 간격보다 작아야 합니다.

#### `randomization_factor`

지수 백오프 재시도의 무작위화 계수입니다. 기본값은 `0.1`입니다.

값은 `0`과 `1` 사이여야 합니다.

실제 재시도 지연은 다음 범위에서 무작위로 선택됩니다.

```
[current_delay*(1-randomization_factor), current_delay*(1+randomization_factor)]
```

#### `min_interval`

규칙 평가 사이에 강제할 최소 간격을 설정합니다. 기본값은 스케줄러 간격과 같은 `10s`입니다.
규칙의 간격이 이 값보다 작거나 스케줄러 간격(10s)의 배수가 아니면 조정됩니다.
값을 높이면 Grafana가 시간당 예약하는 평가가 줄어들어 리소스 관리에 도움이 될 수 있습니다.

간격 문자열은 부호가 있을 수 있는 십진수의 나열 뒤에 단위 접미사(ms, s, m, h, d)가 붙은 것입니다(예: 30s 또는 1m).

!!! note

    이 설정은 각 개별 규칙 빈도보다 우선합니다. 규칙 빈도가 이 값보다 낮으면 이 값이 적용됩니다.

<hr>

#### `rule_version_record_limit`

경보 규칙당 데이터베이스에 저장되는 경보 규칙 버전 수의 제한을 정의합니다.

기본값 `0`은 제한이 없다는 뜻입니다.

<hr>

#### `limit_email_to_org_members`

활성화하면 이메일 연락 지점의 수신인이 조직에 속한 사용자(비활성화된 사용자 포함)로 제한됩니다.
이 유효성 검사는 연락 지점을 만들거나 업데이트할 때만 적용되며, 알림을 보낼 때는 적용되지 않습니다.

이 플래그를 활성화해도 기존 연락 지점을 소급하여 검증하지는 않습니다.
이 설정을 활성화한 후 관리자는 모든 수신인이 조직 구성원인지 확인하기 위해 기존 연락 지점을 직접 점검해야 합니다.

기본값은 `false`입니다.

### `[unified_alerting.screenshots]`

스크린샷에 대한 자세한 내용은 [알림의 이미지](../../alerting/configure-notifications/template-notifications/images-in-notifications.md)를 참고하세요.

#### `capture`

알림에서 스크린샷을 활성화합니다.
이 옵션을 사용하려면 원격 HTTP 이미지 렌더링 서비스가 필요합니다.
자세한 내용은 [`[rendering]`](#rendering)을 참고하세요.

#### `capture_timeout`

스크린샷 캡처의 타임아웃입니다. 타임아웃 안에 스크린샷을 캡처할 수 없으면 스크린샷 없이 알림이 전송됩니다.
최대 기간은 30초입니다. 경보 규칙 평가에 배압이 걸리지 않도록 이 타임아웃은 모든 평가 그룹의 최소 간격보다 작아야 합니다.

#### `include_alert_history`

스크린샷에 경보 상태 기록 어노테이션을 포함합니다. 기본값은 `true`입니다.
경보 상태 기록 어노테이션을 가져오지 않으려면 이 옵션을 `false`로 설정합니다. 수동 어노테이션은 계속 포함됩니다.

#### `max_concurrent_screenshots`

동시에 찍을 수 있는 최대 스크린샷 수입니다. 이 옵션은 `concurrent_render_request_limit`과 다릅니다. `max_concurrent_screenshots`는 발생 중인 모든 경보에 대해 동시에 찍을 수 있는 스크린샷 수를 설정하는 반면, `concurrent_render_request_limit`은 모든 Grafana 서비스에 걸친 동시 스크린샷의 총수를 설정합니다.

#### `upload_external_image_storage`

스크린샷을 로컬 Grafana 서버나 Azure, S3, GCS 같은 원격 스토리지에 업로드합니다.
자세한 내용은 [`[external_image_storage]`](#external-image-store)를 참고하세요.
이 옵션이 false이면 스크린샷은 최대 `temp_data_lifetime` 동안 디스크에 보존됩니다.

<hr>

### `[unified_alerting.reserved_labels]`

Grafana 예약 레이블에 대한 자세한 내용은 [Grafana Alerting의 레이블](../../alerting/fundamentals/alert-rules/annotation-label.md)을 참고하세요

#### `disabled_labels`

Grafana Alerting 엔진이 추가하는 예약 레이블 중 비활성화할 레이블의 쉼표로 구분된 목록입니다.

예: `disabled_labels=grafana_folder`

<hr>

### `[unified_alerting.state_history]`

이 섹션은 Grafana Alerting이 경보 상태 기록을 쓰는 위치를 설정합니다. 전체 설정 과정과 예시는 [경보 상태 기록 설정하기](../../alerting/set-up/configure-alert-state-history/index.md)를 참고하세요.

#### `enabled `

경보 상태 기록의 저장을 활성화합니다. 기본값은 `true`입니다.

#### `backend `

경보 상태 기록을 저장하는 데 사용할 백엔드를 선택합니다. 지원되는 값: `loki`, `prometheus`, `annotations`, `multiple`.

#### `loki_remote_url `

`backend = loki`일 때(또는 `backend = multiple`이고 Loki가 기본/보조일 때) 사용되는 Loki 서버의 URL입니다.

#### `prometheus_target_datasource_uid `

`backend = prometheus`일 때(또는 `backend = multiple`이고 Prometheus가 보조일 때) 경보 상태 변경을 쓰는 데 사용되는 대상 Prometheus 데이터 소스의 UID입니다.

#### `prometheus_metric_name `

선택 사항입니다. 경보 상태 메트릭의 이름입니다. 기본값은 `GRAFANA_ALERTS`입니다.

#### `prometheus_write_timeout `

선택 사항입니다. 대상 데이터 소스에 경보 상태 데이터를 쓸 때의 타임아웃입니다. 기본값은 `10s`입니다.

#### `primary `

`backend = multiple`일 때만 사용됩니다. 기본 백엔드를 선택합니다(예: `loki`).

#### `secondaries `

`backend = multiple`일 때만 사용됩니다. 보조 백엔드의 쉼표로 구분된 목록입니다(예: `prometheus`).

<hr>

### `[unified_alerting.state_history.annotations]`

이 섹션은 경보 상태 기록 백엔드가 `annotations`로 설정된 경우([unified_alerting.state_history].backend 설정 참고) 경보 규칙을 평가하는 동안 자동으로 만들어지는 어노테이션의 보존을 제어합니다

#### `max_age`

경보 어노테이션을 저장하는 기간을 설정합니다. 기본값은 영구히 보관하는 0입니다. 이 설정은 기간으로 표현해야 합니다. 예: 6h(시간), 10d(일), 2w(주), 1M(월).

#### `max_annotations_to_keep`

Grafana가 저장하는 경보 어노테이션의 최대 수를 설정합니다. 기본값은 모든 경보 어노테이션을 보관하는 0입니다.

<hr>

### `[unified_alerting.prometheus_conversion]`

이 섹션은 Grafana 관리형 규칙으로 가져온 규칙에만 적용됩니다. 가져오기 과정에 대한 자세한 내용은 [데이터 소스 관리형 규칙을 Grafana 관리형 규칙으로 가져오기](../../alerting/alerting-rules/alerting-migration.md)를 참고하세요.

#### `rule_query_offset`

원래 규칙 그룹 설정에 `query_offset`이 정의되어 있지 않을 때 가져온 Grafana 관리형 규칙의 쿼리 오프셋을 설정합니다. 기본값은 `1m`입니다.

#### `default_datasource_uid`

Prometheus 규칙을 가져올 때 쿼리 실행에 사용할 기본 데이터 소스 UID를 설정합니다. 가져오는 동안 `X-Grafana-Alerting-Datasource-UID` 헤더가 제공되지 않으면 Grafana가 이 기본값을 사용합니다. 이 옵션을 설정하지 않으면 헤더가 필수가 됩니다. 기본값은 비어 있습니다.

#### `max_request_body_bytes`

Prometheus 변환 API POST 엔드포인트에 허용되는 최대 요청 본문 크기(바이트)를 설정합니다. 이 설정은 가져올 수 있는 규칙 그룹 및 Alertmanager 설정 페이로드의 크기를 제한합니다. 제한을 비활성화하려면 `0`으로 설정합니다. 기본값은 `52428800`(50MB)입니다.

<hr>

### `[recording_rules]`

#### `max_write_batch_size`

단일 기록 규칙 쓰기 요청의 최대 크기를 바이트 단위(레이블 이름과 값에서 추정)로 설정합니다. Grafana는 이보다 큰 페이로드를 여러 요청으로 나누어 병렬로 전송하므로, 실패하면 일부만 기록될 수 있습니다. 기본값 `0`은 분할을 비활성화합니다. 다른 값은 `65536`(64KiB) 이상이어야 합니다.

#### `max_write_concurrency`

분할된 기록 규칙 쓰기에서 동시에 전송 중일 수 있는 최대 요청 수를 설정합니다. `max_write_batch_size`를 설정하지 않으면 이 설정은 아무 효과가 없습니다. 기본값 `0`은 클라이언트 기본값을 사용합니다. 값은 `0`에서 `32` 사이여야 합니다.

#### `max_tracked_series`

모든 기록 규칙에 걸쳐 Grafana가 stale 마커를 위해 기억하는 최대 시리즈 수를 설정합니다. 제한에 도달한 후에도 Grafana는 모든 시리즈를 평가하고 기록하지만, 새 시리즈에는 stale 마커가 없으며 Grafana가 경고를 로그에 남깁니다. 시리즈 100만 개는 대략 1.2~1.5GiB의 메모리를 차지하며, 이는 추정치입니다. 이 제한은 모든 조직이 공유하며 선착순으로 적용됩니다. 제한을 없애려면 `0`으로 설정합니다. 기본값은 `1000000`입니다.

<hr>

### `[annotations]`

#### `cleanupjob_batchsize`

어노테이션 정리 작업의 배치 크기를 설정합니다. 이 설정은 대시보드, API, 경보 어노테이션에 사용됩니다.

#### `tags_length`

새로 추가되는 어노테이션에 허용되는 최대 태그 양을 강제합니다. 이 값은 500에서 4096(경계 포함) 사이일 수 있습니다. 기본값은 500입니다. 더 높은 값으로 설정하면 성능에 영향을 주므로 권장하지 않습니다.

### `[annotations.dashboard]`

대시보드 어노테이션이란 어노테이션이 만들어진 대시보드와 연결되어 있다는 뜻입니다.

#### `max_age`

대시보드 어노테이션을 저장하는 기간을 설정합니다. 기본값은 영구히 보관하는 0입니다.
이 설정은 기간으로 표현해야 합니다. 예: 6h(시간), 10d(일), 2w(주), 1M(월).

#### `max_annotations_to_keep`

Grafana가 저장하는 대시보드 어노테이션의 최대 수를 설정합니다. 기본값은 모든 대시보드 어노테이션을 보관하는 0입니다.

### `[annotations.api]`

API 어노테이션이란 대시보드와 연결하지 않고 API를 사용하여 만든 어노테이션이라는 뜻입니다.

#### `max_age`

Grafana가 API 어노테이션을 저장하는 기간을 설정합니다. 기본값은 영구히 보관하는 0입니다.
이 설정은 기간으로 표현해야 합니다. 예: 6h(시간), 10d(일), 2w(주), 1M(월).

#### `max_annotations_to_keep`

Grafana가 보관하는 API 어노테이션의 최대 수를 설정합니다. 기본값은 모든 API 어노테이션을 보관하는 0입니다.

### `[annotations.app_platform]`

`/apis/annotation.grafana.app`에서 제공되는 새 어노테이션 API를 설정합니다. 자세한 내용은 [어노테이션 HTTP API](../../developer-resources/api-reference/http-api/annotations.md)를 참고하세요.

#### `enabled`

새 어노테이션 API를 활성화하려면 `true`로 설정합니다. 기본값은 `false`입니다.

#### `max_age`

`time`이 이 기간보다 오래된 새 어노테이션을 거부합니다. 기본값은 검사를 비활성화하는 0입니다.
이 설정은 기간으로 표현해야 합니다. 예: 24h(시간), 720h(30일).

이 설정은 저장된 어노테이션을 삭제하지 않습니다. Grafana가 어노테이션을 저장하는 기간을 설정하려면 기존 `[annotations.dashboard]` 및 `[annotations.api]` 설정을 참고하세요.

<hr>

### `[explore]`

이 기능에 대한 자세한 내용은 [Explore](../../visualizations/explore/index.md)를 참고하세요.

#### `enabled`

Explore 섹션을 활성화하거나 비활성화합니다. 기본값은 `enabled`입니다.

#### `defaultTimeOffset`

시간 선택기에서 현재 시간을 기준으로 한 기본 시간 오프셋을 설정합니다. 기본값은 1시간입니다.
이 설정은 기간으로 표현해야 합니다. 예: 1h(시간), 1d(일), 1w(주), 1M(월).

#### `hide_logs_download`

Explore에서 로그를 다운로드하는 버튼을 표시하거나 숨깁니다. 기본값은 `false`이므로 버튼이 표시됩니다.

### `[help]`

도움말 섹션을 설정합니다.

#### `enabled`

도움말 섹션을 활성화하거나 비활성화합니다. 기본값은 `enabled`입니다.

### `[profile]`

프로필 섹션을 설정합니다.

#### `enabled`

프로필 섹션을 활성화하거나 비활성화합니다. 기본값은 `enabled`입니다.

### `[news]`

#### `news_feed_enabled`

뉴스 피드 섹션을 활성화합니다. 기본값은 `true`입니다

<hr>

### `[query]`

#### `concurrent_query_limit`

혼합 데이터 소스 패널에서 동시에 실행할 수 있는 쿼리 수를 설정합니다. 기본값은 CPU 수입니다.

### `[query_history]`

Explore의 쿼리 기록을 설정합니다.

#### `enabled`

쿼리 기록을 활성화하거나 비활성화합니다. 기본값은 `enabled`입니다.

<hr>

### `[short_links]`

짧은 링크 기능과 관련된 설정을 지정합니다.

#### `expire_time`

한 번도 접근하지 않은 짧은 링크는 만료되었거나 오래된 것으로 간주되어 정리 작업에서 삭제될 수 있습니다.
만료 시간을 일 단위로 설정합니다.
기본값은 `-1`일(만료되지 않음)입니다.
최댓값은 `365`일입니다.

최댓값보다 큰 설정은 대신 `365` 값을 사용합니다.
`-1`과 같은 음수 값은 만료를 비활성화합니다.

<hr>

### `[metrics]`

자세한 안내는 [내부 Grafana 메트릭](../set-up-grafana-monitoring.md)을 참고하세요.

#### `enabled`

메트릭 보고를 활성화합니다. 기본값은 true입니다. HTTP API `<URL>/metrics`를 통해 사용할 수 있습니다.

#### `interval_seconds`

외부 TSDB로 메트릭을 보낼 때의 플러시/쓰기 간격입니다. 기본값은 `10`입니다.

#### `disable_total_stats`

`true`로 설정하면 총계 통계 생성(`stat_totals_*` 메트릭)이 비활성화됩니다. 기본값은 `false`입니다.

#### `total_stats_collector_interval_seconds`

총계 통계 수집기의 간격을 설정합니다. 기본값은 1800초(30분)입니다.

#### `basic_auth_username and basic_auth_password`

둘 다 설정하면 메트릭 엔드포인트에 접근하는 데 기본 인증이 필요합니다.

<hr>

### `[metrics.environment_info]`

`grafana_environment_info` 메트릭에 차원을 추가하여 Grafana 인스턴스에 대한 더 많은 정보를 노출할 수 있습니다.

```
; exampleLabel1 = exampleValue1
; exampleLabel2 = exampleValue2
```

### `[metrics.graphite]`

내부 Grafana 메트릭을 Graphite로 보내려면 이 옵션을 사용합니다.

#### `address`

주소를 설정하면 활성화됩니다. 형식은 `<Hostname or ip>`:port입니다.

#### `prefix`

Graphite 메트릭 접두사입니다. 기본값은 `prod.grafana.%(instance_name)s.`입니다

<hr>

### `[grafana_net]`

권장되는 설정 이름인 [`[grafana_com]`](#grafana-com) 설정을 참고하세요.
`[grafana_net]` 설정은 여전히 허용되며 `[grafana_com]` 설정으로 해석됩니다.

<hr>

### `[grafana_com]`

#### `url`

기본값은 https://grafana.com 입니다.
Grafana Cloud의 기본 인증 ID 공급자입니다.

#### `proxy_token`

기본값은 비어 있습니다.
플러그인 카탈로그 탐색과 `grafana-cli`를 통한 플러그인 설치를 위한 전용 API 토큰입니다. `dedicatedGrafanaComProxyAPIToken` [기능 토글](#feature_toggles)을 활성화해야 합니다.

환경 변수 `GF_GRAFANA_COM_PROXY_TOKEN`으로 설정합니다.

<hr>

### `[tracing.jaeger]`

!!! warning

    이 섹션은 사용 중단되었으며 Grafana 14에서 제거됩니다.
    대신 [`[tracing.opentelemetry.otlp]`](#tracingopentelemetryotlp)를 사용하여 트레이스를 보내세요.
    Jaeger는 OTLP를 기본적으로 지원하므로 `address`를 Jaeger 수집기의 OTLP gRPC 포트(기본값 `4317`)로 설정합니다.
    [`[tracing.opentelemetry]`](#tracingopentelemetry)에서 `sampler_type`, `sampler_param`, `sampling_server_url`을 설정하고, `always_included_tag` 대신 해당 섹션의 `custom_attributes`를 사용하세요.

분산 추적을 위해 Grafana에서 Jaeger 클라이언트를 설정합니다.

표준 `JAEGER_*` 환경 변수를 사용하여 Jaeger를 설정할 수도 있습니다.
전체 목록은 [환경 변수를 통한 추적 설정](https://www.jaegertracing.io/docs/1.16/client-features/#tracer-configuration-via-environment-variables)의 표를 참고하세요.
환경 변수는 여기에 제공된 설정을 재정의합니다.

#### `address`

스팬을 보고할 host:port 대상입니다. (예: `localhost:6831`)

환경 변수 `JAEGER_AGENT_HOST`와 `JAEGER_AGENT_PORT`로 설정할 수 있습니다.

#### `always_included_tag`

`tag1:value1,tag2:value2`와 같이 모든 새 스팬에 포함할 태그의 쉼표로 구분된 목록입니다.

환경 변수 `JAEGER_TAGS`로 설정할 수 있습니다(환경 변수에서는 `:` 대신 `=`를 사용).

#### `sampler_type`

기본값은 `const`입니다.

샘플러의 유형을 `const`, `probabilistic`, `ratelimiting`, `remote` 중에서 지정합니다.

다양한 추적 유형에 대한 자세한 내용은 https://www.jaegertracing.io/docs/1.16/sampling/#client-sampling-configuration 을 참고하세요.

환경 변수 `JAEGER_SAMPLER_TYPE`으로 설정할 수 있습니다.

*이 설정을 재정의하려면 `tracing.opentelemetry` 섹션에 `sampler_type`을 입력하세요.*

#### `sampler_param`

기본값은 `1`입니다.

샘플러 설정 매개변수입니다. `sampler_type`의 값에 따라 `0`, `1` 또는 그 사이의 소수 값일 수 있습니다.

- `const` 샘플러의 경우 `0` 또는 `1`이며, 각각 항상 `false`/`true`를 뜻합니다
- `probabilistic` 샘플러의 경우 `0`과 `1.0` 사이의 확률입니다
- `rateLimiting` 샘플러의 경우 초당 스팬 수입니다
- `remote` 샘플러의 경우 인수가 `probabilistic`과 같으며, 원격에서 실제 값을 받기 전의 초기 샘플링 비율을 나타냅니다.

환경 변수 `JAEGER_SAMPLER_PARAM`으로 설정할 수 있습니다.

`tracing.opentelemetry` 섹션에서 `sampler_param`을 설정하면 이 설정이 재정의됩니다.

#### `sampling_server_url`

`sampling_server_url`은 샘플링 전략을 제공하는 샘플링 관리자의 URL입니다.

`tracing.opentelemetry` 섹션에서 `sampling_server_url`을 설정하면 이 설정이 재정의됩니다.

#### `zipkin_propagation`

기본값은 `false`입니다.

(`x-b3-` HTTP 헤더가 있는) Zipkin 스팬 전파 형식을 사용할지 제어합니다. 기본적으로 Jaeger 형식이 사용됩니다.

환경 변수와 값 `JAEGER_PROPAGATION=b3`로 설정할 수 있습니다.

#### `disable_shared_zipkin_spans`

기본값은 `false`입니다.

`true`로 설정하면 공유 RPC 스팬이 꺼집니다. 인프라의 다른 곳에서 Zipkin을 사용할 때는 이 기능을 사용 가능한 상태로 두는 것이 가장 일반적인 설정입니다.

<hr>

### `[tracing.opentelemetry]`

OpenTelemetry 공급자 간에 공유되는 일반 매개변수를 설정합니다.

#### `custom_attributes`

`key1:value1,key2:value2`와 같이 모든 새 스팬에 포함할 어트리뷰트의 쉼표로 구분된 목록입니다.

환경 변수 `OTEL_RESOURCE_ATTRIBUTES`로 설정하거나 재정의할 수 있습니다(환경 변수에서는 `:` 대신 `=`를 사용). 서비스 이름은 어트리뷰트나 환경 변수 `OTEL_SERVICE_NAME`으로 설정하거나 재정의할 수 있습니다.

#### `sampler_type`

기본값은 `const`입니다.

샘플러의 유형을 `const`, `probabilistic`, `ratelimiting`, `remote` 중에서 지정합니다.

#### `sampler_param`

기본값은 `1`입니다.

`sampler_type`의 값에 따라 샘플러 설정 매개변수는 `0`, `1` 또는 `0`과 `1` 사이의 소수 값일 수 있습니다.

- `const` 샘플러의 경우 샘플링하지 않으려면 `0`을, 항상 샘플링하려면 `1`을 사용합니다
- `probabilistic` 샘플러의 경우 `0.0`과 `1.0` 사이의 소수 값을 사용할 수 있습니다
- `rateLimiting` 샘플러의 경우 초당 스팬 수를 입력합니다
- `remote` 샘플러의 경우 `0.0`과 `1.0` 사이의 소수 값을 사용하여
    샘플링 서버에서 첫 업데이트를 받기 전에 사용할
    초기 샘플링 비율을 지정합니다

#### `sampling_server_url`

`sampler_type`이 `remote`일 때 샘플링 서버의 URL을 지정합니다. 모든 추적 공급자가 사용할 수 있습니다.

`jaeger-agent`, `jaeger-collector`, `opentelemetry-collector-contrib`, [Grafana Alloy](https://grafana.com/oss/alloy-opentelemetry-collector/)와 같이 Jaeger 원격 샘플링 API를 지원하는 샘플링 서버를 사용하세요.

<hr>

### `[tracing.opentelemetry.jaeger]`

!!! warning

    이 섹션은 사용 중단되었으며 Grafana 14에서 제거됩니다.
    대신 [`[tracing.opentelemetry.otlp]`](#tracingopentelemetryotlp)를 사용하세요.
    Jaeger는 OTLP를 기본적으로 지원하므로 `address`를 Jaeger 수집기의 OTLP gRPC 포트(기본값 `4317`)로 설정합니다.

분산 추적을 위해 Jaeger 클라이언트로 Grafana를 설정합니다.

#### `address`

스팬을 보고할 `<HOST>:<PORT>` 대상입니다. 예: `localhost:14268/api/traces`.

#### `propagation`

전파 설정은 텍스트 맵 전파 형식을 지정합니다. `jaeger`와 `w3c` 값이 지원됩니다. 여러 형식을 지정하려면 값 사이에 쉼표(`,`)를 추가합니다(예: `"jaeger,w3c"`). 기본값은 `w3c`입니다.

!!! note

    `jaeger` 값은 사용 중단되었으며 Grafana 14에서 제거됩니다. `w3c`를 사용하세요.

<hr>

### `[tracing.opentelemetry.otlp]`

분산 추적을 위해 OTLP 클라이언트로 Grafana를 설정합니다.

#### `address`

스팬을 보고할 `<HOST>:<PORT>` 대상입니다. 예: `localhost:4317`.

#### `propagation`

전파 설정은 텍스트 맵 전파 형식을 지정합니다. `jaeger`와 `w3c` 값이 지원됩니다. 여러 형식을 지정하려면 값 사이에 쉼표(`,`)를 추가합니다(예: `"jaeger,w3c"`). 기본값은 `w3c`입니다.

!!! note

    `jaeger` 값은 사용 중단되었으며 Grafana 14에서 제거됩니다. `w3c`를 사용하세요.

#### `insecure`

비보안 통신 설정을 전환하며, 기본값은 `true`입니다.
`false`로 설정하면 OTLP 클라이언트가 기본 시스템 인증서 풀과 함께 TLS 자격 증명을 사용하여 통신합니다.

<hr>

### `[tracing.opentelemetry.file]`

Grafana는 수집기나 추적 백엔드를 실행하지 않고도 자체 분산 트레이스를 OpenTelemetry Protocol(OTLP) JSON 형식으로 로컬 파일에 캡처할 수 있습니다.
파일이 크기 제한에 도달하거나 캡처 기간이 지나면(둘 중 먼저 발생하는 시점에) 캡처가 중지됩니다.
이 익스포터는 지원용으로 사용하세요. 익스포터를 켜고, 문제를 재현한 다음, 파일을 수집하여 공유하면 됩니다.

#### `path`

캡처 파일의 경로입니다(예: `/var/lib/grafana/traces/capture.json`). 이 옵션을 설정하면 파일 익스포터가 켜집니다. 상위 디렉터리가 이미 존재하고 Grafana가 쓸 수 있어야 합니다. 기본값은 비어 있으며, 이 경우 익스포터가 꺼집니다.

#### `max_file_size_bytes`

캡처 파일의 최대 크기(바이트)입니다. 기본값은 `104857600`(100MiB)입니다. 값은 `0`보다 커야 합니다.

#### `capture_duration`

Grafana가 시작된 후 트레이스를 캡처하는 시간이며, `10m`과 같은 기간으로 표현합니다. 기본값은 `10m`입니다. 값은 `0`보다 커야 합니다.

<hr>

### `[external_image_storage]`

이 옵션들은 Slack이나 이메일 메시지 같은 서비스에서 공유할 수 있도록 이미지를 공개하는 방법을 제어합니다.

#### `provider`

옵션은 `s3`, `webdav`, `gcs`, `azure_blob`, `local`입니다.
비워 두면 Grafana는 업로드 작업을 무시합니다.

<hr>

### `[external_image_storage.s3]`

#### `endpoint`

기본적으로 생성되는 S3 엔드포인트를 재정의하는 선택적 엔드포인트 URL(호스트 이름 또는 정규화된 URI)입니다. 기본값을 유지하려면 비워 두세요. 엔드포인트를 지정하더라도 `region` 값은 제공해야 합니다.

#### `path_style_access`

S3 요청에서 가능한 경우 가상 호스팅 버킷 주소 지정을 사용하는 기본 방식(`http://<BUCKET>.s3.amazonaws.com/<KEY>`) 대신 `http://s3.amazonaws.com/<BUCKET>/<KEY>`를 사용하는 경로 방식 주소 지정을 강제하려면 true로 설정합니다.

!!! note

    이 옵션은 Amazon S3 서비스 전용입니다.

#### `bucket_url`

(하위 호환성을 위한 것으로, 버킷이나 리전이 설정되지 않은 경우에만 작동)
S3의 버킷 URL입니다. AWS 리전은 URL 안에 지정할 수 있으며, 그렇지 않으면 기본값은 'us-east-1'입니다. 예를 들면 다음과 같습니다.

- http://grafana.s3.amazonaws.com/
- https://grafana.s3-ap-southeast-2.amazonaws.com/

#### `bucket`

S3의 버킷 이름입니다. 예: `grafana.snapshot`.

#### `region`

S3의 리전 이름입니다. 예: `us-east-1` 또는 `cn-north-1.

#### `path`

버킷 안의 선택적 추가 경로이며, 만료 정책을 적용하는 데 유용합니다.

#### `access_key`

액세스 키입니다. 예: AAAAAAAAAAAAAAAAAAAA.

액세스 키에는 's3:PutObject' 및 's3:PutObjectAcl' 작업을 위한 S3 버킷 권한이 필요합니다.

#### `secret_key`

비밀 키입니다. 예: AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA.

#### `enable_presigned_urls`

공개적으로 읽을 수 있는 객체를 요구하는 대신 업로드된 이미지의 사전 서명된 URL을 생성합니다. 활성화하면 객체가 ACL 헤더 없이 업로드되므로 `ObjectOwnership`이 `BucketOwnerEnforced`로 설정된(ACL 비활성화) S3 버킷과 호환됩니다. 기본값은 `false`입니다.

#### `presigned_url_expiration`

사전 서명된 URL이 유효한 기간입니다. Go 기간 형식을 사용합니다(예: 7일은 `168h`, 6시간은 `6h`). 기본값은 `168h`(7일)입니다.

!!! note

    최대 만료 기간은 AWS 자격 증명 유형에 따라 다릅니다. IAM 사용자 자격 증명은 최대 7일을 지원하고, IAM 역할 또는 STS 자격 증명은 세션 기간(일반적으로 1~12시간)으로 제한되며, 인스턴스 프로필 자격 증명은 6시간으로 제한됩니다.

<hr>

### `[external_image_storage.webdav]`

#### `url`

Grafana가 이미지와 함께 PUT 요청을 보내는 URL입니다.

#### `username`

기본 인증 사용자 이름입니다.

#### `password`

기본 인증 비밀번호입니다.

#### `public_url`

알림에서 사용자에게 보낼 선택적 URL입니다. 문자열에 `{{file}}` 시퀀스가 포함되어 있으면 업로드된 파일 이름으로 대체됩니다.
그렇지 않으면 쿼리 문자열은 그대로 두고 URL의 경로 부분에 파일 이름이 덧붙습니다.

<hr>

### `[external_image_storage.gcs]`

#### `key_file`

인증 및 권한 부여를 위해 Google 서비스 계정과 연결된 JSON 키 파일의 선택적 경로입니다. 값을 제공하지 않으면 [애플리케이션 기본 자격 증명](https://cloud.google.com/docs/authentication/production#finding_credentials_automatically)을 사용하려고 시도합니다.
서비스 계정 키는 https://console.developers.google.com/permissions/serviceaccounts 에서 만들고 다운로드할 수 있습니다.

서비스 계정에는 "Storage Object Writer" 역할이 있어야 합니다. 버킷의 접근 제어 모델은 "Set object-level and bucket-level permissions"여야 합니다.
서명된 URL이 활성화되지 않은 경우 Grafana는 이미지를 공개적으로 읽을 수 있게 만듭니다.

#### `bucket`

Google Cloud Storage의 버킷 이름입니다.

#### `path`

버킷 안의 선택적 추가 경로입니다.

#### `enable_signed_urls`

true로 설정하면 Grafana가 Google Cloud Storage에 업로드된 이미지의 [서명된 URL](https://cloud.google.com/storage/docs/access-control/signed-urls)을 만듭니다.

#### `signed_url_expiration`

서명된 URL의 만료 기간을 설정하며, 기본값은 7일입니다.

### `[external_image_storage.azure_blob]`

#### `account_name`

스토리지 계정 이름입니다.

#### `account_key`

스토리지 계정 키입니다

#### `container_name`

무작위 이름으로 "Blob" 이미지를 저장할 컨테이너 이름입니다. 미리 Blob 컨테이너를 만들어 두어야 합니다. 공개 컨테이너만 지원됩니다.

#### `sas_token_expiration_days`

SAS 토큰의 유효 일수입니다. 지정하면 이미지 URL에 SAS 토큰이 첨부됩니다.
비공개 컨테이너에 이미지를 저장할 수 있게 합니다.

<hr>

### `[external_image_storage.local]`

이 옵션에는 설정이 필요하지 않습니다.

<hr>

### `[rendering]`

원격 HTTP 이미지 렌더링 서비스를 설정하는 옵션입니다(예: https://github.com/grafana/grafana-image-renderer 사용).

##### `renderer_token`

렌더러로 전송되어 렌더러가 검증하는 인증 토큰입니다.
렌더러는 렌더러에 설정된 것과 일치하는 인증 토큰이 없는 모든 요청을 거부합니다.

#### `server_url`

Grafana가 외부 서비스에 대한 HTTP 요청을 사용하여 패널과 대시보드를 PNG 이미지로 렌더링하는 데 사용할 수 있는 원격 HTTP 이미지 렌더러 서비스의 URL입니다(예: `http://localhost:8081/render`).

#### `callback_url`

원격 HTTP 이미지 렌더러 서비스가 Grafana 서버와 다른 서버에서 실행된다면 이 값을 Grafana에 도달할 수 있는 URL로 설정해야 할 수 있습니다(예: http://grafana.domain/).

`callback_url`은 SSL / HTTPS를 지원하는 플러그인으로 실행되는 이미지 렌더러의 사용을 지원하도록 설정할 수도 있습니다. 예: https://localhost:3000/.

#### `concurrent_render_request_limit`

동시 렌더링 요청 제한은 /render HTTP 엔드포인트를 사용할 때 적용됩니다. 많은 이미지를 동시에 렌더링하면 서버에 과부하가 걸릴 수 있으며, 이 설정은 일정한 수의 동시 요청만 허용하여 이를 방지하는 데 도움이 됩니다. 기본값은 `30`입니다.

#### `ca_cert_file_path`

Image Renderer 서버의 PEM 인코딩 CA 인증서 파일의 경로입니다.

#### `default_image_width`

렌더링된 이미지의 너비를 설정합니다. 기본 너비는 `1000`입니다.

#### `default_image_height`

렌더링된 이미지의 높이를 설정합니다. 기본 높이는 `500`입니다.

#### `default_image_scale`

렌더링된 이미지의 배율을 설정합니다. 기본 배율은 `1`입니다.

### `[panels]`

#### `enable_alpha`

아직 일반적으로 사용할 준비가 되지 않은 알파 패널을 테스트하려면 `true`로 설정합니다. 기본값은 `false`입니다.

#### `disable_sanitize_html`

!!! note

    이 설정은 Grafana Cloud 인스턴스에서 사용할 수 없습니다.

true로 설정하면 Grafana가 텍스트 패널에서 script 태그를 허용합니다.
XSS 취약점이 생기므로 권장하지 않습니다.
기본값은 `false`입니다.

### `[plugins]`

#### `enable_alpha`

아직 일반적으로 사용할 준비가 되지 않은 알파 플러그인을 테스트하려면 `true`로 설정합니다. 기본값은 `false`입니다.

#### `enable_local_plugin_auth`

외부 플러그인 토큰 서명자가 설정되지 않은 경우 Grafana가 시작하는 백엔드 플러그인의 액세스 토큰에 서명하지 않게 하려면 `false`로 설정합니다.
기본값은 `true`입니다.
로컬 서명에는 기본적으로 꺼져 있는 `appplugins.loadAppManifest` 기능 토글도 필요합니다.

로컬 서명을 사용하면 Grafana는 각 플러그인 프로세스에 Grafana의 요청을 검증하는 공개 키를 전달하고, 앱 매니페스트가 있는 앱 플러그인에 Grafana API를 호출할 자격 증명을 제공합니다.
이 값을 `false`로 설정하면 플러그인은 둘 다 받지 못하며, Grafana API는 로컬에서 서명된 플러그인 토큰을 허용하지 않습니다.
그러면 요청을 검증하는 플러그인은 로컬 개발을 위해 인증을 건너뛰지 않는 한 Grafana의 요청을 거부합니다.

#### `local_api_url`

이 Grafana 프로세스가 시작한 앱 플러그인이 Grafana API를 호출하고 그에 대한 액세스 토큰을 얻는 데 사용하는 URL입니다.
Grafana는 외부 플러그인 토큰 서명자가 설정되지 않은 경우에만 이 설정을 사용합니다.
즉, `[plugins]`에 `v3_cap_token`과 `v3_token_exchange_url`이 모두 설정되지 않았고, `[auth.extended_jwt]`에 `jwks_url`이 설정되지 않았으며, `GRAFANA_JWKS`와 `GRAFANA_JWKS_URL` 환경 변수가 모두 설정되지 않은 경우입니다.
기본값은 비어 있습니다.

비어 있으면 Grafana는 `[server]` 설정에서 `http://127.0.0.1:3000`과 같은 루프백 URL을 도출합니다.
이 방식은 `protocol`이 `http`이고, `http_addr`이 비어 있거나 루프백 주소이거나 모든 인터페이스이며, `http_port`가 고정 포트일 때 작동합니다.
`serve_from_sub_path`가 `true`이면 URL에 `root_url`의 하위 경로가 포함됩니다.

HTTPS로 서비스하거나, 소켓 또는 특정 주소에서 수신 대기하거나, `enforce_domain`이 활성화된 경우처럼 Grafana가 URL을 도출할 수 없을 때 `local_api_url`을 설정합니다.
각 Grafana 프로세스가 자체 토큰에 서명하므로 URL은 로드 밸런서가 아니라 이 Grafana 프로세스에 직접 도달해야 합니다.
포트와 하위 경로(있는 경우)를 포함하세요.

다음 예시는 내부 호스트 이름에서 HTTPS로 서비스하는 Grafana 프로세스의 URL을 설정합니다.

```ini
[plugins]
local_api_url = https://<GRAFANA_HOST>:8443/grafana
```

_`<GRAFANA_HOST>`_ 자리에 이 Grafana 프로세스로 확인되고 TLS 인증서와 일치하는 호스트 이름을 넣습니다.
`enforce_domain`이 활성화되어 있으면 호스트가 `[server] domain`과 일치해야 합니다.

`local_api_url`이 유효하지 않으면 Grafana가 시작되지 않습니다.
비어 있고 Grafana가 URL을 도출할 수 없으면 Grafana는 경고를 로그에 남기고 앱 플러그인은 API를 호출할 수 없습니다.
`[auth.extended_jwt] audiences`에 기본적으로 포함되어 있는 `grafana`가 빠져 있는 경우에도 마찬가지입니다.
Grafana는 여전히 플러그인에 대한 자체 요청을 인증합니다.

#### `allow_loading_unsigned_plugins`

서명되지 않았더라도 로드할 플러그인을 식별하는 플러그인 식별자의 쉼표로 구분된 목록을 입력합니다. 서명이 수정된 플러그인은 절대 로드되지 않습니다.

이 옵션은 사용하지 *않는 것*이 좋습니다. 자세한 내용은 [플러그인 서명](../../administration/plugin-management/index.md#plugin-signatures)을 참고하세요.

#### `plugin_admin_enabled`

Grafana 관리자만 사용할 수 있으며, Grafana UI에서 직접 플러그인을 설치, 제거, 업데이트할 수 있게 합니다.
기본적으로 `true`로 설정되어 있습니다.
`false`로 설정하면 컨트롤이 숨겨집니다.

자세한 내용은 [플러그인 카탈로그](../../administration/plugin-management/index.md#access-the-plugin-catalog)를 참고하세요.

#### `plugin_admin_external_manage_enabled`

플러그인의 외부 관리를 활성화하려면 `true`로 설정합니다. 기본값은 `false`입니다. Grafana Cloud 사용자에게만 해당합니다.

#### `plugin_catalog_url`

Enterprise 플러그인의 사용자 지정 설치/자세히 알아보기 URL입니다. 기본값은 https://grafana.com/grafana/plugins/ 입니다.

#### `plugin_catalog_hidden_plugins`

플러그인 카탈로그에서 숨길 플러그인 식별자의 쉼표로 구분된 목록을 입력합니다.

#### `public_key_retrieval_disabled`

플러그인 서명을 검증하기 위한 공개 키의 다운로드를 비활성화합니다.
기본값은 `false`입니다.
비활성화하면 하드 코딩된 공개 키를 사용합니다.

#### `public_key_retrieval_on_startup`

시작할 때 플러그인 서명을 검증하기 위한 공개 키를 강제로 다운로드합니다.
기본값은 `false`입니다.
비활성화하면 공개 키를 10일마다 가져옵니다.
효과가 있으려면 `public_key_retrieval_disabled`가 `false`여야 합니다.

#### `disable_plugins`

로드하지 않을 플러그인 식별자(코어 플러그인 포함)의 쉼표로 구분된 목록을 입력합니다.
이러한 플러그인은 카탈로그에서 숨겨집니다.

#### `preinstall`

Grafana 카탈로그를 소스로 사용하여 시작할 때 설치할 플러그인 식별자의 쉼표로 구분된 목록을 입력합니다.
미리 설치된 플러그인은 Grafana 사용자 인터페이스에서 제거할 수 없으며, 먼저 이 목록에서 제거해야 합니다.

플러그인은 백그라운드 프로세스로 비동기 설치됩니다.
따라서 Grafana는 더 빠르게 시작되지만 플러그인을 즉시 사용하지 못할 수 있습니다.

플러그인을 특정 버전으로 고정하려면 `plugin_id@version` 형식을 사용합니다(예: `grafana-piechart-panel@1.6.0`). 버전을 지정하지 않으면 최신 버전이 설치됩니다. 시작할 때 Grafana 플러그인 카탈로그에 새 버전이 있으면 *플러그인이 자동으로* 최신 버전으로 *업데이트됩니다*(새 메이저 버전 제외).

사용자 지정 URL을 사용하여 플러그인을 다운로드하려면 `plugin_id@version@url` 형식을 사용합니다(예: `grafana-piechart-panel@1.6.0@https://example.com/grafana-piechart-panel-1.6.0.zip`).

기본적으로 Grafana는 시작할 때 몇 가지 추천 플러그인을 설치합니다. 기본적으로 미리 설치되는 플러그인 목록은 [pkg/setting/setting_plugins.go:35](https://github.com/grafana/grafana/blob/main/pkg/setting/setting_plugins.go#L35-L40)를 참고하세요.

#### `preinstall_sync`

Grafana 카탈로그를 소스로 사용하여 시작할 때 설치할 플러그인 식별자의 쉼표로 구분된 목록을 입력합니다.
`preinstall`과 같지만 플러그인을 동기적으로 설치합니다.

이러한 플러그인은 Grafana가 시작되기 전에 설치됩니다. 프로비저닝과 함께 사용할 때 유용합니다.

#### `preinstall_disabled`

이 옵션은 미리 설치되는 모든 플러그인을 비활성화합니다. 기본값은 `false`입니다. 특정 플러그인이 미리 설치되지 않게 하려면 `disable_plugins` 옵션을 사용하세요.

#### `preinstall_auto_update`

시작할 때 미리 설치된 플러그인의 자동 업데이트를 활성화합니다.
활성화하면 고정된 버전이 없는 미리 설치된 플러그인이 Grafana가 시작될 때 최신 버전으로 자동 업데이트됩니다.

기본값은 `true`입니다.

특정 플러그인의 자동 업데이트를 방지하려면 `preinstall` 설정에서 `plugin_id@version` 형식을 사용하여 특정 버전으로 고정하세요.

<hr>

### `[plugins_marketplace]`

#### `license_directory`

플러그인의 Marketplace 라이선스 파일이 있는 디렉터리입니다. 각 파일의 이름을 `license-<PLUGIN_ID>.jwt`로 지정합니다.
기본값은 기본 Enterprise `license.jwt` 파일과 같은 위치인 Grafana 데이터 경로입니다.

#### `renewal_enabled`

Grafana Enterprise와 Grafana Pro에서 사용할 수 있습니다.

저장된 Marketplace 플러그인 라이선스의 주기적 갱신을 제어합니다. 기본값은 `true`입니다.

자동 갱신 네트워크 요청을 비활성화하려면 이 옵션을 `false`로 설정합니다.

<hr>

### `[live]`

#### `max_connections`

`max_connections` 옵션은 Grafana 서버 인스턴스당 Grafana Live 웹소켓 엔드포인트에 대한 최대 연결 수를 지정합니다. 기본값은 `100`입니다.

기본값보다 높은 수를 지정하면 운영 체제와 인프라를 조정해야 할 수 있으므로 [Grafana Live 설정 문서](../set-up-grafana-live.md)를 참고하세요.

0은 Grafana Live를 비활성화하고, -1은 무제한 연결을 뜻합니다.

#### `allowed_origins`

`allowed_origins` 옵션은 Grafana Live가 허용하는 추가 출처(웹소켓 연결을 맺을 때 HTTP Upgrade 요청의 `Origin` 헤더)의 쉼표로 구분된 목록입니다.

설정하지 않으면(기본값) 출처를 [root_url](#root_url)과 비교하며, 대부분의 시나리오에는 이것으로 충분합니다.

출처 패턴은 와일드카드 기호 "\*"를 지원합니다.

예를 들면 다음과 같습니다.

```ini
[live]
allowed_origins = "https://*.example.com"
```

#### `ha_engine`

**실험적**

Grafana Live의 고가용성(HA) 엔진 이름입니다. 기본적으로 설정되어 있지 않습니다. 가능한 유일한 값은 `redis`입니다.

자세한 내용은 [Grafana Live HA 구성 설정하기](../set-up-grafana-live.md#configure-grafana-live-ha-setup)를 참고하세요.

#### `ha_engine_address`

**실험적**

선택한 고가용성(HA) Live 엔진의 주소입니다. Redis의 경우 `host:port` 문자열이거나 `redis://` 또는 `rediss://` 연결 URL입니다. 예:

```ini
[live]
ha_engine = redis
ha_engine_address: redis-headless.grafana.svc.cluster.local:6379
ha_engine_password: $__file{/your/redis/password/secret/mount}
```

TLS를 통해 Redis에 연결하려면 `rediss://` 스킴을 사용합니다. 연결 URL에는 자격 증명과 데이터베이스 번호도 담을 수 있습니다. URL에 설정한 비밀번호(명시적으로 비어 있는 비밀번호 포함)가 우선하며, `ha_engine_password`는 URL에 비밀번호가 설정되지 않은 경우에 적용됩니다. 예:

```ini
[live]
ha_engine = redis
ha_engine_address = rediss://redis.example.com:6380
```

<hr>

### `[provisioning]`

#### `allowed_targets`

저장소가 제어할 수 있는 대상의 쉼표로 구분된 목록입니다. 기본값은 `folder`입니다. 저장소가 Grafana 인스턴스 안의 폴더만 제어하게 하려면 `folder`를 사용합니다. 저장소가 전체 Grafana 인스턴스를 제어하게 하려면 `instance`를 사용합니다.

#### `allow_image_rendering`

대시보드 미리 보기에 이미지 렌더링을 허용할지 여부입니다. 이미지 렌더링 서비스가 설정되어 있어야 합니다. 기본값은 `true`입니다.

#### `allow_insecure`

토큰이 설정된 상태에서 `http://` 저장소 URL을 허용할지 여부입니다. 허용하면 모든 Git 작업에서 토큰이 평문으로 전송되므로 기본적으로 거부됩니다. 로컬 및 개발 용도로만 사용하도록 만들어졌습니다. `app_mode = development`일 때도 암시적으로 허용됩니다. 기본값은 `false`입니다.

`gitOAuth` 연결에서 `http://` 권한 부여 및 토큰 엔드포인트도 허용하며, 이 경우 OAuth 클라이언트 비밀과 토큰이 평문으로 전송됩니다.

#### `allowed_git_urls`

공개 주소는 항상 허용되지만, 서버 측 요청 위조(SSRF)를 방지하기 위해 루프백, 사설(RFC 1918), 링크 로컬 또는 지정되지 않은 주소로 확인되는 저장소 URL은 기본적으로 거부됩니다.

온프레미스 GitHub Enterprise 호스트처럼 내부 또는 자체 호스팅 Git 서버를 허용하려면 여기에 항목을 추가합니다. 각 항목은 호스트 이름, `host:port`, 전체 URL(호스트만 사용됨), 리터럴 IP 주소 또는 CIDR 범위일 수 있습니다.

이 필드는 기본적으로 비어 있습니다.

#### `bootstrap_path`

Grafana가 시작할 때 로컬 저장소로 등록하는 디렉터리입니다. 따라서 이곳에 마운트하는 파일로 인스턴스 자체의 저장소와 연결을 선언할 수 있습니다. 시작할 때 프로비저닝하려면 저장소, 연결, 대시보드, 폴더를 이 디렉터리에 추가하세요.

이 저장소의 설정은 이 설정에서 비롯되므로 편집할 수 없지만, 저장소가 프로비저닝하는 리소스는 편집할 수 있습니다. 이 설정에는 `local` 저장소 유형이 필요하며, `instance` 동기화 대상은 사용할 수 없습니다.

값은 로컬 저장소가 읽을 수 있는 경로여야 합니다. 경로에 상위 이동(`..`)이나 숨겨진 구성 요소가 있거나 경로가 파일 시스템 루트이면 Grafana가 시작되지 않습니다.

이 설정을 비우면 이전 실행에서 등록한 저장소와 그 저장소가 프로비저닝한 모든 항목이 삭제됩니다.

이 필드는 기본적으로 비어 있습니다.

#### `min_sync_interval`

저장소에 설정할 수 있는 최소 동기화 간격입니다. 웹훅으로 전파되지 않은 저장소의 변경 사항을 컨트롤러가 얼마나 자주 확인하는지 나타냅니다. 최솟값은 `10s`입니다. 기본값은 `10s`입니다.

#### `repository_types`

`|`로 구분된 활성화된 저장소 유형 목록입니다. 비어 있으면 각 하위 시스템이 기본값을 적용합니다.

지원되는 유형: `local`, `git`, `github`. Grafana Enterprise는 `bitbucket`과 `gitlab`을 추가로 지원합니다.

#### `connection_types`

`|`로 구분된 활성화된 연결 유형 목록입니다. 비어 있으면 Grafana가 지원되는 모든 연결 유형을 활성화합니다.

지원되는 유형: `github`, `githubOAuth`, `gitOAuth`. Grafana Enterprise는 `githubEnterprise`, `githubEnterpriseOAuth`, `bitbucketOAuth`, `gitlabOAuth`를 추가로 지원합니다.

#### `max_repositories`

허용되는 최대 저장소 수입니다. 기본값은 `10`입니다. 저장소를 무제한으로 허용하려면 `0`으로 설정합니다.

#### `max_resources_per_repository`

저장소당 허용되는 최대 리소스(대시보드, 폴더 등) 수입니다. 기본값은 무제한을 뜻하는 `0`입니다.

#### `max_job_body_size`

pull 또는 migrate 작업과 같은 프로비저닝 작업을 만들 때 요청 본문의 최대 크기(바이트)입니다. 이 크기를 초과하는 요청은 `413 Request Entity Too Large`로 거부됩니다. `0` 이하의 값은 기본값(150KiB)을 사용합니다.

#### `public_root_url`

외부 시스템에서 도달할 수 있어야 하는 URL을 구성하기 위해 프로비저닝이 사용하는, 이 Grafana 인스턴스의 공개 루트 URL입니다. 비어 있으면 `[server] root_url`을 사용합니다.

이 설정은 다음 두 곳에서 사용됩니다.

- Git 공급자(예: GitHub)에 등록된 웹훅 콜백. 저장소별 `spec.webhook.baseUrl`을 설정하면 그 값이 여전히 우선합니다.
- 풀 리퀘스트 댓글에 포함된 스크린샷 이미지. Git 공급자의 서버가 이 이미지를 가져오므로 공개 인터넷에서 URL에 도달할 수 있어야 합니다.

`[server] root_url`이 클러스터 내부 주소를 가리키지만(예: Grafana가 비공개 인그레스 뒤에서 실행되는 경우) 프로비저닝에 외부에서 도달할 수 있는 호스트가 필요할 때 이 값을 설정하세요. 이는 이미지 렌더러 플러그인에 대해 같은 목적으로 쓰이는 `[rendering] callback_url`과 비슷합니다.

#### `webhook_trusted_ip_header`

실제 클라이언트 IP를 담은 헤더의 이름이며, 웹훅 엔드포인트의 클라이언트별 속도 제한 키로 사용됩니다. 비어 있으면 속도 제한기는 실제 TCP 피어 주소를 키로 사용합니다.

`X-Real-Ip`처럼 확인된 클라이언트 IP로 헤더를 덮어쓰는 프록시 뒤에 엔드포인트가 있는 경우에만 설정하세요.

#### `webhook_rate_limit_rps`

웹훅 엔드포인트가 `429 Too Many Requests`를 반환하기 전에 클라이언트별로 허용하는 지속적인 초당 요청 수입니다. 순간적인 버스트 허용량은 이 값의 두 배입니다. 기본값은 속도 제한을 비활성화하는 `0`입니다.

<hr>

### `[plugin.plugin_id]`

이 섹션을 사용하여 플러그인별 설정을 지정할 수 있습니다. `plugin_id` 어트리뷰트를 `plugin.json`에 있는 플러그인 ID로 바꾸세요.

이 섹션에서 설명하는 속성은 모든 플러그인에서 사용할 수 있지만, 플러그인마다 개별적으로 설정해야 합니다.

#### `tracing`

!!! note

    [OpenTelemetry도 설정해야 합니다](#tracingopentelemetry).

`true`이면 추적 컨텍스트를 플러그인 백엔드로 전파하고 (백엔드가 지원하는 경우) 추적을 활성화합니다.

#### `as_external`

`true`이면 코어 버전 대신 코어 플러그인의 독립 실행형(외부) 버전을 로드합니다.
대부분의 플러그인은 독립 실행형 플러그인이 설치되어 있어야 합니다. [캔버스](../../visualizations/panels-visualizations/visualizations/canvas/index.md)와 같은 일부 플러그인은 기본값이 `true`이며 Grafana에 번들로 포함되어 있습니다.

<hr>

### `[plugin.grafana-image-renderer]`

자세한 내용은 [이미지 렌더링](https://grafana.com/docs/grafana/latest/setup-grafana/image-rendering/)을 참고하세요.

#### `rendering_timezone`

경보의 패널 이미지를 렌더링할 때처럼 Grafana가 시간대를 제공하지 않는 경우 헤드리스 브라우저 인스턴스가 기본 시간대를 사용하도록 지시합니다.
지원되는 시간대 ID 목록은 [ICU `metaZones.txt` 파일](https://cs.chromium.org/chromium/src/third_party/icu/source/data/misc/metaZones.txt)을 참고하세요. 설정하지 않으면 TZ 환경 변수를 사용합니다.

#### `rendering_language`

경보의 패널 이미지를 렌더링할 때처럼 Grafana가 언어를 제공하지 않는 경우 헤드리스 브라우저 인스턴스가 기본 언어를 사용하도록 지시합니다.
이 값의 형식은 HTTP 헤더 Accept-Language를 참고하세요. 예: 'fr-CH, fr;q=0.9, en;q=0.8, de;q=0.7, \*;q=0.5'.

#### `rendering_viewport_device_scale_factor`

경보의 패널 이미지를 렌더링할 때처럼 Grafana가 기기 배율을 제공하지 않는 경우 헤드리스 브라우저 인스턴스가 기본 기기 배율을 사용하도록 지시합니다.
기본값은 `1`입니다. 값을 높이면 더 세밀한 이미지(더 높은 DPI)가 생성되지만 이미지를 저장하는 데 더 많은 디스크 공간이 필요합니다.

#### `rendering_ignore_https_errors`

탐색 중 HTTPS 오류를 무시할지 헤드리스 브라우저 인스턴스에 지시합니다. 기본적으로 HTTPS 오류는 무시되지 않습니다. 보안 위험이 있으므로 HTTPS 오류를 무시하지 않는 것이 좋습니다.

#### `rendering_verbose_logging`

이미지를 렌더링할 때 상세 정보를 캡처하고 기록할지 헤드리스 브라우저 인스턴스에 지시합니다. 기본값은 `false`이며 오류 메시지만 캡처하고 기록합니다.

활성화하면 디버그 메시지도 캡처하고 기록합니다.

상세 정보를 Grafana 서버 로그에 포함하려면 렌더링 로그 수준을 debug로 조정해야 합니다. [log].filter = rendering:debug 로 설정하세요.

#### `rendering_dumpio`

헤드리스 브라우저 인스턴스가 디버그 및 오류 메시지를 원격 렌더링 서비스의 실행 중인 프로세스로 출력할지 지시합니다. 기본값은 `false`입니다.

문제를 해결할 때 `true`로 설정하면 유용할 수 있습니다.

#### `rendering_timing_metrics`

!!! note

    `grafana-image-renderer` v3.9.0 이상에서 사용할 수 있습니다

모든 렌더링 단계의 소요 시간에 대한 메트릭을 기록할지 헤드리스 브라우저 인스턴스에 지시합니다. 기본값은 `false`입니다.

플러그인 성능을 개선하기 위해 렌더링 모드 설정을 최적화하거나 문제를 해결할 때 `true`로 설정하면 유용할 수 있습니다.

#### `rendering_args`

헤드리스 브라우저 인스턴스에 전달할 추가 인수입니다. 기본값은 `--no-sandbox,--disable-gpu`입니다. Chromium 플래그 목록은 (https://peter.sh/experiments/chromium-command-line-switches/)에서 확인할 수 있습니다. 여러 인수는 쉼표로 구분합니다.

#### `rendering_chrome_bin`

미리 패키징된 Chromium 버전 대신 다른 브라우저 바이너리를 사용하도록 플러그인을 설정할 수 있습니다.

이 방법은 권장하지 *않습니다*.
설치된 Chrome 또는 Chromium 버전이 플러그인과 호환되지 않으면 문제가 발생할 수 있습니다.

#### `rendering_mode`

헤드리스 브라우저 인스턴스를 만드는 방법을 지시합니다. 기본값은 `default`이며 요청마다 새 브라우저 인스턴스를 만듭니다.

`clustered` 모드는 최대 개수 이내의 브라우저 또는 시크릿 페이지만 동시에 실행되도록 합니다.

`reusable` 모드는 하나의 브라우저 인스턴스를 사용하고 요청마다 새 시크릿 페이지를 만듭니다.

#### `rendering_clustering_mode`

`rendering_mode = clustered`일 때 동시에 실행할 수 있는 브라우저 또는 시크릿 페이지의 수를 지시할 수 있습니다.
기본값은 `browser`이며 브라우저 인스턴스를 사용하여 클러스터링합니다.

`context` 모드는 시크릿 페이지를 사용하여 클러스터링합니다.

#### `rendering_clustering_max_concurrency`

`rendering_mode = clustered`일 때 동시에 실행할 수 있는 브라우저 인스턴스 또는 시크릿 페이지의 최대 수를 정의할 수 있습니다. 기본값은 `5`입니다.

#### `rendering_clustering_timeout`

!!! note

    `grafana-image-renderer` v3.3.0 이상 버전에서 사용할 수 있습니다.

`rendering_mode = clustered`일 때 렌더링 요청이 타임아웃되기 전까지 걸릴 수 있는 시간을 지정할 수 있습니다. 기본값은 `30`초입니다.

#### `rendering_viewport_max_width`

요청할 수 있는 최대 뷰포트 너비를 제한합니다.

#### `rendering_viewport_max_height`

요청할 수 있는 최대 뷰포트 높이를 제한합니다.

#### `rendering_viewport_max_device_scale_factor`

요청할 수 있는 최대 뷰포트 기기 배율을 제한합니다.

#### `grpc_host`

gRPC 서버의 수신 대기 호스트를 변경합니다. 기본 호스트는 `127.0.0.1`입니다.

#### `grpc_port`

gRPC 서버의 수신 대기 포트를 변경합니다. 기본 포트는 `0`이며, 사용 중이지 않은 포트를 사용합니다.

<hr>

### `[enterprise]`

Grafana Enterprise에 대한 자세한 내용은 [Grafana Enterprise](../../introduction/grafana-enterprise.md)를 참고하세요.

<hr>

### `[feature_toggles]`

#### `FEATURE_NAME = <value>`

키-값 쌍을 사용하여 기능 플래그 값을 명시적으로 설정하고 기본값을 재정의합니다. OpenFeature 명세에 따라 몇 가지 타입이 지원됩니다. 자세한 내용은 defaults.ini 파일을 참고하세요.

예를 들어 기본적으로 켜져 있는 `exploreMixedDatasource`라는 기능 토글을 비활성화하려면 `exploreMixedDatasource = false`를 지정합니다.

#### `enable`

!!! note

    이 옵션은 사용 중단되었으며 향후 메이저 릴리스에서 제거됩니다. 대신 개별 토글 항목을 사용하세요.

활성화할 기능의 키이며, 공백으로 구분합니다.

<hr>

### `[date_formats]`

이 섹션은 시간 범위, 그래프, 날짜 입력 상자에 사용되는 날짜 형식의 시스템 전체 기본값을 제어합니다.

형식 패턴은 [Moment.js](https://momentjs.com/docs/#/displaying/) 서식 토큰을 사용합니다.

#### `full_date`

시간 범위 선택기와 전체 날짜가 렌더링되는 다른 곳에서 사용되는 전체 날짜 형식입니다.

#### `intervals`

이러한 간격 형식은 그래프에서 날짜나 시간의 일부만 표시하는 데 사용됩니다. 예를 들어 Y축 눈금 레이블 사이의 간격이 몇 분뿐이라면 `interval_minute` 형식이 사용됩니다.

기본값

```
interval_second = HH:mm:ss
interval_minute = HH:mm
interval_hour = MM/DD HH:mm
interval_day = MM/DD
interval_month = YYYY-MM
interval_year = YYYY
```

#### `use_browser_locale`

브라우저 위치에서 날짜 형식을 자동으로 도출하려면 `true`로 설정합니다. 기본값은 `false`입니다. 이 기능은 실험적 기능입니다.

#### `default_timezone`

사용자 환경설정의 기본 시간대로 사용됩니다. 브라우저의 현지 시간대를 뜻하는 `browser`이거나 `UTC`, `Europe/Amsterdam`과 같은 IANA 시간대 데이터베이스의 시간대 이름일 수 있습니다.

#### `default_week_start`

한 주의 기본 시작 요일을 설정합니다. 유효한 값은 `saturday`, `sunday`, `monday` 또는 브라우저 로캘을 사용하여 한 주의 첫날을 정의하는 `browser`입니다. 기본값은 `browser`입니다.

### `[time_picker]`

이 섹션은 기본 빠른 범위와 같은 시간 선택기의 시스템 전체 기본값을 제어합니다.

#### `quick_ranges`

시간 선택기의 오른쪽 열에 표시되는 빠른 상대 오프셋 시간 범위의 기본 모음을 설정합니다. 각 설정 항목에는 `from`, `to`, `display` 필드가 있어야 합니다. 이 필드의 설정은 빠른 범위 설정 목록으로 구성된 유효한 JSON 형식이어야 합니다.

`from`과 `to` 필드는 유효한 상대 시간 범위여야 합니다. 상대 시간 형식에 대한 자세한 내용은 [시간 단위와 상대 범위](../../visualizations/dashboards/use-dashboards/index.md#time-units-and-relative-ranges)를 참고하세요. `from` 필드는 필수이지만, `to`를 생략하면 두 필드 모두에 `from` 값이 사용됩니다.

설정을 제공하지 않으면 기본 시간 범위가 사용됩니다.

예를 들면 다음과 같습니다.

```ini
[time_picker]
quick_ranges = """[
{"from":"now-6s","to":"now","display":"Last 6 seconds"},
{"from":"now-10m","to":"now","display":"Last 10 minutes"},
{"from":"now-25h","to":"now","display":"Last 24 hours"},
{"from":"now/w","to":"now/w","display":"This week"},
{"from":"now-1w/w","to":"now-1w/w","display":"Last week"},
{"from":"now-10d","to":"now","display":"Last 10 days"}
]"""
```

### `[expressions]`

#### `enabled`

표현식을 비활성화하고 Grafana UI에서 숨기려면 `false`로 설정합니다. 기본값은 `true`입니다.

#### `sql_expression_cell_limit`

SQL 표현식에 전달할 수 있는 최대 셀 수를 설정합니다. 기본값은 `100000`입니다. `0`으로 설정하면 제한이 없습니다.

#### `sql_expression_output_cell_limit`

SQL 표현식에서 반환할 수 있는 최대 셀 수를 설정합니다. 기본값은 `100000`입니다. `0`으로 설정하면 제한이 없습니다.

### `sql_expression_query_length_limit`

SQL 표현식에 사용할 수 있는 SQL 쿼리의 최대 길이를 설정합니다. 기본값은 `10000`자입니다. `0`으로 설정하면 제한이 없습니다.

#### `sql_expression_timeout`

SQL 표현식이 취소되기 전까지 실행되는 기간입니다. 기본값은 `10s`입니다. `0s`로 설정하면 제한이 없습니다.

#### `math_expression_memory_limit`

단일 수학 표현식의 이항 연산이 할당할 수 있는 최대 추정 메모리(바이트)를 설정합니다. 기본값은 `1073741824`(1GiB)입니다. `0`으로 설정하면 제한이 없습니다.

### `[geomap]`

이 섹션은 **Geomap 플러그인**의 기본 설정을 제어합니다.

#### `default_baselayer_config`

기본 베이스 맵을 정의하는 데 사용되는 JSON 설정입니다. 선택할 수 있는 네 가지 베이스 맵 옵션은 `carto`, `esriXYZTiles`, `xyzTiles`, `standard`입니다.
예를 들어 cartoDB light를 기본 베이스 레이어로 설정하려면 다음과 같이 합니다.

```ini
default_baselayer_config = `{
  "type": "xyz",
  "config": {
    "attribution": "OpenStreetMap",
    "url": "https://tile.openstreetmap.org/{z}/{x}/{y}.png"
  }
}`
```

#### `enable_custom_baselayers`

다른 사용자 지정 베이스 맵의 로드를 비활성화하고 Grafana UI에서 숨기려면 `false`로 설정합니다. 기본값은 `true`입니다.

### `[rbac]`

자세한 내용은 [역할 기반 접근 제어](../../administration/roles-and-permissions/access-control/index.md)를 참고하세요.

#### `plugins_cleanup`

시작할 때 데이터베이스에서 RBAC 데이터(역할, 권한, 시드 할당)를 제거할 플러그인 ID의 쉼표로 구분된 목록입니다.
제거되거나 이름이 변경된 플러그인이 남긴 데이터를 정리하는 데 사용하세요.

정리는 시작할 때 한 번 실행되며, 목록이 비어 있으면 아무 작업도 하지 않습니다.

```ini
# Example
plugins_cleanup = grafana-slo-app, grafana-irm-app
```

### `[navigation.app_sections]`

(id로 참조하는) 앱 플러그인을 모든 페이지와 함께 특정 내비게이션 섹션으로 옮깁니다. 형식: `<pluginId> = <sectionId> <sortWeight>`

### `[navigation.app_standalone_pages]`

(`path` 필드로 참조하는) 개별 앱 플러그인 페이지를 특정 내비게이션 섹션으로 옮깁니다.
형식: `<pageUrl> = <sectionId> <sortWeight>`

### `[public_dashboards]`

이 섹션은 [공유 대시보드](../../visualizations/dashboards/share-dashboards-panels/shared-dashboards.md) 기능을 설정합니다.

#### `enabled`

공유 대시보드 기능을 비활성화하려면 `false`로 설정합니다. 이렇게 하면 사용자가 새 공유 대시보드를 만들 수 없고 기존 공유 대시보드가 비활성화됩니다.
