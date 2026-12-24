<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/grafana-operator/manage-dashboards-argocd/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# ArgoCD를 사용하는 GitOps로 Grafana 대시보드 관리하기

이 가이드는 ArgoCD로 지속적 배포 파이프라인을 설정하여 Grafana 대시보드를 Git 저장소와 동기화하는 방법을 보여 줍니다. Grafana Operator가 제공하는 Grafana Dashboard 사용자 지정 리소스를 사용하여 대시보드 설정을 선언적으로 관리합니다.

## 사전 요구 사항

시작하기 전에 다음을 갖추었는지 확인하세요.

- 기존 Grafana Cloud 스택
- Grafana Operator가 설치된 Kubernetes 클러스터([Grafana Operator 설치](https://grafana.com/docs/grafana-cloud/as-code/grafana-operator/#installing-the-grafana-operator) 참고)
- Kubernetes 클러스터에 설치된 ArgoCD. [ArgoCD 설치 가이드](https://argo-cd.readthedocs.io/en/stable/getting_started/)를 참고하세요.
- 대시보드 설정을 저장할 Git 저장소

## Git 저장소 설정하기

저장소에 Grafana와 대시보드 설정을 정리할 디렉터리 구조를 생성합니다. 이 튜토리얼에서는 `grafana`라는 폴더를 생성합니다.

## Grafana Operator 설정하기

Grafana Operator를 사용하면 Grafana 사용자 지정 리소스(CR)로 Grafana 인스턴스에 인증할 수 있습니다.

### Grafana API 토큰 시크릿 생성하기

Grafana API 토큰을 시크릿에 저장합니다. Git 저장소의 `grafana` 폴더에 `grafana-token.yml` 파일을 생성합니다.

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: grafana-cloud-credentials
  namespace: '<GRAFANA_OPERATOR_NAMESPACE>'
stringData:
  GRAFANA_CLOUD_INSTANCE_TOKEN: '<GRAFANA_API_KEY>'
type: Opaque
```

자리 표시자를 자신의 값으로 바꿉니다.

- _`<GRAFANA_API_KEY>`_: Grafana 인스턴스의 API 키입니다. API 키를 생성하려면 [Grafana API 키 문서](../../administration/service-accounts/migrate-api-keys.md)를 참고하세요.
- _`<GRAFANA_OPERATOR_NAMESPACE>`_: Kubernetes 클러스터에서 `grafana-operator`가 배포된 네임스페이스입니다.

### Grafana 사용자 지정 리소스 설정하기

Grafana Cloud 인스턴스에 대한 연결을 설정합니다. Git 저장소의 `grafana` 폴더에 `grafana-cloud.yml` 파일을 생성합니다.

```yaml
apiVersion: grafana.integreatly.org/v1beta1
kind: Grafana
metadata:
  name: '<GRAFANA_CLOUD_STACK_NAME>'
  namespace: '<GRAFANA_OPERATOR_NAMESPACE>'
  labels:
    dashboards: '<GRAFANA_CLOUD_STACK_NAME>'
spec:
  external:
    url: https://<GRAFANA_CLOUD_STACK_NAME>.grafana.net/
    apiKey:
      name: grafana-cloud-credentials
      key: GRAFANA_CLOUD_INSTANCE_TOKEN
```

자리 표시자를 자신의 값으로 바꿉니다.

- _`<GRAFANA_CLOUD_STACK_NAME>`_: Grafana Cloud 스택의 이름입니다.
- _`<GRAFANA_OPERATOR_NAMESPACE>`_: Kubernetes 클러스터에서 `grafana-operator`가 배포된 네임스페이스입니다.

## Git 저장소에 대시보드 추가하기

`grafana` 디렉터리에 `dashboards`라는 하위 폴더를 생성합니다.

이 가이드는 세 개의 별도 대시보드를 생성하는 방법을 보여 줍니다. 모든 대시보드 설정에서 자리 표시자를 자신의 값으로 바꿉니다.

- _`<GRAFANA_CLOUD_STACK_NAME>`_: Grafana Cloud 스택의 이름입니다.
- _`<GRAFANA_OPERATOR_NAMESPACE>`_: Kubernetes 클러스터에서 `grafana-operator`가 배포된 네임스페이스입니다.

### 간단한 대시보드 생성하기

`dashboards` 폴더 아래에 `simple-dashboard.yaml` 파일을 생성합니다.

```yaml
apiVersion: grafana.integreatly.org/v1beta1
kind: GrafanaDashboard
metadata:
  name: grafanadashboard-sample
  namespace: '<GRAFANA_OPERATOR_NAMESPACE>'
spec:
  resyncPeriod: 30s
  instanceSelector:
    matchLabels:
      dashboards: '<GRAFANA_CLOUD_STACK_NAME>'
  json: >
    {
    "id": null,
    "title": "Simple Dashboard",
    "tags": [],
    "style": "dark",
    "timezone": "browser",
    "editable": true,
    "hideControls": false,
    "graphTooltip": 1,
    "panels": [],
    "time": {
        "from": "now-6h",
        "to": "now"
    },
    "timepicker": {
        "time_options": [],
        "refresh_intervals": []
    },
    "templating": {
        "list": []
    },
    "annotations": {
        "list": []
    },
    "refresh": "5s",
    "schemaVersion": 17,
    "version": 0,
    "links": []
    }
```

### ConfigMap에서 대시보드 생성하기

`dashboards` 폴더 아래에 `dashboard-from-cm.yaml` 파일을 생성합니다.

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: dashboard-definition
  namespace: <GRAFANA_OPERATOR_NAMESPACE>
data:
  json: >
    {
    "id": null,
    "title": "Simple Dashboard from ConfigMap",
    "tags": [],
    "style": "dark",
    "timezone": "browser",
    "editable": true,
    "hideControls": false,
    "graphTooltip": 1,
    "panels": [],
    "time": {
        "from": "now-6h",
        "to": "now"
    },
    "timepicker": {
        "time_options": [],
        "refresh_intervals": []
    },
    "templating": {
        "list": []
    },
    "annotations": {
        "list": []
    },
    "refresh": "5s",
    "schemaVersion": 17,
    "version": 0,
    "links": []
    }
---
apiVersion: grafana.integreatly.org/v1beta1
kind: GrafanaDashboard
metadata:
  name: grafanadashboard-from-configmap
  namespace: '<GRAFANA_OPERATOR_NAMESPACE>'
spec:
  instanceSelector:
    matchLabels:
      dashboards: '<GRAFANA_CLOUD_STACK_NAME>'
  configMapRef:
    name: dashboard-definition
    key: json
```

### Grafana.com에서 대시보드 생성하기

`dashboards` 폴더 아래에 `dashboard-from-id.yaml` 파일을 생성합니다.

```yaml
apiVersion: grafana.integreatly.org/v1beta1
kind: GrafanaDashboard
metadata:
  name: node-exporter-latest
  namespace: '<GRAFANA_OPERATOR_NAMESPACE>'
spec:
  instanceSelector:
    matchLabels:
      dashboards: '<GRAFANA_CLOUD_STACK_NAME>'
  grafanaCom:
    id: 1860
```

## Git 저장소를 동기화하도록 ArgoCD 설정하기

모든 변경 사항을 Git에 커밋한 후 ArgoCD 사용자 인터페이스에 로그인하거나 CLI를 사용합니다.

### ArgoCD 애플리케이션 생성하기

**UI 사용:**

1. **New App**으로 이동하여 Git 저장소 세부 정보와 `grafana` 폴더 경로로 양식을 작성합니다.
2. **Directory Recurse**를 활성화합니다.
3. 동기화 정책을 **Automatic**으로 설정합니다.

**CLI 사용:**

`argo-application.yaml`이라는 애플리케이션 매니페스트를 준비합니다.

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: Grafana
  namespace: '<ARGOCD_NAMESPACE>'
spec:
  destination:
    name: ''
    namespace: ''
    server: 'https://kubernetes.default.svc'
  source:
    path: '<PATH_TO_GRAFANA_FOLDER>'
    repoURL: '<GIT_REPO_URL>'
    targetRevision: HEAD
    directory:
      recurse: true
  sources: []
  project: default
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
    syncOptions:
      - CreateNamespace=true
    retry:
      limit: 2
    backoff:
      duration: 5s
      maxDuration: 3m0s
      factor: 2
```

자리 표시자를 자신의 값으로 바꿉니다.

- _`<GIT_REPO_URL>`_: Git 저장소의 URL입니다.
- _`<PATH_TO_GRAFANA_FOLDER>`_: 저장소의 `grafana` 폴더 경로입니다.
- _`<ARGOCD_NAMESPACE>`_: Kubernetes 클러스터에서 ArgoCD가 배포된 네임스페이스입니다.

ArgoCD에서 애플리케이션을 생성합니다.

```sh
kubectl apply -f argo-application.yaml
```

## ArgoCD에서 동기화 상태 확인하기

1. 새로 생성한 ArgoCD 애플리케이션을 모니터링하여 대시보드 설정이 성공적으로 동기화되는지 확인합니다.
2. ArgoCD 대시보드를 방문하여 동기화 상태를 확인합니다. 성공했다면 Grafana 대시보드가 Git 저장소의 설정에 맞게 최신 상태여야 합니다.

## 대시보드 업데이트하기

기존 대시보드를 업데이트하는 방법은 다음과 같습니다.

1. Git 저장소에서 대시보드 JSON 설정을 변경합니다.
2. 변경 사항을 커밋하고 푸시합니다.
3. ArgoCD가 업데이트를 감지하고 변경 사항을 사용자 지정 리소스에 동기화합니다.
4. 그러면 Grafana Operator가 변경 사항을 Grafana 인스턴스에 동기화합니다.

### 대시보드 업데이트 검증하기

Grafana 대시보드에 로그인하여 변경 사항이 적용되었는지 확인합니다. 대시보드 업데이트가 Grafana UI에 반영되어 있어야 합니다.

## 다음 단계

ArgoCD와 Grafana Operator를 사용하여 Grafana 대시보드를 관리하는 GitOps 워크플로를 성공적으로 설정했습니다. 이제 대시보드의 버전이 관리되고 환경 전반에 일관되게 배포할 수 있습니다. 이 방식은 관측 가능성 대시보드를 관리하고 운영을 확장하는 안정적이고 감사 가능한 방법을 제공합니다.

Grafana Operator로 Grafana를 관리하는 방법을 더 알아보려면 다음을 참고하세요.

- [Grafana Operator 문서](https://grafana.github.io/grafana-operator/docs/)
- [Grafana 대시보드 프로비저닝](../../administration/provisioning/index.md#dashboards)
- [ArgoCD 모범 사례](https://argo-cd.readthedocs.io/en/stable/user-guide/best_practices/)

### 추가 고려 사항

- ArgoCD로 Grafana Operator의 Helm 차트를 설치하여 GitOps로 구성을 관리할 수 있습니다.
- Grafana 폴더와 기타 리소스에도 비슷한 구성을 따를 수 있습니다.
