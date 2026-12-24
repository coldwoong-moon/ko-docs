<!-- 원문: https://modelcontextprotocol.io/docs/2026-07-28/tools/inspector/recipes | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 레시피

트랜스포트, 설정 가져오기, MCP Apps 검토, Docker, 네트워크 호스팅, mcpdo를 사용한 지속 연결을 위한 실용 가이드

## stdio 서버와 HTTP 서버에 연결하기

### stdio

stdio 서버는 Inspector가 생성하는 프로세스입니다. 위치 인수는 모두 명령줄이 됩니다.

```bash
mcp-inspector node build/index.js -- --verbose --config /etc/myserver.conf
```

서버에 전달할 인수 앞에는 `--`를 넣으세요. 구분자가 없으면 `--verbose`는 Inspector가 파싱하고 서버에 도달하지 않습니다.

`-e`로 프로세스의 환경 변수를, `--cwd`로 작업 디렉터리를 지정하세요.

```bash
mcp-inspector -e API_KEY=abc123 -e REGION=us-east-1 --cwd ~/projects/my-server \
  node build/index.js
```

서버의 `stderr`는 **Console** 탭(웹)이나 Console 탭(`o`, TUI)에 표시됩니다. 대부분의 stdio 서버가 진단 정보를 여기에 출력하므로, 뚜렷한 이유 없이 연결에 실패하면 먼저 확인하세요.

### HTTP와 SSE

```bash
mcp-inspector --server-url https://api.example.com/mcp --transport http \
  --header "X-Tenant: acme"
```

`--transport`는 `http`(Streamable HTTP)와 `sse`를 받습니다. 서버가 보호되어 있다면 [인가](authorization.md)를 참고하세요. 서버가 `401`로 응답하면 Inspector가 그곳에 설명된 OAuth 흐름을 실행하고 연결을 다시 시도하므로 미리 설정할 필요가 없습니다.

HTTP 서버의 경우 [프로토콜 세대](protocol-eras.md)도 결정하세요. 기본값은 `legacy`입니다. 2026-07-28 동작을 실행해 보려면 Server Settings(또는 카탈로그 파일의 `protocolEra`)에서 `modern`이나 `auto`로 설정하세요. 임시 대상에는 시작할 때 `--protocol-era legacy|auto|modern`으로 전달하세요.

## 기존 클라이언트 설정 가져오기

Servers 화면의 **Add Servers**를 사용하면 다른 곳에 이미 설정한 MCP 서버를 다시 입력하지 않고 가져올 수 있습니다. Claude Desktop, Cursor, Cline, VS Code 클라이언트 설정을 직접 파싱하며, 서버 자체의 [MCP Registry](../../../../registry/about.md) `server.json`도 읽습니다.

`server.json`을 가져오면 무엇이든 저장하기 전에 시작 미리 보기가 표시됩니다. Inspector가 실행할 정확한 명령과 설정하는 모든 환경 변수의 값을 보여 줍니다. `NODE_OPTIONS`나 `npm_config_registry`처럼 명령이 실행하는 내용을 바꾸는 변수는 런타임 제어로 표시되며, 서버를 추가하기 전에 이를 확인해야 합니다.

