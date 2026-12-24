<!-- 원문: https://docs.langchain.com/langsmith/fleet/arcade | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Arcade 통합

워크스페이스를 Arcade에 연결하여 에이전트에 GitHub, Gmail, Slack 등의 서드파티 도구에 대한 접근 권한을 제공합니다.

[Arcade](https://arcade.dev)는 단일 통합으로 수천 개의 서드파티 도구에 대한 접근 권한을 에이전트에 제공하는 관리형 MCP 게이트웨이를 제공합니다. 지원되는 서비스는 이메일, 캘린더, 코드 호스팅, 프로젝트 관리, CRM, 메시징, 검색 등을 아우르며 GitHub, Gmail, Google Drive, Slack, Notion, Jira, Salesforce, Linear, HubSpot을 포함합니다.

Arcade를 워크스페이스에 연결하면 워크스페이스 관리자가 Arcade 조직과 프로젝트를 선택한 다음 해당 프로젝트의 MCP 게이트웨이를 설치합니다. 각 사용자는 자신의 Arcade 계정을 연결하므로 도구 호출은 개별 자격 증명으로 인증됩니다.

## 사전 준비 사항

- **admin** 권한이 있는 LangSmith 워크스페이스(통합 구성용)
- 조직과 프로젝트가 하나 이상 있는 [Arcade](https://arcade.dev) 계정

## 워크스페이스 관리자로서 Arcade 설정하기

MCP Gateway 추가나 삭제를 포함하여 Arcade 통합은 [워크스페이스 관리자](../rbac.md#workspace-admin)만 구성할 수 있습니다. 구성한 후에는 워크스페이스의 모든 사용자가 통합을 사용할 수 있습니다.

1. **Integrations 탭 열기**

    [**Fleet** > **Integrations**](https://smith.langchain.com/agents/tools)로 이동합니다. 왼쪽 메뉴의 **Apps**에서 **Arcade**를 클릭합니다.

2. **Arcade 계정 연결하기**

    **Connect**를 클릭하여 OAuth를 통해 Arcade로 인증합니다. 그러면 Arcade 계정이 워크스페이스에 연결됩니다.

3. **조직과 프로젝트 선택하기**

    워크스페이스에 사용할 Arcade **Organization**과 **Project**를 선택합니다. 워크스페이스에 설치되는 모든 MCP 게이트웨이는 이 프로젝트에서 가져옵니다.

4. **MCP 게이트웨이 설치하기**

    Arcade 프로젝트에서 사용 가능한 게이트웨이를 살펴보고 **Add to workspace**를 클릭하여 설치합니다. 설치된 게이트웨이는 워크스페이스의 모든 에이전트가 사용할 수 있는 MCP 서버로 나타납니다.

## 워크스페이스 구성원으로 연결하기

관리자가 Arcade를 구성한 후 다른 사용자가 도구를 사용하려면 자신의 Arcade 계정을 연결해야 합니다. 각 사용자가 개별적으로 인증하므로 도구 호출은 관리자가 아닌 자신의 자격 증명을 사용합니다.

1. **Arcade 프로젝트 초대 받기**

    워크스페이스 관리자에게 Arcade 조직과 프로젝트에 초대해 달라고 요청합니다. 게이트웨이에 접근하려면 같은 프로젝트의 구성원이어야 합니다.

2. **계정 연결하기**

    [**Fleet** > **Integrations**](https://smith.langchain.com/agents/tools)로 이동합니다. 왼쪽 메뉴의 **Apps**에서 **Arcade**를 클릭한 다음 **Connect**를 클릭하여 OAuth로 인증합니다.

3. **사용 가능한 도구 살펴보기**

    연결하면 관리자가 설치한 MCP 서버가 자동으로 나타납니다. 에이전트 편집기에서 이 도구를 에이전트에 추가할 수 있습니다.

!!! note

    워크스페이스 구성원은 Arcade 조직이나 프로젝트를 변경할 수 없습니다. 관리자만 워크스페이스 수준 구성을 수정할 수 있습니다.

## 에이전트에서 Arcade 도구 사용하기

연결한 후 특정 에이전트에 Arcade 도구를 추가합니다.

1. [Fleet](https://smith.langchain.com/agents)에서 에이전트를 엽니다.
1. 사이드바에서 **Connections** 서랍을 펼치고 **Add connection**을 클릭합니다.
1. 에이전트에 활성화할 Arcade 도구를 선택합니다.

이제 에이전트가 런타임에 이 도구를 호출할 수 있습니다. 도구에 인가가 필요하면 Arcade가 OAuth를 통해 접근 권한을 부여하도록 사용자에게 안내합니다.

## 조직 또는 프로젝트 변경하기

관리자는 언제든지 워크스페이스 수준의 Arcade 조직과 프로젝트를 업데이트할 수 있습니다.

!!! warning

    조직이나 프로젝트를 변경하면 워크스페이스에서 **설치된 모든 MCP 서버가 제거됩니다**. 이후 새 프로젝트에서 게이트웨이를 다시 설치해야 합니다.

1. **구성 열기**

    [**Fleet** > **Integrations**](https://smith.langchain.com/agents/tools)로 이동합니다. 왼쪽 메뉴의 **Apps**에서 **Arcade**를 클릭합니다. 설정 아이콘을 클릭하여 **Arcade Workspace Configuration** 대화 상자를 엽니다.

2. **새 조직과 프로젝트 선택하기**

    드롭다운에서 새 조직과 프로젝트를 선택합니다.

3. **변경 확인하기**

    **Save Changes**를 클릭합니다. 변경으로 기존 MCP 서버가 제거되는 경우 이어지는 대화 상자에서 확인합니다. 이전에 설치한 모든 게이트웨이가 제거되며, 업데이트된 프로젝트에서 새 게이트웨이를 설치할 수 있습니다.

## Arcade 연결 해제하기

[**Fleet** > **Integrations**](https://smith.langchain.com/agents/tools)로 이동합니다. 왼쪽 메뉴의 **Apps**에서 **Arcade**를 클릭한 다음 **Disconnect**를 클릭합니다. 그러면 OAuth 토큰이 취소되지만 워크스페이스 구성이나 다른 사용자에게는 영향을 주지 않습니다.

관리자는 워크스페이스 구성을 삭제하여 Arcade 통합을 완전히 제거할 수 있으며, 이때 설치된 모든 Arcade MCP 서버도 제거됩니다.

## 다음 단계

- **[도구 더 추가하기](tools.md)**

    에이전트에 추가 서비스를 연결합니다

- **[원격 MCP 서버](remote-mcp-servers.md)**

    워크스페이스에 사용자 지정 MCP 서버를 연결합니다

- **[에이전트 설정 관리하기](manage-agent-settings.md)**

    에이전트 동작과 권한을 구성합니다
