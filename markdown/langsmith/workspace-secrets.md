<!-- 원문: https://docs.langchain.com/langsmith/workspace-secrets | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 워크스페이스 시크릿

LangSmith Cloud와 셀프 호스팅 LangSmith에서 LangSmith가 모델 제공자와 도구를 호출하는 데 사용하는 워크스페이스 시크릿을 찾고, 추가하고, 편집하고, 삭제합니다.

워크스페이스 시크릿은 LangSmith가 모델 제공자와 도구를 호출하는 데 사용하는 API 키를 저장합니다. 이를 읽는 기능에는 [Playground](playground-model-providers.md), [평가자](evaluation.md), [Fleet](fleet/index.md), [LLM Gateway](llm-gateway.md)가 있습니다. 각 시크릿은 하나의 워크스페이스에 속합니다. 제공자를 호출하는 워크스페이스에는 해당 제공자 키의 자체 사본이 필요합니다.

## 필요한 권한

워크스페이스 시크릿을 추가, 편집 또는 삭제하려면 해당 워크스페이스의 `workspaces:manage-secrets` 권한이 필요합니다. [Workspace Admin](rbac.md#workspace-admin)은 기본적으로 이 권한을 가집니다. 권한이 없으면 시크릿 페이지에 기존 시크릿이 나열되지만 추가 버튼은 숨겨집니다. LangSmith Cloud와 셀프 호스팅 v0.18 이상에서는 워크스페이스 관리자에게 문의하라는 알림도 페이지에 표시됩니다. 워크스페이스 관리자에게 시크릿을 대신 추가하거나 접근 권한을 부여해 달라고 요청하세요.

## 시크릿 페이지 열기

**Settings**에서 시크릿 페이지의 위치는 LangSmith 버전에 따라 다릅니다.

=== "Cloud and self-hosted v0.18 or later"

    1. **Settings**를 엽니다.
    1. 사이드바 위쪽에서 **Workspace**를 선택한 다음 시크릿이 필요한 워크스페이스를 고릅니다.
    1. **Configuration**에서 **Secrets**(셀프 호스팅 v0.18에서는 **Provider Credentials**)를 선택합니다.

    개인 조직에서는 사이드바에 **Workspace** 전환기가 없습니다. **Configuration**에서 **Secrets**를 선택하세요.

    페이지 헤더는 **Workspace Secrets**입니다. **Settings** 검색 상자에 `secrets`를 입력하여 찾을 수도 있습니다.

=== "Self-hosted v0.16 and v0.17"

    1. 시크릿이 필요한 워크스페이스의 **Settings**를 엽니다.
    1. **Integrations** > **Provider secrets**를 선택합니다.

## 시크릿 추가하기

워크스페이스 시크릿을 추가하는 방법은 다음과 같습니다.

1. [시크릿 페이지를 엽니다](#open-the-secrets-page).
1. **+ Secret**을 클릭합니다.
1. **Provider**에서 모델 제공자를 선택합니다. 양식에는 `OPENAI_API_KEY`처럼 제공자가 기대하는 환경 변수가 레이블로 붙은 필드가 표시되며, 시크릿은 그 이름으로 저장됩니다. 빈 상자에 **Enter secret value**라고 표시된 해당 필드에 키를 입력하세요. Amazon Bedrock 같은 일부 제공자는 인증 방법을 선택하도록 요청하고 다른 필드를 표시합니다.

    도구 키나 목록에 없는 제공자의 경우 제공자를 **Custom**으로 둡니다. 제공자나 도구가 기대하는 환경 변수 이름을 **Key**에, 키를 **Value**에 입력합니다.

    셀프 호스팅 v0.16에서는 대화 상자에 **Provider** 목록이 없습니다. 환경 변수 이름을 **Key**에, 키를 **Value**에 입력하세요.

1. **Save**를 클릭합니다.

LangSmith는 키를 저장할 때 확인하지 않습니다. 잘못된 키는 그 키를 사용하는 첫 요청에서 제공자의 오류로 나타납니다.

## 시크릿 편집 또는 삭제하기

시크릿을 삭제하려면 해당 행의 <abbr title="시크릿 삭제"></abbr> 삭제 아이콘을 클릭합니다. 페이지에 **Allowed hosts** 열이 표시되면 각 행에 시크릿의 값, 호스트 또는 헤더를 변경하는 <abbr title="시크릿 편집"></abbr> 편집 아이콘도 있습니다.

## 기능별 시크릿 이름과 설정

각 기능은 특정 시크릿 이름을 읽습니다. 제공자의 기본 이름은 **Provider** 목록이 채우는 이름입니다. 전체 목록과 둘 이상의 시크릿이 필요한 제공자는 다음을 참고하세요.

- LLM Gateway의 [제공자 시크릿 이름](https://docs.langchain.com/langsmith/llm-gateway-provider-authentication#add-a-provider-key). [Amazon Bedrock](https://docs.langchain.com/langsmith/llm-gateway-provider-authentication#configure-amazon-bedrock)과 [Azure Foundry](https://docs.langchain.com/langsmith/llm-gateway-provider-authentication#configure-azure-foundry)를 포함합니다.
- 고급 코드 평가자가 외부 서비스로 보내는 시크릿의 [허용된 호스트](advanced-code-evaluators.md#configure-allowed-hosts-for-a-secret).
- 헤더 규칙이 아웃바운드 HTTPS 요청에 주입하는 시크릿의 [샌드박스 인증 프록시](sandbox-auth-proxy.md#restrict-where-workspace-secrets-are-sent).
- 도구 키와 Fleet 안에서 우선하는 `FLEET_` 접두사 시크릿을 포함한 [Fleet 시크릿](fleet/workspace-admin.md#workspace-secrets).
- 결정 모델 평가자의 [결정 모델 제공자](decision-model-evaluator.md).

## 자격 증명을 저장하는 다른 위치

- **OAuth 클라이언트 자격 증명**: 제공자가 OAuth2 `client_credentials`로 인증하면 대신 모델 구성에서 자격 증명을 구성하세요. [OAuth 클라이언트 자격 증명](model-configurations.md#oauth-client-credentials)을 참고하세요.
- **조직 시크릿**: 하나의 워크스페이스가 아니라 조직 수준에 저장되는 키입니다. [조직 범위 모델 구성](llm-gateway-model-configurations.md)은 워크스페이스 시크릿이 아니라 조직 시크릿을 읽습니다. LLM Gateway는 자체 워크로드 ID가 없는 워크스페이스에 대해 [조직에 저장된 워크로드 ID](https://docs.langchain.com/langsmith/llm-gateway-provider-authentication#use-workload-identity-federation)도 읽습니다.
