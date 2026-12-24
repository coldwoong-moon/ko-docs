<!-- 원문: https://docs.langchain.com/langsmith/engine-self-hosted | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 셀프 호스팅의 LangSmith Engine

모델 제공자 옵션과 외부 네트워크 요구 사항을 포함해 셀프 호스팅 LangSmith 인스턴스에 LangSmith Engine을 설정합니다.

!!! info

    셀프 호스팅 Engine에는 LangSmith Helm 차트 `0.16.0` 이상과 Engine 사용 권한이 포함된 라이선스가 필요합니다. 이전 차트 버전에서는 사용할 수 없습니다. 주문서에 사용 권한을 추가하려면 [영업팀에 문의](https://www.langchain.com/contact-sales)하세요.

    [자체 모델 제공자](engine-self-hosted-model-providers.md)에서 Engine을 실행하는 것과 [에어갭 설치](#air-gapped-installations)에는 LangSmith Helm 차트 `0.17.0` 이상이 필요합니다. 이전 차트 버전은 [LangSmith Intelligence](#langsmith-intelligence)에서만 Engine을 실행합니다.

셀프 호스팅 LangSmith에서 [LangSmith Engine](https://docs.langchain.com/langsmith/engine)의 분석과 수정 워크플로는 고객 환경에서 실행됩니다. Engine은 필요한 트레이스 콘텐츠와 코드를 LangSmith Intelligence(LSI) 또는 자체 모델 제공자에서 실행되는 모델로 보냅니다. 설치가 [에어갭](#air-gapped-installations) 상태가 아니면 청구를 위해 LSI에 사용량 메타데이터를 보고합니다.

이 페이지는 [Engine이 모델을 실행하는 방식을 선택](#choose-how-engine-runs-its-models)하는 방법, Engine이 데이터를 처리하는 위치, [Engine을 설치](#install-engine)하는 방법을 다룹니다. 자체 모델 제공자를 구성하려면 [셀프 호스팅의 Engine용 모델 제공자 구성하기](engine-self-hosted-model-providers.md)를 참고하세요. Engine에 소스 코드 접근 권한을 주려면 [GitHub App을 구성](engine-self-hosted-github.md)하거나 [GitLab을 연결](https://docs.langchain.com/langsmith/engine-repositories#connect-gitlab)하세요. 트레이스 분석에서 코드 연결은 선택 사항입니다.

!!! note

    레드팀 테스트, 자동 이슈 검증, [목표](https://docs.langchain.com/langsmith/engine-goals)는 셀프 호스팅 LangSmith에서 사용할 수 없습니다. 이러한 기능 없이도 이슈를 조사하고, 수정을 생성하고, PR을 열 수 있습니다.

<a id="engine-on-byoc"></a>

BYOC 데이터 플레인 설정은 [BYOC의 LangSmith Engine](https://docs.langchain.com/langsmith/engine-byoc)을 참고하세요.

## Engine이 모델을 실행하는 방식 선택하기

각 조직은 **Settings** > **Engine**의 **Engine Model Providers** 섹션에서 Engine이 모델을 실행하는 방식을 선택합니다.

| | **LangSmith Intelligence** | **자체 모델 제공자** |
| --- | --- | --- |
| **모델 실행 주체** | LangChain. 제공자도 LangChain이 선택합니다 | 고객의 제공자 계정 |
| **자격 증명** | 없음. Engine은 LangSmith 라이선스로 인증합니다. | 직접 제공하는 API 키나 클라우드 ID, 또는 자체 [모델 게이트웨이](engine-self-hosted-model-providers.md#use-a-model-gateway) |
| **모델 선택** | LangChain이 관리하고 튜닝합니다 | 제공자가 제공하는 모델 계열 안에서 LangChain이 관리합니다 |
| **데이터 처리 계약** | LangChain의 계약. 모든 제공자에 ZDR 적용 | 사용하는 각 제공자와 맺은 고객의 계약 |
| **청구** | LangChain이 Engine 사용량을 LSU로 청구합니다. | 제공자가 모델 호출을 청구합니다. LangChain은 LangSmith Intelligence보다 낮은 요율로 Engine 사용량을 LSU로 청구합니다. |
| **사용 가능 범위** | AWS US의 셀프 호스팅 LangSmith. | 클러스터가 연결할 수 있는 지원 모델과 엔드포인트가 있는 모든 클라우드의 셀프 호스팅 LangSmith |

다른 클라우드나 리전에서 LangSmith Intelligence를 사용하려면 [영업팀에 문의](https://www.langchain.com/contact-sales)하세요.

![VPC의 셀프 호스팅 LangSmith가 LangChain AWS 환경의 LangSmith Intelligence와 Bedrock에 연결된 아키텍처 다이어그램.](../../langsmith/img/engine-self-hosted-aws.png.webp)

*LangSmith Intelligence: Engine은 고객의 VPC에서 실행되고, LSI와 Bedrock은 LangChain의 AWS 환경에서 실행됩니다.*

![VPC의 셀프 호스팅 LangSmith가 모델 추론은 자체 모델 제공자로, 사용량 메타데이터는 LangChain 클라우드로 보내는 아키텍처 다이어그램.](../../langsmith/img/engine-self-hosted-byok.png.webp)

*자체 모델 제공자: Engine은 고객의 VPC에서 실행되어 제공자를 직접 호출하며, 사용량 메타데이터만 LangChain으로 전송됩니다.*

### LangSmith Intelligence

LSI는 Engine의 모델을 실행하는 LangChain 관리형 서비스입니다. Engine은 LangSmith 라이선스로 인증해 모델 요청을 `https://beacon.aws.langchain.com/intelligence`로 보내므로 모델 제공자 자격 증명을 제공할 필요가 없습니다. 각 요청에는 Engine이 작업하는 데 필요한 트레이스 콘텐츠, 코드, 중간 출력이 담깁니다.

Engine은 이슈를 클러스터링하고, 코드에 비추어 근본 원인을 진단하고, 수정을 생성하고, 이를 검증하는 평가자를 작성하는 데 각 역할에 맞게 튜닝된 서로 다른 모델을 사용합니다. LangChain은 품질과 토큰 효율을 위해 이 모델들을 튜닝하고, 더 나은 모델이 나오면 업데이트합니다.

클러스터는 해당 게이트웨이로의 아웃바운드 HTTPS를 허용해야 합니다. 공용 이그레스나 사설 연결을 사용할 수 있습니다. Engine 트래픽을 사설 네트워크에 유지하려면 [AWS PrivateLink로 연결하기](engine-self-hosted-model-providers.md#connect-with-aws-privatelink)를 따르세요.

LSI에 연결할 수 없으면 Engine은 중지되고 오류를 반환합니다. 나머지 LangSmith 배포에는 영향이 없으며, Engine은 다음 예약 스캔에서 다시 시도합니다.

### 자체 모델 제공자

Engine은 고객이 제어하는 자격 증명이나 클라우드 ID로 클러스터에서 Anthropic, OpenAI, Amazon Bedrock, Google Vertex AI, Azure AI Foundry를 직접 호출합니다. 프롬프트와 응답은 고객의 제공자에게만 전송됩니다. 제공자를 선택하고 자격 증명을 추가하려면 [셀프 호스팅의 Engine용 모델 제공자 구성하기](engine-self-hosted-model-providers.md)를 참고하세요.

## Engine이 데이터를 처리하고 저장하는 위치

셀프 호스팅 배포에서 Engine은 고객 환경과 LangChain 환경 사이에서 데이터 처리를 분리합니다.

- **고객 환경:** Engine 오케스트레이션과 LangSmith에 저장된 트레이스는 셀프 호스팅 환경에 남습니다.
- **LangSmith Intelligence를 사용할 때 LangChain 환경:** LSI와 모델 제공자가 Engine이 보내는 콘텐츠를 처리합니다. LSI는 [사용량 메타데이터](#what-langsmith-intelligence-retains)만 보관합니다.
- **자체 제공자를 사용할 때 고객의 모델 제공자:** 제공자가 고객과의 계약에 따라 Engine이 보내는 콘텐츠를 처리합니다. LangChain은 [사용량 메타데이터](#what-langsmith-intelligence-retains)만 받습니다.

외부 알림을 활성화하면 Engine은 구성된 Slack 채널이나 웹훅 엔드포인트로도 알림 내용을 보냅니다. Slack 앱 설정과 Slack으로 전송되는 내용은 [셀프 호스팅 LangSmith를 Slack에 연결하기](https://docs.langchain.com/langsmith/self-host-slack)를 참고하세요.

### LangSmith Intelligence가 보관하는 정보

LSI는 프롬프트나 모델 응답의 내용을 영속화하지 않습니다. 사용량 귀속과 청구를 위해 다음 메타데이터를 보관합니다.

- 사용량을 귀속하는 데 사용되는 조직, 워크스페이스, 에이전트 환경 ID. 에이전트 환경 ID는 환경의 `tracer_session_id`입니다.
- 청구에 사용되는 모델 제공자, 모델, 토큰 수.

Engine이 자체 모델 제공자에서 실행되면 LSI는 이 메타데이터만 받습니다. 셀프 호스팅 LangSmith는 Engine의 사용량을 기록하고 라이선스로 인증해 매시간 [`engine.intelligenceBaseUrl`](#langsmith-engine-on-self-hosted)의 엔드포인트에 보고합니다.

LangChain 관리형 추론에서 모델 제공자의 보존 및 학습 관련 약속은 [Engine 보안](https://docs.langchain.com/langsmith/engine-security#model-subprocessors)에 설명되어 있습니다. 자체 제공자를 사용하면 보존 및 학습 정책은 제공자와의 계약에 따라 다릅니다.

## Engine 설치하기

Engine은 기본적으로 비활성화되어 있습니다. [샌드박스](https://docs.langchain.com/langsmith/enable-self-hosted-sandboxes), [에어갭](#air-gapped-installations) 설치가 아닌 경우 [LangSmith Intelligence](#langsmith-engine-on-self-hosted) 연결, 외부에서 연결할 수 있는 [`config.hostname`](#langsmith-engine-on-self-hosted), [Engine의 키](#langsmith-engine-on-self-hosted)가 필요합니다. Engine을 활성화하기 전에 사전 준비를 완료하세요.

Engine과 [Insights](self-host-insights-chat.md)는 같은 이미지에서 실행되며 하나의 배포를 공유합니다. Engine에 Insights가 필요한 것은 아닙니다. 설치에서 이미 Insights를 실행하고 있다면 Engine을 활성화해도 새 파드가 아니라 구성이 추가됩니다.

### 구성 요소

Engine을 활성화하면 다음을 프로비저닝하거나 재사용합니다.

- `standalone-insights-api-server`: `engine`과 `insights` 그래프를 모두 제공합니다.
- `standalone-insights-queue`: Engine과 Insights의 백그라운드 실행을 처리합니다.
- 공유 배포용 전용 PostgreSQL 및 Redis 인스턴스. 각각 외부 인스턴스로 대체할 수 있습니다.
- [샌드박스 활성화하기](https://docs.langchain.com/langsmith/enable-self-hosted-sandboxes)에서 설명하는 샌드박스 구성 요소.

Engine은 실행을 디스패치하고 예약하는 `platform-backend`와 `ingest-queue`에도 구성을 추가합니다.

### 사전 준비 사항

1. **샌드박스 활성화하기**

    KVM을 지원하는 노드 풀과 JuiceFS 스토리지를 포함해 [샌드박스 활성화하기](https://docs.langchain.com/langsmith/enable-self-hosted-sandboxes)를 먼저 완료하세요.

    Engine의 샌드박스는 하나의 워크스페이스에 연결됩니다. Engine을 사용하는 설치에는 [공유 조직](administration-overview.md#organizations)이 있어야 합니다. 설치에 공유 조직이 하나 있으면 조직에 워크스페이스가 여러 개 있더라도 LangSmith는 기본적으로 가장 오래된 활성 워크스페이스를 사용합니다. 대신 전용 워크스페이스를 사용하려면 워크스페이스를 만들고 `engine.sandboxTenantId`를 그 ID로 설정하세요. 설치에 공유 조직이 여러 개 있으면 LangSmith가 조직을 자동으로 선택하지 않으므로 `engine.sandboxTenantId`를 반드시 설정해야 합니다.

    !!! warning

        Engine 전용으로 예약된 워크스페이스를 사용하세요.

        - Engine은 자체 사용량을 LSU로 측정하므로 Engine의 샌드박스는 샌드박스 제품으로 청구되지 않습니다.
        - Engine의 샌드박스는 워크스페이스의 다른 샌드박스와 같은 동시 샌드박스, CPU, 메모리 할당량을 사용합니다. 워크스페이스가 한도에 가까우면 Engine 실행이 실패하거나 대화형 샌드박스에 남는 용량이 줄어들 수 있습니다.
        - Engine의 샌드박스는 해당 워크스페이스에 나열되며, 워크스페이스에 접근할 수 있는 누구나 중지할 수 있습니다.
        - 각 샌드박스는 에이전트가 생성한 코드를 실행합니다.
        - 저장소 자격 증명은 샌드박스 인증 프록시에 남아 있으며 샌드박스 안에서 실행되는 코드에는 제공되지 않습니다.

2. **라이선스 사용 권한 확인하기**

    Engine은 샌드박스와 마찬가지로 별도로 라이선스가 부여됩니다. 라이선스에 Engine 사용 권한이 있어야 합니다. LangSmith는 시작할 때와 그 이후 주기적으로 `https://beacon.langchain.com`에 대해 라이선스 키를 검증하므로, 주문서에 사용 권한이 추가되면 구성을 변경하지 않아도 적용됩니다.

3. **LangSmith Intelligence와 모델 제공자로의 이그레스 허용하기**

    Engine이 모델을 실행하는 방식에 맞게 `engine.intelligenceBaseUrl`을 설정하고, 클러스터에서 해당 URL로의 아웃바운드 HTTPS를 허용하세요.

    | **Engine이 모델을 실행하는 위치** | **`engine.intelligenceBaseUrl`** |
    | --- | --- |
    | LangSmith Intelligence | `https://beacon.aws.langchain.com/intelligence` |
    | 자체 모델 제공자 | `https://beacon.langchain.com/intelligence`(기본값) |
    | 자체 모델 제공자, 에어갭 | `""`([에어갭 설치](#air-gapped-installations) 참고) |

    AWS URL은 사용량도 기록하므로 두 옵션 중 어느 쪽을 사용하는 조직에서도 동작합니다. 기본 URL은 사용량만 기록합니다. 셀프 호스팅 LangSmith가 라이선스 확인과 청구 텔레메트리에 이미 사용하는 것과 같은 호스트이므로 새 이그레스 대상이 아니라 경로만 추가됩니다.

    차트 0.16에서는 `engine.intelligenceBaseUrl`에 기본값이 없고 Engine이 LangSmith Intelligence에서만 실행되므로 `https://beacon.aws.langchain.com/intelligence`로 설정하세요.

    Engine이 자체 모델 제공자에서 실행된다면 `standalone-insights` 파드에서 각 제공자의 API 엔드포인트로의 아웃바운드 HTTPS도 허용하세요. 이 트래픽을 사설 네트워크에 유지하려면 [제공자에 비공개로 연결하기](engine-self-hosted-model-providers.md#connect-to-your-providers-privately)를 참고하세요.

    일반 이그레스를 여는 대신 각 대상을 특정 허용 목록 항목으로 추가하세요. LangSmith Intelligence로 가는 트래픽을 사설 네트워크에 유지하려면 [AWS PrivateLink로 연결](engine-self-hosted-model-providers.md#connect-with-aws-privatelink)하세요. LangSmith Intelligence 요청은 LangSmith 라이선스 확인 중에 얻은 단기 라이선스 JWT를 사용합니다. Engine의 트래픽은 호스트를 공유하더라도 [이그레스 구성하기](self-host-egress.md)에서 설명하는 청구 및 운영 텔레메트리와 별개입니다.

4. **호스트 이름에 외부에서 연결할 수 있는지 확인하기**

    Engine의 샌드박스는 `langsmith` CLI로 LangSmith 설치를 호출하므로 샌드박스 네트워크에서 `config.hostname`에 연결할 수 있어야 합니다. Helm 유효성 검사는 `localhost`와 클러스터 내부 `*.svc` 주소를 거부합니다.

    [인그레스 설정하기](self-host-ingress.md)의 설명대로 TLS를 사용하는 인그레스를 통해 해당 호스트 이름을 제공하세요. Engine의 샌드박스 네트워크 정책은 LangSmith 호스트 이름, 구성된 GitHub 호스트, 공개 PyPI 및 npm 레지스트리에 대한 접근을 허용합니다. 샌드박스 외부의 프록시가 실행별 자격 증명을 주입하므로 샌드박스 안에서는 자격 증명을 읽을 수 없습니다.

    Engine은 코드 수정을 생성할 때 `pypi.org`, `files.pythonhosted.org`, `registry.npmjs.org`에서 의존성을 설치합니다. 레지스트리 호스트는 구성할 수 없으므로 Engine은 내부 PyPI나 npm 미러를 사용할 수 없으며, 네트워크가 공개 레지스트리를 차단하면 의존성 설치가 실패합니다. 샌드박스는 `proxy.golang.org` 같은 Go 모듈 프록시에 연결할 수 없으므로, Engine은 연결된 코드 저장소에 `vendor/` 디렉터리가 있으면 이를 사용합니다.

    GitHub 연결에는 GitHub 환경에 필요한 [아웃바운드 요청과 인바운드 웹훅](engine-self-hosted-github.md#allow-network-access)도 허용하세요. GitLab은 [셀프 호스팅 네트워크 접근](https://docs.langchain.com/langsmith/engine-repositories#self-hosted-network-access)을 참고하세요. 브라우저에서 LangSmith에 접근할 수 있다고 해서 GitHub의 웹훅이 연결되는 것은 아닙니다.

5. **Engine의 키 생성하기**

    Engine에는 자체 키 두 개가 필요합니다.

    - **암호화 키**(`engine_encryption_key`): LangSmith가 Engine에 전달하는, 단기 자격 증명이 담긴 실행 페이로드를 암호화하는 Fernet 키입니다.

        ```bash
        openssl rand -base64 32 | tr '+/' '-_'
        ```

    - **사용량 서명 시크릿**(`engine_usage_signing_secret`): Engine이 LangSmith로 보내는 사용량 보고에 서명합니다. 무작위 문자를 32자 이상 사용하세요.

        ```bash
        openssl rand -hex 32
        ```

    차트 0.16에서 Engine은 암호화 키만 사용합니다. 사용량 서명 시크릿은 차트 0.17에 새로 추가되었으며, 0.17 차트는 이 시크릿이 없는 Engine 설치를 거부합니다.

    차트를 설치하거나 업그레이드하기 전에 미리 정의한 Kubernetes Secret에 둘 다 저장하세요. [기존 시크릿 사용하기](self-host-using-an-existing-secret.md#parameters)를 참고하세요. Helm이 클러스터에서 기존 Secret을 읽을 수 있으면 차트는 두 키가 있는지 확인하고 누락된 키의 이름을 알려 줍니다. `helm template`과 GitOps 렌더링은 이 조회를 건너뛰므로 키가 있는지 별도로 확인하세요.

    암호화 키를 교체하려면 현재 값을 `engine_encryption_key_previous`로 복사하고 새 키를 `engine_encryption_key`로 설정하세요. 이전 키는 복호화에만 허용되므로 교체 직전에 암호화된 실행도 완료됩니다.

    사용량 서명 시크릿을 도입하거나 교체할 때는 새 Engine 작업을 일시 중지하고 실행 중인 스캔이 끝날 때까지 기다리세요. `platform-backend`, `ingest-queue`, 공유 Engine 및 Insights API 서버와 큐가 같은 서명 시크릿을 사용하도록 업데이트하세요. 네 구성 요소가 모두 정상 상태가 되면 Engine을 재개하고 [분석과 Engine 사용량을 확인](#verify-the-installation)하세요. 이전 암호화 키는 사용량 서명의 대체 수단이 되지 않습니다.

### Helm으로 활성화하기

[샌드박스 활성화하기](https://docs.langchain.com/langsmith/enable-self-hosted-sandboxes)의 전체 샌드박스 값과 함께 [`langsmith_config.yaml`](kubernetes.md#configure-your-helm-charts)에 다음을 추가하세요. 이 예제는 Engine 관련 값과 `sandboxes.enabled` 플래그만 보여 줍니다.

=== "Using Kubernetes secrets (recommended)"

    기존 Secret을 이름으로 참조하세요. 차트가 Secret에서 `engine_encryption_key`와 `engine_usage_signing_secret`을 읽습니다.

    ```yaml
    config:
      existingSecretName: "<your-secret-name>"
      # Must be reachable from the sandbox network.
      hostname: "https://langsmith.example.com"

    engine:
      enabled: true
      intelligenceBaseUrl: "https://beacon.aws.langchain.com/intelligence"

    sandboxes:
      enabled: true
    ```

=== "Using inline values"

    설정 파일에 Engine의 키를 직접 설정하세요.

    !!! warning

        이 방법은 실제 자격 증명을 설정 파일에 넣습니다. 버전 관리에 커밋하지 마세요. Kubernetes Secret을 사용하는 것이 좋습니다.

    ```yaml
    config:
      hostname: "https://langsmith.example.com"

    engine:
      enabled: true
      intelligenceBaseUrl: "https://beacon.aws.langchain.com/intelligence"
      encryptionKey: "<engine-encryption-key>"
      usageSigningSecret: "<engine-usage-signing-secret>"

    sandboxes:
      enabled: true
    ```

!!! note

    가장 오래된 활성 워크스페이스가 아닌 워크스페이스를 사용하거나 설치에 공유 조직이 여러 개 있다면, Engine의 샌드박스를 소유할 워크스페이스를 설정하세요.

```yaml
engine:
  sandboxTenantId: "<workspace-id>"
```

Engine 파드의 클라우드 ID로 Amazon Bedrock, Google Vertex AI, Azure AI Foundry에 인증하려면 [모델 제공자에 클라우드 ID 사용하기](engine-self-hosted-model-providers.md#use-cloud-identity-for-your-model-providers)의 값을 추가하세요.

!!! warning

    이전 Insights 이미지를 고정한 설치를 업그레이드할 때는 한 가지를 더 확인해야 합니다. 값에서 `images.engineInsightsAgentImage.repository`를 폐기된 `langsmith-clio` 이미지로 고정했다면 해당 고정을 제거하거나 업데이트하세요. Engine과 Insights는 이제 `langsmith-insights-engine`에서 실행되며 차트는 `langsmith-clio`를 거부합니다. 자세한 내용은 [LangSmith 설치용 이미지 미러링하기](self-host-mirroring-images.md#additional-images-for-engine)를 참고하세요.

업데이트된 차트를 적용하기 전에 유효성을 검사하세요.

```bash
helm template langsmith langchain/langsmith \
  --values langsmith_config.yaml \
  --version <version> \
  --namespace <namespace>
```

차트는 렌더링 시점에 Engine 값의 유효성을 검사하고 누락된 값의 이름을 알려 줍니다. 이 명령은 기존 Kubernetes Secret의 키를 확인하지 않으므로 차트를 적용하기 전에 직접 확인하세요.

업데이트된 차트를 적용합니다.

```bash
helm upgrade -i langsmith langchain/langsmith \
  --values langsmith_config.yaml \
  --version <version> \
  --namespace <namespace> \
  --wait
```

### 설치 확인하기

공유 Engine 및 Insights 배포가 실행 중인지 확인합니다.

```bash
kubectl get pods -n <namespace> | grep standalone-insights
```

API 서버와 큐 파드가 모두 `Running`이어야 합니다. 그런 다음 Engine 실행을 디스패치하는 `platform-backend`가 정상인지 확인합니다.

```bash
kubectl rollout status deployment/langsmith-platform-backend -n <namespace>
```

이후에도 LangSmith UI에 Engine이 나타나지 않는다면, 가장 흔한 원인은 Engine 사용 권한이 없는 라이선스와 [LangSmith에서 Engine 켜기](#turn-on-engine-in-langsmith)에서 설명하는 조직 수준 토글입니다.

LangSmith UI에서 [Engine을 활성화하고 구성](#turn-on-engine-in-langsmith)한 뒤 [선택한 각 제공자를 테스트](engine-self-hosted-model-providers.md)한 다음, Engine 분석을 시작하고 에이전트 환경에 결과가 나타나는지 확인하세요. 이렇게 하면 Engine, 샌드박스, 모델 제공자 또는 LangSmith Intelligence에 이르는 전체 경로를 확인할 수 있습니다. 파드가 실행 중인 것만으로는 이 경로가 확인되지 않습니다.

**Settings > Engine**에서 워크스페이스와 에이전트 환경별 총지출로 Engine 사용량을 확인하세요. 사용량 보고와 청구 업데이트는 비동기적이므로 지출이 분석 결과보다 늦게 나타날 수 있습니다. 에어갭 설치에서는 [사용량 내보내기](#air-gapped-installations)로 기록된 사용량을 확인하세요.

분석이 완료되지 않으면 Engine 파드가 실행 중인지, 샌드박스 워크스페이스에 사용 가능한 할당량이 있는지, 클러스터가 모델 제공자나 `engine.intelligenceBaseUrl`에 구성된 LangSmith Intelligence 게이트웨이 URL에 연결할 수 있는지 확인하세요.

### LangSmith에서 Engine 켜기

Helm에서 Engine을 활성화하면 기능을 사용할 수 있게 되지만 스캔이 시작되지는 않습니다. 차트 값을 활성화한 뒤 LangSmith에서 설정을 마치세요.

1. [Organization Admin](rbac.md#organization-admin)이 **Settings > Engine**에서 조직에 대해 Engine을 켭니다.
1. Organization Admin이 **Settings** > **Engine**의 **Engine Model Providers** 섹션에서 [Engine이 모델을 실행하는 방식을 선택](engine-self-hosted-model-providers.md#choose-model-providers)합니다. 제공자를 하나 이상 선택할 때까지 Engine은 실행을 시작하지 않습니다.
1. Workspace Admin이나 Workspace Editor, 또는 워크스페이스와 환경의 프로젝트에 대해 `issues:read`와 `issues:create`를 부여하는 사용자 지정 [역할](rbac.md)이 있는 사용자가 에이전트 환경에 대해 Engine을 켭니다. 자세한 내용은 [Engine 설정하기](https://docs.langchain.com/langsmith/engine-setup#turn-on-engine-on-self-hosted-langsmith-or-byoc)를 참고하세요.

소스 코드를 읽고 풀 리퀘스트를 열려면 Engine에 GitHub 또는 GitLab 연결도 필요합니다. GitHub에서는 운영자가 [GitHub App을 구성](engine-self-hosted-github.md)한 다음 워크스페이스 사용자가 [저장소를 연결](https://docs.langchain.com/langsmith/engine-repositories#connect-repositories)합니다. GitLab에서는 워크스페이스 관리자가 [GitLab을 연결](https://docs.langchain.com/langsmith/engine-repositories#connect-gitlab)합니다.

### Engine 비활성화하기

`engine.enabled`를 `false`로 설정하고 다시 적용하세요.

```yaml
engine:
  enabled: false
```

Engine이 실행 디스패치를 중지합니다. Insights가 같은 배포를 공유하므로 `insights.enabled`가 `true`이면 `standalone-insights` 파드는 계속 실행됩니다.

## 에어갭 설치

오프라인 라이선스를 사용하고 LangSmith Intelligence에 연결되지 않은 설치에서도 자체 모델 제공자로 Engine을 실행할 수 있습니다.

- `engine.intelligenceBaseUrl`을 `""`로 설정합니다.
- **Settings** > **Engine**의 **Engine Model Providers** 섹션에서 [자체 모델 제공자를 선택](engine-self-hosted-model-providers.md#choose-model-providers)합니다. LangSmith Intelligence는 사용할 수 없습니다.
- `standalone-insights` 파드에서 모델 제공자로의 아웃바운드 HTTPS를 허용하거나, 모델 제공자로 가는 자체 네트워크 경로로 라우팅합니다.

Engine은 사용량을 고객의 설치에 기록합니다. Organization Admin은 **Settings > Organization > Usage Export**에서 나머지 사용량과 함께 이를 다운로드하고, 계약에 명시된 일정에 따라 LangChain 계정 팀에 보냅니다.

에어갭 설치는 Engine 지출을 표시하지 않으며 `0` 이외의 지출 한도는 적용되지 않습니다. 조직이나 에이전트 환경에서 Engine을 일시 중지하려면 한도를 `0`으로 설정하세요.

## 함께 보기

- [LangSmith Engine](https://docs.langchain.com/langsmith/engine)
- [Engine 설정하기](https://docs.langchain.com/langsmith/engine-setup)
- [셀프 호스팅의 Engine용 모델 제공자 구성하기](engine-self-hosted-model-providers.md)
- [셀프 호스팅의 Engine용 GitHub 구성하기](engine-self-hosted-github.md)
- [Engine을 저장소에 연결하기](https://docs.langchain.com/langsmith/engine-repositories)
- [Engine 보안](https://docs.langchain.com/langsmith/engine-security)
- [Engine 알림](https://docs.langchain.com/langsmith/engine-notifications)
- [셀프 호스팅 및 BYOC LangSmith를 Slack에 연결하기](https://docs.langchain.com/langsmith/self-host-slack)
- [추가 LangSmith 기능 활성화하기](https://docs.langchain.com/langsmith/self-host-additional-features)
