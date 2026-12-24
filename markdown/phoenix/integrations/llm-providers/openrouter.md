<!-- 원문: https://arize.com/docs/phoenix/integrations/llm-providers/openrouter | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# OpenRouter

OpenAI Python SDK를 통해 앱이 OpenRouter로 보내는 모든 호출을 추적하거나, OpenRouter Broadcast로 모든 OpenRouter 요청의 트레이스를 내보냅니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | LLM 스팬 | [Python용 OpenInference OpenAI 계측](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-openai) |

[OpenRouter](https://openrouter.ai/)는 하나의 OpenAI 호환 API로 앱을 많은 모델에 연결합니다. OpenAI 클라이언트가 OpenRouter를 가리키게 하면 OpenAI 계측이 앱의 호출을 추적합니다. 코드를 변경하지 않고 OpenRouter의 모든 트래픽을 추적하려면 [OpenRouter Broadcast](#openrouter-broadcast)를 사용하세요.

=== "Python"

    1. **설치**

        ```bash
        pip install arize-phoenix-otel openinference-instrumentation-openai openai
        ```

    2. **Phoenix에 연결**

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보냅니다. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 설정하세요. `auto_instrument=True`는 설치된 모든 OpenInference 계측기를 켜며, 여기서는 OpenAI입니다.

        ```python title="app.py"
        import os

        from phoenix.otel import register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "openrouter-app"),
            auto_instrument=True,
        )
        ```

    3. **앱 실행**

        OpenAI 키가 아니라 OpenRouter API 키를 설정합니다.

        ```bash
        export OPENROUTER_API_KEY="<your-openrouter-api-key>"
        ```

        `https://openrouter.ai/api/v1`을 기본 URL로 사용해 OpenAI 클라이언트를 만듭니다. [OpenRouter의 모델 목록](https://openrouter.ai/models)에 있는 정확한 모델 이름을 사용하세요.

        ```python title="app.py"
        import openai

        client = openai.OpenAI(
            base_url="https://openrouter.ai/api/v1",
            api_key=os.environ["OPENROUTER_API_KEY"],
        )

        response = client.chat.completions.create(
            model="meta-llama/llama-3.1-8b-instruct:free",
            messages=[{"role": "user", "content": "Write a haiku about observability."}],
        )
        print(response.choices[0].message.content)
        ```

        속도 제한 오류로 요청이 실패하면 [OpenRouter 대시보드](https://openrouter.ai/keys)에서 사용량 한도를 확인하세요.

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 완성, 채팅 완성, 임베딩은 LLM 스팬입니다. 각 스팬에는 요청과 응답, 시간, 모델 이름과 제공자, 토큰 사용량, OpenRouter가 반환하는 경우 비용 데이터, 오류가 있습니다.

## OpenRouter Broadcast

OpenRouter의 Broadcast 기능은 OpenTelemetry를 네이티브로 지원합니다. OpenRouter 대시보드에서 한 번만 설정하면 OpenRouter가 라우팅하는 모든 요청의 트레이스를 내보냅니다. 앱에는 코드나 계측이 필요하지 않습니다.

OpenRouter는 자체 인프라에서 JSON 인코딩을 사용하는 OTLP over HTTP로 Broadcast 트레이스를 보냅니다. Phoenix는 protobuf 인코딩을 사용하는 OTLP over HTTP를 받으므로 둘 사이에 [OpenTelemetry Collector](https://opentelemetry.io/docs/collector/)를 실행하세요. 수집기는 다음 일을 합니다.

- 공개 HTTPS 엔드포인트에서 OpenRouter의 OTLP/JSON 트레이스를 받습니다
- `openinference.project.name` 리소스 어트리뷰트로 Phoenix 프로젝트를 설정합니다
- 트레이스를 OTLP/protobuf로 Phoenix에 전달합니다

OpenRouter는 인터넷에서 연결합니다. 수집기는 공개 HTTPS로 접근할 수 있어야 하고, 수집기에서 Phoenix에 접근할 수 있어야 합니다. OpenRouter는 `localhost`의 수집기에 접근할 수 없습니다.

### Phoenix 엔드포인트 얻기

예를 들어 수집기와 함께 [Phoenix를 셀프 호스팅하세요](https://arize.com/docs/phoenix/self-hosting). Phoenix의 설정 페이지에서 다음을 복사합니다.

- **엔드포인트**(예: `https://phoenix.example.com`)
- Phoenix에 인증이 켜져 있다면 **API 키**

### OpenTelemetry Collector 실행하기

`otel-collector-config.yaml`을 만듭니다. `bearertokenauth` 확장은 공유 토큰이 없는 요청을 수집기가 거부하게 하므로 OpenRouter만 트레이스를 보낼 수 있습니다.

```yaml
extensions:
  bearertokenauth:
    token: ${env:COLLECTOR_TOKEN}

receivers:
  otlp:
    protocols:
      http:
        endpoint: 0.0.0.0:4318
        auth:
          authenticator: bearertokenauth

processors:
  batch:
  resource/phoenix_project:
    attributes:
      - key: openinference.project.name
        value: openrouter
        action: upsert

exporters:
  otlp_http/phoenix:
    endpoint: ${env:PHOENIX_COLLECTOR_ENDPOINT}
    headers:
      authorization: "Bearer ${env:PHOENIX_API_KEY}"

service:
  extensions: [bearertokenauth]
  pipelines:
    traces:
      receivers: [otlp]
      processors: [resource/phoenix_project, batch]
      exporters: [otlp_http/phoenix]
```

`otlp_http` 익스포터는 엔드포인트에 `/v1/traces`를 추가하고 기본적으로 Phoenix가 기대하는 protobuf를 보냅니다. Phoenix에 인증이 켜져 있지 않다면 `headers` 블록을 제거하세요.

Phoenix 자격 증명과 직접 정한 토큰으로 수집기를 실행합니다.

```bash
export PHOENIX_COLLECTOR_ENDPOINT="https://phoenix.example.com"
export PHOENIX_API_KEY="<your-phoenix-api-key>"
export COLLECTOR_TOKEN="<a-long-random-string>"

docker run --rm --name otel-collector \
  -p 4318:4318 \
  -e PHOENIX_COLLECTOR_ENDPOINT \
  -e PHOENIX_API_KEY \
  -e COLLECTOR_TOKEN \
  -v "$PWD/otel-collector-config.yaml:/etc/otelcol-contrib/config.yaml" \
  otel/opentelemetry-collector-contrib:latest
```

클라우드 로드 밸런서나 TLS를 종료하는 리버스 프록시 뒤에 두는 등의 방법으로 공개 HTTPS URL에 포트 `4318`을 노출합니다. 이어지는 단계에서는 그 URL을 `https://<your-collector-host>`라고 부릅니다.

### OpenRouter에서 Broadcast 설정하기

1. OpenRouter 대시보드에서 **Settings → Observability**로 이동해 **Enable Broadcast**를 켭니다.
1. **OpenTelemetry Collector** 대상을 추가합니다.
1. **Endpoint**를 `https://<your-collector-host>/v1/traces`로 설정합니다.
1. **Headers**를 수집기 토큰이 담긴 JSON 객체로 설정합니다.

    ```json
    {
      "Authorization": "Bearer <a-long-random-string>"
    }
    ```

1. **Test Connection**을 클릭합니다. OpenRouter는 테스트가 통과한 경우에만 설정을 저장합니다.
1. 대상을 저장합니다.

OpenRouter 요청의 `trace` 필드는 스팬 어트리뷰트로 전송되므로 각 트레이스에 자체 식별자를 연결할 수 있습니다. Broadcast 트레이스에 프롬프트와 완성 내용을 넣지 않으려면 개인정보 보호 모드를 켜세요. OpenRouter는 메타데이터와 사용량 데이터를 계속 보냅니다.

### 트레이스 보기

`openrouter` 프로젝트, 또는 수집기의 `resource/phoenix_project` 프로세서에 설정한 이름의 프로젝트를 엽니다. 트레이스는 각 요청 직후에 나타납니다. 각 트레이스에는 요청의 모델, 프롬프트, 응답, 토큰 사용량, 지연 시간이 있습니다.

**Test Connection**이 실패하면 공개 HTTPS URL에서 수집기에 접근할 수 있는지, 엔드포인트가 `/v1/traces`로 끝나는지, `Authorization` 헤더가 `COLLECTOR_TOKEN`과 일치하는지 확인하세요.

테스트는 통과했지만 Phoenix에 트레이스가 나타나지 않으면 수집기 로그에서 내보내기 오류를 찾으세요. `PHOENIX_COLLECTOR_ENDPOINT`가 `/v1/traces`가 없는 Phoenix 기본 URL인지, `PHOENIX_API_KEY`가 유효한지 확인하세요.

트레이스가 `default` 프로젝트로 간다면 `resource/phoenix_project` 프로세서가 트레이스 파이프라인에 있는지 확인하세요.

자세한 내용은 OpenRouter의 [OpenTelemetry Collector로 Broadcast하기](https://openrouter.ai/docs/guides/features/broadcast/otel-collector) 안내를 참고하세요.

## 관련 문서

- **[OpenAI](openai.md)**

- **[OrcaRouter](https://arize.com/docs/phoenix/integrations/llm-providers/orcarouter)**
