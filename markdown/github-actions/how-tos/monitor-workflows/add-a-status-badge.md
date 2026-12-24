<!-- 원문: https://docs.github.com/en/actions/how-tos/monitor-workflows/add-a-status-badge | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 워크플로 상태 배지 추가하기

리포지토리에 상태 배지를 표시해 워크플로의 상태를 나타낼 수 있습니다.

!!! note "Note"

    비공개 리포지토리의 워크플로 배지는 외부에서 액세스할 수 없으므로 외부 사이트에 포함하거나 외부 사이트에서 링크할 수 없습니다.

상태 배지는 워크플로가 현재 실패하는지 통과하는지를 보여 줍니다. 상태 배지는 보통 리포지토리의 `README.md` 파일에 추가하지만 원하는 어떤 웹 페이지에도 추가할 수 있습니다. 기본적으로 배지에는 기본 브랜치의 상태가 표시됩니다. 기본 브랜치에 워크플로 실행이 없으면 모든 브랜치에서 가장 최근 실행의 상태가 표시됩니다. URL에서 `branch`와 `event` 쿼리 매개변수를 사용해 특정 브랜치나 이벤트에 대한 워크플로 실행의 상태를 표시할 수 있습니다.

![워크플로 상태 배지의 스크린샷. 오른쪽에서 왼쪽으로 GitHub 로고, 워크플로 이름("GitHub Actions Demo"), 상태("passing")가 표시되어 있습니다.](../../../../github-actions/img/help/repository/actions-workflow-status-badge.png.webp)

`README.md` 파일에 워크플로 상태 배지를 추가하려면 먼저 표시하려는 상태 배지의 URL을 찾습니다. 그런 다음 Markdown을 사용해 배지를 `README.md` 파일에 이미지로 표시할 수 있습니다. Markdown의 이미지 마크업에 대한 자세한 내용은 [기본 작성 및 서식 구문](https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax#images)을 참고하세요.

## UI 사용하기

워크플로 파일 이름, 브랜치 매개변수, 이벤트 매개변수를 사용해 UI에서 직접 워크플로 상태 배지를 만들 수 있습니다.

1. GitHub에서 리포지토리의 기본 페이지로 이동합니다.
1. 리포지토리 이름 아래에서 **Actions**를 클릭합니다.

    !["github/docs" 리포지토리의 탭 스크린샷. "Actions" 탭이 주황색 윤곽선으로 강조되어 있습니다.](../../../../github-actions/img/help/repository/actions-tab-global-nav-update.png.webp)

1. 왼쪽 사이드바에서 보려는 워크플로를 클릭합니다.

    !["Actions" 탭의 왼쪽 사이드바 스크린샷. "CodeQL" 워크플로가 진한 주황색 윤곽선으로 표시되어 있습니다.](../../../../github-actions/img/help/actions/superlinter-workflow-sidebar.png.webp)

1. 페이지 오른쪽의 "Filter workflow runs" 필드 옆에서 ![워크플로 옵션 표시](../../../../github-actions/img/octicon-kebab-horizontal.svg){width="16"}를 클릭해 드롭다운 메뉴를 표시하고 **Create status badge**를 클릭합니다.
1. 선택적으로 기본 브랜치가 아닌 다른 브랜치의 상태 배지를 표시하려면 브랜치를 선택합니다.
1. 선택적으로 워크플로를 트리거할 이벤트를 선택합니다.
1. **Copy status badge Markdown**을 클릭합니다.
1. Markdown을 `README.md` 파일에 복사합니다.

## 워크플로 파일 이름 사용하기

워크플로 파일의 이름을 사용해 워크플로 상태 배지의 URL을 만들 수 있습니다.

```text
https://github.com/OWNER/REPOSITORY/actions/workflows/WORKFLOW-FILE/badge.svg
```

`README.md` 파일에 워크플로 상태 배지를 표시하려면 이미지를 포함하는 Markdown 마크업을 사용합니다. Markdown의 이미지 마크업에 대한 자세한 내용은 [기본 작성 및 서식 구문](https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax#images)을 참고하세요.

예를 들어 파일 경로가 `.github/workflows/main.yml`인 워크플로의 상태 배지를 추가하려면 `README.md` 파일에 다음 Markdown을 추가합니다. 리포지토리의 `OWNER`는 `github` 조직이고 `REPOSITORY` 이름은 `docs`입니다.

```markdown
![example workflow](https://github.com/github/docs/actions/workflows/main.yml/badge.svg)
```

## `branch` 매개변수 사용하기

특정 브랜치에 대한 워크플로 실행의 상태를 표시하려면 상태 배지 URL의 끝에 `?branch=BRANCH-NAME`을 추가합니다.

예를 들어 이름이 `feature-1`인 브랜치의 상태 배지를 표시하려면 `README.md` 파일에 다음 Markdown을 추가합니다.

```markdown
![example branch parameter](https://github.com/github/docs/actions/workflows/main.yml/badge.svg?branch=feature-1)
```

## `event` 매개변수 사용하기

`push` 이벤트로 트리거된 워크플로 실행의 상태를 표시하려면 상태 배지 URL의 끝에 `?event=push`를 추가합니다.

예를 들어 `README.md` 파일에 다음 Markdown을 추가하면 `push` 이벤트로 트리거된 워크플로 실행의 상태가 있는 배지가 표시되며, 이 배지는 해당 브랜치의 현재 상태에 대한 빌드 상태를 보여 줍니다.

```markdown
![example event parameter](https://github.com/github/docs/actions/workflows/main.yml/badge.svg?event=push)
```
