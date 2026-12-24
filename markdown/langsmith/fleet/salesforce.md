<!-- 원문: https://docs.langchain.com/langsmith/fleet/salesforce | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Salesforce 통합

LangSmith Fleet을 Salesforce에 연결하여 에이전트가 레코드를 쿼리하고, 스키마를 탐색하고, 사용자 지정 필드를 읽을 수 있게 합니다.

Salesforce 통합은 에이전트에 Salesforce 조직의 데이터에 대한 읽기 전용 접근 권한을 제공합니다. 연결하면 에이전트가 다음을 할 수 있습니다.

- 표준 객체와 사용자 지정 객체의 레코드를 쿼리합니다.
- 관계와 사용자 지정 필드를 포함한 Salesforce 데이터 스키마를 탐색합니다.
- Salesforce의 실시간 컨텍스트를 모든 스레드나 예약된 실행으로 가져옵니다.

!!! note

    Salesforce 연결은 Salesforce 조직마다 한 번만 설정합니다. 다른 사용자가 인증하기 전에 Salesforce System Administrator(또는 **Approve Uninstalled Connected Apps** 권한이 있는 사용자)가 커넥터를 설치해야 합니다.

## 사전 준비 사항

- [Fleet](https://smith.langchain.com/agents)에 접근할 수 있는 LangSmith 워크스페이스
- Salesforce 조직과 사용자 계정
- 설치를 완료할 Salesforce System Administrator(또는 본인 사용자의 **Approve Uninstalled Connected Apps** 권한)

## 커넥터 등록하기

첫 연결 시도는 관리자가 설치할 수 있도록 **LangChain Fleet Connector**를 Salesforce 조직에 등록합니다. 이 첫 시도는 인증 오류로 실패하는 것이 정상입니다.

1. **Integrations 페이지 열기**

    [LangSmith UI](https://smith.langchain.com)에서 [**Fleet** > **Integrations**](https://smith.langchain.com/agents/tools) 탭으로 이동합니다.

2. **Salesforce 연결 시작하기**

    **Salesforce** 도구를 찾아 **Connect**를 클릭합니다.

3. **Salesforce에 로그인하기**

    Salesforce 자격 증명으로 로그인합니다. 조직에 사용자 지정 도메인이나 SSO가 필요하면 로그인하기 전에 **Use Custom Domain**을 클릭하고 조직의 My Domain을 입력합니다. 그런 다음 **Allow**를 클릭하여 연결을 인가합니다.

!!! info

    첫 시도는 설계상 실패합니다. 실패한 요청이 Salesforce 조직에 **LangChain Fleet Connector**를 등록하므로 관리자가 다음 단계에서 설치할 수 있습니다.

!!! tip

    Salesforce 관리자가 아니라면 여기에서 멈추고 관리자에게 이 페이지의 링크를 보내세요. 연결을 완료하려면 먼저 관리자가 아래의 **커넥터 설치하기**와 **사용자 접근 권한 부여하기** 단계를 수행해야 합니다.

## 커넥터 설치하기

!!! note

    이 단계는 Salesforce System Administrator가 완료해야 합니다.

1. **Salesforce Setup 열기**

    Salesforce에서 톱니바퀴 아이콘을 클릭하고 **Setup**을 선택합니다.

2. **Connected Apps OAuth Usage 열기**

    **Quick Find** 상자에 `Connected Apps OAuth Usage`를 입력하고 페이지를 엽니다.

3. **커넥터 설치하기**

    1. 목록에서 **LangChain Fleet Connector**를 찾습니다.
    1. **Install**을 클릭합니다.
    1. 다음 페이지에서 설치를 확인합니다.

## 사용자 접근 권한 부여하기

권한 집합을 통해 접근 권한을 부여하는 것이 Fleet으로 인증할 수 있는 사용자를 제어하는 권장 방법입니다.

!!! note

    이 단계는 Salesforce System Administrator가 완료해야 합니다.

1. **앱 정책 열기**

    **Connected Apps OAuth Usage**에서 **LangChain Fleet Connector** 옆의 **Manage App Policies**를 클릭합니다.

2. **관리자가 승인한 사용자 사전 인가하기**

    **OAuth Policies** > **Permitted Users**에서 **Admin approved users are pre-authorized**를 선택한 다음 **Save**를 클릭합니다.

3. **권한 집합 할당하기**

    **Manage Permission Sets**를 사용하여 Fleet에서 Salesforce 도구를 연결해야 하는 사용자에게 접근 권한을 부여합니다.

## Fleet에서 연결하기

관리자가 커넥터를 설치하고 접근 권한을 부여하면 Fleet으로 돌아가 연결을 완료합니다.

1. [LangSmith UI](https://smith.langchain.com)에서 [**Fleet** > **Integrations**](https://smith.langchain.com/agents/tools) 탭으로 이동합니다.
1. **Salesforce** 도구를 찾아 **Connect**를 클릭합니다.
1. Salesforce 자격 증명으로 로그인하고 **Allow**를 클릭합니다.

이제 연결이 성공하고 워크스페이스의 에이전트가 Salesforce 도구를 사용할 수 있습니다.

## 에이전트에서 Salesforce 사용하기

연결한 후 특정 에이전트에 Salesforce 도구를 추가합니다.

1. [Fleet](https://smith.langchain.com/agents)에서 에이전트를 엽니다.
1. 사이드바에서 **Connections** 서랍을 펼치고 **Add connection**을 클릭합니다.
1. **Salesforce Query**를 검색하여 에이전트에 추가합니다.

## 문제 해결

### 인증 오류로 연결이 실패하는 경우

첫 연결 시도는 실패하는 것이 정상입니다. 이 시도는 관리자가 설치할 수 있도록 Salesforce 조직에 **LangChain Fleet Connector**를 등록합니다. 커넥터를 설치한 후에도 연결이 계속 실패하면 다음을 확인하세요.

- 관리자가 **커넥터 설치하기**와 **사용자 접근 권한 부여하기**를 모두 완료했는지
- Salesforce 사용자가 커넥터에 대한 접근 권한을 부여하는 권한 집합에 할당되었는지
- 올바른 Salesforce 도메인으로 **Use Custom Domain**을 통해 로그인했는지

### 에이전트가 객체나 필드를 볼 수 없는 경우

Salesforce 도구는 연결된 사용자의 권한으로 실행됩니다. 에이전트가 객체나 사용자 지정 필드를 읽을 수 없으면 사용자의 Salesforce 프로필과 권한 집합이 해당 객체에 대한 읽기 접근 권한을 부여하는지 확인하세요.

## 다음 단계

- **[도구 더 추가하기](tools.md)**

    에이전트에 추가 서비스를 연결합니다

- **[에이전트 ID](agent-identity.md)**

    에이전트가 공유 자격 증명을 사용할지 사용자별 자격 증명을 사용할지 선택합니다

- **[휴먼 인 더 루프](https://docs.langchain.com/langsmith/fleet/essentials#human-in-the-loop)**

    에이전트가 민감한 작업을 수행하기 전에 승인을 요구합니다
