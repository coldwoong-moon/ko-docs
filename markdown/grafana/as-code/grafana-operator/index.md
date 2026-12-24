<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/grafana-operator/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana Operator와 Grafana Crossplane 프로바이더

## Grafana Operator

!!! important

    Grafana Operator는 커뮤니티 프로젝트이며 Grafana에서 상업적으로 지원하지 않습니다.

    이 문서에는 Grafana Operator에 대한 최신 정보가 포함되어 있지 않을 수 있습니다. 가장 최신 정보는 GitHub의 [Grafana Operator](https://grafana.github.io/grafana-operator/)를 참고하세요.

Grafana Operator는 Kubernetes 환경에서 Grafana 인스턴스와 그 리소스를 관리하도록 만들어진 Kubernetes 오퍼레이터입니다. Grafana Operator는 Kubernetes 사용자 지정 리소스와 Grafana 인스턴스의 실제 리소스를 자동으로 동기화하며, Kubernetes 또는 OpenShift에서 로컬 Grafana 인스턴스, 대시보드, 데이터 소스를 설치하고 관리할 수 있게 해 줍니다.

Grafana Operator는 Kubernetes에서 Grafana와 그 리소스를 운영하는 여러 측면을 단순화하지만, 현재 지원은 주로 대시보드, 폴더, 알림, 데이터 소스 관리에 집중되어 있습니다. 지원되는 리소스의 전체 목록은 공식 문서의 [Operator 리소스](https://grafana.github.io/grafana-operator/docs/examples/)를 참고하세요.

### Grafana Operator 설치하기

Kubernetes 클러스터에 Grafana Operator를 설치하려면 터미널에서 다음 명령을 실행합니다.

```
helm repo add grafana https://grafana.github.io/helm-charts
helm upgrade -i grafana-operator grafana/grafana-operator
```

다른 설치 방법은 [Grafana Operator 설치](https://grafana.github.io/grafana-operator/docs/installation/) 문서를 참고하세요.

### Grafana Operator 사용하기

다음 가이드에 따라 Grafana Operator로 Grafana 인스턴스를 관리하세요.

- [Grafana Operator로 데이터 소스와 폴더가 있는 대시보드 관리하기](operator-dashboards-folders-datasources.md)는 Grafana Operator를 사용하여 폴더, 데이터 소스, 대시보드를 추가하는 방법을 설명합니다.
- [ArgoCD를 사용하는 GitOps로 대시보드 관리하기](manage-dashboards-argocd.md)는 ArgoCD와 Grafana Operator를 사용하여 대시보드를 생성하고 관리하는 방법을 설명합니다.

## Grafana Crossplane 프로바이더

!!! note

    이 문서에는 Crossplane 프로바이더에 대한 최신 정보가 포함되어 있지 않을 수 있습니다. 가장 최신 정보는 GitHub의 [Grafana Crossplane 프로바이더](https://github.com/grafana/crossplane-provider-grafana)를 참고하세요.

    Crossplane 프로바이더는 실험 단계에 있습니다. [Grafana Labs의 릴리스 수명 주기](https://grafana.com/docs/release-life-cycle/)를 참고하세요.

Grafana Crossplane 프로바이더는 Terrajet을 사용하여 만들어졌으며 Grafana Terraform 프로바이더가 지원하는 모든 리소스를 지원합니다. 이를 통해 Grafana 리소스를 Kubernetes 매니페스트로 정의할 수 있으며, ArgoCD 같은 도구를 사용하여 Kubernetes 매니페스트를 중심으로 GitOps 파이프라인을 구축하는 사용자에게도 도움이 됩니다.

### 시작하기 전에

Grafana Crossplane 프로바이더는 Kubernetes 안에서, 그리고 GitOps 파이프라인을 위한 Kubernetes 매니페스트로 Grafana 리소스를 관리하려는 기존 Crossplane 사용자를 위한 것입니다. Crossplane 프로바이더를 사용하려면 Crossplane CLI가 있어야 하고 Kubernetes 클러스터에 Crossplane이 설치되어 있어야 합니다.

### Grafana Crossplane 프로바이더 설치하기

Grafana Crossplane 프로바이더를 시작하려면 Kubernetes 클러스터에 Crossplane을 설치하고 다음 명령으로 프로바이더를 설치합니다.

```shell
kubectl crossplane install provider grafana/crossplane-provider-grafana:v2.18.0
```

프로바이더를 설치하는 동안 Terraform 프로바이더가 지원하는 모든 리소스의 CRD가 클러스터에 추가되므로, 사용자는 Grafana 리소스를 Kubernetes 사용자 지정 리소스로 정의하기 시작할 수 있습니다. Crossplane 프로바이더는 사용자 지정 리소스 정의에 정의된 내용이 Grafana UI에 보이는 내용과 같도록 보장합니다. UI에서 직접 변경하면 프로바이더가 다시 동기화할 때 변경 사항이 폐기됩니다. 이를 통해 클러스터에서 코드로 정의된 내용이 Grafana 리소스의 단일 정보 출처가 되도록 보장할 수 있습니다.

자세한 내용은 [Grafana Crossplane 프로바이더](https://github.com/grafana/crossplane-provider-grafana) 저장소의 examples 폴더를 참고하세요.
