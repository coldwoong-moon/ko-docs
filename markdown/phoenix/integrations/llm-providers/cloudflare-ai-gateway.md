<!-- 원문: https://arize.com/docs/phoenix/integrations/llm-providers/cloudflare-ai-gateway | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Cloudflare AI Gateway

Cloudflare AI Gateway의 트레이스를 Phoenix로 보냅니다. OpenInference로 앱의 OpenAI 클라이언트를 계측하거나, 게이트웨이 자체의 OpenTelemetry 스팬을 내보내세요.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | LLM 스팬 | OpenInference [OpenAI 계측](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-openai) 또는 게이트웨이의 [OpenTelemetry 내보내기](https://developers.cloudflare.com/ai-gateway/observability/otel-integration/) |

[Cloudflare AI Gateway](https://developers.cloudflare.com/ai-gateway/)는 LLM 제공자로 가는 요청을 프록시합니다. 트레이스를 두 가지 방법으로 Phoenix에 보낼 수 있습니다.

- **앱 계측**: OpenInference로 OpenAI 클라이언트를 추적하고 요청을 게이트웨이를 통해 라우팅합니다. Phoenix가 전체 입력 및 출력 메시지를 캡처합니다.
- **게이트웨이 스팬 내보내기**: 게이트웨이가 프록시하는 각 요청에 대해 OpenTelemetry 스팬을 내보냅니다. 앱에는 이를 위한 코드가 필요하지 않습니다. [게이트웨이 스팬 내보내기](#export-gateway-spans)를 참고하세요.

Cloudflare AI Gateway가 필요합니다. Cloudflare 대시보드의 **AI → AI Gateway**에서 만드세요.

=== "Python"

    1. **설치**

        ```bash
        pip install arize-phoenix-otel openinference-instrumentation-openai openai
        ```

    2. **Phoenix에 연결**

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보냅니다. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 설정하세요. `OpenAIInstrumentor`는 OpenAI 클라이언트를 추적합니다.

        ```python title="app.py"
        import os

        from openinference.instrumentation.openai import OpenAIInstrumentor
        from phoenix.otel import register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "cloudflare-ai-gateway"),
        )
        OpenAIInstrumentor().instrument(tracer_provider=tracer_provider)
        ```

    3. **앱 실행**

        제공자 키와 게이트웨이의 계정 ID 및 이름을 설정하세요.

        ```bash
        export OPENAI_API_KEY="<your-provider-api-key>"
        export CLOUDFLARE_ACCOUNT_ID="<your-cloudflare-account-id>"
        export CLOUDFLARE_AI_GATEWAY_NAME="<your-gateway-name>"
        ```

        OpenAI 클라이언트가 게이트웨이의 OpenAI 호환 `/compat` 엔드포인트를 가리키게 하세요. 이를 통해 OpenAI SDK는 게이트웨이가 지원하는 모든 제공자에 접근합니다. `model`을 `provider/model`로 설정하세요(예: `openai/gpt-5-mini` 또는 `workers-ai/@cf/meta/llama-3.3-70b-instruct-fp8-fast`).

        ```python title="app.py"
        from openai import OpenAI

        client = OpenAI(
            base_url=(
                "https://gateway.ai.cloudflare.com/v1/"
                f"{os.environ['CLOUDFLARE_ACCOUNT_ID']}/"
                f"{os.environ['CLOUDFLARE_AI_GATEWAY_NAME']}/compat"
            ),
            api_key=os.environ["OPENAI_API_KEY"],
        )

        response = client.chat.completions.create(
            model="openai/gpt-5-mini",
            messages=[{"role": "user", "content": "Hello from Cloudflare AI Gateway"}],
        )
        print(response.choices[0].message.content)
        ```

        !!! note

            게이트웨이에 Authenticated Gateway가 켜져 있다면 클라이언트를 만들 때 토큰도 전달하세요. 예를 들어 `OpenAI(...)` 호출에 `default_headers={"cf-aig-authorization": "Bearer <gateway-token>"}`을 넣습니다.

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 요청은 모델, 토큰 수, 그리고 서식이 적용된 메시지 뷰의 프롬프트와 응답이 있는 LLM 스팬입니다. 스팬이 잘못된 프로젝트에 들어가면 `PHOENIX_PROJECT_NAME`을 설정하거나 `register()`의 `project_name`을 변경하세요.

## 게이트웨이 스팬 내보내기

게이트웨이는 프록시하는 각 요청에 대해 스팬을 내보냅니다. 앱에는 이를 위한 코드가 필요하지 않습니다.

!!! note

    AI Gateway는 Cloudflare의 엣지에서 스팬을 보내므로 Cloudflare가 Phoenix 수집기에 접근할 수 있어야 합니다. 배포된 Phoenix 엔드포인트는 스팬을 직접 받을 수 있습니다. 로컬 엔드포인트를 사용하려면 [cloudflared](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/) 같은 터널로 노출하세요.

!!! warning

    **Content Type**을 기본값인 **JSON**이 아니라 **Protobuf**로 설정하세요. Phoenix의 트레이스 엔드포인트는 Protobuf만 받습니다. JSON으로 남겨 둔 대상은 스팬이 도착하기 전에 Phoenix가 거부합니다.

Cloudflare 대시보드에서 게이트웨이를 열고 **Settings → Otel Integration → Add Destination**으로 이동하여 다음 값을 입력하세요.

1. **OTLP Traces Endpoint**: Phoenix 엔드포인트 뒤에 `/v1/traces`를 붙인 값. 터널로 노출한 로컬 인스턴스라면 `https://<your-tunnel-hostname>/v1/traces`를 사용하세요.
2. **Content Type**: **Protobuf**.
3. **Custom Headers**: 트레이스를 넣을 Phoenix 프로젝트로 설정한 `x-project-name`. Phoenix는 첫 번째 스팬에서 프로젝트를 만듭니다.

!!! note

    Phoenix에 API 키가 필요하다면 대상에도 값이 `Bearer <your-phoenix-api-key>`인 `Authorization`이 필요합니다. Cloudflare는 이 값을 헤더로 보내거나 게이트웨이에 연결된 Secrets Store에서 읽을 수 있습니다. 일부 게이트웨이는 일반 헤더를 거부하고 Secrets Store를 요구합니다. 현재 설정 단계는 Cloudflare의 [OTel 통합 문서](https://developers.cloudflare.com/ai-gateway/observability/otel-integration/)에 있습니다.

대상을 저장한 다음 게이트웨이를 통해 트래픽을 보내세요.

```bash
curl "https://gateway.ai.cloudflare.com/v1/<account-id>/<gateway-name>/openai/chat/completions" \
  --header "Authorization: Bearer <provider-api-key>" \
  --header "Content-Type: application/json" \
  --data '{"model":"gpt-5-mini","messages":[{"role":"user","content":"Hello from Cloudflare AI Gateway"}]}'
```

Cloudflare는 스팬을 일괄로 내보내므로 스팬이 나타날 때까지 1~2분 기다리세요. 프록시된 각 요청은 모델 이름과 토큰 수가 있는 LLM 스팬입니다. 제공자, 비용, 전체 프롬프트와 응답은 스팬의 **Attributes** 아래에 있습니다. 게이트웨이는 [OpenTelemetry GenAI 시맨틱 컨벤션](https://opentelemetry.io/docs/specs/semconv/gen-ai/)에 따라 내보냅니다.

스팬이 도착하지 않으면 **Content Type**이 **Protobuf**인지, 엔드포인트가 `/v1/traces`로 끝나는지, Cloudflare가 Phoenix 수집기에 접근할 수 있는지 확인하세요. 스팬이 잘못된 프로젝트에 들어가면 `x-project-name` 헤더를 확인하세요.

### 게이트웨이 스팬을 앱의 트레이스에 연결하기

게이트웨이 스팬을 새 트레이스가 아니라 앱의 기존 스팬 아래에 중첩하려면, 다음 헤더로 게이트웨이 요청에 부모 컨텍스트를 전달하세요.

| 헤더 | 값 |
| --- | --- |
| `cf-aig-otel-trace-id` | 활성 트레이스 ID(32자 16진수 문자열) |
| `cf-aig-otel-parent-span-id` | 부모 스팬의 ID(16자 16진수 문자열) |

```bash
curl "https://gateway.ai.cloudflare.com/v1/<account-id>/<gateway-name>/openai/chat/completions" \
  --header 'cf-aig-otel-trace-id: a1b2c3d4e5f60718293a4b5c6d7e8f90' \
  --header 'cf-aig-otel-parent-span-id: 1122334455667788' \
  --header 'Content-Type: application/json' \
  --data '{"model":"gpt-5-mini","messages":[{"role":"user","content":"Hello"}]}'
```

### 사용자 지정 메타데이터 추가하기

게이트웨이 요청에 자체 키/값 메타데이터를 첨부하려면 `cf-aig-metadata` 헤더를 JSON으로 보내세요. Cloudflare는 각 키와 값을 스팬 어트리뷰트로 내보내므로, Phoenix에서 사용자, 팀, 환경, 테넌트별로 스팬을 필터링하고 그룹화할 수 있습니다.

```bash
--header 'cf-aig-metadata: {"environment":"production","team":"platform"}'
```

!!! warning

    메타데이터에 비밀이나 민감한 개인 데이터를 넣지 마세요. Phoenix는 이 값을 스팬 어트리뷰트로 저장하며, 프로젝트에 접근할 수 있는 누구나 볼 수 있습니다.

## 관련 문서

- **[OpenAI](openai.md)**

- **[LiteLLM](litellm.md)**

- **[Portkey](../platforms/portkey.md)**
