<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-authentication/auth-proxy/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 인증 프록시 인증 설정하기

HTTP 리버스 프록시가 인증을 처리하도록 Grafana를 설정할 수 있습니다. 널리 쓰이는 웹 서버에는 플러그인 방식의 인증 모듈이
매우 많이 있으며, 그중 어느 것이든 AuthProxy 기능과 함께 사용할 수 있습니다.
아래에서 인증 프록시의 설정 옵션을 자세히 설명합니다.

```bash
[auth.proxy]
# Defaults to false, but set to true to enable this feature
enabled = true
# HTTP Header name that will contain the username or email
header_name = X-WEBAUTH-USER
# HTTP Header property, defaults to `username` but can also be `email`
header_property = username
# Set to `true` to enable auto sign up of users who do not exist in Grafana DB. Defaults to `true`.
auto_sign_up = true
# Define cache time to live in minutes
# If combined with Grafana LDAP integration it is also the sync interval
# Set to 0 to always fetch and sync the latest user data
sync_ttl = 15
# Limit where auth proxy requests come from by configuring a list of IP addresses.
# This can be used to prevent users spoofing the X-WEBAUTH-USER header.
# Example `whitelist = 192.168.1.1, 192.168.1.0/24, 2001::23, 2001::0/120`
whitelist =
# Optionally define more headers to sync other user attributes
# Example `headers = Name:X-WEBAUTH-NAME Role:X-WEBAUTH-ROLE Email:X-WEBAUTH-EMAIL Groups:X-WEBAUTH-GROUPS`
headers =
# Non-ASCII strings in header values are encoded using quoted-printable encoding
;headers_encoded = false
# Check out docs on this for more details on the below setting
enable_login_token = false
```

## curl로 Grafana의 AuthProxy와 상호 작용하기

```bash
curl -H "X-WEBAUTH-USER: admin"  http://localhost:3000/api/users
[
    {
        "id":1,
        "name":"",
        "login":"admin",
        "email":"admin@localhost",
        "isAdmin":true
    }
]
```

그런 다음 로그인한 사용자의 세부 정보를 반환하는 `/api/user` 메서드에 두 번째 요청을 보낼 수 있습니다. 이 요청을 사용하여 Grafana가 지정한 새 사용자를 시스템에 자동으로 추가하는 방법을 보여 줍니다. 여기서는 “anthony”라는 새 사용자를 만듭니다.

```bash
curl -H "X-WEBAUTH-USER: anthony" http://localhost:3000/api/user
{
    "email":"anthony",
    "name":"",
    "login":"anthony",
    "theme":"",
    "orgId":1,
    "isGrafanaAdmin":false
}
```

## Apache의 인증을 Grafana의 AuthProxy와 함께 작동하게 하기

사용자를 인증하는 데 Apache를 사용하는 방법을 보여 드리겠습니다. 이 예제에서는 Apache의 텍스트 파일 기반 인증 핸들러, 즉 htpasswd 파일과 함께 BasicAuth를 사용합니다. 하지만 사용 가능한 어떤 Apache 인증 기능이든 사용할 수 있습니다.

### Apache BasicAuth

이 예제에서는 Apache를 Grafana 앞의 리버스 프록시로 사용합니다. Apache는 요청을 Grafana 백엔드 서비스로 전달하기 전에 사용자 인증을 처리합니다.

#### Apache 설정

```bash
    <VirtualHost *:80>
        ServerAdmin webmaster@authproxy
        ServerName authproxy
        ErrorLog "logs/authproxy-error_log"
        CustomLog "logs/authproxy-access_log" common

        <Proxy *>
            AuthType Basic
            AuthName GrafanaAuthProxy
            AuthBasicProvider file
            AuthUserFile /etc/apache2/grafana_htpasswd
            Require valid-user

            RewriteEngine On
            RewriteRule .* - [E=PROXY_USER:%{LA-U:REMOTE_USER},NS]
            RequestHeader set X-WEBAUTH-USER "%{PROXY_USER}e"
        </Proxy>

        RequestHeader unset Authorization

        ProxyRequests Off
        ProxyPass / http://localhost:3000/
        ProxyPassReverse / http://localhost:3000/
    </VirtualHost>
```

- virtualhost 설정의 처음 네 줄은 표준이므로 무엇을 하는지 자세히 설명하지 않습니다.

