<!-- 원문: https://arize.com/docs/phoenix/prompt-engineering/how-to-prompts/use-provider-tools | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 제공자 도구 사용하기

OpenAI, Anthropic, Google, Amazon Bedrock의 공급업체별 내장 도구를 Phoenix 프롬프트에 연결하고 Phoenix 클라이언트에서 그 프롬프트를 사용합니다.

웹 검색, 파일 검색, 코드 실행, 그라운딩, 컴퓨터 사용처럼 제공자가 호스팅하는 기능을 모델이 사용할 수 있도록 Phoenix 프롬프트에 제공자 도구를 연결합니다.

제공자 도구(*공급업체별* 도구 또는 *원시* 도구라고도 함)는 불투명한 JSON 페이로드입니다. Phoenix는 이를 변경 없이 제공자에 보냅니다. 함수 도구는 모든 제공자에서 동작하는 정규화된 이식 가능한 정의입니다. 차이점은 [도구](../concepts-prompts/prompts-concepts.md#tools)를 참고하세요.

제공자 도구는 플레이그라운드에서 추가합니다. 지원되는 각 제공자에는 자체 JSON 형태가 있습니다.

## 지원되는 제공자 도구

| 제공자 | 도구 | 바로 가기 |
| --- | --- | --- |
| Anthropic | `web_search`, `web_fetch`, `code_execution`, `tool_search_tool`, `bash`, `text_editor`, `computer`, `memory` | [내장 도구](#anthropic-built-in-tools) |
| OpenAI Responses API | `web_search`, `file_search`, `code_interpreter`, `computer`, `tool_search` | [내장 도구](#openai-responses-api-built-in-tools) |
| Google Gemini | `google_search` | [Google Search 그라운딩](#google-gemini-google-search-grounding) |
| Amazon Bedrock | `nova_grounding` | [Nova 웹 그라운딩](#amazon-bedrock-nova-web-grounding) |

## 제공자 도구를 사용하는 경우

다음 조건에서 제공자 도구를 사용하세요.

* 검색, 조회, 코드 실행, 컴퓨터 제어처럼 제공자가 호스팅하는 내장 기능이 필요합니다.
* 공급업체 도구를 사용하는 프로덕션 스팬이 있고, Phoenix가 정확한 페이로드를 플레이그라운드로 그대로 왕복시키기를 원합니다.
* 프롬프트 버전이 하나의 제공자에서만 동작해도 괜찮습니다. JSON 형태는 제공자에 특화되어 있습니다. 따라서 제공자나 API 유형을 변경하면 Phoenix가 제공자 도구를 자동으로 제거합니다.

도구가 모든 제공자에서 실행할 수 있는 일반적인 함수 호출이면 함수 도구를 사용하세요. 함수 도구는 제공자를 변경해도 유지되며 여러 SDK에서 이식할 수 있습니다.

## 플레이그라운드에서 제공자 도구 추가하기

!!! warning

    프롬프트 버전에서 제공자나 API 유형을 변경하면 Phoenix가 모든 제공자 도구를 제거합니다. JSON이 하나의 제공자에 특화되어 있기 때문입니다. 함수 도구는 유지됩니다. 둘 이상의 제공자에서 프롬프트가 필요하면 제공자마다 프롬프트 버전을 하나씩 저장하세요.

1. 플레이그라운드를 열고 도구를 지원하는 모델을 선택합니다: Anthropic Claude, OpenAI Responses 호환 모델, Gemini 또는 Amazon Nova.
2. **Add tool**을 클릭해 JSON 편집기를 엽니다.
3. 아래의 해당 제공자 섹션에 있는 제공자 도구 페이로드를 붙여 넣습니다.
4. 도구를 저장합니다.
5. 프롬프트 버전을 저장합니다.

도구를 저장하면 Phoenix가 JSON을 검사합니다. JSON이 함수 도구 형태와 일치하면 Phoenix는 함수 도구로 저장합니다. 그렇지 않으면 원시 제공자 도구로 저장합니다. Phoenix는 데이터베이스, GraphQL API, SDK를 거치는 동안 원시 제공자 도구를 변경 없이 왕복시킵니다. 하나의 프롬프트에 함수 도구와 제공자 도구가 모두 있을 수 있습니다.

!!! info

    캡처된 트레이스의 "Open in Playground"는 Phoenix가 모델에 보낸 그대로 제공자 도구를 유지합니다. 프로덕션 호출을 재생하고 변경하는 데 사용하세요.

## Anthropic: 내장 도구

!!! info

    **진실의 원천:** [Anthropic 도구 레퍼런스](https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-reference)와 아래에 링크된 도구 페이지입니다. 여기의 JSON 형태는 Anthropic 문서와 같습니다. Anthropic이 새 버전을 출시하면 Anthropic 페이지에서 정확한 페이로드를 복사하세요.

Anthropic Messages API에는 호스팅(서버 실행) 도구와 클라이언트 실행 도구가 있습니다. Phoenix는 각 도구를 불투명한 JSON으로 보냅니다. Anthropic 도구를 프롬프트에 연결하려면 정의를 플레이그라운드에 붙여 넣으세요. 이 방법은 현재와 미래의 Anthropic 도구에서 모두 동작합니다. 전체 목록과 `type` 문자열의 버전 규칙은 [Anthropic 도구 레퍼런스](https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-reference)를 참고하세요.

서버 도구(Anthropic이 실행):

* **`web_search_20250305`** / **`web_search_20260209`**: 인용이 있는 실시간 웹 결과. 최신 버전은 동적 필터링을 추가합니다. [문서](https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-search-tool).
* **`web_fetch_20250910`** / **`web_fetch_20260209`**: 특정 URL을 가져와 콘텐츠를 반환합니다. [문서](https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-fetch-tool).
* **`code_execution_20250825`** / **`code_execution_20260120`**: 파일 작업이 가능한 샌드박스 Python 및 Bash. 최신 버전은 프로그래밍 방식 도구 호출을 지원합니다. [문서](https://platform.claude.com/docs/en/agents-and-tools/tool-use/code-execution-tool).
* **`tool_search_tool_regex_20251119`** / **`tool_search_tool_bm25_20251119`**: 도구 로딩을 지연합니다. Claude가 런타임에 더 큰 카탈로그에서 도구를 찾습니다. OpenAI `tool_search`에 해당하는 Anthropic의 기능입니다. [문서](https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-search-tool).

클라이언트 도구(Anthropic이 스키마를 정의하고 애플리케이션이 호출을 실행):

* **`bash_20250124`**: 셸 명령 실행. [문서](https://platform.claude.com/docs/en/agents-and-tools/tool-use/bash-tool).
* **`text_editor_20250124`** / **`text_editor_20250728`**: 파일 편집. 모델 세대에 맞는 버전을 선택하세요. [문서](https://platform.claude.com/docs/en/agents-and-tools/tool-use/text-editor-tool).
* **`computer_20250124`** / **`computer_20251124`**: 스크린샷과 작업을 통한 화면 제어. 베타 헤더가 필요합니다. [문서](https://platform.claude.com/docs/en/agents-and-tools/tool-use/computer-use-tool).
* **`memory_20250818`**: 장기 실행 에이전트를 위한 영구 메모리 저장소. [문서](https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool).

예제: 웹 검색. 선택적 필드는 `max_uses`, `allowed_domains`, `blocked_domains`, `user_location`입니다.

```json
{
  "type": "web_search_20250305",
  "name": "web_search",
  "max_uses": 5
}
```

bash 클라이언트 도구를 추가하려면 정의를 플레이그라운드 도구 편집기에 붙여 넣으세요.

```json
{
  "type": "bash_20250124",
  "name": "bash"
}
```

![Anthropic 내장 도구 호출에 대한 Phoenix 플레이그라운드 응답](../../../../phoenix/img/assets_images_vendor_tools_anthropic_bash.png.webp)

*Phoenix 플레이그라운드에서 Anthropic bash 도구를 편집하는 모습.*

!!! info

    Anthropic `tool_search_tool_*`은 OpenAI `tool_search`와 마찬가지로 개별 도구 정의에 `defer_loading: true` 플래그를 사용합니다. 프롬프트 캐시와의 상호작용은 [Anthropic 도구 검색 안내](https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-search-tool)를 참고하세요.

## OpenAI Responses API: 내장 도구

!!! info

    **진실의 원천:** [OpenAI 도구 안내](https://platform.openai.com/docs/guides/tools)와 아래에 링크된 도구 페이지입니다. Phoenix는 JSON을 왕복시키기만 합니다. 현재 필드와 모델 지원은 OpenAI 문서를 참고하세요.

[OpenAI Responses API](https://openai.com/index/new-tools-and-features-in-the-responses-api/)에는 호스팅 도구가 있습니다. 모델은 코드로 돌아오지 않고 이 도구를 호출합니다. 호스팅 도구를 추가하려면 `tools` 배열에 키가 하나인 JSON 객체를 넣으세요.

* **`web_search`**: 인용이 있는 인터넷 검색. [문서](https://developers.openai.com/api/docs/guides/tools-web-search).
* **`file_search`**: 벡터 저장소에 있는 파일에 대한 시맨틱 및 키워드 검색. [문서](https://developers.openai.com/api/docs/guides/tools-file-search).
* **`code_interpreter`**: 분석, 차트, 수학을 위한 샌드박스 Python 실행. [문서](https://platform.openai.com/docs/guides/tools-code-interpreter).
* **`computer`**: 스크린샷과 작업을 통한 UI 제어. [문서](https://developers.openai.com/api/docs/guides/tools-computer-use).
* **`tool_search`**: 도구 로딩을 지연합니다. 모델이 런타임에 더 큰 카탈로그를 검색합니다. [문서](https://developers.openai.com/api/docs/guides/tools-tool-search).

호스팅 도구 두 개가 있는 페이로드 예:

```json
[
  { "type": "web_search" },
  {
    "type": "file_search",
    "vector_store_ids": ["vs_abc123"]
  }
]
```

호스팅 도구의 전체 목록은 [OpenAI 도구 안내](https://platform.openai.com/docs/guides/tools)를 참고하세요.

### 지연된 도구 검색

`tool_search`를 사용하면 함수 도구의 큰 카탈로그를 프롬프트에 연결할 수 있습니다. 요청마다 모든 스키마에 대한 비용을 치르지 않습니다. 보류할 각 도구에 `"defer_loading": true`를 표시하세요. 그러면 모델이 `tool_search` 호출을 보내 해당하는 도구만 컨텍스트로 불러옵니다. 불러온 도구를 끝에 추가하므로 접두사 캐시는 유효하게 유지됩니다. `tool_search`는 `gpt-5.4` 이상의 Responses 지원 모델에서 사용할 수 있습니다.

두 가지 실행 모드 중 하나를 선택합니다.

* **호스팅**(기본값): OpenAI가 서버에서 지연된 도구를 일치시키고 불러온 도구를 자동으로 반환합니다. 다른 필드 없이 도구를 추가하세요.

```json
{ "type": "tool_search" }
```

* **클라이언트**: 모델이 `tool_search_call`을 보내고, 애플리케이션이 일치하는 도구가 담긴 `tool_search_output`을 반환합니다. 도구 카탈로그가 내부 레지스트리나 MCP 서버처럼 OpenAI 외부에 있으면 이 모드를 사용하세요.

```json
{
  "type": "tool_search",
  "execution": "client",
  "description": "Find project-specific tools needed to continue the task.",
  "parameters": {
    "type": "object",
    "properties": {
      "goal": { "type": "string" }
    },
    "required": ["goal"],
    "additionalProperties": false
  }
}
```

함수 도구에 지연 로딩을 사용하려면 정의에 `defer_loading`을 설정하세요. Phoenix는 프롬프트를 왕복시킬 때 이 필드를 변경 없이 유지합니다.

```json
{
  "type": "function",
  "name": "get_invoice",
  "description": "Look up an invoice by ID.",
  "defer_loading": true,
  "parameters": {
    "type": "object",
    "properties": { "invoice_id": { "type": "string" } },
    "required": ["invoice_id"]
  }
}
```

!!! info

    토큰을 가장 많이 절약하려면 지연된 도구를 네임스페이스에 넣거나 MCP 서버에서 제공하세요. 검색 결과가 네임스페이스에 있으면 OpenAI는 해당 네임스페이스의 모든 도구를 불러옵니다.

## Google Gemini: Google Search 그라운딩

!!! info

    **진실의 원천:** Google의 [Grounding with Google Search](https://ai.google.dev/gemini-api/docs/google-search) 페이지입니다. Phoenix는 도구 블록을 변경 없이 보냅니다.

Gemini의 [Grounding with Google Search](https://ai.google.dev/gemini-api/docs/google-search)를 사용하면 모델이 실시간 검색 결과를 응답의 근거로 삼고 인용이 담긴 `groundingMetadata`를 반환합니다. 현재 Gemini 모델에서는 `google_search` 도구를 사용하세요. 레거시 `google_search_retrieval`은 이전 Gemini 1.x 모델에만 사용하세요.

```json
{
  "google_search": {}
}
```

같은 도구를 Vertex AI에서도 사용할 수 있습니다. [Vertex AI의 Google Search 그라운딩](https://docs.cloud.google.com/vertex-ai/generative-ai/docs/grounding/grounding-with-google-search)을 참고하세요.

## Amazon Bedrock: Nova 웹 그라운딩

!!! info

    **진실의 원천:** AWS의 [Nova Web Grounding](https://docs.aws.amazon.com/nova/latest/nova2-userguide/web-grounding.html) 페이지입니다. Bedrock에는 `systemTool` 래퍼가 필요합니다. Phoenix는 이를 추가하거나 제거하지 않습니다.

Amazon Nova에는 인용된 공개 소스를 가져오는 내장 도구인 [Web Grounding](https://docs.aws.amazon.com/nova/latest/nova2-userguide/web-grounding.html)이 있습니다. 일반적인 `toolSpec`이 아니라 `systemTool` 래퍼에 넣으세요.

!!! warning

    `nova_grounding`을 `toolSpec` 항목으로 추가하지 마세요. 그렇게 하면 Bedrock이 오류를 반환합니다. Phoenix는 작성한 JSON을 그대로 유지하므로 아래의 `systemTool` 래퍼가 필요합니다.

```json
{
  "systemTool": {
    "name": "nova_grounding"
  }
}
```

![Amazon Nova 웹 그라운딩 출력이 있는 Phoenix 플레이그라운드](../../../../phoenix/img/assets_images_vendor_tools_nova_grounding.png.webp)

*Phoenix 플레이그라운드에서 Nova 그라운딩 도구를 편집하는 모습.*

Nova 웹 그라운딩은 `us-east-1`, `us-east-2`, `us-west-2`의 Amazon Nova 모델 제품군에서 사용할 수 있습니다. 기능과 청구는 [AWS 발표](https://aws.amazon.com/blogs/aws/build-more-accurate-ai-applications-with-amazon-nova-web-grounding/)를 참고하세요.

## 제공자 도구가 있는 프롬프트 가져와 사용하기

Phoenix 클라이언트 라이브러리는 제공자 도구를 변경 없이 대상 SDK에 보냅니다.

1. 평소처럼 프롬프트를 가져옵니다.
2. 형식이 지정된 매개변수를 제공자 클라이언트에 보냅니다.

가져와서 형식을 지정하는 전체 절차는 [프롬프트 사용하기](using-a-prompt.md)를 참고하세요.

=== "Python"

    ```python
    from openai import OpenAI
    from phoenix.client import Client

    client = Client()
    prompt = client.prompts.get(prompt_identifier="research-assistant", tag="staging")
    formatted_prompt = prompt.format(variables={"question": "What's new in LLM evals?"})

    # Provider tools (e.g. {"type": "web_search"}) are forwarded as-is.
    oai = OpenAI()
    response = oai.responses.create(**formatted_prompt)
    ```

## 제한 사항

* 프롬프트 버전에서 제공자나 API 유형을 변경하면 Phoenix가 제공자 도구를 제거합니다. 함수 도구는 유지합니다.
* **평가자 프롬프트**에서는 제공자 도구를 사용할 수 없습니다. 평가자는 정규화된 함수 도구 출력 스키마를 사용합니다.
* Phoenix는 페이로드가 비어 있지 않은 JSON 객체인지만 확인합니다. 모델 지원, 리전별 사용 가능 여부, 필수 필드 같은 의미적 유효성은 제공자가 확인합니다.

## 다음 단계

- [pytest로 CI에서 평가하기](../../evaluation/integrations/pytest.md): 평가를 테스트로 실행해 회귀가 CI 작업을 실패시키게 합니다.
- [프롬프트 개념](../concepts-prompts/prompts-concepts.md): 템플릿, 버전, 태그, 도구, 응답 형식을 다룹니다.
