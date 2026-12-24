<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-authentication/ldap/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# LDAP 인증 설정하기

Grafana의 LDAP 통합을 사용하면 Grafana 사용자가 LDAP 자격 증명으로 로그인할 수 있습니다. LDAP 그룹 멤버십과
Grafana 조직 사용자 역할 사이의 매핑도 지정할 수 있습니다.

!!! note

    [향상된 LDAP 인증](../enhanced-ldap/index.md)은 [Grafana Cloud](https://grafana.com/docs/grafana-cloud/)와 [Grafana Enterprise](../../../../introduction/grafana-enterprise.md)에서 사용할 수 있습니다.

역할 기반 권한으로 접근을 제어하는 방법을 알아보려면 [역할 기반 접근 제어](../../../../administration/roles-and-permissions/access-control/index.md)를 참고하세요.

## 지원되는 LDAP 서버

Grafana는 내부적으로 기본 LDAP v3 기능을 지원하는 [서드파티 LDAP 라이브러리](https://github.com/go-ldap/ldap)를 사용합니다.
즉, LDAPv3를 준수하는 서버라면 [OpenLDAP](#openldap), [Active Directory](#active-directory), [기타 서버](https://en.wikipedia.org/wiki/Directory_service#LDAP_implementations) 등
어떤 것이든 사용하여 LDAP 통합을 설정할 수 있습니다.

## LDAP 활성화하기

LDAP 통합을 사용하려면 먼저 [기본 설정 파일](../../../configure-grafana/index.md)에서 LDAP를 활성화하고 LDAP 전용 설정 파일의 경로(기본값:
`/etc/grafana/ldap.toml`)를 지정해야 합니다.

LDAP를 활성화하면 기본적으로 LDAP 인증에 성공할 때 Grafana 사용자가 자동으로 만들어집니다. 기존 Grafana 사용자만 로그인할 수 있게 하려면 `[auth.ldap]` 섹션에서 `allow_sign_up`을 `false`로 변경하면 됩니다.

```ini
[auth.ldap]
# Set to `true` to enable LDAP integration (default: `false`)
enabled = true

# Path to the LDAP specific configuration file (default: `/etc/grafana/ldap.toml`)
config_file = /etc/grafana/ldap.toml

# Allow sign-up should be `true` (default) to allow Grafana to create users on successful LDAP authentication.
# If set to `false` only already existing Grafana users will be able to login.
allow_sign_up = true
```

## 조직 역할 동기화 비활성화하기

LDAP로 사용자를 인증하지만 역할 매핑은 사용하지 않고 조직과 역할을 직접 할당하려면
`skip_org_role_sync` 설정 옵션을 사용할 수 있습니다.

```ini
[auth.ldap]
# Set to `true` to enable LDAP integration (default: `false`)
enabled = true

# Path to the LDAP specific configuration file (default: `/etc/grafana/ldap.toml`)
config_file = /etc/grafana/ldap.toml

# Allow sign-up should be `true` (default) to allow Grafana to create users on successful LDAP authentication.
# If set to `false` only already existing Grafana users will be able to login.
allow_sign_up = true

# Prevent synchronizing ldap users organization roles
skip_org_role_sync = true
```

## Grafana LDAP 설정

사용하는 LDAP 서버와 그 설정 방식에 따라 Grafana LDAP 설정이 달라질 수 있습니다.
자세한 내용은 [설정 예제](#configuration-examples)를 참고하세요.

**LDAP 전용 설정 파일(ldap.toml) 예제:**

```bash
[[servers]]
# Ldap server host (specify multiple hosts space separated)
host = "ldap.my_secure_remote_server.org"
# Default port is 389 or 636 if use_ssl = true
port = 636
# Set to true if LDAP server should use an encrypted TLS connection (either with STARTTLS or LDAPS)
use_ssl = true
# If set to true, use LDAP with STARTTLS instead of LDAPS
start_tls = false
# The value of an accepted TLS cipher. By default, this value is empty. Example value: ["TLS_ECDHE_ECDSA_WITH_AES_256_GCM_SHA384"])
# For a complete list of supported ciphers and TLS versions, refer to: https://go.dev/src/crypto/tls/cipher_suites.go
# Starting with Grafana v11.0 only ciphers with ECDHE support are accepted for TLS 1.2 connections.
tls_ciphers = []
# This is the minimum TLS version allowed. By default, this value is empty. Accepted values are: TLS1.1 (only for Grafana v10.4 or earlier), TLS1.2, TLS1.3.
min_tls_version = ""
# set to true if you want to skip SSL cert validation
ssl_skip_verify = false
# set to the path to your root CA certificate or leave unset to use system defaults
# root_ca_cert = "/path/to/certificate.crt"
# Authentication against LDAP servers requiring client certificates
# client_cert = "/path/to/client.crt"
# client_key = "/path/to/client.key"

# Search user bind dn
bind_dn = "cn=admin,dc=grafana,dc=org"
# Search user bind password
# If the password contains # or ; you have to wrap it with triple quotes. Ex """#password;"""
bind_password = "grafana"
# We recommend using variable expansion for the bind_password, for more info https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#variable-expansion
# bind_password = '$__env{LDAP_BIND_PASSWORD}'

# Timeout in seconds. Applies to each host specified in the 'host' entry (space separated).
timeout = 10

# User search filter, for example "(cn=%s)" or "(sAMAccountName=%s)" or "(uid=%s)"
# Allow login from email or username, example "(|(sAMAccountName=%s)(userPrincipalName=%s))"
search_filter = "(cn=%s)"

# An array of base dns to search through
search_base_dns = ["dc=grafana,dc=org"]

# group_search_filter = "(&(objectClass=posixGroup)(memberUid=%s))"
# group_search_filter_user_attribute = "distinguishedName"
# group_search_base_dns = ["ou=groups,dc=grafana,dc=org"]

# Specify names of the LDAP attributes your LDAP uses
[servers.attributes]
member_of = "memberOf"
email =  "email"
```

!!! note

    ldap.toml 파일을 수정할 때마다 변경 사항을 적용하려면 Grafana를 다시 시작해야 합니다.

### Grafana 사용자 인터페이스 사용하기

Grafana 사용자 인터페이스에서 **Administration > Authentication > LDAP**로 이동하여 LDAP를 설정할 수 있습니다. 자세한 내용은 [LDAP 사용자 인터페이스](../ldap-ui/index.md) 문서를 참고하세요.

### 환경 변수 사용하기

TOML 설정에서 환경 변수의 값을 보간할 수 있습니다. 예를 들어 다음과 같이 `bind_password`를 외부화할 수 있습니다.

```bash
bind_password = "${LDAP_ADMIN_PASSWORD}"
```

### 바인드와 바인드 비밀번호

기본적으로 설정에는 바인드 DN과 바인드 비밀번호를 지정해야 합니다. 이는 LDAP 검색을 수행할 수 있는 읽기 전용 사용자여야 합니다.
사용자 DN을 찾으면 사용자가 (일반 Grafana 로그인 양식에) 입력한 사용자 이름과 비밀번호로 두 번째 바인드를 수행합니다.

```bash
bind_dn = "cn=admin,dc=grafana,dc=org"
bind_password = "grafana"
```

#### 단일 바인드 예제

가능한 모든 사용자와 일치하는 단일 바인드 표현식을 제공할 수 있으면 두 번째 바인드를 건너뛰고 사용자 DN에 직접 바인드할 수 있습니다.
이렇게 하면 설정 파일에 bind_password를 지정하지 않아도 됩니다.

```bash
bind_dn = "cn=%s,o=users,dc=grafana,dc=org"
```

이 경우 `bind_password`를 제공하지 않고 대신 어딘가에 `%s`가 있는 `bind_dn` 값을 제공합니다. 이는 Grafana 로그인 페이지에 입력된 사용자 이름으로 대체됩니다.
다른 LDAP 정보(LDAP 그룹과 이메일 등)를 가져오는 LDAP 검색을 수행하려면 검색 필터와 검색 베이스 설정이 여전히 필요합니다.

### POSIX 스키마

LDAP 서버가 `memberOf` 어트리뷰트를 지원하지 않으면 다음 옵션을 추가합니다.

```bash
## Group search filter, to retrieve the groups of which the user is a member (only set if memberOf attribute is not available)
group_search_filter = "(&(objectClass=posixGroup)(memberUid=%s))"
## An array of the base DNs to search through for groups. Typically uses ou=groups
group_search_base_dns = ["ou=groups,dc=grafana,dc=org"]
## the %s in the search filter will be replaced with the attribute defined below
group_search_filter_user_attribute = "uid"
```

### 그룹 매핑

`[[servers.group_mappings]]`에서 LDAP 그룹을 Grafana 조직과 역할에 매핑할 수 있습니다. 이는 사용자가 로그인할 때마다 동기화되며 LDAP가 신뢰할 수 있는 기준 소스가 됩니다.

LDAP 사용자와 일치하는 첫 번째 그룹 매핑이 동기화에 사용됩니다. 여러 매핑에 해당하는 LDAP 사용자가 있으면 TOML 설정에서 가장 위에 있는 매핑이 사용됩니다.

**LDAP 전용 설정 파일(ldap.toml) 예제:**

```bash
[[servers]]
# other settings omitted for clarity

[[servers.group_mappings]]
group_dn = "cn=superadmins,dc=grafana,dc=org"
org_role = "Admin"
grafana_admin = true

[[servers.group_mappings]]
group_dn = "cn=admins,dc=grafana,dc=org"
org_role = "Admin"

[[servers.group_mappings]]
group_dn = "cn=users,dc=grafana,dc=org"
org_role = "Editor"

[[servers.group_mappings]]
group_dn = "*"
org_role = "Viewer"
```

| 설정 | 필수 | 설명 | 기본값 |
| --------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| `group_dn` | 예 | LDAP 그룹의 LDAP 고유 이름(DN)입니다. 모든 그룹과 일치시키려면(또는 LDAP 그룹이 없는 경우) 와일드카드(`"*"`)를 사용할 수 있습니다 |
| `org_role` | 예 | `group_dn`의 사용자에게 조직 역할 `Admin`, `Editor` 또는 `Viewer`를 할당합니다. 조직 역할 이름은 대소문자를 구분합니다. |
| `org_id` | 아니요 | Grafana 조직의 데이터베이스 ID입니다. 이를 설정하면 `org_id`가 다른 경우 여러 group_dn을 같은 `org_role`에 할당할 수 있습니다 | `1`(기본 조직 ID) |
| `grafana_admin` | 아니요 | `true`이면 `group_dn`의 사용자를 Grafana 서버 관리자로 만듭니다. Grafana 서버 관리자는 모든 조직과 사용자에 대한 관리자 접근 권한을 가집니다. | `false` |

!!! note

    그룹 매핑을 주석 처리하려면 해당 그룹의 헤더도 주석 처리해야 합니다.
    그렇지 않으면 빈 매핑으로 간주되어 유효성 검사에 실패합니다.

예:

```bash
[[servers]]
# other settings omitted for clarity

[[servers.group_mappings]]
group_dn = "cn=superadmins,dc=grafana,dc=org"
org_role = "Admin"
grafana_admin = true

# [[servers.group_mappings]]
# group_dn = "cn=admins,dc=grafana,dc=org"
# org_role = "Admin"

[[servers.group_mappings]]
group_dn = "cn=users,dc=grafana,dc=org"
org_role = "Editor"
```

### 중첩/재귀 그룹 멤버십

중첩/재귀 그룹 멤버십이 있는 사용자는 `LDAP_MATCHING_RULE_IN_CHAIN`을 지원하는 LDAP 서버가 있어야 하며,
제출된 사용자 이름이 구성원으로 속한 그룹을 반환하도록 `group_search_filter`를 설정해야 합니다.

`group_search_filter`를 설정할 때는 다음과 같습니다.

- `group_search_base_dns`를 설정하여 일치하는 그룹이 정의된 위치를 지정할 수 있습니다.
- `group_search_base_dns`를 사용하지 않으면 이전에 정의된 `search_base_dns`가 사용됩니다.

**Active Directory 예제:**

Active Directory 그룹은 구성원의 고유 이름(DN)을 저장하므로 필터는 제출된 사용자 이름만으로 사용자의 DN을 알아야 합니다.
LDAP OR 연산자로 필터를 결합하여 여러 DN 템플릿을 검색합니다. 다음은 두 가지 예입니다.

```bash
group_search_filter = "(member:1.2.840.113556.1.4.1941:=%s)"
group_search_base_dns = ["DC=mycorp,DC=mytld"]
group_search_filter_user_attribute = "dn"
```

```bash
group_search_filter = "(member:1.2.840.113556.1.4.1941:=CN=%s,[user container/OU])"
group_search_filter = "(|(member:1.2.840.113556.1.4.1941:=CN=%s,[user container/OU])(member:1.2.840.113556.1.4.1941:=CN=%s,[another user container/OU]))"
group_search_filter_user_attribute = "cn"
```

AD 검색에 대한 자세한 내용은 [Microsoft의 검색 필터 구문](https://docs.microsoft.com/en-us/windows/desktop/adsi/search-filter-syntax) 문서를 참고하세요.

문제를 해결할 때 `[servers.attributes]`의 `member_of`를 "dn"으로 변경하면 [디버그가 활성화](#troubleshooting)되어 있을 때 더 정확한 그룹 멤버십이 표시됩니다.

## 설정 예제

다음 예제에서는 여러 가지 LDAP 설정 옵션을 설명합니다.

### OpenLDAP

[OpenLDAP](http://www.openldap.org/)는 오픈 소스 디렉터리 서비스입니다.

**LDAP 전용 설정 파일(ldap.toml):**

```bash
[[servers]]
host = "127.0.0.1"
port = 389
use_ssl = false
start_tls = false
ssl_skip_verify = false
bind_dn = "cn=admin,dc=grafana,dc=org"
bind_password = "grafana"
search_filter = "(cn=%s)"
search_base_dns = ["dc=grafana,dc=org"]

[servers.attributes]
member_of = "memberOf"
email =  "email"

# [[servers.group_mappings]] omitted for clarity
```

### 여러 LDAP 서버

Grafana는 여러 LDAP 서버에서 정보를 받는 것을 지원합니다.

**LDAP 전용 설정 파일(ldap.toml):**

```bash
# --- First LDAP Server ---

[[servers]]
host = "10.0.0.1"
port = 389
use_ssl = false
start_tls = false
ssl_skip_verify = false
bind_dn = "cn=admin,dc=grafana,dc=org"
bind_password = "grafana"
search_filter = "(cn=%s)"
search_base_dns = ["ou=users,dc=grafana,dc=org"]

[servers.attributes]
member_of = "memberOf"
email =  "email"

[[servers.group_mappings]]
group_dn = "cn=admins,ou=groups,dc=grafana,dc=org"
org_role = "Admin"
grafana_admin = true

# --- Second LDAP Server ---

[[servers]]
host = "10.0.0.2"
port = 389
use_ssl = false
start_tls = false
ssl_skip_verify = false

bind_dn = "cn=admin,dc=grafana,dc=org"
bind_password = "grafana"
search_filter = "(cn=%s)"
search_base_dns = ["ou=users,dc=grafana,dc=org"]

[servers.attributes]
member_of = "memberOf"
email =  "email"

[[servers.group_mappings]]
group_dn = "cn=editors,ou=groups,dc=grafana,dc=org"
org_role = "Editor"

[[servers.group_mappings]]
group_dn = "*"
org_role = "Viewer"
```

### Active Directory

[Active Directory](https://technet.microsoft.com/en-us/library/hh831484%28v=ws.11%29.aspx)는 Windows 환경에서 흔히 사용되는 디렉터리 서비스입니다.

다음과 같은 Active Directory 서버 설정이 있다고 가정합니다.

- IP 주소: `10.0.0.1`
- 도메인: `CORP`
- DNS 이름: `corp.local`

**LDAP 전용 설정 파일(ldap.toml):**

```bash
[[servers]]
host = "10.0.0.1"
port = 3269
use_ssl = true
start_tls = false
ssl_skip_verify = true
bind_dn = "CORP\\%s"
search_filter = "(sAMAccountName=%s)"
search_base_dns = ["dc=corp,dc=local"]

[servers.attributes]
member_of = "memberOf"
email =  "mail"

# [[servers.group_mappings]] omitted for clarity
```

#### 포트 요구 사항

이전 예제에서는 SSL이 활성화되어 있고 암호화된 포트가 설정되어 있습니다. Active Directory가 SSL을 지원하지 않으면 대신 `enable_ssl = false`와 `port = 389`를 사용합니다.

Active Directory 설정과 문서를 살펴보고 올바른 설정을 찾으세요. Active Directory와 포트 요구 사항에 대한 자세한 내용은 [Microsoft 문서](https://learn.microsoft.com/en-us/troubleshoot/windows-server/networking/service-overview-and-network-port-requirements#active-directory-local-security-authority)를 참고하세요.

## 문제 해결

문제를 해결하고 더 많은 로그 정보를 얻으려면 [`grafana.ini` 또는 `custom.ini`](../../../configure-grafana/index.md) 파일에서 LDAP 디버그 로깅을 활성화합니다.

```bash
[log]
filters = ldap:debug
```
