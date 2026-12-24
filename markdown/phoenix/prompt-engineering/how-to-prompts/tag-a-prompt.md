<!-- 원문: https://arize.com/docs/phoenix/prompt-engineering/how-to-prompts/tag-a-prompt | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 프롬프트에 태그 붙이기

프롬프트 버전에 태그를 붙여 서로 다른 환경에 안전하게 프롬프트를 배포합니다

프롬프트 버전에 태그를 붙여 그 특정 버전을 환경에 배포합니다. 버전과 태그의 동작 방식은 [프롬프트 버전 태그](../concepts-prompts/prompts-concepts.md#prompt-version-tag)를 참고하세요.

Phoenix는 프롬프트 버전을 선형 이력으로 보관합니다. 이 이력은 모든 변경의 감사 추적입니다. 이를 통해 다음을 할 수 있습니다.

* 프롬프트의 전체 이력을 검토합니다.

* 특정 변경을 누가 했는지 확인합니다.

* 필요하면 이전 버전으로 되돌립니다.

코드는 버전 ID, 태그, 또는 최신 버전으로 프롬프트를 가져올 수 있습니다. 버전 ID로 가져오면 항상 같은 버전을 반환합니다. 태그로 가져오면 태그가 현재 가리키는 버전을 반환합니다. 최신 버전을 가져오면 마지막으로 저장된 버전을 반환합니다.

[다이어그램: 코드가 버전 ID, 태그, 최신 버전으로 프롬프트를 가져올 때 얻는 것](https://storage.googleapis.com/arize-phoenix-assets/assets/images/docs-diagrams/prompt-tags.html?theme=light&layout=wide&v=bc4fa3af08585c30)

태그를 다른 버전으로 옮기면 태그로 가져올 때 새 버전이 반환됩니다. 새 버전을 저장하면 최신 버전을 가져올 때 그 버전이 반환됩니다. 태그는 새 버전에 직접 추가하지 않는 한 새 버전으로 옮겨지지 않습니다.

## 태그 만들기

프롬프트를 환경(예: 스테이징)에 배포하려면 프롬프트의 특정 버전에 **준비됨**을 나타내는 태그를 붙이세요.

Phoenix는 **production**, **staging**, **development**라는 3개의 기본 태그를 제공합니다. 직접 태그를 만들 수도 있습니다.

각 태그에는 목적에 대한 선택적 설명을 붙일 수 있습니다. 태그는 프롬프트마다 고유합니다. 따라서 한 프롬프트에 같은 이름의 태그가 두 개 있을 수 없습니다. 버전에 태그를 추가할 때 프롬프트의 다른 버전에 이미 그 태그가 있으면 태그는 선택한 버전으로 옮겨집니다.

![Tag Version 메뉴가 열린 support-agent-system 프롬프트의 Versions 탭. production 태그는 선택되어 있고 staging과 development는 선택되어 있지 않으며, 그 아래에 New Tag 버튼이 있습니다](../../../../phoenix/img/phoenix-docs-images_prompt-engineering_how-to-prompts_prompt-tag-version-menu-2026-12.webp)

*Tag Version 메뉴에서 태그를 선택해 선택한 버전으로 옮깁니다*

## 사용자 지정 태그 만들기

프롬프트의 특정 버전을 추적하려면 사용자 지정 태그를 만드세요. 예를 들어 v0 릴리스의 프롬프트 버전을 표시하려면 그 이름으로 사용자 지정 태그를 만듭니다.

사용자 지정 태그를 만들 때 다음을 제공합니다.

* 태그의 이름. 이름은 유효한 식별자여야 합니다([태그 이름 규칙](#tag-naming-rules) 참고).

* 태그의 목적에 대한 선택적 설명.

![태그 이름이 release-2026-12이고 설명이 Version shipped in the December release인 New Prompt Tag 대화 상자](../../../../phoenix/img/s_phoenix-docs-images_prompt-engineering_how-to-prompts_prompt-new-custom-tag-2026-12.webp)

*사용자 지정 태그는 릴리스에 포함된 프롬프트 버전을 표시합니다*

## 태그로 프롬프트 가져오기

프롬프트 버전에 태그를 붙인 뒤에는 애플리케이션이나 실험 같은 어떤 환경으로든 가져올 수 있습니다. 프롬프트 버전 태그는 git 태그와 비슷합니다. 프롬프트의 "릴리스"를 만들 때(예: 프롬프트를 스테이징으로 푸시할 때) 사용하세요.

프롬프트 버전을 가져오려면 다음 중 하나를 사용하세요.

* 기본 태그 이름("production", "staging", "development")

* 사용자 지정 태그 이름

* 최신 버전. 태그와 관계없이 가장 최근 버전을 제공합니다.

코드에서 프롬프트를 사용하는 전체 절차는 [프롬프트 사용하기](using-a-prompt.md)를 참고하세요

## 태그 나열하기

프롬프트 버전의 태그를 나열하면 다음을 할 수 있습니다.

* 프롬프트 버전의 모든 태그를 검토합니다.

* 특정 환경의 태그가 어느 버전에 있는지 확인합니다.

* 프롬프트 버전의 태그 변경 이력을 추적합니다.

목록은 페이지로 나뉘므로 많은 수의 태그를 훑어볼 수 있습니다. 목록의 각 태그에는 다음이 있습니다.

* 태그의 고유 식별자

* 태그의 이름

* 태그의 설명(있는 경우)

## 클라이언트 사용하기

### 태그 이름 규칙

태그 이름은 유효한 식별자여야 합니다. 소문자, 숫자, 하이픈, 밑줄을 포함할 수 있습니다. 문자나 숫자로 시작하고 끝나야 합니다.

예: `staging`, `production-v1`, `release-2024`

### 버전을 만들 때 태그 붙이기

버전을 만들 때 태그를 붙이려면 `prompts.create()`에 태그 이름을 전달하세요.
Phoenix 22.2.0 이상이 필요합니다.
버전과 태그는 하나의 원자적 요청으로 저장됩니다.
생성이나 태그 지정이 실패하면 요청은 아무 변경도 저장하지 않습니다.

=== "Python"

    ```python
    from phoenix.client import Client
    from phoenix.client.types import PromptVersion

    client = Client()
    prompt_version = client.prompts.create(
        name="my-prompt",
        version=PromptVersion(
            [{"role": "user", "content": "Summarize {{article}}"}],
            model_name="gpt-4o-mini",
        ),
        tags=["staging", "production"],
    )
    ```

=== "Async Python"

    ```python
    from phoenix.client import AsyncClient
    from phoenix.client.types import PromptVersion

    client = AsyncClient()
    prompt_version = await client.prompts.create(
        name="my-prompt",
        version=PromptVersion(
            [{"role": "user", "content": "Summarize {{article}}"}],
            model_name="gpt-4o-mini",
        ),
        tags=["staging", "production"],
    )
    ```

`tags` 인수는 이름만 받습니다.
태그 설명을 설정하려면 아래와 같이 별도의 `prompts.tags.create()` 호출을 사용하세요.

### 태그 만들고 관리하기

Phoenix 클라이언트를 사용해 태그를 만들고, 태그를 나열하고, 태그로 프롬프트 버전을 가져옵니다.

=== "Python"

    ```python
    from phoenix.client import Client

    # Create a tag for a prompt version
    Client().prompts.tags.create(
        prompt_version_id="version-123",
        name="production",
        description="Ready for production environment"
    )

    # List tags for a prompt version
    tags = Client().prompts.tags.list(prompt_version_id="version-123")
    for tag in tags:
        print(f"Tag: {tag.name}, Description: {tag.description}")

    # Get a prompt version by tag
    prompt_version = Client().prompts.get(
        prompt_identifier="my-prompt",
        tag="production"
    )
    ```

=== "Async Python"

    ```python
    from phoenix.client import AsyncClient

    # Create a tag for a prompt version
    await AsyncClient().prompts.tags.create(
        prompt_version_id="version-123",
        name="production",
        description="Ready for production environment"
    )

    # List tags for a prompt version
    tags = await AsyncClient().prompts.tags.list(prompt_version_id="version-123")
    for tag in tags:
        print(f"Tag: {tag.name}, Description: {tag.description}")

    # Get a prompt version by tag
    prompt_version = await AsyncClient().prompts.get(
        prompt_identifier="my-prompt",
        tag="production"
    )
    ```

## 다음 단계

- [프롬프트 사용하기](using-a-prompt.md): 코드에서 태그가 붙은 버전을 가져옵니다.
