<!-- 원문: https://arize.com/docs/phoenix/prompt-engineering/how-to-prompts/create-a-prompt | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 프롬프트 만들기

플레이그라운드나 Phoenix 클라이언트로 Phoenix에서 프롬프트를 만들고, 저장하고, 편집하고, 복제합니다

플레이그라운드나 Phoenix 클라이언트로 프롬프트를 만들고 그 버전을 Phoenix에 저장합니다.

프롬프트의 구성 요소와 버전의 동작 방식은 [프롬프트 개념](../concepts-prompts/prompts-concepts.md)을 참고하세요.

## 플레이그라운드 사용하기

1. 내비게이션에서 **Prompts**로 이동합니다.
2. 오른쪽 위의 프롬프트 추가 버튼을 클릭합니다. Phoenix가 플레이그라운드를 엽니다.

[플레이그라운드](../overview-prompts/prompt-playground.md)를 사용해 프롬프트를 개발하세요. 오른쪽의 프롬프트 구역에서 메시지를 추가하고, 템플릿 형식(f-string 또는 mustache)을 바꾸고, 출력 스키마(JSON 모드)를 추가할 수 있습니다.

### 프롬프트 작성하기

프롬프트를 실행하기 전에 LLM 제공자의 API 키를 설정했는지 확인하세요.

1. 오른쪽에 프롬프트 변수의 샘플 입력을 입력합니다.
2. 모델에 대해 프롬프트를 실행합니다.

### 프롬프트 저장하기