가져온 내용은 활성 [카탈로그](configuration.md#choosing-servers)(Inspector의 쓰기 가능한 서버 목록)에 병합됩니다. 가져온 서버의 id가 이미 사용 중이면 덮어쓰기, 건너뛰기, 이름 바꾸기 중에서 선택합니다. 카탈로그를 전혀 건드리고 싶지 않다면 대신 외부 파일을 읽기 전용으로 지정해 시작하세요.

```bash
mcp-inspector --config ~/Library/Application\ Support/Claude/claude_desktop_config.json
```

`--config`는 파일을 있는 그대로 제공하며, 쓰거나 초기 항목을 채우거나 마이그레이션하지 않음을 보장합니다.

![](../../../../../../mcp/images/inspector/import-config.png.webp)

## MCP App 검토하기

[MCP Apps](../../../../extensions/apps/overview.md)는 UI 위젯을 포함하는 도구입니다. 자동 검토자(CI나 에이전트)의 경우 JSON을 반환하는 모든 검사에는 CLI를 사용하고, 렌더링된 위젯을 검사할 때만 브라우저를 여세요.

### 1. 도구를 호출하지 않고 보안 상태 프로브하기

```bash
mcp-inspector --cli --transport http --server-url https://example.com/mcp \
  --method tools/call --tool-name <tool> --app-info --advertise-apps
```

`--advertise-apps`는 CLI가 `initialize`에서 MCP Apps 지원을 선언하게 합니다. CLI는 앱을 렌더링할 수 없으므로 기본적으로 꺼져 있지만, 앱을 지원하는 클라이언트에만 앱 도구를 보여 주는 서버는 이 플래그가 없으면 앱이 없다고 보고합니다.

stdout에 JSON 한 줄이 출력됩니다. 도구에 앱이 있으면 `0`, 없으면 `2`로 종료하므로 `&&` 체인이 일찍 끝납니다.

```json
{
  "hasApp": true,
  "toolName": "get_pros",
  "resourceUri": "ui://pros/view.html",
  "csp": { "connectDomains": ["https://api.example.com"] },
  "permissions": { "clipboard": false },
  "prefersBorder": true,
  "resourceMimeType": "text/html"
}
```

`csp`와 `permissions`(그리고 리소스가 선언한 경우 `domain`)는 도구가 아니라 UI **리소스**에 있으므로 `--app-info`는 그 리소스를 읽습니다. 도구는 절대 호출되지 않습니다.

### 2. 여전히 브라우저 없이 전체 결과 페이로드 가져오기

```bash
mcp-inspector --cli --transport http --server-url https://example.com/mcp \
  --method tools/call --tool-name <tool> --tool-args-json '{"zip":"10001"}' --format json
```

### 3. 루프백 전용으로 웹 Inspector 한 번 시작하기

```bash
TOKEN="$(openssl rand -hex 24)"
HOST=127.0.0.1 CLIENT_PORT=6274 MCP_SANDBOX_PORT=6275 \
MCP_AUTO_OPEN_ENABLED=false MCP_INSPECTOR_API_TOKEN="$TOKEN" \
mcp-inspector --web &
```

`MCP_SANDBOX_PORT`를 고정하면 주소가 명시적으로 유지됩니다. 앱의 UI는 별도의 샌드박스 포트에서 제공되며 자동화가 그 위치를 알아야 합니다.

### 4. 딥 링크 하나로 렌더링된 위젯으로 이동하기

```
http://127.0.0.1:6274/?serverUrl=<encoded url>&transport=http&autoConnect=<TOKEN>&openApp=<tool>&appArgs=<base64url(JSON)>&autoOpen=<TOKEN>
```

`appArgs`는 base64url로 인코딩된 JSON 형식의 도구 인수이며, 모든 딥 링크 매개변수는 [딥 링크](web.md#deep-links)에 설명되어 있습니다. `autoConnect`와 `autoOpen`은 모두 세션 토큰과 같아야 합니다. `autoOpen`은 URL에서 바로 도구 호출을 실행하므로 `autoConnect`와 같은 게이트가 필요합니다.

### 5. sleep 대신 결정적인 신호 기다리기

Apps 화면은 안정적인 자동화 계약을 제공합니다. sleep을 사용하는 대신 다음 어트리뷰트를 폴링하세요.

| 선택자 | 어트리뷰트 | 값 |
| --- | --- | --- |
| `[data-testid="apps-form"]` | `data-app-status` | `idle`, 그다음 `loading`, 그다음 `ready` 또는 `error`(`error`이면 `data-app-error`에 이유가 있음) |
| `[data-testid="connection-status"]` | `data-status` | `disconnected`, `connecting`, 그다음 `connected` 또는 `error`(`data-error-message`에 세부 정보가 있음) |
| `[data-testid="connection-status"]` | `data-deeplink` | `parsed`, `rejected`, `none`(`none`은 딥 링크가 없었다는 뜻이고 `rejected`는 거부되었다는 뜻임) |

## Docker

컨테이너 이미지는 `linux/amd64`와 `linux/arm64`용으로 GitHub Container Registry에 게시됩니다.

```bash
docker run --rm -p 127.0.0.1:6274:6274 ghcr.io/modelcontextprotocol/inspector
```

컨테이너 로그에서 [세션 토큰](web.md#the-session-token)을 읽거나 `-e MCP_INSPECTOR_API_TOKEN=<value>`로 고정하세요.

이미지는 기본적으로 `--web`을 사용하고, 브라우저 자동 열기를 끈 채 `0.0.0.0:6274`에 바인딩하며, 설치된 패키지를 수정할 수 없는 비root `node` 사용자(uid `1000`)로 실행됩니다. 진입점은 [`tini`](https://github.com/krallin/tini)이며, `npx`로 시작한 stdio 서버가 남긴 프로세스를 회수하고 신호를 전달하므로 `docker run --init`이 필요하지 않습니다(진입점을 재정의하는 경우에만 `--init`을 추가하세요). `-p`로 접근하려면 컨테이너가 와일드카드 주소에 바인딩해야 하므로 `DANGEROUSLY_BIND_ALL_INTERFACES=true`를 설정합니다.

!!! warning "Warning"

    **게시하는 모든 포트에 `127.0.0.1:` 접두사를 유지하세요.** 접두사 없는 `-p 6274:6274`는 모든 호스트 인터페이스에 게시하므로, 프로세스를 생성하는 백엔드와 토큰을 노출하는 페이지가 로컬 네트워크에 공개됩니다. 이미지의 `DANGEROUSLY_BIND_ALL_INTERFACES`는 호스트가 아니라 컨테이너의 인터페이스에 적용됩니다. [루프백에만 포트 게시하기](security.md#publish-the-port-on-loopback-only)를 참고하세요.

**Apps** 탭을 사용하려면 MCP Apps 샌드박스 포트 `6275`와, `_meta.ui.domain`을 선언한 앱을 위한 `6278`도 게시하세요. 브라우저는 컨테이너 내부 포트를 전달받으므로 각각 안팎에서 같은 포트 번호로 게시하세요.

```bash
docker run --rm -p 127.0.0.1:6274:6274 -p 127.0.0.1:6275:6275 \
  ghcr.io/modelcontextprotocol/inspector
```

### 서버와 시크릿 유지하기

서버 목록, OAuth 상태, 시크릿은 컨테이너의 쓰기 가능 계층에 있는 `/home/node/.mcp-inspector` 아래에 있으므로, `--rm`을 사용하면 버려지고 실행할 때마다 빈 상태로 시작합니다. 유지하려면 그곳에 볼륨을 마운트하세요.

```bash
docker run --rm -p 127.0.0.1:6274:6274 \
  -v mcp-inspector-data:/home/node/.mcp-inspector \
  ghcr.io/modelcontextprotocol/inspector
```

컨테이너에는 OS 키체인이 없으므로 시크릿이 저장되는 곳은 해당 볼륨에 따라 달라집니다.

| 상황 | 시크릿 저장소 | 다시 시작해도 유지되나요? |
| --- | --- | --- |
| `/home/node/.mcp-inspector`에 **볼륨 없음** | 메모리 | 아니요, 세션에만 유지됩니다 |
| 해당 볼륨 **있음** | 볼륨의 `secrets.json`, 모드 `0600` | 예 |

이름 있는 볼륨 대신 호스트 디렉터리를 바인드 마운트하면 호스트 소유권이 유지됩니다. 따라서 Linux에서는 `--user "$(id -u):$(id -g)"`를 추가하거나 uid `1000`으로 `chown`하세요. 그러지 않으면 저장이 `EACCES`로 실패합니다. 시크릿 파일만 따로 바인드 마운트하지 마세요. 지속되는 것으로 인식되지 않으며 원자적으로 교체할 수 없습니다.

!!! warning "Warning"

    **그 볼륨을 마운트하면 시크릿의 파일 저장이 켜지며, 키가 없으면 파일은 평문입니다.** 그러면 획득한 모든 OAuth 토큰과 저장하는 모든 클라이언트 시크릿 및 stdio `env:` 값이 볼륨의 `secrets.json`에 기록됩니다. 이 파일은 root와 호스트 `docker` 그룹의 모든 구성원, 그리고 볼륨의 백업, 스냅샷, 사본을 얻은 누구나 읽을 수 있습니다.

    키를 제공하세요. 키는 본인만 읽을 수 있고 볼륨과 그 백업, 저장소 밖에 있는 파일에 생성합니다.

    ```bash
    mkdir -p ~/.config/mcp-inspector
    (umask 077 && openssl rand -base64 32 > ~/.config/mcp-inspector/secret-key)
    ```

    암호화하더라도 디스크의 시크릿에는 어느 정도 위험이 따릅니다. [파일 저장소가 보호하는 것](security.md#what-the-file-store-protects-against)을 참고하세요.

키는 환경 변수가 아니라 `MCP_INSPECTOR_SECRET_KEY_FILE`을 사용해 **파일로** 컨테이너에 전달하세요. `-e MCP_INSPECTOR_SECRET_KEY=…`로 전달한 키는 `docker inspect`나 `docker exec`를 실행할 수 있는 누구나 읽을 수 있습니다.

=== "docker run"

    ```bash
    docker run --rm -p 127.0.0.1:6274:6274 \
      -v mcp-inspector-data:/home/node/.mcp-inspector \
      -v "$HOME/.config/mcp-inspector/secret-key:/run/secrets/mcp_inspector_secret_key:ro" \
      -e MCP_INSPECTOR_SECRET_KEY_FILE=/run/secrets/mcp_inspector_secret_key \
      ghcr.io/modelcontextprotocol/inspector
    ```

=== "Compose secrets"

    ```yaml
    services:
      inspector:
        image: ghcr.io/modelcontextprotocol/inspector
        ports: ["127.0.0.1:6274:6274"]
        volumes: ["mcp-inspector-data:/home/node/.mcp-inspector"]
        environment:
          MCP_INSPECTOR_SECRET_KEY_FILE: /run/secrets/mcp_inspector_secret_key
        secrets: [mcp_inspector_secret_key]
    secrets:
      mcp_inspector_secret_key:
        file: ${HOME}/.config/mcp-inspector/secret-key
    volumes:
      mcp-inspector-data:
    ```

Swarm이 없으면 Compose 시크릿은 호스트 파일의 소유자와 모드를 유지하는 바인드 마운트이므로, `0600` 키 파일은 uid `1000`이 소유해야 합니다. uid가 다른 Linux 호스트에서는 모드를 느슨하게 하지 말고 `sudo chown 1000 ~/.config/mcp-inspector/secret-key`를 실행하세요. 실행할 때마다 **같은** 키를 제공하세요.

키 파일이 없거나, 읽을 수 없거나, 비어 있거나, 두 키 변수가 모두 설정되어 있으면, Inspector는 평문으로 대체하는 대신 **시크릿 파일의 읽기와 쓰기를 거부**하고 로그와 설정 대화상자의 바닥글에 이유를 표시합니다. 저장소에 관한 그 밖의 모든 것(선택 순서, 위치, 권한)은 [시크릿이 저장되는 위치](configuration.md#where-secrets-are-stored)에 있습니다.

### 상태 검사와 그 밖의 모드

이미지의 `HEALTHCHECK`는 `HOST`가 바인딩하는 주소에서 웹 UI를 프로브하며, `INSPECTOR_TLS_KEY_PATH`와 `INSPECTOR_TLS_CERT_PATH`가 설정되어 있으면 `https`를 사용합니다. `--cli`와 `--tui`에는 웹 서버가 없으므로, 프로브는 컨테이너의 인수로 이 모드들을 감지하고 실행되는 동안 정상으로 보고합니다. 외부 오케스트레이터(Kubernetes 프로브, Compose `healthcheck`)는 웹 포트에서 `GET /healthz`를 호출할 수 있습니다. 토큰이 필요하지 않으며 `{"status":"ok"}`만 반환합니다.

아래의 `<target>`은 [임시 대상](configuration.md#ad-hoc-targets), 즉 위치 인수 stdio 명령이나 `--server-url <url> --transport http`입니다.

```bash
docker run --rm ghcr.io/modelcontextprotocol/inspector --cli <target> --method tools/list
```

!!! warning "Warning"

    **게시된 포트를 다시 매핑한다면 `ALLOWED_ORIGINS`를 설정하세요.** `-p 127.0.0.1:8080:6274`를 사용하면 브라우저의 origin이 `http://localhost:8080`이 되어 컨테이너 내부 포트와 더 이상 일치하지 않으며 연결이 `403`을 받습니다. `-e CLIENT_PORT=8080 -p 127.0.0.1:8080:8080`으로 실행하거나 `-e ALLOWED_ORIGINS=http://localhost:8080,http://127.0.0.1:8080`을 설정하세요.

## 네트워크에서 호스팅하기

Inspector는 기본적으로 `127.0.0.1`에 바인딩하고 백엔드가 프로세스를 생성하므로, 네트워크에 노출하는 것은 신중하게 결정하세요.

`DANGEROUSLY_BIND_ALL_INTERFACES=true`를 설정하지 않으면 Inspector는 모든 인터페이스를 뜻하는 **와일드카드** 주소(`0.0.0.0`, `::` 및 이와 동등한 모든 표기)에 바인딩하는 것을 거부합니다. **특정** 주소에 바인딩하는 것은 동의 없이 허용됩니다. DNS 리바인딩 공격이 노리는 형태인 모든 인터페이스의 동시 노출이 아니라 의도적인 하나의 노출이기 때문입니다.

| 목표 | 해야 할 일 |
| --- | --- |
| **LAN의 다른 컴퓨터에서 접근** | `HOST=192.168.1.50`. 기본 origin 허용 목록이 바인드 호스트를 따르므로, 추가 설정 없이 `http://192.168.1.50:6274`가 허용됩니다. |
| **TLS나 리버스 프록시 뒤** | 브라우저의 `Origin`이 바인드 호스트와 일치하지 않는 공개 origin이 됩니다. `ALLOWED_ORIGINS=https://inspector.example.com`을 설정하고, MCP Apps를 위해 `MCP_SANDBOX_FULL_ADDRESS`(아래 참고)를 설정하세요. 프록시가 `Host`를 `ALLOWED_ORIGINS`에 없는 이름으로 다시 쓴다면 `MCP_INSPECTOR_ALLOWED_HOSTS=inspector.example.com`(도메인과 하위 도메인에는 `.example.com`)도 설정하세요. 그러지 않으면 백엔드가 `403`으로 응답합니다. 프록시가 없으면 `INSPECTOR_TLS_KEY_PATH`와 `INSPECTOR_TLS_CERT_PATH`로 UI 자체를 `https`로 제공합니다. |
| **와일드카드 바인드(컨테이너)** | `DANGEROUSLY_BIND_ALL_INTERFACES=true`를 설정하세요. 루프백 접근은 그대로 동작하며, 비루프백 주소로 접근하려면 `ALLOWED_ORIGINS`가 필요합니다. |

!!! warning "Warning"

    `ALLOWED_ORIGINS`는 기본 목록과 병합하지 않고 **대체**합니다. 유지하려는 루프백 형식을 포함해 접속에 사용할 모든 origin을 나열하세요.

    ```
    ALLOWED_ORIGINS=http://localhost:6274,http://127.0.0.1:6274,http://192.168.1.50:6274
    ```

    각 항목에는 스킴이 있어야 하며, 스킴이 없는 값은 경고와 함께 버려집니다. 빈 값은 검사를 비활성화하지 **않고** 기본값으로 대체됩니다. origin 유효성 검사를 끄는 설정은 없습니다.

루프백을 벗어날 때 주의할 점이 세 가지 더 있습니다.

- **MCP Apps에는 샌드박스 포트도 접근 가능해야 합니다.** 별도의 리스너이므로(기본값 `6275`, `MCP_SANDBOX_PORT`로 설정) 웹 포트와 함께 노출하거나 전달하세요.
- **TLS나 리버스 프록시 뒤에서는 MCP Apps에 공개 주소를 지정하세요.** 기본적으로 샌드박스는 `http://<bind host>:6275`로 알려지며, `https://` 페이지는 이를 혼합 콘텐츠로 차단합니다. `MCP_SANDBOX_FULL_ADDRESS`(예: `https://inspector-sandbox.example.com/sandbox`)를 설정하고, `_meta.ui.domain`을 선언한 앱을 위해 `MCP_APP_ORIGIN_FULL_ADDRESS`(예: `https://inspector-apps.example.com`)를 설정하세요. 각각 자체 호스트 이름이나 포트가 필요하며, Inspector와 origin을 공유하는 주소는 거부됩니다.
- **MCP Apps는 IPv6 리터럴 주소에서 렌더링할 수 없습니다.** 대괄호로 감싼 IPv6 리터럴은 유효한 CSP host-source가 아니므로 이름이나 IPv4 주소로 접속하세요.

어떤 형태든 인증을 켜 두세요. 본인 외에 누구라도 접근할 수 있는 곳에서는 `DANGEROUSLY_OMIT_AUTH`를 설정하지 마세요. 이유는 [보안](security.md#the-web-backend-and-its-api-token)에 있습니다.

## mcpdo로 연결 열어 두기

탐색이 여러 호출에 걸쳐 있을 때(한 세션의 여러 단계 흐름, 지켜보는 로그, 세션 중에 서버의 도구를 사용하는 에이전트)는 `--cli`를 호출할 때마다 다시 연결하는 것이 방해가 됩니다. [mcpdo](mcpdo.md)가 대신 연결을 유지해 줍니다.

```bash
mcpdo connect my-server
mcpdo @my-server tools/call --task start_job size:=large   # task-augmented on a legacy connection, blocks until the task finishes
mcpdo @my-server tools/call get_job_report
mcpdo @my-server logging/tail          # long-lived; Ctrl-C to stop
mcpdo disconnect my-server
```

연결은 한 번에 하나의 호출을 실행하므로, 다른 셸에서 같은 연결에 보낸 명령은 차례를 기다립니다.

연결을 보유하는 데몬은 자동으로 시작되고 마지막 연결이 닫힌 뒤 약 1분 후에 종료됩니다. Inspector를 업그레이드한 뒤 이전 릴리스에서 계속 실행 중인 데몬은 `daemon_version_mismatch`로 거부됩니다. `mcpdo daemon stop`을 실행하면 다음 명령이 새 데몬을 시작합니다. 공유 컴퓨터에서 사용하기 전에 [mcpdo 연결 데몬](security.md#the-mcpdo-connection-daemon)을 읽으세요.

## 개발 워크플로

실제로 잘 동작하는 반복 과정은 다음과 같습니다.

### 1. CLI로 시작하기

`--method initialize`는 서버가 시작되고, 핸드셰이크를 수행하고, 예상한 지원 기능을 보고하는지 1초 만에 기계가 읽을 수 있는 답으로 확인해 줍니다. "동작하지 않는" 문제의 대부분은 여기에 있습니다.

### 2. 웹 클라이언트로 옮겨 탐색하기

스키마 기반 폼, 렌더링된 결과, 그 옆의 Protocol 탭 덕분에 도구가 잘못 동작하는 경우를 빠르게 찾을 수 있습니다.

### 3. 경계 상황 테스트하기

유효하지 않은 입력, 누락된 필수 프롬프트 인수, 동시 호출, 그리고 HTTP 서버의 경우 두 프로토콜 세대를 모두 테스트하세요. *오류*도 성공만큼 의도한 대로인지 확인하세요.

### 4. CLI로 고정하기

찾은 내용을 CI 단언으로 바꾸세요. `--stored-auth-only`와 함께 CLI의 `--format json` 출력을 `jq -e`로 파이프하면, 토큰이 없을 때 대화형 OAuth를 시작하는 대신 빠르게 실패합니다. 전체 명령은 [CI에서 서버 검증하기](cli.md#verify-a-server-in-ci)를 참고하세요.
