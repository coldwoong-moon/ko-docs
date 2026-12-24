<!-- 원문: https://docs.github.com/en/actions/how-tos/reuse-automations/share-with-your-organization | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 조직과 액션 및 워크플로 공유하기

액션이나 재사용 가능한 워크플로를 공개적으로 게시하지 않고 조직과 공유할 수 있습니다.

!!! warning "Warning"

    - 다른 리포지토리의 GitHub Actions 워크플로가 비공개 리포지토리에 접근할 수 있게 하면, 다른 리포지토리의 외부 협업자가 해당 리포지토리에 직접 접근할 권한이 없더라도 비공개 리포지토리에 간접적으로 접근할 수 있습니다. 비공개 리포지토리의 액션이나 워크플로가 사용되면 외부 협업자가 워크플로 실행 로그를 볼 수 있습니다.
    - 러너가 이러한 액션을 내려받을 수 있도록 GitHub는 범위가 지정된 설치 토큰을 러너에 전달합니다. 이 토큰은 리포지토리에 대한 읽기 권한을 가지며 한 시간 뒤에 자동으로 만료됩니다.

## 조직과 액션 및 워크플로 공유하기

1. 액션이나 재사용 가능한 워크플로를 비공개 리포지토리에 저장합니다. 자세한 내용은 [리포지토리 소개](https://docs.github.com/en/repositories/creating-and-managing-repositories/about-repositories#about-repository-visibility)를 참고하세요.
1. GitHub에서 비공개 리포지토리의 기본 페이지로 이동합니다.
1. 리포지토리 이름 아래에서 **Settings**를 클릭합니다.
1. 왼쪽 사이드바에서 **Actions**를 클릭한 다음 **General**을 클릭합니다.
1. 조직의 다른 비공개 리포지토리에 접근 권한을 부여하려면 페이지 아래쪽의 **Access** 섹션에서 **Accessible from repositories in the 'ORGANIZATION-NAME' organization**을 선택합니다.
1. **Save**를 클릭해 설정을 적용합니다.

## 다음 단계

공유한 워크플로를 재사용하는 방법을 알아보려면 [워크플로 재사용하기](reuse-workflows.md)를 참고하세요.