1. 오른쪽 프롬프트 머리글의 저장 버튼을 클릭합니다.
2. 공백 없이 영숫자로 프롬프트의 이름을 정합니다(예: \`my-first-prompt\`).

Phoenix는 플레이그라운드에서 선택한 모델 설정을 프롬프트와 함께 저장합니다. 프롬프트를 다시 열면 Phoenix가 프롬프트와 함께 모델과 그 설정을 불러옵니다.

![플레이그라운드의 Create Prompt from Template 대화 상자. 프롬프트 이름 order-status-reply, 설명, 빈 메타데이터, production, staging, development 태그 체크박스가 있습니다](../../../../phoenix/img/x-docs-images_prompt-engineering_how-to-prompts_playground-save-prompt-dialog-2026-12.webp)

*저장하기 전에 프롬프트의 이름을 정하고 선택적으로 설명, 메타데이터, 태그를 추가합니다*

### 프롬프트 보기

프롬프트를 보고 검색하려면 UI에서 **Prompts**로 이동하세요.

프롬프트를 플레이그라운드로 다시 불러오려면 **Playground**를 클릭하세요. 언제든지 할 수 있습니다.

[동영상: 프롬프트 목록에서 docs-assistant 프롬프트를 Phoenix 플레이그라운드로 여는 모습](https://storage.googleapis.com/arize-phoenix-assets/assets/videos/docs/prompt-engineering/how-to-prompts/open-prompt.mp4)

*저장된 프롬프트를 플레이그라운드에서 엽니다*

프롬프트의 세부 정보를 보려면 프롬프트 이름을 클릭하세요. 프롬프트 세부 정보 보기에는 모델과 호출 매개변수처럼 저장된 [프롬프트의 구성 요소](../concepts-prompts/prompts-concepts.md#prompt)가 모두 표시됩니다.

![support-agent-system의 프롬프트 세부 정보 페이지. 시스템 메시지와 사용자 메시지, OpenAI의 gpt-5-mini 모델, 호출 매개변수, 도구 세 개, 설명, 레이블, 메타데이터, 버전 세 개가 표시됩니다](../../../../phoenix/img/s_images_phoenix-docs-images_prompt-engineering_how-to-prompts_prompt-details-2026-12.webp)

*프롬프트 세부 정보 보기는 템플릿, 모델 설정, 도구, 레이블, 메타데이터, 최신 버전을 보여 줍니다*

### 프롬프트 편집하기

플레이그라운드에서 프롬프트를 편집하세요. 변경의 크기에 맞는 방법을 선택합니다.

* 작은 변경이라면 새 [프롬프트 버전](../concepts-prompts/prompts-concepts.md#prompt-version)을 저장합니다.
* 큰 변경이라면 프롬프트를 [복제](#cloning-a-prompt)합니다.

#### 플레이그라운드에서 프롬프트 편집하기

1. 프롬프트 세부 정보 보기의 오른쪽 위에서 **Playground**를 클릭합니다.
2. 내용을 변경합니다.
3. 저장 버튼인 **Prompt**를 클릭합니다.
4. 변경에 대한 설명을 입력합니다.

[동영상: Phoenix 플레이그라운드에서 docs-assistant 프롬프트를 편집하고 변경을 설명과 함께 새 버전으로 저장하는 모습](https://storage.googleapis.com/arize-phoenix-assets/assets/videos/docs/prompt-engineering/how-to-prompts/edit-prompt.mp4)

*플레이그라운드에서 프롬프트를 편집하고 변경을 새 버전으로 저장합니다*

설명은 프롬프트 이력에 표시됩니다. 다른 사용자가 이를 읽고 변경을 이해할 수 있습니다.

#### 프롬프트 복제하기

원본 버전을 바꾸지 않고 프롬프트를 변경하려면 복제하세요. 복제는 Git에서 저장소를 포크하는 것과 비슷합니다. 복제하면 기본 프롬프트의 이력이 안전하게 유지되므로 편집을 되돌릴 수 있습니다.

1. 프롬프트를 복제합니다.
2. 복제본에서 내용을 변경하고 검토합니다.
3. 복제본을 별도의 프롬프트로 유지하거나 변경을 기본 프롬프트로 다시 병합합니다.
4. 병합하려면 복제한 프롬프트를 플레이그라운드에 불러온 다음 기본 프롬프트로 저장합니다.

### 레이블과 메타데이터 추가하기

🚧 프롬프트 레이블과 메타데이터는 [개발 중입니다.](https://github.com/Arize-ai/phoenix/issues/6290)

## Phoenix 클라이언트 사용하기

Phoenix 클라이언트를 사용해 코드에서 프롬프트를 만들고 가져옵니다. 프로그램에서 프롬프트를 Phoenix 서버와 동기화하려면 이 방법을 사용하세요. 시작하기 전에 해당하는 [phoenix-client](https://arize.com/docs/phoenix/sdk-api-reference)를 설치하세요.

!!! info

    Python과 TypeScript phoenix-client 패키지는 개발 초기 단계입니다. 아직 사용할 수 없는 기능이 있습니다. 개선을 요청하려면 이슈를 등록하세요: [https://github.com/Arize-ai/phoenix/issues](https://github.com/Arize-ai/docs/phoenix/issues)

### 프롬프트 작성하기

=== "Python"

    이 예제 프롬프트는 글을 글머리 기호로 요약합니다. Phoenix 클라이언트를 사용해 프롬프트를 Phoenix 서버에 저장하세요. 프롬프트 이름은 식별자입니다. 소문자 영숫자, 하이픈, 밑줄을 포함할 수 있으며 공백은 포함할 수 없습니다.

    ```python
    from phoenix.client import Client
    from phoenix.client.types import PromptVersion

    content = """\
    You're an expert educator in {{ topic }}. Summarize the following article
    in a few concise bullet points that are easy for beginners to understand.

    {{ article }}
    """

    prompt_name = "article-bullet-summarizer"
    prompt = Client().prompts.create(
        name=prompt_name,
        version=PromptVersion(
            [{"role": "user", "content": content}],
            model_name="gpt-4o-mini",
        ),
    )
    ```

    저장된 프롬프트를 가져오려면 이름을 사용하세요. 기본적으로 클라이언트는 최신 버전을 가져옵니다. 특정 버전을 가져오려면 버전 ID나 태그를 사용하세요.

    ```python
    prompt = Client().prompts.get(prompt_identifier=prompt_name)
    ```

    "production" 같은 [태그](tag-a-prompt.md)가 있는 버전을 가져오려면 태그를 추가하세요.

    ```python
    prompt = Client().prompts.get(prompt_identifier=prompt_name, tag="production")
    ```

## 다음 단계

- [플레이그라운드 사용하기](using-the-playground.md): 데이터셋에 대해 프롬프트를 실행하고 버전을 나란히 비교합니다.
- [프롬프트에 태그 붙이기](tag-a-prompt.md): 애플리케이션이 사용하는 버전을 표시합니다.
