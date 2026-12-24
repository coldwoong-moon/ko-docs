<!-- 원문: https://docs.langchain.com/langsmith/self-host-insights-chat | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 셀프 호스팅 LangSmith에서 Insights와 Engine chat 구성하기

셀프 호스팅 LangSmith에서 Insights와 Engine chat의 암호화 키와 모델 접근을 구성하거나, 두 기능 중 하나를 비활성화하거나, 레거시 구성을 업그레이드합니다.

[Insights](insights.md)는 트레이스를 분석합니다. [LangSmith 데이터에 대해 Engine에 질문](https://docs.langchain.com/langsmith/ask-engine)하려면 **Chat**을 선택하세요. 이전 버전에서는 이 기능을 LangSmith Chat 또는 Polly라고 불렀습니다.

Helm 차트 버전 0.15.1 이상은 기본 설치의 일부로 Insights와 Engine chat을 기본으로 활성화합니다. Sandboxes, Fleet, Agent Server 호스팅 같은 [추가 기능](https://docs.langchain.com/langsmith/self-host-additional-features)은 필요하지 않습니다.

!!! note

    0.15.1 이전 차트에서는 Insights와 Engine chat이 기본으로 활성화되지 않습니다. 고정한 차트가 지원하는 구성을 사용하거나, 이 가이드를 따르기 전에 업그레이드하세요.

각 기능에는 자체 Fernet 암호화 키와 모델 접근 권한이 필요합니다. [Kubernetes 설치 가이드](kubernetes.md)를 따랐다면 `langsmith_config.yaml`에 이미 키를 설정한 것입니다. [모델 접근 구성하기](#configure-model-access)로 계속하세요.

## Insights가 계속 실행되는지 확인하기

Insights가 트레이스를 분석하는 방식은 LangSmith 버전과 데이터 저장소에 따라 다릅니다.

- **v0.18 이상이고 모든 워크스페이스에 SmithDB 쿼리와 수집이 활성화된 경우**: [지속적 Insights](insights.md)가 새 트레이스가 도착하는 대로 분류합니다. LangSmith가 [SmithDB를 쿼리](https://docs.langchain.com/langsmith/self-host-smithdb-install#step-6-switch-queries-to-smithdb)하고 기존 배치 보고서의 일회성 마이그레이션을 마치면 자동으로 켜집니다. 구성은 필요하지 않습니다.
- **그 외의 경우**: Insights가 트레이스 샘플에 대해 한 번 또는 일정에 따라 [배치 보고서](insights-batch-reports.md)를 생성합니다.

ClickHouse 지원은 LangSmith v0.19에서 끝납니다. SmithDB가 활성화하는 다른 기능은 [SmithDB 기능 제공 여부](self-host-smithdb-features.md)를 참고하세요.

## 암호화 키 설정하기

기능마다 키를 하나씩 생성하려면 [키와 시크릿](kubernetes.md#keys-and-secrets)을 참고하세요. 암호화 키를 버전 관리에 커밋하지 마세요.

다음 두 가지 방법 중 하나로 키를 제공하세요.

- **인라인**: [최소 구성](kubernetes.md#configure-your-helm-charts)에서처럼 `langsmith_config.yaml`에 `insights.encryptionKey`와 `polly.encryptionKey`를 설정합니다.
- **기존 Secret**: [기존 LangSmith 앱 Secret](self-host-using-an-existing-secret.md#parameters)에 `insights_encryption_key`와 `polly_encryption_key`를 추가합니다. `config.existingSecretName`으로 이를 참조합니다.

Helm 구성을 적용합니다.

```bash
helm upgrade -i langsmith langchain/langsmith --values langsmith_config.yaml --version <version> -n <namespace> --wait --debug
```

## 모델 접근 구성하기 {#configure-model-access}

Insights와 Engine chat은 LangSmith Cloud LSU가 아니라 자체 [제공자 자격 증명과 모델 구성](https://docs.langchain.com/langsmith/model-configurations)으로 모델을 호출합니다. GKE에서 키 없이 Vertex AI를 사용하려면 [GKE 워크로드 ID 구성하기](self-host-gke-vertex-ai-workload-identity.md)를 참고하세요.

<a id="disable-insights-or-chat"></a>

<a id="disable-insights-or-ask-engine"></a>

## Insights 또는 Engine chat 비활성화하기

설치에 필요하지 않은 기능은 비활성화하세요. [`langsmith_config.yaml`](kubernetes.md#configure-your-helm-charts)에서 해당 최상위 플래그를 `false`로 설정하세요. 비활성화한 기능에는 암호화 키가 필요하지 않습니다.

```yaml
insights:
  enabled: false

polly:
  enabled: false
```

Helm 구성을 적용합니다.

```bash
helm upgrade -i langsmith langchain/langsmith --values langsmith_config.yaml --version <version> -n <namespace> --wait --debug
```

Insights를 비활성화해도 `engine.enabled`가 `true`이면 Engine이 비활성화되거나 공유 디플로이먼트가 제거되지 않습니다.

## 기존 구성 업그레이드하기

이 절은 이전 차트 버전에서 업그레이드하는 설치에만 적용됩니다.

현재 차트는 레거시 `config.insights`, `config.polly`, `backend.agentBootstrap` 설정을 거부합니다. 이러한 설정은 `false`로 설정하지 말고 제거하세요. 레거시 배포 마이그레이션 안내가 필요하면 [지원 포털](https://support.langchain.com)로 기술 지원에 문의하세요.

차트 0.16.0부터 Insights와 Engine은 `langsmith-insights-engine` 이미지와 디플로이먼트를 공유합니다. 이로 인해 Engine이 활성화되지는 않습니다. 레거시 `insights.apiServer`, `insights.queue`, `insights.postgres`, `insights.redis`, `insights.namePrefix` 값을 `engineInsightsAgent`로 옮기세요. `insights.enabled`와 `insights.encryptionKey`는 `insights` 아래에 그대로 두세요.

더 이상 사용되지 않는 `langsmith-clio` 이미지를 고정했다면 업그레이드하기 전에 그 고정을 제거하거나 업데이트하세요. 비공개 레지스트리에는 `langsmith-insights-engine`을 미러링하세요. [이미지 미러링](https://docs.langchain.com/langsmith/self-host-mirroring-images#additional-images-for-engine)을 참고하세요.

일반적인 업그레이드 절차는 [설치 업그레이드하기](self-host-upgrades.md)를 참고하세요.

## 함께 보기

- [Kubernetes에 LangSmith 셀프 호스팅하기](kubernetes.md)
- [모델 접근 구성하기](https://docs.langchain.com/langsmith/model-configurations)
- [셀프 호스팅 추가 기능 구성하기](https://docs.langchain.com/langsmith/self-host-additional-features)
