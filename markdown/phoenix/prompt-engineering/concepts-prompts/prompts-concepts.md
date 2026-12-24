<!-- 원문: https://arize.com/docs/phoenix/prompt-engineering/concepts-prompts/prompts-concepts | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 프롬프트

Phoenix 프롬프트에 담기는 내용과 템플릿, 버전, 태그, 형식, 도구, 응답 형식이 어떻게 맞물리는지 설명합니다.

## 프롬프트

일반적으로 프롬프트는 OpenAI의 gpt-4에 보내는 텍스트처럼 LLM에 보내는 내용입니다. Phoenix는 이 정의를 확장합니다. Phoenix에서 **프롬프트**는 LLM을 호출하는 데 필요한 모든 것입니다.

* 완성 엔드포인트로 보낼 메시지의 **프롬프트 템플릿**
* **호출 매개변수**(온도, 빈도 페널티 등)
* LLM이 사용할 수 있는 **도구**(예: 날씨 API)
* JSON 모드가 켜져 있을 때 사용하는 **응답 형식**(출력 스키마라고도 함)

Phoenix는 이 모든 구성 요소의 스냅샷을 함께 저장합니다. 따라서 애플리케이션은 매번 같은 설정으로 LLM을 호출하며 결과가 더 결정적입니다.

## 프롬프트 템플릿

"프롬프트"와 "프롬프트 템플릿"이라는 용어를 같은 뜻으로 사용하는 경우가 많습니다. 하지만 둘은 다릅니다.

**프롬프트**는 언어 모델로 전달되는 하나 이상의 메시지입니다.

**프롬프트 템플릿**은 원하는 정보(컨텍스트와 예제 등)를 프롬프트에 넣는 형식입니다. 프롬프트 템플릿에는 자리표시자(변수)가 포함될 수 있습니다. 런타임에 변수는 퓨샷 예제, 외부 컨텍스트(RAG), 기타 외부 데이터 같은 데이터로 채워집니다.

