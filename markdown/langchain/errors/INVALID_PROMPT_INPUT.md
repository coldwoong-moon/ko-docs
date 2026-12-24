<!-- 원문: https://docs.langchain.com/oss/python/langchain/errors/INVALID_PROMPT_INPUT | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# INVALID_PROMPT_INPUT

[프롬프트 템플릿](https://github.com/langchain-ai/langchain/blob/v0.3/docs/docs/concepts/prompt_templates.mdx)이 누락되거나 유효하지 않은 입력 변수를 받으면 발생합니다.

## 문제 해결

이 오류를 해결하려면 다음과 같이 할 수 있습니다.

1. 프롬프트 템플릿이 올바른지 검토합니다. f-string 형식을 사용할 때는 중괄호를 올바르게 이스케이프하세요.

    * f-string에서 중괄호 하나에는 `{{`를 사용합니다
    * f-string에서 중괄호 두 개에는 `{{{{`를 사용합니다

2. `MessagesPlaceholder` 컴포넌트를 사용할 때는 메시지 배열이나 메시지와 유사한 객체를 전달하고 있는지 확인합니다. 축약형 튜플을 사용하면 `["placeholder", "{messages}"]`처럼 변수 이름을 중괄호로 감쌉니다
3. [LangSmith](https://docs.langchain.com/langsmith/observability)나 로깅을 사용해 프롬프트 템플릿의 실제 입력을 살펴보고 기대와 일치하는지 확인해 디버깅합니다
4. LangChain [Prompt Hub](https://smith.langchain.com/prompts)에서 프롬프트를 가져온다면 프롬프트를 격리하고 샘플 입력으로 테스트해 의도한 대로 작동하는지 확인합니다
