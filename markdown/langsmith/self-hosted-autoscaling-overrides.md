<!-- 원문: https://docs.langchain.com/langsmith/self-hosted-autoscaling-overrides | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Agent Server 자동 확장 사용자 지정하기

셀프 호스팅 LangSmith에서 자동 확장 재정의를 활성화합니다. Agent Server 배포마다 CPU 목표, CPU 한도, 확장 및 축소 규칙을 설정합니다.

자동 확장 재정의는 [Agent Server 호스팅](enable-self-hosted-agent-server.md)을 사용하는 [셀프 호스팅](self-hosted.md) LangSmith에서 개별 Agent Server 배포의 확장 방식을 변경합니다. 배포마다 CPU 목표를 변경하고, CPU 기반 확장이나 CPU 한도를 끄고, API 서버와 큐 워커가 얼마나 빨리 확장하고 축소하는지 제어하는 HorizontalPodAutoscaler(HPA) 규칙을 설정할 수 있습니다. 관리자가 이 기능을 활성화하면 배포를 만들거나 편집하는 사용자가 UI 또는 컨트롤 플레인 API로 재정의를 설정합니다. 재정의가 없는 배포는 오퍼레이터 기본값을 사용합니다.

!!! note

    자동 확장 재정의는 [LangSmith Cloud](https://docs.langchain.com/langsmith/cloud), [Hybrid](https://docs.langchain.com/langsmith/hybrid), [BYOC](https://docs.langchain.com/langsmith/byoc)에서 사용할 수 없습니다.

    이 설정은 자동 확장 동작을 변경하지 않고 CPU와 메모리 크기 상한을 높이는 `uncappedResourcesEnabled`와 별개입니다.

!!! tip

    재정의가 꺼져 있으면 오퍼레이터가 내장 CPU 목표(기본적으로 CPU 한도의 50%)를 사용합니다. [데이터 플레인 자동 확장](data-plane.md#autoscaling)을 참고하세요. 재정의가 켜져 있으면 이 페이지의 필드가 그 기본값을 대체합니다.

## 요구 사항

자동 확장 재정의에는 Agent Server 호스팅(`config.deployment.enabled: true`)과 다음 최소 버전이 필요합니다.

| 구성 요소 | 최소 버전 |
| :--- | :--- |
| LangSmith Helm 차트(`langsmith`) | 0.18.0 이상. v0.18 미리 보기 릴리스의 경우 0.18.0-rc.43 이상. 이 차트에는 오퍼레이터 0.1.64 이상이 포함됩니다. |
| `langgraph-dataplane` Helm 차트([추가 데이터 플레인](#additional-data-planes)만 해당) | 0.2.27 이상, 리스너 이미지는 0.18.14rc1 이상으로 설정. |

Helm 차트 버전 0.17 이하에는 이 기능이 포함되지 않습니다.

## 기능 활성화하기

자동 확장 재정의는 기본적으로 꺼져 있습니다. 컨트롤 플레인 Helm 릴리스에서만 플래그를 활성화하세요.

```yaml
config:
  deployment:
    enabled: true
    scalingOverridesEnabled: true
```

이렇게 하면 `host-backend`와 다른 LangSmith 백엔드 서비스에 `ENABLE_LGP_SCALING_OVERRIDES=true`가 설정됩니다. `GET /api/v1/info`가 `instance_flags.lgp_scaling_overrides_enabled: true`를 반환하면 UI에 자동 확장 컨트롤이 표시됩니다.

### 권장 업그레이드 순서

플래그를 켜기 전에 구성 요소를 업그레이드하세요.

1. **플래그를 끈 상태로 차트 업그레이드하기**

    [요구 사항](#requirements)에 있는 버전으로 업그레이드하세요. `scalingOverridesEnabled: false`를 유지하세요.

2. **롤아웃 기다리기**

    CRD, 오퍼레이터, `host-backend`, 프런트엔드 롤아웃이 끝날 때까지 기다리세요.

3. **재정의 활성화하기**

    `scalingOverridesEnabled: true`를 설정하고 다시 업그레이드하세요.

CRD나 오퍼레이터가 컨트롤 플레인 API보다 뒤처지면 버전이 맞춰질 때까지 Kubernetes가 LangGraph 사용자 지정 리소스에서 새 필드를 제거하거나 오퍼레이터가 이를 무시합니다.

### 추가 데이터 플레인

`langgraph-dataplane` 차트로 [추가 데이터 플레인](enable-self-hosted-agent-server.md#configure-additional-data-planes)을 실행한다면 컨트롤 플레인에서만 플래그를 설정하세요. `langgraph-dataplane` 차트에는 이런 설정이 없습니다.

각 추가 데이터 플레인을 `langgraph-dataplane` 0.2.27 이상으로 업그레이드하고 리스너 이미지를 0.18.14rc1 이상으로 설정하세요. 차트 0.2.27부터 0.2.29까지는 기본 리스너가 0.16.36 또는 0.17.53이며, 이 버전은 재정의 필드를 무시합니다.

```yaml
# langgraph-dataplane values
images:
  listenerImage:
    tag: "0.18.14rc1" # or the application version of your control plane
```

자세한 내용은 [리스너 버전 요구 사항](https://docs.langchain.com/langsmith/self-hosted-platform-features#listener-version-requirements)을 참고하세요.

### 기능 비활성화하기

기능을 끄려면 컨트롤 플레인 Helm 릴리스에서 `scalingOverridesEnabled: false`를 설정하고 업그레이드하세요.

기존 리비전은 재정의를 유지합니다. 플래그를 끈 후에는 다음과 같습니다.

- **UI**: 자동 확장 컨트롤이 숨겨집니다. UI에서 저장하는 다음 리비전은 재정의를 제거하고 배포는 오퍼레이터 기본값으로 돌아갑니다.
- **컨트롤 플레인 API**: 재정의 값을 추가하거나 변경하는 요청은 `400`을 반환합니다. 거부되는 요청은 [API 동작](#api-behavior-and-example)을 참고하세요.

플래그가 아직 켜져 있을 때 재정의를 지우려면 UI에서 **Customize autoscaling**을 끄고 저장하세요. API에서는 여덟 개의 재정의 필드를 모두 `null`로 설정한 전체 `resource_spec`을 보내세요.

## UI에서 재정의 구성하기

배포나 새 리비전을 만들 때 자동 확장을 사용자 지정하려면 다음과 같이 하세요.

1. 컨테이너 리소스 섹션을 열고 **Autoscaling (optional)**으로 스크롤하세요.
1. **Customize autoscaling**을 켜세요.
1. **API server**와 **Queue** 탭을 모두 구성하세요.

    - **CPU**: **Scale on CPU**를 전환하고, (CPU 확장이 켜져 있으면) **CPU target**을 설정하고, **Set a CPU limit**를 전환하세요. **Set a CPU limit**를 끄면 위의 리소스 섹션에서 해당하는 CPU 한도 필드가 비활성화되고 지워집니다.
    - **Scale up**과 **Scale down**: **Stabilization window**, **When limits disagree**, 그리고 **Limits** 아래에 하나 이상의 행(**Unit**, **Amount**, **Time window**)을 설정하세요.

1. 선택적으로 **Fill empty fields with defaults**를 선택해 비어 있는 모든 필드를 오퍼레이터의 내장 기본값으로 채우세요(CPU 목표 `50%`, 확장은 `0`초, `Max`, `15`초마다 `100%`, 축소는 `900`초, `Min`, `120`초마다 `10%`).

**Customize autoscaling**이 켜져 있으면 제출하기 전에 두 탭의 모든 필수 필드를 채워야 합니다. 양식은 여덟 개의 재정의 필드를 모두 함께 보내거나, 사용자 지정이 꺼져 있으면 모두 생략합니다.

## 필드 레퍼런스

여덟 개의 확장 재정의 필드는 `source_config.resource_spec`(v2)과 `container_spec`(v1)에 있습니다.

| 필드 | 설명 |
| :--- | :--- |
| `cpu_scaling_enabled` / `queue_cpu_scaling_enabled` | 필수 불리언. `false`이면 해당 구성 요소의 CPU 트리거를 제거합니다. 다른 트리거가 없으면 오퍼레이터가 자동 확장기를 제거하고 구성된 최소/최대 확장 범위 안에서 현재 레플리카 수를 유지합니다. KEDA가 활성화된 큐에서는 큐 깊이 트리거가 활성 상태로 남습니다. |
| `cpu_target_percent` / `queue_cpu_target_percent` | `1`에서 `100` 사이의 정수. 해당하는 `*_cpu_scaling_enabled`가 `true`이면 필수이고, `false`이면 `null`이거나 생략해야 합니다. 한도가 설정된 경우 CPU 한도의 비율이고, 한도가 없으면 CPU 요청의 비율입니다. 오퍼레이터 기본값(`50%`, 또는 설정된 경우 `LS_AUTOSCALING_CPU_TARGET_PERCENT_OF_LIMIT`)을 재정의합니다. |
| `cpu_limit_enabled` / `queue_cpu_limit_enabled` | 필수 불리언. `false`이면 오퍼레이터가 해당 컨테이너의 `limits.cpu`를 생략하고 CPU 목표를 CPU 요청에 적용합니다. 해당하는 `cpu_limit` 또는 `queue_cpu_limit` 필드는 `null`이거나 생략해야 합니다. |
| `autoscaling_behavior` / `queue_autoscaling_behavior` | `scale_up`과 `scale_down` 규칙(`stabilization_window_seconds`, `select_policy`, `policies`에 하나 이상의 항목)이 모두 있는 필수 객체. 오퍼레이터의 기본 축소 동작과 오퍼레이터 전체에 적용되는 `--autoscaling-scale-down-stabilization-seconds` 플래그를 재정의합니다. |

큐 필드는 독립적이며 컨트롤 플레인 API에서 API 서버 값을 상속하지 않습니다. 양쪽을 명시적으로 설정하세요.

`autoscaling_behavior`와 `queue_autoscaling_behavior`의 유효성 검사 규칙은 다음과 같습니다.

- **`stabilization_window_seconds`**: `0`에서 `3600`(한 시간) 사이의 정수.
- **`select_policy`**: `"Max"`, `"Min"`, `"Disabled"` 중 하나.
- **`policies`**: 비어 있지 않은 정책 객체 리스트. 각 객체에는 `type`(`"Pods"` 또는 `"Percent"`), `value`(`1`~`1000`), `period_seconds`(`1`~`1800`)가 있습니다.
- **알 수 없는 키**: API가 거부합니다(Kubernetes HPA `tolerance` 포함).

## API 동작과 예제

[컨트롤 플레인 API](https://docs.langchain.com/langsmith/api-ref-control-plane)는 재정의 필드에 다음 규칙을 적용합니다.

- **전부 아니면 전무**: 재정의 필드 중 하나라도 null이 아닌 값으로 설정하면 [필드 레퍼런스](#field-reference)의 설명대로 여덟 개를 모두 설정하세요. 불완전한 요청은 누락되거나 유효하지 않은 필드 목록과 함께 `400`을 반환합니다.
- **기능 꺼짐**: `POST /v2/deployments`와 `POST /v2/deployments/{deployment_id}/revisions`는 null이 아닌 재정의 필드를 거부합니다. `PATCH /v2/deployments/{deployment_id}`는 저장된 값과 다른 재정의 값을 거부합니다. 둘 다 `400`(`Scaling overrides (...) are not enabled on this control plane`)을 반환합니다. `PATCH`는 저장된 값을 변경 없이 다시 보내거나, 여덟 개의 필드를 모두 `null`로 설정해 지울 수 있습니다.
- **`PATCH`는 전체 `resource_spec`을 대체합니다**: 생략한 필드는 Redis와 PostgreSQL 크기, `volumes`, `volume_mounts`, `sidecars`, `service_account_name`을 포함해 기본값으로 재설정됩니다. 자세한 내용은 [리소스 사양](https://docs.langchain.com/langsmith/api-ref-control-plane#resource-spec)을 참고하세요.

`PATCH`로 기존 배포에 재정의를 추가하려면 다음과 같이 하세요.

1. `GET /v2/deployments/{deployment_id}`를 호출하고 응답에서 `source_config.resource_spec`을 복사하세요.
1. 그 객체에 여덟 개의 재정의 필드를 추가하세요. 다른 모든 필드는 유지하세요.
1. 전체 객체를 `PATCH /v2/deployments/{deployment_id}`의 `source_config.resource_spec`으로 보내세요.

다음 예제는 전체 `resource_spec`이 아니라 여덟 개의 재정의 필드만 보여줍니다. API 서버의 CPU 목표를 80%로 설정하고 큐 워커의 CPU 확장과 CPU 한도를 끕니다. KEDA 큐 깊이 확장은 활성 상태로 유지됩니다. `queue_cpu_limit_enabled`가 `false`이므로 전체 `resource_spec`에서 `queue_cpu_limit`도 `null`로 설정하세요.

```json
{
  "cpu_scaling_enabled": true,
  "cpu_target_percent": 80,
  "cpu_limit_enabled": true,
  "autoscaling_behavior": {
    "scale_up": {
      "stabilization_window_seconds": 0,
      "select_policy": "Max",
      "policies": [
        { "type": "Percent", "value": 100, "period_seconds": 15 }
      ]
    },
    "scale_down": {
      "stabilization_window_seconds": 1800,
      "select_policy": "Min",
      "policies": [
        { "type": "Percent", "value": 10, "period_seconds": 120 }
      ]
    }
  },
  "queue_cpu_scaling_enabled": false,
  "queue_cpu_target_percent": null,
  "queue_cpu_limit_enabled": false,
  "queue_autoscaling_behavior": {
    "scale_up": {
      "stabilization_window_seconds": 0,
      "select_policy": "Max",
      "policies": [
        { "type": "Percent", "value": 100, "period_seconds": 15 }
      ]
    },
    "scale_down": {
      "stabilization_window_seconds": 300,
      "select_policy": "Min",
      "policies": [
        { "type": "Percent", "value": 10, "period_seconds": 120 }
      ]
    }
  }
}
```

## 클러스터 정책 확인하기

배포 네임스페이스의 Kubernetes 정책이 일부 재정의를 막을 수 있습니다. CPU 한도를 비활성화하기 전에, 또는 큐 워커의 CPU 확장을 끄고 큐 깊이 확장에만 의존하기 전에 정책을 확인하세요.

| 클러스터 정책 | 영향 |
| :--- | :--- |
| `limits.cpu`를 설정하는 `ResourceQuota` | Kubernetes가 CPU 한도가 없는 파드를 거부합니다(`must specify limits.cpu`). `cpu_limit_enabled` 또는 `queue_cpu_limit_enabled`를 `false`로 설정하면 새 파드가 차단되고 리비전이 `DEPLOYING` 또는 `QUEUED`에서 멈춥니다. |
| 기본 CPU 한도가 있는 `LimitRange` | 어드미션 단계에서 한도가 없는 모든 컨테이너에 네임스페이스 기본 한도를 추가합니다. `cpu_limit_enabled`가 `false`여도 컨테이너에 CPU 한도가 유지됩니다. |
| `keda` 네임스페이스를 차단하는 `NetworkPolicy` | KEDA가 큐 깊이를 읽기 위해 포트 `5432`에서 배포의 PostgreSQL에 연결할 수 없습니다. `ScaledObject`가 `KEDAScalerFailed`를 보고하고 큐 워커가 큐 깊이에 따른 확장을 중단합니다. API 서버 CPU 확장은 계속 동작합니다. 해결하려면 TCP 포트 `5432`에서 `keda` 네임스페이스의 인그레스를 허용하세요. |

[참조 Terraform 모듈](self-host-terraform.md)로 설치했다면 다음 정책을 확인하세요.

- **GCP**: `langsmith-default` NetworkPolicy는 LangSmith와 Envoy Gateway 네임스페이스의 트래픽만 허용하므로 KEDA를 차단합니다. 포트 `5432`에 `keda` 네임스페이스의 인그레스 규칙을 추가하세요.
- **Azure**: v0.17.54 이전 모듈은 CPU 한도를 설정하는 `ResourceQuota`와 기본 한도가 있는 `LimitRange`를 만듭니다. v0.17.59 이전 모듈은 KEDA가 포트 `5432`에 연결하는 것을 허용하지 않습니다. 모듈을 업그레이드하거나 클러스터에 같은 변경 사항을 적용하세요.

## 문제 해결

| 증상 | 가능성 높은 원인 |
| :--- | :--- |
| UI에 자동 확장 컨트롤이 없음 | `scalingOverridesEnabled`가 `false`이거나 설치가 LangSmith Cloud, Hybrid, BYOC입니다. 리비전 모달을 열기 전에 `/api/v1/info`가 로드될 때까지 기다리세요. |
| 저장할 때 `400` | 기능이 꺼져 있거나, 여덟 개의 재정의 필드가 모두 설정되지 않았거나, `cpu_limit_enabled`가 `false`인데 `cpu_limit`가 설정되었거나, `cpu_scaling_enabled`가 `false`인데 `cpu_target_percent`가 설정되었습니다. |
| 재정의가 저장되었지만 효과가 없음 | 오퍼레이터가 `0.1.64`보다 오래되었거나, LangGraph CRD가 오래되었거나, 데이터 플레인 리스너 이미지가 `0.18.14rc1`보다 오래되었습니다. |
| CPU 한도를 비활성화한 후 리비전이 끝나지 않음 | `limits.cpu`를 설정하는 네임스페이스 `ResourceQuota`가 파드 생성을 거부합니다. 배포 파드의 Kubernetes 이벤트를 확인하세요. [클러스터 정책 확인하기](#check-cluster-policies)를 참고하세요. |
| 큐 확장이 실패하거나 `ScaledObject`가 `KEDAScalerFailed`를 보고함 | KEDA가 포트 `5432`에서 PostgreSQL에 연결할 수 없으며, 보통 `NetworkPolicy` 때문입니다. [클러스터 정책 확인하기](#check-cluster-policies)를 참고하세요. |

## 확인하기

컨트롤 플레인 네임스페이스에서 다음 명령을 실행해 플래그가 활성 상태인지 확인하세요.

```bash
# Find the host-backend Deployment (usually <helm-release>-langsmith-host-backend)
kubectl get deploy -n <namespace> | grep host-backend

# Confirm the environment variable on the control plane
kubectl exec -n <namespace> deploy/<helm-release>-langsmith-host-backend -- printenv ENABLE_LGP_SCALING_OVERRIDES

# Confirm the flag the UI reads (/api/v1/info is unauthenticated unless FF_INFO_ENDPOINT_AUTH_REQUIRED is set)
curl -sS https://<host>/api/v1/info | jq '.instance_flags.lgp_scaling_overrides_enabled'
```

## 함께 보기

- [Agent Server 호스팅 활성화하기](enable-self-hosted-agent-server.md)
- [확장을 위한 Agent Server 구성하기](agent-server-scale.md)
- [셀프 호스팅 플랫폼 기능](https://docs.langchain.com/langsmith/self-hosted-platform-features)
- [컨트롤 플레인 API](https://docs.langchain.com/langsmith/api-ref-control-plane#resource-spec)
