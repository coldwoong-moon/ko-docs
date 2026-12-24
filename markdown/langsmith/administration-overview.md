<!-- 원문: https://docs.langchain.com/langsmith/administration-overview | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 개요

LangSmith가 조직, 워크스페이스, 리소스를 구성하는 방식과 사용자, API 키, 역할이 동작하는 방식을 알아봅니다.

이 개요는 LangSmith에서 사용자, 조직, 워크스페이스, 에이전트를 관리하는 주제를 다룹니다.

## 리소스 계층 구조

LangSmith는 접근과 데이터를 네 단계로 구성합니다. [조직](#organizations)은 워크스페이스를 포함합니다. 각 [워크스페이스](#workspaces)는 에이전트를 포함합니다. [에이전트](#agents)는 환경별로 트레이스를 정리하고 데이터셋과 프롬프트 같은, 사용자가 다루는 [리소스](#resources)를 묶습니다.

다음 다이어그램은 조직, 워크스페이스, 에이전트, 환경, 리소스 사이의 관계를 보여 줍니다.

```mermaid
%%{init: {"theme":"base","themeVariables":{"fontFamily":"Inter, system-ui, sans-serif","lineColor":"#40668D","primaryColor":"#E5F4FF","primaryTextColor":"#030710","primaryBorderColor":"#006DDD","clusterBkg":"transparent"}}}%%
flowchart TD
    ORG("<div style='padding:2px 6px'><b>Organization</b></div>")
    WSA("<div style='padding:2px 6px'><b>Workspace</b></div>")
    WSB("<div style='padding:2px 6px'><b>Workspace</b></div>")
    AG1("<div style='padding:2px 6px'>Agent</div>")
    AG2("<div style='padding:2px 6px'>Agent</div>")
    AG3("<div style='padding:2px 6px'>Agent</div>")
    AG4("<div style='padding:2px 6px'>Agent</div>")
    ENV("<div style='padding:2px 6px'><b>Environments</b><br/>Traces</div>")
    RES("<div style='text-align:left;padding:2px 6px'><b>Resources</b><br/>&nbsp;•&nbsp; Datasets<br/>&nbsp;•&nbsp; Annotation queues<br/>&nbsp;•&nbsp; Prompts<br/>&nbsp;•&nbsp; Deployments</div>")

    ORG ==> WSA & WSB
    WSA ==> AG1 & AG2
    WSB ==> AG3 & AG4
    AG1 ==> ENV & RES

    classDef neutral fill:#F2FAFF,stroke:#40668D,stroke-width:2px,color:#2F4B68,rx:10,ry:10
    classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710,rx:10,ry:10
    classDef output fill:#EBD0F0,stroke:#885270,stroke-width:2px,color:#441E33,rx:10,ry:10

    class ORG,WSA,WSB process
    class AG1,AG2,AG3,AG4 neutral
    class ENV,RES output
```

### 조직

조직은 모든 워크스페이스에 적용되는 공유 설정을 정의하는, LangSmith 내 사용자의 논리적 묶음입니다. 이 설정은 워크스페이스 안의 에이전트와 리소스가 아니라 조직 전체의 사안을 관장합니다. 일반적인 조직 수준 설정에는 사용자 관리, 싱글 사인온(SSO), OAuth 제공자 설정, 사용자 지정 역할 만들기, 청구, 사용량 추적이 있습니다.

일반적으로 회사마다 조직이 하나 있습니다. 조직은 여러 워크스페이스를 가질 수 있습니다. 설정에 대한 자세한 내용은 [조직 설정하기](https://docs.langchain.com/langsmith/set-up-hierarchy#set-up-an-organization)를 참고하세요.

처음 로그인하면 개인 조직이 자동으로 만들어집니다. 다른 사람과 협업하려면 별도의 조직을 만들고 팀원을 초대할 수 있습니다. 개인 조직과 공유 조직 사이에는 몇 가지 중요한 차이가 있습니다.

| 기능 | 개인 | 공유 |
| --- | --- | --- |
| 최대 워크스페이스 수 | 1 | 플랜에 따라 다름([요금 페이지](https://www.langchain.com/pricing) 참고) |
| 협업 | 사용자를 초대할 수 없음 | 사용자를 초대할 수 있음 |
| 청구: 유료 플랜 | Developer 플랜만 | 그 밖의 모든 플랜 사용 가능 |

### 워크스페이스

!!! info

    워크스페이스는 이전에 Tenant라고 불렀습니다. 전환 기간 동안 일부 코드와 API는 여전히 이전 이름을 참조할 수 있습니다.

워크스페이스는 조직 안에서 사용자, 에이전트, [리소스](#resources)를 논리적으로 묶은 것입니다. 워크스페이스는 흔히 사업부를 격리하는 데 사용되므로 각 사업부의 에이전트와 리소스가 다른 사업부와 분리됩니다.

워크스페이스는 리소스와 접근 제어의 신뢰 경계를 나눕니다. 사용자에게는 워크스페이스 수준에서 권한이 부여되며, 이 권한이 데이터셋, 주석 대기열, 프롬프트를 포함한 그 워크스페이스의 리소스에 대한 접근을 결정합니다. 워크스페이스를 설정하려면 [워크스페이스 설정하기](https://docs.langchain.com/langsmith/set-up-hierarchy#set-up-a-workspace)를 참고하세요. 권한에 대한 자세한 내용은 [워크스페이스 역할](#workspace-roles)을 참고하세요.

!!! tip

    조직 안의 팀마다 별도의 워크스페이스를 만드세요. 리소스를 더 세분화해 정리하려면 워크스페이스 안에서 [에이전트](#agents)별로 묶을 수 있습니다.

    팀의 격리 요구 사항에 따른 다양한 워크스페이스 구성 모델에 대한 지침은 [워크로드 격리](https://docs.langchain.com/langsmith/workload-isolation)를 참고하세요.

### 에이전트

[에이전트](agent-registry.md#agent)는 워크스페이스보다 한 단계 아래에 있는, 워크스페이스 내 리소스의 논리적 묶음입니다. 이 묶음은 현재 컨텍스트에 있는 에이전트와 연결된 리소스만 표시해 UI를 정돈된 상태로 유지합니다. 에이전트의 트레이스는 고정된 네 가지 중에서 고른 [환경](agent-environments.md)으로 다시 나뉩니다.

위쪽 막대의 에이전트 전환기에서 에이전트를 선택하거나 **All agents**를 선택합니다. 자세한 내용은 [에이전트 탐색하기](https://docs.langchain.com/langsmith/navigate-agents)를 참고하세요.

LangSmith는 에이전트의 환경을 통해 트레이스를 에이전트에 연결하고, 예약된 `Agent` [리소스 태그](#resource-tags) 키로 데이터셋, 프롬프트, 주석 대기열, 배포를 에이전트에 연결합니다.

추적 페이지에서는 에이전트를 선택해야 합니다. 데이터셋, 프롬프트, 주석 대기열, 배포는 에이전트 없이도 존재할 수 있습니다. **All agents**를 선택하면 연결되지 않은 이러한 리소스가 모든 에이전트의 리소스와 함께 표시됩니다. 특정 에이전트를 선택하면 그 에이전트의 리소스만 표시됩니다.

### 리소스

리소스는 에이전트를 만들고, 실행하고, 관측하는 데 사용하는 구체적인 엔터티입니다. 예로는 [프롬프트](prompt-context-hub.md), [데이터셋](manage-datasets.md), [주석 대기열](annotation-queues.md), [배포](deploy-overview.md)가 있습니다. 리소스는 특정 에이전트로 범위를 지정할 수 있습니다.

### 설정이 있는 위치

어떤 기능을 어떤 범위에서 사용할 수 있는지는 아래 표를 참고하세요.

| 리소스/설정 | 범위 |
| --- | --- |
| 에이전트 환경 | 워크스페이스 또는 에이전트 |
| 주석 대기열 | 워크스페이스 또는 에이전트 |
| 배포 | 워크스페이스 또는 에이전트 |
| 데이터셋과 실험 | 워크스페이스 또는 에이전트 |
| 프롬프트 | 워크스페이스 또는 에이전트 |
| [리소스 태그](#resource-tags) | 워크스페이스 |
| API 키 | 워크스페이스 |
| 비밀, 피드백 설정, 모델, 규칙, 공유 URL을 포함한 설정 | 워크스페이스 |
| 사용자 관리: 워크스페이스에 사용자 초대 | 워크스페이스 |
| RBAC: 워크스페이스 역할 배정 | 워크스페이스 |
| [데이터 보존](https://docs.langchain.com/langsmith/data-purging-compliance) | 조직, 워크스페이스 또는 환경 |
| 사용량 한도 | 조직 또는 워크스페이스 |
| 플랜과 요금, 크레딧 부여, 청구서 | 조직 |
| 사용자 관리: 조직에 사용자 초대 | 조직\* |
| 워크스페이스 추가 | 조직 |
| 조직 역할 배정 | 조직 |
| RBAC: 사용자 지정 역할 만들기/편집/삭제 | 조직 |

!!! info

    \* 셀프 호스팅 설치에서는 기능 플래그를 통해 워크스페이스 수준에서 사용자를 조직에 초대하도록 활성화할 수 있습니다. 자세한 내용은 [셀프 호스팅 사용자 관리 문서](https://docs.langchain.com/langsmith/self-host-user-management)를 참고하세요.

### 리소스 태그

리소스 태그를 사용하면 [ABAC](https://docs.langchain.com/langsmith/organization-workspace-operations#access-policies)와 함께 사용하기 위해 워크스페이스 안의 리소스를 더 세분화할 수 있습니다. 각 태그는 리소스에 배정할 수 있는 키-값 쌍입니다.

LangSmith 리소스 태그는 [AWS](https://docs.aws.amazon.com/tag-editor/latest/userguide/tagging.html) 같은 클라우드 서비스의 태그와 매우 비슷합니다.

[LangSmith UI](https://smith.langchain.com)에서 **Settings**로 이동해 사이드바의 **Resource tags** 페이지를 선택합니다.

### 환경 분리

환경은 개발, 스테이징, 프로덕션처럼 릴리스 과정의 한 단계입니다. 에이전트에는 고정된 네 가지 중에서 고른 환경이 내장되어 있습니다. [에이전트](agent-registry.md#agent)는 트레이스를 환경별로 나누므로 태그 규칙이 필요하지 않습니다. 자세한 내용은 [에이전트 환경](agent-environments.md)을 참고하세요.

환경 분리를 위해 별도의 워크스페이스를 사용하지 마세요. 리소스는 워크스페이스 사이에서 공유할 수 없으므로 프롬프트 같은 리소스를 환경 사이에서 승격할 수 없게 됩니다. 환경 사이에서 프롬프트를 승격하려면 [커밋 태그](manage-prompts.md#commit-tags)를 사용하세요.

## 사용자와 역할

이 절에서는 LangSmith에 접근할 수 있는 사람과 할 수 있는 일, 즉 사용자, 세 가지 유형의 API 키, 권한을 부여하는 역할을 다룹니다.

### 사용자(Users)

사용자는 LangSmith에 접근할 수 있는 사람입니다. 사용자는 하나 이상의 조직과 그 조직 안의 워크스페이스의 구성원이 될 수 있습니다.

조직과 워크스페이스의 구역이 따로 있는 **Settings** 페이지에서 구성원을 관리합니다.

- **Organization** > **Members**: 조직의 구성원을 관리합니다.
- **Workspace** > **Members**: 현재 워크스페이스의 구성원을 관리합니다.

### API 키

LangSmith API 키는 LangSmith에 대한 요청을 인증합니다. 애플리케이션이 모델을 호출하는 데 사용하는 OpenAI나 Anthropic 키 같은 모델 제공자 키와는 별개입니다.

!!! warning

    개인 액세스 토큰(PAT)과 서비스 키로 전환하면서 2024년 10월 22일에 접두사가 `ls__`인 레거시 API 키의 지원을 종료했습니다. 모든 새 통합에는 PAT와 서비스 키를 사용해야 합니다. 접두사가 `ls__`인 API 키는 2024년 10월 22일부터 더 이상 동작하지 않습니다.

#### 만료일

API 키를 만들 때 만료일을 설정할 수 있습니다. 키에 만료일을 추가하면 보안이 강화되고 무단 접근의 위험이 최소화됩니다. 예를 들어 높은 접근 권한이 필요한 임시 작업용 키에 만료일을 설정할 수 있습니다.

API 키가 만료되면 더 이상 유효하지 않으며 다시 활성화하거나 만료일을 수정할 수 없습니다.

#### 개인 액세스 토큰(PAT)

개인 액세스 토큰(PAT)은 LangSmith API에 대한 요청을 인증하는 데 사용됩니다. 사용자가 만들며 범위가 사용자로 지정됩니다. PAT는 만든 사용자와 같은 권한을 갖습니다.

PAT의 접두사는 `lsv2_pt_`입니다

구성원은 자신의 PAT를 비활성화하고, 다시 활성화하고, 삭제할 수 있습니다. [조직 관리자](rbac.md#organization-admin)와 [조직 운영자](rbac.md#organization-operator)는 모든 구성원의 PAT를 나열하고, 비활성화하고, 다시 활성화하고, 삭제할 수도 있습니다.

토큰을 비활성화하면 인증이 중지되지만 기록, 소유자, 마지막 사용 시각은 **Deactivated** 배지와 함께 계속 표시됩니다. 비활성화는 되돌릴 수 있지만 삭제하면 기록이 영구적으로 제거됩니다. 다시 활성화하면 원래 만료일이 유지되며, 그 날짜가 지나면 다시 활성화할 수 없습니다. 인증 결과는 캐시되므로 이러한 변경은 즉시가 아니라 1분 이내에 적용됩니다.

단계와 인증 캐시 시점은 [개인 액세스 토큰 비활성화 또는 삭제하기](create-account-api-key.md#deactivate-or-delete-a-personal-access-token)를 참고하세요.

!!! tip

    애플리케이션의 요청을 인증하는 데 PAT를 사용하지 마세요. 대신 LangSmith API와 상호작용하는 개인 스크립트나 도구에 사용하세요. PAT와 연결된 사용자가 조직에서 제거되면 PAT는 더 이상 동작하지 않습니다.

#### 워크스페이스별 PAT 접근 제어하기

워크스페이스는 기본적으로 PAT를 허용합니다. [서비스 키](#service-keys)에 영향을 주거나 다른 워크스페이스의 정책을 바꾸지 않고 특정 워크스페이스에서 PAT를 차단할 수 있습니다.

!!! note

    워크스페이스 수준 PAT 제어는 LangSmith Cloud에서 사용할 수 있습니다. 셀프 호스팅 LangSmith에서는 사용할 수 없습니다. **Workspaces** 탭은 이 제어를 지원하는 인스턴스에만 나타납니다.

이 설정을 바꾸려면 조직 관리자와 조직 운영자가 가진 `organization:security-policy:manage`가 필요합니다. **Workspaces** 탭에는 자신이 볼 수 있는 워크스페이스만 나열됩니다. 워크스페이스에 **Not available on this data plane**이 표시되면 이 탭에서 정책을 바꿀 수 없습니다.

워크스페이스에 대한 PAT 접근을 차단하려면 다음과 같이 합니다.

1. **Settings** > **Organization** > **Security Policies** > **Workspaces**로 이동합니다.
1. 워크스페이스 행에서 **Personal Access Tokens**를 끕니다.
1. **Block tokens**를 선택해 확인합니다.

캐시된 설정이 새로 고쳐지는 약 1분 이내에, 그 워크스페이스를 대상으로 하는 PAT 요청은 `403 Forbidden`을 반환합니다. 토큰의 기본 워크스페이스를 사용하는 요청도 포함됩니다. 차단해도 토큰이 취소되거나 서비스 키에 영향을 주지는 않습니다. 스위치를 다시 켜면 아직 유효하고 워크스페이스를 사용할 권한이 있는 PAT의 접근이 복원됩니다.

이 설정은 PAT가 인증할 수 있는 곳을 제어합니다. [조직의 PAT 생성 비활성화](https://docs.langchain.com/langsmith/manage-organization-by-api#security-settings)와는 별개입니다.

#### 서비스 키

서비스 키는 PAT와 비슷하지만 서비스 계정을 대신해 LangSmith API에 대한 요청을 인증하는 데 사용됩니다. 조직 관리자는 어떤 서비스 키든 만들 수 있습니다. 조직 운영자와 조직 사용자는 워크스페이스 관리자처럼 자신의 역할이 `workspaces:manage-keys`를 부여하는 워크스페이스에서 워크스페이스 범위 서비스 키를 만들 수 있습니다. 전체 내용은 [API 키 작업](https://docs.langchain.com/langsmith/organization-workspace-operations#api-keys)을 참고하세요. LangGraph 에이전트나 기타 통합처럼 LangSmith API와 상호작용해야 하는 애플리케이션이나 서비스에는 서비스 키를 사용하는 것이 좋습니다.

서비스 키의 범위는 단일 워크스페이스, 여러 워크스페이스 또는 전체 조직으로 지정할 수 있습니다. 접근 권한이 있는 워크스페이스에 대해 LangSmith API 요청을 인증하는 데 사용할 수 있습니다.

서비스 키의 접두사는 `lsv2_sk_`입니다.

서비스 키는 삭제만 할 수 있고 비활성화할 수는 없습니다.

!!! warning

    대상 워크스페이스를 지정하려면 `X-Tenant-Id` 헤더를 사용합니다.

    - **PAT를 사용할 때**: 이 헤더를 생략하면 요청이 키와 연결된 기본 워크스페이스에 대해 실행됩니다.
    - **조직 범위 서비스 키를 사용할 때**: 워크스페이스 범위 리소스에 접근할 때 `X-Tenant-Id` 헤더를 포함해야 합니다. 없으면 요청이 `403 Forbidden` 오류로 실패합니다.

!!! note

    모든 유형의 API 키를 만드는 방법은 [계정과 API 키 만들기](create-account-api-key.md)를 참고하세요.

#### 추적 키

추적 키는 선택한 워크스페이스에 트레이스를 제출하는 고정된 권한을 가진, 조직 소유의 자격 증명입니다. 저장된 트레이스, 실험, 저장된 보기, 관리에 대한 접근 권한은 부여하지 않습니다.

추적 키는 `lsv2_tr_` 접두사를 사용합니다. 범위는 만들 때 고정되며, 만든 사람이 조직을 떠나도 계속 유효합니다. [추적 키 만료 한도](create-account-api-key.md#set-organization-wide-key-expiry-limits)가 적용됩니다. 만들기 권한, 범위 한도, 삭제 규칙은 [추적 키](create-account-api-key.md#tracing-keys)를 참고하세요.

### 역할

각 사용자는 조직 전체에 적용되는 조직 역할을 하나 갖습니다. Enterprise 플랜에서는 각 사용자가 속한 워크스페이스마다 워크스페이스 역할도 하나씩 갖습니다. 둘 다 **Settings** > **Organization** > **Roles (RBAC)**에서 관리합니다. 자세한 내용은 [역할 기반 접근 제어](rbac.md)를 참고하세요.

#### 조직 역할

조직 역할은 [조직 수준 권한](https://docs.langchain.com/langsmith/organization-workspace-operations)과 워크스페이스 구성원 자격을 결정합니다. 조직 역할은 [워크스페이스 역할](#workspace-roles)(Enterprise 기능)과 구별되며 조직의 모든 워크스페이스에 적용됩니다.

Enterprise 플랜에서 [사용자 지정 조직 역할](rbac.md#custom-roles)은 워크스페이스 구성원 자격이나 리소스 접근을 부여하지 않고 선택한 조직 권한을 부여합니다. 워크스페이스 역할은 따로 배정하세요.

내장 조직 역할은 워크스페이스 구성원 자격에 다음과 같이 영향을 줍니다.

- [조직 관리자](rbac.md#organization-admin) 역할은 사용자에게 모든 조직 설정, 사용자, 청구, 워크스페이스를 관리하는 전체 접근 권한을 부여합니다.

    - 조직 관리자는 조직의 모든 워크스페이스에 `Admin` 접근 권한이 있습니다.

- [조직 운영자](rbac.md#organization-operator) 역할은 조직 관리자를 관리하는 것과 같은 관리자 수준 권한 없이, 일상 운영을 위해 워크스페이스와 관리자가 아닌 사용자에 대한 관리 접근 권한을 부여합니다.

    - 조직 운영자는 자신이 만들었거나 초대받은 워크스페이스에만 추가됩니다.

- [조직 사용자](rbac.md#organization-user) 역할은 사용자에게 조직 정보를 읽을 권한을 부여합니다. 하지만 조직 수준에서 쓰기 작업은 수행할 수 없습니다. 조직 사용자는 [개인 액세스 토큰](#personal-access-tokens-pats)을 만들 수 있습니다.

    - 조직 사용자는 일부 워크스페이스에 추가되어 평소처럼 (RBAC가 활성화된 경우) 워크스페이스 수준 권한을 지정하는 워크스페이스 역할을 배정받을 수 있습니다.

- [조직 뷰어](rbac.md#organization-viewer) 역할은 조직 사용자와 같지만 이 역할의 사용자는 개인 액세스 토큰을 만들 수 **없습니다**. 셀프 호스팅 설치에서 이 역할을 사용하려면 Helm 차트 버전 0.11.25 이상이 필요합니다.
- [조직 제한 사용자](rbac.md#organization-restricted) 역할은 조직 전체에 대한 읽기 접근 없이 배정된 워크스페이스에 대한 접근 권한을 부여하므로, 사용자는 조직 구성원을 나열할 수 없습니다. 워크스페이스 범위 서비스 키도 이 역할을 가질 수 있습니다.

!!! info

    조직 사용자와 조직 뷰어 역할은 [Plus 및 Enterprise 플랜](https://langchain.com/pricing)의 조직에서만 사용할 수 있습니다. Developer 조직(단일 워크스페이스)에서는 모든 사용자에게 기본적으로 조직 관리자 역할이 배정됩니다.

    전체 조직에서 PAT 생성을 비활성화하는 방법은 [보안 설정](https://docs.langchain.com/langsmith/manage-organization-by-api#security-settings)을 참고하세요.

조직과 워크스페이스 설정에 대한 자세한 내용은 [조직 설정 안내](https://docs.langchain.com/langsmith/set-up-hierarchy#organization-roles)를 참고하세요.

역할별 조직 수준 권한:

|  | 조직 제한 사용자 | 조직 뷰어 | 조직 사용자 | 조직 운영자 | 조직 관리자 |
| --- | --- | --- | --- | --- | --- |
| 조직 설정 보기 | ✅ | ✅ | ✅ | ✅ | ✅ |
| 조직 역할 보기 | ✅ | ✅ | ✅ | ✅ | ✅ |
| 조직 구성원 보기 | ❌ | ✅ | ✅ | ✅ | ✅ |
| 데이터 보존 설정 보기 | ❌ | ✅ | ✅ | ✅ | ✅ |
| 사용량 한도 보기 | ❌ | ✅ | ✅ | ✅ | ✅ |
| 개인 액세스 토큰(PAT) 만들기 | ❌ | ❌ | ✅ | ✅ | ✅ |
| 모든 구성원의 PAT 보기, 비활성화, 다시 활성화, 삭제 | ❌ | ❌ | ❌ | ✅ | ✅ |
| 모든 워크스페이스에 대한 관리자 접근 | ❌ | ❌ | ❌ | ❌ | ✅ |
| 청구 설정 관리 | ❌ | ❌ | ❌ | ✅ | ✅ |
| 워크스페이스 만들기 | ❌ | ❌ | ❌ | ✅ | ✅ |
| 조직 역할 만들기, 편집, 삭제 | ❌ | ❌ | ❌ | ✅ | ✅ |
| 조직에 새 사용자 초대 | ❌ | ❌ | ❌ | ✅\* | ✅ |
| 사용자 초대 삭제 | ❌ | ❌ | ❌ | ✅\* | ✅ |
| 조직에서 사용자 제거 | ❌ | ❌ | ❌ | ✅\* | ✅ |
| 데이터 보존 설정 업데이트 | ❌ | ❌ | ❌ | ✅ | ✅ |
| 사용량 한도 업데이트 | ❌ | ❌ | ❌ | ✅ | ✅ |

\* 조직 운영자는 조직 관리자를 초대하거나, 제거하거나, 조직 관리자의 초대를 삭제할 수 없습니다.

필요한 권한과 이를 수행할 수 있는 작업 및 역할의 전체 목록은 [조직과 워크스페이스 레퍼런스](https://docs.langchain.com/langsmith/organization-workspace-operations)를 참고하세요.

#### 워크스페이스 역할

!!! note

    RBAC(역할 기반 접근 제어)는 Enterprise 고객만 사용할 수 있습니다. 이 기능에 관심이 있다면 [영업팀에 문의](https://www.langchain.com/contact-sales)하세요. 다른 플랜은 기본적으로 모든 사용자에게 Admin 역할을 사용합니다.

Enterprise 플랜에서 워크스페이스 역할은 사용자가 워크스페이스 안에서 갖는 권한을 정의합니다. 편집할 수 없는 세 가지 내장 워크스페이스 역할이 있습니다.

- [워크스페이스 관리자](rbac.md#workspace-admin)는 워크스페이스의 모든 리소스에 대한 전체 접근 권한이 있습니다.
- [워크스페이스 편집자](rbac.md#workspace-editor)는 대부분의 리소스를 만들고, 편집하고, 삭제할 수 있지만 실행을 삭제하거나, 워크스페이스 설정을 바꾸거나, 워크스페이스 구성원을 관리할 수 없습니다.
- [워크스페이스 뷰어](rbac.md#workspace-viewer)는 워크스페이스의 모든 리소스에 대한 읽기 전용 접근 권한이 있습니다.

[조직 관리자](rbac.md#organization-admin)와 [조직 운영자](rbac.md#organization-operator)는 사용자 지정 워크스페이스 역할을 만들 수 있습니다. 조직 수준 작업을 위한 사용자 지정 조직 역할도 만들 수 있습니다. [사용자 지정 역할](rbac.md#custom-roles)을 참고하세요.

!!! tip

    여러 워크스페이스에서 팀에 역할을 한 번에 부여하려면 [사용자 그룹](https://docs.langchain.com/langsmith/user-groups)을 만드세요.

## 사용량과 청구

트레이스 보존 기간, 속도 제한, 사용량 한도는 [사용량과 청구](usage-and-billing.md)를 참고하세요. 청구서와 지출을 관리하려면 [청구 관리하기](https://docs.langchain.com/langsmith/billing)를 참고하세요.

## 함께 보기

* **[릴리스 정책](https://docs.langchain.com/langsmith/release-versions)**: 셀프 호스팅 릴리스 채널, 주기, 버전 번호 체계를 알아보세요.
