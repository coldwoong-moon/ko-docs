<!-- 원문: https://docs.langchain.com/langsmith/model-configurations | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 모델 설정 관리하기

모델 설정을 관리하고 LangSmith 기능 전반에서 사용 가능 여부를 제어합니다.

모델 설정은 LangSmith 기능이 AI 제공자를 호출할 때 사용하는 모델과 매개변수를 정의합니다. 설정을 한 번 만들면 다음 기능 중 어디에서나 활성화할 수 있습니다.

- [**플레이그라운드**](prompt-engineering-concepts.md)
- [**평가자**](evaluation.md)
- [**Fleet**](fleet/index.md)
- [**Engine**](https://docs.langchain.com/langsmith/ask-engine)
- [**Insights**](insights.md)
- [**LLM Gateway**](llm-gateway-model-configurations.md)

설정은 두 범위 중 하나에 속합니다.

- **[워크스페이스](#workspace-scoped-model-configurations)**: 해당 [워크스페이스](administration-overview.md#workspaces)에서만 사용할 수 있습니다. 이 설정을 만들고, 편집하고, 삭제하려면 [Workspace Admin](rbac.md#workspace-admin)에 포함된 `workspaces:manage-model-configs`가 필요합니다.
- **[조직](#organization-scoped-model-configurations)**: 조직의 모든 워크스페이스와 공유되며, 셀프 호스팅과 Cloud Enterprise에서만 사용할 수 있습니다. 이 설정을 만들려면 `organization:manage-model-configs`가 필요합니다.

기능 기본값과 제공자 제한에는 별도의 권한이 사용됩니다. [기능 접근 구성하기](#configure-feature-access)를 참고하세요.

설정에 [OAuth 클라이언트 자격 증명](#oauth-client-credentials)을 포함할 수도 있습니다. 그러면 LangSmith가 정적 API 키를 사용하는 대신 요청 시점에 IdP에서 수명이 짧은 베어러 토큰을 발급받습니다.

개인 조직에서는 워크스페이스 설정 경로에 **Workspace** 단계가 없습니다. **Settings** > **Models**를 직접 여세요.

## 기능 접근

**Feature Access** 탭에는 LangSmith 기능별로 제공자와 모델의 사용 가능 여부를 독립적으로 제어하는 표가 있습니다.

| **기능** | **모델 선택 방식** |
|---------|---------------------------|
| Playground | 모든 모델 제어: 모든 매개변수를 보고 조정합니다. 내장 모델이 없으며 워크스페이스 설정에 의존합니다. |
| Evaluators | 모든 모델 제어: 모든 매개변수를 보고 조정합니다. 내장 모델이 없으며 워크스페이스 설정에 의존합니다. |
| Fleet | 기본적으로 엄선된 목록에서 선택합니다. 사용자 지정 워크스페이스 설정을 추가할 수도 있습니다. |
| Chat 또는 Ask Engine | 기본적으로 엄선된 목록에서 선택합니다. 사용자 지정 워크스페이스 설정을 추가할 수도 있습니다. |
| Insights(Thinking) | 심층 분석에 사용하는 모델. 기본적으로 제공자 추천이 포함된 엄선된 목록에서 선택합니다. 사용자 지정 워크스페이스 설정을 추가할 수도 있습니다. |
| Insights(Summarization) | 가벼운 요약에 사용하는 모델. 기본적으로 제공자 추천이 포함된 엄선된 목록에서 선택합니다. 사용자 지정 워크스페이스 설정을 추가할 수도 있습니다. |

모든 기능이 사용자 지정 워크스페이스 설정을 지원하므로, 기본적으로 엄선된 목록을 표시하는 기능에서도 어떤 제공자나 모델이든 사용할 수 있습니다.

!!! note

    **Insights**는 분석용과 요약용으로 별도의 두 행을 사용합니다. 어느 행에서든 호환되지 않는 제공자나 권장되지 않는 모델을 선택하면 UI에 경고가 표시됩니다.

### 기능 접근 구성하기

필요한 권한은 변경 내용에 따라 다릅니다.

- **기본 모델**: `workspaces:settings:manage` 또는 `workspaces:manage`.
- **제공자와 내장 모델 제한**: `workspaces:security-policy:manage` 또는 `workspaces:manage`.
- **워크스페이스 범위 설정의 사용 가능 여부**: `workspaces:manage-model-configs`.
- **조직 범위 설정의 사용 가능 여부**: 선택기를 열려면 `workspaces:manage-model-configs`, 변경을 저장하려면 `organization:manage-model-configs`. 변경은 모든 워크스페이스에 적용됩니다.

기능의 현재 기본값인 모델을 비활성화하면 기본값도 지워지므로 `workspaces:settings:manage`나 `workspaces:manage`도 필요합니다.

[UI](https://smith.langchain.com)에서 기능 접근을 구성하려면 다음과 같이 하세요.

1. **Settings** > **Workspace** > **Models** > **Feature Access**로 이동합니다.
1. 구성할 기능을 찾습니다.
1. 기능의 **Enabled Providers** 열에서 선택기를 열고 제공자를 켜거나 끕니다.
1. 기능의 **Available Models** 열에서 선택기를 열고 사용자가 선택할 수 있는 모델을 고릅니다.
1. **Default Model** 드롭다운으로 사용자가 기능을 열 때 미리 선택되는 모델을 설정합니다.

!!! note

    조직이 비활성화한 제공자는 이 표에 잠긴 상태로 표시됩니다. 워크스페이스 관리자는 이를 활성화할 수 없습니다. [조직 전체 제공자 제어](#organization-wide-provider-control)를 참고하세요.

## 조직 전체 제공자 제어

제공자의 사용 가능 여부는 두 수준에서 제어됩니다.

- **조직**(조직 관리자): **전체 조직**에 대해 제공자를 켜거나 끕니다. 모든 [워크스페이스](administration-overview.md#workspaces)의 Feature Access 표에 있는 모든 기능에 적용됩니다.
- **워크스페이스**(워크스페이스 관리자): [기능 접근](#feature-access)을 사용해 단일 워크스페이스 안에서 **기능별로** 제공자를 제한합니다.

조직 수준이 우선합니다. 조직에서 비활성화된 제공자는 각 워크스페이스의 Feature Access 표에 **잠긴** 상태로 표시됩니다. 워크스페이스 관리자는 이를 볼 수 있지만 다시 활성화할 수는 없습니다. 워크스페이스는 조직이 허용하는 제공자 중에서만 선택합니다.

이 설정은 [LLM Gateway](llm-gateway.md) 요청을 차단하지 않습니다. 게이트웨이가 허용하는 제공자와 모델을 제어하려면 [모델 접근 정책](llm-gateway-model-access-policies.md)을 사용하세요.

조직 전체 제공자를 관리하려면 [Organization Admin](rbac.md#organization-admin)과 Organization Operator 역할에 포함된 `organization:security-policy:manage`가 필요하며, LangSmith [Cloud](cloud.md)와 [셀프 호스팅](self-hosted.md)의 조직(개인 계정 제외)에서 사용할 수 있습니다.

### 조직에서 제공자 비활성화하기

1. **Settings** > **Organization** > **Models**로 이동하고, 탭이 표시되면 **Providers**를 선택합니다.
1. 조직 전체에서 비활성화하려면 제공자를 끄고, 다시 활성화하려면 켭니다.

## 워크스페이스 범위 모델 설정

**Settings** > **Workspace** > **Models** > **Configurations** 아래의 표에는 워크스페이스의 이름이 지정된 모델 설정이 나열됩니다. LangSmith에서 만든 설정([플레이그라운드](managing-model-configurations.md)에서 만든 것 포함)이 여기에 표시되며, [Feature Access](#configure-feature-access)에서 어떤 기능에든 활성화할 수 있습니다.

### 설정 만들기

1. **Settings** > **Workspace** > **Models** > **Configurations**로 이동합니다.
1. **Create**를 클릭합니다.
1. **Provider**와 **Model**을 선택합니다.
1. **API Key Name**을 입력합니다. 제공자 API 키를 저장하는 워크스페이스 시크릿의 이름입니다.
1. 필요에 따라 매개변수를 조정합니다. 매개변수는 다음 섹션으로 묶여 있습니다.

    - **표준 샘플링 설정**: temperature, top P, top K, presence penalty, frequency penalty, 최대 출력 토큰
    - **추론**: 추론 강도(reasoning effort), 서비스 등급
    - **제공자 구성**: 제공자 API, 기본 URL
    - **옵션**: 중지 시퀀스, 시드, JSON 모드, 추가 헤더, 초당 요청 수, 추가 매개변수

    사용할 수 있는 매개변수는 제공자마다 다릅니다. 자세한 내용은 제공자의 문서를 참고하세요.

1. **Save**를 클릭하고 프리셋 이름을 입력한 다음 **Save preset**을 클릭합니다.

새 설정은 플레이그라운드와 평가자에서 사용할 수 있습니다. Fleet, Engine, Insights에서 사용하려면 [Feature Access](#configure-feature-access)에서 해당 기능의 **Available Models** 열에서 선택하세요.

### 설정 편집하기

1. **Configurations** 탭에서 설정 옆의 더보기 메뉴를 클릭합니다.
1. **Edit**를 선택합니다.
1. 설정을 변경하고 **Update**를 클릭합니다. 확인하려면 **Update**를 다시 클릭합니다.

### 설정 삭제하기

1. **Configurations** 탭에서 설정 옆의 더보기 메뉴를 클릭합니다.
1. **Delete**를 선택하고 확인합니다.

## 조직 범위 모델 설정

!!! note

    조직 범위 모델 설정은 LangSmith [셀프 호스팅](self-hosted.md)과 [Cloud Enterprise](https://docs.langchain.com/langsmith/pricing-plans)에서만 사용할 수 있습니다.

    셀프 호스팅 설치에서 조직 범위 모델 설정을 사용하려면 Helm 차트 버전 `0.17.0-rc.42` 이상과 애플리케이션 버전 `0.17.28rc1` 이상이 필요합니다.

[조직 관리자](rbac.md#organization-admin)는 조직 수준에서 모델 설정을 만들 수 있으므로, 워크스페이스마다 복제하지 않고도 하나의 설정을 조직의 모든 [워크스페이스](administration-overview.md#workspaces)에서 사용할 수 있습니다.

워크스페이스 **Configurations**에는 워크스페이스 범위 설정만 나열됩니다. 조직 범위 설정은 조직 설정에서 찾으세요. 공유 설정의 기능 사용 가능 여부를 변경하면 모든 워크스페이스에 적용됩니다. 필요한 권한은 [기능 접근 구성하기](#configure-feature-access)를 참고하세요. 한 워크스페이스에 별도의 사용 가능 여부 설정이 필요하면 워크스페이스 범위 설정을 만드세요.

### 조직 범위 설정 만들기

조직 범위 설정을 만들려면 `organization:manage-model-configs`가 필요합니다. 다음과 같이 하세요.

1. **Settings** > **Organization** > **Models**로 이동하고, 탭이 표시되면 **Configurations**를 선택합니다.
1. **Create**를 클릭합니다.
1. **Provider**와 **Model**을 선택하고 나머지 필드를 채웁니다.
1. **Save**를 클릭하고 프리셋 이름을 입력한 다음 **Save preset**을 클릭합니다.

워크스페이스 설정과 마찬가지로 새 조직 범위 설정은 플레이그라운드와 평가자에서 사용할 수 있습니다. Fleet, Engine, Insights에서 사용하려면 [Feature Access](#configure-feature-access)에서 활성화하세요. 변경은 모든 워크스페이스에 적용됩니다.

### 제한 사항

조직 범위 설정을 사용할 때는 다음 제약에 유의하세요.

- **범위는 변경할 수 없습니다.** 조직 범위로 저장된 설정은 워크스페이스 범위로 바꿀 수 없고, 워크스페이스 범위 설정은 조직 범위로 승격할 수 없습니다. 범위를 바꿔야 한다면 새 설정을 만드세요.
- **이름이 충돌하면 워크스페이스가 우선합니다.** 워크스페이스 설정과 조직 범위 설정의 이름이 같으면 워크스페이스 버전이 우선합니다.
- **시크릿 저장 위치.** LangChain Cloud(BYOC 제외)에서는 조직 범위 설정의 시크릿이 LangChain Cloud 컨트롤 플레인에 저장됩니다. BYOC 배포에서는 데이터 플레인 전환기를 사용해 모델 시크릿이 기록되는 위치를 구성할 수 있습니다.

## 개인 키

**Personal Keys** 탭을 사용해 Fleet 에이전트용 자체 모델 제공자 키를 관리하세요. 조직이 Fleet에 개인 모델 키를 요구하고 Fleet 에이전트를 편집할 권한이 있으면 이 탭을 사용할 수 있습니다.

**Settings** > **Workspace** > **Models** > **Personal Keys**로 이동하세요.

## OAuth 클라이언트 자격 증명

!!! note

    OAuth 클라이언트 자격 증명은 LangSmith [Cloud](cloud.md)와 버전 `0.16.0-rc.6` 이상을 실행하는 [셀프 호스팅](self-hosted.md) 배포에서 사용할 수 있습니다.

모델 설정이 OAuth2 게이트웨이 뒤에 있으면 정적 API 키를 배포하는 대신 OAuth `client_credentials`를 설정에 직접 저장할 수 있습니다. LangSmith는 요청 시점에 이 자격 증명을 수명이 짧은 베어러 토큰으로 교환하고, 아웃바운드 LLM 호출에 `Authorization: Bearer <token>`으로 첨부하고, 만료되기 전에 토큰을 갱신합니다. 이는 워크스페이스를 [LLM 인증 프록시](llm-auth-proxy-self-hosted.md)로 라우팅하는 대신 설정별로 직접 구성하는 방법이며, 설정마다 둘 중 하나만 사용할 수 있습니다.

OAuth 클라이언트 자격 증명은 사용자 지정 모델 설정을 지원하는 모든 [플랜](https://docs.langchain.com/langsmith/pricing-plans)에서 사용할 수 있습니다. **Use Custom OAuth** 토글은 베어러 토큰 제공자(OpenAI, Anthropic, OpenAI 호환 엔드포인트 등)에 적용되며, 네이티브 클라우드 신원으로 인증하는 Bedrock, Gemini Enterprise Agent Platform, Google GenAI에서는 지원되지 않습니다. 이 토글은 **LangServe (Deprecated)** 프리셋에서도 숨겨집니다.

### 모델 설정에 OAuth 구성하기

OAuth를 구성하려면 [Workspace Admin](rbac.md#workspace-admin) 역할이나 `workspaces:manage-model-configs` 권한이 있는 [사용자 지정 역할](rbac.md#custom-roles)이 필요합니다. 권한이 없는 구성원에게는 OAuth 필드가 비활성화되고 시크릿 힌트가 마스킹되어 표시됩니다. [LangSmith UI](https://smith.langchain.com)에서 다음과 같이 하세요.

1. **Settings** > **Workspace** > **Models** > **Configurations**로 이동합니다.
1. **Create**를 클릭하거나, 설정의 더보기 메뉴를 열고 **Edit**를 선택합니다.
1. 호환되는 제공자를 선택하고 평소처럼 모델 매개변수를 구성합니다.
1. **Use Custom OAuth**를 켭니다.
1. OAuth 필드를 채웁니다.

    - **Token URL**: IdP 토큰 엔드포인트. 예: `https://login.example.com/oauth/token`.
    - **Client ID**: OAuth 클라이언트 식별자.
    - **Client Secret**: OAuth 클라이언트 시크릿. 저장 시 암호화됩니다.
    - **Token Endpoint Auth Method**: `client_secret_basic` 또는 `client_secret_post`.
    - **Extra parameters**: 토큰 요청 본문으로 보내는 키/값 행. `scope`, `audience`, `resource`나 IdP가 요구하는 그 밖의 매개변수에 사용하세요. 여러 스코프를 보낼 때는 값마다 행을 하나씩 추가하세요. 중복된 키는 다중 값 쌍으로 전송됩니다.
    - **Extra headers**: 토큰 요청과 함께 보내는 추가 헤더. `Authorization` 같은 예약된 헤더는 저장할 때 거부됩니다.

1. 설정을 저장합니다.

    - 새 설정은 **Save**를 클릭하고 프리셋 이름을 입력한 다음 **Save preset**을 클릭합니다.
    - 기존 설정은 **Update**를 클릭한 다음, 확인하기 위해 **Update**를 다시 클릭합니다.

![Use Custom OAuth가 켜진 LangSmith Settings의 모델 설정 만들기 모달. Token URL, Client ID, 마스킹된 Client Secret, HTTP Basic으로 설정된 Token Endpoint Auth Method가 표시됩니다.](../../langsmith/img/model-config-oauth-create-light.png.webp)

### 편집 동작

OAuth 필드는 저장된 시크릿을 보호하는 편집 동작을 따릅니다.

- **시크릿 왕복**: 서버는 시크릿을 `********`로 반환합니다. 입력란은 *"Secret is set. Type to replace."* 힌트와 함께 빈 상태로 표시됩니다. 다시 입력하지 않고 제출하면 저장된 시크릿이 바뀌지 않습니다.
- **토글을 꺼도 자격 증명 유지**: **Use Custom OAuth**를 끄면 OAuth 흐름은 비활성화되지만 저장된 필드는 유지됩니다. 다시 켜면 같은 자격 증명을 계속 사용합니다.
- **필드 지우기**: 필드를 명시적으로 지우려면 설정을 편집해 필드를 비우세요.
- **프리셋으로 저장해 복제하기**: 일회성 설정을 새 프리셋으로 저장하면 시크릿이 아닌 OAuth 필드가 새 행으로 복사됩니다. 시크릿은 읽을 수 있게 노출되지 않으므로 옮길 수 없으며, 시크릿을 다시 입력할 때까지 복제본에서 OAuth가 강제로 비활성화됩니다.

### 요청이 처리되는 방식

OAuth가 활성화된 설정으로 요청이 실행되면 LangSmith는 내부 브로커를 통해 베어러를 발급받아 결과를 캐시하고, 캐시된 토큰이 만료될 때까지 모든 아웃바운드 LLM 호출에 그 베어러를 붙입니다.

```mermaid
sequenceDiagram
    autonumber
    participant Caller as LangSmith service<br/>(Playground, Evals, Insights, Engine, Fleet)
    participant Broker as Token broker
    participant Cache as Redis cache
    participant IdP as Customer IdP
    participant LLM as Upstream LLM provider

    Caller->>Broker: Mint token for configuration X
    Broker->>Cache: Lookup cached token for X
    alt Cache hit
        Cache-->>Broker: Cached token
    else Cache miss or expired
        Broker->>IdP: client_credentials grant
        IdP-->>Broker: access_token + expires_in
        Broker->>Cache: Store until expiry
    end
    Broker-->>Caller: access_token
    Caller->>LLM: Request with Authorization: Bearer <token>
    LLM-->>Caller: Response
```

OAuth와 [LLM 인증 프록시](llm-auth-proxy-self-hosted.md) 사이의 라우팅은 조직별이 아니라 설정별로 이루어집니다. 각 요청은 설정의 OAuth 상태에 따라 OAuth나 LLM 인증 프록시로 결정됩니다. 여러 모델을 사용하는 단일 작업(예: Thinking 모델과 Summarization 모델이 별도인 [Insights](insights.md))은 각 모델이 독립적으로 결정되므로 두 흐름을 섞어 사용할 수 있습니다.

### 대체 동작

브로커가 토큰을 발급받을 수 없으면(IdP에 접근할 수 없음, 자격 증명이 유효하지 않음, 요청 준비와 실행 사이에 설정이 삭제됨) 요청은 제공자의 정적 워크스페이스 API 키로 대체됩니다. 워크스페이스 키가 설정되어 있지 않으면 아웃바운드 호출에서 제공자의 401이 발생합니다.

토큰 교체는 캐시된 베어러가 만료된 뒤에만 반영됩니다. IdP에 구성된 액세스 토큰 TTL을 고려해 교체를 계획하세요.

### 적용 범위

OAuth가 활성화된 설정은 모델 설정이 사용되는 모든 곳에서 적용됩니다.

- [**플레이그라운드**](prompt-engineering-concepts.md): 채팅 실행과 실험 실행.
- [**평가자**](evaluation.md): 모든 프롬프트가 OAuth가 활성화된 설정으로 결정되면 LLM 판정자 구성, Reuse, Preview Test, Evaluator Details Test가 모두 워크스페이스 시크릿 요청을 건너뜁니다.
- [**Insights**](insights.md): Thinking과 Summarization 설정이 독립적으로 결정됩니다.
- [**Engine**](https://docs.langchain.com/langsmith/ask-engine)
- [**Fleet**](fleet/index.md)

설정에 OAuth가 활성화되어 있으면 브로커가 요청 시점에 자격 증명을 제공하므로 LangSmith가 그 설정의 워크스페이스 시크릿을 요청하지 않습니다.

[LLM Gateway](llm-gateway-model-configurations.md)는 OAuth 클라이언트 자격 증명을 사용하지 않습니다. `custom/<name>` 게이트웨이 요청은 설정의 API 키 시크릿으로 인증합니다.

### 보안과 감사

- **저장 시 암호화**: 클라이언트 시크릿은 [워크스페이스 시크릿](administration-overview.md#workspaces)에 사용하는 것과 같은 파생 방식으로 Fernet 암호화됩니다.
- **베어러 캐싱**: 액세스 토큰은 만료될 때까지 캐시되며 로그에 절대 기록되지 않습니다.

### 자주 묻는 질문

??? note "하나의 OAuth 자격 증명을 여러 워크스페이스에서 공유할 수 있나요?"

    아니요. OAuth 자격 증명은 워크스페이스 범위인 모델 설정에 저장됩니다. 자격 증명이 같은 IdP 클라이언트를 가리키더라도 각 워크스페이스가 자체 자격 증명을 입력합니다.

??? note "OAuth가 활성화된 설정이 갑자기 정적 워크스페이스 키를 사용하는 이유는 무엇인가요?"

    브로커가 베어러를 발급받을 수 없으면(IdP에 접근할 수 없음, 자격 증명이 유효하지 않음, 요청 준비와 실행 사이에 설정이 삭제됨) 요청은 제공자의 정적 워크스페이스 API 키로 대체됩니다. 모델 설정을 다시 열어 Token URL에 접근할 수 있는지, Client ID와 시크릿이 최신인지, Token Endpoint Auth Method가 IdP가 요구하는 것과 일치하는지 확인하세요.

??? note "클라이언트 시크릿은 어떻게 교체하나요?"

    모델 설정을 편집하고 **Client Secret** 필드에 시크릿을 다시 입력하세요. 저장하면 이전 시크릿을 덮어씁니다. Redis에 캐시된 베어러는 TTL이 만료될 때까지 계속 동작하며, 그 뒤에는 브로커가 교체된 시크릿으로 새 베어러를 발급받습니다.

??? note "OAuth와 LLM 인증 프록시를 함께 사용할 수 있나요?"

    예. 라우팅은 설정별로 이루어집니다. OAuth가 활성화된 설정은 OAuth를 사용하고, 활성화되지 않은 설정은 조직 수준에서 프록시가 활성화되어 있으면 LLM 인증 프록시로 넘어갑니다. 여러 모델을 사용하는 단일 작업에서 두 흐름을 섞을 수 있습니다.
