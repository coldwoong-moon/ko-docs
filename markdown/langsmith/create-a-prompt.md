<!-- 원문: https://docs.langchain.com/langsmith/create-a-prompt | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 프롬프트 만들기

[LangSmith UI](https://smith.langchain.com)의 왼쪽 사이드바 또는 애플리케이션 홈페이지에서 **Playground**로 이동합니다.

![빈 플레이그라운드](../../langsmith/img/empty-playground-light.png.webp)

## 프롬프트 작성하기

플레이그라운드의 왼쪽 패널은 편집할 수 있는 프롬프트 보기입니다.

프롬프트는 메시지로 구성되며, 각 메시지에는 다음과 같은 *역할*이 있습니다.

- **System**: "사용 설명서"입니다. AI의 페르소나, 어조, 기본 규칙을 정의하는 데 사용합니다(예: "You are a helpful assistant that explains things like the weather").
- **Human**: "사용자"입니다. AI에 질문하거나 지침을 제공하는 사람을 나타냅니다.
- **AI**: "어시스턴트"입니다. 모델의 응답입니다. 플레이그라운드에서는 이를 사용해 AI가 응답하기를 원하는 방식을 정확히 보여 주는 "퓨샷" 예제를 제공할 수 있습니다.
- **Tool / Function**: 외부 도구(계산기나 검색 엔진 등)의 출력을 나타내는 역할입니다. 특정 데이터를 받은 뒤 AI가 어떻게 동작해야 하는지 테스트하는 데 도움이 됩니다.
- **Chat**: 범용 역할로, 특정 레이블이 지정되지 않은 로그나 대화 기록을 가져올 때 자주 사용합니다.
- **Messages List**: 동적 자리표시자입니다. 이전 메시지의 전체 리스트를 담은 변수를 추가할 수 있어 긴 대화 기록을 쉽게 관리할 수 있습니다.

### 템플릿 형식

기본 [템플릿 형식](prompt-template-format.md)은 f-string이지만, 프롬프트 상자 아래의 드롭박스를 클릭해 프롬프트 템플릿 형식을 mustache로 바꿀 수 있습니다.

### 템플릿 변수 추가하기

프롬프트는 변수를 추가할 때 특히 유용해집니다. 변수를 사용하면 프롬프트에 동적 콘텐츠를 추가할 수 있습니다. 다음 두 방법 중 하나로 템플릿 변수를 추가합니다.

- 프롬프트에 `{variable_name}`을 추가합니다(중괄호를 f-string은 양쪽에 하나씩, mustache는 두 개씩 사용합니다).

    ![프롬프트 상자의 변수.](../../langsmith/img/prompt-with-variable-light.png.webp)

- 템플릿으로 만들 텍스트를 선택하고 나타나는 **Convert to variable** 툴팁 버튼을 클릭합니다. 변수 이름을 입력하고 변환합니다.

    ![프롬프트를 더블 클릭하면 변수 아이콘이 표시됩니다.](../../langsmith/img/convert-to-variable-light.png.webp)

변수를 추가하면 플레이그라운드의 오른쪽 패널에 프롬프트 변수의 샘플 입력을 위한 **Input** 상자가 생깁니다. 값을 채워 프롬프트를 테스트하세요.

!!! info

    프롬프트 템플릿 형식 전반에 대한 자세한 내용과 두 구문의 예제는 [프롬프트 템플릿 형식](prompt-template-format.md) 안내를 참고하세요.

### 구조화된 출력

프롬프트에 출력 스키마를 추가하면 구조화된 형식으로 출력을 얻습니다. [구조화된 출력](prompt-engineering-concepts.md#structured-output)에 대해 자세히 알아보세요.

### 도구

프롬프트 편집기 아래쪽의 **+ Tool** 버튼을 클릭해 도구를 추가할 수도 있습니다. 도구 사용 방법에 대한 자세한 내용은 [도구 사용하기](use-tools.md)를 참고하세요.

!!! info

    플레이그라운드에서 [Engine](https://docs.langchain.com/langsmith/ask-engine#prompt-engineering)에 도구 생성, 출력 스키마 만들기, 프롬프트 최적화를 요청하세요.

## 프롬프트 실행하기

프롬프트를 실행하려면 플레이그라운드 오른쪽 패널 위쪽의 **Start**를 사용합니다.

## 모델 폴백 설정하기

프롬프트의 기본 모델이 실패할 때 예비 모델을 사용하려면 [LLM Gateway를 통해 프롬프트별 폴백을 설정](https://docs.langchain.com/langsmith/llm-gateway-fallbacks#set-fallbacks-for-a-prompt)하세요. 제공자로 **LangSmith Gateway**를 선택하고 `custom/<my_config_name>`으로 저장된 모델 설정을 참조합니다.

## 프롬프트 저장하기

프롬프트를 저장하려면 **Save** 버튼을 클릭하고 프롬프트 이름을 지정합니다.

플레이그라운드 설정에서 선택한 모델과 설정은 프롬프트와 함께 저장됩니다. 프롬프트를 다시 열면 저장된 버전에서 모델과 설정을 자동으로 불러옵니다.

!!! note

    공개 프롬프트를 처음 만들 때 LangChain Hub 핸들을 설정하라는 메시지가 표시됩니다. 모든 공개 프롬프트는 이 핸들에 연결됩니다. 공유 워크스페이스에서는 이 핸들이 전체 워크스페이스에 설정됩니다.

## 프롬프트 보기

프롬프트를 만든 뒤에는 왼쪽 사이드바의 **Prompts**에서 프롬프트 테이블을 볼 수 있습니다.

**All Prompts** 필터는 온라인 평가자와 오프라인 평가자를 모두 포함해 LLM-as-a-judge 평가자에 연결된 프롬프트를 제외합니다. 그러한 프롬프트를 보려면 필터 드롭다운에서 **Used in Evaluators**를 선택하세요.

## 메타데이터 추가하기

프롬프트에 메타데이터를 추가하려면 페이지 오른쪽 위의 **More** 아이콘을 클릭한 다음 드롭다운에서 **Update metadata**를 클릭합니다. 그러면 설명과 README를 비롯해 프롬프트에 대한 추가 정보를 입력할 수 있는 페이지로 이동합니다.

# 다음 단계

이제 프롬프트를 만들었으니 애플리케이션 코드에서 사용할 수 있습니다. [프로그램으로 프롬프트를 가져오는 방법](manage-prompts-programmatically.md#pull-a-prompt)을 참고하세요.
