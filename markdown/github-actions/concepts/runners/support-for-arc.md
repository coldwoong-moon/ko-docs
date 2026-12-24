<!-- 원문: https://docs.github.com/en/actions/concepts/runners/support-for-arc | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Actions Runner Controller 지원

Actions Runner Controller와 관련해 [GitHub 지원팀에 문의](https://docs.github.com/en/support/contacting-github-support)하기 전에 알아야 할 사항입니다.

## 개요

Actions Runner Controller(ARC) 프로젝트는 새로운 GitHub 제품으로 릴리스하기 위해 [GitHub가 인수했습니다](https://github.com/actions/actions-runner-controller/discussions/2072). 그 결과 현재 두 가지 ARC 릴리스가 있습니다. 커뮤니티가 유지 관리하는 레거시 ARC와 GitHub의 Autoscaling Runner Sets입니다. GitHub의 Autoscaling Runner Sets는 Kubernetes와 OpenShift 모두에서 동작합니다.

GitHub는 ARC의 최신 Autoscaling Runner Sets 버전만 지원합니다. 레거시 ARC에 대한 지원은 커뮤니티가 [Actions Runner Controller](https://github.com/actions/actions-runner-controller) 리포지토리에서만 제공합니다.

## Actions Runner Controller 지원 범위

Actions Runner Controller를 원활하게 도입하려면 조직에 컨테이너 오케스트레이션에 대한 전문가 수준의 지식을 갖춘 직원이 있는 것이 좋습니다. 오케스트레이션, 네트워킹, 정책 적용, 관리형 클러스터 공급자와의 통합을 포함해 ARC 설치의 많은 측면은 GitHub 지원팀의 범위를 벗어나며, 클러스터링 도구(즉 Kubernetes 또는 OpenShift)에 대한 깊은 지식이 필요합니다. 지원 요청이 지원팀이 도울 수 있는 범위를 벗어나더라도, 문제 해결을 위한 다음 단계를 추천하거나 다른 지침을 제공할 수도 있습니다. 요청이 주로 다음에 관한 것이면 GitHub 지원팀의 범위를 벗어납니다.

- 커뮤니티가 유지 관리하는 레거시 버전의 ARC
- 종속성 설치, 구성, 유지 관리
- 템플릿 스펙 사용자 지정
- Kubernetes/OpenShift 설정, 네트워킹, ARC에서의 이미지 빌드(DinD) 등 컨테이너 오케스트레이션
- 클러스터 정책 적용
- 관리형 컨테이너 오케스트레이션 공급자 또는 공급자별 구성
- ARC의 `kubernetes` 모드와 함께 사용하는 [Runner Container Hooks](https://github.com/actions/runner-container-hooks)
- Helm 이외의 설치 도구
- 스토리지 프로비저너와 PersistentVolumeClaims(PVC)
- 메트릭 서버 구성, 이미지 캐싱 등의 모범 사례

ARC를 다른 도구와 구성으로 성공적으로 배포할 수도 있지만, 다음과 같이 배포했다면 지원 요청이 GitHub 지원팀의 범위를 벗어날 수 있습니다.

- Helm 이외의 설치 도구 사용
- 서비스 계정 또는 템플릿 스펙 사용자 지정

GitHub 지원팀에 문의하는 방법에 대한 자세한 내용은 [GitHub 지원팀에 문의하기](https://docs.github.com/en/support/contacting-github-support)를 참고하세요.

!!! note "Note"

    - ARC는 GitHub Enterprise Server 버전 3.9 이상에서만 지원됩니다.

## Actions Runner Controller 문제로 GitHub 지원팀과 협력하기

GitHub 지원팀은 Actions Runner Controller 배포에 대해 질문하고, [컨트롤러 로그, 리스너 로그](../../tutorials/use-actions-runner-controller/troubleshoot.md#checking-the-logs-of-the-controller-and-runner-set-listener), 러너 로그, Helm 차트(`values.yaml`)를 수집해 지원 티켓에 첨부하도록 요청할 수 있습니다.
