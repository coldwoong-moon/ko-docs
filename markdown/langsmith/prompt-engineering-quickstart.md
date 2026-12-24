<!-- 원문: https://docs.langchain.com/langsmith/prompt-engineering-quickstart | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 프롬프트 엔지니어링 빠른 시작

프롬프트는 대규모 언어 모델(LLM)의 동작을 이끕니다. [_프롬프트 엔지니어링_](prompt-engineering-concepts.md)은 LLM이 신뢰할 수 있고 유용한 응답을 생성하도록, LLM에 주는 지침을 작성하고, 테스트하고, 다듬는 과정입니다.

LangSmith는 프롬프트를 만들고, 버전을 관리하고, 테스트하고, 협업하는 도구를 제공합니다. 구조화된 프롬프트를 재사용하게 해 주는 [_프롬프트 템플릿_](prompt-engineering-concepts.md#prompts-vs-prompt-templates)과, 사용자의 질문 같은 값을 프롬프트에 동적으로 삽입하게 해 주는 [_변수_](prompt-engineering-concepts.md#f-string-vs-mustache) 같은 일반적인 개념도 접하게 됩니다.

이 빠른 시작에서는 UI나 SDK를 사용해 프롬프트를 만들고, 테스트하고, 개선합니다. 예제 LLM 제공자로 OpenAI를 사용하지만 다른 제공자에서도 같은 워크플로를 적용할 수 있습니다.

## 사전 준비

시작하기 전에 다음을 준비하세요.

- **LangSmith 계정**: [smith.langchain.com](https://smith.langchain.com)에서 가입하거나 로그인합니다.
- **LangSmith API 키**: [API 키 만들기](create-account-api-key.md) 안내를 따릅니다.
- **OpenAI API 키**: [OpenAI 대시보드](https://platform.openai.com/account/api-keys)에서 발급합니다.

UI 또는 SDK 워크플로 탭을 선택하세요.

=== "UI"

    ## 1. 워크스페이스 비밀 설정하기

    [LangSmith UI](https://smith.langchain.com)에서 모델 제공자의 API 키를 워크스페이스 비밀(secret)로 추가합니다.

    1. **Settings**를 엽니다. 조직에 워크스페이스가 있으면 사이드바 위쪽에서 **Workspace**를 선택하고 비밀이 필요한 워크스페이스를 고릅니다. **Configuration** 아래에서 **Secrets**를 선택합니다.
    1. **+ Secret**을 클릭합니다. **Provider**에서 모델 제공자를 선택하고 API 키를 입력한 다음 **Save**를 클릭합니다.

    셀프 호스팅 LangSmith를 사용하거나, 제공자가 목록에 없거나, 비밀을 추가할 수 없다면 [워크스페이스 비밀](https://docs.langchain.com/langsmith/workspace-secrets)을 참고하세요.

    ## 2. 프롬프트 만들기

    1. [LangSmith UI](https://smith.langchain.com)의 왼쪽 메뉴에서 **Prompts** 구역으로 이동합니다.
    1. **+ Prompt**를 클릭해 프롬프트를 만듭니다.
    1. 필요에 따라 프롬프트와 입력 변수를 편집하거나 추가해 프롬프트를 수정합니다.

    ![시스템 프롬프트를 편집할 준비가 된 플레이그라운드.](../../langsmith/img/create-a-prompt-light.png.webp)

    ## 3. 프롬프트 테스트하기

    1. **Prompts** 제목 아래에서 모델 이름 옆의 톱니바퀴 아이콘을 선택하면 **Model Configuration** 탭에서 **Prompt Settings** 창이 열립니다.
    1. 사용할 [모델 설정](managing-model-configurations.md)을 지정합니다. 선택한 **Provider**와 **Model**에 따라 이 설정 페이지에서 설정할 수 있는 매개변수가 결정됩니다. 설정한 뒤 **Save as**를 클릭합니다.

        ![LangSmith UI의 Model Configuration 창. Provider, Model, Temperature, Max Output Tokens, Top P, Presence Penalty, Frequency Penalty, Reasoning Effort 등의 설정이 있습니다.](../../langsmith/img/model-config-light.png.webp)

    1. **Inputs** 상자에 테스트할 입력 변수를 지정한 다음 **Start**를 클릭합니다.

        ![질문이 입력된 입력 상자. 출력 상자에는 프롬프트에 대한 응답이 들어 있습니다.](../../langsmith/img/set-input-start-light.png.webp)

        플레이그라운드에서 프롬프트를 설정하는 더 많은 옵션은 [프롬프트 설정 구성하기](managing-model-configurations.md)를 참고하세요.

    1. 프롬프트를 테스트하고 다듬은 뒤 **Save**를 클릭해 나중에 사용할 수 있도록 저장합니다.

    ## 4. 프롬프트 반복 개선하기

    LangSmith에서는 팀 단위로 프롬프트를 반복 개선할 수 있습니다. [워크스페이스](administration-overview.md#workspaces) 구성원은 플레이그라운드에서 프롬프트를 실험하고 준비가 되면 변경을 새 [_커밋_](prompt-engineering-concepts.md#commits)으로 저장할 수 있습니다.

    프롬프트를 개선하려면 다음과 같이 하세요.

    - 프롬프트 작성의 모범 사례는 다음과 같은 모델 제공자의 문서를 참고하세요.

        - [Best practices for prompt engineering with the OpenAI API](https://help.openai.com/en/articles/6654000-best-practices-for-prompt-engineering-with-the-openai-api)
        - [Gemini의 Introduction to prompt design](https://ai.google.dev/gemini-api/docs/prompting-intro)

    - LangSmith의 대화형 도구인 Prompt Canvas로 프롬프트를 만들고 다듬으세요. 자세한 내용은 [Prompt Canvas 안내](write-prompt-with-ai.md)를 참고하세요.
    - 특정 커밋에 태그를 붙여 커밋 이력에서 중요한 시점을 표시하세요.

        1. 커밋을 만들려면 **Playground**로 이동해 **Commit**을 선택합니다. 변경을 커밋할 프롬프트를 선택한 다음 **Commit**을 선택합니다.
        1. 왼쪽 메뉴에서 **Prompts**로 이동합니다. 프롬프트를 선택합니다. 프롬프트 세부 정보 페이지의 오른쪽 위에서 **Tag**를 선택해 [커밋 태그](manage-prompts.md#commit-tags)를 추가합니다.

=== "SDK"

    ## 1. 환경 설정하기

    1. 터미널에서 환경을 준비합니다.

        === "Python"

            ```bash
            mkdir ls-prompt-quickstart && cd ls-prompt-quickstart
            python -m venv .venv
            source .venv/bin/activate
            pip install -qU langsmith openai langchain_core
            ```

    1. API 키를 설정합니다.

        ```bash
        export LANGSMITH_API_KEY='<your_api_key>'
        export OPENAI_API_KEY='<your_api_key>'
        ```

    ## 2. 프롬프트 만들기

    프롬프트를 만들려면 프롬프트에 넣을 메시지 리스트를 정의한 다음 LangSmith로 푸시합니다.

    언어별 생성자와 푸시 메서드를 사용하세요.

    - Python: [`ChatPromptTemplate`](https://reference.langchain.com/python/langchain-core/prompts/chat/ChatPromptTemplate) → [`client.push_prompt(...)`](https://reference.langchain.com/python/langsmith/client/Client/push_prompt)
    - TypeScript: [`ChatPromptTemplate.fromMessages(...)`](https://reference.langchain.com/javascript/langchain-core/prompts/ChatPromptTemplate) → [`client.pushPrompt(...)`](https://reference.langchain.com/javascript/langsmith/client/Client/pushPrompt)

    1. 다음 코드를 `create_prompt` 파일에 추가합니다.

        === "Python"

            ```python
            from langsmith import Client
            from langchain_core.prompts import ChatPromptTemplate

            client = Client()

            prompt = ChatPromptTemplate([
                ("system", "You are a helpful chatbot."),
                ("user", "{question}"),
            ])

            client.push_prompt("prompt-quickstart", object=prompt)
            ```

        이 코드는 순서가 있는 메시지 리스트를 만들어 `ChatPromptTemplate`으로 감싼 다음, 버전 관리와 재사용을 위해 프롬프트를 이름으로 [워크스페이스](administration-overview.md#workspaces)에 푸시합니다.

    1. `create_prompt`를 실행합니다.

        === "Python"

            ```python
            python create_prompt.py
            ```

    출력된 링크를 따라가 LangSmith UI에서 새로 만든 프롬프트 허브 프롬프트를 확인합니다.

    ## 3. 프롬프트 테스트하기

    이 단계에서는 [2단계](#2-create-a-prompt)에서 만든 프롬프트를 이름(`"prompt-quickstart"`)으로 가져와 테스트 입력으로 형식을 지정하고, OpenAI의 채팅 형식으로 변환하고, OpenAI Chat Completions API를 호출합니다.

    그런 다음 새 버전을 만들어 프롬프트를 반복 개선합니다. 워크스페이스 구성원은 기존 프롬프트를 열어 [UI](https://smith.langchain.com)에서 변경을 실험하고, 그 변경을 같은 프롬프트의 새 커밋으로 저장할 수 있어 팀 전체를 위한 이력이 보존됩니다.

    1. 다음을 `test_prompt` 파일에 추가합니다.

        === "Python"

            ```python
            from langsmith import Client
            from openai import OpenAI
            from langchain_core.messages import convert_to_openai_messages

            client = Client()
            oai_client = OpenAI()

            prompt = client.pull_prompt("prompt-quickstart")

            # Since the prompt only has one variable you could also pass in the value directly
            # Equivalent to formatted_prompt = prompt.invoke("What is the color of the sky?")
            formatted_prompt = prompt.invoke({"question": "What is the color of the sky?"})

            response = oai_client.chat.completions.create(
                model="gpt-6.1-sol",
                messages=convert_to_openai_messages(formatted_prompt.messages),
            )
            ```

        이 코드는 `pull`로 이름을 지정해 테스트하는 프롬프트의 최신 커밋 버전을 불러옵니다. 커밋 해시 `"<prompt-name>:<commit-hash>"`를 전달해 특정 커밋을 지정할 수도 있습니다

    1. `test_prompt`를 실행합니다.

        === "Python"

            ```python
            python test_prompt.py
            ```

    1. 프롬프트의 새 버전을 만들려면 처음에 사용한 것과 같은 푸시 메서드를 같은 프롬프트 이름과 업데이트한 템플릿으로 호출합니다. LangSmith는 이를 새 커밋으로 기록하고 이전 버전을 보존합니다.

        다음 코드를 `iterate_prompt` 파일에 복사합니다.

        === "Python"

            ```python
            from langsmith import Client
            from langchain_core.prompts import ChatPromptTemplate

            client = Client()

            new_prompt = ChatPromptTemplate([
                ("system", "You are a helpful chatbot. Respond in Spanish."),
                ("user", "{question}"),
            ])

            client.push_prompt("prompt-quickstart", object=new_prompt)
            ```

    1. `iterate_prompt`를 실행합니다.

        === "Python"

            ```python
            python iterate_prompt.py
            ```

        이제 프롬프트에 커밋이 두 개 있습니다.

    프롬프트를 개선하려면 다음과 같이 하세요.

    - 프롬프트 작성의 모범 사례는 다음과 같은 모델 제공자의 문서를 참고하세요.

        - [Best practices for prompt engineering with the OpenAI API](https://help.openai.com/en/articles/6654000-best-practices-for-prompt-engineering-with-the-openai-api)
        - [Gemini의 Introduction to prompt design](https://ai.google.dev/gemini-api/docs/prompting-intro)

    - LangSmith의 대화형 도구인 Prompt Canvas로 프롬프트를 만들고 다듬으세요. 자세한 내용은 [Prompt Canvas 안내](write-prompt-with-ai.md)를 참고하세요.

## 다음 단계

- 프롬프트 허브로 프롬프트를 저장하고 관리하는 방법은 [프롬프트 만들기 안내](create-a-prompt.md)에서 자세히 알아보세요.
- 이 튜토리얼에서 [멀티턴 대화를 테스트](multiple-messages.md)하도록 플레이그라운드를 설정하는 방법을 알아보세요.
- 개별 예제 대신 데이터셋에 대해 프롬프트의 성능을 테스트하는 방법은 [플레이그라운드에서 평가 실행하기](run-evaluation-from-playground.md)를 참고하세요.

!!! info

    플레이그라운드에서 [Engine](https://docs.langchain.com/langsmith/ask-engine#prompt-engineering)에 프롬프트 최적화, 도구 생성, 출력 스키마 만들기를 요청하세요.
