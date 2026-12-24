<!-- 원문: https://arize.com/docs/phoenix/integrations/llm-providers/amazon-bedrock | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Amazon Bedrock

boto3나 AWS SDK for JavaScript를 통해 앱이 Amazon Bedrock으로 보내는 모델 호출과 에이전트 호출을 추적한 다음, Bedrock 모델을 평가자의 심사 모델로 사용합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python · TypeScript | LLM 스팬, 그리고 도구, 검색기, LLM 스팬이 있는 에이전트 스팬 | [Python](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-bedrock)과 TypeScript([Bedrock Runtime](https://github.com/Arize-ai/openinference/tree/main/js/packages/openinference-instrumentation-bedrock), [Bedrock Agent Runtime](https://github.com/Arize-ai/openinference/tree/main/js/packages/openinference-instrumentation-bedrock-agent-runtime))용 OpenInference |

=== "Python"

    1. **설치**

        ```bash
        pip install arize-phoenix-otel openinference-instrumentation-bedrock boto3
        ```

    2. **Phoenix에 연결**

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보냅니다. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 설정하세요. `auto_instrument=True`는 설치된 모든 OpenInference 계측기를 켜며, 여기서는 Bedrock입니다.

        ```python title="app.py"
        import os

        from phoenix.otel import register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "bedrock-app"),
            auto_instrument=True,
        )
        ```

    3. **앱 실행**

        !!! warning

            Llama 3 같은 Meta 모델에는 `invoke_model` 대신 `converse`를 사용하세요. 계측기는 `invoke_model`로 호출한 Meta 모델의 출력을 추적하지 않습니다. 수정이 진행 중입니다.

        계측기가 패치할 수 있도록 `register` 뒤에 `bedrock-runtime` 클라이언트를 만드세요. boto3는 환경이나 AWS 설정에서 AWS 자격 증명과 리전(`AWS_DEFAULT_REGION`)을 읽습니다.

        ```python title="app.py"
        import json

        import boto3

        session = boto3.Session()
        client = session.client("bedrock-runtime")

        body = json.dumps(
            {
                "anthropic_version": "bedrock-2023-05-31",
                "max_tokens": 1024,
                "messages": [{"role": "user", "content": "Hello there, how are you?"}],
            }
        )
        response = client.invoke_model(modelId="us.anthropic.claude-sonnet-4-6", body=body)
        response_body = json.loads(response["body"].read())
        print(response_body["content"][0]["text"])
        ```

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 `invoke_model` 호출과 `converse` 호출, 그리고 각각의 스트리밍 변형은 메시지, 모델, 토큰 수가 있는 LLM 스팬입니다. 더 많은 예제는 [계측기의 예제](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-bedrock/examples)를 참고하세요.

        ![Phoenix의 Bedrock LLM 스팬과 이어지는 평가](../../../../phoenix/img/assets_gifs_bedrock_tracing_eval_medium.gif.webp)

    ### Bedrock Agents 추적하기

    같은 계측기가 Bedrock Agents를 추적합니다. `register` 뒤에 만든 `bedrock-agent-runtime` 클라이언트에서 `invoke_agent`를 호출하세요. 트레이스에 에이전트의 모든 단계가 담기도록 `enableTrace=True`로 설정하고 `completion` 스트림 전체를 읽으세요. 예제는 `BEDROCK_AGENT_ID`와 `BEDROCK_AGENT_ALIAS_ID`에서 에이전트의 ID를 읽습니다.

    ```python title="agents.py"
    import os

    from phoenix.otel import register

    tracer_provider = register(
        project_name=os.environ.get("PHOENIX_PROJECT_NAME", "bedrock-agent-app"),
        auto_instrument=True,
    )

    import time

    import boto3

    session = boto3.Session()
    client = session.client("bedrock-agent-runtime")

    response = client.invoke_agent(
        inputText="What can you help me with?",
        agentId=os.environ["BEDROCK_AGENT_ID"],
        agentAliasId=os.environ["BEDROCK_AGENT_ALIAS_ID"],
        sessionId=f"default-session1_{int(time.time())}",
        enableTrace=True,
    )
    for event in response["completion"]:
        if "chunk" in event:
            print(event["chunk"]["bytes"].decode())
    ```

    각 호출은 에이전트 스팬입니다. 그 아래에 Phoenix는 에이전트의 LLM 호출, 도구 스팬으로 표시되는 작업 그룹 호출, 검색기 스팬으로 표시되는 지식 베이스 조회를 보여 줍니다.

    ![Amazon Bedrock 에이전트 실행을 보여 주는 Phoenix 트레이스 트리](../../../../phoenix/img/assets_images_phoenix-docs-images_e2ec1f62-image.jpeg.webp)

    *Phoenix의 Bedrock Agent 트레이스*

## Amazon Bedrock으로 평가하기

Bedrock 모델을 Phoenix 평가자의 심사 모델로 사용합니다.

=== "Python"

    Phoenix는 LiteLLM을 통해 Bedrock을 호출하므로 `litellm`과 `boto3`를 설치하세요.

    ```bash
    pip install arize-phoenix-evals litellm boto3
    ```

    Bedrock 모델 ID와 함께 `"litellm"` 제공자를 사용하세요. LiteLLM은 표준 환경 변수 `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION_NAME`에서 AWS 자격 증명을 읽습니다.

    ```python
    from phoenix.evals import LLM, evaluate_dataframe
    from phoenix.evals.metrics import FaithfulnessEvaluator

    llm = LLM(provider="litellm", model="bedrock/us.anthropic.claude-sonnet-4-6")
    evaluator = FaithfulnessEvaluator(llm=llm)
    ```

    평가자로 데이터프레임에 점수를 매깁니다.

    ```python
    results_df = evaluate_dataframe(dataframe=df, evaluators=[evaluator])
    ```

### 역할 맡기

IAM 역할을 맡아야 한다면 그 역할의 임시 자격 증명을 사용하세요.

=== "Python"

    `LLM`을 만들기 전에 역할의 자격 증명을 환경에 넣으세요. 예제는 `AWS_ROLE_ARN`에서 역할을 읽습니다.

    ```python
    import os

    import boto3
    from phoenix.evals import LLM

    sts_client = boto3.client("sts")
    response = sts_client.assume_role(
        RoleArn=os.environ["AWS_ROLE_ARN"],
        RoleSessionName="PhoenixEvalsSession",
    )

    creds = response["Credentials"]
    os.environ["AWS_ACCESS_KEY_ID"] = creds["AccessKeyId"]
    os.environ["AWS_SECRET_ACCESS_KEY"] = creds["SecretAccessKey"]
    os.environ["AWS_SESSION_TOKEN"] = creds["SessionToken"]

    llm = LLM(provider="litellm", model="bedrock/us.anthropic.claude-sonnet-4-6")
    ```

## 관련 문서

- **[Bedrock AgentCore](https://arize.com/docs/phoenix/integrations/agent-frameworks/bedrock-agentcore)**

- **[LiteLLM](litellm.md)**
