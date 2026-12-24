<!-- 원문: https://docs.langchain.com/langsmith/fleet/tools | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 도구 통합

에이전트에 다양한 도구와 서비스에 대한 접근 권한을 제공합니다.

LangSmith Fleet에서 다양한 도구를 사용할 수 있습니다. 도구 통합과 [MCP 서버](remote-mcp-servers.md)를 사용하여 에이전트에 이메일, 캘린더, 채팅, 프로젝트 관리, 코드 호스팅, 스프레드시트/BI, 검색, 소셜, 일반 웹 유틸리티에 대한 접근 권한을 제공하세요.

## 도구 추가하기

[Fleet > Integrations 탭](https://smith.langchain.com/agents/tools)에서 도구를 추가하여 워크스페이스의 모든 에이전트가 사용할 수 있게 하거나, 에이전트 사이드바에서 추가하여 특정 에이전트에 추가할 수 있습니다.

=== "From Fleet > Integrations"

    워크스페이스의 모든 에이전트에 도구를 추가하는 방법은 다음과 같습니다.

    1. [Fleet > Integrations 탭](https://smith.langchain.com/agents/tools)에서 추가할 도구를 찾습니다.
    1. **Connect**를 클릭합니다.
    1. 안내에 따라 도구를 에이전트에 연결합니다.

=== "From the agent sidebar"

    특정 에이전트에 도구를 추가하는 방법은 다음과 같습니다.

    1. [Fleet](https://smith.langchain.com)에서 도구를 추가할 에이전트를 선택합니다.
    1. 사이드바에서 **Connections** 서랍을 펼치고 **Add connection**을 클릭합니다.
    1. 추가할 도구를 선택합니다.

## 도구 연결 해제하기

에이전트에서 도구를 제거하는 방법은 다음과 같습니다.

1. **에이전트 선택하기**

    [Fleet](https://smith.langchain.com)에서 도구를 제거할 에이전트를 선택합니다.

2. **도구 제거하기**

    1. 사이드바에서 **Connections** 서랍을 펼치고 제거할 도구를 찾습니다.
    1. 도구의 **Remove** 아이콘을 클릭합니다.

## 내장 도구

다음 도구는 LangSmith Fleet에서 사용할 수 있는 도구의 일부입니다. 전체 최신 목록은 [Fleet > Integrations 탭](https://smith.langchain.com/agents/tools)에서 확인하세요.

- **Gmail**

    Gmail 받은편지함에서 이메일을 읽고, 작성하고, 정리합니다.

- **Google BigQuery**

    Google BigQuery에 저장된 대규모 데이터세트에 쿼리를 실행하고 분석합니다.

- **Google Calendar**

    캘린더 이벤트와 회의 일정을 보고, 만들고, 관리합니다.

- **Google Docs**

    Google Docs에서 문서를 만들고, 읽고, 편집합니다.

- **Google Sheets**

    Google Sheets 스프레드시트의 데이터를 읽고, 업데이트하고, 분석합니다.

- **Excel**

    Microsoft Excel 통합 문서의 데이터를 읽고, 쓰고, 분석합니다.

- **Outlook**

    Outlook 이메일, 회의, 캘린더 이벤트를 읽고, 초안을 작성하고, 정리합니다.

- **PowerPoint**

    Microsoft PowerPoint 프레젠테이션을 검색하고, 읽고, 만듭니다.

- **SharePoint**

    Microsoft SharePoint의 문서와 사이트를 탐색하고, 읽고, 관리합니다.

- **Teams**

    Microsoft Teams에서 메시지, 채널, 협업 업데이트를 보내고 읽습니다.

- **Word**

    Microsoft Word 문서를 검색하고, 읽고, 관리합니다.

- **Exa**

    AI 기반 시맨틱 검색으로 웹을 검색하여 관련성 높은 결과를 얻습니다.

- **GitHub**

    GitHub에서 저장소를 탐색하고, 이슈와 풀 리퀘스트를 관리하고, 코드를 리뷰합니다.

- **Linear**

    Linear에서 이슈를 추적하고, 스프린트를 계획하고, 팀 프로젝트를 조율합니다.

- **LinkedIn**

    게시물을 만들고, 회사 페이지를 관리하고, 전문가 네트워크와 소통합니다.

- **Pylon**

    여러 채널의 고객 지원 대화를 보고 응답합니다.

- **Slack**

    Slack에서 메시지를 보내고, 채널을 관리하고, 알림을 자동화합니다.

- **Tavily**

    웹을 검색하고 웹 페이지에서 구조화된 콘텐츠를 추출합니다.

- **X**

    X에서 게시물을 게시하고, 멘션을 모니터링하고, 청중과 소통합니다.

!!! tip

    원격 MCP 서버에 연결하여 에이전트에 추가 도구에 대한 접근 권한을 제공할 수도 있습니다. 자세한 내용은 [원격 MCP 서버](remote-mcp-servers.md)를 참고하세요.
