<!-- 원문: https://arize.com/docs/phoenix/prompt-engineering/how-to-prompts/using-a-prompt | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 프롬프트 사용하기

코드로 프롬프트를 가져와 LLM에 사용합니다. 시작하기 전에 프롬프트 버전에 준비되었다는 [태그를 붙이세요](tag-a-prompt.md)(예: "staging").

<iframe src="https://www.youtube.com/embed/qbeohWaRlsM" title="Phoenix 8.0 - Prompts"></iframe>

*Phoenix Python 및 TypeScript 클라이언트로 프롬프트 변경을 가져오고 푸시합니다*

??? note "ℹ️ 애플리케이션 코드 안에서 프롬프트를 사용할 때의 주의 사항"

    Phoenix는 프롬프트를 코드로 취급하지만 코드베이스 외부에 저장합니다. 이는 애플리케이션에 다음과 같은 영향을 줍니다.

    **구현에 미치는 주요 영향**

    * 애플리케이션이 프롬프트를 가져오려면 네트워크를 사용해야 합니다.

    * 디버깅이 더 복잡해집니다.

    * 애플리케이션이 외부 시스템에 의존하게 됩니다.

    **현재 상태**

    Phoenix 팀은 이러한 위험을 줄이기 위해 다음과 같은 안전장치를 추가하고 있습니다.

    * 캐싱 메커니즘

    * 대체 시스템

    **모범 사례**

    애플리케이션에서 Phoenix 프롬프트를 사용한다면 다음 단계를 따르세요.

    1. 견고한 캐싱을 구현합니다.

    2. 대체 메커니즘을 구현합니다.

    3. 애플리케이션의 신뢰성 요구 사항에 미치는 영향을 검토합니다.

    이러한 개선에 대한 의견을 주려면 이슈를 등록하세요: [https://github.com/Arize-ai/phoenix/issues/6290](https://github.com/Arize-ai/docs/phoenix/issues/6290)

Phoenix 클라이언트 라이브러리를 설치합니다.

Python의 경우:

```sh
pip install arize-phoenix-client
```

JavaScript / TypeScript의 경우:

```javascript
npm install @arizeai/phoenix-client
```

## 프롬프트 가져오기

프롬프트는 [이름이나 ID](#pulling-a-prompt-by-name-or-id)(최신 버전), 버전, 태그의 세 가지 방법으로 가져올 수 있습니다.

### 이름이나 ID로 프롬프트 가져오기

이름이나 ID(식별자)로 프롬프트를 가져오면 프롬프트의 최신 버전을 얻습니다. 가장 쉬운 방법입니다.

이름이나 ID는 특정 버전을 식별하지 않으므로 항상 최신 버전을 얻게 됩니다. 따라서 이 방법은 개발 중에만 사용하세요.

=== "Python"

    ```python
    from phoenix.client import Client

    # Initialize a phoenix client with your phoenix endpoint
    # By default it will read from your environment variables
    client = Client(
    # base_url="https://my-phoenix.com",
    )

    # Pulling a prompt by name
    prompt_name = "my-prompt-name"
    prompt = client.prompts.get(prompt_identifier=prompt_name)
    print(prompt.id)
    ```

    프롬프트 이름과 ID는 같은 의미입니다.

### 버전 ID로 프롬프트 가져오기

버전 ID로 프롬프트를 가져오면 특정 시점의 프롬프트 내용을 얻습니다. 버전은 바뀔 수 없고 삭제할 수도 없습니다. 따라서 프로덕션과 비슷한 용도에 사용할 수 있습니다.

![버전 v2를 선택한 support-agent-system 프롬프트의 Versions 탭. 머리글에 버전 ID UHJvbXB0VmVyc2lvbjoy, 복사 버튼, production 태그가 표시됩니다](../../../../phoenix/img/mages_phoenix-docs-images_prompt-engineering_how-to-prompts_prompt-version-id-2026-12.webp)

*프롬프트의 Versions 탭은 선택한 버전의 ID를 태그 옆에 표시합니다*

=== "Python"

    ```python
    # Initialize a phoenix client with your phoenix endpoint
    # By default it will read from your environment variables
    client = Client(
    # base_url="https://my-phoenix.com",
    )

    # The version ID can be found in the versions tab in the UI
    prompt = client.prompts.get(prompt_version_id="UHJvbXB0VmVyc2lvbjoy")
    print(prompt.id)
    ```

### 태그로 프롬프트 가져오기

태그로 프롬프트를 가져오면 환경(예: "staging")에서 특정 프롬프트 버전을 자동으로 사용합니다. 태그로 가져오기 전에 UI에서 [프롬프트에 태그를 붙이세요](tag-a-prompt.md).

![Tag Version 메뉴가 열린 support-agent-system 프롬프트의 Versions 탭. production 태그는 선택되어 있고 staging과 development는 선택되어 있지 않으며, 그 아래에 New Tag 버튼이 있습니다](../../../../phoenix/img/phoenix-docs-images_prompt-engineering_how-to-prompts_prompt-tag-version-menu-2026-12.webp)

*Tag Version 메뉴는 선택한 프롬프트 버전의 태그를 설정합니다*

=== "Python"

    ```python
    # By default it will read from your environment variables
    client = Client(
    # base_url="https://my-phoenix.com",
    )

    # Since tags don't uniquely identify a prompt version
    #  it must be paired with the prompt identifier (e.g. name)
    prompt = client.prompts.get(prompt_identifier="my-prompt-name", tag="staging")
    print(prompt.id)
    ```

    태그는 프롬프트마다 고유합니다. 따라서 태그를 **prompt\_identifier**와 함께 지정해야 합니다.

애플리케이션에서 태그로 가져온 프롬프트를 업데이트하려면 "staging" 태그를 다른 프롬프트 버전으로 옮기세요. 그러면 애플리케이션이 새 버전을 자동으로 가져옵니다.

## 프롬프트 사용하기

Phoenix 클라이언트를 사용해 변수로 프롬프트의 형식을 지정합니다. 클라이언트는 메시지, 모델 정보, [도구](../concepts-prompts/prompts-concepts.md#tools), 응답 형식(해당하는 경우)을 제공합니다.

Phoenix 클라이언트 라이브러리는 프롬프트를 사용하는 SDK의 형식으로 변환합니다. 프록시는 필요하지 않습니다.

=== "Python"

    ```python
    from openai import OpenAI

    prompt_vars = {"topic": "Sports", "article": "Surrey have signed Australia all-rounder Moises Henriques for this summer's NatWest T20 Blast. Henriques will join Surrey immediately after the Indian Premier League season concludes at the end of next month and will be with them throughout their Blast campaign and also as overseas cover for Kumar Sangakkara - depending on the veteran Sri Lanka batsman's Test commitments in the second half of the summer. Australian all-rounder Moises Henriques has signed a deal to play in the T20 Blast for Surrey . Henriques, pictured in the Big Bash (left) and in ODI action for Australia (right), will join after the IPL . Twenty-eight-year-old Henriques, capped by his country in all formats but not selected for the forthcoming Ashes, said: 'I'm really looking forward to playing for Surrey this season. It's a club with a proud history and an exciting squad, and I hope to play my part in achieving success this summer. 'I've seen some of the names that are coming to England to be involved in the NatWest T20 Blast this summer, so am looking forward to testing myself against some of the best players in the world.' Surrey director of cricket Alec Stewart added: 'Moises is a fine all-round cricketer and will add great depth to our squad.'"}
    formatted_prompt = prompt.format(variables=prompt_vars)

    # Make a request with your Prompt
    oai_client = OpenAI()
    resp = oai_client.chat.completions.create(**formatted_prompt)
    ```

Python과 TypeScript SDK는 프롬프트를 다음 SDK에 맞게 변환할 수 있습니다. 독점 SDK는 필요하지 않습니다.

* Python: OpenAI, Anthropic, Gemini

* TypeScript: OpenAI, Anthropic, Vercel AI SDK

## Mustache 프롬프트에 중첩 변수 전달하기

Python과 TypeScript 클라이언트는 Phoenix 서버와 같은 방식으로 Mustache 프롬프트를 렌더링합니다. `{{ input.query }}` 같은 점으로 구분된 이름은 `input` 변수 안의 `query`를 읽으므로 중첩된 값을 전달하세요.

=== "Python"

    ```python
    formatted_prompt = prompt.format(variables={"input": {"query": "hello"}})
    ```

클라이언트는 다음 규칙으로 Mustache 프롬프트를 렌더링합니다.

* `{{ input.query }}`의 `input`처럼 템플릿이 읽는 최상위 변수는 `variables`에 있어야 합니다. 없으면 형식 지정에서 오류가 발생합니다.
* `{{ input.query }}`의 `query`처럼 변수 안에 없는 키는 빈 문자열로 렌더링됩니다.
* 값은 HTML 이스케이프 없이 그대로 삽입됩니다. `{{...}}`가 포함된 값은 텍스트로 삽입되며 템플릿으로 렌더링되지 않습니다.
* 섹션, 반전 섹션, 주석은 Mustache 명세를 따릅니다. `{{> name}}` 같은 파셜은 빈 문자열로 렌더링됩니다.

!!! note

    이전 클라이언트 버전은 단순한 텍스트 치환으로 Mustache 프롬프트를 렌더링했습니다. 이전 버전에서 업그레이드한다면 다음 변경 사항을 확인하세요.

    * `{{ input.query }}` 같은 점으로 구분된 태그는 중첩된 값을 읽으므로, 평평한 `{"input.query": "hello"}` 키를 `{"input": {"query": "hello"}}`로 바꾸세요. 평평한 키를 사용하면 이제 두 클라이언트 모두 변수 누락 오류를 발생시킵니다. 이전에는 TypeScript가 평평한 키로 태그를 채웠고 Python은 태그를 텍스트에 그대로 두었습니다.
    * TypeScript에서는 최상위 변수가 누락되면 `toSDK`가 `PromptTemplateFormatError`를 던집니다. 이전 버전은 태그를 텍스트에 그대로 두었습니다.
    * 이제 두 클라이언트 모두 모든 `{{...}}`를 Mustache로 파싱합니다. `{{#name}}`은 섹션을 열며, 닫히지 않은 섹션은 오류를 발생시킵니다. `Return JSON like {{"a": 1}}`처럼 태그로 의도하지 않은 중괄호는 변수 누락 오류를 발생시킵니다.
    * `{{{ name }}}`은 `name`을 삽입합니다. 이전에는 TypeScript가 이를 리터럴 텍스트로 남겨 두었고 Python은 값을 단일 중괄호로 감쌌습니다.
    * Python에서 `\{{ name }}`은 백슬래시와 그 뒤의 `name`을 렌더링합니다. 이전 버전은 이를 리터럴 텍스트로 남겨 두었습니다.
    * 템플릿은 일반 데이터만 읽습니다. 클래스 인스턴스나 Pydantic 모델 같은 객체는 문자열로 렌더링되므로, 점으로 구분된 이름으로 필드를 읽으려면 예를 들어 `model_dump()`를 사용해 일반 객체나 딕셔너리로 변환하세요.

## 다음 단계

- [pytest로 CI에서 평가하기](../../evaluation/integrations/pytest.md): 평가를 테스트로 실행해 회귀가 생기면 CI 작업이 실패하게 합니다.
- [Vitest와 Jest로 CI에서 평가하기](../../evaluation/integrations/vitest-jest.md): TypeScript로 작성한 같은 테스트입니다.
