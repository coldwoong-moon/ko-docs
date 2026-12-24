<!-- 원문: https://docs.docker.com/extensions/extensions-sdk/extensions/publish/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Marketplace에 게시하기

!!! important "Important"

    Docker가 Marketplace 보안을 검토하는 동안 Docker Extensions Marketplace에 대한 신규 제출이 일시 중단되었습니다. 기존 확장은 계속 업데이트할 수 있으며, 비공개 Marketplace 확장은 영향을 받지 않습니다. 추가 질문이 있으면 extensions@docker.com으로 문의하세요.

## Marketplace에 확장 제출하기

Docker Desktop은 게시된 확장을 [Docker Desktop](https://open.docker.com/extensions/marketplace)과 [Docker Hub](https://hub.docker.com/search?q=&type=extension)의 Extensions Marketplace에 표시합니다.
Extensions Marketplace는 개발자가 개발 경험을 개선할 확장을 발견하고, 모든 Desktop 사용자가 사용할 수 있도록 자신의 확장을 제안할 수 있는 공간입니다.

확장을 Marketplace에 [게시할 준비](DISTRIBUTION.md)가 되면 언제든지 [확장을 자체 게시](https://github.com/docker/extensions-submissions/issues/new?assignees=&labels=&template=1_automatic_review.yaml&title=%5BSubmission%5D%3A+)할 수 있습니다.

!!! note "Note"

    Extension Marketplace에는 확장 사용자와 게시자를 위한 새 기능이 계속 추가되므로, 확장을 Marketplace에서 계속 사용할 수 있게 하려면 시간이 지나도 확장을 유지 관리해야 합니다.

!!! important "Important"

    확장에 대한 Docker의 수동 검토 과정은 현재 일시 중단되었습니다. [자동 제출 과정](https://github.com/docker/extensions-submissions/issues/new?assignees=&labels=&template=1_automatic_review.yaml&title=%5BSubmission%5D%3A+)을 통해 확장을 제출하세요.

### 제출하기 전에

확장을 제출하기 전에 [유효성 검사](validate.md)를 통과해야 합니다.

확장을 제출하기 전에 이 섹션에 설명된 가이드라인을 따르는 것을 적극 권장합니다. 가이드라인을 따르지 않은 상태에서 Docker Extensions 팀에 검토를 요청하면 검토 과정이 더 오래 걸릴 수 있습니다.

이 가이드라인은 Docker의 서비스 약관을 대체하거나 승인을 보장하지 않습니다.

- [디자인 가이드라인](../design/design-guidelines.md)을 검토합니다.
- [UI 스타일](../design/index.md)이 Docker Desktop 가이드라인에 맞는지 확인합니다.
- 확장이 라이트 모드와 다크 모드를 모두 지원하는지 확인합니다.
- 확장의 신규 사용자와 기존 사용자 모두의 요구를 고려합니다.
- 잠재 사용자와 함께 확장을 테스트합니다.
- 충돌, 버그, 성능 문제가 있는지 확장을 테스트합니다.
- 다양한 플랫폼(Mac, Windows, Linux)에서 확장을 테스트합니다.
- [서비스 약관](https://www.docker.com/legal/extensions_marketplace_developer_agreement/)을 읽습니다.

#### 유효성 검사 과정

제출된 확장은 자동화된 유효성 검사 과정을 거칩니다. 모든 유효성 검사를 통과하면 몇 시간 안에 확장이 Marketplace에 게시되어 모든 사용자가 접근할 수 있습니다.
이는 개발자에게 필요한 도구를 제공하고, 확장을 발전시키고 다듬는 동안 피드백을 받는 가장 빠른 방법입니다.

!!! important "Important"

    Docker Desktop은 Marketplace에서 사용할 수 있는 확장 목록을 12시간 동안 캐시합니다. Marketplace에 확장이 보이지 않으면 Docker Desktop을 다시 시작해 캐시를 강제로 새로 고칠 수 있습니다.
