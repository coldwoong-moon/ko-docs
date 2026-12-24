<!-- 원문: https://docs.github.com/en/actions/how-tos/create-and-publish-actions/release-and-maintain-actions | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 액션 릴리스와 유지 관리

자동화와 오픈 소스 모범 사례를 활용해 액션을 릴리스하고 유지 관리할 수 있습니다.

## 소개

액션을 만든 후에는 커뮤니티의 기여를 다루면서 새 기능을 계속 릴리스하고 싶을 것입니다. 이 튜토리얼에서는 오픈 소스에서 액션을 릴리스하고 유지 관리하기 위해 따를 수 있는 예제 프로세스를 설명합니다. 이 예는 다음과 같습니다.

- 지속적 통합, 종속성 업데이트, 릴리스 관리, 태스크 자동화에 GitHub Actions를 활용합니다.
- 자동화된 테스트와 빌드 배지를 통해 신뢰를 제공합니다.
- 액션을 어떻게 사용할 수 있는지, 이상적으로는 더 넓은 워크플로의 일부로 보여 줍니다.
- 어떤 유형의 커뮤니티 기여를 환영하는지 알립니다. (예: 이슈, 풀 리퀘스트, 취약점 보고서)

이 프로세스를 적용한 예는 [actions/javascript-action](https://github.com/actions/javascript-action)을 참고하세요.

## 액션 개발 및 릴리스하기

이 섹션에서는 액션을 개발하고 릴리스하는 예제 프로세스를 설명하고, GitHub Actions를 사용해 이 프로세스를 자동화하는 방법을 보여 줍니다.

### JavaScript 액션 정보

JavaScript 액션은 메타데이터가 있는 Node.js 리포지토리입니다. 하지만 JavaScript 액션에는 기존 Node.js 프로젝트와 비교해 추가 속성이 있습니다.

- 종속 패키지는 일반적으로 컴파일되고 축소된 형태로 코드와 함께 커밋됩니다. 따라서 자동화된 빌드와 안전한 커뮤니티 기여가 중요합니다.

- 태그된 릴리스는 GitHub Marketplace에 직접 게시할 수 있으며 GitHub 전체의 워크플로에서 사용할 수 있습니다.

- 많은 액션이 GitHub의 API와 타사 API를 사용하므로 견고한 엔드투엔드 테스트를 권장합니다.

### GitHub Actions 워크플로 설정하기

다음 섹션의 개발자 프로세스를 지원하려면 리포지토리에 두 개의 GitHub Actions 워크플로를 추가하세요.

1. 커밋이 기능 브랜치나 `main`에 푸시되거나 풀 리퀘스트가 만들어질 때 트리거되는 워크플로를 추가합니다. 단위 테스트와 통합 테스트를 실행하도록 워크플로를 구성합니다. 예는 [이 워크플로](https://github.com/actions/javascript-action/blob/main/.github/workflows/ci.yml)를 참고하세요.
1. 릴리스가 게시되거나 편집될 때 트리거되는 워크플로를 추가합니다. 유의적 태그가 있는지 확인하도록 워크플로를 구성합니다. [JasonEtco/build-and-tag-action](https://github.com/JasonEtco/build-and-tag-action) 같은 액션을 사용해 JavaScript와 메타데이터 파일을 컴파일하고 번들로 묶은 다음 유의적 주 버전, 부 버전, 패치 태그를 강제 푸시할 수 있습니다. 유의적 태그에 대한 자세한 내용은 [About semantic versioning](https://docs.npmjs.com/about-semantic-versioning)을 참고하세요.

    !!! note "Note"

        리포지토리에 변경 불가능한 릴리스를 활성화하면 이 액션을 사용해 GitHub의 릴리스에 연결된 태그를 강제 푸시할 수 없습니다. 변경 불가능한 릴리스로 릴리스를 관리하는 방법은 [변경 불가능한 릴리스와 태그로 액션 릴리스 관리하기](using-immutable-releases-and-tags-to-manage-your-actions-releases.md)를 참고하세요.

### 예제 개발자 프로세스

다음은 테스트를 자동으로 실행하고, 릴리스를 만들어 GitHub Marketplace에 게시하고, 액션을 게시하기 위해 따를 수 있는 예제 프로세스입니다.

1. GitHub 흐름에 따라 브랜치에서 기능 작업을 수행합니다. 자세한 내용은 [GitHub flow](https://docs.github.com/en/get-started/using-github/github-flow)를 참고하세요.

    - 커밋이 기능 브랜치에 푸시될 때마다 테스트 워크플로가 자동으로 테스트를 실행합니다.

1. `main` 브랜치에 대한 풀 리퀘스트를 만들어 토론과 검토를 시작하고, 준비가 되면 병합합니다.

    - 브랜치나 포크에서 풀 리퀘스트가 열리면 테스트 워크플로가 이번에는 병합 커밋으로 테스트를 다시 실행합니다.

    - **참고:** 보안상의 이유로 포크의 `pull_request`로 트리거된 워크플로는 `GITHUB_TOKEN` 권한이 제한되고 시크릿에 액세스할 수 없습니다. 풀 리퀘스트 시 트리거되는 테스트나 다른 워크플로에 시크릿에 대한 액세스가 필요하면 [수동 트리거](../../reference/workflows-and-actions/events-that-trigger-workflows.md#workflow_dispatch)나 [`pull_request_target`](../../reference/workflows-and-actions/events-that-trigger-workflows.md#pull_request_target) 같은 다른 이벤트를 사용하는 것을 고려하세요. 자세한 내용은 [워크플로를 트리거하는 이벤트](../../reference/workflows-and-actions/events-that-trigger-workflows.md#pull-request-events-for-forked-repositories)를 참고하세요.

1. 유의적 태그가 지정된 릴리스를 만듭니다. 간단한 확인란으로 GitHub Marketplace에 게시할 수도 있습니다. 자세한 내용은 [리포지토리의 릴리스 관리하기](https://docs.github.com/en/repositories/releasing-projects-on-github/managing-releases-in-a-repository#creating-a-release)와 [GitHub Marketplace에 액션 게시하기](publish-in-github-marketplace.md#publishing-an-action)를 참고하세요.

    - 릴리스가 게시되거나 편집되면 릴리스 워크플로가 컴파일과 태그 조정을 자동으로 처리합니다.

    - 유의적 버전 태그(예: `v1.1.3`)를 사용해 릴리스를 만들고, 주 버전(`v1`)과 부 버전(`v1.1`) 태그를 최신의 적절한 커밋으로 유지하는 것이 좋습니다. 자세한 내용은 [사용자 지정 액션 관리하기](manage-custom-actions.md#using-release-management-for-actions)와 [About semantic versioning](https://docs.npmjs.com/about-semantic-versioning)을 참고하세요.

### 결과

다른 일부 자동화된 릴리스 관리 전략과 달리, 이 프로세스에서는 의도적으로 종속성을 `main` 브랜치에 커밋하지 않고 태그된 릴리스 커밋에만 커밋합니다. 이렇게 하면 액션의 사용자가 이름이 지정된 태그나 `sha`를 참조하도록 유도하고, 릴리스 중에 직접 빌드를 수행해 타사 풀 리퀘스트의 보안을 보장하는 데 도움이 됩니다.

유의적 릴리스를 사용하면 액션의 사용자는 워크플로를 특정 버전에 고정할 수 있으며, 원하는 수준에 따라 최신의 안정적이고 호환성을 깨지 않는 기능을 계속 받을 수 있다는 것을 알 수 있습니다.

## 커뮤니티와 협력하기

GitHub는 오픈 소스 커뮤니티와 협력하는 데 도움이 되는 도구와 가이드를 제공합니다. 건전한 양방향 소통을 위해 설정하도록 권장하는 몇 가지 도구는 다음과 같습니다. 커뮤니티에 다음과 같은 신호를 제공하면 다른 사람이 액션을 사용하고, 수정하고, 기여하도록 장려할 수 있습니다.

- 충분한 사용 예와 안내가 있는 `README`를 유지 관리합니다. 자세한 내용은 [리포지토리 README 파일 소개](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes)를 참고하세요.
- `README` 파일에 워크플로 상태 배지를 포함합니다. 자세한 내용은 [워크플로 상태 배지 추가하기](../monitor-workflows/add-a-status-badge.md)를 참고하세요. 추가할 수 있는 다른 배지에 대해 알아보려면 [shields.io](https://shields.io/)도 방문해 보세요.
- `CODE_OF_CONDUCT`, `CONTRIBUTING`, `SECURITY` 같은 커뮤니티 상태 파일을 추가합니다. 자세한 내용은 [기본 커뮤니티 상태 파일 만들기](https://docs.github.com/en/communities/setting-up-your-project-for-healthy-contributions/creating-a-default-community-health-file#supported-file-types)를 참고하세요.
- [actions/stale](https://github.com/actions/stale) 같은 액션을 활용해 이슈를 최신 상태로 유지합니다.
- GitHub의 보안 기능을 사용해 취약점과 그 해결 방법에 대해 소통합니다. 자세한 내용은 [안전한 사용 레퍼런스](../../reference/security/secure-use.md#protecting-actions-youve-created)를 참고하세요.

## 더 읽을거리

비슷한 패턴을 사용하는 예는 다음과 같습니다.

- [github/super-linter](https://github.com/github/super-linter)
- [octokit/request-action](https://github.com/octokit/request-action)
- [actions/javascript-action](https://github.com/actions/javascript-action)
