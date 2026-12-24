<!-- 원문: https://docs.github.com/en/actions/how-tos/reuse-automations/create-workflow-templates | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 조직용 워크플로 템플릿 만들기

팀원들이 새 워크플로를 더 쉽게 추가할 수 있도록 워크플로 템플릿을 만드는 방법을 알아봅니다.

## 워크플로 템플릿 만들기

이 절차에서는 워크플로 템플릿과 메타데이터 파일을 만드는 방법을 보여 줍니다. 메타데이터 파일은 사용자가 새 워크플로를 만들 때 워크플로 템플릿이 어떻게 표시되는지를 설명합니다.

워크플로 템플릿은 조직의 `.github` 리포지토리에 저장됩니다. 이 리포지토리와 다른 용도에 대한 자세한 내용은 [.github 디렉터리와 리포지토리 소개](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-dot-github-directories-and-repositories)를 참고하세요.

1. 아직 없다면 조직에 `.github`라는 새 리포지토리를 만듭니다.
1. `workflow-templates`라는 디렉터리를 만듭니다.
1. `workflow-templates` 디렉터리 안에 새 워크플로 파일을 만듭니다.

    리포지토리의 기본 브랜치를 참조해야 하면 `$default-branch` 자리 표시자를 사용할 수 있습니다. 워크플로가 만들어질 때 자리 표시자가 리포지토리의 기본 브랜치 이름으로 자동 대체됩니다.

    예를 들어 `octo-organization-ci.yml`이라는 다음 파일은 기본적인 워크플로를 보여 줍니다.

    ```yaml
    name: Octo Organization CI

    on:
      push:
        branches: [ $default-branch ]
      pull_request:
        branches: [ $default-branch ]

    jobs:
      build:
        runs-on: ubuntu-latest

        steps:
          - uses: actions/checkout@v6

          - name: Run a one-line script
            run: echo Hello from Octo Organization
    ```

1. `workflow-templates` 디렉터리 안에 메타데이터 파일을 만듭니다. 메타데이터 파일의 이름은 워크플로 파일과 같아야 하지만, `.yml` 확장자 대신 `.properties.json`을 붙여야 합니다. 예를 들어 `octo-organization-ci.properties.json`이라는 다음 파일에는 `octo-organization-ci.yml`이라는 워크플로 파일의 메타데이터가 들어 있습니다.

    ```json
    {
        "name": "Octo Organization Workflow",
        "description": "Octo Organization CI workflow template.",
        "iconName": "example-icon",
        "categories": [
            "Go"
        ],
        "filePatterns": [
            "package.json$",
            "^Dockerfile",
            ".*\\.md$"
        ]
    }
    ```

    - `name` - **필수.** 워크플로의 이름입니다. 사용 가능한 워크플로 목록에 표시됩니다.
    - `description` - **필수.** 워크플로의 설명입니다. 사용 가능한 워크플로 목록에 표시됩니다.
    - `iconName` - **선택 사항.** 워크플로 목록에 표시되는 워크플로의 아이콘을 지정합니다. `iconName`은 다음 유형 중 하나일 수 있습니다.

        - `workflow-templates` 디렉터리에 저장된 SVG 파일. 파일을 참조하려면 값은 파일 확장자를 뺀 파일 이름이어야 합니다. 예를 들어 `example-icon.svg`라는 SVG 파일은 `example-icon`으로 참조합니다.
        - GitHub의 [Octicons](https://primer.style/octicons/) 세트에 있는 아이콘. 옥티콘을 참조하려면 값은 `octicon <icon name>`이어야 합니다. 예를 들면 `octicon smiley`입니다.

    - `categories` - **선택 사항.** 워크플로가 표시되는 카테고리를 정의합니다. 다음 목록의 카테고리 이름을 사용할 수 있습니다.

        - [starter-workflows](https://github.com/actions/starter-workflows/blob/main/README.md#categories) 리포지토리의 일반 카테고리 이름.
        - [linguist](https://github.com/github-linguist/linguist/blob/main/lib/linguist/languages.yml) 리포지토리의 목록에 있는 Linguist 언어.
        - [starter-workflows](https://github.com/github-starter-workflows/repo-analysis-partner/blob/main/tech_stacks.yml) 리포지토리의 목록에 있는 지원되는 기술 스택.

    - `filePatterns` - **선택 사항.** 사용자 리포지토리의 루트 디렉터리에 정의된 정규 표현식과 일치하는 파일이 있을 때 워크플로를 사용할 수 있게 합니다.

1. 다른 워크플로 템플릿을 추가하려면 같은 `workflow-templates` 디렉터리에 파일을 추가합니다.

## 다음 단계

- 워크플로 템플릿에 대한 레퍼런스 정보는 [워크플로 구성 재사용](../../reference/workflows-and-actions/reusing-workflow-configurations.md#workflow-templates)을 참고하세요.
