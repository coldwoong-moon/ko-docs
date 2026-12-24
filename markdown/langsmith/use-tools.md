<!-- 원문: https://docs.langchain.com/langsmith/use-tools | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 프롬프트에서 도구 사용하기

도구를 사용하면 언어 모델이 단순한 텍스트 생성을 넘어 외부 시스템과 상호작용하고 동작을 수행할 수 있습니다. 플레이그라운드에서는 두 가지 유형의 도구를 사용할 수 있습니다.

1. [**내장 도구**](#built-in-tools): OpenAI와 Anthropic 같은 모델 제공자가 제공하는, 바로 사용할 수 있도록 미리 구성된 도구입니다. 웹 검색이나 코드 해석 같은 일반적인 기능이 필요할 때 내장 도구를 사용하세요.
2. [**사용자 지정 도구**](#create-a-custom-tool): 특정 작업을 수행하도록 직접 정의하는 함수입니다. 자체 시스템과 통합하거나 특수한 기능을 만들어야 할 때 유용합니다. 플레이그라운드에서 사용자 지정 도구를 정의하면 모델이 이 도구를 올바르게 식별하고 올바른 인수로 호출하는지 확인할 수 있습니다.

LangSmith는 만든 도구를 워크스페이스 전체에 적용되는 [도구 레지스트리](#manage-tools-with-the-registry)에 자동으로 저장하므로, 모든 프롬프트와 세션에서 재사용할 수 있습니다.

## 내장 도구

플레이그라운드는 OpenAI와 Anthropic의 다양한 도구를 기본적으로 지원합니다. 플레이그라운드 목록에 명시되어 있지 않은 도구를 사용하려면 `type`과 필요한 인수를 직접 지정해 추가할 수 있습니다.

### OpenAI 도구

- **웹 검색**: [웹에서 실시간 정보 검색하기](https://platform.openai.com/docs/guides/tools-web-search?api-mode=responses).
- **이미지 생성**: [텍스트 프롬프트를 바탕으로 이미지 생성하기](https://platform.openai.com/docs/guides/tools-image-generation).
- **MCP**: [원격 MCP 서버에 호스팅된 도구를 모델이 사용할 수 있게 하기](https://platform.openai.com/docs/guides/tools-remote-mcp).
- [모든 OpenAI 도구 보기](https://platform.openai.com/docs/guides/tools?api-mode=responses).

### Anthropic 도구

- **웹 검색**: [웹에서 최신 정보 검색하기](https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-search-tool).
- [모든 Anthropic 도구 보기](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview).

## 도구 추가하고 사용하기

플레이그라운드에서는 클릭 한 번으로 어떤 프롬프트에든 빠르게 [도구를 추가](#add-a-tool)할 수 있습니다. OpenAI와 Anthropic 같은 모델 제공자가 제공하는 내장 도구 중에서 선택하거나, 특정 요구에 맞춘 [사용자 지정 도구](#create-a-custom-tool)를 직접 정의할 수 있습니다. 사용자 지정 도구를 만들면 워크스페이스 전체에 적용되는 [도구 레지스트리](#manage-tools-with-the-registry)에 자동으로 추가되며, 여기서 다시 만들지 않고도 여러 프롬프트에서 도구를 활성화하거나, 비활성화하거나, 편집할 수 있습니다.

### 도구 추가하기

프롬프트에 도구를 추가하려면 프롬프트 편집기 아래쪽의 **+ Tool** 버튼을 클릭합니다.

![편집 상자 다음에 + Tool 버튼이 있는 프롬프트 인터페이스.](../../langsmith/img/add-tool-light.png.webp)

### 내장 도구 사용하기

1. 도구 섹션에서 사용할 내장 도구를 선택합니다. 선택한 제공자 및 모델과 호환되는 도구만 표시됩니다.
2. 모델이 도구를 호출하면 플레이그라운드에 응답이 표시됩니다.

    ![웹 검색 도구](../../langsmith/img/web-search-tool.gif.webp)

### 사용자 지정 도구 만들기

사용자 지정 도구를 만들려면 다음을 제공해야 합니다.

- **Name**: 도구를 잘 설명하는 이름.
- **Description**: 도구가 하는 일에 대한 명확한 설명.
- **Arguments**: 도구에 필요한 입력.

![사용자 지정 도구](../../langsmith/img/custom-tool.gif.webp)

플레이그라운드에서 사용자 지정 도구를 실행하면 모델은 도구 이름과 도구 호출이 담긴 JSON 객체로 응답합니다.

![도구 호출](../../langsmith/img/tool-call.png.webp)

### 레지스트리로 도구 관리하기

플레이그라운드에는 사용자 지정 도구와 내장 도구를 여러 프롬프트와 세션에 걸쳐 유지하는, [워크스페이스](administration-overview.md#workspaces) 범위의 **도구 레지스트리**가 있습니다. 사용자 지정 도구를 만들거나 내장 도구를 추가하면 워크스페이스 레지스트리에 자동으로 저장되어 어떤 프롬프트에서든 재사용할 수 있게 됩니다. 프롬프트별로 도구를 활성화하거나 비활성화해 각 프롬프트에서 어떤 도구가 활성 상태인지 제어할 수 있으며, 공유된 도구를 편집할 때는 레지스트리 버전을 업데이트하거나 새 도구로 저장할 수 있습니다.

플레이그라운드에서 **+ Tool** 버튼을 클릭해 **Manage tools**를 엽니다. 다음 작업을 할 수 있습니다.

- **Available Tools** 탭에서 기존 도구를 선택하고 봅니다.
- **Enabled** 스위치로 개별 도구를 켜거나 끕니다.
- 목록에서 클릭해 기존 도구를 편집합니다.
- **Manage tools** 아래쪽의 **Delete**로 도구를 삭제합니다.

![사용할 수 있는 도구 목록, Enabled 스위치, 편집 기능이 있는 Manage tools.](../../langsmith/img/tool-registry-manage-light.png.webp)

도구는 이름, 설명, 매개변수, 메타데이터를 포함한 전체 구성과 함께 저장됩니다. 레지스트리는 사용자 지정 함수 도구와 내장 도구 구성을 모두 지원합니다.

## 도구 선택 설정

일부 모델에서는 어떤 도구가 호출되는지 제어할 수 있습니다. 구성하려면 다음과 같이 합니다.

1. 프롬프트 편집기 아래의 **+ Tool**을 선택합니다.
1. **Tool Choice Setting** 탭으로 이동합니다.
1. 도구 선택 방식을 고릅니다.

사용할 수 있는 도구 선택 옵션을 알아보려면 해당 제공자의 문서를 확인하세요. 예를 들어 [도구 선택에 관한 OpenAI 문서](https://platform.openai.com/docs/guides/function-calling)가 있습니다.

![Tool Choice Settings 탭에서 도구 선택하기.](../../langsmith/img/tool-choice-light.png.webp)
