<!-- 원문: https://docs.langchain.com/langsmith/tunnels | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 터널

사설 네트워크의 서비스를 공용 인터넷에 노출하지 않고, 아웃바운드 전용 커넥터를 통해 LangSmith에서 접근합니다.

!!! note

    터널은 [베타](release-stages.md)입니다. 조직의 사용 권한을 요청하려면 [영업팀에 문의](https://www.langchain.com/contact-sales)하세요.

터널을 사용하면 모델 엔드포인트나 MCP 서버처럼 사설 네트워크에서 실행되는 서비스를 인터넷에 공개하지 않고도 LangSmith가 그 서비스에 접근할 수 있습니다. 네트워크 안에서 작은 커넥터를 실행합니다. 커넥터가 LangSmith로 아웃바운드 연결을 열면, LangSmith는 그 연결을 통해 서비스에 대한 요청을 보냅니다. 반대로 샌드박스의 아웃바운드 연결을 자체 네트워크를 통해 보내려면 [릴레이](relays.md)를 사용하세요.

터널은 모든 리전의 [LangSmith Cloud](cloud.md)에서 사용할 수 있습니다. 셀프 호스팅 배포와 하이브리드 배포, 개인 조직에서는 사용할 수 없습니다.

## 터널의 동작 방식

1. 조직 관리자가 LangSmith에서 터널을 만듭니다.
2. 네트워크 안에서 커넥터를 실행하고 터널의 ID, API 키, 하나 이상의 **대상**(target)으로 구성합니다. 대상은 사설 주소에 매핑된 이름입니다. 예를 들어 `litellm`을 `http://litellm.internal:4000`에 매핑합니다.
3. 커넥터는 HTTPS(포트 443)로 LangSmith에 아웃바운드 연결합니다. 네트워크 안으로 들어오는 연결은 없으며, 커넥터는 포트를 노출하지 않습니다.
4. 각 HTTP 대상은 **터널 URL**을 받습니다. LangSmith에서 서비스의 주소를 사용할 모든 곳에 이 URL을 사용합니다.
5. 요청이 터널 URL에 도달하면 LangSmith는 호출자가 터널의 조직에 속하는지 확인합니다. 그런 다음 요청을 커넥터로 보내고, 커넥터가 이를 대상에 전달합니다.

## 터널 설정하기

터널을 만들려면 [Organization Admin 또는 Organization Operator](rbac.md#organization-roles) 역할이 필요합니다. 네트워크 안에서 커넥터를 실행할 곳도 필요합니다. 서비스에 접근할 수 있고 아웃바운드 HTTPS 연결을 만들 수 있는 Kubernetes 클러스터나 Docker 호스트를 사용합니다.

1. **Tunnels 설정 열기**

    LangSmith에서 **Settings**로 이동한 다음 **Infrastructure** 아래의 **Tunnels**를 선택합니다.

2. **터널 만들기**

    **Create tunnel**을 선택합니다. 이름과 선택 사항인 설명을 입력한 다음 **Create tunnel**을 선택합니다.

    ![이름과 설명이 입력된 Create tunnel 대화 상자](../../langsmith/img/tunnels-create-dialog.png.webp)

3. **커넥터 구성 복사하기**

    새 터널에는 **Waiting for connector**가 표시됩니다. **Connector Configuration** 구역에는 터널 ID와 커넥터에 필요한 설정이 환경 변수 또는 YAML 파일로 표시됩니다. 이를 복사하고 예제 대상을 자신의 대상으로 바꾸세요([대상](#targets) 참고).

    ![Waiting for connector, 터널 ID, 환경 변수 형식의 커넥터 구성이 표시된 터널 세부 정보](../../langsmith/img/tunnels-connector-config.png.webp)

4. **커넥터용 API 키 만들기**

    **Settings** > **API Keys**에서 Organization Admin 또는 Organization Operator 역할로 [조직 범위의 서비스 키를 만드세요](create-account-api-key.md). 커넥터는 이 키를 사용해 LangSmith에 연결합니다. 커넥터가 읽을 수 있는 곳에 키를 저장하고, 소스 관리에 커밋하지 마세요.

5. **커넥터 실행하기**

    네트워크 안에서 커넥터를 실행합니다. 조직이 GCP US 리전에 있지 않다면 엔드포인트를 해당 리전의 API URL로 설정하세요.

    | LangSmith 리전 | URL |
    | --- | --- |
    | GCP US | `https://api.smith.langchain.com` |
    | GCP EU | `https://eu.api.smith.langchain.com` |
    | GCP APAC | `https://apac.api.smith.langchain.com` |
    | AWS US | `https://aws.api.smith.langchain.com` |

    === "Kubernetes (Helm)"

        API 키를 Secret에 저장한 다음 [`langsmith-connector` 차트](https://github.com/langchain-ai/helm/tree/main/charts/langsmith-connector)를 설치합니다.

        ```bash
        kubectl create namespace langsmith-connector
        kubectl -n langsmith-connector create secret generic langsmith-connector-key \
          --from-literal=langsmith_api_key=<api key>

        helm repo add langchain https://langchain-ai.github.io/helm/
        helm repo update
        helm install langsmith-connector langchain/langsmith-connector \
          --namespace langsmith-connector \
          --set config.connectionId=<tunnel id> \
          --set config.existingSecretName=langsmith-connector-key \
          --set config.targets.litellm=http://litellm.internal:4000
        ```

        GCP US 이외의 리전에는 `--set config.endpoint=<endpoint>`를 추가하세요. 차트는 키를 파일로 마운트하고 커넥터는 다시 연결할 때마다 이를 다시 읽으므로, 커넥터를 다시 시작하지 않고도 Secret의 키를 교체할 수 있습니다.

        레플리카는 하나만 실행하세요. 커넥터 하나가 이미 LangSmith에 대한 이중화된 연결 두 개를 유지합니다.

    === "Docker"

        ```bash
        docker run -d --name langsmith-connector --restart unless-stopped \
          -e LANGSMITH_CONNECTION_ID=<tunnel id> \
          -e LANGSMITH_API_KEY=<api key> \
          -e LANGSMITH_CONNECTOR_TARGETS="litellm=http://litellm.internal:4000" \
          langchain/langsmith-connector:0.3.0
        ```

        GCP US 이외의 리전에는 `-e LANGSMITH_ENDPOINT=<endpoint>`를 추가하세요. 대신 파일에서 키를 읽으려면 `LANGSMITH_API_KEY_FILE`을 파일 경로로 설정하세요.

    네트워크에 아웃바운드 프록시가 필요하면 커넥터는 `HTTPS_PROXY`를 따릅니다. 커넥터가 전달하는 모든 요청을 로그에 기록하려면 `LOG_LEVEL=debug`를 설정하세요. Helm에서는 `connector.deployment.extraEnv`를 통해 설정합니다.

6. **터널이 연결되었는지 확인하기**

    커넥터가 시작되고 몇 초 안에 터널에 **Connected**가 표시되고, 커넥터가 처리하는 각 대상이 터널 URL과 함께 나열됩니다.

    ![Connected와 사용 가능한 HTTP 대상 두 개가 각각 터널 URL 및 복사 버튼과 함께 표시된 터널 세부 정보](../../langsmith/img/tunnels-connected.png.webp)

    자신의 머신에서 대상을 확인하려면 조직의 API 키를 사용해 대상의 터널 URL로 요청을 보내세요.

    ```bash
    curl -H "X-Api-Key: $LANGSMITH_API_KEY" https://<handle>.tunnels.smith.langchain.com/
    ```

    응답은 서비스에서 옵니다. 유효한 API 키가 없는 요청은 `connection access denied`와 함께 `403`을 반환합니다.

    터널이 **Waiting for connector**에 머물러 있으면 커넥터의 로그를 확인하세요. 커넥터는 연결에 실패할 때마다 이유와 함께 경고를 로그에 기록하고 다시 시도합니다. 흔한 원인은 Organization Admin 또는 Organization Operator 역할이 없는 API 키, 잘못된 터널 ID, 비활성화된 터널입니다.

### 대상

각 대상은 이름과 주소로 이루어집니다.

- **이름**: 1~63자. 소문자로 시작하며 소문자, 숫자, 밑줄만 포함합니다.
- **주소**: 경로가 없는 `http://host:port` 또는 `https://host:port`. LangSmith는 HTTP와 HTTPS 대상에만 접근할 수 있습니다.

커넥터 하나는 최대 256개의 대상을 처리할 수 있습니다. 대상을 추가하거나 변경하려면 커넥터의 구성을 업데이트하고 `helm upgrade` 등으로 커넥터를 다시 시작하세요.

## 터널 URL 사용하기

대상 옆의 **Copy tunnel URL**을 선택해 URL을 복사합니다. 터널 URL은 `https://<handle>.tunnels.smith.langchain.com` 형식이며, 다른 리전에서는 도메인에 리전이 들어갑니다(예: `tunnels.eu.smith.langchain.com`). `GET /v1/connections/{tunnel_id}/targets`로 터널의 대상과 URL을 나열할 수도 있습니다.

다음 위치에서 서비스 주소 대신 터널 URL을 사용할 수 있습니다.

- [모델 구성](model-configurations.md)과 [사용자 지정 모델 엔드포인트](custom-endpoint.md)의 기본 URL. 해당 모델을 사용하는 플레이그라운드, 실험, 온라인 평가자에 적용됩니다.
- [LangSmith Fleet](https://docs.langchain.com/langsmith/fleet)의 모델 기본 URL 또는 MCP 서버 URL.
- OAuth를 사용하는 MCP 서버의 토큰 엔드포인트. 인가 엔드포인트는 브라우저에서 계속 접근할 수 있어야 하므로 터널 URL일 수 없습니다.
- 에이전트의 자체 코드에서 호출하는 경우, LangSmith Cloud의 [Agent Server](deploy-to-cloud.md). [Agent Server에서 터널 호출하기](#call-a-tunnel-from-an-agent-server)를 참고하세요.

다음 사항에 유의하세요.

- 터널 URL은 HTTPS만 사용합니다.
- 터널을 통한 요청은 리디렉션을 따르지 않습니다.
- 터널을 통해 접근하는 모델은 구성에 자체 API 키가 필요합니다. LLM 인증 프록시 자격 증명은 터널을 통해 전송되지 않습니다.
- 대상은 30초 안에 응답을 시작해야 합니다. 단일 요청은 최대 1시간 동안 스트리밍할 수 있으며, 요청 본문은 최대 32 MiB입니다.

## Agent Server에서 터널 호출하기

LangSmith Cloud의 Agent Server에서 실행되는 에이전트는 자체 코드에서 터널 URL을 호출할 수 있습니다. 워크스페이스와 관계없이 터널의 조직에 있는 모든 Agent Server가 터널을 호출할 수 있습니다. Agent Server의 LangSmith API 키를 `X-Api-Key` 헤더로 보내세요. 키를 만들 필요는 없습니다. 컨트롤 플레인이 만드는 모든 Agent Server에 `LANGSMITH_API_KEY`를 설정합니다. 자세한 내용은 [LangSmith 통합](control-plane.md#langsmith-integration)을 참고하세요.

```python
import os

import httpx

TUNNEL_URL = "https://<handle>.tunnels.smith.langchain.com"

response = httpx.get(
    TUNNEL_URL,
    headers={"X-Api-Key": os.environ["LANGSMITH_API_KEY"]},
)
```

LangSmith는 키를 확인하고 제거한 다음 요청을 서비스로 전달합니다. 키가 없는 요청은 `connection access denied`와 함께 `403`을 반환합니다.

`Authorization` 헤더는 변경 없이 그대로 전달됩니다. 서비스가 대신 자체 `X-Api-Key`나 `Cookie` 헤더를 요구한다면 `X-Tunnel-Origin-X-Api-Key`나 `X-Tunnel-Origin-Cookie`로 보내세요. LangSmith는 요청이 서비스에 도달하기 전에 헤더 이름을 원래대로 바꿉니다.

```python
headers = {
    "X-Api-Key": os.environ["LANGSMITH_API_KEY"],
    "X-Tunnel-Origin-X-Api-Key": os.environ["MY_SERVICE_API_KEY"],
}
```

## 보안

### 아웃바운드 전용 연결

커넥터는 포트 443에서 TLS를 통해 해당 리전의 LangSmith API 엔드포인트로 아웃바운드 웹소켓 연결을 만듭니다. LangSmith를 위해 인바운드 포트를 열거나 방화벽 규칙을 변경할 필요가 없으며, 커넥터 파드는 포트를 노출하지 않습니다.

### 인증과 인가

- **커넥터**: 커넥터는 터널을 연결할 권한이 있는 조직 API 키로 인증합니다. LangSmith는 터널이 활성화된 동안에만 커넥터를 받아들입니다.
- **각 요청**: LangSmith는 터널 URL에 대한 모든 요청을 인가합니다. 호출자는 터널 조직의 구성원을 대신해 동작하는 LangSmith 서비스이거나, 해당 조직의 API 키를 제시해야 합니다. 터널은 활성화되어 있어야 합니다. 터널 URL은 비밀이 아니며 그 자체로는 어떤 접근 권한도 부여하지 않습니다.

### 네트워크가 노출하는 것

- LangSmith는 커넥터에 대상 이름만 보냅니다. 커넥터는 자체 구성에서 이름을 조회하고 구성에 없는 이름은 거부하므로, LangSmith는 구성된 대상에만 접근할 수 있습니다.
- 커넥터는 클라우드 메타데이터 주소에 연결하지 않습니다.
- HTTP 대상의 경우 요청에 올바른 `Host` 헤더가 포함되도록 대상의 호스트와 포트를 LangSmith와 공유합니다.

### 헤더

LangSmith는 요청이 서비스에 도달하기 전에 자체 자격 증명과 신원 헤더를 제거합니다. 제거되는 헤더는 `X-Service-Key`, `X-Api-Key`, `X-Tenant-Id`, `X-Organization-Id`, `X-User-Id`, `X-Data-Plane-Auth`, `Cookie`와 `X-Langsmith-` 또는 `X-Langchain-`으로 시작하는 모든 헤더입니다. `Authorization`은 그대로 전달되므로 베어러 토큰으로 인증하는 서비스는 변경 없이 동작합니다.

서비스가 자체 `X-Api-Key`나 `Cookie` 헤더로 인증한다면, LangSmith 기능은 구성한 헤더를 서비스에 전달합니다. 자체 코드에서는 [Agent Server에서 터널 호출하기](#call-a-tunnel-from-an-agent-server)에 설명된 대로 `X-Tunnel-Origin-` 접두사를 붙여 헤더를 보내세요. `X-Tenant-Id`처럼 LangSmith의 신원 헤더와 이름이 같은 헤더는 서비스에 절대 도달하지 않습니다.

### 암호화

- LangSmith와 커넥터 사이의 트래픽은 TLS로 암호화된 웹소켓 연결 안에서 이동합니다.
- LangSmith는 터널 URL의 TLS를 종료하고, 각 요청을 커넥터로 라우팅하기 위해 메모리에서 처리합니다.
- 커넥터와 서비스 사이의 트래픽을 암호화하려면 `https://` 대상을 사용하세요. 커넥터는 시스템 인증 기관을 기준으로 서비스의 인증서를 검증합니다. 사설 인증 기관을 신뢰하려면 커넥터에 `SSL_CERT_FILE`을 설정하세요. `http://` 대상으로 가는 트래픽은 네트워크 안에서 암호화되지 않습니다.

### 로깅과 데이터 저장

LangSmith는 터널을 통해 전송된 요청이나 응답 본문을 로그에 기록하지 않습니다. 실패한 요청에 대해서는 터널, 조직, 대상, 상태, 오류를 기록합니다. LangSmith는 커넥터에 도달하는 데 필요한 라우팅 정보만 저장합니다.

커넥터도 요청이나 응답 본문을 로그에 기록하지 않습니다. 기본적으로 접근할 수 없는 대상 같은 실패만 기록합니다. debug 수준에서는 각 요청의 대상, 주소, 소요 시간, 크기도 기록합니다.

### 접근 권한 취소하기

LangSmith가 서비스에 접근하지 못하게 하려면 **Settings** > **Tunnels**에서 터널을 비활성화하거나 삭제하세요. 그러면 LangSmith는 해당 터널 URL에 대한 요청을 거부하고 새 커넥터 연결도 거부합니다. 커넥터를 중지하거나 커넥터의 API 키를 취소할 수도 있습니다.
