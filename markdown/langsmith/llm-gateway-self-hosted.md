<!-- 원문: https://docs.langchain.com/langsmith/llm-gateway-self-hosted | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LLM Gateway 활성화하기

Helm 차트를 사용해 셀프 호스팅 LangSmith 설치에서 agent-gateway 서비스를 활성화한 다음 첫 게이트웨이 호출을 수행합니다.

!!! note

    LLM Gateway는 [베타](https://docs.langchain.com/langsmith/release-stages)입니다.

LLM Gateway(`agent-gateway` 서비스)는 에이전트와 코딩 에이전트의 모델 호출을 업스트림 LLM 제공자로 프록시합니다. 게이트웨이는 조직 전체부터 단일 API 키까지의 범위에서 정책을 적용합니다. LangSmith 배포의 모델 호출을 게이트웨이로 라우팅할 수도 있습니다.

이 가이드는 Helm 차트를 사용해 셀프 호스팅 Kubernetes 설치에서 이를 활성화합니다. SaaS에서 이에 해당하는 것은 [LLM Gateway](https://docs.langchain.com/langsmith/llm-gateway)를 참고하세요.

!!! note

    게이트웨이를 활성화하려면 LangSmith 버전 0.17.30을 제공하는 Helm 차트 버전 0.17.1 이상이 필요합니다.

!!! info

    LLM Gateway [**Usage** 탭](https://docs.langchain.com/langsmith/llm-gateway-monitoring#track-llm-spend)은 SmithDB에서 사용할 수 있지만 ClickHouse에서는 사용할 수 없습니다.

## 게이트웨이 활성화하기

1. **Helm 값 추가하기**

    !!! note

        `agent-gateway` 서비스에는 `backend`, `platform-backend`와 마찬가지로 Postgres와 Redis에 대한 접근, 그리고 다른 LangSmith 파드에 대한 네트워크 접근이 필요합니다. 이 접근을 허용하려면 네트워크 정책, Kubernetes 서비스 계정, 파드 어노테이션을 구성해야 할 수 있습니다.

    Helm 값 파일에 다음 값을 추가합니다.

    ```yaml
    agentGateway:
      enabled: true

      # Defaults shown for reference—override only if you have a reason.
      # containerPort: 8083
      # deployment:
      #   replicas: 1
      #   resources:
      #     limits:   { cpu: 2, memory: 2Gi }
      #     requests: { cpu: 1, memory: 1Gi }
      # autoscaling:
      #   enabled: true
      #   minReplicas: 1
      #   maxReplicas: 5
      #   targetCPUUtilizationPercentage: 50
      #   targetMemoryUtilizationPercentage: 70
      # service:
      #   type: ClusterIP
      #   port: 8083
    ```

    오토스케일링은 기본으로 활성화됩니다. 기본 리소스를 사용할 때 N2 인스턴스나 이와 비슷한 환경에서 약 40~7,500토큰의 프롬프트로 테스트한 결과, 각 레플리카가 약 100개의 동시 스트림을 처리했습니다.

2. **적용하고 확인하기**

    차트 버전 0.17.1 이상으로 차트를 적용합니다. 추가 안내는 [설치 업그레이드하기](self-host-upgrades.md)를 참고하세요.

    ```bash
    helm search repo langchain/langsmith --versions

    helm upgrade --install langsmith langchain/langsmith \
      --version <chart-version> \
      -f values.yaml --timeout=20m
    ```

    디플로이먼트가 정상인지 확인합니다. Deployment의 이름은 `<release-fullname>-agent-gateway`이며, 릴리스 이름이 `langsmith`이면 `langsmith-agent-gateway`입니다.

    ```bash
    kubectl get deploy langsmith-agent-gateway
    kubectl rollout status deploy/langsmith-agent-gateway
    ```

    `agentGateway.enabled: true`는 설치의 모든 조직에 게이트웨이를 켭니다. UI에서 따로 활성화하는 단계는 없습니다.

## Presidio PII 감지 활성화하기(선택 사항)

[Presidio Analyzer](https://microsoft.github.io/presidio/)는 Microsoft가 유지 관리하는 NER 서비스로, 게이트웨이가 이를 호출해 프롬프트가 업스트림 제공자에 도달하기 전에 PII를 감지할 수 있습니다.

```yaml
presidioAnalyzer:
  enabled: true
```

활성화하면 차트가 게이트웨이 파드에 `PRESIDIO_ANALYZER_URL`을 주입해 클러스터 안의 분석기를 찾게 합니다. 추가 앱 구성은 필요하지 않습니다.

## 게이트웨이를 외부에 노출하기

게이트웨이는 LangSmith UI 및 API와 같은 Ingress를 사용합니다. Helm 값에 이미 `ingress.enabled=true`가 설정되어 있으면 `agentGateway.enabled=true`를 설정하는 즉시 `https://<your-hostname>/gateway/`에서 게이트웨이에 접근할 수 있습니다. 별도의 Ingress, LoadBalancer, DNS 레코드는 필요하지 않습니다. `config.basePath`를 설정하면 라우트가 `https://<your-hostname>/<basePath>/gateway/`로 바뀌며, 이 페이지의 모든 게이트웨이 URL에 같은 접두사가 필요합니다.

Ingress에 접근할 수 있는 아무 호스트에서나 확인하세요.

```bash
curl -sS -o /dev/null -w '%{http_code}\n' https://<your-hostname>/gateway/health
# Expected: 200
```

차트는 `langsmith-agent-gateway` 전용 Ingress를 만들지 않으며, Service의 기본값은 `ClusterIP`입니다. 차트의 서비스 블록(`agentGateway.service.type`, `loadBalancerIP`, `loadBalancerSourceRanges`)은 포트 `8083`을 직접 노출하는 것(별도의 Ingress, `service.type: LoadBalancer`, `hostNetwork` 사용)을 지원하지만, 이는 의도된 경로가 아닙니다. 특별한 이유가 없다면 프런트엔드 `/gateway/` 라우트를 사용하세요.

## 롤백하기

게이트웨이를 비활성화하면 Deployment와 Service가 제거되고 UI의 게이트웨이 기능이 비활성화됩니다. 게이트웨이로 라우팅된 모델 호출은 실패합니다.

```yaml
agentGateway:
  enabled: false
```

## 첫 호출하기

이 내용은 [클라우드 첫 요청 가이드](https://docs.langchain.com/langsmith/llm-gateway-first-request)와 같으며 기본 URL만 셀프 호스팅에 맞게 바꾼 것입니다. 계속하기 전에 위의 단계(게이트웨이 배포, Ingress 실행)를 완료하세요.

!!! info

    첫 호출을 하기 전에, 제공자를 호출하는 워크스페이스마다 [제공자 키를 추가](https://docs.langchain.com/langsmith/llm-gateway-provider-authentication#add-a-provider-key)하거나 [워크로드 ID 페더레이션](https://docs.langchain.com/langsmith/llm-gateway-provider-authentication#use-workload-identity-federation)을 설정하고, 사용자에게 `gateway:invoke`와 `workspaces:read` [권한](https://docs.langchain.com/langsmith/llm-gateway-authentication#grant-permission-to-call-the-gateway)이 있는 역할을 부여하고, [워크스페이스 범위 API 키를 배포](https://docs.langchain.com/langsmith/llm-gateway-authentication#use-a-workspace-scoped-key)하세요. 셀프 호스팅 LangSmith에서는 내장 Workspace Editor 역할에 `gateway:invoke`가 포함되지 않으므로, Workspace Editor에게 두 권한이 모두 있는 사용자 지정 역할을 할당하세요. [LLM Gateway 설정하기](https://docs.langchain.com/langsmith/llm-gateway-admin-setup)를 참고하세요.

1. **환경 변수 설정하기**

    ```bash
    # Replace with your Ingress hostname.
    export LANGSMITH_GATEWAY_BASE_URL="https://<your-hostname>/gateway/v1"
    export LANGSMITH_API_KEY="lsv2_..."
    ```

    [LangChain 채팅 모델과 Deep Agents](https://docs.langchain.com/langsmith/llm-gateway-direct-model-access#configure-langchain-and-deep-agents)에서는 `LANGSMITH_GATEWAY`를 `true` 대신 게이트웨이 URL로 설정하세요. 지원되는 각 통합이 `ChatOpenAI`의 `/openai/v1`이나 `ChatAnthropic`의 `/anthropic`처럼 자체 제공자 경로를 덧붙입니다. [Deep Agents Code](https://docs.langchain.com/oss/python/deepagents/code/overview)에는 `LANGSMITH_GATEWAY_API_KEY`도 필요합니다.

    ```bash
    export LANGSMITH_GATEWAY="https://<your-hostname>/gateway"
    export LANGSMITH_GATEWAY_API_KEY="$LANGSMITH_API_KEY"
    ```

2. **호출하기**

    아래 예시는 `Authorization` 헤더로 API 키를 보냅니다. 허용되는 다른 헤더는 [키 보내기](https://docs.langchain.com/langsmith/llm-gateway-authentication#send-the-key)를 참고하세요.

    === "cURL"

        ```bash
        curl "$LANGSMITH_GATEWAY_BASE_URL/chat/completions" \
            -H "Authorization: Bearer $LANGSMITH_API_KEY" \
            -H "Content-Type: application/json" \
            -d '{"model":"openai/gpt-5.4-mini","messages":[{"role":"user","content":"ping"}]}'
        ```

    === "Python (OpenAI SDK)"

        ```python
        import os

        from openai import OpenAI

        client = OpenAI(
            base_url=os.environ["LANGSMITH_GATEWAY_BASE_URL"],
            api_key=os.environ["LANGSMITH_API_KEY"],
        )
        response = client.chat.completions.create(
            model="openai/gpt-5.4-mini",
            messages=[{"role": "user", "content": "ping"}],
        )
        print(response.choices[0].message.content)
        ```

    === "Python (LangChain)"

        ```python
        import os

        from langchain.agents import create_agent
        from langchain.chat_models import init_chat_model

        model = init_chat_model(
            model="openai/gpt-5.4-mini",
            model_provider="openai",
            base_url=os.environ["LANGSMITH_GATEWAY_BASE_URL"],
            api_key=os.environ["LANGSMITH_API_KEY"],
        )
        agent = create_agent(model=model, system_prompt="You are a helpful assistant.")
        result = agent.invoke({"messages": [{"role": "user", "content": "ping"}]})
        print(result["messages"][-1].content)
        ```

    `200`이 반환되면 게이트웨이, API 키, 제공자 시크릿이 모두 올바르게 연결된 것입니다.

3. **트레이스 보기**

    LangSmith UI에서 API 키에 연결된 워크스페이스의 `gateway`라는 추적 프로젝트로 이동하세요. 게이트웨이로 라우팅된 모든 호출이 지연 시간, 토큰 사용량, 모델 정보와 함께 나타납니다. 입력과 출력은 [데이터 정책](https://docs.langchain.com/langsmith/llm-gateway-data-policy#store-trace-content)에서 **Store trace content**를 켰을 때만 나타납니다.

4. **지출 정책 설정하기(선택 사항)**

    **LLM Gateway**로 이동해 **Policies** 탭을 선택하고 **+ Policy**를 클릭해, 선택한 범위의 지출을 제한하는 지출 한도를 만드세요. 셀프 호스팅 Helm 차트 0.18.0 이전 버전에서는 대신 **Cost Controls** 탭을 선택하세요. 정책을 만들려면 `organization:gateway:manage` 권한이, 애플리케이션 0.18.9 이전 버전에서는 `organization:manage` 권한이 필요합니다. 요청이 한도를 넘으면 게이트웨이가 요청을 차단한 정책의 이름이 담긴 메시지와 함께 `402`를 반환합니다.

    ```json
    {"type": "error", "error": {"message": "request blocked by gateway policies: R&D Spend Cap"}}
    ```

    전체 가이드는 [지출 정책](https://docs.langchain.com/langsmith/llm-gateway-spend-policies)을 참고하세요.

## 문제 해결

- **업그레이드 직후 게이트웨이 파드가 `CrashLoopBackOff` 상태가 됨**: `kubectl logs deploy/langsmith-agent-gateway`를 확인하세요.
- **모델 호출이 `agent-gateway`에 대한 연결 거부나 타임아웃으로 실패함**: 게이트웨이 파드가 `Running`인지, 클러스터의 NetworkPolicy가 LangSmith 네임스페이스의 파드 간 포트 `8083`을 차단하지 않는지 확인하세요.
- **요청이 `401`, `403`, `424`를 반환함**: 게이트웨이에는 접근할 수 있으며, 문제는 API 키나 저장된 제공자 키에 있습니다. [인증 오류 해결하기](https://docs.langchain.com/langsmith/llm-gateway-authentication#fix-authentication-errors)와 [제공자 자격 증명 오류 해결하기](https://docs.langchain.com/langsmith/llm-gateway-provider-authentication#fix-provider-credential-errors)를 참고하세요.

## 보안 참고 사항

- 게이트웨이는 제공자 LLM 엔드포인트로 아웃바운드 HTTP 호출을 합니다. 구성한 사용자 지정 제공자 URL을 이그레스 정책에 비추어 검증하세요. 이 서비스는 사용자 지정 및 구성된 제공자 URL에 LangSmith의 SSRF 보호 라이브러리를 사용합니다. 내장 제공자는 제공자가 소유한 고정 호스트 이름으로 확인되므로 사용자가 제어하는 URL을 받지 않습니다.
- 외부 클라이언트는 프런트엔드의 `/gateway/` 경로로 게이트웨이에 접근해야 요청이 LangSmith API의 나머지 부분과 같은 TLS 종료, 인증, 속도 제한을 적용받습니다. 포트 `8083`으로 직접 연결되는 두 번째 Ingress나 LoadBalancer를 만들면 이러한 제어를 우회하게 됩니다.
- `AGENT_GATEWAY_URL`은 Helm 릴리스의 전체 이름과 차트의 `agentGateway.name`, `agentGateway.service.port`, `namespace`, `clusterDomain` 값에서 파생됩니다. 기존 설치에서 이 중 하나라도 재정의하면 그 값을 읽는 모든 파드를 롤링 재시작해야 합니다.

## 다음 단계

- [LLM Gateway 설정하기](https://docs.langchain.com/langsmith/llm-gateway-admin-setup): 조직의 제공자를 연결하고, 사용자에게 게이트웨이 접근 권한을 부여하고, 정책을 구성합니다.
- [LLM Gateway 작동 방식](https://docs.langchain.com/langsmith/llm-gateway-how-it-works): 셀프 호스팅 기본 URL을 포함해 게이트웨이를 통과하는 요청을 따라갑니다.
- [LLM Gateway에 인증하기](https://docs.langchain.com/langsmith/llm-gateway-authentication): 호출자가 사용할 API 키를 고르고 보냅니다.
