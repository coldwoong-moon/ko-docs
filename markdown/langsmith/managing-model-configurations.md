<!-- 원문: https://docs.langchain.com/langsmith/managing-model-configurations | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 프롬프트 설정 구성하기

[플레이그라운드](prompt-engineering-concepts.md#playground)에서는 프롬프트의 여러 설정을 제어할 수 있습니다. **Prompt Settings** 창에는 다음이 있습니다.

- [모델 설정](#model-configurations)
- [도구 설정](#tool-settings)
- [프롬프트 형식 지정](#prompt-formatting)

**Prompt Settings**를 열려면 다음을 수행합니다.

1. 왼쪽 사이드바에서 **Playground**로 이동합니다.
1. **Prompts** 제목 아래에서 모델 이름 옆의 톱니바퀴 아이콘을 선택하면 **Prompt Settings** 창이 열립니다.

    ![LangSmith UI의 Model Configuration 창. Provider, Model, Temperature, Max Output Tokens, Top P, Presence Penalty, Frequency Penalty, Reasoning Effort 등의 설정이 있습니다.](../../langsmith/img/model-config-light.png.webp)

## 모델 설정

[모델 설정](https://docs.langchain.com/langsmith/model-configurations)은 프롬프트가 실행될 때의 매개변수를 정의합니다. 플레이그라운드에 저장한 설정은 워크스페이스 전체의 플레이그라운드와 평가자에서 사용할 수 있습니다. 관리자는 이를 다른 [워크스페이스 설정](https://docs.langchain.com/langsmith/model-configurations#workspace-scoped-model-configurations)과 함께 관리하며, [Feature Access](https://docs.langchain.com/langsmith/model-configurations#configure-feature-access)에서 다른 기능에도 활성화할 수 있습니다. 특정 설정에 대한 자세한 내용은 모델 제공자의 문서(예: [Anthropic](https://platform.claude.com/docs/en/api/messages) 또는 [OpenAI](https://platform.openai.com/docs/api-reference/responses/create))를 참고하세요.

### 저장된 설정 만들기

1. **Model Configurations** 탭에서 필요에 따라 모델 설정을 조정합니다. [편집할 저장된 설정](#edit-configurations)을 선택할 수도 있습니다.
1. 위쪽 표시줄의 **Save As** 버튼을 클릭합니다.
1. 설정의 이름과 선택적 설명을 입력하고 확인합니다.
1. 설정을 저장했으므로 이제 조직의 [워크스페이스](administration-overview.md#workspaces)에 있는 누구나 접근할 수 있습니다. 저장된 모든 설정은 **Model Configuration** 드롭다운에서 사용할 수 있습니다.
1. 저장된 설정을 만든 뒤에는 이를 기본값으로 지정해 새로 만드는 모든 프롬프트가 자동으로 이 설정을 사용하게 할 수 있습니다. 설정을 기본값으로 지정하려면 드롭다운에서 모델 이름 옆의 **Set as default** 아이콘을 클릭하세요.

!!! note

    OAuth 클라이언트 자격 증명 필드는 설정이 프리셋으로 저장된 뒤에만 이 팝오버에 표시됩니다. 일회성 설정에 OAuth를 연결하려면 먼저 프리셋으로 저장하세요([OAuth 클라이언트 자격 증명](https://docs.langchain.com/langsmith/model-configurations#oauth-client-credentials) 참고).

### 설정 편집하기

1. 저장된 설정의 이름을 바꾸거나 설명을 업데이트하려면 설정 이름이나 설명을 선택하고 필요한 내용을 변경합니다.
1. 필요에 따라 현재 설정의 매개변수를 업데이트하고 위쪽의 **Save** 버튼을 클릭합니다.

### 설정 삭제하기

1. 제거할 설정을 선택합니다.
1. 휴지통 아이콘을 클릭해 삭제합니다.

### 추가 매개변수

**Extra Parameters** 필드를 사용하면 LangSmith 인터페이스에서 직접 지원하지 않는 모델 매개변수를 추가로 전달할 수 있습니다. 특히 다음 두 가지 상황에서 유용합니다.

1. 모델 제공자가 아직 LangSmith 인터페이스에 통합되지 않은 새 매개변수를 출시한 경우. 이 매개변수를 JSON 형식으로 지정해 바로 사용할 수 있습니다. 예를 들면 다음과 같습니다.

    ```json
    {
        "reasoning_effort": "medium"
    }
    ```

1. 플레이그라운드에서 다음과 같은 매개변수 관련 오류를 해결하는 경우:

    ```
    TypeError: AsyncCompletions.create() got an unexpected keyword argument 'max_concurrency'
    ```

    불필요한 매개변수에 대한 오류가 표시되면(실행 추적에 [LangChain JS](https://docs.langchain.com/oss/python/langchain/overview)를 사용할 때 더 흔합니다) 이 필드를 사용해 여분의 매개변수를 제거할 수 있습니다.

## 도구 설정

[*도구*](prompt-engineering-concepts.md#tools)를 사용하면 LLM이 웹 검색, 정보 조회 같은 작업을 수행할 수 있습니다. **Tools Settings** 탭에서 프롬프트에 정의한 도구를 LLM이 사용하고 접근하는 방식을 관리할 수 있으며, 다음이 포함됩니다.

- **Parallel Tool Calls**: 적절한 경우 여러 도구를 병렬로 호출합니다. 모델이 여러 소스에서 동시에 정보를 수집할 수 있습니다. (모델의 병렬 실행 지원 여부에 따라 다릅니다.)
- **Tool Choice**: 모델이 접근할 수 있는 도구를 선택합니다. 자세한 내용은 [프롬프트에서 도구 사용하기](use-tools.md)를 참고하세요.

!!! info

    여러 프롬프트에 걸쳐 도구를 활성화, 비활성화, 편집하는 등 워크스페이스에서 사용할 수 있는 도구를 관리하려면 [레지스트리로 도구 관리하기](use-tools.md#manage-tools-with-the-registry)를 참고하세요.

## 프롬프트 형식 지정

**Prompt Format** 탭에서 다음을 지정할 수 있습니다.

- **Prompt type**. 채팅 프롬프트와 완성 프롬프트에 대한 자세한 내용은 [프롬프트 엔지니어링](prompt-engineering-concepts.md#prompt-types) 개념을 참고하세요.
- **Template format**. 프롬프트 템플릿과 변수 사용에 대한 자세한 내용은 [F-string과 mustache 비교](prompt-engineering-concepts.md#f-string-vs-mustache)를 참고하세요.