[다이어그램: 변수가 프롬프트 템플릿을 채워 프롬프트를 만드는 방식](https://storage.googleapis.com/arize-phoenix-assets/assets/images/docs-diagrams/prompt-template-fill.html?theme=light&layout=wide&v=7ac2fdef536f0d60)

## 프롬프트 버전

Phoenix에서 프롬프트를 저장할 때마다 Phoenix는 그 스냅샷을 **프롬프트 버전**으로 저장합니다. 버전에는 두 가지 목적이 있습니다.

* 프롬프트가 시간에 따라 어떻게 바뀌었는지 볼 수 있습니다.
* 애플리케이션이 사용하기 전에 특정 프롬프트 버전을 테스트하고 확신을 얻을 수 있습니다.

Phoenix는 각 프롬프트 버전에 대해 작성자와 버전이 저장된 날짜를 기록합니다.

Git은 커밋 SHA로 코드의 변경을 추적합니다. 같은 방식으로 Phoenix는 프롬프트 버전 ID(`prompt_version_id`)로 **프롬프트**의 각 변경을 추적합니다.

코드는 ID, 태그, 또는 프롬프트의 최신 버전으로 프롬프트 버전을 가져올 수 있습니다. 버전 ID로 가져오면 항상 같은 버전을 반환합니다. 최신 버전을 가져오면 마지막으로 저장된 버전을 반환합니다.

[다이어그램: 코드가 버전 ID, 태그, 최신 버전으로 프롬프트를 가져올 때 얻는 것](https://storage.googleapis.com/arize-phoenix-assets/assets/images/docs-diagrams/prompt-tags.html?theme=light&layout=wide&v=bc4fa3af08585c30)

## 프롬프트 버전 태그

프롬프트 버전 **태그**는 특정 프롬프트 버전에 붙이는 이름표입니다. 태그를 사용하면 프롬프트 버전을 언제 어디에 배포할지 제어할 수 있습니다. 태그는 한 번에 프롬프트의 한 버전을 가리킵니다. 태그를 다른 버전으로 옮길 수 있으며, 그러면 그 태그로 가져올 때 새 버전이 반환됩니다. Phoenix가 저장한 뒤에는 프롬프트 버전의 내용이 바뀌지 않습니다. 따라서 태그가 붙은 버전을 안심하고 참조할 수 있습니다.

애플리케이션은 실제 서비스되기 전에 여러 환경을 거치는 경우가 많습니다. 예를 들면 다음과 같습니다.

1. **개발(Development)**: 새 기능을 만드는 곳.
2. **스테이징(Staging)**: 테스트하는 곳.
3. **프로덕션(Production)**: 사용자가 상호작용하는 실제 시스템.

프롬프트 버전에 환경 태그를 붙이면 애플리케이션의 나머지 부분과 같은 방식으로 프롬프트를 만들고, 테스트하고, 배포할 수 있습니다. 그러면 각 프롬프트 변경이 같은 체계적인 테스트와 배포를 거칩니다.

팀이 코드에 사용자 지정 Git 태그(예: `v0.0.1`)를 사용하듯이 **사용자 지정 태그**도 사용할 수 있습니다. 사용자 지정 태그는 배포 단계, 기능 준비 상태, 또는 워크플로에 맞는 다른 상태를 나타낼 수 있습니다.

프롬프트 버전 태그는 [git 태그](https://git-scm.com/book/en/v2/Git-Basics-Tagging)와 같은 방식으로 동작합니다. 태그를 만들고 사용하려면 [프롬프트에 태그 붙이기](../how-to-prompts/tag-a-prompt.md)를 참고하세요.

## 프롬프트 형식

프롬프트 템플릿에는 스팬이나 데이터셋의 어떤 어트리뷰트든 포함할 수 있습니다. 어트리뷰트는 **F-String** 또는 **Mustache** 두 형식 중 하나의 변수로 추가합니다.

F-String 변수는 단일 `{`를 사용합니다.

```python
{question}
```

`{question}` 같은 이름이 있는 필드를 사용하세요. `{}`와 `{0}` 같은 위치 필드는 지원되지 않습니다.
데이터셋 실행과 SDK 또는 API 호출에서는 `{user.name}` 같은 중첩 필드에 점 표기법을, `{items[0]}` 같은 리스트 항목에 정수 인덱스를 사용하세요.
플레이그라운드에 직접 입력할 때는 `{user_name}` 같은 평평한 이름을 사용하세요.

중괄호를 그대로 렌더링하려면 두 번 쓰세요. 예를 들어 `{{example}}`는 플레이그라운드 입력을 추가하지 않고 `{example}`로 렌더링됩니다.

Mustache 변수는 이중 `{{`를 사용합니다.

```python
{{question}}
```

!!! info

    `attributes.input.value` 같은 중첩 어트리뷰트를 더 잘 지원하므로 가능하면 Mustache를 권장합니다.

Phoenix는 섹션과 반전 섹션을 포함한 전체 Mustache 템플릿 구문을 지원합니다. 따라서 필요할 때 더 복잡한 프롬프트 템플릿을 작성할 수 있습니다.

## 도구

도구를 사용하면 LLM이 외부 환경과 상호작용할 수 있습니다. 도구를 통해 LLM은 더 통제된 방식으로 애플리케이션과 연결됩니다. LLM은 프롬프트와 도구 집합을 받으면 도구를 하나 또는 여러 개 사용하거나 전혀 사용하지 않을 수 있습니다. 많은 LLM API에는 도구 선택 매개변수도 있습니다. 이 매개변수는 LLM이 도구를 선택하는 방식과 선택할 수 있는 도구를 제어합니다.

다음은 OpenAI 형식으로 작성한 날씨 API 도구의 예입니다.

```json
{
    "type": "function",
    "function": {
        "name": "get_current_weather",
        "description": "Get the current weather in a given location",
        "parameters": {
            "type": "object",
            "properties": {
                "location": {
                    "type": "string",
                    "description": "The city and state, e.g. San Francisco, CA",
                },
            },
            "required": ["location"],
        }
    }
}
```

Phoenix는 **제공자 도구**도 지원합니다. 이는 Anthropic 웹 검색, OpenAI Responses `file_search`와 `code_interpreter`, Gemini `google_search` 그라운딩, Amazon Nova `nova_grounding`처럼 특정 공급업체에만 있는 내장 도구입니다. Phoenix는 제공자 도구를 불투명한 JSON으로 제공자에 보냅니다. 각 제공자의 JSON 형태는 [제공자 도구 사용하기](../how-to-prompts/use-provider-tools.md)를 참고하세요.

## 응답 형식

일부 LLM은 구조화된 응답을 지원합니다. 이 기능을 **응답 형식** 또는 **출력 스키마**라고 합니다. 모델 출력에 대한 정확한 스키마를 지정할 수 있습니다.

**Structured Outputs**를 사용하면 모델은 항상 정의된 **JSON Schema**와 일치하는 응답을 생성합니다. 따라서 키가 누락되거나 값이 유효하지 않은 문제를 막을 수 있습니다.

### **Structured Outputs의 장점:**

* **신뢰할 수 있는 타입 안전성:** 형식이 잘못된 응답을 검증하거나 재시도할 필요가 없습니다.
* **명시적 거부:** 모델이 안전상의 이유로 거부하는 것을 코드에서 감지할 수 있습니다.
* **더 간단한 프롬프트:** 일관된 형식을 얻기 위해 강한 표현의 프롬프트를 쓸 필요가 없습니다.

자세한 내용은 이 [OpenAI 안내를 참고하세요.](https://platform.openai.com/docs/guides/structured-outputs)

## 다음 단계

- [프롬프트 만들기](../how-to-prompts/create-a-prompt.md): 플레이그라운드나 클라이언트로 프롬프트를 만들고 저장합니다.
- [프롬프트에 태그 붙이기](../how-to-prompts/tag-a-prompt.md): 애플리케이션이 사용하는 버전을 표시합니다.
