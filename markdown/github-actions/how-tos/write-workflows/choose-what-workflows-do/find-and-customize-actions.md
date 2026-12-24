<!-- 원문: https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/find-and-customize-actions | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 미리 작성된 구성 요소를 워크플로에서 사용하기

미리 작성된 액션을 사용하고 사용자 지정해 워크플로를 구동할 수 있습니다.

## 워크플로 편집기에서 Marketplace 액션 찾아보기

리포지토리의 워크플로 편집기에서 바로 액션을 검색하고 찾아볼 수 있습니다. 사이드바에서 특정 액션을 검색하고, 추천 액션을 보고, 추천 범주를 둘러볼 수 있습니다. 액션이 GitHub 커뮤니티에서 받은 별표 수도 볼 수 있습니다.

1. 리포지토리에서 편집할 워크플로 파일로 이동합니다.
1. 파일 보기의 오른쪽 위에서 ![파일 편집](../../../../../github-actions/img/octicon-pencil.svg){width="16"}을 클릭해 워크플로 편집기를 엽니다.
    ![헤더 섹션이 보이는 워크플로 파일의 스크린샷. 파일을 편집하는 연필 아이콘이 진한 주황색 윤곽선으로 강조되어 있습니다.](../../../../../github-actions/img/help/repository/actions-edit-workflow-file.png.webp)
1. 편집기 오른쪽의 GitHub Marketplace 사이드바를 사용해 액션을 찾아봅니다. ![GitHub가 검증한 작성자](../../../../../github-actions/img/octicon-verified.svg){width="16"} 배지가 있는 액션은 GitHub가 액션 작성자를 파트너 조직으로 검증했음을 나타냅니다.
    ![파일 편집기에 있는 워크플로의 스크린샷. 사이드바에 Marketplace 액션이 표시되어 있습니다. "Creator verified by GitHub" 배지가 주황색 윤곽선으로 표시되어 있습니다.](../../../../../github-actions/img/help/repository/actions-marketplace-sidebar.png.webp)

## 워크플로에 액션 추가하기

워크플로 파일에서 액션을 참조해 워크플로에 액션을 추가할 수 있습니다. 워크플로에서 사용하는 액션은 다음 위치에 정의할 수 있습니다.

- 워크플로 파일과 같은 리포지토리
- 모든 공개 리포지토리
- Docker Hub에 게시된 Docker 컨테이너 이미지

