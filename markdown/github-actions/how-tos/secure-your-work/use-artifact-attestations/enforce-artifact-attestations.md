<!-- 원문: https://docs.github.com/en/actions/how-tos/secure-your-work/use-artifact-attestations/enforce-artifact-attestations | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Kubernetes 어드미션 컨트롤러로 아티팩트 증명 적용하기

어드미션 컨트롤러를 사용해 Kubernetes 클러스터에서 아티팩트 증명을 강제합니다.

!!! note "Note"

    계속하기 전에 [컨테이너 이미지의 빌드 출처 생성하기](use-artifact-attestations.md#generating-build-provenance-for-container-images)에 설명된 대로 [`attest` 액션](https://github.com/actions/attest)의 `push-to-registry` 속성을 설정하는 것을 포함해 컨테이너 이미지의 빌드 출처를 활성화했는지 확인하세요. 이는 Policy Controller가 증명을 검증하는 데 필요합니다.

## Kubernetes 어드미션 컨트롤러 시작하기

GitHub 아티팩트 증명을 강제하는 어드미션 컨트롤러를 설정하려면 다음을 수행해야 합니다.

1. [Sigstore Policy Controller를 배포합니다](#deploy-the-sigstore-policy-controller).
1. [클러스터에 GitHub `TrustRoot`와 `ClusterImagePolicy`를 추가합니다](#add-the-github-trustroot-and-a-clusterimagepolicy).
1. [네임스페이스에서 정책을 활성화합니다](#enable-the-policy-in-your-namespace).

### Sigstore Policy Controller 배포하기

Sigstore Policy Controller는 패키징되어 [Helm 차트](https://github.com/sigstore/helm-charts)로 제공됩니다. 시작하기 전에 다음 사전 요구 사항을 갖추었는지 확인하세요.

- 버전 1.27 이상의 Kubernetes 클러스터
- [Helm](https://helm.sh/docs/intro/install/) 3.0 이상
- [kubectl](https://kubernetes.io/docs/tasks/tools/)

먼저 Sigstore Policy Controller를 배포하는 Helm 차트를 설치합니다.

```bash
helm upgrade policy-controller --install --atomic \
  --create-namespace --namespace artifact-attestations \
  oci://ghcr.io/sigstore/helm-charts/policy-controller \
  --version 0.10.5
```

그러면 Policy Controller가 `artifact-attestations` 네임스페이스에 설치됩니다. 이 시점에는 구성된 정책이 없으므로 어떤 증명도 강제하지 않습니다.

### GitHub `TrustRoot`와 `ClusterImagePolicy` 추가하기

Policy Controller를 배포했으면 클러스터에 GitHub `TrustRoot`와 `ClusterImagePolicy`를 추가해야 합니다. GitHub가 제공하는 Helm 차트를 사용해 추가합니다. `MY-ORGANIZATION`을 GitHub 조직의 이름(예: `github` 또는 `octocat-inc`)으로 바꾸세요.

```bash
helm upgrade trust-policies --install --atomic \
 --namespace artifact-attestations \
 oci://ghcr.io/github/artifact-attestations-helm-charts/trust-policies \
 --version v0.7.0 \
 --set policy.enabled=true \
 --set policy.organization=MY-ORGANIZATION
```

이제 GitHub 신뢰 루트와 아티팩트 증명 정책을 클러스터에 설치했습니다. 이 정책은 GitHub 조직 안에서 만들어지지 않은 아티팩트를 거부합니다.

### 네임스페이스에서 정책 활성화하기

!!! warning "Warning"

    이 정책은 적용할 네임스페이스를 지정하기 전까지 강제되지 않습니다.

클러스터의 각 네임스페이스는 독립적으로 정책을 강제할 수 있습니다. 네임스페이스에서 강제를 활성화하려면 네임스페이스에 다음 레이블을 추가합니다.

```yaml
metadata:
  labels:
    policy.sigstore.dev/include: "true"
```

레이블을 추가하면 네임스페이스에서 GitHub 아티팩트 증명 정책이 강제됩니다.

또는 다음을 실행해도 됩니다.

```bash
kubectl label namespace MY-NAMESPACE policy.sigstore.dev/include=true
```

### 이미지 일치시키기

기본적으로 `trust-policies` Helm 차트로 설치된 정책은 모든 이미지를 클러스터에 받아들이기 전에 증명을 검증합니다. 일부 이미지에만 증명을 강제하려면 Helm 값 `policy.images`와 `policy.exemptImages`를 사용해 일치시킬 이미지 목록을 지정할 수 있습니다. 이 값들은 이미지 이름과 일치하는 글롭 패턴의 목록으로 설정할 수 있습니다. 글롭 구문은 Go의 [filepath](https://pkg.go.dev/path/filepath#Match) 의미 체계를 사용하며, 슬래시를 포함한 모든 문자 시퀀스와 일치하는 `**`가 추가되어 있습니다.

예를 들어 `ghcr.io/MY-ORGANIZATION/*` 패턴과 일치하는 이미지에는 증명을 강제하고 유효한 증명 없이도 `busybox`를 받아들이려면 다음을 실행할 수 있습니다.

```bash
helm upgrade trust-policies --install --atomic \
 --namespace artifact-attestations \
 oci://ghcr.io/github/artifact-attestations-helm-charts/trust-policies \
 --version v0.7.0 \
 --set policy.enabled=true \
 --set policy.organization=MY-ORGANIZATION \
 --set-json 'policy.exemptImages=["index.docker.io/library/busybox**"]' \
 --set-json 'policy.images=["ghcr.io/MY-ORGANIZATION/**"]'
```

이미지가 Docker Hub에서 온 것이더라도 모든 패턴은 정규화된 전체 이름을 사용해야 합니다. 이 예제에서 `busybox` 이미지를 제외하려면 도메인과 모든 이미지 버전에 일치하는 이중 별표 글롭을 포함한 전체 이름 `index.docker.io/library/busybox**`를 제공해야 합니다.

받아들이려는 모든 이미지는 *반드시* `policy.images` 목록에 일치하는 글롭 패턴이 있어야 합니다. 이미지가 어떤 패턴과도 일치하지 않으면 거부됩니다. 또한 이미지가 `policy.images`와 `policy.exemptImages`에 모두 일치하면 거부됩니다.

### 고급 사용법

Helm 차트로 구성할 수 있는 전체 옵션을 보려면 다음 명령 중 하나를 실행하면 됩니다.
Policy Controller 옵션은 다음과 같습니다.

```bash
helm show values oci://ghcr.io/sigstore/helm-charts/policy-controller --version 0.10.5
```

신뢰 정책 옵션은 다음과 같습니다.

```bash
helm show values oci://ghcr.io/github/artifact-attestations-helm-charts/trust-policies --version v0.7.0
```

Sigstore Policy Controller에 대한 자세한 내용은 [Sigstore Policy Controller 문서](https://docs.sigstore.dev/policy-controller/overview/)를 참고하세요.
