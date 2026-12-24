<!-- 원문: https://docs.langchain.com/langsmith/byoc-usage | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# BYOC 사용하기

여러 엔드포인트로 추적하는 방법과 서비스별 경로 접두사를 포함해 추적 트래픽과 API 트래픽을 LangSmith BYOC 데이터 플레인으로 라우팅합니다.

데이터 플레인이 활성화되면 그 워크스페이스의 모든 API 트래픽은 LangSmith 클라우드 백엔드가 아니라 데이터 플레인 엔드포인트로 갑니다. 이 페이지는 요청을 올바른 서비스로 라우팅하는 방법을 설명합니다.

LangSmith UI는 선택한 워크스페이스를 기준으로 올바른 데이터 플레인으로 라우팅합니다. Chrome과 Edge 사용자는 먼저 [로컬 네트워크 접근을 허용](#allow-local-network-access-in-chrome-and-edge)해야 할 수 있습니다. 이 페이지의 나머지 내용은 직접 작성한 클라이언트 코드와 직접 API 호출에 적용됩니다.

## 조직, 데이터 플레인, 워크스페이스

BYOC 배포는 표준 LangSmith [리소스 계층 구조](administration-overview.md#resource-hierarchy)에 한 단계를 추가합니다. 조직과 워크스페이스 사이에 놓이는 데이터 플레인입니다.

- **조직**: 최상위 단계입니다. 사용자, 역할, 청구, SSO 구성, API 키는 조직에 속하며 컨트롤 플레인에 있습니다.
- **데이터 플레인**: 조직에 속하며 데이터의 물리적 분리를 나타냅니다. 한 조직은 조직과 같은 클라우드 제공자에서 하나 이상의 클라우드 계정과 리전에 걸쳐 여러 데이터 플레인을 가질 수 있습니다. 여기서 클라우드 계정은 AWS 계정, GCP 프로젝트, Azure 구독을 뜻합니다.
- **워크스페이스**: 정확히 하나의 데이터 플레인에 속하며, 워크스페이스를 만들 때 선택합니다. 생성한 뒤에는 워크스페이스를 다른 데이터 플레인으로 옮길 수 없습니다. 트레이스, 데이터셋, 실험, 기타 에이전트 데이터는 워크스페이스에 있습니다.

![BYOC 배포의 중첩 구조 다이어그램. 조직 하나에 데이터 플레인 두 개가 있으며 각각 물리적 분리로 표시되어 있습니다. 첫 번째는 us-east-1에, 두 번째는 eu-west-1에 있습니다. 각 데이터 플레인은 팀마다 워크스페이스 하나를 담고 있으며, 모든 워크스페이스는 데이터 플레인 안의 논리적 분리로 표시되어 있습니다.](../../langsmith/img/byoc-org-structure.png.webp)

데이터의 물리적 분리에는 데이터 플레인을, 데이터 플레인 안의 논리적 분리에는 워크스페이스를 사용하세요. 데이터 플레인을 나누는 일반적인 방법은 다음과 같습니다.

- **리전별**: 민감한 에이전트 데이터를 특정 리전에 두기 위해 미국에 하나, EU에 하나처럼 나눕니다.
- **환경별, 리전별**: 프로덕션 데이터와 개발 데이터를 별도의 클라우드 계정에 두기 위해 같은 리전에 프로덕션 데이터 플레인과 개발 데이터 플레인을 둡니다.
- **사업부별**: 각 사업부가 자체 클라우드 계정을 소유하는 경우입니다.

데이터 플레인 아래에서 워크스페이스 격리는 클라우드나 셀프 호스팅과 똑같이 동작합니다. 자세한 내용은 [관리 개요](administration-overview.md)와 [워크로드 격리](workload-isolation.md)를 참고하세요.

## 데이터 플레인 엔드포인트 찾기

각 데이터 플레인에는 기본 URL이 있습니다. **Settings > Data Planes**로 이동하면 각 데이터 플레인과 그 상태, API URL을 볼 수 있습니다.

!!! warning

    데이터 플레인은 기본적으로 비공개 엔드포인트로 프로비저닝됩니다. 비공개 엔드포인트에 연결하려면 네트워크 피어링, VPN, Tailscale 같은 비공개 연결이 필요합니다.

클라우드별 연결 옵션은 [AWS의 교차 계정 접근](byoc-operations-aws.md#cross-account-access), [GCP에서 고객의 네트워크 연결하기](byoc-networking-gcp.md#connect-your-network), [Azure의 BYOC 온보딩](byoc-onboarding-azure.md#create-a-data-plane)을 참고하세요.

## Chrome과 Edge에서 로컬 네트워크 접근 허용하기

비공개 데이터 플레인의 워크스페이스를 열면 LangSmith UI는 LangSmith 사이트에서 데이터 플레인의 비공개 주소로 요청을 보냅니다. Chrome과 Edge는 이를 로컬 네트워크 요청으로 취급하고 사용자마다 허용할지 묻습니다. 사용자가 이 메시지를 차단하거나 무시하면 비공개 네트워크에 있더라도 UI가 데이터 플레인에 연결할 수 없고 네트워크 접근 오류를 표시합니다.

LangSmith UI URL은 조직을 호스팅하는 클라우드에 따라 다릅니다. [리전과 클라우드 제공자](byoc.md#regions-and-cloud-providers)를 참고하세요.

사용자 한 명에게 접근을 허용하려면 다음을 수행합니다.

1. 사용하는 클라우드의 LangSmith UI를 엽니다.
1. 주소 표시줄 왼쪽의 아이콘을 클릭합니다.
1. 목록에 **Local network access**가 있으면 **Allow**로 설정합니다. 없으면 Chrome에서는 **Site settings**, Edge에서는 **Permissions for this site**를 클릭하고 **Local network access**를 **Allow**로 설정합니다.
1. 페이지를 새로 고칩니다.

조직의 모든 사용자에게 접근을 허용하려면 관리형 브라우저 정책을 배포합니다. Chrome과 Edge는 같은 정책 이름을 사용합니다.

- `LocalNetworkAllowedForUrls`: 최근 Chrome 버전과 Edge 146 이상에서 쓰는 현재 정책입니다.
- `LocalNetworkAccessAllowedForUrls`: 이전 브라우저 버전을 위한 예전 정책입니다.

여러 버전이 섞여 있다면 둘 다 설정하세요. 이 예제는 AWS UI URL을 사용합니다. 사용하는 클라우드의 URL로 바꾸세요.

```json
{
  "LocalNetworkAllowedForUrls": ["https://aws.smith.langchain.com"],
  "LocalNetworkAccessAllowedForUrls": ["https://aws.smith.langchain.com"]
}
```

각 정책에는 데이터 플레인 URL이 아니라 요청을 보내는 사이트, 즉 LangSmith UI URL을 나열합니다. 따라서 나중에 추가하는 데이터 플레인에도 적용됩니다. 정책이 적용되는지 확인하려면 `chrome://policy`나 `edge://policy`를 여세요.

!!! note

    이 설정은 비공개 연결을 대신하지 않습니다. 사용자에게는 여전히 VPN처럼 데이터 플레인으로 가는 네트워크 경로가 필요합니다.

## 데이터 플레인으로 추적하기

예제를 실행하기 전에 [에이전트를 만들고 에이전트 주소 지정을 구성](create-an-agent.md#configure-tracing-for-the-agent)하세요.

데이터 플레인에 있는 워크스페이스로 트레이스를 보내려면 LangSmith SDK가 데이터 플레인 엔드포인트를 가리키게 하고, 그 데이터 플레인의 워크스페이스로 범위가 지정된 API 키로 인증합니다.

```bash
export LANGSMITH_TRACING=true
export LANGSMITH_API_KEY="<your-api-key>"
export LANGSMITH_ENDPOINT="https://<data_plane_host>"
```

!!! warning

    `LANGSMITH_API_KEY`는 대상 데이터 플레인 안의 워크스페이스에서 만드세요. 트레이스는 테넌트 범위이므로 클라우드 워크스페이스를 포함해 다른 데이터 플레인의 워크스페이스에서 만든 API 키는 거부됩니다.

실행할 수 있는 전체 예제는 [관측 가능성 빠른 시작](observability-quickstart.md)을 따르고 환경 변수를 위의 값으로 바꾸세요.

## API 요청 라우팅하기

기본 URL은 경로 접두사에 따라 서로 다른 서비스로 라우팅됩니다.

| 서비스 | 경로 접두사 | 예시 |
|---------|-------------|---------|
| LangSmith | 없음 | `https://<data_plane_host>/v1/sessions` |
| OTLP 수집 | `/otel` | `https://<data_plane_host>/otel/v1/traces` |
| LangSmith Agent Server | `/api-host` | `https://<data_plane_host>/api-host/v2/deployments` |
| LLM Gateway | `/gateway` | `https://<data_plane_host>/gateway/v1/chat/completions` |

LangSmith API는 `/api` 접두사도 받으므로 `https://<data_plane_host>/api/v1/sessions`도 같은 엔드포인트에 연결됩니다. SDK는 [데이터 플레인으로 추적하기](#trace-to-a-data-plane)에서 보인 것처럼 접두사 없는 데이터 플레인 호스트를 사용합니다.

## 여러 엔드포인트로 추적하기

클라우드와 데이터 플레인 양쪽으로, 또는 여러 데이터 플레인으로 추적하려면 다음 패턴을 사용하세요. 예제는 AWS 클라우드 API URL인 `https://aws.api.smith.langchain.com`을 사용합니다. 조직을 호스팅하는 LangSmith 인스턴스의 API URL로 바꾸세요.

### 두 엔드포인트에 이중으로 쓰기

여러 엔드포인트에 쓰려면 `LANGSMITH_RUNS_ENDPOINTS`를 설정합니다. 이 복제 설정은 각 에이전트 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)을 `project_name`으로 사용합니다.

```bash
export LANGSMITH_RUNS_ENDPOINTS='[
  {"api_url": "https://aws.api.smith.langchain.com", "api_key": "ls__key1", "project_name": "<cloud-environment-tracer-session-name>"},
  {"api_url": "https://<data_plane_host>", "api_key": "ls__key2", "project_name": "<byoc-environment-tracer-session-name>"}
]'
```

<a id="choose-the-destination-in-application-logic"></a>

### 에이전트 로직에서 대상 선택하기

런타임에 추적할 위치를 결정하려면 엔드포인트마다 클라이언트를 만들고 그중에서 선택합니다. `LANGSMITH_CLOUD_PROJECT`와 `LANGSMITH_BYOC_PROJECT`를 해당 에이전트 환경의 `tracer_session_name` 값으로 설정합니다.

```python
import os

from langsmith import Client, traceable, tracing_context

CLOUD_ENDPOINT = "https://aws.api.smith.langchain.com"
BYOC_ENDPOINT = "https://<data_plane_host>"

def require_env(name: str) -> str:
    value = os.getenv(name)
    if not value:
        raise RuntimeError(f"Missing required environment variable: {name}")
    return value

cloud_client = Client(
    api_key=require_env("LANGSMITH_CLOUD_API_KEY"),
    api_url=CLOUD_ENDPOINT,
    workspace_id=os.getenv("LANGSMITH_CLOUD_WORKSPACE_ID"),
)

byoc_client = Client(
    api_key=require_env("LANGSMITH_BYOC_API_KEY"),
    api_url=BYOC_ENDPOINT,
    workspace_id=os.getenv("LANGSMITH_BYOC_WORKSPACE_ID"),
)

def get_workspace_routing(tenant_id: str):
    """Select the tracing destination for this tenant."""
    if tenant_id.startswith("byoc_"):
        return byoc_client, require_env("LANGSMITH_BYOC_PROJECT")
    return cloud_client, require_env("LANGSMITH_CLOUD_PROJECT")

@traceable
def run_agent_workflow(query: str):
    return f"Processed: {query}"

def handle_request(tenant_id: str, query: str):
    client, project_name = get_workspace_routing(tenant_id)

    with tracing_context(enabled=True, client=client, project_name=project_name):
        return run_agent_workflow(query)
```

## 함께 보기

- [BYOC 개요](byoc.md)
- [AWS](byoc-onboarding-aws.md), [GCP](byoc-onboarding-gcp.md), [Azure](byoc-onboarding-azure.md)의 BYOC 온보딩
- [AWS](byoc-architecture-aws.md), [GCP](byoc-architecture-gcp.md), [Azure](byoc-architecture-azure.md)의 BYOC 아키텍처
