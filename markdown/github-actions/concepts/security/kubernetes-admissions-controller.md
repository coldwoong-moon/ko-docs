<!-- 원문: https://docs.github.com/en/actions/concepts/security/kubernetes-admissions-controller | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Kubernetes 어드미션 컨트롤러

어드미션 컨트롤러를 사용해 Kubernetes 클러스터에서 아티팩트 증명을 적용하는 방법을 이해합니다.

## Kubernetes 어드미션 컨트롤러 소개

[아티팩트 증명](../../how-tos/secure-your-work/use-artifact-attestations/use-artifact-attestations.md)을 사용하면 빌드하는 소프트웨어에 대해 위조할 수 없는 출처 및 무결성 보장을 만들 수 있습니다. 그러면 소프트웨어를 사용하는 사람들이 소프트웨어가 어디에서 어떻게 빌드되었는지 검증할 수 있습니다.

Kubernetes 어드미션 컨트롤러는 Kubernetes API 서버의 동작을 통제하는 플러그인입니다. 흔히 Kubernetes 클러스터에 보안 정책과 모범 사례를 적용하는 데 사용합니다.

오픈 소스 [Sigstore Policy Controller](https://docs.sigstore.dev/policy-controller/overview/) 프로젝트를 사용하면 아티팩트 증명을 적용할 수 있는 어드미션 컨트롤러를 Kubernetes 클러스터에 추가할 수 있습니다. 이렇게 하면 유효한 증명이 있는 아티팩트만 배포되게 할 수 있습니다.

[컨트롤러를 설치](../../how-tos/secure-your-work/use-artifact-attestations/enforce-artifact-attestations.md)할 수 있도록 [두 가지 Helm 차트](https://github.com/github/artifact-attestations-helm-charts)를 제공합니다. 하나는 Sigstore Policy Controller를 배포하는 차트이고, 다른 하나는 GitHub 신뢰 루트와 기본 정책을 로드하는 차트입니다.

### 이미지 검증 소개

Policy Controller를 설치하면 모든 이미지 풀 요청을 가로채 이미지의 증명을 검증합니다. 증명은 [Sigstore Bundle](https://docs.sigstore.dev/about/bundle/)이 들어 있는 [OCI 첨부 아티팩트](https://oras.land/docs/concepts/reftypes/)로 이미지 레지스트리에 저장되어 있어야 합니다. 이 번들에는 증명과, 증명을 검증하는 데 사용하는 암호화 자료(예: 인증서와 서명)가 들어 있습니다. 그런 다음 이미지가 지정된 빌드 출처로 빌드되었고 클러스터 관리자가 활성화한 정책과 일치하는지 확인하는 검증 과정이 수행됩니다.

이미지를 검증할 수 있으려면 레지스트리에 유효한 출처 증명이 있어야 하며, `actions/attest` 액션에서 `push-to-registry: true` 속성을 활성화하면 됩니다. 컨테이너 이미지의 증명을 생성하는 방법에 대한 자세한 내용은 [컨테이너 이미지의 빌드 출처 생성하기](../../how-tos/secure-your-work/use-artifact-attestations/use-artifact-attestations.md)를 참고하세요.

### 신뢰 루트와 정책 소개

Sigstore Policy Controller는 주로 사용자 지정 리소스 `TrustRoot`와 `ClusterImagePolicy`로 표현되는 신뢰 루트와 정책으로 구성합니다. `TrustRoot`는 증명을 검증하는 데 사용하는 공개 키 자료의 신뢰할 수 있는 배포 채널을 나타냅니다. `ClusterImagePolicy`는 이미지에 증명을 적용하는 정책을 나타냅니다.

`TrustRoot`에는 [TUF](https://theupdateframework.io/) 리포지토리 루트도 포함할 수 있어, 클러스터가 신뢰할 수 있는 공개 키 자료의 업데이트를 지속적으로 안전하게 받을 수 있습니다. 지정하지 않으면 `ClusterImagePolicy`는 기본적으로 오픈 소스 Sigstore Public Good Instance의 키 자료를 사용합니다. 비공개 리포지토리에 대해 생성된 증명을 검증할 때는 `ClusterImagePolicy`가 GitHub `TrustRoot`를 참조해야 합니다.

## 다음 단계

어드미션 컨트롤러를 사용할 준비가 되면 [Kubernetes 어드미션 컨트롤러로 아티팩트 증명 적용하기](../../how-tos/secure-your-work/use-artifact-attestations/enforce-artifact-attestations.md)를 참고하세요.