- **\<proxy>** 설정 블록을 사용하여 프록시되는 모든 요청에 인증 규칙을 적용합니다. 이러한 규칙에는 기본 인증을 요구하는 것이 포함되며, user:password 자격 증명은 **/etc/apache2/grafana_htpasswd** 파일에 저장됩니다. 이 파일은 `htpasswd` 명령으로 만들 수 있습니다.
    - 설정의 다음 부분은 까다로운 부분입니다. Apache의 재작성 엔진을 사용하여 인증된 사용자로 채워진 **X-WEBAUTH-USER 헤더**를 만듭니다.
        - **RewriteRule .\* - [E=PROXY_USER:%{LA-U:REMOTE_USER}, NS]**: 이 줄은 약간 마법 같습니다. 이 줄은 모든 요청에 대해 rewriteEngine의 미리 보기(LA-U) 기능을 사용하여 요청을 처리한 후 REMOTE_USER 변수가 무엇으로 설정될지 결정합니다. 그런 다음 결과를 변수 PROXY_USER에 할당합니다. RequestHeader 함수에서는 REMOTE_USER 변수를 사용할 수 없으므로 이 작업이 필요합니다.

        - **RequestHeader set X-WEBAUTH-USER “%{PROXY_USER}e”**: 이제 인증된 사용자 이름이 PROXY_USER 변수에 저장되었으므로, 사용자 이름을 담아 백엔드 Grafana로 보낼 새 HTTP 요청 헤더를 만듭니다.

- **RequestHeader unset Authorization**은 HTTP 요청이 Grafana로 전달되기 전에 Authorization 헤더를 제거합니다. 이렇게 하면 Grafana가 이러한 자격 증명으로 사용자를 인증하려고 시도하지 않습니다(BasicAuth는 Grafana에서 지원되는 인증 핸들러입니다).

- 마지막 3줄은 인증된 모든 요청을 포트 3000에서 실행 중인 Grafana 서버로 보내는 표준 리버스 프록시 설정입니다.

## Docker를 사용한 전체 과정