GitHub Actions 워크플로에서 참조하는 액션은 워크플로가 있는 리포지토리의 종속성 그래프에서 종속성으로 볼 수 있습니다. 자세한 내용은 “[종속성 그래프](https://docs.github.com/en/code-security/concepts/supply-chain-security/dependency-graph)”를 참고하세요.

!!! note "Note"

    보안을 강화하기 위해 GitHub Actions는 액션이나 재사용 가능한 워크플로의 리디렉션을 지원하지 않습니다. 즉, 액션의 소유자, 액션 리포지토리의 이름, 액션의 이름이 변경되면 이전 이름으로 그 액션을 사용하는 워크플로는 모두 실패합니다.

### GitHub Marketplace의 액션 추가하기

액션의 목록 페이지에는 액션의 버전과 액션을 사용하는 데 필요한 워크플로 구문이 있습니다. 액션이 업데이트되더라도 워크플로를 안정적으로 유지하려면, 워크플로 파일에 Git 또는 Docker 태그 번호를 지정해 사용할 액션의 버전을 참조할 수 있습니다.

1. 워크플로에서 사용할 액션으로 이동합니다.
1. 클릭해 액션의 전체 Marketplace 목록을 봅니다.
1. "Installation" 아래에서 ![클립보드에 복사](../../../../../github-actions/img/octicon-copy.svg){width="16"}를 클릭해 워크플로 구문을 복사합니다.
    ![액션의 Marketplace 목록 스크린샷. 액션의 "Copy to clipboard" 아이콘이 진한 주황색 윤곽선으로 강조되어 있습니다.](../../../../../github-actions/img/help/repository/actions-sidebar-detailed-view.png.webp)
1. 구문을 워크플로에 새 단계로 붙여 넣습니다. 자세한 내용은 [GitHub Actions 워크플로 구문](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idsteps)을 참고하세요.
1. 액션에 입력을 제공해야 하면 워크플로에 설정합니다. 액션이 요구할 수 있는 입력에 대한 정보는 [미리 작성된 구성 요소를 워크플로에서 사용하기](#using-inputs-and-outputs-with-an-action)를 참고하세요.

워크플로에 추가하는 액션에 대해 Dependabot 버전 업데이트를 활성화할 수도 있습니다. 자세한 내용은 [Dependabot으로 액션을 최신 상태로 유지하기](https://docs.github.com/en/code-security/how-tos/secure-your-supply-chain/secure-your-dependencies/auto-update-actions)를 참고하세요.

### 같은 리포지토리의 액션 추가하기

워크플로 파일이 액션을 사용하는 리포지토리와 같은 리포지토리에 액션이 정의되어 있으면, 워크플로 파일에서 `$/path/to/dir` 자체 리포지토리 참조나 `{owner}/{repo}@{ref}` 또는 `./path/to/dir` 구문으로 액션을 참조할 수 있습니다. `$/` 구문은 GitHub Enterprise Server에서 사용할 수 없습니다.

리포지토리 파일 구조의 예는 다음과 같습니다.

```shell
|-- hello-world (repository)
|   |__ .github
|       └── workflows
|           └── my-first-workflow.yml
|       └── actions
|           |__ hello-world-action
|               └── action.yml
```

`$/path/to/dir` 자체 리포지토리 참조로 액션을 참조하는 것을 권장합니다. 이 참조는 실행 중인 커밋의 같은 리포지토리로 확인되므로, 먼저 리포지토리를 체크아웃할 필요가 없습니다. `$/`를 `{owner}/{repo}@{ref}` 및 `./`와 비교한 자세한 내용은 [GitHub Actions 워크플로 구문](../../../reference/workflows-and-actions/workflow-syntax.md#example-using-an-action-in-the-same-repository-as-the-workflow-at-the-running-commit-recommended)을 참고하세요.

`$/`를 사용하는 워크플로 파일의 예는 다음과 같습니다.

```yaml
jobs:
  my_first_job:
    runs-on: ubuntu-latest
    steps:
      # This step references an action in the same repository at the
      # running commit. No repository checkout is required.
      - name: Use hello-world-action
        uses: $/.github/actions/hello-world-action
```

상대 경로 `./path/to/dir` 구문으로 액션을 참조할 수도 있지만, 오류가 발생하기 더 쉽습니다. 경로는 기본 작업 디렉터리(`github.workspace`, `$GITHUB_WORKSPACE`)를 기준으로 한 상대 경로(`./`)이므로 체크아웃 단계가 필요하며, 액션이 워크플로와 다른 위치에 리포지토리를 체크아웃하면 상대 경로를 업데이트해야 합니다.

`./`를 사용하는 워크플로 파일의 예는 다음과 같습니다.

```yaml
jobs:
  my_first_job:
    runs-on: ubuntu-latest
    steps:
      # This step checks out a copy of your repository.
      - name: My first step - check out repository
        uses: actions/checkout@v6
      # This step references the directory that contains the action.
      - name: Use local hello-world-action
        uses: ./.github/actions/hello-world-action
```

`action.yml` 파일은 액션의 메타데이터를 제공하는 데 사용합니다. 이 파일의 내용은 [메타데이터 구문 레퍼런스](../../../reference/workflows-and-actions/metadata-syntax.md)에서 알아보세요.

### 다른 리포지토리의 액션 추가하기

워크플로 파일과 다른 리포지토리에 액션이 정의되어 있으면, 워크플로 파일에서 `{owner}/{repo}@{ref}` 구문으로 액션을 참조할 수 있습니다.

액션은 공개 리포지토리에 저장되어 있어야 합니다.

```yaml
jobs:
  my_first_job:
    steps:
      - name: My first step
        uses: actions/setup-node@v7
```

### Docker Hub의 컨테이너 참조하기

Docker Hub에 게시된 Docker 컨테이너 이미지에 액션이 정의되어 있으면, 워크플로 파일에서 `docker://{image}:{tag}` 구문으로 액션을 참조해야 합니다. 코드와 데이터를 보호하기 위해, 워크플로에서 사용하기 전에 Docker Hub의 Docker 컨테이너 이미지 무결성을 검증하는 것을 강력히 권장합니다.

```yaml
jobs:
  my_first_job:
    steps:
      - name: My first step
        uses: docker://alpine:3.8
```

Docker 액션의 예제는 [Docker-image.yml 워크플로](https://github.com/actions/starter-workflows/blob/main/ci/docker-image.yml)와 [Docker 컨테이너 액션 만들기](../../../tutorials/use-containerized-services/create-a-docker-container-action.md)를 참고하세요.

### 워크플로에서 액션을 사용할 때의 보안 강화

GitHub는 워크플로의 보안을 높이는 데 사용할 수 있는 보안 기능을 제공합니다. GitHub의 내장 기능을 사용해 사용하는 액션의 취약점에 대한 알림을 받거나, 워크플로의 액션을 최신 상태로 유지하는 과정을 자동화할 수 있습니다. 자세한 내용은 [안전한 사용 레퍼런스](../../../reference/security/secure-use.md)를 참고하세요.

## 사용자 지정 액션의 릴리스 관리 사용하기

커뮤니티 액션의 작성자는 태그, 브랜치, SHA 값을 사용해 액션의 릴리스를 관리할 수 있습니다. 다른 종속성과 마찬가지로, 액션의 업데이트를 자동으로 받아들이는 것을 얼마나 편하게 여기는지에 따라 사용할 액션의 버전을 지정해야 합니다.

액션의 버전은 워크플로 파일에서 지정합니다. 액션의 릴리스 관리 방식과 사용할 태그, 브랜치, SHA 값에 대한 정보는 액션의 문서를 확인하세요.

!!! note "Note"

    서드파티 액션을 사용할 때는 SHA 값을 사용하는 것을 권장합니다. 하지만 Dependabot은 시맨틱 버저닝을 사용하는 취약한 GitHub Actions에 대해서만 Dependabot 경고를 만든다는 점에 유의해야 합니다. 자세한 내용은 [안전한 사용 레퍼런스](../../../reference/security/secure-use.md#using-third-party-actions)와 [Dependabot 경고](https://docs.github.com/en/code-security/concepts/supply-chain-security/dependabot-alerts)를 참고하세요.

### 태그 사용하기

태그는 메이저 버전과 마이너 버전을 전환할 시점을 직접 결정할 수 있어 유용하지만, 더 일시적이며 관리자가 옮기거나 삭제할 수 있습니다. 이 예제는 `v1.0.1`로 태그된 액션을 지정하는 방법을 보여 줍니다.

```yaml
steps:
  - uses: actions/javascript-action@v1.0.1
```

### SHA 사용하기

더 안정적인 버전 관리가 필요하면 액션의 버전과 연관된 SHA 값을 사용해야 합니다. SHA는 변경할 수 없으므로 태그나 브랜치보다 안정적입니다. 하지만 이 방법을 사용하면 중요한 버그 수정과 보안 업데이트를 포함한 액션의 업데이트를 자동으로 받지 못합니다. 축약된 값이 아니라 커밋의 전체 SHA 값을 사용해야 합니다. SHA를 선택할 때는 리포지토리의 포크가 아니라 액션의 리포지토리에서 나온 것인지 확인해야 합니다. 이 예제는 액션의 SHA를 지정합니다.

```yaml
steps:
  - uses: actions/javascript-action@a824008085750b8e136effc585c3cd6082bd575f
```

!!! tip "Tip"

    워크플로 종속성 잠금 파일은 워크플로 파일에 SHA를 넣지 않고도 액션을 검증된 커밋에 고정하므로, `uses` 참조를 읽기 쉽게 유지할 수 있습니다. 또한 SHA 고정과 달리 전이적 종속성도 포함합니다. [워크플로 종속성 잠금 파일](../../../concepts/security/workflow-dependency-lockfiles.md)을 참고하세요.

### 브랜치 사용하기

액션의 대상 브랜치를 지정하면 항상 현재 그 브랜치에 있는 버전이 실행됩니다. 브랜치 업데이트에 호환성을 깨는 변경이 포함되면 이 방법은 문제를 일으킬 수 있습니다. 이 예제는 `@main`이라는 브랜치를 지정합니다.

```yaml
steps:
  - uses: actions/javascript-action@main
```

자세한 내용은 [사용자 지정 액션 관리하기](../../create-and-publish-actions/manage-custom-actions.md#using-release-management-for-actions)를 참고하세요.

## 액션에 입력과 출력 사용하기

액션은 흔히 입력을 받거나 요구하고, 사용할 수 있는 출력을 생성합니다. 예를 들어 액션은 파일 경로, 레이블 이름, 또는 액션 처리에 사용할 다른 데이터를 지정하도록 요구할 수 있습니다.

액션의 입력과 출력을 보려면 리포지토리 루트 디렉터리의 `action.yml`을 확인하세요.

이 예제 `action.yml`에서 `inputs` 키워드는 `file-path`라는 필수 입력을 정의하고, 값을 지정하지 않으면 사용할 기본값을 포함합니다. `outputs` 키워드는 결과의 위치를 알려 주는 `results-file`이라는 출력을 정의합니다.

```yaml
name: "Example"
description: "Receives file and generates output"
inputs:
  file-path: # id of input
    description: "Path to test script"
    required: true
    default: "test-file.js"
outputs:
  results-file: # id of output
    description: "Path to results file"
```
