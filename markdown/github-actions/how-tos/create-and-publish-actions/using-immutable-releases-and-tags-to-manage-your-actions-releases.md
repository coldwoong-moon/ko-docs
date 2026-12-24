<!-- 원문: https://docs.github.com/en/actions/how-tos/create-and-publish-actions/using-immutable-releases-and-tags-to-manage-your-actions-releases | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 변경 불가능한 릴리스와 태그로 액션 릴리스 관리하기

GitHub의 변경 불가능한 릴리스와 Git 태그를 함께 사용해 액션의 릴리스를 관리하는 방법을 알아보세요.

액션의 리포지토리에 변경 불가능한 릴리스를 활성화한 경우 다음과 같이 액션의 릴리스를 관리할 수 있습니다.

1. 릴리스 주기를 시작하려면 릴리스 브랜치에서 액션의 잠재적 릴리스를 개발하고 검증합니다.
1. 변경 사항을 공유할 방법을 결정합니다.

    - 변경할 수 없는 버전의 액션을 공유할 준비가 되었으면 릴리스별 태그(예: `v1.0.0`)로 GitHub에 릴리스를 만듭니다. [리포지토리의 릴리스 관리하기](https://docs.github.com/en/repositories/releasing-projects-on-github/managing-releases-in-a-repository#creating-a-release)를 참고하세요.
    - 나중에 릴리스의 Git 태그를 업데이트할 수 있게 하려면 GitHub에 릴리스를 만들지 마세요. 대신 다음과 같이 태그를 만듭니다.

        - 릴리스에 기존 워크플로와 호환되지 않는 변경 사항이 포함되어 있으면 주 버전 태그(예: `v1`)를 만듭니다.
        - 릴리스에 하위 호환되는 새 기능이 포함되어 있으면 부 버전 태그(예: `v1.1`)를 만듭니다.
        - 릴리스에 하위 호환되는 버그 수정이 포함되어 있으면 패치 버전 태그(예: `v1.1.1`)를 만듭니다.

1. GitHub의 릴리스에 연결되지 않은 Git 태그의 경우, 다음과 같이 업데이트해 사용자가 호환되는 최신 버전의 액션에 액세스할 수 있도록 합니다.

    - 주 버전의 경우 관련된 최신 부 버전이나 패치 버전의 Git ref를 가리키도록 태그를 업데이트합니다.
    - 부 버전의 경우 관련된 최신 패치 버전의 Git ref를 가리키도록 태그를 업데이트합니다.

    기존 Git 태그를 가장 최근 커밋으로 옮기려면 다음 명령으로 태그를 강제 푸시합니다.

    ```bash
    git tag -f TAG-NAME
    git push -f --tags
    ```
