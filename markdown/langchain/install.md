<!-- 원문: https://docs.langchain.com/oss/python/langchain/install | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# LangChain 설치하기

LangChain 패키지와, 사용하는 모델 및 통합을 위한 독립 제공자 패키지를 설치합니다.

LangChain 패키지를 설치하려면 다음을 실행합니다.

=== "pip"

    ```bash
    pip install -U langchain
    # Requires Python 3.11+
    ```

=== "uv"

    ```bash
    uv add langchain
    # Requires Python 3.11+
    ```

LangChain은 수백 개의 LLM과 수천 개의 다른 도구에 대한 통합을 제공합니다. 이들은 독립된 제공자 패키지에 있습니다.

=== "pip"

    ```bash
    # Installing the OpenAI integration
    pip install -U langchain-openai

    # Installing the Anthropic integration
    pip install -U langchain-anthropic
    ```

=== "uv"

    ```bash
    # Installing the OpenAI integration
    uv add langchain-openai

    # Installing the Anthropic integration
    uv add langchain-anthropic
    ```

!!! tip

    사용할 수 있는 통합의 전체 목록은 [Integrations 탭](https://docs.langchain.com/oss/python/integrations/providers/overview)을 참고하세요.

이제 LangChain을 설치했으니 [빠른 시작 안내서](quickstart.md)를 따라 시작할 수 있습니다.

!!! tip

    첫 LangChain 앱을 디버깅하려면 [LangSmith](https://smith.langchain.com) 추적을 설정하세요. 시작하려면 [추적 빠른 시작](https://docs.langchain.com/langsmith/trace-with-langchain)을 따르세요. 트레이스를 모니터링하고, 문제를 감지하고, 수정안을 제안하는 [LangSmith Engine](https://docs.langchain.com/langsmith/engine)도 설정하기를 권장합니다.
