<!-- 원문: https://modelcontextprotocol.io/docs/2026-07-28/develop/connect-remote-servers | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 원격 MCP 서버에 연결하기

Claude를 원격 MCP 서버에 연결해 인터넷에 호스팅된 도구와 데이터 소스로 기능을 확장하는 방법을 알아봅니다

원격 MCP 서버는 인터넷에 호스팅된 도구, 서비스, 데이터 소스에 대한 접근을 제공해 AI 애플리케이션의 기능을 로컬 환경 너머로 확장합니다. 원격 MCP 서버에 연결하면 AI 어시스턴트는 단순히 유용한 도구를 넘어, 외부 리소스에 실시간으로 접근하며 복잡한 다단계 프로젝트를 처리할 수 있는 정보에 밝은 팀원이 됩니다.

이제 많은 클라이언트가 원격 MCP 서버를 지원하므로 다양한 방식으로 통합할 수 있습니다. 이 가이드에서는 MCP를 지원하는 여러 클라이언트 중 하나인 [Claude](https://claude.ai/)를 예로 들어 원격 MCP 서버에 연결하는 방법을 보여 줍니다. 사용자 정의 커넥터(Custom Connector)를 통한 Claude의 구현을 중심으로 설명하지만, 개념은 다른 MCP 호환 클라이언트에도 폭넓게 적용됩니다.

## 원격 MCP 서버 이해하기

원격 MCP 서버는 로컬 MCP 서버와 비슷하게 동작하지만, 로컬 컴퓨터가 아니라 인터넷에 호스팅됩니다. Claude가 사용자를 대신해 작업을 수행하는 데 사용할 수 있는 도구, 프롬프트, 리소스를 노출합니다. 이러한 서버는 프로젝트 관리 도구, 문서화 시스템, 코드 저장소, 그 밖에 API를 제공하는 모든 서비스와 통합될 수 있습니다.

원격 MCP 서버의 가장 큰 장점은 접근성입니다. 기기마다 설치하고 설정해야 하는 로컬 서버와 달리, 원격 서버는 인터넷에 연결된 어떤 MCP 클라이언트에서든 사용할 수 있습니다. 따라서 웹 기반 AI 애플리케이션, 사용 편의성을 중시하는 통합, 서버 측 처리나 인증이 필요한 서비스에 이상적입니다.

## 사용자 정의 커넥터란?

사용자 정의 커넥터는 Claude와 원격 MCP 서버를 잇는 다리 역할을 합니다. 워크플로에 가장 중요한 도구와 데이터 소스에 Claude를 직접 연결할 수 있어, Claude가 즐겨 쓰는 소프트웨어 안에서 동작하고 외부 도구의 전체 컨텍스트에서 인사이트를 얻을 수 있습니다.

사용자 정의 커넥터를 사용하면 다음을 할 수 있습니다.

- 서드파티 개발자가 제공하는 [기존 원격 MCP 서버에 Claude 연결하기](https://support.claude.com/en/articles/11175166-getting-started-with-custom-connectors-using-remote-mcp)
- [어떤 도구와도 연결할 수 있는 원격 MCP 서버 직접 만들기](build-server.md)

## 원격 MCP 서버에 연결하기

Claude를 원격 MCP 서버에 연결하려면 [Claude 인터페이스](https://claude.ai/)를 통해 사용자 정의 커넥터를 추가합니다. 이렇게 하면 Claude와 선택한 원격 서버 사이에 보안 연결이 만들어집니다.

### 1. 커넥터 설정으로 이동하기

Claude Desktop이나 브라우저에서 Claude를 열고 설정 페이지로 이동하세요.

- **데스크톱**: 키보드 단축키 `Ctrl+Comma`를 사용하거나, 왼쪽 위의 메뉴 아이콘 ![](../../../../../mcp/images/claude-desktop-hamburger-menu-icon.png){ style="display:inline;margin:0;height:1.3em;width:auto" } 을 클릭하고 "File" 위로 마우스를 옮긴 뒤 "Settings"를 선택합니다
- **브라우저**: 키보드 단축키 `⌘⇧,`(*macOS*)를 사용하거나, 프로필 아이콘을 클릭하고 메뉴에서 "Settings"를 선택합니다

설정 페이지에 들어가면 사이드바에서 "Connectors"를 클릭하세요. 현재 설정된 커넥터가 표시되고 새 커넥터를 추가하는 옵션이 나타납니다.

### 2. 사용자 정의 커넥터 추가하기

Connectors 섹션에서 창 오른쪽 위의 "Add" 버튼을 클릭한 다음, 드롭다운에서 "Add custom connector"를 선택하세요. 그러면 연결 과정이 시작됩니다. 따라 하려면 아래 URL을 복사해 붙여넣으세요.

```text title="Example Remote Server"
https://example-server.modelcontextprotocol.io/mcp
```

![Claude 설정의 사용자 정의 커넥터 추가 버튼](../../../../../mcp/images/quickstart-remote/1-add-connector.png.webp)

원격 MCP 서버 URL을 입력하라는 대화 상자가 나타납니다. 이 URL은 서버 개발자나 관리자가 제공하는 것입니다. 올바른 프로토콜(https://)과 필요한 경로 구성 요소가 포함된 전체 URL을 입력하세요.

![원격 MCP 서버 URL을 입력하는 대화 상자](../../../../../mcp/images/quickstart-remote/2-connect.png.webp)

URL을 입력한 뒤 "Add"를 클릭해 연결을 진행하세요.

### 3. 인증 완료하기

대부분의 원격 MCP 서버는 리소스에 안전하게 접근하도록 인증을 요구합니다. 인증 과정은 서버 구현에 따라 다르지만, 보통 OAuth, API 키, 사용자 이름과 비밀번호 조합을 사용합니다.

![원격 MCP 서버의 인증 화면](../../../../../mcp/images/quickstart-remote/3-auth.png.webp)

서버가 제공하는 인증 안내를 따르세요. 서드파티 인증 제공자로 리디렉션되거나 Claude 안에 폼이 표시될 수 있습니다. 인증이 완료되면 Claude가 원격 서버와 보안 연결을 맺습니다.

### 4. 리소스와 프롬프트에 접근하기

연결에 성공하면 Claude 대화에서 원격 서버의 리소스와 프롬프트를 사용할 수 있습니다. 메시지 입력 영역의 왼쪽 아래에 있는 "Add files, connectors, and more /" 표시 ![](../../../../../mcp/images/claude-add-files-connectors-and-more.png){ style="display:inline;margin:0;height:1.3em;width:auto" } 를 클릭하면 접근할 수 있습니다. 그런 다음 "Connectors" 위로 마우스를 옮기고, 커서를 "Add to Example Remote Server"로 이동하면 첨부 메뉴가 표시됩니다.

![사용 가능한 리소스를 보여 주는 첨부 메뉴](../../../../../mcp/images/quickstart-remote/4-select-resources-menu.png.webp)

메뉴에는 연결된 서버에서 사용할 수 있는 모든 리소스와 프롬프트가 표시됩니다. 대화에 포함할 항목을 선택하세요. 이 리소스는 외부 도구의 컨텍스트와 정보를 Claude에 제공합니다.

![메뉴에서 특정 리소스와 프롬프트 선택하기](../../../../../mcp/images/quickstart-remote/5-select-prompts-resources.png.webp)

### 5. 도구 권한 설정하기

원격 MCP 서버는 기능이 서로 다른 여러 도구를 노출하는 경우가 많습니다. 커넥터 설정에서 권한을 설정해 Claude가 사용할 수 있는 도구를 제어할 수 있습니다. 이를 통해 Claude는 명시적으로 허가한 작업만 수행합니다.

![도구 권한 설정 인터페이스](../../../../../mcp/images/quickstart-remote/6-configure-tools.png.webp)

Connectors 설정으로 돌아가 연결된 서버를 클릭하세요. 여기서 필요에 따라 특정 도구를 활성화하거나 비활성화하고, 사용 한도를 설정하고, 그 밖의 보안 매개변수를 설정할 수 있습니다.

## 원격 MCP 서버 사용 모범 사례

원격 MCP 서버를 사용할 때는 안전하고 효율적인 경험을 위해 다음 권장 사항을 고려하세요.

**보안 고려 사항**: 연결하기 전에 항상 원격 MCP 서버의 진위를 확인하세요. 신뢰할 수 있는 출처의 서버에만 연결하고, 인증 과정에서 요청되는 권한을 검토하세요. 민감한 데이터나 시스템에 대한 접근 권한을 부여할 때는 신중해야 합니다.

**여러 커넥터 관리하기**: 여러 원격 MCP 서버에 동시에 연결할 수 있습니다. 명확성을 유지하도록 커넥터를 목적이나 프로젝트별로 정리하세요. 더 이상 사용하지 않는 커넥터를 정기적으로 검토하고 제거해 작업 공간을 정돈되고 안전하게 유지하세요.

## 다음 단계

이제 Claude를 원격 MCP 서버에 연결했으니 대화에서 그 기능을 살펴볼 수 있습니다. 연결된 도구를 사용해 작업을 자동화하거나, 외부 데이터에 접근하거나, 기존 워크플로와 통합해 보세요.

- **[원격 서버 직접 만들기](build-server.md)**: 독자적인 도구 및 서비스와 통합하기 위한 사용자 정의 원격 MCP 서버를 만듭니다
- **[사용 가능한 서버 살펴보기](https://registry.modelcontextprotocol.io/)**: MCP Registry에 게시된 서버를 둘러봅니다
- **[로컬 서버 연결하기](connect-local-servers.md)**: 시스템에 직접 접근하기 위해 Claude Desktop을 로컬 MCP 서버에 연결하는 방법을 알아봅니다
- **[아키텍처 이해하기](../learn/architecture.md)**: MCP의 동작 방식과 아키텍처를 더 깊이 알아봅니다

원격 MCP 서버는 Claude의 기능을 확장하는 강력한 가능성을 열어 줍니다. 이러한 통합에 익숙해지면 워크플로를 간소화하고 복잡한 작업을 더 효율적으로 수행하는 새로운 방법을 발견하게 될 것입니다.
