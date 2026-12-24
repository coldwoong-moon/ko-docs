<!-- 원문: https://docs.langchain.com/langsmith/relays | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 릴레이

네트워크 안의 커넥터를 통해 샌드박스의 아웃바운드 연결을 선택한 호스트로 보냅니다. 이렇게 하면 연결이 사설 서비스에 도달하고 해당 네트워크의 IP 주소에서 나갑니다.

!!! note

    릴레이는 [베타](release-stages.md)입니다. 조직의 사용 권한을 요청하려면 [영업팀에 문의](https://www.langchain.com/contact-sales)하세요.

릴레이는 [샌드박스](sandboxes.md)의 아웃바운드 연결 일부를 자체 네트워크를 통해 보냅니다. 네트워크 안에서 LangSmith 커넥터를 실행하고 샌드박스의 프록시 구성에 릴레이 규칙을 추가합니다. 샌드박스가 규칙과 일치하는 호스트에 연결하면 연결이 LangSmith가 아니라 커넥터에서 나갑니다. 내부 데이터베이스나 API처럼 네트워크 안에서만 접근할 수 있는 서비스에 접근하거나, 자체 네트워크의 IP 주소에서 요청을 보내려면 릴레이를 사용하세요.

릴레이는 LangSmith가 사설 네트워크의 서비스를 호출할 수 있게 하는 [터널](tunnels.md)과 반대 방향으로 동작합니다. 둘 다 같은 커넥터를 사용하며, 커넥터 하나는 터널이나 릴레이 중 하나만 처리합니다.

릴레이는 모든 리전의 [LangSmith Cloud](cloud.md)에서 사용할 수 있습니다. 셀프 호스팅 배포와 하이브리드 배포에서는 사용할 수 없습니다.

## 릴레이의 동작 방식

1. 조직 관리자가 LangSmith에서 릴레이를 만듭니다.
2. 릴레이의 ID와 API 키를 사용해 네트워크 안에서 커넥터를 실행합니다. 커넥터는 HTTPS(포트 443)로 LangSmith에 아웃바운드 연결합니다. 네트워크 안으로 들어오는 연결은 없으며, 커넥터는 포트를 노출하지 않습니다.
3. 샌드박스의 `proxy_config`에 릴레이 규칙을 추가합니다. 규칙에는 릴레이를 통해 보낼 호스트 이름, IP 주소, CIDR 블록을 나열합니다.
4. 샌드박스가 일치하는 대상으로 연결을 열면 LangSmith가 이를 커넥터로 전달하고, 커넥터가 해당 네트워크에서 연결을 엽니다.
5. 커넥터는 연결하기 전에 모든 대상을 자체 정책과 대조해 확인합니다. 기본적으로 포트 80과 443의 공용 주소에만 접근합니다. 허용 규칙으로 범위를 넓히고 거부 규칙으로 좁힙니다.

## 릴레이 설정하기

릴레이를 만들려면 [Organization Admin 또는 Organization Operator](rbac.md#organization-roles) 역할이 필요합니다. Kubernetes 클러스터, Docker 호스트, [LangSmith CLI](langsmith-cli.md)가 설치된 머신처럼 네트워크 안에서 커넥터를 실행할 곳도 필요합니다. 이곳에서 릴레이할 대상에 접근할 수 있고 아웃바운드 HTTPS 연결을 만들 수 있어야 합니다.

1. **API 키 만들기**

    **Settings** > **API Keys**에서 Organization Admin 또는 Organization Operator 역할로 [조직 범위의 서비스 키를 만드세요](create-account-api-key.md). 커넥터는 이 키를 사용해 LangSmith에 연결합니다. 커넥터가 읽을 수 있는 곳에 키를 저장하고, 소스 관리에 커밋하지 마세요.

2. **릴레이 만들기**

    LangSmith에서 **Settings**로 이동한 다음 **Infrastructure** 아래의 **Relays**를 선택합니다.

    ![릴레이가 없고 Create relay 버튼이 있는 Relays 설정 페이지](../../langsmith/img/relays-empty.png.webp)

    **Create relay**를 선택하고 이름과 선택 사항인 설명을 입력한 다음 **Create relay**를 선택합니다. 이름은 조직의 터널과 릴레이 전체에서 고유해야 합니다.

    ![이름과 설명이 입력된 Create relay 대화 상자](../../langsmith/img/relays-create-dialog.png.webp)

    새 릴레이에는 커넥터가 연결될 때까지 **Waiting for connector**가 표시됩니다.

    대신 API로 릴레이를 만들려면 `{"name": "corp-network", "kind": "relay"}`와 함께 `POST /v1/connections`를 보내세요. 연결을 만든 뒤에는 종류(kind)를 바꿀 수 없습니다.

3. **커넥터 실행하기**

    네트워크 안에서 커넥터를 릴레이 모드로 실행합니다. **Settings** > **Relays**에 있는 릴레이의 페이지에는 릴레이 ID와 리전의 엔드포인트가 채워진 CLI, Docker, Kubernetes(Helm)용 명령이 표시됩니다. 하나를 복사하고 `<your-api-key>`를 바꾸세요.

    ![Waiting for connector, 릴레이 ID, 커넥터를 실행하는 CLI 명령이 표시된 릴레이 세부 정보](../../langsmith/img/relays-connector-setup.png.webp)

    구성을 직접 작성할 때 조직이 GCP US 리전에 있지 않다면 해당 리전의 API URL을 사용하세요.

    | LangSmith 리전 | URL |
    | --- | --- |
    | GCP US | `https://api.smith.langchain.com` |
    | GCP EU | `https://eu.api.smith.langchain.com` |
    | GCP APAC | `https://apac.api.smith.langchain.com` |
    | AWS US | `https://aws.api.smith.langchain.com` |

    다음 예제에서는 릴레이가 기본 접근 범위에 더해 `10.0.0.0/8`과 `db.corp.internal:5432`에도 접근하도록 허용합니다. [커넥터 정책](#connector-policy)을 참고하세요.

    === "Kubernetes (Helm)"

        API 키를 Secret에 저장한 다음 [`langsmith-connector` 차트](https://github.com/langchain-ai/helm/tree/main/charts/langsmith-connector) 버전 0.3.0 이상을 설치합니다.

        ```bash
        kubectl create namespace langsmith-connector
        kubectl -n langsmith-connector create secret generic langsmith-connector-key \
          --from-literal=langsmith_api_key=<api key>

        helm repo add langchain https://langchain-ai.github.io/helm/
        helm repo update
        helm install langsmith-relay langchain/langsmith-connector \
          --namespace langsmith-connector \
          --set config.connectionId=<relay id> \
          --set config.existingSecretName=langsmith-connector-key \
          --set config.relay.enabled=true \
          --set 'config.relay.allow={10.0.0.0/8,db.corp.internal:5432}'
        ```

        GCP US 이외의 리전에는 `--set config.endpoint=<endpoint>`를, 거부 규칙에는 `config.relay.deny`를 추가하세요. 규칙은 예제처럼 목록으로 전달합니다. 릴레이에는 `config.targets`를 지정하지 않습니다.

        레플리카는 하나만 실행하세요. 커넥터 하나가 이미 LangSmith에 대한 이중화된 연결 두 개를 유지합니다.

    === "Docker"

        ```bash
        docker run -d --name langsmith-relay --restart unless-stopped \
          -e LANGSMITH_CONNECTION_ID=<relay id> \
          -e LANGSMITH_API_KEY=<api key> \
          -e LANGSMITH_CONNECTOR_RELAY_MODE=true \
          -e LANGSMITH_CONNECTOR_RELAY_ALLOW="10.0.0.0/8,db.corp.internal:5432" \
          langchain/langsmith-connector:0.3.0
        ```

        GCP US 이외의 리전에는 `-e LANGSMITH_ENDPOINT=<endpoint>`를, 거부 규칙에는 `LANGSMITH_CONNECTOR_RELAY_DENY`를 추가하세요. 두 규칙 변수 모두 쉼표로 구분한 목록을 받습니다. 대신 파일에서 키를 읽으려면 `LANGSMITH_API_KEY_FILE`을 파일 경로로 설정하세요.

    === "LangSmith CLI"

        ```bash
        export LANGSMITH_API_KEY=<api key>
        langsmith relay connect <relay id> --allow 10.0.0.0/8 --allow db.corp.internal:5432
        ```

        `relay connect` 명령에는 LangSmith CLI 0.3.5 이상이 필요합니다. 이 명령은 중지할 때까지 실행됩니다. GCP US 이외의 리전에는 `LANGSMITH_ENDPOINT`를 설정하고, 거부 규칙에는 `--deny`를 전달하세요. 커넥터는 API 키로 인증하므로 OAuth로 로그인하는 프로필은 동작하지 않습니다.

    네트워크에 아웃바운드 프록시가 필요하면 커넥터는 `HTTPS_PROXY`를 따릅니다. 연결되면 `connector registered with LangSmith`를 로그에 기록합니다. 더 자세한 내용을 보려면 `LOG_LEVEL=debug`를 설정하세요. Helm에서는 `connector.deployment.extraEnv`를 통해 설정합니다.

4. **샌드박스에 릴레이 규칙 추가하기**

    샌드박스를 만들 때 샌드박스의 `proxy_config`에 `"type": "relay"`인 규칙을 추가하거나, 기존 샌드박스의 `proxy_config`를 업데이트합니다.

    ```json
    {
      "rules": [
        {
          "name": "corp-network",
          "type": "relay",
          "relay_id": "<relay id>",
          "match_hosts": ["10.0.0.0/8", "db.corp.internal"]
        }
      ]
    }
    ```

    CLI를 사용할 때는 구성을 `proxy.json`으로 저장하고 샌드박스를 만들 때 전달합니다.

    ```bash
    langsmith sandboxes create my-sandbox --proxy-config @proxy.json
    ```

    필드와 릴레이 규칙이 다른 프록시 설정과 결합되는 방식은 [릴레이 규칙](#relay-rules)을 참고하세요.

5. **릴레이가 동작하는지 확인하기**

    커넥터가 시작되고 몇 초 안에 **Settings** > **Relays**에서 릴레이에 **Connected**가 표시됩니다.

    ![Connected, 릴레이 ID, 커넥터를 실행하는 CLI 명령이 표시된 릴레이 세부 정보](../../langsmith/img/relays-connected.png.webp)

    샌드박스에서 릴레이 규칙과 일치하고 커넥터의 정책이 허용하는 대상에 연결합니다.

    ```bash
    langsmith sandboxes exec my-sandbox -- curl -sS http://<host>:<port>/
    ```

    응답은 네트워크 안의 서비스에서 오며, 커넥터는 대상과 함께 `connector opened relay flow`를 로그에 기록합니다. 커넥터의 정책이 대상을 거부하면 커넥터가 `relay policy denied destination`을 로그에 기록하고 샌드박스의 연결은 실패합니다. 이 경우 해당 대상에 대한 허용 규칙을 추가하세요.

    릴레이에 연결된 커넥터가 없는 동안에는 일치하는 대상에 대한 연결이 실패합니다. 직접 연결로 대체되는 일은 절대 없습니다.

## 릴레이 규칙

릴레이 규칙은 샌드박스의 `proxy_config`에 있는 규칙([인증 프록시 규칙 구성하기](sandbox-auth-proxy.md#configure-auth-proxy-rules) 참고)으로, 다음 필드를 가집니다.

| 필드 | 설명 |
| --- | --- |
| `name` | 필수. 규칙의 식별자 |
| `type` | `relay` |
| `relay_id` | 필수. 일치하는 연결을 전달하는 릴레이의 ID |
| `match_hosts` | 필수. 헤더 규칙과 같은 호스트 이름과 `*.` 와일드카드, 그리고 샌드박스가 IP 주소로 만드는 연결과 일치하는 IP 주소와 CIDR 블록(`10.0.0.0/8`, `2001:db8::/32`) |
| `enabled` | 기본값은 `true` |
| `description` | 선택 사항, 최대 1024자. 이 규칙으로 샌드박스가 접근할 수 있는 대상 |

릴레이 규칙은 호스트만 대조하므로 `match_paths`, `headers`, `env_vars`, `aws`, `gcp`, `azure`를 받지 않습니다.

- 대상과 일치하는 첫 번째 활성화된 릴레이 규칙이 연결을 전달합니다. 같은 호스트에 대한 헤더 규칙은 계속 적용됩니다.
- 활성화된 릴레이 규칙은 활성 [어트리뷰션 규칙이나 콜백](sandbox-auth-proxy.md#add-public-attribution-headers)과 함께 사용할 수 없습니다. 릴레이를 활성화하기 전에 충돌하는 구성을 비활성화하거나 제거하세요.
- [접근 제어](sandbox-auth-proxy.md#egress-and-network-access-control)가 먼저 적용되므로 접근 제어가 차단하는 대상은 릴레이되지 않습니다.
- 릴레이 규칙은 샌드박스가 원래 연결을 거부할 사설 주소와도 일치할 수 있습니다. 그 주소에 접근할지는 커넥터의 정책이 결정합니다.
- 샌드박스는 자신이 속한 조직의 릴레이만 사용할 수 있습니다.

## 커넥터 정책

샌드박스의 규칙이 무엇과 일치하든, 릴레이가 접근할 수 있는 대상은 커넥터가 결정합니다.

- 기본적으로 포트 80과 443의 공용 주소에 접근합니다.
- 허용 규칙은 대상을 추가하고 거부 규칙은 대상을 제거합니다. 거부 규칙이 허용 규칙보다 우선합니다.
- 클라우드 메타데이터 주소에는 절대 연결하지 않습니다.

각 규칙은 CIDR 블록(`10.0.0.0/8`), IP 주소, 호스트 이름(`db.corp.internal`), 와일드카드(`*.corp.internal`) 중 하나이며, 뒤에 `:PORT`를 붙일 수 있습니다. IPv6 주소나 범위에는 대괄호로 묶었을 때만 포트를 지정할 수 있습니다(`[2001:db8::1]:443`).

커넥터는 네트워크의 DNS로 호스트 이름을 확인합니다. 허용 규칙에 호스트 이름이 지정되어 있으면, 거부 규칙과 일치하지 않는 한 커넥터는 그 호스트 이름이 확인되는 주소에 연결합니다.

정책을 변경하려면 커넥터의 구성을 업데이트하고 `helm upgrade` 등으로 커넥터를 다시 시작하세요.

## 보안

### 아웃바운드 전용 연결

커넥터는 포트 443에서 TLS를 통해 해당 리전의 LangSmith API 엔드포인트로 아웃바운드 웹소켓 연결을 만듭니다. LangSmith를 위해 인바운드 포트를 열거나 방화벽 규칙을 변경할 필요가 없으며, 커넥터는 포트를 노출하지 않습니다.

### 인증과 인가

- **커넥터**: 커넥터는 터널과 릴레이를 연결할 권한이 있는 조직 API 키로 인증합니다. LangSmith는 릴레이가 활성화된 동안에만 커넥터를 받아들입니다.
- **각 연결**: LangSmith는 샌드박스의 연결을 커넥터로 전달하기 전에, 릴레이가 샌드박스의 조직에 속하고 활성화되어 있는지 확인합니다.

### 네트워크가 노출하는 것

- 샌드박스는 릴레이 규칙과 일치하면서 커넥터의 정책도 허용하는 대상에만 접근합니다. 커넥터의 정책은 네트워크 안에서 구성되며 LangSmith가 변경할 수 없습니다.
- 커넥터는 클라우드 메타데이터 주소에 연결하지 않습니다.
- 릴레이된 연결은 커넥터의 주소에서 네트워크로 들어오므로, 서비스에는 커넥터가 클라이언트로 보입니다.

### 로깅

커넥터는 릴레이된 연결의 내용을 로그에 기록하지 않습니다. 기본 `info` 수준에서는 릴레이된 각 연결의 대상과 정책이 거부한 각 대상을 기록합니다.

### 접근 권한 취소하기

샌드박스가 네트워크를 사용하지 못하게 하려면 **Settings** > **Relays**에서 릴레이를 비활성화하거나 삭제하세요. 커넥터를 중지하거나 커넥터의 API 키를 취소할 수도 있습니다.
