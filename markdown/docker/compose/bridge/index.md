<!-- 원문: https://docs.docker.com/compose/bridge/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Compose Bridge 개요

**요구 사항:** Docker Desktop 4.43.0 이상

Compose Bridge는 Docker Compose 구성을 Kubernetes 매니페스트 같은 플랫폼별 배포 형식으로 변환합니다. 기본적으로 다음을 생성합니다.

- Kubernetes 매니페스트
- Kustomize 오버레이

이 출력은 [Kubernetes를 활성화](https://docs.docker.com/desktop/settings-and-maintenance/settings/#kubernetes)한 Docker Desktop에 바로 배포할 수 있습니다.

Compose Bridge는 Compose와 Kubernetes 사이의 간극을 메워, Compose의 단순함과 효율성을 유지하면서 Kubernetes를 더 쉽게 도입하도록 도와줍니다.

[기본 변환](usage.md)을 활용하거나 특정 프로젝트의 필요와 요구 사항에 맞게 [사용자 지정 변환을 만들](customize.md) 수 있는 유연한 도구입니다.

## 동작 방식

Compose Bridge는 변환을 사용해 Compose 모델을 다른 형식으로 바꿉니다.

변환은 완전히 해석된 Compose 모델을 `/in/compose.yaml`로 받아 `/out` 아래에 어떤 대상 형식의 파일이든 만들 수 있는 Docker 이미지로 패키징됩니다.

Compose Bridge는 Go 템플릿을 사용하는 자체 Kubernetes 변환을 제공하므로, 자신의 템플릿으로 바꾸거나 덧붙여 쉽게 확장하고 사용자 지정할 수 있습니다.

이런 변환의 동작 방식과 프로젝트에 맞게 사용자 지정하는 방법에 대한 자세한 정보는 [사용자 지정](customize.md)을 참고하세요.

Compose Bridge는 Docker Model Runner를 통해 LLM을 사용하는 애플리케이션도 지원합니다.

자세한 내용은 [Model Runner 사용하기](use-model-runner.md)를 참고하세요.

## 조직 표준을 대규모로 적용하기

Compose Bridge는 사용자 지정 변환 템플릿을 지원합니다. 플랫폼 팀은 조직 표준을 한 번 코드로 정의하고, `compose.yaml` 파일을 Kubernetes 매니페스트나 다른 형식으로 변환할 때마다 일관되게 적용할 수 있습니다.

개발자는 계속 표준 Compose 파일을 작성합니다. 변환하는 동안 Compose Bridge가 사용자 지정 변환을 실행해 필요한 보안 컨텍스트, 자원 제한, 레이블, 네트워크 정책을 출력 매니페스트에 자동으로 주입하므로 개발자가 이런 세부 사항을 알거나 관리할 필요가 없습니다.

요구 사항이 바뀌면 한곳에서 변환 템플릿을 업데이트합니다. 개별 Compose 파일을 편집하지 않아도 모든 팀이 다음 변환에서 변경 사항을 반영합니다.

이런 관심사 분리를 통해 개발자는 애플리케이션 구성에 집중하고, 플랫폼 팀은 변환 계층에서 거버넌스를 제어하고 정책을 적용할 수 있습니다.

시작하려면 [Compose Bridge 사용자 지정하기](customize.md)를 참고하세요.

## 다음 단계

- [Compose Bridge 사용하기](usage.md)
- [Compose Bridge를 사용자 지정하는 방법 살펴보기](customize.md)
