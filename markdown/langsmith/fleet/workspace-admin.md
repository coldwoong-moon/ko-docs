<!-- 원문: https://docs.langchain.com/langsmith/fleet/workspace-admin | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 워크스페이스 관리하기

Fleet의 워크스페이스 수준 설정을 구성합니다.

워크스페이스 시크릿을 구성하고 Fleet 에이전트와 사용자의 지출 한도를 관리합니다.

## 워크스페이스 시크릿

Fleet은 [워크스페이스 시크릿](../workspace-secrets.md)을 사용하여 모델과 도구의 API 키를 저장합니다. 다음 시크릿 유형을 사용할 수 있습니다.

- **모델 제공자 키**: 기본적으로 Fleet은 LangChain이 관리하는 모델을 사용하므로 모델 제공자 API 키가 필요하지 않습니다. OpenAI 또는 Anthropic API 키는 [사용자 지정 모델](https://docs.langchain.com/langsmith/fleet/essentials#custom-models)을 사용할 때만 필요합니다. 설정하면 에이전트 그래프가 추론을 위해 워크스페이스 시크릿에서 이 키를 불러옵니다.
- **Fleet 전용 시크릿**: `FLEET_` 접두사가 붙은 시크릿은 Fleet 안에서 워크스페이스 시크릿보다 우선합니다. 이렇게 하면 같은 시크릿을 사용하는 LangSmith의 다른 부분과 구분하여 Fleet의 사용량을 더 잘 추적할 수 있습니다. `OPENAI_API_KEY`와 `FLEET_OPENAI_API_KEY`가 모두 있으면 `FLEET_OPENAI_API_KEY` 시크릿이 사용됩니다.
- **선택적 도구 키**: 활성화하는 도구의 키를 추가합니다. 이 키는 런타임에 워크스페이스 시크릿에서 읽습니다.

    - `EXA_API_KEY`: Exa 검색 도구(일반 웹 및 LinkedIn 프로필 검색)에 필요합니다.
    - `TAVILY_API_KEY`: Tavily 웹 검색에 필요합니다.
    - `TWITTER_API_KEY` 및 `TWITTER_API_KEY_SECRET`: Twitter/X 읽기 작업(앱 전용 bearer)에 필요합니다. 게시 및 미디어 업로드는 활성화되어 있지 않습니다.

- **MCP 서버 구성**: Fleet은 하나 이상의 원격 [Model Context Protocol (MCP)](https://modelcontextprotocol.io/) 서버에서 도구를 가져올 수 있습니다. [워크스페이스](../administration-overview.md#workspaces) 설정에서 MCP 서버와 헤더를 구성하세요. Fleet은 도구를 자동으로 검색하고 호출할 때 구성된 헤더를 적용합니다. 자세한 내용은 [원격 MCP 서버](remote-mcp-servers.md) 페이지를 참고하세요.

!!! note

    사용자 지정 모델은 엔터프라이즈 배포에서 사용할 수 있습니다. 자세한 내용은 [사용자 지정 모델](https://docs.langchain.com/langsmith/fleet/essentials#custom-models)을 참고하세요.

### 시크릿 추가하기

[워크스페이스 시크릿을 추가하는 단계](../workspace-secrets.md#add-a-secret)를 따르세요. 모델 제공자 키의 경우 **Provider**에서 제공자를 선택하면 시크릿 이름이 `OPENAI_API_KEY` 또는 `ANTHROPIC_API_KEY`로 지정됩니다. 도구 키와 `FLEET_` 접두사가 붙은 시크릿은 제공자를 **Custom**으로 두고 `TAVILY_API_KEY` 또는 `FLEET_OPENAI_API_KEY` 같은 시크릿 이름을 **Key**에 입력합니다.

## 사용량 및 지출 한도

**Usage** 페이지에서 워크스페이스 관리자는 Fleet 지출을 파악하고 에이전트와 사용자의 지출 한도를 설정할 수 있습니다. 이 페이지는 `fleet:read-admin-config` 권한이 있는 사용자에게만 표시됩니다.

### 현재 지출 보기

**Usage** 페이지에는 선택한 기간(**Last 7 days** 또는 **Last 14 days**)의 워크스페이스 총지출이 총 스레드 수 및 총 실행 수와 함께 표시됩니다.

일일 지출 차트는 선택한 기간의 비용을 시각적으로 분석하여 보여 줍니다. **Breakdown** 섹션에서는 지출 세부 정보를 두 가지 방식으로 볼 수 있습니다.

- **By agent**: 각 에이전트의 총비용, 실행 수, 처음 및 마지막 사용 날짜, 소유자, 주간 한도를 확인합니다.
- **By user**: 각 사용자의 지출과 활동을 확인합니다.

### 지출 한도 설정하기

지출 한도를 사용하면 에이전트와 사용자가 지출할 수 있는 금액을 제어할 수 있습니다. 지출 한도를 관리하려면 `fleet:write-admin-config` 권한이 필요합니다.

#### 기본 주간 지출 한도

**Default Weekly Spend Limits** 섹션에서 다음을 구성할 수 있습니다.

- **Per-Agent Default Limit (USD)**: 워크스페이스의 모든 에이전트에 적용되는 기본 주간 지출 한도를 설정합니다.
- **Per-User Default Limit (USD)**: 워크스페이스의 모든 사용자에게 적용되는 기본 주간 지출 한도를 설정합니다.

한도는 해당 주의 시작부터 현재까지를 기준으로 하며 월요일에 재설정됩니다.

#### 개별 에이전트와 사용자의 한도 재정의하기

개별 에이전트나 사용자의 기본 지출 한도를 재정의하여 사용자 지정 주간 한도를 설정할 수 있습니다.

#### 지출 한도 동작

- 지출 한도 변경 사항이 실행 중인 모든 에이전트에 전파되는 데 몇 분이 걸릴 수 있습니다.
- 지출 한도는 각 실행이 시작될 때 확인됩니다. 사용량이 한도 미만일 때 실행이 시작되면 최종 비용이 한도를 초과하더라도 완료할 수 있습니다.
- 지출 계산은 트레이스를 기반으로 합니다. 트레이스를 삭제하면 보고된 사용량과 지출 적용에 영향을 줍니다.
