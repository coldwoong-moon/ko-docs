<!-- 원문: https://docs.docker.com/extensions/extensions-sdk/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Extensions SDK 개요

!!! important "Important"

    Docker가 Marketplace 보안을 검토하는 동안 Docker Extensions Marketplace에 대한 신규 제출이 일시 중단되었습니다. 기존 확장은 계속 업데이트할 수 있으며, 비공개 Marketplace 확장은 영향을 받지 않습니다. 추가 질문이 있으면 extensions@docker.com으로 문의하세요.

이 섹션의 자료는 자신만의 Docker 확장을 만드는 데 도움이 됩니다.

Docker CLI 도구는 특별한 형식의 Docker 이미지로 패키징된 확장을 빌드하고 게시하는 데 도움이 되는 명령 모음을 제공합니다.

이미지 파일 시스템의 루트에는 확장의 내용을 설명하는 `metadata.json` 파일이 있습니다.
이 파일은 Docker 확장의 기본 요소입니다.

확장은 UI 부분과, 호스트 또는 Desktop 가상 머신에서 실행되는 백엔드 부분을 포함할 수 있습니다.
자세한 내용은 [아키텍처](architecture/index.md)를 참고하세요.

확장은 Docker Hub를 통해 배포합니다. 하지만 확장을 Docker Hub에 푸시하지 않고도 로컬에서 개발할 수 있습니다. 자세한 내용은 [확장 배포](extensions/DISTRIBUTION.md)를 참고하세요.

> 이미 확장을 만들었나요?
>
> [피드백 양식](https://survey.alchemer.com/s3/7184948/Publishers-Feedback-Form)으로 경험을 알려 주세요.

- [빌드 및 게시 과정](process.md): 확장을 빌드하고 게시하는 과정을 이해합니다.
- [빠른 시작 가이드](quickstart.md): 빠른 시작 가이드를 따라 기본적인 Docker 확장을 빠르게 만듭니다.
- [디자인 가이드라인 보기](design/design-guidelines.md): 확장이 Docker의 디자인 가이드라인과 원칙에 맞는지 확인합니다.
- [확장 게시하기](extensions/index.md): 확장을 Marketplace에 게시하는 방법을 이해합니다.
- [Kubernetes와 상호 작용하기](guides/kubernetes.md): Docker 확장에서 Kubernetes 클러스터와 간접적으로 상호 작용하는 방법에 대한 정보를 찾습니다.
- [멀티 아키텍처 확장](extensions/multi-arch.md): 여러 아키텍처용으로 확장을 빌드합니다.
