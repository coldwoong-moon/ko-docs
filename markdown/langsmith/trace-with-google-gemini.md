<!-- 원문: https://docs.langchain.com/langsmith/trace-with-google-gemini | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Google Gemini로 추적하기

이 안내에서는 LangSmith에서 [Google의 Gemini](https://ai.google.dev/gemini-api/docs) 모델을 추적하고 기록하는 방법을 보여 줍니다. 최신 [`google-genai` SDK](https://googleapis.github.io/python-genai/)(Python)나 [`@google/genai` SDK](https://googleapis.github.io/js-genai/release_docs/index.html)(JavaScript)를 사용해 Gemini 호출을 계측하고, 추적을 위해 Gemini 클라이언트를 감싸고, 기본 프롬프트, 메타데이터 태그 지정, 멀티턴 대화를 포함한 예제를 실행해 봅니다.

!!! note

    LangSmith Gemini 래퍼는 **[베타](https://docs.langchain.com/langsmith/release-stages)**입니다. 향후 릴리스에서 API가 변경될 수 있습니다.

!!! note

    트레이스를 보내기 전에 [에이전트를 만드세요](create-an-agent.md). 이 작업은 한 번만 하면 됩니다. [에이전트 주소 지정](log-traces-to-agent.md)을 사용해 식별자와 환경을 선택하세요. 통합에 `project_name`이 필요하면 선택한 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)을 사용하세요.

## 설치

선호하는 패키지 관리자를 사용해 필요한 패키지를 설치합니다.

=== "pip"

    ```bash
    pip install langsmith google-genai
    ```

## 설정

에이전트로 트레이스를 보내려면 Python에서는 `langsmith>=0.14.9`, TypeScript에서는 `langsmith@>=0.11.0`이 필요합니다.

[API 키](create-account-api-key.md), 에이전트 식별자, 환경을 설정합니다.

```bash
export LANGSMITH_API_KEY=<your_langsmith_api_key>
export LANGSMITH_AGENT_ID="<your-agent-id>"
export LANGSMITH_AGENT_ENVIRONMENT="local"
export LANGSMITH_TRACING=true
export GOOGLE_API_KEY=<your_google_api_key>
```

Google API 키를 만들려면 [Google AI Studio](https://aistudio.google.com/apikey)를 참고하세요.

## 추적 설정하기

Gemini API 호출을 추적하려면 LangSmith의 [`wrap_gemini`](https://reference.langchain.com/python/langsmith/wrappers/_gemini/wrap_gemini)(Python) 또는 [`wrapGemini`](https://reference.langchain.com/javascript/langsmith/wrappers/gemini/wrapGemini)(JavaScript) 래퍼 함수를 사용합니다. 이 래퍼는 Gemini 클라이언트에 대한 호출을 가로채 LangSmith에 트레이스로 자동 기록합니다. 원래 클라이언트의 기능을 모두 보존하면서 관측성을 추가합니다.

=== "Python"

    ```python
    from google import genai
    from langsmith import wrappers

    def main():
        # genai.Client() reads GOOGLE_API_KEY / GEMINI_API_KEY from the environment
        gemini_client = genai.Client()

        # Wrap the Gemini client to enable LangSmith tracing
        client = wrappers.wrap_gemini(
            gemini_client,
            tracing_extra={
                "tags": ["gemini", "python"],
                "metadata": {
                    "integration": "google-genai",
                },
            },
        )

        # Make a traced Gemini call
        response = client.models.generate_content(
            model="gemini-4-hydrogen",
            contents="Explain quantum computing in simple terms.",
        )

        print(response.text)

    if __name__ == "__main__":
        main()
    ```

=== "Python"

    `wrap_gemini()`를 호출할 때 [`tracing_extra`](https://reference.langchain.com/python/langsmith/wrappers/_gemini/wrap_gemini)를 전달해 추적을 사용자 지정할 수 있습니다. 이 매개변수는 감싼 클라이언트로 수행하는 이후의 모든 요청에 적용되므로, [LangSmith UI](https://smith.langchain.com)에서 트레이스를 필터링하고 정리하기 위한 태그와 메타데이터를 첨부할 수 있습니다. `tracing_extra` 매개변수는 다음을 받습니다.

    - `tags`: 트레이스를 분류하는 문자열의 리스트(예: `["production", "gemini"]`).
    - `metadata`: 추가 컨텍스트를 위한 키-값 쌍의 딕셔너리(예: `{"team": "ml-research", "integration": "google-genai"}`).
    - `client`: 선택적인 사용자 지정 LangSmith 클라이언트 인스턴스.

    이 설정은 감싼 클라이언트의 모든 트레이스에 일관되게 적용되므로, 에이전트 전체에서 일정하게 유지되어야 하는 환경 수준 태그나 팀 메타데이터를 포함할 수 있습니다.

## LangSmith에서 트레이스 보기

에이전트를 실행한 뒤 [LangSmith UI](https://smith.langchain.com)에서 다음이 포함된 트레이스를 볼 수 있습니다.

- **모델 요청**: Gemini 모델로 보낸 전체 프롬프트
- **모델 응답**: 생성된 텍스트와 구조화된 출력
- **함수 호출**: 함수 호출을 사용할 때의 도구 호출과 결과
- **채팅 세션**: 멀티턴 대화 컨텍스트
- **성능 지표**: 지연 시간과 토큰 사용량 정보
