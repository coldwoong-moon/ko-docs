<!-- 원문: https://arize.com/docs/phoenix/prompt-engineering/overview-prompts/prompts-in-code | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 코드 속 프롬프트

Phoenix Python 및 TypeScript 클라이언트로 프롬프트 변경을 가져오고 푸시합니다

Phoenix를 백엔드로 사용하면 Phoenix Python 또는 TypeScript 클라이언트 SDK로 코드에서 프롬프트를 관리할 수 있습니다.

Phoenix 클라이언트 SDK로 다음을 할 수 있습니다.

* 프롬프트를 동적으로 [만들고 업데이트합니다](../how-to-prompts/create-a-prompt.md#using-the-phoenix-client).

* 이름, 버전, 태그로 [프롬프트](../how-to-prompts/using-a-prompt.md) 템플릿을 가져옵니다.

* 런타임 변수로 [프롬프트](../how-to-prompts/using-a-prompt.md#using-a-prompt) 템플릿의 형식을 지정하고 코드에서 사용합니다. SDK는 OpenAI, Anthropic, Gemini, Vercel AI SDK 등을 기본적으로 지원합니다. 독점 클라이언트가 필요하지 않습니다.

* [도구 호출](../concepts-prompts/prompts-concepts.md#tools)과 [응답 형식](../concepts-prompts/prompts-concepts.md#response-format)을 사용하고, 프롬프트가 정의하는 도구를 실행합니다. Phoenix 프롬프트에는 텍스트와 메시지 이상의 것이 담겨 있습니다.

## 다음 단계

- [프롬프트 사용하기](../how-to-prompts/using-a-prompt.md): 코드에서 프롬프트를 가져와 모델에 보냅니다.
- [프롬프트에 태그 붙이기](../how-to-prompts/tag-a-prompt.md): 애플리케이션이 사용하는 버전을 표시합니다.
