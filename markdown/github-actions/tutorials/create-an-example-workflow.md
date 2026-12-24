<!-- 원문: https://docs.github.com/en/actions/tutorials/create-an-example-workflow | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 예제 워크플로 만들기

이 튜토리얼에서는 푸시 이벤트로 트리거되는 기본 워크플로를 만드는 방법을 알아봅니다.

## 소개

이 가이드에서는 코드가 리포지토리에 푸시될 때 트리거되는 기본 워크플로를 만드는 방법을 보여 줍니다.

미리 구성된 워크플로로 시작하려면 [actions/starter-workflows](https://github.com/actions/starter-workflows) 리포지토리의 템플릿 목록을 살펴보세요. 자세한 내용은 [워크플로 템플릿 사용하기](../how-tos/write-workflows/use-workflow-templates.md)를 참고하세요.

!!! important "Important"

    워크플로 보안과 GitHub Actions 기능의 안전한 사용을 위한 모범 사례에 대한 자세한 내용은 [안전한 사용 레퍼런스](../reference/security/secure-use.md#writing-workflows)를 참고하세요.

## 예제 워크플로 만들기

GitHub Actions는 YAML 구문을 사용해 워크플로를 정의합니다. 각 워크플로는 코드 리포지토리의 `.github/workflows`라는 디렉터리에 별도의 YAML 파일로 저장됩니다.

코드가 푸시될 때마다 일련의 명령을 자동으로 트리거하는 예제 워크플로를 리포지토리에 만들 수 있습니다. 이 워크플로에서 GitHub Actions는 푸시된 코드를 체크아웃하고, [bats](https://www.npmjs.com/package/bats) 테스트 프레임워크를 설치하고, bats 버전을 출력하는 기본 명령 `bats -v`를 실행합니다.

1. 리포지토리에 워크플로 파일을 저장할 `.github/workflows/` 디렉터리를 만듭니다.
1. `.github/workflows/` 디렉터리에 `learn-github-actions.yml`이라는 새 파일을 만들고 다음 코드를 추가합니다.

    ```yaml
    name: learn-github-actions
    run-name: ${{ github.actor }} is learning GitHub Actions
    on: [push]
    jobs:
      check-bats-version:
        runs-on: ubuntu-latest
        steps:
          - uses: actions/checkout@v6
          - uses: actions/setup-node@v7
            with:
              node-version: '24'
          - run: npm install -g bats
          - run: bats -v
    ```

1. 이러한 변경 사항을 커밋하고 GitHub 리포지토리에 푸시합니다.

이제 새 GitHub Actions 워크플로 파일이 리포지토리에 설치되었으며 누군가 리포지토리에 변경 사항을 푸시할 때마다 자동으로 실행됩니다. 워크플로의 실행 기록에 대한 세부 정보를 보려면 [워크플로 실행의 활동 보기](#viewing-the-activity-for-a-workflow-run)를 참고하세요.

## 워크플로 파일 이해하기

YAML 구문을 사용해 워크플로 파일을 만드는 방법을 이해할 수 있도록 이 섹션에서는 소개 예의 각 줄을 설명합니다.

선택 사항 - GitHub 리포지토리의 "Actions" 탭에 표시될 워크플로의 이름입니다. 이 필드를 생략하면 워크플로 파일의 이름이 대신 사용됩니다.

```yaml
name: learn-github-actions
```

선택 사항 - 워크플로에서 생성된 워크플로 실행의 이름이며, 리포지토리의 "Actions" 탭에 있는 워크플로 실행 목록에 표시됩니다. 이 예에서는 `github` 컨텍스트가 있는 표현식을 사용해 워크플로 실행을 트리거한 actor의 사용자 이름을 표시합니다. 자세한 내용은 [GitHub Actions 워크플로 구문](../reference/workflows-and-actions/workflow-syntax.md#run-name)을 참고하세요.

```yaml
run-name: ${{ github.actor }} is learning GitHub Actions
```

이 워크플로의 트리거를 지정합니다. 이 예에서는 `push` 이벤트를 사용하므로 누군가 리포지토리에 변경 사항을 푸시하거나 풀 리퀘스트를 병합할 때마다 워크플로 실행이 트리거됩니다. 이는 모든 브랜치에 대한 푸시로 트리거됩니다. 특정 브랜치, 경로 또는 태그에 대한 푸시에서만 실행되는 구문의 예는 [GitHub Actions 워크플로 구문](../reference/workflows-and-actions/workflow-syntax.md#onpushpull_requestpull_request_targetpathspaths-ignore)을 참고하세요.

```yaml
on: [push]
```

`learn-github-actions` 워크플로에서 실행되는 모든 작업을 그룹화합니다.

```yaml
jobs:
```

`check-bats-version`이라는 작업을 정의합니다. 하위 키는 작업의 프로퍼티를 정의합니다.

```yaml
  check-bats-version:
```

최신 버전의 Ubuntu Linux 러너에서 실행되도록 작업을 구성합니다. 즉, 작업은 GitHub가 호스팅하는 새 가상 머신에서 실행됩니다. 다른 러너를 사용하는 구문 예는 [GitHub Actions 워크플로 구문](../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idruns-on)을 참고하세요.

```yaml
    runs-on: ubuntu-latest
```

`check-bats-version` 작업에서 실행되는 모든 단계를 그룹화합니다. 이 섹션 아래에 중첩된 각 항목은 별도의 액션 또는 셸 스크립트입니다.

```yaml
    steps:
```

`uses` 키워드는 이 단계에서 `actions/checkout@v6` 액션을 실행하도록 지정합니다. 이 액션은 리포지토리를 러너에 체크아웃해 코드에 대해 스크립트나 다른 액션(예: 빌드 및 테스트 도구)을 실행할 수 있게 합니다. 워크플로에서 리포지토리의 코드를 사용할 때마다 checkout 액션을 사용해야 합니다.

```yaml
      - uses: actions/checkout@v6
```

이 단계는 `actions/setup-node@v7` 액션을 사용해 지정된 버전의 Node.js를 설치합니다. (이 예에서는 버전 24를 사용합니다.) 이렇게 하면 `node`와 `npm` 명령이 모두 `PATH`에 추가됩니다.

```yaml
      - uses: actions/setup-node@v7
        with:
          node-version: '24'
```

`run` 키워드는 작업에 러너에서 명령을 실행하도록 지시합니다. 이 경우 `npm`을 사용해 `bats` 소프트웨어 테스트 패키지를 설치합니다.

```yaml
      - run: npm install -g bats
```

마지막으로 소프트웨어 버전을 출력하는 매개변수와 함께 `bats` 명령을 실행합니다.

```yaml
      - run: bats -v
```

### 워크플로 파일 시각화하기

이 다이어그램에서는 방금 만든 워크플로 파일과 GitHub Actions 구성 요소가 계층 구조로 구성되는 방식을 볼 수 있습니다. 각 단계는 단일 액션 또는 셸 스크립트를 실행합니다. 1단계와 2단계는 액션을 실행하고 3단계와 4단계는 셸 스크립트를 실행합니다. 워크플로에 사용할 미리 빌드된 액션을 더 찾으려면 [미리 작성된 구성 요소를 워크플로에서 사용하기](../how-tos/write-workflows/choose-what-workflows-do/find-and-customize-actions.md)를 참고하세요.

![워크플로의 트리거, 러너, 작업을 보여 주는 다이어그램. 작업은 4개의 단계로 나뉘어 있습니다.](../../../github-actions/img/help/actions/overview-actions-event.png.webp)

## 워크플로 실행의 활동 보기

워크플로가 트리거되면 워크플로를 실행하는 *워크플로 실행*이 만들어집니다. 워크플로 실행이 시작되면 GitHub에서 실행 진행 상황의 시각화 그래프를 보고 각 단계의 활동을 볼 수 있습니다.

1. GitHub에서 리포지토리의 기본 페이지로 이동합니다.
1. 리포지토리 이름 아래에서 **Actions**를 클릭합니다.

    !["github/docs" 리포지토리의 탭 스크린샷. "Actions" 탭이 주황색 윤곽선으로 강조되어 있습니다.](../../../github-actions/img/help/repository/actions-tab-global-nav-update.png.webp)

1. 왼쪽 사이드바에서 보려는 워크플로를 클릭합니다.

    !["Actions" 탭의 왼쪽 사이드바 스크린샷. "CodeQL" 워크플로가 진한 주황색 윤곽선으로 표시되어 있습니다.](../../../github-actions/img/help/actions/superlinter-workflow-sidebar.png.webp)

1. 워크플로 실행 목록에서 실행의 이름을 클릭해 워크플로 실행 요약을 봅니다.
1. 왼쪽 사이드바나 시각화 그래프에서 보려는 작업을 클릭합니다.
1. 단계의 결과를 보려면 단계를 클릭합니다.
