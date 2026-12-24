<!-- 원문: https://arize.com/docs/phoenix/self-hosting | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 셀프 호스팅

Phoenix 인스턴스를 셀프 호스팅하는 방법

Phoenix는 **무료로 셀프 호스팅**할 수 있으며 기능 제한이 없습니다. 데이터는 전적으로 자신의 인프라 안에 머무릅니다. Arize로 아무것도 전송되지 않으며 완전히 에어갭으로 운영할 수 있습니다.

- **[100% 무료](self-hosting/license.md)**

    라이선스 요금, 사용량 제한, 기능 제한이 없습니다

- **[완전한 개인정보 보호](self-hosting/security/privacy.md)**

    트레이스, 프롬프트, 데이터가 인프라 밖으로 나가지 않습니다

- **[모든 기능 제공](phoenix.md)**

    추적, 평가, 데이터셋, 실험, 프롬프트 관리

## 배포 방식 선택하기

- **[터미널](self-hosting/deployment-options/terminal.md)**

    CLI로 실행

- **[Docker](self-hosting/deployment-options/docker.md)**

    Docker 또는 Compose

- **[Kubernetes](self-hosting/deployment-options/kubernetes.md)**

    K8s에 배포

- **[Helm](self-hosting/deployment-options/kubernetes-helm.md)**

    Helm 차트

- **[AWS](self-hosting/deployment-options/aws-with-cloudformation.md)**

    CloudFormation

- **[Railway](self-hosting/deployment-options/railway.md)**

    원클릭 템플릿

- **[Render](self-hosting/deployment-options/render.md)**

    원클릭 블루프린트

- **[Google Cloud Run](self-hosting/deployment-options/google-cloud-run.md)**

    원클릭 배포

- **[Azure](self-hosting/deployment-options/azure.md)**

    원클릭 ARM 템플릿

!!! info

    Arize 지원이 포함된 온프레미스 또는 셀프 호스팅 엔터프라이즈 옵션은 [Arize AX](https://arize.com/docs/ax/selfhosting/info/on-premise-overview?utm_source=phoenix-docs&utm_medium=web&utm_campaign=px-to-ax&utm_content=self-hosting)를 참고하세요.

## 인스턴스 설정하기

- **[환경 변수](self-hosting/configuration.md#environment-variables)**

    포트, 저장소, 데이터베이스 연결

- **[인증](self-hosting/features/authentication.md)**

    OAuth2, LDAP, 로컬 계정

- **[접근 제어](settings/access-control-rbac.md)**

    역할 기반 권한

- **[데이터 보관](settings/data-retention.md)**

    트레이스 보관 정책

- **[샌드박스 백엔드](self-hosting/features/sandbox-runtimes.md)**

    컨테이너에 포함된 코드 실행 백엔드

- **[네트워크 보안](self-hosting/security/network-security.md)**

    아웃바운드 접근, SSRF 보호, CSRF

- **[개인정보 보호](self-hosting/security/privacy.md)**

    텔레메트리, 에어갭 배포

## 이미지

### Docker

[Docker Hub](https://hub.docker.com/r/arizephoenix/phoenix/tags)에서 제공됩니다.

| 태그 | 설명 |
| :-- | :---------- |
| `arizephoenix/phoenix:latest` | 최신 릴리스 버전이며 root 권한을 사용합니다. |
| `arizephoenix/phoenix:latest-nonroot` | 최신 릴리스 버전이며 nonroot 권한을 사용합니다. **사용하기 전에 이미지에 필요한 파일 시스템 권한이 있는지 확인하세요.** |
| `arizephoenix/phoenix:latest-debug` | 최신 릴리스 버전이며 디버그 기본 이미지를 사용합니다. |
| `arizephoenix/phoenix:version-X.X.X` | 고정된 릴리스 버전이며 root 권한을 사용합니다. |
| `arizephoenix/phoenix:version-X.X.X-nonroot` | 고정된 릴리스 버전이며 nonroot 권한을 사용합니다. |
| `arizephoenix/phoenix:version-X.X.X-debug` | 고정된 릴리스 버전이며 디버그 기본 이미지를 사용합니다. |

!!! warning

    프로덕션 배포에서는 특정 버전(예: `arizephoenix/phoenix:version-8.0.0`)으로 고정하세요.

### Helm

[Docker Hub](https://hub.docker.com/r/arizephoenix/phoenix-helm/tags)에서 제공됩니다.

| 차트 | 설명 |
| :-- | :---------- |
| `arizephoenix/phoenix-helm:X.X.X` | Kubernetes 배포용 Helm 차트입니다. 최신 Phoenix 릴리스를 기본값으로 하는 새 패치 버전이 정기적으로 게시됩니다. |

설치 방법은 [Helm 배포 안내](self-hosting/deployment-options/kubernetes-helm.md)를 참고하세요.

## 더 알아보기

- **[아키텍처](self-hosting/architecture.md)**

    저장소 옵션, 확장 패턴, 테넌시

- **[추적 시작하기](get-started/get-started-tracing.md)**

    첫 트레이스를 Phoenix로 보내기