이 예제에서는 [Docker Hub](https://hub.docker.com/r/grafana/grafana/)에서 제공되는 공식 Grafana Docker 이미지를 사용합니다.

- 다음 내용으로 `grafana.ini` 파일을 만듭니다.

```bash
[users]
allow_sign_up = false
auto_assign_org = true
auto_assign_org_role = Editor

[auth.proxy]
enabled = true
header_name = X-WEBAUTH-USER
header_property = username
auto_sign_up = true
```

사용자 정의 `grafana.ini`로 `/etc/grafana/grafana.ini`를 대체하여 Grafana 컨테이너를 시작합니다. 이 컨테이너에는
Apache 컨테이너만 연결하므로 포트를 노출하지 않습니다.

```bash
docker run -i -v $(pwd)/grafana.ini:/etc/grafana/grafana.ini --name grafana grafana/grafana
```

### Apache 컨테이너

이 예제에서는 [Docker Hub](https://hub.docker.com/_/httpd/)에서 제공되는 공식 Apache docker 이미지를 사용합니다.

- 다음 내용으로 `httpd.conf`라는 파일을 만듭니다.

```bash
ServerRoot "/usr/local/apache2"
Listen 80
LoadModule mpm_event_module modules/mod_mpm_event.so
LoadModule authn_file_module modules/mod_authn_file.so
LoadModule authn_core_module modules/mod_authn_core.so
LoadModule authz_host_module modules/mod_authz_host.so
LoadModule authz_user_module modules/mod_authz_user.so
LoadModule authz_core_module modules/mod_authz_core.so
LoadModule auth_basic_module modules/mod_auth_basic.so
LoadModule log_config_module modules/mod_log_config.so
LoadModule env_module modules/mod_env.so
LoadModule headers_module modules/mod_headers.so
LoadModule unixd_module modules/mod_unixd.so
LoadModule rewrite_module modules/mod_rewrite.so
LoadModule proxy_module modules/mod_proxy.so
LoadModule proxy_http_module modules/mod_proxy_http.so
<IfModule unixd_module>
User daemon
Group daemon
</IfModule>
ServerAdmin you@example.com
<Directory />
    AllowOverride none
    Require all denied
</Directory>
DocumentRoot "/usr/local/apache2/htdocs"
ErrorLog /proc/self/fd/2
LogLevel error
<IfModule log_config_module>
    LogFormat "%h %l %u %t \"%r\" %>s %b \"%{Referer}i\" \"%{User-Agent}i\"" combined
    LogFormat "%h %l %u %t \"%r\" %>s %b" common
    <IfModule logio_module>
    LogFormat "%h %l %u %t \"%r\" %>s %b \"%{Referer}i\" \"%{User-Agent}i\" %I %O" combinedio
    </IfModule>
    CustomLog /proc/self/fd/1 common
</IfModule>
<Proxy *>
    AuthType Basic
    AuthName GrafanaAuthProxy
    AuthBasicProvider file
    AuthUserFile /tmp/htpasswd
    Require valid-user
    RewriteEngine On
    RewriteRule .* - [E=PROXY_USER:%{LA-U:REMOTE_USER},NS]
    RequestHeader set X-WEBAUTH-USER "%{PROXY_USER}e"
</Proxy>
RequestHeader unset Authorization
ProxyRequests Off
ProxyPass / http://grafana:3000/
ProxyPassReverse / http://grafana:3000/
```

- `htpasswd` 파일을 만듭니다. 비밀번호가 **password**인 새 사용자 **anthony**를 만듭니다.

    ```bash
    htpasswd -bc htpasswd anthony password
    ```

- 사용자 정의 `httpd.conf`와 `htpasswd` 파일을 사용하여 Apache HTTP 서버 컨테이너를 시작합니다. 컨테이너는 포트 80에서 수신 대기하며, 이 컨테이너가 호스트 이름 **grafana**를 Grafana 컨테이너의 IP 주소로 확인할 수 있도록 **grafana** 컨테이너에 대한 링크를 만듭니다.

    ```bash
    docker run -i -p 80:80 --link grafana:grafana -v $(pwd)/httpd.conf:/usr/local/apache2/conf/httpd.conf -v $(pwd)/htpasswd:/tmp/htpasswd httpd:2.4
    ```

### grafana 사용하기

Grafana 컨테이너와 Apache 컨테이너가 실행 중이면 이제 http://localhost/ 에 연결하여 `htpasswd` 파일에서 만든 사용자 이름과 비밀번호로 로그인할 수 있습니다.

!!! note

    사용자가 Grafana에서 삭제되면 그 사용자는 `sync_ttl`이 만료될 때까지 로그인하고 다시 동기화할 수 없습니다.

### 역할 매핑

인증 프록시는 HTTP 헤더에서 사용자의 기본 역할을 설정할 수 있습니다. 이 기능을 켜려면 `headers` 설정에 `Role` 항목을 추가합니다.

```ini
headers = "Role:X-WEBAUTH-ROLE"
```

그러면 리버스 프록시가 사용자의 역할을 `X-WEBAUTH-ROLE` 헤더로 보냅니다. 값은 기본 역할인 `Admin`, `Editor`, `Viewer`, `None` 중 하나여야 합니다.

예를 들어 다음 요청은 사용자 `leonard`를 Editor 역할로 로그인시킵니다.

```bash
curl -H "X-WEBAUTH-USER: leonard" -H "X-WEBAUTH-ROLE: Editor" http://localhost:3000/api/user
```

역할을 매핑할 때 다음 사항에 유의하세요.

- **누락되거나 유효하지 않은 값:** 헤더가 없거나 기본 역할이 들어 있지 않으면 Grafana는 사용자의 역할을 변경하지 않습니다.
- **수동 역할 변경:** Grafana는 사용자를 동기화할 때마다 헤더의 역할을 적용합니다. Grafana에서 사용자의 역할을 변경하면 다음 동기화 때 헤더 값이 이를 대체합니다.
- **헤더 스푸핑:** `X-WEBAUTH-USER`와 마찬가지로 사용자가 자신의 값을 보낼 수 없도록 리버스 프록시가 이 헤더를 직접 설정하게 합니다.

### 팀 동기화

!!! note

    [Grafana Enterprise](../../../../introduction/grafana-enterprise.md)와 일부 Grafana Cloud 요금제 고객이 사용할 수 있습니다. 가격 정보는 [가격](https://grafana.com/pricing/)을 방문하거나 영업 팀에 문의하세요.

팀 동기화를 사용하면 인증 공급자의 팀과 Grafana 사이에 동기화를 설정할 수 있습니다. HTTP 헤더의 일부로 Grafana에 값을 보내고 Grafana가 이를 팀 구조에 매핑하게 할 수 있습니다. 이를 통해 사용자를 특정 팀에 자동으로 넣을 수 있습니다.

이 기능을 지원하기 위해 인증 프록시는 추가 사용자 어트리뷰트를 매핑하는 선택적 헤더를 허용합니다. 팀 동기화를 지원하는 어트리뷰트는 `Groups`입니다.

```bash
# Optionally define more headers to sync other user attributes
headers = "Groups:X-WEBAUTH-GROUPS"
```

`X-WEBAUTH-GROUPS` 헤더를 사용하여 각 사용자의 팀 정보를 보냅니다. 구체적으로는 사용자가 속한 Grafana 그룹 ID의 집합입니다.

먼저 인증 공급자와 Grafana 사이의 매핑을 설정해야 합니다. [이 안내](../../configure-team-sync.md#synchronize-a-grafana-team-with-an-external-group)를 따라 Grafana 안의 팀에 그룹을 추가합니다.

이 작업을 마치면 API를 쿼리하여 매핑을 확인할 수 있습니다.

```bash
# First, inspect your teams and obtain the corresponding ID of the team we want to inspect the groups for.
curl -H "X-WEBAUTH-USER: admin" -H "X-WEBAUTH-GROUPS: lokiteamOnExternalSystem" http://localhost:3000/api/teams/search
{
  "totalCount": 2,
  "teams": [
    {
      "id": 1,
      "orgId": 1,
      "name": "Core",
      "email": "core@grafana.com",
      "avatarUrl": "/avatar/327a5353552d2dc3966e2e646908f540",
      "memberCount": 1,
      "permission": 0
    },
    {
      "id": 2,
      "orgId": 1,
      "name": "Loki",
      "email": "loki@grafana.com",
      "avatarUrl": "/avatar/102f937d5344d33fdb37b65d430f36ef",
      "memberCount": 0,
      "permission": 0
    }
  ],
  "page": 1,
  "perPage": 1000
}

# Then, query the groups for that particular team. In our case, the Loki team which has an ID of "2".
curl -H "X-WEBAUTH-USER: admin" -H "X-WEBAUTH-GROUPS: lokiteamOnExternalSystem" http://localhost:3000/api/teams/2/groups
[
  {
    "orgId": 1,
    "teamId": 2,
    "groupId": "lokiTeamOnExternalSystem"
  }
]
```

마지막으로 Grafana가 `X-WEBAUTH-GROUPS: lokiTeamOnExternalSystem` 헤더가 있는 요청을 받을 때마다 인증 중인 사용자가 지정된 팀에 배치됩니다. `lokiTeamOnExternalSystem,CoreTeamOnExternalSystem`처럼 쉼표로 구분된 값을 사용하면 여러 팀에 배치할 수 있습니다.

```bash
curl -H "X-WEBAUTH-USER: leonard" -H "X-WEBAUTH-GROUPS: lokiteamOnExternalSystem" http://localhost:3000/dashboards/home
{
  "meta": {
    "isHome": true,
    "canSave": false,
    ...
}
```

이렇게 하면 사용자 `leonard`는 Grafana 인증의 일부로 Loki 팀에 자동으로 배치됩니다.

!!! note

    `X-WEBAUTH-GROUPS`가 비어 있거나 그룹 헤더가 없으면 사용자가 모든 팀에서 제거됩니다.

[팀 동기화에 대해 더 알아보기](../../configure-team-sync.md)

## 로그인 토큰과 세션 쿠키

`enable_login_token`이 `true`로 설정되어 있으면 Grafana는 인증 프록시 헤더 유효성 검사에 성공한 후 사용자에게
로그인 토큰과 쿠키를 할당합니다. 인증 프록시가 /login 라우트에 대해서만 헤더를 제공하도록 설정하면 됩니다.
다른 라우트를 통한 요청은 쿠키를 사용하여 인증됩니다.

세션 수명을 제어하려면 `[auth]` 아래의 `login_maximum_inactive_lifetime_duration` 및 `login_maximum_lifetime_duration` 설정을
사용합니다.
