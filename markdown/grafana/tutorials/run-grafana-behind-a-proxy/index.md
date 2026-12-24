<!-- 원문: https://grafana.com/docs/grafana/latest/tutorials/run-grafana-behind-a-proxy/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 리버스 프록시 뒤에서 Grafana 실행하기

## 소개

이 튜토리얼에서는 리버스 프록시 뒤에서 실행되도록 Grafana를 설정합니다.

프록시 뒤에서 Grafana를 실행할 때는 Grafana가 링크와 리디렉션을 올바르게 렌더링하는 방법을 알 수 있도록 도메인 이름을 설정해야 합니다.

- Grafana 설정 파일에서 `server.domain`을 사용할 도메인 이름으로 변경합니다.

```bash
[server]
domain = example.com
```

- 변경 사항을 적용하려면 Grafana를 다시 시작합니다.

## 리버스 프록시 설정하기

### nginx 설정하기

[nginx](https://www.nginx.com)는 고성능 로드 밸런서, 웹 서버, 리버스 프록시입니다.

- nginx 설정 파일의 `http` 섹션 안에 다음을 추가합니다.

```nginx
# This is required to proxy Grafana Live WebSocket connections.
map $http_upgrade $connection_upgrade {
  default upgrade;
  '' close;
}

upstream grafana {
  server localhost:3000;
}

server {
  listen 80;
  root /usr/share/nginx/html;
  index index.html index.htm;

  location / {
    proxy_set_header Host $host;
    proxy_pass http://grafana;
  }

  # Proxy Grafana Live WebSocket connections.
  location /api/live/ {
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection $connection_upgrade;
    proxy_set_header Host $host;
    proxy_pass http://grafana;
  }
}
```

- nginx 설정을 다시 로드합니다.
- nginx가 실행 중인 머신의 80번 포트로 이동합니다.
    Grafana 로그인 페이지가 표시됩니다.

WebSocket 연결을 사용하는 Grafana Live의 경우 기본값이 `512`인 nginx의 [`worker_connections`](https://nginx.org/en/docs/ngx_core_module.html#worker_connections) 옵션 값을 높여야 할 수 있습니다. 기본값은 Grafana Live에서 가능한 동시 연결 수를 제한합니다.

또한 앞의 설정은 `location /`의 `proxy_pass` 값이 리터럴 문자열일 때만 작동한다는 점에 유의하세요.
여기에 변수를 사용하려면 대신 [재작성 규칙](https://www.nginx.com/blog/creating-nginx-rewrite-rules/)을 사용해야 합니다.
자세한 내용은 [GitHub 이슈 #18299](https://github.com/grafana/grafana/issues/18299)를 참고하세요.

*하위 경로*에서 Grafana를 제공하도록 nginx를 설정하려면 `location` 블록을 업데이트합니다.

```nginx
# This is required to proxy Grafana Live WebSocket connections.
map $http_upgrade $connection_upgrade {
  default upgrade;
  '' close;
}

upstream grafana {
  server localhost:3000;
}

server {
  listen 80;
  root /usr/share/nginx/www;
  index index.html index.htm;

  location /grafana/ {
    proxy_set_header Host $host;
    proxy_pass http://grafana;
  }

  # Proxy Grafana Live WebSocket connections.
  location /grafana/api/live/ {
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection $connection_upgrade;
    proxy_set_header Host $host;
    proxy_pass http://grafana;
  }
}
```

각 location 블록에 재작성 규칙을 추가합니다.

```
 rewrite  ^/grafana/(.*)  /$1 break;
```

!!! note

    nginx가 TLS 종료를 수행하는 경우 그에 맞게 `root_url`과 `protocol` 설정을 지정해야 합니다.
    `https://example.com/grafana/`에서 Grafana를 제공하는 경우 `root_url`은 `https://example.com/grafana/`이거나, Grafana 설정 파일의 `server` 섹션에서 해당 `domain` 설정 값을 `example.com`으로 지정한 `https://%(domain)s/grafana/`입니다.
    `protocol`을 `http`로 설정합니다.

### HAProxy 설정하기

*하위 경로*에서 Grafana를 제공하도록 HAProxy를 설정하려면 다음과 같이 합니다.

```bash
frontend http-in
  bind *:80
  use_backend grafana_backend if { path /grafana } or { path_beg /grafana/ }

backend grafana_backend
  server grafana localhost:3000
  # Requires haproxy >= 1.6
  http-request set-path %[path,regsub(^/grafana/?,/)]
  # Works for haproxy < 1.6
  # reqrep ^([^\ ]*\ /)grafana[/]?(.*) \1\2

  server grafana localhost:3000
```

### IIS 설정하기

!!! note

    IIS를 사용하려면 URL Rewrite 모듈이 설치되어 있어야 합니다.

*하위 경로*에서 Grafana를 제공하도록 IIS를 설정하려면 **IIS Manager**에서 다음 설정으로 상위 웹사이트에 대한 `Inbound Rule`을 만듭니다.

- 패턴: `grafana(/)?(.*)`
- `Ignore case` 체크박스를 선택합니다
- 재작성 URL을 `http://localhost:3000/{R:2}`로 설정합니다
- `Append query string` 체크박스를 선택합니다
- `Stop processing of subsequent rules` 체크박스를 선택합니다

다음은 `web.config`에 생성되는 재작성 규칙입니다.

```xml
  <rewrite>
      <rules>
          <rule name="Grafana" enabled="true" stopProcessing="true">
              <match url="grafana(/)?(.*)" />
              <action type="Rewrite" url="http://localhost:3000/{R:2}" logRewrittenUrl="false" />
          </rule>
      </rules>
  </rewrite>
```

더 자세한 안내는 [IIS URL Rewrite 튜토리얼](https://grafana.com/tutorials/iis/)을 참고하세요.

### Apache 설정하기

Apache를 프록시로 사용하려면 올바르게 설치되고 설정되었는지 확인하세요.

1. Apache 프록시 모듈 [`mod_proxy`](https://httpd.apache.org/docs/current/mod/mod_proxy.html)가 설치되고 활성화되었는지 확인합니다. 활성화하려면 다음 명령을 실행합니다.

```bash
a2enmod proxy
a2enmod proxy_http
```

2. 프록시를 설정하려면 사이트 설정 파일을 편집합니다. 이를 위해 `<VirtualHost>` 섹션 안에 다음 코드를 추가합니다.

```bash
  ProxyPreserveHost on
  ProxyPass / http://your_grafana_server:3000
  ProxyPassReverse / http://your_grafana_server:3000
```

3. 마지막으로 설정을 적용하기 위해 Apache를 다시 시작합니다.

다시 시작한 후 80번 포트에서 Apache 서버로 이동하면 Grafana로 리디렉션됩니다.

하위 경로에 호스팅된 Grafana를 설정하려면 하위 경로를 다음 코드로 바꿉니다(Grafana 인스턴스가 하위 경로 `your_path`에 있다고 가정).

```bash
  ProxyPreserveHost on
  ProxyPass /your_path http://your_grafana_server:3000
  ProxyPassReverse /your_path http://your_grafana_server:3000
  ProxyPass / http://your_grafana_server:3000/your_path
  ProxyPassReverse / http://192.168.250.5:3000/your_path
```

이 설정이 올바르게 작동하려면 `your_path`가 포함된 줄이 루트 경로(`/`)를 참조하는 줄보다 *반드시* 앞에 있어야 합니다.

### Traefik 설정하기

[Traefik](https://traefik.io/traefik/)은 클라우드 네이티브 애플리케이션 프록시입니다.

Docker 프로바이더와 다음 레이블을 사용하면 도메인이나 서브도메인 라우팅을 위한 라우터와 서비스가 설정됩니다.

```yaml
labels:
  traefik.http.routers.grafana.rule: Host(`grafana.example.com`)
  traefik.http.services.grafana.loadbalancer.server.port: 3000
```

*하위 경로*에 배포하려면 다음과 같이 합니다.

```yaml
labels:
  traefik.http.routers.grafana.rule: Host(`example.com`) && PathPrefix(`/grafana`)
  traefik.http.services.grafana.loadbalancer.server.port: 3000
```

파일 프로바이더를 사용하는 예제입니다.

```yaml
http:
  routers:
    grafana:
      rule: Host(`grafana.example.com`)
      service: grafana
  services:
    grafana:
      loadBalancer:
        servers:
          - url: http://192.168.30.10:3000
```

```yaml
http:
  routers:
    grafana:
      rule: Host(`example.com`) && PathPrefix(`/grafana`)
      service: grafana
  services:
    grafana:
      loadBalancer:
        servers:
          - url: http://192.168.30.10:3000
```

## 하위 경로에서 Grafana를 제공하는 다른 방법

!!! note

    리버스 프록시 설정으로 하위 경로 제공을 처리하지 않는 경우에만 필요합니다.

리버스 프록시를 사용하여 *하위 경로*에서 Grafana를 제공하고 싶지 않거나 그렇게 할 수 없는 경우 설정 변수 `serve_from_sub_path`를 `true`로 설정할 수 있습니다.

1. `root_url`의 끝에 하위 경로를 포함합니다.
1. `serve_from_sub_path`를 `true`로 설정합니다.

```bash
[server]
domain = example.com
root_url = %(protocol)s://%(domain)s:%(http_port)s/grafana/
serve_from_sub_path = true
```
